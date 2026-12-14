// Serve the repository root locally on port 8765, then run with Playwright installed.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const base = process.env.ATLAS_TEST_URL || 'http://127.0.0.1:8765';
async function exercise(browser, mobile) {
  const context = await browser.newContext({
    viewport: mobile ? {width:390,height:844} : {width:1366,height:850},
    locale:'de-DE', isMobile:mobile, hasTouch:mobile
  });
  try {
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const pick = (scope, language) => page.locator(scope + ' [data-atlas-switch] button[lang="' + language + '"]').click();
    await page.goto(base + '/index.html', {waitUntil:'domcontentloaded'});
    assert.equal(await page.locator('#main h1').innerText(),'AN2-F17');
    await page.locator('a[href="?view=about"]').click();
    await page.waitForSelector('#entryGate [data-atlas-switch] button');
    const snapshot = () => page.evaluate(() => JSON.stringify(data));
    const original = await snapshot();
    assert.equal(await page.locator('html').getAttribute('lang'),'en');
    await pick('#entryGate','de');
    assert.equal(await page.locator('#enterAtlas').textContent(),'Belegarchiv');
    await page.locator('#enterAtlas').click();
    await page.evaluate(()=>window.setCurrent('JN1-F29'));
    assert.match(await page.locator('#main').innerText(),/17 Einzelbilder/);
    const filter = page.locator(mobile ? '#mImage' : '#imageFilter');
    await filter.selectOption('Spore print / preparation');
    assert.equal(await page.locator('.image-wrap').count(),3);
    await page.locator('.image-wrap').first().click();
    await page.waitForFunction(() => document.getElementById('viewerImg').naturalWidth > 0);
    await page.locator('#zoomIn').click();
    const viewerState = () => page.evaluate(() => [current, imageType, scale, tx, ty, document.getElementById('viewerImg').src]);
    const before = await viewerState();
    await pick('#viewer','en');
    assert.match(await page.locator('#viewerCap').innerText(),/Oblique view/);
    await pick('#viewer','de');
    assert.match(await page.locator('#viewerCap').innerText(),/Schrägansicht/);
    assert.deepEqual(await viewerState(),before);
    await page.locator('#closeViewer').click();
    await page.locator('#main [data-glossary="spore print"]').first().click();
    assert.match(await page.locator('#glossaryDefinition').innerText(),/Fruchtkörper/);
    await pick('.topbar','en');
    assert.match(await page.locator('#glossaryDefinition').innerText(),/deposit of spores/);
    assert.equal(await snapshot(),original);
    await pick('.topbar','de');
    await page.reload({waitUntil:'domcontentloaded'});
    assert.equal(await page.locator('html').getAttribute('lang'),'de');
    assert.deepEqual(errors,[]);
    console.log('PASS',mobile?'touch phone':'desktop','English default, glossary, gallery, language persistence and collection parity');
  } finally {
    await context.close();
  }
}
(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE_PATH});
  try {
    for (const mobile of [false,true]) await exercise(browser,mobile);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode=1; });
