// Local display translations. Source records, search keys and image URLs stay in English.
(() => {
  'use strict';
  const dictionary = window.ATLAS_GERMAN;
  if (!dictionary) return;

  const terms = window.ATLAS_GERMAN_TERMS || {};
  const storageKey = 'mycoscope.language';
  const textState = new WeakMap();
  const attributeState = new WeakMap();
  const passageState = new WeakMap();
  const buttons = [];
  const attributes = ['title', 'aria-label', 'placeholder', 'alt'];
  const skip = 'script,style,code,pre,textarea,svg,canvas,[contenteditable="true"],[data-atlas-switch],[data-atlas-reader],.drive-source,#viewerName';
  const templates = [
    [/^(\d+) of (\d+) records · (\d+) master \+ (\d+) research archive$/, '$1 von $2 Datensätzen · $3 Stammdatensätze + $4 Forschungsarchiv'],
    [/^· (\d+) RECORDS$/, '· $1 DATENSÄTZE'],
    [/^MASTER RECORD (\d+) \/ (\d+)$/, 'STAMMDATENSATZ $1 / $2'],
    [/^MEASUREMENT RECORD (\d+)$/, 'MESSPROTOKOLL $1'],
    [/^(\S+) · curated full-data view$/, '$1 · kuratierte Vollansicht'],
    [/^(\d+) source images · (\d+) categories$/, '$1 Quellbilder · $2 Kategorien'],
    [/^(\S+)( · | — )(\d+) images · (\d+) movies$/, '$1$2$3 Bilder · $4 Filme'],
    [/^(\S+)( · | — )(\d+) images$/, '$1$2$3 Bilder'],
    [/^(\d+) source images · (\d+) movies · ([\w()-]+) · ([\w()-]+)$/, '$1 Quellbilder · $2 Filme · $3 · $4'],
    [/^(\d+) source images · ([\w()-]+) · ([\w()-]+)$/, '$1 Quellbilder · $2 · $3'],
    [/^Archived photo records · (\d+)$/, 'Archivierte Bilddatensätze · $1'],
    [/^Duration: (\d+) seconds$/, 'Dauer: $1 Sekunden'],
    [/^Final score: (\d+) · Network growth: (\d+)%$/, 'Endstand: $1 · Netzwachstum: $2 %'],
    [/^HOLD — (\d+)\/7 documentation requirements marked\. Do not consume, process or distribute\.$/, 'GESPERRT — $1/7 Dokumentationspunkte markiert. Nicht verzehren, verarbeiten oder weitergeben.'],
    [/^HOLD — All documentation boxes checked \((7)\/7\)\. Expert determination and separately authorized food-safety\/regulatory release are still required\. No edible clearance issued\.$/, 'GESPERRT — Alle Dokumentationspunkte markiert ($1/7). Fachkundige Bestimmung und gesonderte lebensmittelrechtliche Freigabe sind weiterhin erforderlich. Keine Verzehrfreigabe.'],
    [/^SOURCE IMAGES: Source laboratory photograph: ([\w().' -]+\.(?:jpe?g|png))$/i, 'QUELLBILDER: Laborfoto der Quelle: $1'],
    [/^SOURCE IMAGES: Source spore-print-attempt photograph: ([\w().' -]+\.(?:jpe?g|png))$/i, 'QUELLBILDER: Foto des Sporenabdruckversuchs: $1'],
    [/^SOURCE IMAGES: Source photograph: ([\w().' -]+\.(?:jpe?g|png))$/i, 'QUELLBILDER: Quellfoto: $1']
  ];
  function german(source) {
    if (Object.hasOwn(dictionary, source)) return dictionary[source];
    for (const [pattern, replacement] of templates) {
      if (pattern.test(source)) return source.replace(pattern, replacement);
    }
    return null;
  }

  let language = 'en';
  const localizedFields = new WeakMap();
  window.AtlasLanguage = {
    get language() { return language; },
    german, terms,
    matches(record, query) {
      if (language !== 'de') return false;
      if (!localizedFields.has(record)) {
        const fields = Object.entries(record.summary || {}).flat().concat(
          record.status || '', (record.images || []).map(image => image.category || '')
        );
        localizedFields.set(record, fields.map(value => german(String(value)) || '').join(' ').toLowerCase());
      }
      return localizedFields.get(record).includes(query);
    }
  };

  const termKeys = new Map(Object.entries(terms).map(([key, word]) => [word.toLowerCase(), key]));
  // Glossary words in this catalogue contain letters, spaces and hyphens only.
  const termPattern = new RegExp('(?<![\\p{L}\\p{M}])(' +
    [...termKeys.keys()].sort((a,b) => b.length-a.length).join('|') +
    ')(?![\\p{L}\\p{M}])', 'giu');

  function germanPassage(text) {
    const fragment = document.createDocumentFragment();
    let offset = 0;
    for (const match of text.matchAll(termPattern)) {
      fragment.append(text.slice(offset, match.index));
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'glossary-term';
      button.dataset.glossary = termKeys.get(match[0].toLowerCase());
      button.setAttribute('aria-haspopup', 'dialog');
      button.title = 'Definition und Aussprache: ' + match[0];
      button.textContent = match[0];
      fragment.append(button);
      offset = match.index + match[0].length;
    }
    fragment.append(text.slice(offset));
    return fragment;
  }

  function translatePassage(element) {
    const saved = passageState.get(element);
    if (language === 'en') {
      if (saved?.original) element.replaceChildren(saved.original);
      passageState.delete(element);
      element.removeAttribute('lang');
      element.removeAttribute('data-english-source');
      return;
    }
    if (saved) return;
    const source = element.textContent;
    const translated = german(source);
    if (translated === null) {
      if (/[A-Za-z]{3}/.test(source)) {
        element.lang = 'en';
        element.dataset.englishSource = '';
      }
      passageState.set(element, {});
      return;
    }
    const original = document.createDocumentFragment();
    original.append(...Array.from(element.childNodes));
    passageState.set(element, {original});
    element.replaceChildren(germanPassage(translated));
    element.lang = 'de';
  }

  function localize(value, saved) {
    const source = saved && value === saved.display ? saved.source : value;
    if (language === 'en') return {source, display: source};
    const word = source.trim();
    const translated = word && german(word);
    return {source, display: translated ? source.replace(word, () => translated) : source};
  }
  function translateText(node) {
    if (!node.data.trim()) return;
    const pair = localize(node.data, textState.get(node));
    if (node.data !== pair.display) {
      // Preserve the submitted value of options which use their text as the value.
      const option = node.parentElement;
      if (option?.tagName === 'OPTION' && !option.hasAttribute('value')) option.value = option.text;
      node.data = pair.display;
    }
    if (language === 'de' && pair.source !== pair.display) textState.set(node, pair);
    else textState.delete(node);
  }
  function translateAttributes(el) {
    const saved = attributeState.get(el) || {};
    for (const key of attributes) {
      const value = el.getAttribute(key);
      if (!value) continue;
      const pair = localize(value, saved[key]);
      if (value !== pair.display) el.setAttribute(key, pair.display);
      if (language === 'de' && pair.source !== pair.display) saved[key] = pair;
      else delete saved[key];
    }
    if (Object.keys(saved).length) attributeState.set(el, saved);
    else attributeState.delete(el);
  }
  function visit(node) {
    if (node.nodeType === Node.TEXT_NODE) return translateText(node);
    if (node.nodeType !== Node.ELEMENT_NODE || node.matches(skip)) return;
    if (node.hasAttribute('data-atlas-passage')) return translatePassage(node);
    translateAttributes(node);
    for (const child of node.childNodes) visit(child);
  }

  const ignored = skip + ',[data-atlas-passage]';
  const observer = new MutationObserver(records => {
    const roots = new Set();
    for (const record of records) {
      const target = record.target;
      const el = target.nodeType === Node.ELEMENT_NODE ? target : target.parentElement;
      if (!el?.isConnected || el.closest(ignored)) continue;
      if (record.type === 'attributes') translateAttributes(el);
      else if (record.type === 'characterData') translateText(target);
      else for (const added of record.addedNodes) if (added.isConnected) roots.add(added);
    }
    for (const root of roots) if (!roots.has(root.parentNode)) visit(root);
  });

  function setLanguage(next) {
    const old = language;
    const focus = document.activeElement;
    document.dispatchEvent(new Event('atlas-language-before'));
    observer.disconnect();
    language = next;
    document.documentElement.lang = next;
    try { sessionStorage.setItem(storageKey, next); } catch {}
    if (next === 'de' || old === 'de') {
      visit(document.body);
      visit(document.querySelector('title'));
    }
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.lang === next));
    if (next === 'de') observer.observe(document.body, {
      childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: attributes
    });
    document.dispatchEvent(new Event('atlas-language-change'));
    if (focus?.isConnected && focus.closest('[data-atlas-switch]')) focus.focus({preventScroll:true});
  }

  for (const group of document.querySelectorAll('[data-atlas-switch]')) {
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', 'Language / Sprache');
    for (const [lang, label] of [['en','English'], ['de','Deutsch']]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.lang = lang;
      button.textContent = label;
      button.addEventListener('click', () => { if (language !== lang) setLanguage(lang); });
      buttons.push(button);
      group.append(button);
    }
  }
  let first = 'en';
  try {
    const navigation = performance.getEntriesByType('navigation')[0]?.type;
    const internal = document.referrer && new URL(document.referrer).origin === location.origin;
    if ((internal || navigation === 'reload' || navigation === 'back_forward') &&
        sessionStorage.getItem(storageKey) === 'de') first = 'de';
  } catch {}
  setLanguage(first);
})();
