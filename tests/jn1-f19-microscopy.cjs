// Serve the existing Atlas root on port 8765, or set ATLAS_BASE_URL to its release URL.
// Verifies accession integration and presentation; source-byte hashes are checked separately.
const assert = require('node:assert/strict');
const {chromium} = require('playwright');

const base = (process.env.ATLAS_BASE_URL || 'http://127.0.0.1:8765').replace(/\/+$/, '');
const accession = 'JN1-F19';
const expectedNames = Array.from({length:16}, (_, i) => `JN1-F19 SPM (${i + 1}).png`);

async function assertNoPageOverflow(page, label) {
  const dimensions = await page.evaluate(() => ({
    viewport: window.innerWidth,
    page: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth)
  }));
  assert.ok(dimensions.page <= dimensions.viewport + 1,
    `${label}: page width ${dimensions.page} exceeds viewport ${dimensions.viewport}`);
}

async function exercise(browser, mobile) {
  const context = await browser.newContext({
    viewport: mobile ? {width:390, height:844} : {width:1366, height:900},
    locale:'de-DE', isMobile:mobile, hasTouch:mobile
  });
  try {
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(base + '/#' + accession, {waitUntil:'domcontentloaded'});
    if (await page.locator('#enterAtlas').isVisible()) await page.locator('#enterAtlas').click();
    await page.waitForSelector('#main .microscopy-record');

    assert.equal(await page.locator('#main h1').innerText(), accession);
    assert.equal(await page.locator('html').getAttribute('lang'), 'en', 'English remains the default');
    const record = await page.evaluate(code => {
      const matches = data.filter(item => item.code === code);
      return {count:matches.length, specimen:matches[0]};
    }, accession);
    assert.equal(record.count, 1, 'exactly one canonical JN1-F19 accession');
    const specimen = record.specimen;
    assert.ok(specimen.microscopy, 'structured microscopy is attached to the existing accession');
    const microscopy = specimen.microscopy;
    const images = specimen.images.filter(image => image.category === 'Microscopy');
    assert.equal(images.length, 16, 'all 16 microscopy originals are linked');
    assert.deepEqual(images.map(image => image.filename).sort(), expectedNames.slice().sort());
    assert.equal(new Set(images.map(image => decodeURIComponent(image.original))).size, 16,
      'no duplicate original image paths');
    for (const image of images) {
      assert.match(image.original, /^assets\//, 'gallery originals are repository assets');
      assert.ok(decodeURIComponent(image.original).endsWith('/' + image.filename),
        'original filename is preserved: ' + image.filename);
    }
    const macro = specimen.measurements.find(item => item.source_id === 'JN1 F19');
    assert.ok(macro, 'the previous macro measurement source remains present');
    assert.deepEqual(macro.fields, {
      cap_diameter_cm:'12.1', stem_top_diameter_cm:'2', stem_middle_diameter_cm:'2',
      stem_base_diameter_cm:'1.4', stem_height_cm:'11.5'
    }, 'previous macro measurements remain unchanged');
    assert.match(await page.locator('#main .measurement-section').innerText(), /12\.1\s*cm/);
    const prepName = 'JN1-19SP.JPG';
    assert.equal(specimen.images.length, 23);
    assert.ok(!(specimen.archivedPhotos || []).some(image => image.filename === prepName));
    const hero = page.locator('#main .hero');
    for (const label of ['Pileus and hymenophore fragments', 'Spore-print deposition', 'Spore-print colour',
      'Spore shape and arrangement', 'Internal bodies', 'Preparation method', 'Macroscopic measurement source', 'Field characters']) {
      const field = hero.locator('.summary-item').filter({has:page.getByRole('heading', {name:label, exact:true})});
      assert.equal(await field.locator('p').innerText(), specimen.summary[label]);
    }
    assert.equal(await page.locator('#main .partial-badge').innerText(), 'PARTIAL DATA SET');
    const dimensions = page.locator('#main .measurement-section .summary-item p');
    assert.deepEqual(await dimensions.allInnerTexts(), ['12.1 cm', '2 cm', '2 cm', '1.4 cm', '11.5 cm']);

    const section = page.locator('#main .microscopy-record');
    assert.match(await section.innerText(), /Motic BA310/);
    assert.match(await section.innerText(), /Moticam 2300/);
    assert.match(await section.innerText(), /Objective magnification/i);
    assert.match(await section.innerText(), /Camera \/ display magnification/i);
    assert.ok(await section.locator('.microscopy-provenance a').count() > 0,
      'clickable source and provenance references are visible');
    assert.ok(await section.locator('.microscopy-review li').count() > 0,
      'scientific uncertainty notes are visible');
    assert.doesNotMatch(await section.innerText(), /\bNaN\b|\bundefined\b|\bInfinity\b/);

    const pairs = microscopy.paired_spores || [];
    assert.equal(await section.locator('.microscopy-pairs tbody tr').count(), pairs.length);
    for (let i = 0; i < pairs.length; i++) {
      const pair = pairs[i];
      assert.ok(Number.isFinite(pair.q) && pair.length_um > 0 && pair.width_um > 0);
      assert.ok(Math.abs(pair.q - pair.length_um / pair.width_um) < 1e-6,
        'Q is reproducible from paired dimensions');
      const row = section.locator('.microscopy-pairs tbody tr').nth(i);
      assert.equal((await row.locator('td').nth(2).innerText()).trim(), pair.q.toFixed(4));
      for (let column = 0; column < 3; column++) {
        assert.ok(await row.locator('td').nth(column).evaluate(cell => {
          const range = document.createRange();
          range.selectNodeContents(cell);
          return new Set([...range.getClientRects()].map(rect => Math.round(rect.top))).size <= 1;
        }), 'each paired dimension and Q stays readable on one line');
      }
    }
    if (!pairs.length) assert.ok(await section.locator('.microscopy-no-pairs').isVisible());

    const ledger = section.locator('.microscopy-ledger');
    assert.equal(await ledger.count(), 1, 'the complete overlay ledger is available');
    await ledger.locator(':scope > summary').click();
    assert.equal(await ledger.locator('tbody tr').count(), microscopy.measurements.length);
    for (const status of ['accepted','review','excluded','duplicate']) {
      const expected = microscopy.measurements.filter(item => item.status === status).length;
      assert.equal(await ledger.locator(`[data-measurement-status="${status}"]`).count(), expected);
    }
    await assertNoPageOverflow(page, mobile ? 'phone with ledger expanded' : 'desktop with ledger expanded');

    const filter = page.locator(mobile ? '#mImage' : '#imageFilter');
    await filter.selectOption('Spore print / preparation');
    const prep = page.locator('#main .image-wrap');
    assert.equal(await prep.count(), 1);
    assert.equal(await prep.getAttribute('data-name'), prepName);
    await prep.locator('img').evaluate(image => image.decode());
    await prep.click();
    const viewer = page.locator('#viewerImg');
    await viewer.evaluate(image => image.decode());
    assert.equal(await viewer.evaluate(image => image.naturalWidth), 2048);
    await page.locator('#closeViewer').click();
    await filter.selectOption('Microscopy');
    assert.equal(await page.locator('#main .image-wrap').count(), 16,
      'Microscopy filter displays all 16 source images');
    const galleryImages = page.locator('#main .image-card img');
    for (let i = 0; i < 16; i++) {
      const image = galleryImages.nth(i);
      await image.scrollIntoViewIfNeeded();
      await image.evaluate(element => element.decode());
      assert.ok(await image.evaluate(element => element.naturalWidth > 0), 'gallery image decodes');
    }
    await page.locator('#main .image-wrap').first().click();
    await page.waitForFunction(() => document.getElementById('viewerImg').naturalWidth > 0);
    const firstOriginal = await page.locator('#main .image-wrap').first().getAttribute('data-file');
    assert.equal(await page.locator('#viewerImg').getAttribute('src'), firstOriginal,
      'the image viewer loads the original rather than a thumbnail');
    await page.locator('#closeViewer').click();

    await filter.selectOption('ALL');
    const scientificSnapshot = await page.evaluate(() => JSON.stringify(data));
    for (const language of ['de','en']) {
      await page.locator(`.topbar [data-atlas-switch] button[lang="${language}"]`).click();
      assert.equal(await page.locator('html').getAttribute('lang'), language);
      assert.equal(await page.evaluate(() => JSON.stringify(data)), scientificSnapshot,
        'language toggle does not mutate scientific data');
      assert.equal(await page.locator('#main .image-wrap').count(), 23);
      assert.doesNotMatch(await section.innerText(), /\bNaN\b|\bundefined\b|\bInfinity\b/);
      await assertNoPageOverflow(page, `${mobile ? 'phone' : 'desktop'} language ${language}`);
    }
    assert.deepEqual(errors, [], 'no browser runtime errors');
    console.log('PASS', mobile ? 'touch phone' : 'desktop',
      'JN1-F19 single accession, 16 microscopy images + preparation photograph, preserved macro data, microscopy ledger, Q, language and layout');
  } finally {
    await context.close();
  }
}

(async () => {
  const browser = await chromium.launch({
    executablePath:process.env.CHROMIUM_EXECUTABLE_PATH,
    headless:true, args:['--no-sandbox']
  });
  try {
    for (const mobile of [false,true]) await exercise(browser, mobile);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
