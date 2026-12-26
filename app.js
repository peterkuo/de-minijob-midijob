'use strict';

const YEAR_PARAMS = {
  2026: { year: 2026, minijobLimit: 603, midijobMax: 2000, minWage: 13.90, factorF: 0.6619, kvZusatzDefault: 2.9, bbgKvPv: 5812.50, bbgRvAv: 8450.00 },
  2025: { year: 2025, minijobLimit: 556, midijobMax: 2000, minWage: 12.82, factorF: 0.6683, kvZusatzDefault: 2.5, bbgKvPv: 5512.50, bbgRvAv: 8050.00 }
};

const PV_DELTAS = {
  standard: 0,
  childless: 0.006,
  children2: -0.0025,
  children3: -0.005,
  children4: -0.0075
};

const round2 = v => Math.round((v + Number.EPSILON) * 100) / 100;

function calculateJobPay(input) {
  const cfg = YEAR_PARAMS[input?.year === 2025 ? 2025 : 2026];
  const gross = Math.max(0, round2(Number(input?.gross) || 0));
  const wage = Math.max(0, Number(input?.wage) || 0);
  const kvZusatzPct = Math.max(0, Math.min(10, Number.isFinite(Number(input?.kvZusatz)) ? Number(input.kvZusatz) : cfg.kvZusatzDefault));
  const pvMode = Object.hasOwn(PV_DELTAS, input?.pvMode) ? input.pvMode : 'standard';
  const sachsen = Boolean(input?.sachsen);
  const rvExempt = input?.rvExempt !== false;

  const kvAnRate = 0.073 + (kvZusatzPct / 100) / 2;
  const rvAnRate = 0.093;
  const avAnRate = 0.013;
  const pvBaseAnRate = sachsen ? 0.023 : 0.018;
  const pvAnRate = Math.max(0, pvBaseAnRate + PV_DELTAS[pvMode]);

  let zone = 'none';
  let beAn = 0;
  let beTotal = 0;
  let kvAn = 0, rvAn = 0, avAn = 0, pvAn = 0;
  let kvAg = 0, rvAg = 0, avAg = 0, pvAg = 0;

  if (gross <= 0) {
    zone = 'none';
  } else if (gross <= cfg.minijobLimit) {
    zone = 'minijob';
    kvAg = round2(gross * 0.13);
    rvAg = round2(gross * 0.15);
    if (!rvExempt) {
      const rvBase = Math.max(gross, 175);
      const rvTotal = round2(rvBase * 0.186);
      rvAn = Math.max(0, round2(rvTotal - rvAg));
    }
  } else if (gross <= cfg.midijobMax) {
    zone = 'midijob';
    const G = cfg.minijobLimit;
    const O = cfg.midijobMax;
    const F = cfg.factorF;
    beAn = (O / (O - G)) * (gross - G);
    beTotal = F * G + ((O / (O - G)) - (G / (O - G)) * F) * (gross - G);

    kvAn = round2(beAn * kvAnRate);
    rvAn = round2(beAn * rvAnRate);
    avAn = round2(beAn * avAnRate);
    pvAn = round2(beAn * pvAnRate);

    const kvTot = round2(beTotal * kvAnRate) * 2;
    const rvTot = round2(beTotal * rvAnRate) * 2;
    const avTot = round2(beTotal * avAnRate) * 2;
    const pvTotBase = round2(beTotal * 0.036);
    const pvAnBase = round2(beAn * pvBaseAnRate);

    kvAg = Math.max(0, round2(kvTot - kvAn));
    rvAg = Math.max(0, round2(rvTot - rvAn));
    avAg = Math.max(0, round2(avTot - avAn));
    pvAg = Math.max(0, round2(pvTotBase - pvAnBase));
  } else {
    zone = 'regular';
    const baseKvPv = Math.min(gross, cfg.bbgKvPv);
    const baseRvAv = Math.min(gross, cfg.bbgRvAv);
    const pvAgRate = sachsen ? 0.013 : 0.018;

    kvAn = round2(baseKvPv * kvAnRate);
    rvAn = round2(baseRvAv * rvAnRate);
    avAn = round2(baseRvAv * avAnRate);
    pvAn = round2(baseKvPv * pvAnRate);

    kvAg = round2(baseKvPv * kvAnRate);
    rvAg = round2(baseRvAv * rvAnRate);
    avAg = round2(baseRvAv * avAnRate);
    pvAg = round2(baseKvPv * pvAgRate);
  }

  const totalAn = round2(kvAn + rvAn + avAn + pvAn);
  const totalAg = round2(kvAg + rvAg + avAg + pvAg);
  const net = round2(gross - totalAn);
  const svRatePct = gross > 0 ? round2((totalAn / gross) * 100) : 0;

  let safeHoursFloor = 0;
  let safeHoursExact = 0;
  let currentHours = 0;
  if (wage > 0) {
    safeHoursExact = cfg.minijobLimit / wage;
    safeHoursFloor = Math.floor(safeHoursExact * 100) / 100;
    currentHours = gross / wage;
  }

  return {
    cfg,
    gross,
    wage,
    zone,
    beAn: round2(beAn),
    beTotal: round2(beTotal),
    kvAn, rvAn, avAn, pvAn, totalAn,
    kvAg, rvAg, avAg, pvAg, totalAg,
    net,
    svRatePct,
    safeHoursFloor,
    safeHoursExact,
    currentHours,
    belowMinWage: wage > 0 && wage < cfg.minWage
  };
}

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);
  const langKey = 'de-minijob-midijob.language';
  const stateKey = 'de-minijob-midijob.state';
  const language = el('language');
  const dialog = document.querySelector('dialog');
  const toast = el('toast');
  const toastMsg = el('toastMsg');
  const undoBtn = el('undoBtn');

  const DEFAULTS = {
    schemaVersion: 1,
    year: 2026,
    gross: 603,
    wage: 13.90,
    rvExempt: true,
    pvMode: 'standard',
    kvZusatz: 2.9,
    sachsen: false
  };

  let state = { ...DEFAULTS };
  let undoSnapshot = null;
  let toastTimer = 0;
  let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
  try { choice ||= matchLanguage(localStorage.getItem(langKey)); } catch {}

  function activeLang() {
    return choice || detectLanguage(navigator.languages, navigator.language);
  }

  function showToast(message, durationMs = 1800, undoState = null) {
    if (!toast) return;
    clearTimeout(toastTimer);
    toastMsg.textContent = String(message ?? '');
    undoSnapshot = undoState ? { ...undoState } : null;
    undoBtn.hidden = !undoSnapshot;
    if (typeof toast.showPopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
      try { toast.showPopover(); } catch {}
    }
    toast.classList.add('show');
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
      undoSnapshot = null;
      undoBtn.hidden = true;
      if (typeof toast.hidePopover === 'function') {
        try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
      }
    }, durationMs);
  }

  function formatEuro(val, lang) {
    return new Intl.NumberFormat(lang === 'de' ? 'de-DE' : 'en-GB', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(val) + ' €';
  }

  function formatNum(val, decimals, lang) {
    return new Intl.NumberFormat(lang === 'de' ? 'de-DE' : 'en-GB', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(val);
  }

  function formatHM(hoursExact) {
    const totalMins = Math.floor(hoursExact * 60 + 1e-6);
    const h = Math.floor(totalMins / 60);
    const m = totalMins % 60;
    return h + 'h ' + String(m).padStart(2, '0') + 'm';
  }

  function sanitizeState(raw) {
    if (!raw || typeof raw !== 'object') return { ...DEFAULTS };
    const year = Number(raw.year) === 2025 ? 2025 : 2026;
    const cfg = YEAR_PARAMS[year];
    const gross = Number.isFinite(Number(raw.gross)) ? Math.max(0, Math.min(15000, round2(Number(raw.gross)))) : cfg.minijobLimit;
    const wage = Number.isFinite(Number(raw.wage)) ? Math.max(0, Math.min(300, round2(Number(raw.wage)))) : cfg.minWage;
    const kvZusatz = Number.isFinite(Number(raw.kvZusatz)) ? Math.max(0, Math.min(8, Number(raw.kvZusatz))) : cfg.kvZusatzDefault;
    const pvMode = Object.hasOwn(PV_DELTAS, raw.pvMode) ? raw.pvMode : 'standard';
    return {
      schemaVersion: 1,
      year,
      gross,
      wage,
      rvExempt: raw.rvExempt !== false,
      pvMode,
      kvZusatz,
      sachsen: Boolean(raw.sachsen)
    };
  }

  function loadInitialState() {
    try {
      const saved = localStorage.getItem(stateKey);
      if (saved) state = sanitizeState(JSON.parse(saved));
    } catch {}
    if (location.hash && location.hash.length > 1) {
      const params = new URLSearchParams(location.hash.slice(1));
      if (params.has('y') || params.has('g') || params.has('w')) {
        state = sanitizeState({
          year: params.get('y') ?? state.year,
          gross: params.get('g') ?? state.gross,
          wage: params.get('w') ?? state.wage,
          rvExempt: params.has('rv') ? params.get('rv') !== '1' : state.rvExempt,
          pvMode: params.get('pv') ?? state.pvMode,
          kvZusatz: params.get('kb') ?? state.kvZusatz,
          sachsen: params.has('sx') ? params.get('sx') === '1' : state.sachsen
        });
      }
    }
  }

  function saveState() {
    try { localStorage.setItem(stateKey, JSON.stringify(state)); } catch {}
  }

  function buildScenarioUrl() {
    const base = location.protocol === 'file:' ? location.href.split('#')[0] : location.origin + location.pathname;
    const hash = new URLSearchParams({
      y: String(state.year),
      g: String(state.gross),
      w: String(state.wage),
      rv: state.rvExempt ? '0' : '1',
      pv: state.pvMode,
      kb: String(state.kvZusatz),
      sx: state.sachsen ? '1' : '0'
    });
    return base + '#' + hash.toString();
  }

  function updateCurve(res, lang) {
    const maxGross = 2200;
    const xStart = 16, xEnd = 344, yBase = 104, yTop = 18;
    const xOf = g => xStart + (Math.min(maxGross, Math.max(0, g)) / maxGross) * (xEnd - xStart);
    const limitX = xOf(res.cfg.minijobLimit);
    const maxiX = xOf(2000);

    const regSample = calculateJobPay({ ...state, gross: 2000 });
    const maxRate = Math.max(25, regSample.svRatePct * 1.15);
    const yOfRate = r => yBase - (Math.min(maxRate, Math.max(0, r)) / maxRate) * (yBase - yTop);

    const pts = [];
    const miniRate = state.rvExempt ? 0 : 3.6;
    pts.push(`${xStart.toFixed(1)},${yOfRate(miniRate).toFixed(1)}`);
    pts.push(`${limitX.toFixed(1)},${yOfRate(miniRate).toFixed(1)}`);
    for (let g = res.cfg.minijobLimit + 1; g <= 2000; g += 70) {
      const sample = calculateJobPay({ ...state, gross: g });
      pts.push(`${xOf(g).toFixed(1)},${yOfRate(sample.svRatePct).toFixed(1)}`);
    }
    pts.push(`${maxiX.toFixed(1)},${yOfRate(regSample.svRatePct).toFixed(1)}`);
    pts.push(`${xEnd.toFixed(1)},${yOfRate(regSample.svRatePct).toFixed(1)}`);

    el('curvePath').setAttribute('points', pts.join(' '));
    el('curveLimitLine').setAttribute('x1', limitX.toFixed(1));
    el('curveLimitLine').setAttribute('x2', limitX.toFixed(1));
    el('curveLimitLabel').setAttribute('x', limitX.toFixed(1));
    el('curveLimitLabel').textContent = res.cfg.minijobLimit + ' €';
    el('curveMidijobBand').setAttribute('x', limitX.toFixed(1));
    el('curveMidijobBand').setAttribute('width', (maxiX - limitX).toFixed(1));

    const curX = xOf(res.gross);
    const curY = yOfRate(res.svRatePct);
    el('curveMarkerLine').setAttribute('x1', curX.toFixed(1));
    el('curveMarkerLine').setAttribute('x2', curX.toFixed(1));
    el('curveDot').setAttribute('cx', curX.toFixed(1));
    el('curveDot').setAttribute('cy', curY.toFixed(1));
    el('curveRateTag').textContent = formatNum(res.svRatePct, 1, lang) + ' %';
  }

  function render(syncInputs = true) {
    const lang = activeLang();
    const t = messages[lang];
    const res = calculateJobPay(state);

    el('year2026').classList.toggle('active', state.year === 2026);
    el('year2025').classList.toggle('active', state.year === 2025);
    el('presetMini').textContent = res.cfg.minijobLimit + ' €';
    el('presetMini').classList.toggle('active', Math.abs(state.gross - res.cfg.minijobLimit) < 0.01);
    el('preset1000').classList.toggle('active', Math.abs(state.gross - 1000) < 0.01);
    el('preset1500').classList.toggle('active', Math.abs(state.gross - 1500) < 0.01);
    el('preset2000').classList.toggle('active', Math.abs(state.gross - 2000) < 0.01);

    if (syncInputs) {
      el('grossInput').value = String(state.gross);
      el('grossSlider').value = String(Math.min(2500, state.gross));
      el('wageInput').value = state.wage.toFixed(2);
      el('hoursInput').value = state.wage > 0 ? (Math.round(res.currentHours * 100) / 100).toString() : '0';
      el('pvSelect').value = state.pvMode;
      el('kvZusatzInput').value = String(state.kvZusatz);
      el('sachsenToggle').checked = state.sachsen;
    }

    const rvBtn = el('rvToggle');
    rvBtn.setAttribute('aria-pressed', String(!state.rvExempt));
    rvBtn.textContent = state.rvExempt ? t.rvExempt : t.rvMandatory;

    const badge = el('zoneBadge');
    badge.className = 'zone-pill zone-' + res.zone;
    const zoneKey = res.zone === 'minijob' ? 'zoneMinijob' : res.zone === 'midijob' ? 'zoneMidijob' : res.zone === 'regular' ? 'zoneRegular' : 'zoneNone';
    badge.textContent = t[zoneKey];

    el('netPay').textContent = formatEuro(res.net, lang);
    el('svRateOut').textContent = formatNum(res.svRatePct, 1, lang) + ' %';
    el('svDeductOut').textContent = formatEuro(res.totalAn, lang);

    const warnEl = el('minWageWarn');
    if (res.belowMinWage) {
      warnEl.textContent = t.minWageWarn.replace('{min}', formatNum(res.cfg.minWage, 2, lang)).replace('{year}', String(res.cfg.year));
      warnEl.hidden = false;
    } else {
      warnEl.hidden = true;
    }

    const safeBox = el('safeHoursBox');
    if (res.wage <= 0) {
      safeBox.classList.remove('over');
      el('safeHoursMain').textContent = '—';
      el('safeHoursSub').textContent = t.safeHoursInvalidWage;
    } else {
      el('safeHoursMain').textContent = t.safeHoursValue
        .replace('{hours}', formatNum(res.safeHoursFloor, 2, lang))
        .replace('{hm}', formatHM(res.safeHoursExact));
      const diffEur = round2(res.gross - res.cfg.minijobLimit);
      const diffHours = Math.abs(res.safeHoursFloor - res.currentHours);
      if (diffEur > 0) {
        safeBox.classList.add('over');
        el('safeHoursSub').textContent = t.safeHoursOver
          .replace('{limit}', String(res.cfg.minijobLimit))
          .replace('{eur}', formatNum(diffEur, 2, lang))
          .replace('{diff}', formatNum(diffHours, 2, lang));
      } else if (Math.abs(diffEur) < 0.01) {
        safeBox.classList.remove('over');
        el('safeHoursSub').textContent = t.safeHoursAtLimit.replace('{limit}', String(res.cfg.minijobLimit));
      } else {
        safeBox.classList.remove('over');
        el('safeHoursSub').textContent = t.safeHoursHeadroom
          .replace('{diff}', formatNum(diffHours, 2, lang))
          .replace('{limit}', String(res.cfg.minijobLimit));
      }
    }

    el('lohnsteuerNote').hidden = res.gross < 1300;

    el('bdKvAn').textContent = formatEuro(res.kvAn, lang);
    el('bdKvAg').textContent = formatEuro(res.kvAg, lang);
    el('bdRvAn').textContent = formatEuro(res.rvAn, lang);
    el('bdRvAg').textContent = formatEuro(res.rvAg, lang);
    el('bdAvAn').textContent = formatEuro(res.avAn, lang);
    el('bdAvAg').textContent = formatEuro(res.avAg, lang);
    el('bdPvAn').textContent = formatEuro(res.pvAn, lang);
    el('bdPvAg').textContent = formatEuro(res.pvAg, lang);
    el('bdTotAn').textContent = formatEuro(res.totalAn, lang);
    el('bdTotAg').textContent = formatEuro(res.totalAg, lang);

    if (res.zone === 'midijob') {
      el('bdNote').textContent = t.midijobBaseNote
        .replace('{beAn}', formatNum(res.beAn, 2, lang))
        .replace('{gross}', formatNum(res.gross, 2, lang));
    } else if (res.zone === 'minijob' && !state.rvExempt && res.gross < 175) {
      el('bdNote').textContent = t.minijobRvFloorNote;
    } else if (res.zone === 'minijob') {
      el('bdNote').textContent = t.minijobAgNote;
    } else {
      el('bdNote').textContent = '';
    }

    updateCurve(res, lang);
  }

  function translate() {
    const code = activeLang();
    const t = messages[code];
    document.documentElement.lang = code;
    document.documentElement.dir = 'ltr';
    document.title = t.appTitle;
    language.options[0].textContent = t.auto;
    language.value = choice || 'auto';
    for (const id of ['language', 'help', 'close']) el(id).setAttribute('aria-label', t[id]);
    el('shareBtn').setAttribute('aria-label', t.shareLabel);
    for (const node of document.querySelectorAll('[data-text]')) {
      const val = t[node.dataset.text];
      if (typeof val === 'string') node.textContent = val;
    }
    const fb = el('feedback');
    if (fb) {
      const ver = typeof RELEASE === 'string' ? RELEASE : '';
      const params = new URLSearchParams({ app: 'de-minijob-midijob', v: ver, lang: code });
      fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
    }
    render(false);
  }

  function applyYear(nextYear) {
    const oldDefault = YEAR_PARAMS[state.year];
    const nextCfg = YEAR_PARAMS[nextYear];
    if (Math.abs(state.gross - oldDefault.minijobLimit) < 0.01) state.gross = nextCfg.minijobLimit;
    if (Math.abs(state.wage - oldDefault.minWage) < 0.01) state.wage = nextCfg.minWage;
    if (Math.abs(state.kvZusatz - oldDefault.kvZusatzDefault) < 0.01) state.kvZusatz = nextCfg.kvZusatzDefault;
    state.year = nextYear;
    saveState();
    render(true);
  }

  async function shareOrCopy(preferNativeShare) {
    const url = buildScenarioUrl();
    const t = messages[activeLang()];
    const res = calculateJobPay(state);
    const summary = `${t.appTitle} (${state.year}): ${formatEuro(res.gross, activeLang())} → ${formatEuro(res.net, activeLang())} (${res.zone === 'minijob' ? t.zoneMinijob : res.zone === 'midijob' ? t.zoneMidijob : t.zoneRegular})`;
    if (preferNativeShare && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: t.appTitle, text: summary, url });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(summary + '\n' + url);
        showToast(t.copied);
        return;
      } catch {}
    }
    showToast(t.shareFailed);
  }

  function resetAll() {
    const prev = { ...state };
    state = { ...DEFAULTS };
    saveState();
    render(true);
    showToast(messages[activeLang()].resetUndo, 4500, prev);
  }

  el('version').textContent = RELEASE;
  language.add(new Option('', 'auto'));
  for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

  loadInitialState();

  language.addEventListener('change', () => {
    choice = matchLanguage(language.value);
    try {
      if (choice) localStorage.setItem(langKey, choice);
      else localStorage.removeItem(langKey);
    } catch {}
    if (location.protocol !== 'file:') {
      const url = new URL(location.href);
      url.searchParams.delete('lang');
      history.replaceState(null, '', url);
    }
    translate();
  });

  window.addEventListener('languagechange', () => { if (!choice) translate(); });
  el('help').addEventListener('click', () => dialog.showModal());
  el('shareBtn').addEventListener('click', () => { shareOrCopy(true); });
  el('copyUrlBtn').addEventListener('click', () => { shareOrCopy(false); });

  el('year2026').addEventListener('click', () => applyYear(2026));
  el('year2025').addEventListener('click', () => applyYear(2025));

  el('presetMini').addEventListener('click', () => {
    state.gross = YEAR_PARAMS[state.year].minijobLimit;
    saveState();
    render(true);
  });
  for (const [id, val] of [['preset1000', 1000], ['preset1500', 1500], ['preset2000', 2000]]) {
    el(id).addEventListener('click', () => {
      state.gross = val;
      saveState();
      render(true);
    });
  }

  el('grossInput').addEventListener('input', e => {
    const val = Number(e.target.value);
    if (!Number.isFinite(val) || val < 0) return;
    state.gross = Math.min(15000, round2(val));
    el('grossSlider').value = String(Math.min(2500, state.gross));
    if (state.wage > 0) el('hoursInput').value = String(round2(state.gross / state.wage));
    saveState();
    render(false);
  });

  el('grossSlider').addEventListener('input', e => {
    state.gross = Math.max(0, Math.min(2500, Number(e.target.value) || 0));
    el('grossInput').value = String(state.gross);
    if (state.wage > 0) el('hoursInput').value = String(round2(state.gross / state.wage));
    saveState();
    render(false);
  });

  el('wageInput').addEventListener('input', e => {
    const val = Number(e.target.value);
    if (!Number.isFinite(val) || val < 0) return;
    state.wage = Math.min(300, round2(val));
    if (state.wage > 0) el('hoursInput').value = String(round2(state.gross / state.wage));
    saveState();
    render(false);
  });

  el('hoursInput').addEventListener('input', e => {
    const hrs = Number(e.target.value);
    if (!Number.isFinite(hrs) || hrs < 0) return;
    state.gross = Math.min(15000, round2(hrs * state.wage));
    el('grossInput').value = String(state.gross);
    el('grossSlider').value = String(Math.min(2500, state.gross));
    saveState();
    render(false);
  });

  el('rvToggle').addEventListener('click', () => {
    state.rvExempt = !state.rvExempt;
    saveState();
    render(false);
  });

  el('pvSelect').addEventListener('change', e => {
    state.pvMode = Object.hasOwn(PV_DELTAS, e.target.value) ? e.target.value : 'standard';
    saveState();
    render(false);
  });

  el('kvZusatzInput').addEventListener('input', e => {
    const val = Number(e.target.value);
    if (!Number.isFinite(val) || val < 0) return;
    state.kvZusatz = Math.min(8, round2(val));
    saveState();
    render(false);
  });

  el('sachsenToggle').addEventListener('change', e => {
    state.sachsen = Boolean(e.target.checked);
    saveState();
    render(false);
  });

  el('reset').addEventListener('click', resetAll);
  undoBtn.addEventListener('click', () => {
    if (!undoSnapshot) return;
    state = sanitizeState(undoSnapshot);
    undoSnapshot = null;
    undoBtn.hidden = true;
    saveState();
    render(true);
    clearTimeout(toastTimer);
    toast.classList.remove('show');
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  });

  el('fatalReset').addEventListener('click', () => {
    try { localStorage.removeItem(stateKey); localStorage.removeItem(langKey); } catch {}
    el('fatalError').hidden = true;
    state = { ...DEFAULTS };
    render(true);
  });

  document.addEventListener('keydown', event => {
    if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const tag = document.activeElement?.tagName;
      if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT' && !dialog.open) {
        event.preventDefault();
        dialog.showModal();
      }
    }
  });

  window.addEventListener('error', () => { el('fatalError').hidden = false; });
  window.addEventListener('unhandledrejection', () => { el('fatalError').hidden = false; });

  translate();
  render(true);
}

if (typeof module !== 'undefined') module.exports = { YEAR_PARAMS, calculateJobPay };
