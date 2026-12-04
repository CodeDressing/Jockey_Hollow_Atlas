/* Optional natural speech: no user text is sent to a speech API.
 * Runtime and model sources/licenses: docs/atlas-reader.md.
 */
const MODEL = 'onnx-community/Kokoro-82M-v1.0-ONNX';
const REVISION = '1939ad2a8e416c0acfeecc08a694d14ef25f2231';
const RUNTIME = 'https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/dist/kokoro.web.js';
const PREFIX = 'https://huggingface.co/' + MODEL + '/resolve/';
const allowedVoices = new Set(['af_heart', 'bf_emma', 'am_michael', 'bm_george']);

// Kokoro.js 1.2.1 does not forward a revision argument and uses resolve/main
// for voice vectors. Pin only this model's URLs, within this worker alone.
const originalFetch = self.fetch.bind(self);
self.fetch = (input, options) => {
  const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
  if (url?.startsWith(PREFIX + 'main/')) {
    const pinned = PREFIX + REVISION + '/' + url.slice((PREFIX + 'main/').length);
    return originalFetch(input instanceof Request ? new Request(pinned, input) : pinned, options);
  }
  return originalFetch(input, options);
};
// The upstream cache keys say 'main'. Isolate caches by immutable model/runtime
// version so a later release can never reuse stale model or voice bytes.
if (self.caches) {
  const originalOpen = self.caches.open.bind(self.caches);
  self.caches.open = name => originalOpen(
    ['transformers-cache','kokoro-voices'].includes(name) ? 'mycoscope-kokoro-1.2.1-' + REVISION + '-' + name : name
  );
}
let modelPromise = null;
let progressTarget = null;
async function loadModel() {
  if (!modelPromise) modelPromise = (async () => {
    const {KokoroTTS} = await import(RUNTIME);
    const model = await KokoroTTS.from_pretrained(MODEL, {
      dtype:'q8', device:'wasm',
      progress_callback:progress => {
        if (progressTarget !== null && progress.status === 'progress') {
          self.postMessage({type:'progress', id:progressTarget, progress:progress.progress});
        }
      }
    });
    // Upstream generate() requests truncation after phonemizing. Even a short
    // numeric passage can expand past the context limit. Reject it intact for
    // device fallback instead of silently dropping the end or splitting a number.
    model.tokenizer = new Proxy(model.tokenizer, {
      apply(target, thisArg, args) {
        const tokens = Reflect.apply(target, thisArg, [args[0], {...args[1], truncation:false}]);
        if (tokens.input_ids.dims.at(-1) > 512) throw new RangeError('Speech exceeds the model context');
        return tokens;
      }
    });
    self.postMessage({type:'ready'});
    return model;
  })().catch(error => { modelPromise = null; throw error; });
  return modelPromise;
}
// A single queue prevents simultaneous inference on the same WASM session.
let queue = Promise.resolve();
self.onmessage = event => {
  const request = event.data || {};
  if (request.type !== 'synthesize') return;
  queue = queue.then(async () => {
    const {id, text, voice, speed} = request;
    try {
      if (typeof text !== 'string' || !text.trim() || text.length > 240 || !allowedVoices.has(voice) ||
          !Number.isFinite(speed) || speed < .6 || speed > 1.6) throw new Error('Invalid speech request');
      progressTarget = id;
      const model = await loadModel();
      const result = await model.generate(text, {voice, speed});
      if (!(result.audio instanceof Float32Array) || !result.audio.length) throw new Error('No generated audio');
      self.postMessage({type:'audio', id, audio:result.audio, samplingRate:result.sampling_rate}, [result.audio.buffer]);
    } catch {
      self.postMessage({type:'error', id});
    } finally { progressTarget = null; }
  });
};
