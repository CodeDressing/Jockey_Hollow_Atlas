/* Shared, opt-in narration. Scientific source text is never changed. */
(() => {
  'use strict';
  const storageKey = 'mycoscope.reader.v1';
  const scriptURL = document.currentScript?.src || new URL('atlas-reader.js', location.href).href;
  const naturalVoices = [
    {id:'af_heart', name:'Heart', en:'female · American English', de:'weiblich · amerikanisches Englisch'},
    {id:'bf_emma', name:'Emma', en:'female · British English', de:'weiblich · britisches Englisch'},
    {id:'am_michael', name:'Michael', en:'male · American English', de:'männlich · amerikanisches Englisch'},
    {id:'bm_george', name:'George', en:'male · British English', de:'männlich · britisches Englisch'}
  ];
  const words = {
    en: {
      title:'Reader voice', narrator:'Narrator', device:'Device voice · automatic',
      natural:'Natural voices · English', installed:'Voices on this device',
      pace:'Reading speed', preview:'Preview voice', pause:'Pause', resume:'Resume', stop:'Stop',
      ready:'Ready. Choose a voice, then preview it or use any Read button.',
      notice:'Natural voices generate speech on your device. First use downloads about 120 MB; your browser can cache it for later visits. Choose a voice and press Preview or Read to begin.',
      deviceNotice:'Device voices depend on your browser and operating system; some use an online speech service.',
      disclosure:'Natural narration is AI-generated. Scientific names may be pronounced imperfectly; refer to the written record.',
      german:'Natural voices read English. German text uses a German device voice when available.',
      sample:'Welcome to the Jockey Hollow Atlas. Explore the specimens, field observations, and microscopy at your own pace.',
      loading:'Preparing the natural voice… The first download can take a few minutes.',
      downloading:'Downloading the natural voice', generating:'Preparing speech…',
      reading:'Reading', paused:'Narration paused.', stopped:'Narration stopped.', finished:'Narration complete.',
      fallback:'Natural voice could not start. Using a device voice for this reading.',
      noVoice:'No matching device voice is available for this language.',
      unavailable:'Audio reading is unavailable in this browser. The full text remains available.',
      blocked:'Audio could not start. Press Preview or a Read button to try again.',
      failed:'The device voice could not finish. Press Read to try again.',
      missing:'Saved device voice unavailable · automatic fallback',
      naturalUnavailable:'Natural voices need a browser with WebAssembly, workers, and audio support.',
      languageFallback:'Using a device voice for this language.',
      tryDevice:'If loading is slow, choose a device voice for immediate reading.',
      chooseNatural:'Choose a natural voice to enable reading on this browser.'
    },
    de: {
      title:'Vorlesestimme', narrator:'Stimme', device:'Gerätestimme · automatisch',
      natural:'Natürliche Stimmen · Englisch', installed:'Stimmen auf diesem Gerät',
      pace:'Lesegeschwindigkeit', preview:'Stimme anhören', pause:'Pause', resume:'Fortsetzen', stop:'Stopp',
      ready:'Bereit. Wählen Sie eine Stimme und hören Sie eine Vorschau an oder nutzen Sie eine Vorlesen-Schaltfläche.',
      notice:'Natürliche Stimmen erzeugen Sprache auf Ihrem Gerät. Bei der ersten Nutzung werden etwa 120 MB geladen; Ihr Browser kann die Dateien für spätere Besuche speichern. Wählen Sie eine Stimme und starten Sie Vorschau oder Vorlesen.',
      deviceNotice:'Gerätestimmen hängen von Browser und Betriebssystem ab; einige verwenden einen Online-Sprachdienst.',
      disclosure:'Die natürliche Sprachausgabe ist KI-generiert. Wissenschaftliche Namen können ungenau ausgesprochen werden; maßgeblich ist der schriftliche Datensatz.',
      german:'Natürliche Stimmen lesen Englisch. Deutscher Text verwendet eine deutsche Gerätestimme, sofern vorhanden.',
      sample:'Willkommen im Jockey Hollow Atlas. Erkunden Sie die Belege, Feldbeobachtungen und Mikroskopie in Ihrem eigenen Tempo.',
      loading:'Die natürliche Stimme wird vorbereitet. Der erste Download kann einige Minuten dauern.',
      downloading:'Die natürliche Stimme wird geladen', generating:'Sprachausgabe wird vorbereitet…',
      reading:'Vorlesen', paused:'Sprachausgabe pausiert.', stopped:'Sprachausgabe gestoppt.', finished:'Sprachausgabe beendet.',
      fallback:'Die natürliche Stimme konnte nicht starten. Für diesen Text wird eine Gerätestimme verwendet.',
      noVoice:'Für diese Sprache ist keine passende Gerätestimme verfügbar.',
      unavailable:'In diesem Browser ist keine Sprachausgabe verfügbar. Der vollständige Text bleibt zugänglich.',
      blocked:'Die Audiowiedergabe konnte nicht starten. Starten Sie Vorschau oder Vorlesen erneut.',
      failed:'Die Gerätestimme konnte den Text nicht beenden. Starten Sie Vorlesen erneut.',
      missing:'Gespeicherte Gerätestimme nicht verfügbar · automatische Auswahl',
      naturalUnavailable:'Natürliche Stimmen benötigen einen Browser mit WebAssembly, Workern und Audiounterstützung.',
      languageFallback:'Für diese Sprache wird eine Gerätestimme verwendet.',
      tryDevice:'Wenn das Laden zu lange dauert, wählen Sie eine Gerätestimme zum sofortigen Vorlesen.',
      chooseNatural:'Wählen Sie eine natürliche Stimme, um in diesem Browser vorzulesen.'
    }
  };
  const native = window.speechSynthesis;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  const canNatural = Boolean(window.Worker && window.WebAssembly && AudioContextClass && window.isSecureContext);
  const canDevice = Boolean(native && window.SpeechSynthesisUtterance);
  const validNatural = value => naturalVoices.some(voice => value === 'natural:' + voice.id);
  const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
  let preferences = {voice:'device:auto', rate:1};
  function restore(value) {
    try {
      const saved = JSON.parse(value);
      if (!saved || typeof saved !== 'object') return;
      if (typeof saved.voice === 'string' && saved.voice.length < 600 &&
          (validNatural(saved.voice) || saved.voice.startsWith('device:'))) preferences.voice = saved.voice;
      if (typeof saved.rate === 'number' && Number.isFinite(saved.rate)) preferences.rate = clamp(saved.rate, .75, 1.25);
    } catch { /* Storage is optional in private / restricted browsers. */ }
  }
  try { restore(localStorage.getItem(storageKey)); } catch {}
  let language = () => document.documentElement.lang.startsWith('de') ? 'de' : 'en';
  const t = key => words[language()][key] || words.en[key] || key;
  let voices = [], roots = [], active = null, serial = 0, worker = null, workerReady = false;
  let audioContext = null, playing = null, lastProgress = 0;
  let status = {key:!canDevice && canNatural && !validNatural(preferences.voice) ? 'chooseNatural' : canDevice || canNatural ? 'ready' : 'unavailable', suffix:''};
  const pending = new Map();
  const cancelled = () => Object.assign(new Error('Narration cancelled'), {name:'AbortError'});
  const voiceKey = voice => 'device:' + voice.lang + ':' + (voice.voiceURI || voice.name);
  function save() { try { localStorage.setItem(storageKey, JSON.stringify(preferences)); } catch {} }
  function setStatus(key, suffix = '') {
    status = {key, suffix};
    updateControls();
    document.dispatchEvent(new CustomEvent('atlas-reader-state', {
      detail:{status:key, mode:active?.mode || null, active:Boolean(active), paused:Boolean(active?.paused)}
    }));
  }
  function makeUtterance(text) {
    return canDevice ? new window.SpeechSynthesisUtterance(String(text || '')) : {text:String(text || ''), rate:1, pitch:1};
  }
  // Bound ordinary requests and prefer sentence/word boundaries. Never cut an
  // unsplittable number or identifier: an oversized token uses device fallback.
  function splitText(text, limit) {
    let remaining = text.replace(/\s+/g, ' ').trim();
    const pieces = [];
    while (remaining.length > limit) {
      const part = remaining.slice(0, limit + 1);
      const boundaries = [...part.matchAll(/[.!?;:]\s/g)].map(match => match.index + 1);
      let end = boundaries.filter(index => index > limit / 3).pop() || part.lastIndexOf(' ', limit);
      if (end < 1) {
        const nextSpace = remaining.indexOf(' ', limit);
        end = nextSpace < 0 ? remaining.length : nextSpace;
      }
      pieces.push(remaining.slice(0, end).trim());
      remaining = remaining.slice(end).trim();
    }
    if (remaining) pieces.push(remaining);
    return pieces;
  }
  function destroyWorker(error = cancelled()) {
    worker?.terminate();
    worker = null;
    workerReady = false;
    for (const request of pending.values()) { clearTimeout(request.timer); request.reject(error); }
    pending.clear();
  }
  function stop(announce = true) {
    const hadWork = Boolean(active);
    active = null;
    serial++;
    try { native?.cancel(); } catch {}
    // Web Speech cancel() does not clear its paused state.
    try { if (native?.paused) native.resume(); } catch {}
    if (playing) { const current = playing; playing = null; current.cancel(); }
    // Termination stops both a first-use download and an in-flight inference.
    // An idle, already loaded worker is reused until navigation.
    if (pending.size) destroyWorker();
    if (audioContext?.state === 'suspended') audioContext.resume().catch(() => {});
    if (announce && hadWork) setStatus('stopped');
    else updateControls();
  }
  function getWorker() {
    if (worker) return worker;
    const instance = new Worker(new URL('atlas-reader-worker.js', scriptURL), {type:'module', name:'atlas-natural-reader'});
    worker = instance;
    instance.onmessage = event => {
      if (worker !== instance) return;
      const message = event.data || {};
      const request = pending.get(message.id);
      if (message.type === 'ready') { workerReady = true; return; }
      if (!request) return;
      if (message.type === 'progress') {
        if (active?.id === request.session) {
          // Limit visual and screen-reader updates during large downloads.
          if (Date.now() - lastProgress < 700) return;
          lastProgress = Date.now();
          // Progress is per downloaded file, not a misleading total percentage.
          const amount = Number.isFinite(message.progress) ? ' · ' + Math.round(message.progress) + '%' : '';
          setStatus('downloading', amount);
        }
        return;
      }
      clearTimeout(request.timer);
      pending.delete(message.id);
      if (message.type === 'audio') request.resolve(message);
      else request.reject(new Error('Natural speech generation failed'));
    };
    instance.onerror = event => {
      event.preventDefault();
      if (worker === instance) destroyWorker(new Error('Natural speech worker could not load'));
    };
    instance.onmessageerror = () => {
      if (worker === instance) destroyWorker(new Error('Natural speech worker returned unreadable audio'));
    };
    return instance;
  }
  function synthesize(session, text) {
    return new Promise((resolve, reject) => {
      try {
        const instance = getWorker(), id = ++serial;
        const timer = setTimeout(() => {
          if (pending.has(id)) destroyWorker(new Error('Natural voice timed out'));
        }, workerReady ? 90000 : 240000);
        pending.set(id, {resolve, reject, timer, session:session.id});
        instance.postMessage({type:'synthesize', id, text, voice:session.voice, speed:session.rate});
      } catch (error) { reject(error); }
    });
  }
  function unlockAudio() {
    if (!audioContext || audioContext.state === 'closed') audioContext = new AudioContextClass();
    // Called synchronously inside the user's Read / Preview gesture, before any download.
    return audioContext.resume();
  }
  function playAudio(session, message) {
    if (active !== session) return Promise.reject(cancelled());
    return new Promise((resolve, reject) => {
      const samples = message.audio;
      if (!(samples instanceof Float32Array) || !samples.length || !Number.isFinite(message.samplingRate)) {
        reject(new Error('Empty or invalid audio'));
        return;
      }
      const buffer = audioContext.createBuffer(1, samples.length, message.samplingRate);
      buffer.copyToChannel(samples, 0);
      const source = audioContext.createBufferSource();
      source.buffer = buffer;
      const gain = audioContext.createGain();
      gain.gain.value = session.volume;
      source.connect(gain);
      gain.connect(audioContext.destination);
      let ended = false;
      const finish = () => {
        if (ended) return;
        ended = true;
        source.disconnect();
        gain.disconnect();
        if (playing?.source === source) playing = null;
        resolve();
      };
      playing = {source, cancel:() => { try { source.stop(); } catch {} finish(); }};
      source.onended = finish;
      source.start();
      setStatus(session.paused ? 'paused' : 'reading', ' · ' + session.name);
    });
  }
  function bestDeviceVoice(lang) {
    const base = lang.toLowerCase().split('-')[0];
    const matching = voices.filter(voice => voice.lang?.toLowerCase().split('-')[0] === base);
    const selected = matching.find(voice => voiceKey(voice) === preferences.voice);
    if (selected) return selected;
    // Voice gender is not part of Web Speech metadata. Show real names; do not guess it.
    return matching.find(voice => /natural|neural|premium|enhanced/i.test(voice.name)) ||
      matching.find(voice => voice.lang?.toLowerCase() === lang.toLowerCase() && voice.default) ||
      matching.find(voice => voice.lang?.toLowerCase() === lang.toLowerCase()) ||
      matching.find(voice => voice.default) || matching[0] || null;
  }
  function runDevice(session, fallbackKey) {
    if (active !== session) return;
    if (!canDevice) { active = null; setStatus('unavailable'); return; }
    refreshVoices();
    const selected = bestDeviceVoice(session.lang);
    if (voices.length && !selected) { active = null; setStatus('noVoice'); return; }
    session.mode = 'device';
    const chunks = splitText(session.text, 230);
    let index = 0;
    const next = () => {
      if (active !== session) return;
      if (session.paused) { session.startDevice = next; setStatus('paused'); return; }
      if (index === chunks.length) { active = null; setStatus('finished'); return; }
      const utterance = makeUtterance(chunks[index++]);
      utterance.lang = session.lang;
      utterance.rate = session.rate;
      utterance.pitch = session.pitch;
      utterance.volume = session.volume;
      if (selected) utterance.voice = selected;
      // Keep a live reference until onend (required by some Safari versions).
      session.utterance = utterance;
      utterance.onstart = () => {
        if (active === session) setStatus(session.paused ? 'paused' : (fallbackKey || 'reading'), selected ? ' · ' + selected.name : '');
      };
      utterance.onend = next;
      utterance.onerror = event => {
        if (active !== session || event.error === 'canceled' || event.error === 'interrupted') return;
        active = null;
        setStatus(event.error === 'not-allowed' ? 'blocked' : 'failed');
      };
      try { native.speak(utterance); }
      catch { active = null; setStatus('failed'); }
    };
    setStatus(fallbackKey || 'reading', selected ? ' · ' + selected.name : '');
    next();
  }
  async function runNatural(session, unlocked) {
    const chunks = splitText(session.text, 200);
    let position = 0;
    try {
      await unlocked;
      if (active !== session) return;
      let next = synthesize(session, chunks[0]);
      for (; position < chunks.length; position++) {
        if (position && !session.paused) setStatus('generating');
        const audio = await next;
        if (active !== session) return;
        // One chunk of look-ahead keeps memory bounded and reduces gaps.
        if (position + 1 < chunks.length) {
          next = synthesize(session, chunks[position + 1]);
          next.catch(() => {}); // Cancellation can happen while the current chunk is playing.
        }
        await playAudio(session, audio);
        if (active !== session) return;
      }
      active = null;
      setStatus('finished');
    } catch (error) {
      if (active !== session || error.name === 'AbortError') return;
      destroyWorker();
      // Continue from the failed chunk; never restart already spoken paragraphs.
      session.text = chunks.slice(position).join(' ');
      if (!session.paused) audioContext?.resume().catch(() => {});
      runDevice(session, 'fallback');
    }
  }
  function speak(input) {
    const request = typeof input === 'string' ? {text:input} : (input || {});
    const text = String(request.text || '').trim();
    if (!text) return false;
    stop(false);
    if (!canNatural && !canDevice) { setStatus('unavailable'); return false; }
    if (!canDevice && !validNatural(preferences.voice)) { setStatus('chooseNatural'); return false; }
    // Teaching modules retain English source text unless the caller identifies a translation.
    const lang = request.lang || 'en-US';
    const selected = naturalVoices.find(voice => preferences.voice === 'natural:' + voice.id);
    const session = active = {
      id:++serial, text, lang, mode:'device', paused:false,
      rate:clamp((Number(request.rate) || 1) * preferences.rate, .6, 1.6),
      pitch:clamp(Number(request.pitch) || 1, .5, 2),
      volume:typeof request.volume === 'number' ? clamp(request.volume, 0, 1) : 1
    };
    if (selected && /^en(?:-|$)/i.test(lang) && canNatural) {
      session.mode = 'natural';
      session.voice = selected.id;
      session.name = selected.name;
      setStatus(workerReady ? 'generating' : 'loading');
      try { void runNatural(session, unlockAudio()); }
      catch { runDevice(session, 'fallback'); }
    } else {
      runDevice(session, selected ? (canNatural ? 'languageFallback' : 'naturalUnavailable') : null);
    }
    return true;
  }
  function pauseOrResume() {
    if (!active) return;
    const session = active;
    session.paused = !session.paused;
    if (session.mode === 'natural') {
      const operation = session.paused ? audioContext?.suspend() : audioContext?.resume();
      operation?.catch(() => { if (active === session) { stop(false); setStatus('blocked'); } });
    } else {
      try { session.paused ? native.pause() : native.resume(); } catch {}
      if (!session.paused && session.startDevice) {
        const start = session.startDevice; session.startDevice = null; start();
      }
    }
    setStatus(active.paused ? 'paused' : 'reading');
  }
  function refreshVoices() {
    try { voices = native?.getVoices?.() || []; } catch { voices = []; }
    for (const root of roots) populateVoices(root);
  }
  function option(parent, value, label, disabled = false) {
    const item = document.createElement('option');
    item.value = value; item.textContent = label; item.disabled = disabled;
    parent.append(item);
  }
  function populateVoices(root) {
    const select = root.querySelector('[data-reader-voice]');
    select.replaceChildren();
    option(select, 'device:auto', t('device'), !canDevice);
    const natural = document.createElement('optgroup');
    natural.label = t('natural');
    for (const voice of naturalVoices) option(natural, 'natural:' + voice.id, voice.name + ' · ' + voice[language()], !canNatural);
    select.append(natural);
    const readable = voices.filter(voice => /^(en|de)(-|$)/i.test(voice.lang));
    if (readable.length) {
      const group = document.createElement('optgroup'); group.label = t('installed');
      const seen = new Set();
      for (const voice of [...readable].sort((a,b) => a.lang.localeCompare(b.lang) || a.name.localeCompare(b.name))) {
        const key = voiceKey(voice);
        if (seen.has(key)) continue;
        seen.add(key);
        option(group, key, voice.name + ' · ' + voice.lang);
      }
      select.append(group);
    }
    if (![...select.options].some(item => item.value === preferences.voice)) option(select, preferences.voice, t('missing'));
    select.value = preferences.voice;
  }
  function updateControls() {
    const selected = naturalVoices.find(voice => preferences.voice === 'natural:' + voice.id);
    const device = voices.find(voice => voiceKey(voice) === preferences.voice);
    for (const root of roots) {
      root.querySelector('[data-reader-name]').textContent = selected?.name || device?.name || '';
      root.querySelector('[data-reader-state]').textContent = t(status.key) + status.suffix;
      root.querySelector('[data-reader-pause]').textContent = t(active?.paused ? 'resume' : 'pause');
      root.querySelector('[data-reader-pause]').disabled = !active;
      root.querySelector('[data-reader-stop]').disabled = !active;
      root.querySelector('[data-reader-preview]').disabled = !canDevice && !canNatural;
      root.querySelector('[data-reader-pace]').value = preferences.rate;
      root.querySelector('[data-reader-speed]').textContent = preferences.rate.toFixed(2) + '×';
      root.querySelector('[data-reader-voice]').value = preferences.voice;
      root.querySelector('[data-reader-notice]').textContent = selected ? t('notice') : t('deviceNotice');
      root.querySelector('[data-reader-language]').hidden = !selected;
      root.querySelector('[data-reader-disclosure]').hidden = !selected;
      root.querySelector('[data-reader-help]').hidden = !(active?.mode === 'natural' && ['loading','downloading','generating'].includes(status.key));
    }
  }
  function localize() {
    for (const root of roots) {
      root.lang = language();
      for (const element of root.querySelectorAll('[data-reader-label]')) element.textContent = t(element.dataset.readerLabel);
      populateVoices(root);
    }
    updateControls();
  }
  function mount() {
    for (const [index, host] of [...document.querySelectorAll('[data-atlas-reader-controls]')].entries()) {
      if (host.querySelector('[data-atlas-reader]')) continue;
      const root = document.createElement('details');
      root.className = 'atlas-reader'; root.dataset.atlasReader = '';
      const id = 'atlas-reader-' + index;
      root.innerHTML = '<summary><span data-reader-label="title"></span><span data-reader-name></span></summary>' +
        '<div class="atlas-reader-panel"><label for="' + id + '-voice" data-reader-label="narrator"></label>' +
        '<select id="' + id + '-voice" data-reader-voice aria-describedby="' + id + '-notice"></select>' +
        '<div class="atlas-reader-speed"><label for="' + id + '-speed" data-reader-label="pace"></label>' +
        '<output for="' + id + '-speed" data-reader-speed></output></div>' +
        '<input id="' + id + '-speed" data-reader-pace type="range" min="0.75" max="1.25" step="0.05">' +
        '<p id="' + id + '-notice" data-reader-notice></p><p data-reader-language data-reader-label="german"></p>' +
        '<div class="atlas-reader-actions"><button type="button" data-reader-preview data-reader-label="preview"></button>' +
        '<button type="button" data-reader-pause></button><button type="button" data-reader-stop data-reader-label="stop"></button></div>' +
        '<p class="atlas-reader-state" data-reader-state role="status" aria-live="polite" aria-atomic="true"></p>' +
        '<p data-reader-help data-reader-label="tryDevice" hidden></p>' +
        '<p class="atlas-reader-disclosure" data-reader-disclosure data-reader-label="disclosure"></p></div>';
      host.append(root); roots.push(root);
      root.querySelector('[data-reader-voice]').addEventListener('change', event => {
        const value = event.target.value;
        stop(false); preferences.voice = value;
        if (preferences.voice.startsWith('device:')) destroyWorker();
        save(); setStatus('ready');
      });
      root.querySelector('[data-reader-pace]').addEventListener('input', event => {
        const value = Number(event.target.value);
        stop(false); preferences.rate = clamp(value, .75, 1.25); save(); setStatus('ready');
      });
      root.querySelector('[data-reader-preview]').addEventListener('click', () => {
        // Preview an English neural voice in its own language even in the German UI.
        const selected = voices.find(voice => voiceKey(voice) === preferences.voice);
        const previewLang = validNatural(preferences.voice) ? 'en' : selected?.lang?.startsWith('de') ? 'de' : selected?.lang?.startsWith('en') ? 'en' : language();
        speak({text:words[previewLang].sample, lang:previewLang === 'de' ? 'de-DE' : 'en-US', rate:1});
      });
      root.querySelector('[data-reader-stop]').addEventListener('click', () => stop());
      root.querySelector('[data-reader-pause]').addEventListener('click', pauseOrResume);
      root.addEventListener('keydown', event => {
        if (event.key === 'Escape' && root.open) { root.open = false; root.querySelector('summary').focus(); }
      });
    }
    refreshVoices(); localize();
  }
  window.AtlasReader = Object.freeze({
    get supported() { return canNatural || canDevice; }, makeUtterance, speak, stop,
    get preferences() { return {...preferences}; }
  });
  native?.addEventListener?.('voiceschanged', refreshVoices);
  document.addEventListener('atlas-language-before', () => stop());
  document.addEventListener('atlas-language-change', localize);
  window.addEventListener('hashchange', () => stop());
  window.addEventListener('pagehide', () => { stop(false); destroyWorker(); audioContext?.close().catch(() => {}); });
  window.addEventListener('storage', event => {
    if (event.key !== storageKey) return;
    stop(false); preferences = {voice:'device:auto', rate:1}; restore(event.newValue); refreshVoices(); setStatus('ready');
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, {once:true});
  else mount();
})();
