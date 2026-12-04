// Explicit network test: downloads the real pinned model (~120 MB on first use).
// node tests/atlas-reader-neural.cjs; ATLAS_TEST_URL may point to a live release.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const {chromium} = require('playwright');
const repo = path.resolve(__dirname, '..');
async function main() {
  let server, base = process.env.ATLAS_TEST_URL;
  if (!base) {
    server = http.createServer((request, response) => {
      const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
      const filename = path.resolve(repo, '.' + (pathname === '/' ? '/index.html' : pathname));
      if (!filename.startsWith(repo + path.sep) || !fs.existsSync(filename) || !fs.statSync(filename).isFile()) {
        response.writeHead(404).end(); return;
      }
      const types = {'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json'};
      response.writeHead(200, {'Content-Type':types[path.extname(filename)] || 'application/octet-stream'});
      fs.createReadStream(filename).pipe(response);
    });
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    base = 'http://127.0.0.1:' + server.address().port;
  }
  const args = ['--no-sandbox','--disable-dev-shm-usage'];
  if (process.env.ATLAS_TLS_SPKI) args.push('--ignore-certificate-errors-spki-list=' + process.env.ATLAS_TLS_SPKI);
  if (process.env.ATLAS_BROWSER_PROXY) args.push('--proxy-server=' + process.env.ATLAS_BROWSER_PROXY);
  const browser = await chromium.launch({headless:true, executablePath:process.env.CHROMIUM_EXECUTABLE_PATH, args});
  const evidence = {origin:base, voices:[], errors:[], runtimeRequests:[]};
  try {
    const context = await browser.newContext({viewport:{width:1280,height:900}});
    const page = await context.newPage();
    page.on('pageerror', error => evidence.errors.push(error.message));
    page.on('request', request => {
      if (/kokoro|Kokoro|onnxruntime|transformers@/.test(request.url()) && !request.url().startsWith(base)) {
        evidence.runtimeRequests.push(request.url());
      }
    });
    await page.addInitScript(() => {
      window.readerAudioChecks = [];
      window.readerEvents = [];
      document.addEventListener('atlas-reader-state', event => window.readerEvents.push(event.detail));
      const start = AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start = function(...args) {
        const samples = this.buffer.getChannelData(0);
        let squared = 0, peak = 0, finite = true;
        for (const value of samples) { finite &&= Number.isFinite(value); squared += value * value; peak = Math.max(peak, Math.abs(value)); }
        window.readerAudioChecks.push({samples:samples.length, sampleRate:this.buffer.sampleRate,
          seconds:this.buffer.duration, rms:Math.sqrt(squared / samples.length), peak, finite});
        return start.apply(this, args);
      };
    });
    await page.goto(base + '/index.html#JN1-F19', {waitUntil:'domcontentloaded'});
    if (await page.locator('#enterAtlas').isVisible()) await page.locator('#enterAtlas').click();
    const originalRecords = await page.evaluate(() => JSON.stringify(data));
    await page.locator('[data-atlas-reader] > summary').click();
    assert.equal(evidence.runtimeRequests.length, 0, 'neural runtime must not load with the page');
    for (const voice of ['af_heart','bf_emma','am_michael','bm_george']) {
      await page.locator('[data-reader-voice]').selectOption('natural:' + voice);
      assert.equal(await page.evaluate(() => AtlasReader.preferences.voice), 'natural:' + voice);
      const count = await page.evaluate(() => window.readerAudioChecks.length);
      const started = Date.now();
      // A real click unlocks Web Audio before the asynchronous worker download.
      await page.evaluate(() => {
        const trigger = document.createElement('button');
        trigger.id = 'neural-acceptance-trigger'; trigger.textContent = 'Read acceptance sentence';
        trigger.onclick = () => AtlasReader.speak({text:'Welcome to the Jockey Hollow Atlas.', lang:'en-US', rate:1});
        document.querySelector('[data-atlas-reader]').append(trigger);
      });
      await page.locator('#neural-acceptance-trigger').click();
      await page.waitForFunction(before => readerAudioChecks.length > before, count, {timeout:240000});
      const audio = await page.evaluate(() => readerAudioChecks.at(-1));
      assert.equal(audio.sampleRate, 24000);
      assert.ok(audio.finite && audio.rms > .001 && audio.seconds > 1, 'real nonzero finite synthesized audio');
      assert.ok(!await page.evaluate(() => readerEvents.some(event => event.status === 'fallback')), 'natural audio must not be a fallback');
      await page.waitForFunction(() => readerEvents.at(-1)?.status === 'finished', null, {timeout:30000});
      evidence.voices.push({voice, elapsedMs:Date.now() - started, ...audio});
      console.log('PASS real neural voice', voice, JSON.stringify(audio));
      await page.locator('#neural-acceptance-trigger').evaluate(element => element.remove());
    }
    assert.equal(await page.evaluate(() => JSON.stringify(data)), originalRecords, 'all specimen data remains intact');
    assert.deepEqual(evidence.errors, []);
    evidence.checkedAt = new Date().toISOString();
    if (process.env.ATLAS_EVIDENCE_PATH) fs.writeFileSync(process.env.ATLAS_EVIDENCE_PATH, JSON.stringify(evidence, null, 2));
    console.log('PASS natural speech end-to-end:', base);
  } finally {
    await browser.close();
    if (server) await new Promise(resolve => server.close(resolve));
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
