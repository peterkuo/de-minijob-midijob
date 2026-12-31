'use strict';

const _CK = (typeof module !== 'undefined' && module.exports)
  ? require('./calc-kit.js')
  : globalThis.CalculatorKit;
const _DESC = (typeof module !== 'undefined' && module.exports)
  ? require('./calc-descriptor.js')
  : globalThis.CalculatorDescriptor;

if (!_CK || !_DESC) {
  throw new Error('de-minijob-midijob: calc-kit.js and calc-descriptor.js must be loaded before app.js');
}

const _engine = _CK.createCalculatorEngine(_DESC);

const LAW_META = Object.freeze({
  region: _DESC.LAW_META.region,
  jurisdiction: _DESC.LAW_META.jurisdiction,
  taxYear: _DESC.LAW_META.taxYear,
  effectiveFrom: _DESC.LAW_META.effectiveFrom,
  effectiveTo: _DESC.LAW_META.effectiveTo,
  reviewDue: _DESC.LAW_META.reviewDue,
  authority: _DESC.LAW_META.authority,
  officialUrl: _DESC.LAW_META.officialUrl,
  checkedAt: _DESC.LAW_META.checkedAt,
  timeZone: _DESC.LAW_META.timeZone,
  sources: Object.freeze([...(_DESC.LAW_META.sources || [])]),
  exclusions: Object.freeze([...(_DESC.LAW_META.exclusions || [])]),
  assumptions: Object.freeze([...(_DESC.LAW_META.assumptions || [])])
});

function _paramToYearCfg(p, kvZusatzDefault) {
  return Object.freeze({
    year: Number(p.taxYear),
    minijobLimit: Number(p.minijobLimitCents) / 100,
    midijobMax: Number(p.midijobMaxCents) / 100,
    minWage: Number(p.minWageCents) / 100,
    factorF: Number(p.factorFBps) / 10000,
    kvZusatzDefault,
    bbgKvPv: Number(p.bbgKvPvCents) / 100,
    bbgRvAv: Number(p.bbgRvAvCents) / 100
  });
}

const YEAR_PARAMS = Object.freeze({
  2026: _paramToYearCfg(_DESC.params.de2026, 2.9),
  2025: _paramToYearCfg(_DESC.params.de2025, 2.5)
});

const STORAGE_KEYS = Object.freeze({
  lang: 'de-minijob-midijob.language',
  stateV1: 'de-minijob-midijob.state',
  stateV2: 'de-minijob-midijob.state.v2'
});

const DEFAULTS = Object.freeze({
  schemaVersion: 1,
  year: 2026,
  gross: 603,
  wage: 13.90,
  rvExempt: true,
  pvMode: 'standard',
  kvZusatz: 2.9,
  sachsen: false
});

const PV_MODES = Object.freeze(['standard', 'childless', 'children2', 'children3', 'children4']);
const _round2Float = v => Math.round((v + Number.EPSILON) * 100) / 100;
const _minorToEur = v => Number(v) / 100;

function checkReviewDue(now = new Date()) {
  // Explicitly evaluates LAW_META.reviewDue (keeping historical calculations open).
  return _CK.checkLawReviewDue(LAW_META, now);
}

function _evalDateForYear(year) {
  return Number(year) === 2025 ? '2025-06-01' : '2026-06-01';
}

function _numInputToStr(val, fallbackStr) {
  if (typeof val === 'string') return val;
  if (typeof val === 'number' && Number.isFinite(val)) return val.toFixed(2);
  if (typeof val === 'bigint') return (Number(val) / 100).toFixed(2);
  return fallbackStr;
}

function _snapshotToLegacyResult(res, wageNum) {
  const o = res.snapshot.outputs;
  const year = Number(o.taxYear);
  const cfg = YEAR_PARAMS[year === 2025 ? 2025 : 2026];
  const wage = Number.isFinite(wageNum) && wageNum > 0 ? wageNum : 0;
  return {
    cfg,
    year,
    ruleSetId: res.snapshot.ruleSetId,
    gross: _minorToEur(o.grossCents),
    wage,
    zone: o.zone,
    annualMinijobCapEur: _minorToEur(o.annualMinijobCapCents),
    maxMinijobHoursAtMinWage: _minorToEur(o.maxMinijobHoursAtMinWage),
    beAn: _minorToEur(o.beAnCents),
    beTotal: _minorToEur(o.beTotalCents),
    kvAn: _minorToEur(o.kvAnCents),
    rvAn: _minorToEur(o.rvAnCents),
    avAn: _minorToEur(o.avAnCents),
    pvAn: _minorToEur(o.pvAnCents),
    totalAn: _minorToEur(o.totalAnCents),
    kvAg: _minorToEur(o.kvAgCents),
    rvAg: _minorToEur(o.rvAgCents),
    avAg: _minorToEur(o.avAgCents),
    pvAg: _minorToEur(o.pvAgCents),
    totalAg: _minorToEur(o.totalAgCents),
    net: _minorToEur(o.netCents),
    svRatePct: _minorToEur(o.svRatePct),
    safeHoursFloor: _minorToEur(o.safeHoursFloor),
    safeHoursFloorMins: Number(o.safeHoursFloorMins),
    safeHoursExact: wage > 0 ? cfg.minijobLimit / wage : 0,
    currentHours: _minorToEur(o.currentHours),
    belowMinWage: Boolean(o.belowMinWage),
    lohnsteuerWarning: Boolean(o.lohnsteuerWarning)
  };
}

function evaluateJobPay(input, options = {}) {
  const year = input?.year === 2025 || String(input?.year) === '2025' ? 2025 : 2026;
  const cfg = YEAR_PARAMS[year];
  const evaluationDate = options.evaluationDate ?? input?.evaluationDate ?? _evalDateForYear(year);
  const res = _engine.evaluate(
    {
      gross: _numInputToStr(input?.gross, ''),
      wage: _numInputToStr(input?.wage, ''),
      rvExempt: input?.rvExempt !== false,
      pvMode: PV_MODES.includes(input?.pvMode) ? input.pvMode : String(input?.pvMode ?? ''),
      kvZusatz: _numInputToStr(input?.kvZusatz, cfg.kvZusatzDefault.toFixed(2)),
      sachsen: Boolean(input?.sachsen)
    },
    { evaluationDate, now: options.now || new Date() }
  );
  if (!res.actionsAllowed) {
    return {
      ok: false,
      actionsAllowed: false,
      status: res.status,
      errorField: res.errorField,
      reason: res.reason,
      reviewNotice: res.reviewNotice,
      snapshot: null,
      result: null
    };
  }
  const wageParsed = Number(String(input?.wage ?? '').replace(/,/g, ''));
  return {
    ok: true,
    actionsAllowed: true,
    status: 'ok',
    errorField: null,
    reason: null,
    reviewNotice: res.reviewNotice,
    snapshot: res.snapshot,
    result: _snapshotToLegacyResult(res, Number.isFinite(wageParsed) ? wageParsed : 0)
  };
}

function calculateJobPay(input) {
  const year = input?.year === 2025 || String(input?.year) === '2025' ? 2025 : 2026;
  const cfg = YEAR_PARAMS[year];
  const grossRaw = Number(input?.gross);
  const gross = Number.isFinite(grossRaw) ? Math.max(0, Math.min(15000, _round2Float(grossRaw))) : 0;
  const wageRaw = Number(input?.wage);
  const wage = Number.isFinite(wageRaw) ? Math.max(0, Math.min(300, _round2Float(wageRaw))) : 0;
  const kvRaw = input?.kvZusatz !== undefined && input?.kvZusatz !== null && input?.kvZusatz !== ''
    ? Number(input.kvZusatz)
    : cfg.kvZusatzDefault;
  const kvZusatz = Number.isFinite(kvRaw) ? Math.max(0, Math.min(10, _round2Float(kvRaw))) : cfg.kvZusatzDefault;
  const pvMode = PV_MODES.includes(input?.pvMode) ? input.pvMode : 'standard';

  const evaluated = evaluateJobPay({
    year,
    gross: gross.toFixed(2),
    wage: wage.toFixed(2),
    rvExempt: input?.rvExempt !== false,
    pvMode,
    kvZusatz: kvZusatz.toFixed(2),
    sachsen: Boolean(input?.sachsen)
  });
  if (!evaluated.ok) {
    throw new Error(`de-minijob-midijob calculation failed: ${evaluated.reason || evaluated.errorField}`);
  }
  return evaluated.result;
}

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);
  const language = el('language');
  const dialog = document.querySelector('dialog');
  const toast = el('toast');
  const toastMsg = el('toastMsg');
  const undoBtn = el('undoBtn');
  const heroCard = document.querySelector('.hero-card');
  const derivedIds = [
    'netPay', 'svRateOut', 'svDeductOut', 'safeHoursMain', 'safeHoursSub',
    'bdKvAn', 'bdKvAg', 'bdRvAn', 'bdRvAg', 'bdAvAn', 'bdAvAg',
    'bdPvAn', 'bdPvAg', 'bdTotAn', 'bdTotAg', 'curveRateTag'
  ];

  let state = { ...DEFAULTS };
  let stateRevision = 0;
  let drafts = {
    gross: String(DEFAULTS.gross),
    wage: DEFAULTS.wage.toFixed(2),
    hours: '43.38',
    kvZusatz: String(DEFAULTS.kvZusatz)
  };
  let lastSnapshot = null;
  let undoSnapshot = null;
  let toastTimer = 0;
  let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
  try { choice ||= matchLanguage(localStorage.getItem(STORAGE_KEYS.lang)); } catch {}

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

  function formatHMFromMins(totalMins) {
    const mins = Math.max(0, Math.floor(Number(totalMins) || 0));
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return h + 'h ' + String(m).padStart(2, '0') + 'm';
  }

  function sanitizeState(raw) {
    if (!raw || typeof raw !== 'object') return { ...DEFAULTS };
    const year = Number(raw.year) === 2025 ? 2025 : 2026;
    const cfg = YEAR_PARAMS[year];
    const grossRaw = Number(raw.gross);
    const wageRaw = Number(raw.wage);
    const kvRaw = Number(raw.kvZusatz);
    const gross = Number.isFinite(grossRaw) ? Math.max(0, Math.min(15000, _round2Float(grossRaw))) : cfg.minijobLimit;
    const wage = Number.isFinite(wageRaw) ? Math.max(0, Math.min(300, _round2Float(wageRaw))) : cfg.minWage;
    const kvZusatz = Number.isFinite(kvRaw) ? Math.max(0, Math.min(8, _round2Float(kvRaw))) : cfg.kvZusatzDefault;
    const pvMode = PV_MODES.includes(raw.pvMode) ? raw.pvMode : 'standard';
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

  function isValidV2State(obj) {
    return Boolean(
      obj &&
      typeof obj === 'object' &&
      obj.schemaVersion === 2 &&
      (obj.year === 2025 || obj.year === 2026) &&
      Number.isFinite(Number(obj.gross)) &&
      Number(obj.gross) >= 0 &&
      Number(obj.gross) <= 15000 &&
      Number.isFinite(Number(obj.wage)) &&
      Number(obj.wage) >= 0 &&
      Number(obj.wage) <= 300 &&
      PV_MODES.includes(obj.pvMode)
    );
  }

  function syncDraftsFromState() {
    const res = calculateJobPay(state);
    drafts = {
      gross: String(state.gross),
      wage: state.wage.toFixed(2),
      hours: state.wage > 0 ? String(res.currentHours) : '0',
      kvZusatz: String(state.kvZusatz)
    };
  }

  function loadInitialState() {
    let loaded = false;
    try {
      const rawV2 = localStorage.getItem(STORAGE_KEYS.stateV2);
      if (rawV2 !== null) {
        const parsedV2 = JSON.parse(rawV2);
        if (parsedV2 && typeof parsedV2.schemaVersion === 'number' && parsedV2.schemaVersion > 2) {
          loaded = true;
        } else if (isValidV2State(parsedV2)) {
          state = sanitizeState(parsedV2);
          stateRevision = Number.isInteger(parsedV2.revision) ? parsedV2.revision : 1;
          loaded = true;
        }
      }
    } catch {}

    if (!loaded) {
      try {
        const rawV1 = localStorage.getItem(STORAGE_KEYS.stateV1);
        if (rawV1 !== null) {
          const parsedV1 = JSON.parse(rawV1);
          if (parsedV1 && typeof parsedV1 === 'object') {
            state = sanitizeState(parsedV1);
            stateRevision = 1;
            const v2Payload = JSON.stringify({ ...state, schemaVersion: 2, revision: stateRevision });
            try {
              if (localStorage.getItem(STORAGE_KEYS.stateV2) === null) {
                localStorage.setItem(STORAGE_KEYS.stateV2, v2Payload);
              }
            } catch {}
          }
        }
      } catch {}
    }

    if (location.hash && location.hash.length > 1) {
      const hashRes = _CK.parseStrictScenarioHash(location.hash, ['y', 'g', 'w', 'rv', 'pv', 'kb', 'sx']);
      if (hashRes.status === 'valid') {
        const p = hashRes.params;
        if (p.y !== undefined || p.g !== undefined || p.w !== undefined) {
          state = sanitizeState({
            year: p.y ?? state.year,
            gross: p.g ?? state.gross,
            wage: p.w ?? state.wage,
            rvExempt: p.rv !== undefined ? p.rv !== '1' : state.rvExempt,
            pvMode: p.pv ?? state.pvMode,
            kvZusatz: p.kb ?? state.kvZusatz,
            sachsen: p.sx !== undefined ? p.sx === '1' : state.sachsen
          });
        }
      }
    }
    syncDraftsFromState();
  }

  function saveState() {
    stateRevision += 1;
    try {
      localStorage.setItem(STORAGE_KEYS.stateV2, JSON.stringify({ ...state, schemaVersion: 2, revision: stateRevision }));
      // Keep lossless v1 mirror so rollback to v002/v003 preserves all user inputs.
      localStorage.setItem(STORAGE_KEYS.stateV1, JSON.stringify({ ...state, schemaVersion: 1 }));
    } catch {}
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

  function updateReviewBanner(lang) {
    const banner = el('lawReviewBanner');
    if (!banner) return;
    const notice = checkReviewDue();
    if (notice.due) {
      banner.textContent = messages[lang].lawReviewDue
        .replace('{checked}', LAW_META.checkedAt || LAW_META.effectiveFrom)
        .replace('{due}', LAW_META.reviewDue);
      banner.hidden = false;
    } else {
      banner.hidden = true;
    }
  }

  function clearInvalidFlags() {
    for (const id of ['grossInput', 'wageInput', 'hoursInput', 'kvZusatzInput']) {
      const node = el(id);
      if (node) node.removeAttribute('aria-invalid');
    }
  }

  function applyRetractedState(fieldId, messageKey) {
    const lang = activeLang();
    const t = messages[lang];
    lastSnapshot = null;
    clearInvalidFlags();
    const badEl = el(fieldId);
    if (badEl) badEl.setAttribute('aria-invalid', 'true');
    const errEl = el('inputError');
    if (errEl) {
      errEl.textContent = t[messageKey] || t.errGrossInvalid;
      errEl.hidden = false;
    }
    if (heroCard) heroCard.classList.add('retracted');
    _CK.retractDerivedOutputs(derivedIds, { placeholder: '—', doc: document });
    const badge = el('zoneBadge');
    if (badge) {
      badge.className = 'zone-pill zone-none';
      badge.textContent = '—';
    }
    el('bdNote').textContent = '';
    el('minWageWarn').hidden = true;
    el('lohnsteuerNote').hidden = true;
    el('safeHoursBox').classList.remove('over');
    el('curveDot').setAttribute('visibility', 'hidden');
    el('curveMarkerLine').setAttribute('visibility', 'hidden');
    el('shareBtn').disabled = true;
    el('copyUrlBtn').disabled = true;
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
    el('curveMarkerLine').setAttribute('visibility', 'visible');
    el('curveDot').setAttribute('cx', curX.toFixed(1));
    el('curveDot').setAttribute('cy', curY.toFixed(1));
    el('curveDot').setAttribute('visibility', 'visible');
    el('curveRateTag').textContent = formatNum(res.svRatePct, 1, lang) + ' %';
  }

  function renderFromEvaluation(evaluated, syncInputs = true) {
    const lang = activeLang();
    const t = messages[lang];
    updateReviewBanner(lang);

    el('year2026').classList.toggle('active', state.year === 2026);
    el('year2025').classList.toggle('active', state.year === 2025);
    const cfg = YEAR_PARAMS[state.year];
    el('presetMini').textContent = cfg.minijobLimit + ' €';
    el('presetMini').classList.toggle('active', Math.abs(state.gross - cfg.minijobLimit) < 0.01);
    el('preset1000').classList.toggle('active', Math.abs(state.gross - 1000) < 0.01);
    el('preset1500').classList.toggle('active', Math.abs(state.gross - 1500) < 0.01);
    el('preset2000').classList.toggle('active', Math.abs(state.gross - 2000) < 0.01);

    if (syncInputs) {
      el('grossInput').value = drafts.gross;
      el('grossSlider').value = String(Math.min(2500, Math.max(0, state.gross)));
      el('wageInput').value = drafts.wage;
      el('hoursInput').value = drafts.hours;
      el('pvSelect').value = state.pvMode;
      el('kvZusatzInput').value = drafts.kvZusatz;
      el('sachsenToggle').checked = state.sachsen;
    }

    const rvBtn = el('rvToggle');
    rvBtn.setAttribute('aria-pressed', String(!state.rvExempt));
    rvBtn.textContent = state.rvExempt ? t.rvExempt : t.rvMandatory;

    if (!evaluated.ok) {
      const errMap = {
        gross: ['grossInput', 'errGrossInvalid'],
        wage: ['wageInput', 'errWageInvalid'],
        kvZusatz: ['kvZusatzInput', 'errKvZusatzInvalid']
      };
      const [fid, msgKey] = errMap[evaluated.errorField] || ['grossInput', 'errGrossInvalid'];
      applyRetractedState(fid, msgKey);
      return;
    }

    const kvNum = Number(drafts.kvZusatz);
    if (drafts.kvZusatz.trim() !== '' && Number.isFinite(kvNum) && kvNum > 8) {
      applyRetractedState('kvZusatzInput', 'errKvZusatzInvalid');
      return;
    }

    lastSnapshot = evaluated.snapshot;
    clearInvalidFlags();
    el('inputError').hidden = true;
    if (heroCard) heroCard.classList.remove('retracted');
    el('shareBtn').disabled = false;
    el('copyUrlBtn').disabled = false;

    const res = evaluated.result;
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
        .replace('{hm}', formatHMFromMins(res.safeHoursFloorMins));
      const diffEur = _round2Float(res.gross - res.cfg.minijobLimit);
      const diffHours = Math.abs(res.safeHoursFloor - res.currentHours);
      if (diffEur > 0) {
        safeBox.classList.add('over');
        el('safeHoursSub').textContent = t.safeHoursOver.replace('{zone}', t[zoneKey])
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

    el('lohnsteuerNote').hidden = !res.lohnsteuerWarning;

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

  function render(syncInputs = true) {
    const evaluated = evaluateJobPay({
      year: state.year,
      gross: drafts.gross,
      wage: drafts.wage,
      rvExempt: state.rvExempt,
      pvMode: state.pvMode,
      kvZusatz: drafts.kvZusatz,
      sachsen: state.sachsen
    });
    if (evaluated.ok) {
      state.gross = evaluated.result.gross;
      state.wage = evaluated.result.wage;
      state.kvZusatz = Number(drafts.kvZusatz);
      saveState();
    }
    renderFromEvaluation(evaluated, syncInputs);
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
    renderFromEvaluation(evaluateJobPay({
      year: state.year,
      gross: drafts.gross,
      wage: drafts.wage,
      rvExempt: state.rvExempt,
      pvMode: state.pvMode,
      kvZusatz: drafts.kvZusatz,
      sachsen: state.sachsen
    }), false);
  }

  function applyYear(nextYear) {
    const oldDefault = YEAR_PARAMS[state.year];
    const nextCfg = YEAR_PARAMS[nextYear];
    if (Math.abs(state.gross - oldDefault.minijobLimit) < 0.01) state.gross = nextCfg.minijobLimit;
    if (Math.abs(state.wage - oldDefault.minWage) < 0.01) state.wage = nextCfg.minWage;
    if (Math.abs(state.kvZusatz - oldDefault.kvZusatzDefault) < 0.01) state.kvZusatz = nextCfg.kvZusatzDefault;
    state.year = nextYear;
    syncDraftsFromState();
    saveState();
    render(true);
  }

  async function shareOrCopy(preferNativeShare) {
    if (!lastSnapshot || lastSnapshot.validity !== 'valid') return;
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
    if ((navigator.clipboard?.writeText || typeof document.execCommand === 'function')) {
      try {
        await copyWithSelection(summary + '\n' + url);
        showToast(t.copied);
        return;
      } catch {}
    }
    showToast(t.shareFailed);
  }

  function resetAll() {
    const prev = { ...state };
    state = { ...DEFAULTS };
    syncDraftsFromState();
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
      if (choice) localStorage.setItem(STORAGE_KEYS.lang, choice);
      else localStorage.removeItem(STORAGE_KEYS.lang);
    } catch {}
    if (location.protocol !== 'file:') {
      const url = new URL(location.href);
      url.searchParams.delete('lang');
      history.replaceState(null, '', url);
    }
    translate();
  });

  window.addEventListener('languagechange', () => { if (!choice) translate(); });
  window.addEventListener('hashchange', () => {
    if (!location.hash || location.hash.length <= 1) return;
    const hashRes = _CK.parseStrictScenarioHash(location.hash, ['y', 'g', 'w', 'rv', 'pv', 'kb', 'sx']);
    if (hashRes.status !== 'valid') return;
    const p = hashRes.params;
    if (p.y === undefined && p.g === undefined && p.w === undefined) return;
    state = sanitizeState({
      year: p.y ?? state.year,
      gross: p.g ?? state.gross,
      wage: p.w ?? state.wage,
      rvExempt: p.rv !== undefined ? p.rv !== '1' : state.rvExempt,
      pvMode: p.pv ?? state.pvMode,
      kvZusatz: p.kb ?? state.kvZusatz,
      sachsen: p.sx !== undefined ? p.sx === '1' : state.sachsen
    });
    syncDraftsFromState();
    saveState();
    render(true);
  });
  el('help').addEventListener('click', () => dialog.showModal());
  el('shareBtn').addEventListener('click', () => { shareOrCopy(true); });
  el('copyUrlBtn').addEventListener('click', () => { shareOrCopy(false); });

  el('year2026').addEventListener('click', () => applyYear(2026));
  el('year2025').addEventListener('click', () => applyYear(2025));

  el('presetMini').addEventListener('click', () => {
    state.gross = YEAR_PARAMS[state.year].minijobLimit;
    syncDraftsFromState();
    render(true);
  });
  for (const [id, val] of [['preset1000', 1000], ['preset1500', 1500], ['preset2000', 2000]]) {
    el(id).addEventListener('click', () => {
      state.gross = val;
      syncDraftsFromState();
      render(true);
    });
  }

  el('grossInput').addEventListener('input', e => {
    drafts.gross = e.target.value;
    const evaluated = evaluateJobPay({
      year: state.year,
      gross: drafts.gross,
      wage: drafts.wage,
      rvExempt: state.rvExempt,
      pvMode: state.pvMode,
      kvZusatz: drafts.kvZusatz,
      sachsen: state.sachsen
    });
    if (evaluated.ok) {
      state.gross = evaluated.result.gross;
      // Preserve super-slider values (2500.01..15000.00) without clamping gross!
      el('grossSlider').value = String(Math.min(2500, Math.max(0, state.gross)));
      if (evaluated.result.wage > 0) {
        drafts.hours = String(evaluated.result.currentHours);
        el('hoursInput').value = drafts.hours;
      }
      saveState();
    }
    renderFromEvaluation(evaluated, false);
  });

  el('grossSlider').addEventListener('input', e => {
    const val = Math.max(0, Math.min(2500, Number(e.target.value) || 0));
    state.gross = val;
    drafts.gross = String(val);
    el('grossInput').value = drafts.gross;
    const evaluated = evaluateJobPay({
      year: state.year,
      gross: drafts.gross,
      wage: drafts.wage,
      rvExempt: state.rvExempt,
      pvMode: state.pvMode,
      kvZusatz: drafts.kvZusatz,
      sachsen: state.sachsen
    });
    if (evaluated.ok) {
      if (evaluated.result.wage > 0) {
        drafts.hours = String(evaluated.result.currentHours);
        el('hoursInput').value = drafts.hours;
      }
      saveState();
    }
    renderFromEvaluation(evaluated, false);
  });

  el('wageInput').addEventListener('input', e => {
    drafts.wage = e.target.value;
    const evaluated = evaluateJobPay({
      year: state.year,
      gross: drafts.gross,
      wage: drafts.wage,
      rvExempt: state.rvExempt,
      pvMode: state.pvMode,
      kvZusatz: drafts.kvZusatz,
      sachsen: state.sachsen
    });
    if (evaluated.ok) {
      state.wage = evaluated.result.wage;
      if (evaluated.result.wage > 0) {
        drafts.hours = String(evaluated.result.currentHours);
        el('hoursInput').value = drafts.hours;
      }
      saveState();
    }
    renderFromEvaluation(evaluated, false);
  });

  el('hoursInput').addEventListener('input', e => {
    drafts.hours = e.target.value;
    const parsedH = _CK.parseStrictInputNumber(drafts.hours, {
      digits: 2, decimal: '.', group: ',', signed: false, min: 0n, max: 32000n
    });
    if (parsedH.status !== 'ok') {
      applyRetractedState('hoursInput', 'errHoursInvalid');
      return;
    }
    const parsedW = _CK.parseStrictInputNumber(drafts.wage, {
      digits: 2, decimal: '.', group: ',', signed: false, min: 0n, max: 30000n
    });
    if (parsedW.status !== 'ok') {
      applyRetractedState('wageInput', 'errWageInvalid');
      return;
    }
    const grossCents = _CK.divRoundBigInt(parsedH.value * parsedW.value, 100n, 'HALF_UP');
    if (grossCents > 1500000n) {
      applyRetractedState('hoursInput', 'errGrossInvalid');
      return;
    }
    drafts.gross = _CK.formatMinorToDecimalString(grossCents, 2, '.');
    el('grossInput').value = drafts.gross;
    el('grossSlider').value = String(Math.min(2500, Number(grossCents) / 100));
    render(false);
  });

  el('rvToggle').addEventListener('click', () => {
    state.rvExempt = !state.rvExempt;
    render(false);
  });

  el('pvSelect').addEventListener('change', e => {
    state.pvMode = PV_MODES.includes(e.target.value) ? e.target.value : 'standard';
    render(false);
  });

  el('kvZusatzInput').addEventListener('input', e => {
    drafts.kvZusatz = e.target.value;
    render(false);
  });

  el('sachsenToggle').addEventListener('change', e => {
    state.sachsen = Boolean(e.target.checked);
    render(false);
  });

  el('reset').addEventListener('click', resetAll);
  undoBtn.addEventListener('click', () => {
    if (!undoSnapshot) return;
    state = sanitizeState(undoSnapshot);
    syncDraftsFromState();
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
    try {
      localStorage.removeItem(STORAGE_KEYS.stateV2);
      localStorage.removeItem(STORAGE_KEYS.stateV1);
      localStorage.removeItem(STORAGE_KEYS.lang);
    } catch {}
    el('fatalError').hidden = true;
    state = { ...DEFAULTS };
    syncDraftsFromState();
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

if (typeof module !== 'undefined') {
  module.exports = {
    LAW_META,
    YEAR_PARAMS,
    STORAGE_KEYS,
    DEFAULTS,
    checkReviewDue,
    evaluateJobPay,
    calculateJobPay
  };
}

async function copyWithSelection(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
  } catch { /* Try the selected text below. */ }
  const field = document.createElement('textarea');
  const focus = document.activeElement;
  field.value = text;
  field.readOnly = true;
  field.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
  try {
    (document.querySelector('dialog:modal') || document.body).append(field);
    field.focus({ preventScroll: true });
    field.select();
    if (!document.execCommand('copy')) throw new Error('Copy unavailable');
  } finally {
    field.remove();
    focus?.focus({ preventScroll: true });
  }
}

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
