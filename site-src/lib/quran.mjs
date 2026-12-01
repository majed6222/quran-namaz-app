// Quran text for the static pages.  Arabic always comes from an API (never typed here), is validated,
// checksummed and cross-checked against a second source.  Any structural problem aborts the build.
import { fnv, nz, skel } from './text.mjs';

const QAPI = process.env.QURAN_API || 'https://api.quran.com/api/v4';
const ALT = process.env.ALT_API || 'https://api.alquran.cloud/v1';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function jget(url, tries = 5) {
  let last;
  for (let i = 0; i < tries; i++) {
    if (i) await sleep(Math.min(15000, 700 * 2 ** (i - 1)) + Math.random() * 300);
    try {
      const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 25000);
      const r = await fetch(url, { signal: ctl.signal, headers: { accept: 'application/json', 'user-agent': 'quran-namaz-site-build' } });
      clearTimeout(tm);
      if (r.ok) return await r.json();
      last = new Error('HTTP ' + r.status + ' ' + url);
      if (r.status < 500 && r.status !== 429) throw last;
    } catch (e) { last = e; if (/HTTP 4\d\d/.test(String(e.message)) && !/HTTP 429/.test(e.message)) throw e; }
  }
  throw last;
}

export function arIssues(ar) {
  const out = [];
  ar.forEach((t, i) => {
    const a = i + 1;
    if (/\uFFFD/.test(t)) out.push([a, 'replacement character']);
    if (/[\u0000-\u0008\u000B-\u001F\u007F-\u009F]/.test(t)) out.push([a, 'control character']);
    if (/^[\u064B-\u065F\u0670\u06D6-\u06ED]/.test(t.trim())) out.push([a, 'starts with a lone diacritic (possible dropped letter)']);
    if (!/[\u0621-\u064A]/.test(t)) out.push([a, 'no Arabic letter']);
    if (/[A-Za-z<>]/.test(t)) out.push([a, 'latin letters / markup in Arabic text']);
    t.split(/\s+/).forEach((w) => { if (w && !/[\u0621-\u064A\u0671-\u06D3]/.test(w) && !/^[\u0610-\u061A\u06D6-\u06ED\u06DE\u06E9]+$/.test(w)) out.push([a, 'letterless fragment: ' + w]); });
  });
  return out;
}

async function altBismillah() { const j = await jget(`${ALT}/surah/1/quran-uthmani`); return j.data.ayahs[0].text; }

export async function loadChapter(n, SR, { embedTranslation = false } = {}) {
  const need = SR[n - 1].a;
  const res = { n, src: 'Quran.com API v4 — text_uthmani', ar: null, csum: null, issues: [], second: { src: 'alquran.cloud — quran-uthmani', diffs: [], ok: null, error: null }, tr: null, trMeta: null, errors: [] };
  const j = await jget(`${QAPI}/quran/verses/uthmani?chapter_number=${n}`);
  const ar = (j.verses || []).map((v) => v.text_uthmani);
  if (ar.length !== need) throw new Error(`surah ${n}: got ${ar.length} ayahs, expected ${need}`);
  res.ar = ar; res.csum = fnv(ar.join('\n')); res.issues = arIssues(ar);
  if (res.issues.length) throw new Error(`surah ${n}: Arabic self-check failed: ` + JSON.stringify(res.issues.slice(0, 5)));
  try {
    const a = await jget(`${ALT}/surah/${n}/quran-uthmani`);
    let alt = (a.data.ayahs || []).map((x) => x.text);
    if (n !== 1 && n !== 9 && alt.length) { const b = await altBismillah(); if (alt[0].startsWith(b)) alt[0] = alt[0].slice(b.length).replace(/^[\s\u200b-\u200f]+/, ''); }
    if (alt.length !== need) throw new Error('second source ayah count ' + alt.length);
    alt.forEach((t, i) => { if (skel(t) !== skel(ar[i])) res.second.diffs.push(i + 1); });
    res.second.ok = res.second.diffs.length === 0;
  } catch (e) { res.second.error = String(e.message || e); }
  if (embedTranslation) {
    try {
      const list = await jget(`${QAPI}/resources/translations`);
      const bn = (list.translations || []).filter((t) => /bengali|bangla/i.test(t.language_name || ''));
      const pick = bn.find((t) => /muhiuddin/i.test((t.author_name || '') + (t.name || ''))) || bn[0];
      if (!pick) throw new Error('no Bengali translation resource');
      const tj = await jget(`${QAPI}/quran/translations/${pick.id}?chapter_number=${n}`);
      const tr = (tj.translations || []).map((x) => String(x.text).replace(/<sup[^>]*>.*?<\/sup>/g, '').replace(/<[^>]+>/g, '').trim());
      if (tr.length !== need) throw new Error(`translation ayah count ${tr.length} != ${need}`);
      res.tr = tr; res.trMeta = { name: pick.name, author: pick.author_name, id: pick.id };
    } catch (e) { res.errors.push('translation: ' + e.message); }
  }
  return res;
}

export async function loadAll(SR, opts, concurrency = 4, log = () => {}) {
  const out = new Array(114); let next = 0;
  async function worker() {
    for (;;) { const i = next++; if (i >= 114) return; out[i] = await loadChapter(i + 1, SR, opts); log(i + 1); await sleep(120); }
  }
  await Promise.all(Array.from({ length: concurrency }, worker));
  return out;
}

// verification of embedded (hand-typed) Arabic against the cited verses
export function matchItem(ar, verse) {
  const a = nz(ar), v = nz(verse); if (!a) return { st: 'manual', pct: 0 };
  if (v.includes(a)) return { st: 'exact', pct: 100 };
  const vw = new Set(v.split(' ')), aw = a.split(' '), hit = aw.filter((w) => vw.has(w)).length, pct = Math.round(hit / aw.length * 100);
  return { st: pct >= 70 ? 'partial' : 'none', pct };
}
