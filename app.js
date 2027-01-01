'use strict';

const el = id => document.getElementById(id);
const LANG_KEY = 'plug-voltage.language';
const STATE_KEY = 'plug-voltage.state';
const MAX_DEST = 8;

const languageSelect = el('language');
const helpDialog = el('helpDialog');
const pickerDialog = el('pickerDialog');
const typesDialog = el('typesDialog');
const toast = el('toast');
const errorBanner = el('errorBanner');
let toastTimer = 0;
let lastRemoved = null;

// Safe global error escape hatch (never leave user on a silent blank page).
function showFatalBanner() {
  if (errorBanner) errorBanner.hidden = false;
}
window.addEventListener('error', showFatalBanner);
window.addEventListener('unhandledrejection', showFatalBanner);
el('errorReset').addEventListener('click', () => {
  try { localStorage.removeItem(STATE_KEY); localStorage.removeItem(LANG_KEY); } catch {}
  try { if (location.hash) history.replaceState(null, '', location.pathname + location.search); } catch {}
  const freshHome = defaultHomeForLang(activeLang());
  appState.home = freshHome;
  appState.destinations = defaultDestsForHome(freshHome);
  appState.device = 'dual';
  appState.rating = voltageClassForCountry(freshHome);
  errorBanner.hidden = true;
  renderAll();
});

// Safe hook used by site.js after manual SW update check.
function canApplyUpdate() { return true; }

function showToast(message, durationMs = 2000, actionLabel = '', onAction = null) {
  if (!toast) return;
  clearTimeout(toastTimer);
  toast.replaceChildren();
  const textNode = document.createElement('span');
  textNode.textContent = String(message ?? '');
  toast.appendChild(textNode);
  if (actionLabel && typeof onAction === 'function') {
    const act = document.createElement('button');
    act.type = 'button';
    act.textContent = actionLabel;
    act.addEventListener('click', () => {
      clearTimeout(toastTimer);
      hideToast();
      onAction();
    });
    toast.appendChild(act);
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(hideToast, durationMs);
}

function hideToast() {
  if (!toast) return;
  toast.classList.remove('show');
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
}

function activeLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function t(key) {
  const dict = messages[activeLang()] || messages.en;
  return dict[key] ?? messages.en[key] ?? '';
}

// Render simple **bold** markers safely as DOM nodes (never innerHTML on user data).
function setFormattedText(node, text) {
  node.replaceChildren();
  const parts = String(text || '').split(/(\*\*[^*]+\*\*)/g);
  for (const part of parts) {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      const strong = document.createElement('strong');
      strong.textContent = part.slice(2, -2);
      node.appendChild(strong);
    } else if (part) {
      node.appendChild(document.createTextNode(part));
    }
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(LANG_KEY)); } catch {}

function defaultHomeForLang(lang) {
  return HOME_BY_LOCALE[lang] || 'US';
}

function defaultDestsForHome(home) {
  const pool = ['JP', 'GB', 'DE', 'FR', 'US', 'TW'];
  return pool.filter(c => c !== home).slice(0, 3);
}

function voltageClassForCountry(code) {
  const c = COUNTRY_BY_CODE[code];
  if (!c) return '110';
  return c.vMin >= 200 ? '230' : '110';
}

function loadState() {
  const lang = activeLang();
  const fallbackHome = defaultHomeForLang(lang);
  const state = {
    schemaVersion: 1,
    home: fallbackHome,
    destinations: defaultDestsForHome(fallbackHome),
    device: 'dual',
    rating: voltageClassForCountry(fallbackHome)
  };
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        if (typeof parsed.home === 'string' && COUNTRY_BY_CODE[parsed.home]) {
          state.home = parsed.home;
        }
        if (Array.isArray(parsed.destinations)) {
          const valid = [...new Set(parsed.destinations.filter(c => typeof c === 'string' && COUNTRY_BY_CODE[c]))].slice(0, MAX_DEST);
          if (valid.length) state.destinations = valid;
        }
        if (['dual', 'dryer', 'custom'].includes(parsed.device)) {
          state.device = parsed.device;
        }
        if (['110', '230', 'dual'].includes(parsed.rating)) {
          state.rating = parsed.rating;
        } else {
          state.rating = voltageClassForCountry(state.home);
        }
      }
    }
  } catch { /* Safe fallback when storage is corrupt or blocked */ }

  // Deep link hash overrides view safely without destroying invalid keys.
  const hash = location.hash.startsWith('#') ? location.hash.slice(1) : '';
  if (hash) {
    const params = new URLSearchParams(hash);
    const h = (params.get('home') || '').toUpperCase();
    if (COUNTRY_BY_CODE[h]) state.home = h;
    const destParam = params.get('dest');
    if (destParam !== null) {
      const list = [...new Set(destParam.split(',').map(s => s.trim().toUpperCase()).filter(c => COUNTRY_BY_CODE[c]))].slice(0, MAX_DEST);
      if (list.length) state.destinations = list;
    }
    const dev = params.get('dev');
    if (['dual', 'dryer', 'custom'].includes(dev)) state.device = dev;
    const dv = params.get('dv');
    if (['110', '230', 'dual'].includes(dv)) state.rating = dv;
  }
  return state;
}

function saveState() {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify({
      schemaVersion: 1,
      home: appState.home,
      destinations: appState.destinations,
      device: appState.device,
      rating: appState.rating
    }));
  } catch {}
  if (location.protocol !== 'file:') {
    const params = new URLSearchParams();
    params.set('home', appState.home);
    if (appState.destinations.length) params.set('dest', appState.destinations.join(','));
    if (appState.device !== 'dual') {
      params.set('dev', appState.device);
      params.set('dv', appState.rating);
    }
    const nextHash = '#' + params.toString();
    if (location.hash !== nextHash) {
      try { history.replaceState(null, '', nextHash); } catch {}
    }
  }
}

const appState = loadState();

// Plug physical compatibility analysis.
function plugMatchStatus(homeCountry, socketType) {
  if (homeCountry.plugs.includes(socketType)) return 'match';
  for (const hp of homeCountry.plugs) {
    const spec = PLUG_SPECS[hp];
    if (spec && spec.fits.includes(socketType)) return 'compat';
  }
  return 'none';
}

function evaluateDestination(home, dest) {
  const matchStates = dest.plugs.map(p => plugMatchStatus(home, p));
  const hasDirect = matchStates.includes('match');
  const hasCompat = matchStates.includes('compat');
  const adapterNeeded = !hasDirect && !hasCompat;
  const ungroundedOnly = !hasDirect && hasCompat;

  const isDual = appState.device === 'dual' || appState.rating === 'dual';
  const deviceBand = isDual ? 'dual' : appState.rating; // '110' | '230' | 'dual'

  let vStatus = 'ok'; // ok | slightLow | slightHigh | low | mixed | danger
  if (!isDual) {
    const mixed = dest.vMin < 160 && dest.vMax >= 200;
    if (mixed) {
      vStatus = 'mixed';
    } else if (deviceBand === '110') {
      if (dest.vMax >= 200) vStatus = 'danger';
      else if (dest.vMax <= 105 && home.vMin >= 115) vStatus = 'slightLow';
      else if (dest.vMin >= 115 && home.vMax <= 105) vStatus = 'slightHigh';
    } else if (deviceBand === '230') {
      if (dest.vMax < 160) vStatus = 'low';
    }
  }

  let tone = 'ok';
  let statusKey = 'statusDirect';
  let subKey = 'subDirectOk';
  if (vStatus === 'danger') {
    tone = 'danger';
    statusKey = 'statusConverter';
    subKey = 'subConverterDanger';
  } else if (vStatus === 'mixed') {
    tone = 'warn';
    statusKey = 'statusCheckVoltage';
    subKey = 'subMixedWarning';
  } else if (vStatus === 'low') {
    tone = 'warn';
    statusKey = 'statusLowVoltage';
    subKey = 'subLowVoltage';
  } else if (adapterNeeded) {
    tone = 'warn';
    statusKey = 'statusAdapter';
    subKey = isDual ? 'subAdapterOk' : 'subAdapterDryerOk';
  } else if (ungroundedOnly) {
    tone = 'warn';
    statusKey = 'statusDirect';
    subKey = 'subAdapterUngrounded';
  } else if (vStatus === 'slightLow') {
    tone = 'ok';
    statusKey = 'statusDirect';
    subKey = 'subSlightlyLower';
  } else if (vStatus === 'slightHigh') {
    tone = 'warn';
    statusKey = 'statusDirect';
    subKey = 'subSlightlyHigher';
  }

  // Frequency difference check (e.g., 60 vs 50; 50/60 covers both with note).
  const homeHz = home.hz;
  const destHz = dest.hz;
  const freqDiff = homeHz !== destHz && (homeHz === '50/60' || destHz === '50/60' ||
    (homeHz === '50' && destHz === '60') || (homeHz === '60' && destHz === '50'));

  // Suggested adapter label for packing list.
  const recommendedPlug = adapterNeeded ? (dest.plugs.includes('G') ? 'G' :
    dest.plugs.includes('I') ? 'I' :
    dest.plugs.includes('C') ? 'C' : dest.plugs[0]) : null;

  return {
    matchStates,
    hasDirect,
    hasCompat,
    adapterNeeded,
    vStatus,
    tone,
    statusKey,
    subKey,
    freqDiff,
    recommendedPlug
  };
}

function formatPlugList(plugs) {
  return plugs.join(' · ');
}

function buildStatusIcon(tone) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 20 20');
  svg.setAttribute('width', '18');
  svg.setAttribute('height', '18');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('fill', 'none');
  path.setAttribute('stroke', 'currentColor');
  path.setAttribute('stroke-width', '2');
  path.setAttribute('stroke-linecap', 'round');
  path.setAttribute('stroke-linejoin', 'round');
  if (tone === 'ok') {
    path.setAttribute('d', 'M4.5 10.5l3.5 3.5 7.5-8');
  } else if (tone === 'danger') {
    path.setAttribute('d', 'M10 3L2.5 16.5h15L10 3zM10 8v4M10 14.5h.01');
  } else {
    path.setAttribute('d', 'M10 3.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM10 7.2v3.8M10 13.5h.01');
  }
  svg.appendChild(path);
  return svg;
}

function renderHomeSelect() {
  const lang = activeLang();
  const prev = homeSelect.value;
  homeSelect.replaceChildren();
  const sorted = [...COUNTRIES].sort((a, b) => getCountryName(a, lang).localeCompare(getCountryName(b, lang), lang));
  for (const c of sorted) {
    const label = `${c.code} · ${getCountryName(c, lang)} (${c.vLabel}, ${c.plugs.join('/')})`;
    homeSelect.add(new Option(label, c.code));
  }
  homeSelect.value = COUNTRY_BY_CODE[appState.home] ? appState.home : (prev || 'US');
}

function renderDeviceControls() {
  const map = { dual: 'devDual', dryer: 'devDryer', custom: 'devCustom' };
  for (const [key, id] of Object.entries(map)) {
    el(id).setAttribute('aria-pressed', String(appState.device === key));
  }
  const showRating = appState.device !== 'dual';
  el('ratingRow').hidden = !showRating;
  const rMap = { '110': 'rate110', '230': 'rate230', dual: 'rateDual' };
  for (const [key, id] of Object.entries(rMap)) {
    el(id).setAttribute('aria-pressed', String(appState.rating === key));
  }
}

function removeDestination(code) {
  const idx = appState.destinations.indexOf(code);
  if (idx === -1) return;
  const lang = activeLang();
  appState.destinations.splice(idx, 1);
  lastRemoved = { code, index: idx };
  saveState();
  renderAll();
  showToast(
    `${t('removedToast')}: ${getCountryName(code, lang)}`,
    4500,
    t('undo'),
    () => {
      if (!appState.destinations.includes(code) && appState.destinations.length < MAX_DEST) {
        appState.destinations.splice(Math.min(idx, appState.destinations.length), 0, code);
        lastRemoved = null;
        saveState();
        renderAll();
      }
    }
  );
}

function addDestination(code) {
  if (!COUNTRY_BY_CODE[code] || appState.destinations.includes(code)) return;
  if (appState.destinations.length >= MAX_DEST) {
    showToast(t('maxReached'), 2400);
    return;
  }
  appState.destinations.push(code);
  saveState();
  renderAll();
}

function renderChips() {
  const lang = activeLang();
  const wrap = el('destChips');
  wrap.replaceChildren();
  for (const code of appState.destinations) {
    const chip = document.createElement('span');
    chip.className = 'dest-chip';
    const iso = document.createElement('span');
    iso.className = 'iso';
    iso.dir = 'ltr';
    iso.textContent = code;
    const name = document.createElement('span');
    name.textContent = getCountryName(code, lang);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chip-remove';
    btn.textContent = '×';
    btn.setAttribute('aria-label', `${t('remove')} ${getCountryName(code, lang)}`);
    btn.addEventListener('click', () => removeDestination(code));
    chip.append(iso, name, btn);
    wrap.appendChild(chip);
  }
}

function renderCards() {
  const lang = activeLang();
  const home = COUNTRY_BY_CODE[appState.home];
  const grid = el('compareGrid');
  grid.replaceChildren();

  if (!appState.destinations.length) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    empty.textContent = t('packEmpty');
    grid.appendChild(empty);
    return;
  }

  for (const code of appState.destinations) {
    const dest = COUNTRY_BY_CODE[code];
    const evalRes = evaluateDestination(home, dest);

    const card = document.createElement('article');
    card.className = `dest-card tone-${evalRes.tone}`;

    // Header
    const head = document.createElement('div');
    head.className = 'card-head';
    const titleGroup = document.createElement('div');
    titleGroup.className = 'card-title-group';
    const codeBadge = document.createElement('span');
    codeBadge.className = 'country-code';
    codeBadge.dir = 'ltr';
    codeBadge.textContent = dest.code;
    const heading = document.createElement('h3');
    heading.textContent = getCountryName(dest, lang);
    titleGroup.append(codeBadge, heading);

    const rmBtn = document.createElement('button');
    rmBtn.type = 'button';
    rmBtn.className = 'card-remove';
    rmBtn.textContent = '×';
    rmBtn.setAttribute('aria-label', `${t('remove')} ${getCountryName(dest, lang)}`);
    rmBtn.addEventListener('click', () => removeDestination(dest.code));
    head.append(titleGroup, rmBtn);

    // Verdict banner
    const verdict = document.createElement('div');
    verdict.className = 'verdict-box';
    const vTitle = document.createElement('div');
    vTitle.className = 'verdict-title';
    vTitle.append(buildStatusIcon(evalRes.tone), document.createTextNode(t(evalRes.statusKey)));
    const vSub = document.createElement('p');
    vSub.className = 'verdict-sub';
    vSub.textContent = t(evalRes.subKey);
    verdict.append(vTitle, vSub);

    // Technical metrics
    const metrics = document.createElement('div');
    metrics.className = 'metrics-grid';
    const metricItems = [
      [t('voltage'), dest.vLabel],
      [t('frequency'), `${dest.hz} Hz`],
      [t('plugTypes'), formatPlugList(dest.plugs)]
    ];
    for (const [label, value] of metricItems) {
      const m = document.createElement('div');
      m.className = 'metric';
      const ml = document.createElement('span');
      ml.className = 'metric-label';
      ml.textContent = label;
      const mv = document.createElement('span');
      mv.className = 'metric-value';
      mv.dir = 'ltr';
      mv.textContent = value;
      m.append(ml, mv);
      metrics.appendChild(m);
    }

    // SVG socket diagrams
    const plugsRow = document.createElement('div');
    plugsRow.className = 'plugs-row';
    dest.plugs.forEach((p, idx) => {
      const spec = PLUG_SPECS[p];
      const match = evalRes.matchStates[idx];
      const fig = document.createElement('div');
      fig.className = 'plug-figure' + (match === 'match' ? ' is-match' : match === 'compat' ? ' is-compat' : '');
      fig.appendChild(createSocketSVG(p, 62));
      const cap = document.createElement('span');
      cap.className = 'plug-caption';
      cap.dir = 'ltr';
      cap.textContent = `${t('typeLabel')} ${p}`;
      const sub = document.createElement('span');
      sub.className = 'plug-sub';
      sub.textContent = spec.grounded ? t('grounded') : t('ungrounded');
      fig.append(cap, sub);
      plugsRow.appendChild(fig);
    });

    card.append(head, verdict, metrics, plugsRow);

    if (dest.note) {
      const note = document.createElement('p');
      note.className = 'card-note' + (evalRes.vStatus === 'danger' || dest.note === 'noteHighVTypeA' ? ' is-warning' : '');
      note.textContent = t(dest.note);
      card.appendChild(note);
    }

    grid.appendChild(card);
  }
}

function renderPackSummary() {
  const lang = activeLang();
  const home = COUNTRY_BY_CODE[appState.home];
  const box = el('packSummary');
  box.replaceChildren();

  const head = document.createElement('div');
  head.className = 'pack-head';
  const h2 = document.createElement('h2');
  h2.textContent = t('packTitle');
  head.appendChild(h2);
  box.appendChild(head);

  const lines = document.createElement('div');
  lines.className = 'pack-lines';

  if (!appState.destinations.length) {
    const p = document.createElement('p');
    p.textContent = t('packEmpty');
    lines.appendChild(p);
    box.appendChild(lines);
    return;
  }

  const needed = new Map();
  const noNeed = [];
  let hasDanger = false;
  let hasFreqDiff = false;

  for (const code of appState.destinations) {
    const dest = COUNTRY_BY_CODE[code];
    const res = evaluateDestination(home, dest);
    if (res.vStatus === 'danger' || res.vStatus === 'mixed') hasDanger = true;
    if (res.freqDiff) hasFreqDiff = true;
    if (res.adapterNeeded && res.recommendedPlug) {
      if (!needed.has(res.recommendedPlug)) needed.set(res.recommendedPlug, []);
      needed.get(res.recommendedPlug).push(getCountryName(dest, lang));
    } else {
      noNeed.push(getCountryName(dest, lang));
    }
  }

  if (needed.size === 0) {
    const p = document.createElement('p');
    p.textContent = t('packDirectAll');
    lines.appendChild(p);
  } else {
    const p = document.createElement('p');
    p.appendChild(document.createTextNode(t('packNeedLabel')));
    const pills = document.createElement('span');
    pills.className = 'adapter-pills';
    for (const [plug, countries] of needed.entries()) {
      const b = document.createElement('span');
      b.className = 'adapter-badge';
      b.dir = 'ltr';
      b.textContent = `Type ${plug}`;
      b.title = countries.join(', ');
      pills.appendChild(b);
    }
    p.appendChild(pills);
    lines.appendChild(p);
  }

  if (noNeed.length && needed.size > 0) {
    const p = document.createElement('p');
    p.appendChild(document.createTextNode(`${t('packNoNeedLabel')} `));
    const badge = document.createElement('span');
    badge.className = 'adapter-badge neutral';
    badge.textContent = noNeed.join(' · ');
    p.appendChild(badge);
    lines.appendChild(p);
  }

  if (hasDanger) {
    const warn = document.createElement('p');
    warn.className = 'pack-note danger';
    warn.textContent = t('packSafetyDryer');
    lines.appendChild(warn);
  } else if (appState.device === 'dual') {
    const hint = document.createElement('p');
    hint.className = 'pack-note';
    hint.textContent = t('packDualHint');
    lines.appendChild(hint);
  }

  if (hasFreqDiff) {
    const freq = document.createElement('p');
    freq.className = 'pack-note';
    freq.textContent = t('packFreqDiff');
    lines.appendChild(freq);
  }

  box.appendChild(lines);
}

// Destination picker
function renderPresets() {
  const wrap = el('presetRow');
  wrap.replaceChildren();
  const defs = [
    ['eastAsia', 'presetEastAsia'],
    ['europe', 'presetEurope'],
    ['seAsia', 'presetSeAsia'],
    ['oceania', 'presetOceania'],
    ['americas', 'presetAmericas']
  ];
  for (const [key, labelKey] of defs) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'preset-btn';
    btn.textContent = t(labelKey);
    btn.addEventListener('click', () => {
      const codes = TRIP_PRESETS[key].filter(c => c !== appState.home).slice(0, MAX_DEST);
      appState.destinations = codes;
      saveState();
      renderAll();
      renderPickerList();
      pickerDialog.close();
    });
    wrap.appendChild(btn);
  }
}

function renderPickerList() {
  const lang = activeLang();
  const q = el('countrySearch').value.trim().toLowerCase();
  el('clearSearchBtn').hidden = !q;

  const list = el('countryList');
  list.replaceChildren();

  const matches = COUNTRIES.filter(c => {
    if (!q) return true;
    const localName = getCountryName(c, lang).toLowerCase();
    const matchPlug = c.plugs.some(p => p.toLowerCase() === q || (`type ${p.toLowerCase()}`) === q);
    return c.code.toLowerCase().includes(q) ||
           c.en.toLowerCase().includes(q) ||
           c.zhTW.toLowerCase().includes(q) ||
           localName.includes(q) ||
           matchPlug;
  }).sort((a, b) => getCountryName(a, lang).localeCompare(getCountryName(b, lang), lang));

  el('pickerCount').textContent = `${appState.destinations.length} / ${MAX_DEST}`;

  if (!matches.length) {
    const li = document.createElement('li');
    li.className = 'empty-state';
    li.textContent = t('noResults');
    list.appendChild(li);
    return;
  }

  for (const c of matches) {
    const isAdded = appState.destinations.includes(c.code);
    const li = document.createElement('li');
    li.className = 'country-item';
    const info = document.createElement('div');
    info.className = 'country-item-info';
    const name = document.createElement('span');
    name.className = 'country-item-name';
    name.textContent = `${c.code} · ${getCountryName(c, lang)}`;
    const meta = document.createElement('span');
    meta.className = 'country-item-meta';
    meta.dir = 'ltr';
    meta.textContent = `${c.vLabel} · ${c.hz} Hz · Type ${c.plugs.join('/')}`;
    info.append(name, meta);

    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'country-toggle' + (isAdded ? ' is-added' : '');
    toggle.textContent = isAdded ? t('added') : t('add');
    toggle.addEventListener('click', () => {
      if (appState.destinations.includes(c.code)) {
        appState.destinations = appState.destinations.filter(x => x !== c.code);
        saveState();
        renderAll();
      } else {
        addDestination(c.code);
      }
      renderPickerList();
    });
    li.append(info, toggle);
    list.appendChild(li);
  }
}

function renderTypesChart() {
  const grid = el('typesGrid');
  grid.replaceChildren();
  for (const spec of Object.values(PLUG_SPECS)) {
    const card = document.createElement('article');
    card.className = 'type-card';
    card.appendChild(createSocketSVG(spec.code, 72));
    const title = document.createElement('strong');
    title.dir = 'ltr';
    title.textContent = `Type ${spec.code}`;
    const meta = document.createElement('span');
    meta.className = 'type-spec';
    meta.dir = 'ltr';
    meta.textContent = `${spec.amps} · ${spec.volts}`;
    const note = document.createElement('p');
    note.textContent = t(spec.note);
    card.append(title, meta, note);
    grid.appendChild(card);
  }
}

// Share readable summary + deep link (R053 + R102).
function buildShareText() {
  const lang = activeLang();
  const home = COUNTRY_BY_CODE[appState.home];
  const lines = [`${t('shareTitle')} (${getCountryName(home, lang)} ${home.vLabel} · ${home.plugs.join('/')})`];
  for (const code of appState.destinations) {
    const dest = COUNTRY_BY_CODE[code];
    const res = evaluateDestination(home, dest);
    lines.push(`- ${getCountryName(dest, lang)} (${dest.vLabel}, ${dest.hz} Hz, ${dest.plugs.join('/')}): ${t(res.statusKey)}`);
  }
  const shareUrl = location.protocol === 'file:'
    ? `https://peterkuo.github.io/plug-voltage/${location.hash || ''}`
    : location.href;
  lines.push(shareUrl);
  return lines.join('\n');
}

async function handleShare() {
  const text = buildShareText();
  if (navigator.share) {
    try {
      await navigator.share({ title: t('appName'), text });
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(t('copied'), 2200);
      return;
    } catch {}
  }
  showToast(t('shareFailed'), 3200);
}

// Translations & shell wiring
const homeSelect = el('homeCountry');
el('version').textContent = `${RELEASE} · Beta`;
languageSelect.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) {
  languageSelect.add(new Option(text.name, code));
}

function translate() {
  const code = activeLang();
  const dict = messages[code] || messages.en;
  document.documentElement.lang = code;
  document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
  document.title = dict.appName;
  el('appTitle').textContent = dict.appName;
  languageSelect.options[0].textContent = dict.auto;
  languageSelect.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    if (el(id)) el(id).setAttribute('aria-label', dict[id]);
  }
  el('closePicker').setAttribute('aria-label', dict.close);
  el('closeTypes').setAttribute('aria-label', dict.close);
  el('countrySearch').placeholder = dict.searchPlaceholder;
  for (const node of document.querySelectorAll('[data-text]')) {
    if (dict[node.dataset.text]) node.textContent = dict[node.dataset.text];
  }
  setFormattedText(el('helpIntroBody'), dict.helpIntroBody);
  setFormattedText(el('helpVoltageBody'), dict.helpVoltageBody);
  setFormattedText(el('helpSafetyBody'), dict.helpSafetyBody);
  const fb = el('feedback');
  if (fb) {
    const params = new URLSearchParams({ app: 'plug-voltage', v: RELEASE, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  renderAll();
  renderPresets();
  if (pickerDialog.open) renderPickerList();
  if (typesDialog.open) renderTypesChart();
}

function renderAll() {
  renderHomeSelect();
  renderDeviceControls();
  renderChips();
  renderCards();
  renderPackSummary();
}

languageSelect.onchange = () => {
  choice = matchLanguage(languageSelect.value);
  try {
    if (choice) localStorage.setItem(LANG_KEY, choice);
    else localStorage.removeItem(LANG_KEY);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};
window.addEventListener('languagechange', () => { if (!choice) translate(); });

homeSelect.addEventListener('change', () => {
  if (COUNTRY_BY_CODE[homeSelect.value]) {
    appState.home = homeSelect.value;
    if (appState.device === 'dryer' && appState.rating !== 'dual') {
      appState.rating = voltageClassForCountry(appState.home);
    }
    saveState();
    renderAll();
  }
});

for (const id of ['devDual', 'devDryer', 'devCustom']) {
  el(id).addEventListener('click', () => {
    const nextDev = el(id).dataset.device;
    appState.device = nextDev;
    if (nextDev === 'dryer' && appState.rating === 'dual') {
      appState.rating = voltageClassForCountry(appState.home);
    }
    saveState();
    renderAll();
  });
}

for (const id of ['rate110', 'rate230', 'rateDual']) {
  el(id).addEventListener('click', () => {
    appState.rating = el(id).dataset.rating;
    saveState();
    renderAll();
  });
}

el('addDestBtn').addEventListener('click', () => {
  renderPresets();
  renderPickerList();
  pickerDialog.showModal();
  if (matchMedia('(hover: hover)').matches) {
    setTimeout(() => el('countrySearch').focus(), 40);
  }
});

el('countrySearch').addEventListener('input', renderPickerList);
el('clearSearchBtn').addEventListener('click', () => {
  el('countrySearch').value = '';
  renderPickerList();
  el('countrySearch').focus();
});

el('allTypesBtn').addEventListener('click', () => {
  renderTypesChart();
  typesDialog.showModal();
});

el('shareBtn').addEventListener('click', handleShare);
el('help').addEventListener('click', () => helpDialog.showModal());

// Close dialogs on backdrop click.
for (const dlg of [helpDialog, pickerDialog, typesDialog]) {
  dlg.addEventListener('click', event => {
    if (event.target === dlg) dlg.close();
  });
}

// Keyboard '?' shortcut opens Help when not typing in an input/select.
document.addEventListener('keydown', event => {
  if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
  const tag = (document.activeElement?.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
  if (event.key === '?' && !helpDialog.open && !pickerDialog.open && !typesDialog.open) {
    event.preventDefault();
    helpDialog.showModal();
  }
});

translate();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  const L = {en:'Share this app','zh-TW':'分享這個 App','zh-CN':'分享这个 App',ja:'このアプリを共有',ko:'이 앱 공유하기',es:'Compartir esta app',pt:'Compartilhar este app',fr:'Partager cette app',de:'Diese App teilen',it:'Condividi questa app',ru:'Поделиться приложением',tr:'Bu uygulamayı paylaş',ar:'شارك هذا التطبيق',hi:'यह ऐप शेयर करें',bn:'এই অ্যাপটি শেয়ার করুন',id:'Bagikan aplikasi ini',vi:'Chia sẻ ứng dụng này',th:'แชร์แอปนี้',da:'Del denne app',fi:'Jaa tämä sovellus',nl:'Deel deze app',no:'Del denne appen',nb:'Del denne appen',pl:'Udostępnij tę aplikację',sv:'Dela den här appen',ms:'Kongsi aplikasi ini',tl:'Ibahagi ang app na ito',fil:'Ibahagi ang app na ito'};
  const syncLabel = () => {
    const lang = (document.documentElement.lang || 'en').trim();
    b.textContent = L[lang] || L[lang.split('-')[0]] || L.en;
  };
  syncLabel();
  if (typeof MutationObserver !== 'undefined') {
    new MutationObserver(syncLabel).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
