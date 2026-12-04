/* Behavioral regression for shared reader controls. The worker/audio mocks make
 * races reproducible; real model synthesis is verified separately before release.
 * Run: node tests/atlas-reader.cjs
 * Optional: ATLAS_TEST_URL, ATLAS_BROWSER=chromium|firefox|webkit|all,
 * CHROMIUM_EXECUTABLE_PATH, ATLAS_BROWSER_ARGS (JSON Chromium argument array).
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
let playwright;
try { playwright = require('playwright'); }
catch { playwright = require(path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES, 'playwright')); }

function installMocks({noNative = false, blockedStorage = false} = {}) {
  const trace = window.readerTest = {
    utterances:[], workers:[], requests:[], sources:[], contexts:[], states:[],
    voices:[
      {name:'Eve Natural', voiceURI:'test-eve', lang:'en-US', default:false, localService:true},
      {name:'Alex', voiceURI:'test-alex', lang:'en-GB', default:true, localService:true},
      {name:'Hans', voiceURI:'test-hans', lang:'de-DE', default:false, localService:true}
    ],
    current:null, cancels:0, pauses:0, resumes:0
  };
  document.addEventListener('atlas-reader-state', event => trace.states.push(event.detail));
  class DeviceSpeech extends EventTarget {
    constructor() { super(); this.paused = false; }
    getVoices() { return trace.voices.slice(); }
    speak(utterance) {
      trace.current = utterance;
      trace.utterances.push({text:utterance.text, lang:utterance.lang, rate:utterance.rate,
        voice:utterance.voice?.name || null, volume:utterance.volume});
      queueMicrotask(() => { if (!this.paused && trace.current === utterance) utterance.onstart?.({}); });
    }
    cancel() { trace.cancels++; trace.current = null; }
    pause() { trace.pauses++; this.paused = true; }
    resume() { trace.resumes++; this.paused = false; }
  }
  Object.defineProperty(window, 'speechSynthesis', {configurable:true, value:noNative ? undefined : new DeviceSpeech()});
  Object.defineProperty(window, 'SpeechSynthesisUtterance', {configurable:true, value:noNative ? undefined : class {
    constructor(text) { this.text = text; this.lang = ''; this.rate = 1; this.pitch = 1; this.volume = 1; }
  }});
  trace.finishDevice = () => {
    const current = trace.current;
    trace.current = null;
    current?.onend?.({});
  };
  class TestWorker {
    constructor(url, options) {
      this.url = String(url); this.options = options; this.terminated = false;
      trace.workers.push(this);
    }
    postMessage(request) { trace.requests.push({worker:this, ...request}); }
    terminate() { this.terminated = true; }
  }
  Object.defineProperty(window, 'Worker', {configurable:true, value:TestWorker});
  trace.reply = (index, type = 'audio') => {
    const request = trace.requests[index];
    if (!request) throw new Error('No requested speech at index ' + index);
    // Deliberately permit a late response after termination to exercise stale-result handling.
    request.worker.onmessage?.({data:type === 'audio' ? {
      type:'audio', id:request.id, audio:new Float32Array(240).fill(.1), samplingRate:24000
    } : {type, id:request.id}});
  };
  class TestAudioContext {
    constructor() { this.state = 'suspended'; this.destination = {}; trace.contexts.push(this); }
    resume() { this.state = 'running'; return Promise.resolve(); }
    suspend() { this.state = 'suspended'; return Promise.resolve(); }
    close() { this.state = 'closed'; return Promise.resolve(); }
    createBuffer(channels, length, rate) { return {copyToChannel(){}, channels, length, rate}; }
    createGain() { return {gain:{value:1}, connect(){}, disconnect(){}}; }
    createBufferSource() {
      const source = {
        context:this, started:false, stopped:false, connect(){}, disconnect(){},
        start() { this.started = true; trace.sources.push(this); },
        stop() { this.stopped = true; this.onended?.({}); }
      };
      return source;
    }
  }
  Object.defineProperty(window, 'AudioContext', {configurable:true, value:TestAudioContext});
  Object.defineProperty(window, 'webkitAudioContext', {configurable:true, value:TestAudioContext});
  trace.finishAudio = index => trace.sources[index]?.onended?.({});
  if (blockedStorage) Object.defineProperty(window, 'localStorage', {
    configurable:true, get() { throw new DOMException('Storage blocked for test', 'SecurityError'); }
  });
}

async function localServer() {
  if (process.env.ATLAS_TEST_URL) return {origin:process.env.ATLAS_TEST_URL.replace(/\/$/, ''), close:async () => {}};
  const root = path.resolve(__dirname, '..');
  const types = {'.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json',
    '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.png':'image/png', '.webp':'image/webp', '.svg':'image/svg+xml'};
  const server = http.createServer((request, response) => {
    let file;
    try { file = path.resolve(root, '.' + decodeURIComponent(new URL(request.url, 'http://localhost').pathname)); }
    catch { response.writeHead(400).end(); return; }
    if (file !== root && !file.startsWith(root + path.sep)) { response.writeHead(403).end(); return; }
    if (file === root) file = path.join(root, 'index.html');
    let stat;
    try { stat = fs.statSync(file); } catch { response.writeHead(404).end(); return; }
    if (!stat.isFile()) { response.writeHead(404).end(); return; }
    response.writeHead(200, {'Content-Type':types[path.extname(file).toLowerCase()] || 'application/octet-stream'});
    fs.createReadStream(file).pipe(response);
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  return {origin:'http://127.0.0.1:' + server.address().port, close:() => new Promise(resolve => server.close(resolve))};
}

async function open(page, origin, file = 'index.html#JN1-F19') {
  await page.goto(origin + '/' + file, {waitUntil:'domcontentloaded'});
  await page.waitForFunction(() => Boolean(window.AtlasReader));
  const enter = page.locator('#enterAtlas');
  if (await enter.count() && await enter.isVisible()) await enter.click();
  const details = page.locator('[data-atlas-reader]');
  assert.equal(await details.count(), 1, file + ' has one shared control');
  // Preserve the existing encrypted exhibit's access gate; no passcode is needed
  // to verify that its reader module adopts the same stored preference.
  if (file === 'classified.html' && await page.locator('#gate').isVisible()) return;
  if (!(await details.getAttribute('open') !== null)) await details.locator(':scope > summary').click();
}

async function flush(page) {
  await page.evaluate(() => new Promise(resolve => setTimeout(resolve, 0)));
}

async function suite(browser, name, origin) {
  const context = await browser.newContext({viewport:{width:1280,height:900}});
  await context.addInitScript(installMocks, {});
  // The tests target reader behavior. Unrelated 3D CDNs are intentionally not needed.
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    return url.origin === origin || !/^https?:$/.test(url.protocol) ? route.continue() : route.abort();
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  try {
    await open(page, origin);
    const originalData = await page.evaluate(() => JSON.stringify(data));
    const voice = page.locator('[data-reader-voice]');
    const preview = page.locator('[data-reader-preview]');
    const stop = page.locator('[data-reader-stop]');
    const pause = page.locator('[data-reader-pause]');
    assert.equal(await page.evaluate(() => readerTest.workers.length), 0, 'initial load does not download a model');
    await voice.selectOption('device:en-US:test-eve');
    await preview.click();
    assert.equal(await page.evaluate(() => readerTest.utterances.at(-1).voice), 'Eve Natural');
    assert.equal(await page.evaluate(() => readerTest.workers.length), 0, 'device preview does not start a neural worker');
    await pause.click();
    assert.equal(await page.evaluate(() => readerTest.pauses), 1);
    await pause.click();
    assert.equal(await page.evaluate(() => readerTest.resumes), 1);
    await stop.click();
    assert.ok(await stop.isDisabled());
    await preview.click();
    await pause.click();
    await stop.click();
    assert.equal(await page.evaluate(() => speechSynthesis.paused), false,
      'Stop clears the native paused state left behind by Web Speech cancel');
    await preview.click();
    assert.equal(await page.evaluate(() => speechSynthesis.paused), false,
      'a new device reading is not silently queued behind an old pause');
    await stop.click();

    // Asynchronous OS voice changes and stale saved preferences never pick a wrong language.
    await page.evaluate(() => {
      readerTest.voices = readerTest.voices.filter(voice => voice.voiceURI !== 'test-eve');
      speechSynthesis.dispatchEvent(new Event('voiceschanged'));
    });
    assert.equal(await voice.inputValue(), 'device:en-US:test-eve');
    await preview.click();
    assert.equal(await page.evaluate(() => readerTest.utterances.at(-1).voice), 'Alex');
    await stop.click();
    await page.evaluate(() => {
      readerTest.voices.push({name:'Sabine Premium', voiceURI:'test-sabine', lang:'de-DE', localService:true});
      speechSynthesis.dispatchEvent(new Event('voiceschanged'));
    });
    assert.equal(await voice.locator('option[value="device:de-DE:test-sabine"]').count(), 1);
    await voice.selectOption('natural:af_heart');
    assert.equal(await page.evaluate(() => readerTest.workers.length), 0, 'choosing natural voice alone is not a download');
    await page.evaluate(() => AtlasReader.speak({text:'Die Sporen sind noch nicht bestimmt.', lang:'de-DE'}));
    assert.equal(await page.evaluate(() => readerTest.utterances.at(-1).voice), 'Sabine Premium');
    assert.equal(await page.evaluate(() => readerTest.workers.length), 0, 'German text uses German device voice');
    await stop.click();

    // Every word of a long source survives sentence chunking, including numbers and units.
    await voice.selectOption('device:auto');
    const longText = Array.from({length:32}, (_, i) => `Observation ${i + 1}: spores measure 10.54 × 3.52 µm; identification remains uncertain.`).join(' ') +
      ' Unbreakable test identifier: ' + 'ABC123'.repeat(60) + '.';
    const deviceResult = await page.evaluate(text => {
      const start = readerTest.utterances.length;
      AtlasReader.speak({text, lang:'en-US'});
      for (let guard = 0; readerTest.current && guard < 1000; guard++) readerTest.finishDevice();
      return readerTest.utterances.slice(start).map(item => item.text);
    }, longText);
    assert.ok(deviceResult.length > 2, 'long readback is delivered in bounded chunks');
    assert.equal(deviceResult.join(' '), longText, 'the spoken source has no dropped or duplicated words');

    // Download/generation cancellation must remain effective even if an obsolete worker replies.
    await voice.selectOption('natural:af_heart');
    await preview.click();
    await page.waitForFunction(() => readerTest.requests.length === 1);
    await stop.click();
    assert.equal(await page.evaluate(() => readerTest.workers[0].terminated), true);
    await page.evaluate(() => readerTest.reply(0));
    await flush(page);
    assert.equal(await page.evaluate(() => readerTest.sources.length), 0, 'a stopped download cannot start stale audio');

    // Pause remains paused when the first generated audio arrives.
    await preview.click();
    await page.waitForFunction(() => readerTest.requests.length === 2);
    await pause.click();
    await page.evaluate(() => readerTest.reply(1));
    await page.waitForFunction(() => readerTest.sources.length === 1);
    assert.equal(await page.evaluate(() => readerTest.sources[0].context.state), 'suspended');
    assert.match(await pause.innerText(), /Resume/);
    await pause.click();
    assert.equal(await page.evaluate(() => readerTest.sources[0].context.state), 'running');
    await stop.click();
    assert.equal(await page.evaluate(() => readerTest.sources[0].stopped), true);

    // A long read starts one chunk, prefetches the next, and cancels both on record navigation.
    const before = await page.evaluate(() => ({requests:readerTest.requests.length, sources:readerTest.sources.length}));
    await page.evaluate(text => AtlasReader.speak({text, lang:'en-US'}), longText);
    await page.waitForFunction(count => readerTest.requests.length > count, before.requests);
    await page.evaluate(index => readerTest.reply(index), before.requests);
    await page.waitForFunction(count => readerTest.sources.length > count, before.sources);
    await page.waitForFunction(count => readerTest.requests.length > count + 1, before.requests);
    await page.evaluate(() => setCurrent('JN1-F8'));
    await page.evaluate(index => readerTest.reply(index), before.requests + 1);
    await flush(page);
    assert.equal(await page.evaluate(() => readerTest.sources.length), before.sources + 1, 'queued audio is discarded after changing specimens');
    assert.equal(await page.evaluate(index => readerTest.sources[index].stopped, before.sources), true);
    assert.equal(await page.evaluate(() => JSON.stringify(data)), originalData, 'reader choices do not modify scientific records');

    // A failure during a paused download must not resume speech without a user action.
    const pausedFailure = await page.evaluate(() => ({requests:readerTest.requests.length, utterances:readerTest.utterances.length}));
    await preview.click();
    await page.waitForFunction(index => readerTest.requests.length > index, pausedFailure.requests);
    await pause.click();
    await page.evaluate(index => readerTest.reply(index, 'error'), pausedFailure.requests);
    await page.waitForFunction(() => readerTest.states.at(-1).mode === 'device');
    assert.equal(await page.evaluate(() => readerTest.utterances.length), pausedFailure.utterances,
      'paused neural failure does not start device fallback automatically');
    assert.match(await pause.innerText(), /Resume/);
    await pause.click();
    await page.waitForFunction(count => readerTest.utterances.length > count, pausedFailure.utterances);
    assert.equal(await page.evaluate(() => speechSynthesis.paused), false);
    await stop.click();

    // A failed neural provider falls back to the matching device voice.
    const errorIndex = await page.evaluate(() => readerTest.requests.length);
    await preview.click();
    await page.waitForFunction(index => readerTest.requests.length > index, errorIndex);
    await page.evaluate(index => readerTest.reply(index, 'error'), errorIndex);
    await page.waitForFunction(() => readerTest.states.at(-1).mode === 'device');
    assert.equal(await page.evaluate(() => readerTest.utterances.at(-1).voice), 'Alex');
    await stop.click();

    // Female/male choices and speed persist across reload and every Atlas entry page.
    await voice.selectOption('natural:bf_emma');
    await page.locator('[data-reader-pace]').evaluate(element => {
      element.value = '1.15'; element.dispatchEvent(new Event('input', {bubbles:true}));
    });
    await page.reload({waitUntil:'domcontentloaded'});
    await page.waitForFunction(() => window.AtlasReader?.preferences.voice === 'natural:bf_emma');
    assert.equal(await page.evaluate(() => AtlasReader.preferences.rate), 1.15);
    if (await page.locator('#enterAtlas').isVisible()) await page.locator('#enterAtlas').click();
    const details = page.locator('[data-atlas-reader]');
    if (!(await details.getAttribute('open') !== null)) await details.locator('summary').click();
    await voice.selectOption('natural:bm_george');
    for (const file of ['safety.html','sandbox.html','classified.html','trametes.html','index.html#JN1-F19']) {
      await open(page, origin, file);
      assert.deepEqual(await page.evaluate(() => AtlasReader.preferences), {voice:'natural:bm_george', rate:1.15}, file + ' shares saved preferences');
      assert.equal(await page.evaluate(() => readerTest.workers.length), 0, file + ' does not auto-load the model');
    }

    // The reader follows the optional German interface without altering source language.
    await page.locator('.topbar [data-atlas-switch] button[lang="de"]').click();
    assert.match(await page.locator('[data-atlas-reader] > summary').innerText(), /Vorlesestimme/);
    await page.evaluate(() => AtlasReader.speak(AtlasReader.makeUtterance('English source text remains English.')));
    await page.waitForFunction(() => readerTest.requests.length === 1);
    assert.equal(await page.evaluate(() => readerTest.requests[0].text), 'English source text remains English.');
    await page.evaluate(() => AtlasReader.stop());
    await page.locator('.topbar [data-atlas-switch] button[lang="en"]').click();

    await page.setViewportSize({width:390,height:844});
    assert.ok(await page.locator('[data-atlas-reader]').evaluate(element => {
      const rect = element.getBoundingClientRect();
      return rect.left >= 0 && rect.right <= document.documentElement.clientWidth + 1;
    }), 'expanded reader fits a 390px viewport');
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1), 'reader introduces no horizontal overflow');
    await page.locator('[data-reader-voice]').press('Escape');
    assert.equal(await page.locator('[data-atlas-reader]').getAttribute('open'), null);
    assert.ok(await page.locator('[data-atlas-reader] > summary').evaluate(element => element === document.activeElement));
    assert.deepEqual(errors, [], 'no browser exceptions in reader integration');
    console.log('PASS ' + name + ': voice choice, persistence, source integrity, language, cancellation, pause/resume, fallback, phone layout');
  } finally { await context.close(); }

  // Neural speech does not depend on the OS speech API; blocked storage is optional.
  const independent = await browser.newContext({viewport:{width:390,height:844}});
  await independent.addInitScript(installMocks, {noNative:true, blockedStorage:true});
  const fallbackPage = await independent.newPage();
  const failures = [];
  fallbackPage.on('pageerror', error => failures.push(error.message));
  try {
    await open(fallbackPage, origin, 'safety.html');
    assert.equal(await fallbackPage.evaluate(() => AtlasReader.supported), true);
    await fallbackPage.locator('[data-reader-voice]').selectOption('natural:af_heart');
    await fallbackPage.locator('[data-reader-preview]').click();
    await fallbackPage.waitForFunction(() => readerTest.requests.length === 1);
    await fallbackPage.evaluate(() => readerTest.reply(0));
    await fallbackPage.waitForFunction(() => readerTest.sources.length === 1);
    await fallbackPage.locator('[data-reader-stop]').click();
    assert.equal(await fallbackPage.evaluate(() => readerTest.sources[0].stopped), true);
    assert.deepEqual(failures, [], 'missing OS voices and denied storage do not break the reader');
    console.log('PASS ' + name + ': natural voice without native speech and with blocked storage');
  } finally { await independent.close(); }
}

(async () => {
  const server = await localServer();
  const requested = process.env.ATLAS_BROWSER || 'all';
  const engines = requested === 'all' ? ['chromium','firefox','webkit'] : requested.split(',');
  try {
    for (const name of engines) {
      assert.ok(playwright[name], 'unknown browser ' + name);
      const options = {headless:true};
      if (name === 'chromium') {
        options.executablePath = process.env.CHROMIUM_EXECUTABLE_PATH || (fs.existsSync('/tmp/chromium') ? '/tmp/chromium' : undefined);
        options.args = ['--no-sandbox','--disable-dev-shm-usage', ...JSON.parse(process.env.ATLAS_BROWSER_ARGS || '[]')];
      }
      const browser = await playwright[name].launch(options);
      try { await suite(browser, name, server.origin); }
      finally { await browser.close(); }
    }
  } finally { await server.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
