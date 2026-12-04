# Atlas reader voices

## Visitor controls

Open **Reader voice** at the top of the Atlas or a MycoSim page. The preference is shared by all existing Read, pronunciation, and lesson narration controls on the same site origin.

The device voice remains the default. The visitor can choose one of four optional natural English voices:

| Name | Voice | Accent | Model identifier |
| --- | --- | --- | --- |
| Heart | Female | American English | `af_heart` |
| Emma | Female | British English | `bf_emma` |
| Michael | Male | American English | `am_michael` |
| George | Male | British English | `bm_george` |

**Preview voice**, **Pause / Resume**, **Stop**, and a speed adjustment are available. The choice and speed are saved in `mycoscope.reader.v1` in local storage when the browser permits it. A storage restriction does not prevent reading. A saved device voice that disappears falls back to an available voice for the requested language. Device voice metadata does not declare gender; the menu uses the real supplied voice names without guessing.

Natural narration does not load when the page opens or when a voice is merely selected. A visitor starts the download by pressing Preview or an existing Read control after selecting a natural voice. First use requires approximately **120 MB** for model, runtime, and the chosen voice; later visits can reuse browser caches. Browser cache eviction or private browsing can require another download.

The model runs on the visitor's device in a worker. The written passage is not submitted to a remote speech-generation API. External requests retrieve the pinned runtime, model and voice data from jsDelivr and Hugging Face. Device voices use the browser/operating system's own speech facilities and may use a network speech service.

Natural generation can take time and may pause between chunks on slower devices. The panel reports loading and generation; Stop cancels pending work. Device voices remain available for quicker reading. This does not create a new Render service, paid TTS subscription, or API-key requirement.

## Language and scientific content

The natural model integration supports English. German passages use a German device voice when available. If the device exposes voices but none for the requested language, the reader reports that limitation rather than choosing a different language. A browser that has not yet exposed its voice list is asked to synthesize using the explicit language tag.

The reader follows the language identified by the caller. The Atlas's existing display-translation logic distinguishes German translations from retained English source passages. MycoSim source lessons remain English unless the caller explicitly supplies a translated passage. Previewing a natural voice uses an English sentence even when the interface is German; a selected German device voice previews German.

The runtime uses a neural text-to-speech model. No conversational model rewrites or summarizes records. Source text, accession codes, measurements, images and uncertainty notes remain unchanged. Long passages are split into bounded chunks, preferring sentence boundaries or whitespace, with all text retained. A post-phonemization token guard disables the upstream tokenizer's silent truncation. If a passage still exceeds the 512-token model context, the reader falls back to a device voice for the remaining text. Scientific names may be pronounced imperfectly; the written record remains authoritative.

## Architecture and cancellation

- `atlas-reader.js` owns preferences, accessible controls, language selection, the Web Audio player, and device fallback.
- `atlas-reader-worker.js` lazily loads the natural model and performs one inference at a time.
- `atlas-reader.css` keeps the settings panel in document flow, including small screens and short desktop windows.
- All existing narration callsites use `AtlasReader.makeUtterance`, `AtlasReader.speak`, and `AtlasReader.stop`. They preserve their original text and language/rate assignments.
- In-flight work is cancelled when the visitor changes records, applicable lesson stages, voice, speed, or language, and on page navigation. Replies from obsolete workers cannot start playback.
- Only one short audio chunk is prefetched. Worker termination stops pending inference or download. An idle loaded worker is reused until a device voice is selected or the page is left.
- A failed natural request falls back to a compatible device voice from the failed chunk onward; it does not replay completed paragraphs. Availability, network, memory, audio permissions and CPU speed remain device-dependent.

English/German controls have explicit labels, visible focus, keyboard-operable native form elements, and a polite status region. Narration starts only after a visitor's action. The audio context is unlocked during that action, before asynchronous downloading.

## Reproducible external dependencies

The Atlas keeps its existing static Render deployment. No hosting headers or DNS settings are changed.

| Component | Pinned value |
| --- | --- |
| Kokoro.js | `1.2.1` browser distribution |
| Runtime URL | `https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/dist/kokoro.web.js` |
| Embedded Transformers.js | `3.5.1` |
| Embedded ONNX Runtime | `1.21.0` |
| Matching WASM runtime directory | `https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.5.1/dist/` |
| Model | `onnx-community/Kokoro-82M-v1.0-ONNX` |
| Model/voice revision | `1939ad2a8e416c0acfeecc08a694d14ef25f2231` |
| Device / precision | WASM / q8 |
| Output | Mono Float32 PCM, 24,000 samples per second |

Kokoro.js 1.2.1 does not forward a model revision option and uses `resolve/main` for voice vectors. The worker therefore rewrites **only** fetches under this exact model repository's `resolve/main/` prefix to the immutable revision. This adjustment is confined to the worker. Its two upstream cache namespaces are also qualified by runtime and model revision, preventing reuse of a different revision's cached data. Other application requests and browser APIs are not patched.

Verified release-source hashes:

| Asset | Bytes | SHA-256 |
| --- | ---: | --- |
| `kokoro.web.js` | 2,135,146 | `6067712fe4c43cdb36c762f860a5ab8d96ea1d9c8882466438eb9f3d0d20be8f` |
| `model_quantized.onnx` | 92,361,116 | `fbae9257e1e05ffc727e951ef9b9c98418e6d79f1c9b6b13bd59f5c9028a1478` |
| `af_heart.bin` | 522,240 | `d583ccff3cdca2f7fae535cb998ac07e9fcb90f09737b9a41fa2734ec44a8f0b` |
| `bf_emma.bin` | 522,240 | `669fe0647f9dd04fcab92f1439a40eeb4c8b4ab1f82e4996fe3d918ce4a63b73` |
| `bm_george.bin` | 522,240 | `c4b235a4c1f2cd3b939fed08b899ce9385638b763f7b73a59616c4fc9bd6c9bc` |

These hashes document the reviewed assets; the browser uses immutable URLs and versioned caches, not an additional application-level hash verifier. Neither the multi-megabyte bundle nor model weights are copied into this repository.

## Attribution and source references

Third-party components retain their respective licenses. The Kokoro code/model and Transformers.js declare Apache-2.0. ONNX Runtime declares MIT. The phonemizer wrapper includes eSpeak NG components, whose upstream license is GPL-3.0-or-later; the bundled runtime must not be described as exclusively Apache-licensed. Upstream distributions, license notices and corresponding source are available here:

- [Kokoro.js API and source](https://github.com/hexgrad/kokoro/tree/main/kokoro.js)
- [Kokoro license](https://github.com/hexgrad/kokoro/blob/main/LICENSE)
- [Pinned ONNX model and files](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/tree/1939ad2a8e416c0acfeecc08a694d14ef25f2231)
- [Model card and voice metadata](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX)
- [Official voice descriptions](https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md)
- [Transformers.js 3.5.1 source](https://github.com/huggingface/transformers.js/tree/3.5.1)
- [ONNX Runtime 1.21.0 source](https://github.com/microsoft/onnxruntime/tree/v1.21.0)
- [Phonemizer.js source and notices](https://github.com/xenova/phonemizer.js)
- [eSpeak NG source and license](https://github.com/espeak-ng/espeak-ng)
- [ONNX Runtime web deployment guidance](https://onnxruntime.ai/docs/tutorials/web/deploy.html)
- [Browser voice discovery](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis/getVoices)

## Validation

The site remains buildless static HTML/CSS/JavaScript. No production compilation step has been added.

```sh
node --check atlas-reader.js
node --check atlas-reader-worker.js
node --test tests/mycosim-contracts.test.mjs
node tests/atlas-reader.cjs
```

The deterministic reader test uses controlled speech/audio endpoints to test preference persistence, language matching, late voice availability, cancellation, long-text preservation, blocked storage and responsive layout. It runs against a local server in its own process; `ATLAS_TEST_URL` can select a deployed origin. `CHROMIUM_EXECUTABLE_PATH` selects an existing Chromium installation.

An explicit end-to-end neural test downloads the actual model and generates all four voices:

```sh
node tests/atlas-reader-neural.cjs
```

That test verifies nonempty, finite, nonzero 24 kHz audio through the actual worker and player, and confirms no specimen-data mutation. It is deliberately separate from the fast tests because it depends on remote downloads and substantial browser computation. It does not certify subjective listening quality or performance on every visitor's hardware.

Optional test-only variables include `ATLAS_TEST_URL`, `CHROMIUM_EXECUTABLE_PATH`, `ATLAS_BROWSER_PROXY`, `ATLAS_TLS_SPKI` (a specific trusted certificate public-key pin, if required by the test environment), and `ATLAS_EVIDENCE_PATH`. No test proxy or trust settings are installed in production code.
