#!/usr/bin/env node
// Ledger: 01 Public gallery inventory, 02 Evidence manifests, 03 HTTP verification.
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const imageTypes = {
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png',
  '.webp': 'image/webp', '.gif': 'image/gif', '.avif': 'image/avif'
};

// SECTION 01 — Public gallery inventory
function hasImageSignature(bytes, type) {
  const ascii = (start, end) => bytes.toString('ascii', start, end);
  switch (type) {
    case 'image/jpeg': return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    case 'image/png': return bytes.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'));
    case 'image/gif': return ['GIF87a', 'GIF89a'].includes(ascii(0, 6));
    case 'image/webp': return ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP';
    case 'image/avif': return ascii(4, 8) === 'ftyp' && ['avif', 'avis'].includes(ascii(8, 12));
  }
}

function asset(reference) {
  assert.match(reference, /^assets\//, 'Expected an Atlas image path');
  const file = decodeURIComponent(reference);
  const resolved = fs.realpathSync(path.join(root, file));
  assert.ok(resolved.startsWith(path.join(root, 'assets') + path.sep), file);
  const type = imageTypes[path.extname(file).toLowerCase()];
  assert.ok(type, 'Unsupported public image format: ' + file);
  const bytes = fs.readFileSync(resolved);
  assert.ok(hasImageSignature(bytes, type), 'Invalid image signature: ' + file);
  return {file, type, size: bytes.length, sha: sha256(bytes)};
}

function gallery() {
  const context = vm.createContext({window: {}});
  const sourcePaths = [...read('index.html').matchAll(/<script\s+src="([^"]+)"/g)].map(m => m[1].replace(/^app[.]js[?]v=\d+$/, 'app.js'));
  const appIndex = sourcePaths.indexOf('app.js');
  assert.ok(appIndex >= 0, 'Atlas app.js loader is missing');
  for (const file of sourcePaths.slice(0, appIndex)) {
    const source = read(file);
    assert.doesNotMatch(source, /https?:\/\/(?:drive\.google\.com|[^/]*googleusercontent\.com)\//i, file);
    vm.runInContext(source, context, {filename: file, timeout: 5000});
  }
  const app = read('app.js');
  const mergeEnd = 'mergeMovies();';
  const end = app.indexOf(mergeEnd);
  assert.ok(end >= 0, 'Atlas media merge boundary is missing');
  vm.runInContext(app.slice(0, end + mergeEnd.length), context, {filename: 'app.js', timeout: 5000});
  const records = vm.runInContext('data', context);
  const refs = new Set();
  function include(photo) {
    assert.ok(photo.original, 'Published image lacks an original: ' + photo.filename);
    assert.ok(photo.category?.trim() && photo.caption?.trim(),
      'Published image lacks a category or caption: ' + photo.filename);
    refs.add(photo.original);
    if (photo.thumb) refs.add(photo.thumb);
  }
  for (const record of records) {
    const paths = new Set();
    for (const photo of record.images || []) {
      const file = decodeURIComponent(photo.original);
      assert.ok(!paths.has(file), record.code + ' has a duplicate gallery path: ' + file);
      paths.add(file);
    }
    for (const photo of record.images || []) include(photo);
    for (const movie of record.movies || []) if (movie.poster) refs.add(movie.poster);
  }
  for (const photo of context.window.DRIVE_PHOTOS || []) {
    if (photo.publication_status === 'archive-only') {
      assert.ok(!photo.original && !photo.thumb && !photo.drive_view && !photo.id, photo.filename);
    } else {
      include(photo);
    }
  }
  const images = new Map();
  for (const ref of refs) {
    const file = decodeURIComponent(ref);
    if (!images.has(file)) images.set(file, asset(ref));
  }
  const archived = records.reduce((count, record) => count + (record.archivedPhotos || []).length, 0);
  const coverageByCode = vm.runInContext(
    'Object.fromEntries(data.map(s => [s.code, {badge: fullDataSetState(s), hold: SCIENTIFIC_HOLD_CODES.has(s.code)}]))', context);
  return {images, records, archived, sourcePaths, coverageByCode};
}

async function decodeImage(bytes, file, expected) {
  const sharp = require('sharp');
  const {info} = await sharp(bytes, {failOn: 'error'}).raw().toBuffer({resolveWithObject: true});
  assert.ok(info.width > 0 && info.height > 0, 'Image has no decoded pixels: ' + file);
  if (expected) assert.deepEqual([info.width, info.height], [expected.width, expected.height], file);
}

// SECTION 02 — Evidence manifests
function verifyManifests({records, images, sourcePaths}) {
  let manifests = 0;
  let captures = 0;
  for (const entry of fs.readdirSync(path.join(root, 'research'), {withFileTypes: true})) {
    if (!entry.isDirectory()) continue;
    const manifestPath = path.join('research', entry.name, 'microscopy-intake.json');
    if (!fs.existsSync(path.join(root, manifestPath))) continue;
    const manifest = JSON.parse(read(manifestPath));
    assert.equal(entry.name, manifest.accession.toLowerCase());
    assert.ok(manifest.publication_authority, 'Missing publication authorization: ' + manifestPath);
    if (manifest.gallery) {
      assert.ok(sourcePaths.indexOf(manifest.gallery) >= 0 &&
        sourcePaths.indexOf(manifest.gallery) < sourcePaths.indexOf('app.js'), manifest.gallery);
    }
    const record = records.find(item => item.code === manifest.accession);
    assert.ok(record, 'Missing accession: ' + manifest.accession);
    assert.ok(manifest.images.length > 0, manifestPath);
    const unique = new Set();
    for (const entry of manifest.images) {
      const file = `assets/${manifest.accession.toLowerCase()}/microscopy/${entry.filename}`;
      assert.ok(!unique.has(file), 'Duplicate manifest image: ' + file);
      unique.add(file);
      const image = images.get(file);
      assert.ok(image, 'Missing published manifest image: ' + file);
      assert.equal(image.size, entry.size_bytes ?? entry.bytes, file);
      assert.equal(image.sha, entry.sha256, file);
      const linked = record.images.filter(photo => decodeURIComponent(photo.original) === file);
      assert.equal(linked.length, 1, 'Expected one image on its accession: ' + file);
      assert.equal(linked[0].category, 'Microscopy', file);
      assert.equal(linked[0].filename, entry.filename, file);
      if (entry.caption) assert.equal(linked[0].caption, entry.caption, file);
      captures++;
    }
    manifests++;
  }
  return {manifests, captures};
}

function verifyRestorationManifest({records, images}) {
  const manifest = JSON.parse(read('research/atlas_priority_display_manifest_20261120.json'));
  assert.ok(manifest.publication_authority);
  assert.equal(manifest.images.length, 32);
  const paths = new Set();
  for (const entry of manifest.images) {
    const {accession, filename, path: file, sha256, width, height} = entry;
    assert.ok(!paths.has(file), 'Duplicate restoration manifest path: ' + file);
    paths.add(file);
    const image = images.get(file);
    assert.equal(image?.sha, sha256, 'Missing or changed restoration asset: ' + file);
    const associations = Array.from(records).flatMap(record => (record.images || [])
      .filter(photo => decodeURIComponent(photo.original) === file)
      .map(photo => [record.code, photo.filename]));
    assert.deepEqual(associations, [[accession, filename]], file);
    image.dimensions = {width, height};
  }
}

// SECTION 03 — Anonymous HTTP verification
async function verifyHttp(origin, images, accessOnly, decode) {
  const base = new URL(origin);
  assert.ok(['https:', 'http:'].includes(base.protocol) && !base.username && !base.password);
  const queue = [...images.values()];
  const failures = [];
  const byteDifferences = [];
  async function worker() {
    while (queue.length) {
      const {file, type, size, sha, dimensions} = queue.pop();
      const url = new URL(file.split('/').map(encodeURIComponent).join('/'), base);
      try {
        const response = await fetch(url, {redirect: 'error', signal: AbortSignal.timeout(45000)});
        assert.equal(response.status, 200);
        const mime = response.headers.get('content-type')?.split(';')[0];
        assert.equal(mime, type);
        const body = Buffer.from(await response.arrayBuffer());
        assert.ok(hasImageSignature(body, type), 'Invalid image signature');
        if (decode) await decodeImage(body, file, dimensions);
        if (body.length !== size || sha256(body) !== sha) {
          byteDifferences.push({file, expectedBytes: size, receivedBytes: body.length,
            cdnOptimization: response.headers.get('cf-polished')});
        }
      } catch (error) {
        failures.push({file, error: error.message, cause: error.cause?.message});
      }
    }
  }
  await Promise.all(Array.from({length: 12}, worker));
  console.log(JSON.stringify({origin: base.origin, checked: images.size,
    accessible: images.size - failures.length, exactBytes: images.size - failures.length - byteDifferences.length,
    decoded: decode ? images.size - failures.length : null,
    byteDifferences: byteDifferences.length, cdnOptimizedDifferences: byteDifferences.filter(row => row.cdnOptimization).length,
    byteDifferenceExamples: byteDifferences.slice(0, 5), failures}, null, 2));
  assert.equal(failures.length, 0, 'Atlas HTTP image access verification failed');
  if (!accessOnly) assert.equal(byteDifferences.length, 0, 'Atlas HTTP image byte verification failed');
}

async function main() {
  const args = process.argv.slice(2);
  const accessOnly = args.includes('--access-only');
  const decode = args.includes('--decode');
  const origins = args.filter(arg => arg !== '--access-only' && arg !== '--decode');
  assert.ok(origins.length <= 1 && (!accessOnly || origins.length === 1),
    'Usage: node scripts/verify_atlas_images.cjs [--decode] [--access-only] [http-origin]');
  const inventory = gallery();
  const manifests = verifyManifests(inventory);
  verifyRestorationManifest(inventory);
  console.log(JSON.stringify({records: inventory.records.length, uniqueImagePaths: inventory.images.size,
    archivedPhotoRecords: inventory.archived, ...manifests}));
  if (origins[0]) await verifyHttp(origins[0], inventory.images, accessOnly, decode);
  else if (decode) {
    for (const {file, dimensions} of inventory.images.values()) {
      await decodeImage(fs.readFileSync(path.join(root, file)), file, dimensions);
    }
    console.log('Decoded all ' + inventory.images.size + ' local image paths');
  }
}

module.exports = {gallery};
if (require.main === module) main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
