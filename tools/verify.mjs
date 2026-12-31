import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { fixedHTML } from './history.mjs';
import { offlineHTML } from './offline.mjs';
import { isAllowedPreviewFile } from './preview.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const { messages, detectLanguage } = createRequire(import.meta.url)('../locales.js');
const { LAW_META, checkReviewDue, evaluateJobPay, calculateJobPay } = createRequire(import.meta.url)('../app.js');
const CalcKit = createRequire(import.meta.url)('../calc-kit.js');
const CalcDesc = createRequire(import.meta.url)('../calc-descriptor.js');
const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('manual update instructions require a visible update control', () => {
  const page = read('index.html');
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);
  assert.doesNotMatch(read('offline.html'), /data-text="(?:updates|browserUpdates|downloadHelp)"/);
});

test('DE + EN regional UI locales and safe English fallback', () => {
  assert.deepEqual(Object.keys(messages).sort(), ['de', 'en']);
  for (const [lang, t] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]), lang);
    for (const field of Object.keys(messages.en)) assert.ok(t[field]?.trim(), lang + ' ' + field);
    for (const [, field] of read('index.html').matchAll(/data-text="([^"]+)"/g)) assert.ok(t[field], lang + ' ' + field);
  }
  assert.equal(detectLanguage(['de-AT', 'en-US']), 'de');
  assert.equal(detectLanguage(['pl-PL', 'de-DE']), 'en');
  assert.equal(detectLanguage(['zh-Hant-TW']), 'en');
  assert.equal(detectLanguage([], 'de-CH'), 'de');
  assert.equal(detectLanguage([], 'fr-CA'), 'en');
});

test('German Minijob & Midijob statutory calculations (2025 & 2026)', () => {
  // 2026 Minijob at 603 EUR threshold (RV exempt)
  const m26 = calculateJobPay({ year: 2026, gross: 603, wage: 13.90, rvExempt: true, pvMode: 'standard', kvZusatz: 2.9 });
  assert.equal(m26.zone, 'minijob');
  assert.equal(m26.totalAn, 0);
  assert.equal(m26.net, 603);
  assert.equal(m26.safeHoursFloor, 43.38);
  assert.ok(m26.safeHoursFloor * 13.90 <= 603);

  // 2026 Minijob with RV active (3.6%) and 175 EUR floor
  const m26Rv = calculateJobPay({ year: 2026, gross: 603, wage: 13.90, rvExempt: false });
  assert.equal(m26Rv.rvAn, 21.71);
  assert.equal(m26Rv.net, 581.29);
  const m26Floor = calculateJobPay({ year: 2026, gross: 100, wage: 13.90, rvExempt: false });
  assert.equal(m26Floor.rvAn, 17.55);

  // 2025 Minijob at 556 EUR threshold
  const m25 = calculateJobPay({ year: 2025, gross: 556, wage: 12.82, rvExempt: true, pvMode: 'standard', kvZusatz: 2.5 });
  assert.equal(m25.zone, 'minijob');
  assert.equal(m25.net, 556);
  assert.equal(m25.safeHoursFloor, 43.36);
  assert.ok(m25.safeHoursFloor * 12.82 <= 556);

  // 2026 Midijob smooth lower boundary (no sudden cliff at 604 EUR)
  const midiLow = calculateJobPay({ year: 2026, gross: 604, wage: 13.90, pvMode: 'standard', kvZusatz: 2.9 });
  assert.equal(midiLow.zone, 'midijob');
  assert.ok(midiLow.totalAn > 0 && midiLow.totalAn < 1);
  assert.ok(midiLow.net > 603);

  // 2026 Midijob mid-range (1200 EUR)
  const midi1200 = calculateJobPay({ year: 2026, gross: 1200, wage: 15, pvMode: 'childless', kvZusatz: 2.9 });
  assert.equal(midi1200.zone, 'midijob');
  assert.equal(midi1200.beAn, 854.69);
  assert.ok(midi1200.totalAn > 160 && midi1200.totalAn < 210);

  // 2026 Midijob upper boundary (2000 EUR) matches regular 2000 EUR
  const midi2000 = calculateJobPay({ year: 2026, gross: 2000, wage: 20, pvMode: 'standard', kvZusatz: 2.9 });
  assert.equal(midi2000.zone, 'midijob');
  assert.equal(midi2000.beAn, 2000);
  assert.equal(midi2000.beTotal, 2000);
  assert.equal(midi2000.totalAn, 423);

  // 2026 Regular BBG cap at 10000 EUR (corrected IEEE-754 half-cent rounding on PV: 5812.50 * 0.018 = 104.625 -> 104.63)
  const reg10k = calculateJobPay({ year: 2026, gross: 10000, wage: 60, pvMode: 'standard', kvZusatz: 2.9 });
  assert.equal(reg10k.zone, 'regular');
  assert.equal(reg10k.kvAn, 508.59);
  assert.equal(reg10k.rvAn, 785.85);
  assert.equal(reg10k.pvAn, 104.63);
  assert.equal(reg10k.totalAn, 1508.92);
});

test('calculator-kit single-repo engine, LAW_META, reviewDue, oracles, and retraction', () => {
  assert.equal(LAW_META.region, 'DE');
  assert.equal(LAW_META.taxYear, 2026);
  assert.equal(LAW_META.effectiveFrom, '2026-01-01');
  assert.equal(LAW_META.reviewDue, '2027-01-01');
  assert.ok(LAW_META.authority && LAW_META.officialUrl);
  assert.equal(checkReviewDue(new Date('2027-01-01T10:00:00Z')).due, false);
  assert.equal(checkReviewDue(new Date('2027-01-02T10:00:00Z')).due, true);

  // Invalid inputs must retract actions instead of keeping stale results
  for (const badGross of ['', '-5', '603.005', '1,2,3', '15000.01']) {
    const bad = evaluateJobPay({ year: 2026, gross: badGross, wage: '13.90', rvExempt: true, pvMode: 'standard', kvZusatz: '2.90', sachsen: false });
    assert.equal(bad.ok, false, `Expected retraction for gross="${badGross}"`);
    assert.equal(bad.actionsAllowed, false);
    assert.equal(bad.snapshot, null);
  }
  const recovered = evaluateJobPay({ year: 2026, gross: '603.00', wage: '13.90', rvExempt: true, pvMode: 'standard', kvZusatz: '2.90', sachsen: false });
  assert.equal(recovered.ok, true);
  assert.equal(recovered.result.net, 603);

  // Period isolation: never silently substitute an adjacent year
  const outside2024 = evaluateJobPay({ gross: '603.00', wage: '13.90', rvExempt: true, pvMode: 'standard', kvZusatz: '2.90', sachsen: false }, { evaluationDate: '2024-12-31' });
  const outside2027 = evaluateJobPay({ gross: '603.00', wage: '13.90', rvExempt: true, pvMode: 'standard', kvZusatz: '2.90', sachsen: false }, { evaluationDate: '2027-01-01' });
  assert.equal(outside2024.ok, false);
  assert.equal(outside2027.ok, false);

  // Verify every independent oracle case in tools/oracles/index.json against single-repo bundle
  const engine = CalcKit.createCalculatorEngine(CalcDesc);
  const oracles = JSON.parse(read('tools/oracles/index.json'));
  assert.ok(oracles.cases.length >= 12);
  for (const oc of oracles.cases) {
    const res = engine.evaluate(oc.input, { evaluationDate: oc.evaluationDate });
    assert.equal(res.actionsAllowed, true, oc.id);
    for (const [k, want] of Object.entries(oc.expected)) {
      const got = res.snapshot.outputs[k];
      assert.deepEqual(typeof got === 'bigint' ? got.toString() : got, want, `${oc.id}.${k}`);
    }
  }

  // Exact BigInt conservation invariant across Midijob + Regular sample
  for (const g of ['603.00', '603.01', '1200.00', '1500.00', '2000.00', '2001.00', '5812.50', '10000.00']) {
    const res = engine.evaluate({ gross: g, wage: '13.90', rvExempt: true, pvMode: 'childless', kvZusatz: '2.90', sachsen: true }, { evaluationDate: '2026-06-01' });
    const o = res.snapshot.outputs;
    assert.equal(o.netCents + o.totalAnCents, o.grossCents, `net+an==gross at ${g}`);
    assert.equal(o.kvAnCents + o.rvAnCents + o.avAnCents + o.pvAnCents, o.totalAnCents, `an sum at ${g}`);
    assert.equal(o.kvAgCents + o.rvAgCents + o.avAgCents + o.pvAgCents, o.totalAgCents, `ag sum at ${g}`);
  }
});

test('one portable file with same version and full license', () => {
  const html = read('offline.html');
  assert.equal(html, offlineHTML(), 'Rebuild with node tools/offline.mjs');
  assert.ok(html.includes(read('LICENSE').trimEnd()));
  assert.match(read('version.js').trim(), /^const RELEASE = 'v(?:\d{3}|[1-9]\d{3,})';$/);
  assert.ok(html.includes(read('version.js').trim()));
  const home = '<a id="moreApps" href="https://peterkuo.github.io/webApps/" target="_blank" rel="noopener noreferrer" data-text="moreApps">More apps by TaiOne</a>';
  assert.ok(html.includes(home));
  const stripped = html.replace(home, '').replace(/<a id="feedback" href="https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?[^"]*" target="_blank" rel="noopener noreferrer" data-text="feedback">[^<]*<\/a>/g, '');
  assert.doesNotMatch(stripped, /(?:href|src)\s*=|goatcounter|google-site-verification/i);
  assert.match(html, /id="feedback" href="https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?app=[^"&]+&amp;lang=en"/);
  assert.doesNotMatch(read('style.css'), /@import\b|url\(/i);
  assert.match(read('index.html'), /href="\.\/offline\.html" download=/);
});

test('keyboard shortcuts trigger the download link', () => {
  let keydown, calls = 0;
  runInNewContext(read('download.js'), {
    document: {
      addEventListener(type, fn) { if (type === 'keydown') keydown = fn; },
      getElementById(id) { assert.equal(id, 'offline'); return { click() { calls++; } }; }
    }
  });
  for (const [ctrlKey, metaKey] of [[false, true], [true, false], [false, false]]) {
    keydown({ ctrlKey, metaKey, key: 's', cancelable: true, preventDefault() {} });
  }
  assert.equal(calls, 2);
});

test('cache and home screen assets are local', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const f of files) assert.ok(f.startsWith('./') && existsSync(f), f);
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) assert.ok(files.has(url), url);
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.scope, './');
  assert.equal(manifest.start_url, './');
  for (const icon of manifest.icons) assert.ok(files.has(icon.src), icon.src);
});

test('Help distinguishes browser and installed updates from fixed offline files', () => {
  const page = read('index.html');
  const file = read('offline.html');
  assert.match(page, /id="update".*data-text="checkUpdate"/);
  assert.match(page, /id="update"[\s\S]*?data-text="browserUpdates"[\s\S]*?id="offline"[\s\S]*?data-text="downloadHelp"/);
  assert.match(file, /data-text="fixedVersion"/);
  assert.doesNotMatch(file, /data-text="updates"|serviceWorker|location\.reload|id="offline"|id="update"|\bfetch\(/);
  for (const t of Object.values(messages)) {
    for (const key of ['checking', 'latest', 'updated', 'updateFailed', 'checkUpdate']) assert.ok(t[key]?.trim());
    assert.ok(t.updates.includes(t.checkUpdate) && t.downloadHelp.includes('HTML'));
    assert.ok(t.updates && t.browserUpdates && t.updates !== t.browserUpdates && t.fixedVersion.includes('HTML'));
  }
  assert.match(page, /<dialog\b(?:(?!<\/dialog>)[\s\S])*id="update"/);
});

test('a download keeps the blank HTML for the displayed release', async () => {
  const file = read('offline.html');
  for (const match of [true, false]) {
    const link = { href: './offline.html' };
    const urls = [];
    runInNewContext(read('version.js') + '\n' + read('download.js'), {
      document: { getElementById: () => link, addEventListener() {} },
      installedMode: true, window: { caches: {} }, navigator: { serviceWorker: { ready: Promise.resolve({ scope: 'https://example.org/app/' }) } },
      caches: {
        match: async (url, options) => {
          assert.equal(options.cacheName, 'webapp:https://example.org/app/:manual');
          return new Response(match ? file : file.replace(read('version.js').trim(), "const RELEASE = 'other';"));
        }
      },
      URL: { createObjectURL(blob) { urls.push(blob); return 'blob:snapshot'; } }
    });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(link.href, match ? 'blob:snapshot' : './offline.html');
    if (match) assert.equal(await urls[0].text(), file);
  }
});

test('opening and worker replacement keep the installed release until a manual request', async () => {
  const events = {}, calls = [], replies = [];
  let online = 2, installed = 2;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const cache = {
    match: async () => version(installed),
    addAll: async requests => {
      calls.push('install');
      assert.ok(requests.length > 5);
      if (online === 4) throw Error('incomplete download');
      installed = online;
    }
  };
  const self = {
    registration: { scope: 'https://example.org/app/' },
    addEventListener(type, fn) { events[type] = fn; }, skipWaiting() {}, clients: { claim() {} }
  };
  runInNewContext(read('sw.js'), {
    self, Request: class {},
    caches: { open: async () => cache, keys: async () => ['webapp:https://example.org/other/:manual'] },
    fetch: async url => { calls.push(url); return version(online); }
  });
  let ready;
  const event = { waitUntil(p) { ready = p; }, ports: [{ postMessage: n => replies.push(n) }] };
  for (const stage of ['install', 'activate']) {
    events[stage](event);
    await ready;
  }
  assert.deepEqual(calls, []);
  for (online of [2, 3, 4]) {
    events.message({ ...event, data: 'check-and-update' });
    await ready;
  }
  assert.deepEqual(calls, ['./version.js', './version.js', 'install', './version.js', 'install']);
  assert.deepEqual(replies, [2, 3, null]);
  assert.equal(installed, 3);
});

test('only a click checks for updates and open dialog prevents auto reload', async () => {
  for (const busy of [false, true]) {
    let checks = 0, reloads = 0;
    const hint = { dataset: { text: 'browserUpdates' } };
    const elements = {
      update: {}, updateStatus: { dataset: {} }, language: { addEventListener() {} }
    };
    const document = {
      documentElement: { lang: 'en' }, visibilityState: 'visible',
      getElementById: id => elements[id],
      querySelector: q => q === '[data-text="browserUpdates"]' ? hint : q === 'dialog' ? { open: true } : null
    };
    const active = {
      postMessage(message, [port]) {
        assert.equal(message, 'check-and-update');
        checks++;
        port.postMessage(10);
      }
    };
    const navigator = { standalone: true, serviceWorker: { controller: active, register: async () => ({}), ready: Promise.resolve({ active }) } };
    runInNewContext(read('site.js'), {
      document: busy ? document : { ...document, querySelector: q => q === '[data-text="browserUpdates"]' ? hint : q === 'dialog' ? { open: true } : null },
      navigator, messages, RELEASE: 'v009',
      matchLanguage: () => null, URLSearchParams, MessageChannel, setTimeout, clearTimeout,
      location: { protocol: 'https:', search: '', reload: () => reloads++ }
    });
    assert.equal(hint.dataset.text, 'updates');
    assert.equal(hint.textContent, messages.en.updates);
    assert.equal(checks, 0);
    await elements.update.onclick();
    assert.equal(checks, 1);
    assert.equal(reloads, 0);
    assert.equal(elements.updateStatus.textContent, messages.en.updated);
  }
});

test('reserve extra space below the top inset', () => {
  assert.match(read('index.html'), /viewport-fit=cover/);
  const css = read('style.css');
  assert.match(css, /calc\(env\(safe-area-inset-top,\s*0px\) \+ var\(--top-gap\)\)/);
  assert.match(css, /--top-gap:\s*[1-9]\d*px/);
});

test('localized public directory names (all 18 languages)', () => {
  const names = JSON.parse(read('tools/directory-names.json'));
  const expected18 = 'en zh-TW zh-CN ja ko es pt fr de it ru tr ar hi bn id vi th'.split(' ').sort();
  assert.deepEqual(Object.keys(names).sort(), expected18);
  validateDirectoryNames(names, 'de-minijob-midijob');
});

test('browser launches advance independently from installed windows, including offline retries', async () => {
  const scope = 'https://example.org/app/';
  const events = {}, state = { manual: 1, browser: 1 };
  let online = 2, checks = 0, broken = false;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const mode = key => key.split(':').at(-1);
  const caches = {
    open: async key => ({
      match: async () => version(state[mode(key)]),
      addAll: async () => { if (broken) throw Error('offline'); state[mode(key)] = online; }
    }),
    match: async (file, { cacheName }) => new Response('<head></head><script src="./app.js"></script>' + state[mode(cacheName)])
  };
  const self = { registration: { scope }, addEventListener(k, fn) { events[k] = fn; } };
  runInNewContext(read('sw.js'), {
    self, caches, Request: class {}, Response, URL, setTimeout, clearTimeout,
    fetch: async () => { checks++; return version(online); }
  });
  async function open(search) {
    let result;
    events.fetch({ request: { url: scope + search, mode: 'navigate', method: 'GET' }, respondWith(p) { result = p; } });
    return (await result).text();
  }
  assert.match(await open('?lang=de'), /navigator.standalone/);
  assert.match(await open('?__launch=installed'), /__assets=installed.*1$/);
  assert.equal(checks, 0);
  assert.match(await open('?__launch=browser'), /__assets=browser.*2$/);
  assert.equal(checks, 1);
  online = 3; broken = true;
  assert.match(await open('?__launch=browser'), /__assets=browser.*2$/);
  assert.equal(checks, 2);
  broken = false;
  assert.match(await open('?__launch=installed'), /__assets=installed.*1$/);
  assert.equal(checks, 2);
  assert.match(await open('?__launch=browser'), /__assets=browser.*3$/);
  assert.deepEqual(state, { manual: 1, browser: 3 });
});

test('one public GoatCounter visit, isolated from private URLs and offline use', () => {
  const entry = 'https://peterkuo.github.io/de-minijob-midijob/';
  const code = read('site.js').split('// Count public page visits only.')[1].split('// End page count.')[0];
  function simulate(url, online = true, frame = false) {
    const hits = [], handlers = new Set();
    const document = {
      visibilityState: 'hidden', title: 'private',
      addEventListener: (_, fn) => handlers.add(fn),
      removeEventListener: (_, fn) => handlers.delete(fn)
    };
    const self = {};
    runInNewContext(code.slice(code.indexOf('\n')), {
      location: new URL(url), navigator: { onLine: online }, window: { self, top: frame ? {} : self },
      document, fetch: (u, options) => { hits.push([new URL(u), options]); return Promise.reject(Error('blocked')); }
    });
    assert.equal(hits.length, 0);
    document.visibilityState = 'visible';
    for (let i = 0; i < 2; i++) for (const fn of handlers) fn();
    return hits;
  }
  for (const suffix of ['?lang=de&room=private#private', 'index.html']) {
    const hits = simulate(entry + suffix);
    assert.equal(hits.length, 1);
    const [[u, options]] = hits;
    assert.equal(u.origin + u.pathname, 'https://taione.goatcounter.com/count');
    assert.deepEqual([...u.searchParams.keys()], ['p', 't', 'rnd']);
    assert.equal(u.searchParams.get('p'), '/de-minijob-midijob/');
    assert.equal(u.searchParams.get('t'), 'de-minijob-midijob');
    assert.equal(options.credentials, 'omit');
    assert.equal(options.referrerPolicy, 'origin');
  }
  for (const addr of ['file:///de-minijob-midijob/index.html', 'http://localhost/de-minijob-midijob/',
    'https://example.org/de-minijob-midijob/', entry + 'other.html', entry + 'offline.html', entry + 'nested/']) {
    assert.equal(simulate(addr).length, 0);
  }
  assert.equal(simulate(entry, false).length, 0);
  assert.equal(simulate(entry, true, true).length, 0);
});

test('history stays on demand, separate from offline files and automatic upgrades', () => {
  const page = read('index.html'), worker = read('sw.js');
  assert.match(page, /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="versions"[\s\S]*?<\/dialog>/);
  assert.match(page, /src="\.\/versions\.js"/);
  assert.ok(worker.includes("'./versions.js'"));
  assert.doesNotMatch(worker, /\.\/history\//);
  assert.doesNotMatch(read('offline.html'), /id="versions"|\.\/history\/|src="\.\/versions\.js"/);
  for (const t of Object.values(messages)) {
    for (const key of ['pastTitle', 'pastCurrent', 'pastHint', 'openPast', 'savePast', 'pastAll',
      'pastLoading', 'pastEmpty', 'pastUnavailable']) assert.ok(t[key]?.trim(), key);
  }
});

test('archive index is complete, newest first, with isolated, fixed, licensed copies', () => {
  const rows = JSON.parse(read('history/index.json'));
  const blocked = JSON.parse(read('tools/blocked-versions.json'));
  assert.ok(Array.isArray(rows) && Array.isArray(blocked));
  const files = ['index.json'];
  let previous = Infinity;
  for (const version of blocked) assert.match(version, /^v\d{3,}$/);
  for (const { version, date, commit } of rows) {
    assert.match(version, /^v\d{3,}$/);
    assert.ok(!blocked.includes(version), version + ' is blocked');
    assert.match(date, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(commit, /^[0-9a-f]{40}$/);
    const number = Number(version.slice(1));
    assert.ok(number > 0 && number < previous);
    previous = number;
    const file = version + '.html';
    files.push(file);
    const html = read('history/' + file);
    assert.ok(html.includes("const RELEASE = '" + version + "';"));
    assert.match(html, /Content-Security-Policy.*default-src 'none'/);
    assert.match(html, /MIT License/);
    assert.doesNotMatch(html, /serviceWorker|goatcounter|indexedDB|sessionStorage|\bfetch\s*\(/i);
    for (const call of html.matchAll(/localStorage\.\w+\((.*)/g)) {
      assert.ok(call[1].startsWith("'archive:de-minijob-midijob:" + version + ":' + "), file);
    }
  }
  assert.deepEqual(readdirSync('history').sort(), files.sort());
});

test('archive builder refuses networked, unlicensed or unsupported storage copies', () => {
  const html = read('offline.html'), license = read('LICENSE');
  const version = html.match(/const RELEASE = '(v\d+)';/)[1];
  assert.match(fixedHTML(html, version, license), /Content-Security-Policy/);
  assert.throws(() => fixedHTML(html.replace('webApps/"', 'webApps/other"'), version, license));
  assert.throws(() => fixedHTML(html + '<a id="moreApps" href="https://peterkuo.github.io/webApps/" target="_blank" rel="noopener noreferrer" data-text="moreApps">More apps by TaiOne</a>', version, license));
  assert.throws(() => fixedHTML(html + 'fetch(url)', version, license));
  assert.throws(() => fixedHTML(html, version, ''));
  assert.throws(() => fixedHTML(html + 'localStorage.clear()', version, license));
});

test('preview server allows every local asset referenced by index.html and sw.js', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) files.add(url);
  for (const f of files) {
    if (f === './') continue;
    const rel = f.replace(/^\.\//, '');
    assert.ok(isAllowedPreviewFile(rel), 'preview.mjs must allow ' + rel);
  }
});

test('qr.js helper must be called directly instead of QrEncode.encodeQR', () => {
  if (!existsSync('qr.js')) return;
  const targets = ['index.html', ...readdirSync('.').filter(f => f.endsWith('.js') && f !== 'qr.js')];
  for (const file of targets) {
    assert.doesNotMatch(read(file), /\bQrEncode\.encodeQR\b/, file + ' must call QrEncode(url, ...) directly');
  }
});

test('interactive controls with ids in index.html are wired in scripts', () => {
  const html = read('index.html');
  const scripts = readdirSync('.').filter(f => f.endsWith('.js') && f !== 'sw.js').map(read).join('\n');
  const dialogFormCloseIds = new Set(
    [...html.matchAll(/<form[^>]*method="dialog"[^>]*>[\s\S]*?<\/form>/gi)]
      .flatMap(m => [...m[0].matchAll(/<button\b[^>]*\bid="([^"]+)"/gi)].map(b => b[1]))
  );
  for (const [, tag, id] of html.matchAll(/<(button|select|input)\b[^>]*\bid="([^"]+)"/gi)) {
    if (dialogFormCloseIds.has(id)) continue;
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const wired = new RegExp(`(['"\`#])${escaped}\\b`).test(scripts);
    assert.ok(wired, `Orphan <${tag} id="${id}"> in index.html is never referenced by any script`);
  }
});
