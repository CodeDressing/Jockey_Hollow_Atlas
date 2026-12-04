#!/usr/bin/env node
// Validate source integrity, scientific denominators and preservation of existing records.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const {gallery} = require('./verify_atlas_images.cjs');
const root = path.resolve(__dirname, '..');
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const read = name => fs.readFileSync(path.join(root, name));
const manifest = JSON.parse(read('research/jn1-f19/microscopy-intake.json'));
const dossierPath = 'research/jn1-f19/specimen-dossier.json';
const dossier = JSON.parse(read(dossierPath));
const preparation = dossier.sources.preparation;
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-12, `${a} != ${b}`);

async function main() {
  const {records, sourcePaths} = gallery();
  const matches = records.filter(record => record.code === manifest.accession);
  assert.equal(matches.length, 1, 'one canonical accession');
  assert.equal(sourcePaths.filter(file => file === manifest.gallery).length, 1);
  const specimen = matches[0];
  const baseline = dossier.integration_baseline ?? dossier.execution_baseline;
  const editedAccessions = new Set(baseline.updated_accessions ?? [manifest.accession]);
  const unrelated = records.filter(record => !editedAccessions.has(record.code));
  assert.equal(unrelated.length, baseline.other_runtime_record_count);
  assert.equal(hash(JSON.stringify(unrelated)), baseline.other_runtime_records_json_sha256,
    'unrelated runtime records must remain byte-equivalent after JSON serialization');
  assert.deepEqual(JSON.parse(JSON.stringify(specimen.measurements[0].fields)), {
    cap_diameter_cm:'12.1', stem_top_diameter_cm:'2', stem_middle_diameter_cm:'2',
    stem_base_diameter_cm:'1.4', stem_height_cm:'11.5'
  });
  assert.equal(specimen.measurements.length, 1, 'preserve macro record; microscopy uses its separate structured field');
  const hosted = specimen.images.filter(photo => photo.filename === 'JN1-19SP.JPG');
  assert.equal(hosted.length, 1);
  assert.equal(hosted[0].original, preparation.path);
  assert.equal(hosted[0].thumb, preparation.derivative.path);
  assert.equal(hosted[0].driveSource, preparation.source_relpath);
  assert.equal(hosted[0].category, 'Spore print / preparation');
  assert.ok(!(specimen.archivedPhotos || []).some(photo => photo.filename === hosted[0].filename));
  assert.equal(specimen.images.length, 17);
  for (const field of dossier.fields) assert.equal(specimen.summary[field.label], field.value);
  assert.equal(specimen.images.filter(photo => photo.category === 'Microscopy').length, 16);
  assert.equal(new Set(manifest.images.map(image => image.sha256)).size, 16);
  const sharp = require('sharp');
  for (const image of [...manifest.images, preparation]) {
    for (const item of [image, image.derivative]) {
      const bytes = read(item.path);
      assert.equal(bytes.length, item.size_bytes, item.path);
      assert.equal(hash(bytes), item.sha256, item.path);
      const meta = await sharp(bytes).metadata();
      assert.equal(meta.width, item.width); assert.equal(meta.height, item.height);
    }
    if (image === preparation) continue;
    assert.equal(image.filename, `JN1-F19 SPM (${image.sequence}).png`);
    assert.equal(path.basename(image.path), image.filename);
  }
  const microscopy = specimen.microscopy;
  assert.deepEqual(JSON.parse(JSON.stringify(microscopy.measurements)), manifest.measurements);
  const measurements = manifest.measurements;
  assert.equal(measurements.length, 185);
  assert.equal(measurements.filter(m => m.value_um !== null).length, 179);
  const byId = new Map(measurements.map(m => [m.id, m]));
  assert.equal(byId.size, measurements.length);
  for (const m of measurements) {
    assert.equal(m.units, 'µm');
    if (m.displayed_value !== null) assert.equal(Number(m.displayed_value), m.value_um);
    else assert.equal(m.value_um, null);
    assert.ok(manifest.images.some(image => image.sequence === m.image_sequence &&
      image.path === decodeURIComponent(m.source_url)));
    if (m.status !== 'accepted') assert.equal(m.included_in_paired_statistics, false);
    if (m.status === 'duplicate') {
      const original = byId.get(m.duplicate_of);
      assert.ok(original); assert.equal(m.displayed_value, original.displayed_value);
    }
  }
  const counts = Object.fromEntries(['accepted','review','excluded','duplicate'].map(status =>
    [status, measurements.filter(m => m.status === status).length]));
  assert.deepEqual(counts, {accepted:134, review:30, excluded:18, duplicate:3});
  assert.deepEqual(JSON.parse(JSON.stringify(microscopy.stats.disposition_counts)), counts);
  for (const axis of ['length','width']) {
    const values = measurements.filter(m => m.status === 'accepted' && m.axis === axis).map(m => m.value_um);
    assert.equal(microscopy.stats[`accepted_${axis}_n`], values.length);
    assert.deepEqual(JSON.parse(JSON.stringify(microscopy.stats[`accepted_annotation_${axis}_range_um`])),
      [Math.min(...values), Math.max(...values)]);
  }
  assert.equal(microscopy.paired_spores.length, 2);
  assert.equal(new Set(microscopy.paired_spores.map(p => p.spore_id)).size, 2);
  for (const p of microscopy.paired_spores) {
    const l = byId.get(p.length_measurement_id), w = byId.get(p.width_measurement_id);
    assert.equal(l.spore_id, p.spore_id); assert.equal(w.spore_id, p.spore_id);
    assert.equal(l.axis, 'length'); assert.equal(w.axis, 'width');
    assert.equal(l.status, 'accepted'); assert.equal(w.status, 'accepted');
    assert.equal(p.length_um, l.value_um); assert.equal(p.width_um, w.value_um);
    assert.ok(l.included_in_paired_statistics && w.included_in_paired_statistics);
    near(p.q, p.length_um / p.width_um);
  }
  assert.equal(measurements.filter(m => m.included_in_paired_statistics).length, 4);
  near(microscopy.stats.mean_length_um, 10.21);
  near(microscopy.stats.mean_width_um, 3.53);
  near(microscopy.stats.mean_q, microscopy.paired_spores.reduce((sum,p) => sum + p.q, 0) / 2);
  assert.equal(microscopy.stats.unique_measured_spores, null, 'do not invent a grand unique-spore count');
  assert.equal(microscopy.equipment.magnification_objective_x, 100);
  assert.match(microscopy.equipment.calibration_status, /User-reported/);

  const urlIndex = process.argv.indexOf('--url');
  if (urlIndex >= 0) {
    const base = new URL(process.argv[urlIndex + 1]);
    const imageFiles = new Set([...manifest.images, preparation].flatMap(image => [image.path, image.derivative.path]));
    const delivery = [];
    const files = ['index.html','app.js','styles.css','data.js','measurements_data.js','supplemental_media.js',
      manifest.gallery,'research/jn1-f19/microscopy-intake.json',dossierPath,
      'research/observations/JN1-F19_microscopy_addendum_20261203.md',
      'research/observations/JN1-F19_spore_print_microscopy_20261202.md',
      ...imageFiles];
    for (const file of files) {
      const response = await fetch(new URL(file, base), {headers:{Accept:'*/*'}, signal:AbortSignal.timeout(30000)});
      assert.equal(response.status, 200, file);
      const bytes = Buffer.from(await response.arrayBuffer());
      const source = read(file);
      const sameBytes = hash(bytes) === hash(source);
      if (!sameBytes) {
        assert.ok(imageFiles.has(file), 'Live text/source bytes differ: ' + file);
        // Render's existing CDN can recompress images. A changed response is a
        // display derivative, never a replacement for the archived original.
        const expected = await sharp(source).ensureAlpha().raw().toBuffer({resolveWithObject:true});
        const actual = await sharp(bytes).ensureAlpha().raw().toBuffer({resolveWithObject:true});
        assert.deepEqual(actual.info, expected.info, 'Live image dimensions/channels differ: ' + file);
        assert.equal(hash(actual.data), hash(expected.data), 'Live image pixels differ: ' + file);
      }
      delivery.push({path:file, status:response.status, source_sha256:hash(source), response_sha256:hash(bytes),
        exact_bytes:sameBytes, pixel_equivalent:!sameBytes && imageFiles.has(file),
        cf_polished:response.headers.get('cf-polished')});
    }
    const reportIndex = process.argv.indexOf('--report');
    if (reportIndex >= 0) fs.writeFileSync(process.argv[reportIndex + 1], JSON.stringify({base:base.origin,files:delivery},null,2)+'\n');
    console.log('PASS live delivery:', files.length, 'files;', delivery.filter(file=>file.exact_bytes).length,
      'byte-exact;', delivery.filter(file=>file.pixel_equivalent).length, 'pixel-equivalent CDN display derivatives at', base.origin);
  }
  console.log('PASS JN1-F19: 1 accession, 17 originals + 17 previews, 185 overlays, 2 paired spores; unrelated records unchanged.');
}
main().catch(error => {console.error(error); process.exitCode = 1;});
