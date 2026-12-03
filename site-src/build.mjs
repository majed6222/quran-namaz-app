#!/usr/bin/env node
// Static site generator: SEO pages + the unchanged app at /app/.  No dependencies (Node >= 20).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { extractAppData } from './lib/extract.mjs';
import { loadAll, matchItem } from './lib/quran.mjs';
import { CSS, LEGACY_JS, makeCtx, refBox, lessonBody, badge } from './lib/render.mjs';
import { esc, B, wrapAr, NEEDS, citesOf, nz, fnv } from './lib/text.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const env = process.env;
const cfg = {
  base: (env.SITE_BASE ?? '/quran-namaz-app').replace(/\/$/, ''),
  origin: (env.SITE_ORIGIN || 'https://majed6222.github.io').replace(/\/$/, ''),
  repo: env.GITHUB_REPO || 'majed6222/quran-namaz-app',
  appHtml: path.resolve(here, env.APP_HTML || '../index.html'),
  appSw: path.resolve(here, env.APP_SW || '../sw.js'),
  out: path.resolve(here, env.OUT_DIR || '../dist'),
  embedArabic: (env.EMBED_ARABIC ?? '1') === '1',
  embedTranslation: (env.EMBED_TRANSLATION ?? '0') === '1',
  strictSecond: (env.STRICT_SECOND ?? '0') === '1',
  buildDate: new Date().toISOString().slice(0, 10)
};
const D = extractAppData(cfg.appHtml);
const { SR, DISP, LESSONS, REC, DUA_CATS, DUAS, SN, MZ, MZ_TABLE, typeBn } = D;
const ctx = makeCtx(cfg);
const { u, abs, issue, shell, crumbs } = ctx;
// Name-based surah URLs (/quran/al-ikhlas/); the old numeric URLs stay as redirects so no link breaks.
const SLUG = SR.map((s) => s.tl.toLowerCase().replace(/['\u2019`]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''));
if (new Set(SLUG).size !== 114 || SLUG.some((x) => !x)) throw new Error('surah slugs are not unique/non-empty');
const sp = (n) => `/quran/${SLUG[n - 1]}/`;
const redirectPage = (to, title) => `<!doctype html><html lang="bn"><head><meta charset="utf-8"><title>${esc(title)}</title><meta name="robots" content="noindex"><link rel="canonical" href="${esc(abs(to))}"><meta http-equiv="refresh" content="0; url=${esc(u(to))}"></head><body><p><a href="${esc(u(to))}">${esc(title)}</a></p></body></html>`;

const files = new Map();                     // path -> content
const urls = [];                             // pages for the sitemap
const write = (p, c) => files.set(p, c);
const addPage = (p, html, inSitemap = true) => { write(p.endsWith('/') ? p + 'index.html' : p, html); if (inSitemap) urls.push(p); };
const feedback = (title) => `<a href="${esc(issue('ভুল পেলে জানান: ' + title, 'পাতা: ' + title + '\n\nকী ভুল পেয়েছেন?\n'))}" rel="noopener">⚑ ভুল পেলে জানান</a> <span class="muted">(GitHub-এ খুলবে; অ্যাপে রিপোর্ট শুধু আপনার ডিভাইসে সেভ হয়)</span>`;

// ---------- Quran chapters (build-time, verified) ----------
let CH = null;
const log = (n) => { if (n % 20 === 0) console.log('  chapters loaded:', n); };
if (cfg.embedArabic) {
  console.log('Loading 114 chapters from the API (verification on)…');
  CH = await loadAll(SR, { embedTranslation: cfg.embedTranslation }, 4, log);
  const diffTotal = CH.reduce((a, c) => a + c.second.diffs.length, 0);
  if (cfg.strictSecond && diffTotal) throw new Error('STRICT_SECOND: second-source differences: ' + diffTotal);
}
const bsm = CH ? CH[0].ar[0] : null;

// ---------- pages ----------
function landing() {
  const tiles = [['/quran/', '📖 সম্পূর্ণ আল-কুরআন', '১১৪টি সূরা — আরবি, সোর্স ও যাচাইসহ'], ['/namaz/', '🕌 নামাজ শিক্ষা', '৩৯টি পাঠ — সূত্র ও মতভেদসহ'], ['/namaz/recitations/', '🤲 নামাজের পাঠ', 'আরবি, উচ্চারণ ও অর্থ'], ['/dua/', '📿 দোয়া ও যিকির', 'সূত্র ও যাচাই-লেবেলসহ'], ['/madhhab/', '⚖️ মতভেদ সারণি', 'চার মাজহাব পাশাপাশি'], ['/verify/', '🔍 আরবি যাচাই', 'বিল্ডের যাচাই-রিপোর্ট'], ['/app/', '📱 পূর্ণ অ্যাপ', 'অডিও, হিফজ, কুইজ, নামাজের সময়, অফলাইন']];
  addPage('/', shell({
    title: 'পবিত্র আল-কুরআন ও নামাজ শিক্ষা', desc: 'বাংলায় কুরআন পাঠ, নামাজ শিক্ষা, দোয়া ও মতভেদ সারণি — সূত্র ও যাচাই-লেবেলসহ। পূর্ণ অ্যাপে অডিও, হিফজ, কুইজ ও নামাজের সময়।', path: '/', active: '/',
    ld: { '@context': 'https://schema.org', '@type': 'WebSite', name: 'পবিত্র আল-কুরআন ও নামাজ শিক্ষা', url: abs('/'), inLanguage: 'bn' },
    body: `<section class="hero"><h1>পবিত্র আল-কুরআন ও নামাজ শিক্ষা</h1><p>শুদ্ধ তিলাওয়াত, বাংলা উচ্চারণ, অর্থ ও নামাজ শেখার সহায়ক নির্দেশিকা।</p><p>প্রতিটি পাতায় উৎস দেখানো হয়; হাদিসের নম্বর বা মান জানা না থাকলে “${NEEDS}” লেখা থাকে।</p><a class="btn" href="${u('/app/')}">📱 পূর্ণ অ্যাপ চালু করুন</a></section>
<div class="notice">⚠️ এটি শেখার সহায়ক। আরবি পাঠ কেবল যাচাইকৃত ডেটাসেট থেকে আসে; বাংলা উচ্চারণ ও ব্যাখ্যা <b>আলেম দ্বারা রিভিউ হয়নি</b>—যোগ্য ক্বারি/আলেমের কাছ থেকে শিখুন।</div>
<div class="grid">${tiles.map(([p, t, s]) => `<a class="tile" href="${u(p)}"><b>${t}</b><small>${s}</small></a>`).join('')}</div>
<div class="card mt16"><b>আগে অ্যাপ ব্যবহার করেছেন?</b> আপনার বুকমার্ক, নোট ও অগ্রগতি একই ব্রাউজারে অক্ষত আছে—<a href="${u('/app/')}">অ্যাপে</a> গেলেই পাবেন। ডেটা কোথাও পাঠানো হয় না।</div>`
  }));
}
function quranIndex() {
  addPage('/quran/', shell({
    title: '১১৪টি সূরা | আল-কুরআন', desc: 'কুরআনের ১১৪টি সূরার তালিকা: আরবি নাম, বাংলা নাম, আয়াত সংখ্যা ও অবতরণস্থল।', path: '/quran/', active: '/quran/',
    ld: { '@context': 'https://schema.org', ...crumbs([['হোম', '/'], ['কুরআন', '/quran/']]) },
    body: `<h1>১১৪টি সূরা</h1><div class="sgrid">${SR.map((s) => `<a class="srow" href="${u(sp(s.n))}"><span class="num">${B(s.n)}</span><span class="nm"><b>${esc(s.bn)}</b><small>${esc(s.tl)} · ${typeBn(s)} · ${B(s.a)} আয়াত</small></span><span class="arn" lang="ar">${esc(s.ar)}</span></a>`).join('')}</div>`
  }));
}
function surahPage(s) {
  const c = CH ? CH[s.n - 1] : null;
  const prev = s.n > 1 ? SR[s.n - 2] : null, next = s.n < 114 ? SR[s.n] : null;
  let src = '', text = '';
  if (c) {
    const sec = c.second.error ? `<span class="badge no">দ্বিতীয় সোর্স যাচাই করা যায়নি</span>` : c.second.ok ? `<span class="badge ok">✔ দ্বিতীয় সোর্স (alquran.cloud) এর সাথে হরফ-মিল</span>` : `<span class="badge no">◐ ${B(c.second.diffs.length)}টি আয়াতে দ্বিতীয় সোর্সের সাথে লিপি-পার্থক্য (আয়াত ${c.second.diffs.slice(0, 8).map(B).join(', ')}${c.second.diffs.length > 8 ? '…' : ''}) — যাচাই প্রয়োজন</span>`;
    src = `<div class="notice"><b>আরবি সোর্স:</b> ${esc(c.src)} · সংগ্রহ: ${esc(cfg.buildDate)} · চেকসাম <code>${esc(c.csum)}</code><br><span class="badge ok">✔ আয়াত সংখ্যা মিলেছে (${B(c.ar.length)}/${B(s.a)})</span> <span class="badge ok">✔ ক্যারেক্টার সেলফ-চেক (অবৈধ/ভাঙা ক্যারেক্টার নেই)</span> ${c.soft.length ? `<span class="badge no">ℹ ${B(c.soft.length)}টি অস্বাভাবিক গঠন-সংকেত (আয়াত ${c.soft.slice(0, 6).map((x) => B(x[0])).join(', ')}) — সাধারণত বৈধ কুরআনি চিহ্ন; যাচাই প্রয়োজন</span> ` : ''}${sec}<br>${c.tr ? `<b>অনুবাদ:</b> ${esc(c.trMeta.name)} — ${esc(c.trMeta.author || '')} (Quran.com)` : 'অনুবাদ, তাফসির ও শব্দার্থ <a href="' + u('/app/#/surah/' + s.n) + '">অ্যাপে</a> দেখুন।'} · ${feedback('সূরা ' + s.bn)}<br><span class="muted">বাংলা উচ্চারণ এই পাতায় নেই; যাচাইকৃত ও লাইসেন্সপ্রাপ্ত উৎস ছাড়া দেখানো হয় না।</span></div>`;
    text = (bsm && s.n !== 1 && s.n !== 9 ? `<div class="card ar c" lang="ar">${esc(bsm)}</div>` : '') + c.ar.map((t, i) => `<article class="ayah" id="a${i + 1}"><a class="n" href="#a${i + 1}">${B(s.n)}:${B(i + 1)}</a><div class="ar" lang="ar" dir="rtl">${esc(t)}</div>${c.tr ? `<p class="mean" lang="bn">${esc(c.tr[i])}</p>` : ''}<div class="links"><a href="${u('/app/#/surah/' + s.n + '/' + (i + 1))}">▶ শুনুন · তাফসির · শব্দার্থ</a></div></article>`).join('');
  } else text = `<div class="notice">এই সূরার পাঠ অ্যাপে পড়ুন ও শুনুন।</div>`;
  const desc = `সূরা ${s.bn} (${s.tl}) — ${B(s.a)} আয়াত, ${typeBn(s)}। আরবি পাঠ সোর্স ও চেকসামসহ।`;
  write(`/quran/${s.n}/index.html`, redirectPage(sp(s.n), `সূরা ${s.bn}`));
  addPage(sp(s.n), shell({
    title: `সূরা ${s.bn} (${s.tl}) | আল-কুরআন`, desc, path: sp(s.n), active: '/quran/',
    ld: { '@context': 'https://schema.org', '@graph': [crumbs([['হোম', '/'], ['কুরআন', '/quran/'], ['সূরা ' + s.bn, sp(s.n)]]), { '@type': 'Chapter', name: s.tl, alternateName: [s.bn, s.ar], position: s.n, isPartOf: { '@type': 'Book', name: 'আল-কুরআন' }, inLanguage: 'ar' }] },
    body: `<p class="muted"><a href="${u('/quran/')}">← ১১৪টি সূরা</a></p><section class="hero"><p>সূরা নম্বর ${B(s.n)} · ${typeBn(s)}${DISP.includes(s.n) ? ' (মতভেদ আছে)' : ''} · ${B(s.a)} আয়াত</p><h1>সূরা ${esc(s.bn)}</h1><div class="ar c" lang="ar">${esc(s.ar)}</div><p>${esc(s.tl)}</p><a class="btn" href="${u('/app/#/surah/' + s.n)}">▶ অ্যাপে শুনুন ও পড়ুন</a></section>${src}${text}<div class="pager">${prev ? `<a href="${u(sp(prev.n))}">← সূরা ${esc(prev.bn)}</a>` : '<span></span>'}${next ? `<a href="${u(sp(next.n))}">সূরা ${esc(next.bn)} →</a>` : '<span></span>'}</div>`
  }));
}
function namazPages() {
  addPage('/namaz/', shell({
    title: 'নামাজ শিক্ষা — ৩৯টি পাঠ', desc: 'অজু থেকে সালাম পর্যন্ত ৩৯টি পাঠ — সূত্র, মতভেদ ও যাচাই-লেবেলসহ।', path: '/namaz/', active: '/namaz/',
    body: `<h1>নামাজ শিক্ষা — ৩৯টি পাঠ</h1><div class="notice">${esc(MZ)} <a href="${u('/madhhab/')}">মতভেদ সারণি</a></div><div class="sgrid">${LESSONS.map((l, i) => `<a class="srow" href="${u('/namaz/lesson/' + (i + 1) + '/')}"><span class="num">${B(i + 1)}</span><span class="nm"><b>${esc(l.t)}</b></span></a>`).join('')}</div><p><a class="btn" href="${u('/namaz/recitations/')}">🤲 নামাজের দোয়া ও সূরা</a> <a class="btn" href="${u('/app/#/checklist')}">✅ অনুশীলন চেকলিস্ট (অ্যাপে)</a></p>`
  }));
  LESSONS.forEach((l, k) => {
    const i = k + 1, rows = MZ_TABLE.filter((r) => r[1] === i);
    const tbl = rows.length ? `<div class="card scroll"><b>⚖️ এই পাঠে মাজহাবভেদে পার্থক্য (নিরপেক্ষ সারণি)</b><table><thead><tr>${['বিষয়', 'হানাফি', 'শাফেয়ি', 'মালেকি', 'হাম্বলি'].map((x) => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr><th scope="row">${esc(r[0])}</th>${r.slice(2).map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table><p class="muted">“পাঠে উল্লেখ নেই” মানে এই অ্যাপে সেই মাজহাবের মত লেখা নেই। কোনো মতই একমাত্র মত নয়। স্কলার-রিভিউ বাকি।</p></div>` : '';
    const diff = /মতভেদ|মাজহাব|হানাফি|শাফেয়ি|হাম্বলি|মালেকি/.test(l.b.join(' '));
    addPage(`/namaz/lesson/${i}/`, shell({
      title: `${l.t} — নামাজ শিক্ষা পাঠ ${i}`, desc: `নামাজ শিক্ষা পাঠ ${B(i)}: ${l.t}। সূত্র ও মতভেদসহ।`, path: `/namaz/lesson/${i}/`, active: '/namaz/',
      ld: { '@context': 'https://schema.org', ...crumbs([['হোম', '/'], ['নামাজ শিক্ষা', '/namaz/'], [l.t, `/namaz/lesson/${i}/`]]) },
      body: `<p class="muted"><a href="${u('/namaz/')}">← সব পাঠ</a> · পাঠ ${B(i)}/${B(LESSONS.length)}</p><article class="card"><h1>${B(i)}. ${esc(l.t)}</h1>${diff ? '<span class="chip">⚖️ মাজহাবভেদে পার্থক্য আছে</span>' : ''}${lessonBody(l)}${refBox(l.r)}<p>${feedback('পাঠ ' + i + ': ' + l.t)} · <a href="${u('/app/#/lesson/' + i)}">অ্যাপে খুলুন (প্রগ্রেস ও রিপোর্টসহ)</a></p></article>${tbl}<div class="notice">মাজহাবভেদে পার্থক্য থাকলে পাঠে চিহ্নিত; কোনো একটি মতকে সর্বসম্মত হিসেবে উপস্থাপন করা হয়নি। আপনার এলাকার আলেমের নির্দেশনা অনুসরণ করুন।</div><div class="pager">${i > 1 ? `<a href="${u('/namaz/lesson/' + (i - 1) + '/')}">← আগের পাঠ</a>` : '<span></span>'}${i < LESSONS.length ? `<a href="${u('/namaz/lesson/' + (i + 1) + '/')}">পরের পাঠ →</a>` : '<span></span>'}</div>`
    }));
  });
}
// verification of hand-embedded Arabic against the cited verses (reported, never "fixed")
const verifyResults = {};
function verifyEmbedded(id, ar, cite) {
  if (!CH) return { st: 'manual' };
  const cs = citesOf(cite, SR); if (!cs.length) return { st: 'manual' };
  let best = { st: 'none', pct: 0 };
  for (const [n, a, b] of cs) { const m = matchItem(ar, CH[n - 1].ar.slice(a - 1, b).join(' ')); if (m.pct > best.pct || m.st === 'exact') best = { ...m, cite: `${n}:${a}${b > a ? '–' + b : ''}` }; if (m.st === 'exact') break; }
  return best;
}
function recitations() {
  const items = REC.map((r) => {
    let ar, bd;
    if (r.q) { const [n, f, t] = r.q; if (CH) { ar = esc(CH[n - 1].ar.slice(f - 1, t).join(' ')); bd = badge('api'); } else { ar = `<span class="muted">আরবি টেক্সট অ্যাপে দেখুন</span>`; bd = ''; } verifyResults['rec:' + r.id] = { st: 'api' }; }
    else { const v = verifyEmbedded(r.ar, r.ar, r.ref); verifyResults['rec:' + r.id] = v; ar = esc(r.ar); bd = badge(v.st, v.pct); }
    return `<article class="card" id="${esc(r.id)}"><h2>${esc(r.t)}</h2><div class="ar" lang="ar" dir="rtl">${ar}</div><p>${bd}</p><p><b>বাংলা উচ্চারণ</b> <span class="muted">(শেখার সহায়ক মাত্র; অপর্যালোচিত — ক্বারির কাছে শিখুন)</span><br>${esc(r.tr)}</p>${r.q ? '' : `<p lang="bn"><b>অর্থ:</b> ${esc(r.mean)}</p>`}<p class="muted"><b>কখন:</b> ${esc(r.when)}<br><b>হুকুম/অবস্থান:</b> ${esc(r.kind)}</p>${refBox(r.ref)}<p>${feedback(r.t)}</p></article>`;
  });
  addPage('/namaz/recitations/', shell({ title: 'নামাজের দোয়া ও সূরা — আরবি, উচ্চারণ, অর্থ', desc: 'নামাজে পড়ার দোয়া ও সূরা: আরবি, বাংলা উচ্চারণ (শেখার সহায়ক), অর্থ ও সূত্র।', path: '/namaz/recitations/', active: '/namaz/', body: `<h1>নামাজের দোয়া ও সূরা</h1><div class="notice">কুরআন-ভিত্তিক পাঠের আরবি API থেকে নেওয়া। অন্যগুলোর আরবি এই প্রকল্পে হাতে এম্বেড করা—<b>স্বয়ংক্রিয়ভাবে যাচাই হয়নি</b>, স্কলার রিভিউ প্রয়োজন।</div>${items.join('')}` }));
}
function duaPage() {
  const groups = DUA_CATS.map((cat, c) => {
    const list = DUAS.map((d, i) => [d, i]).filter(([d]) => d.c === c);
    if (!list.length) return '';
    return `<h2 id="cat-${c}">${esc(cat)}</h2>` + list.map(([d, i]) => {
      const isQ = /সূরা/.test(d.src) && citesOf(d.src, SR).length; const v = isQ ? verifyEmbedded(d.ar, d.ar, d.src) : { st: 'manual' }; verifyResults['dua:' + i] = v;
      return `<article class="card" id="dua-${i}"><h3>${esc(d.t)}</h3><div class="ar" lang="ar" dir="rtl">${esc(d.ar)}</div><p>${badge(v.st, v.pct)}</p><p><b>বাংলা উচ্চারণ</b> <span class="muted">(শেখার সহায়ক; অপর্যালোচিত)</span><br>${esc(d.tr)}</p><p lang="bn"><b>অর্থ:</b> ${esc(d.mean)}</p>${refBox(d.src)}<p>${feedback(d.t)}</p></article>`;
    }).join('');
  }).join('');
  addPage('/dua/', shell({ title: 'দোয়া ও যিকির — সূত্র ও যাচাইসহ', desc: 'দৈনন্দিন দোয়া ও যিকির: আরবি, বাংলা উচ্চারণ (শেখার সহায়ক), অর্থ, সূত্র ও যাচাই-লেবেল।', path: '/dua/', active: '/dua/', body: `<h1>দোয়া ও যিকির</h1><div class="notice">প্রতিটি দোয়ার সূত্র সংকলন-স্তরে দেওয়া; হাদিস নম্বর ও মান যেখানে জানা নেই সেখানে “${NEEDS}” লেখা আছে। কোনো নির্দিষ্ট ফল বা অনির্ধারিত সংখ্যার দাবি করা হয়নি। কুরআনি দোয়ার আরবি বিল্ডের সময় আয়াতের সাথে মিলিয়ে ✔/✖ দেখানো হয়।</div>${groups}` }));
}
function madhhabPage() {
  addPage('/madhhab/', shell({
    title: 'মতভেদ সারণি — চার মাজহাব পাশাপাশি', desc: 'নামাজ ও অজুর মতভেদ: হানাফি, শাফেয়ি, মালেকি ও হাম্বলি মাজহাব পাশাপাশি (পাঠ-সূত্রসহ)।', path: '/madhhab/', active: '/madhhab/',
    body: `<h1>মতভেদ সারণি</h1><div class="notice"><b>গুরুত্বপূর্ণ:</b> এই সারণি শুধু এই প্রকল্পের নিজস্ব পাঠে (পাঠ নম্বরসহ) যা বলা আছে তা পাশাপাশি সাজিয়েছে—নতুন কোনো ফতোয়া যোগ করা হয়নি। কোনো মতই “একমাত্র মত” হিসেবে উপস্থাপিত নয়। “পাঠে উল্লেখ নেই” মানে এখানে সেই মাজহাবের মত লেখা নেই—এর অর্থ মতটি নেই, তা নয়। <b>এই সারণি এখনো কোনো আলেম দ্বারা যাচাই হয়নি।</b> বিশেষ করে পাঠ ১১-এর শাফেয়ি/হাম্বলি হাত-বাঁধার বিবরণ অস্পষ্ট—যাচাই প্রয়োজন।</div><div class="card scroll"><table class="wide"><thead><tr>${['বিষয়', 'হানাফি', 'শাফেয়ি', 'মালেকি', 'হাম্বলি'].map((x) => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${MZ_TABLE.map((r) => `<tr><th scope="row">${esc(r[0])}<br><a href="${u('/namaz/lesson/' + r[1] + '/')}">পাঠ ${B(r[1])}</a></th>${r.slice(2).map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p>${feedback('মতভেদ সারণি')}</p>`
  }));
}
function verifyPage() {
  const rows = [];
  LESSONS.forEach((l, i) => ((l.b.join('\n').match(/[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]+(?:[\s]+[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]+)*/g)) || []).forEach((r, j) => { const v = verifyEmbedded(r, r, l.r); verifyResults[`lesson:${i + 1}#${j + 1}`] = v; }));
  const all = Object.entries(verifyResults);
  const cnt = (st) => all.filter(([, v]) => v.st === st).length;
  const chapterRows = CH ? CH.map((c) => `<tr><td>${B(c.n)}. ${esc(SR[c.n - 1].bn)}</td><td>${c.ar.length}/${SR[c.n - 1].a}</td><td><code>${c.csum}</code></td><td>${c.second.error ? 'যাচাই হয়নি' : c.second.ok ? '✔ মিল' : '◐ ' + c.second.diffs.length + 'টি পার্থক্য'}${c.soft.length ? ' · ℹ ' + c.soft.length + ' সংকেত' : ''}</td></tr>`).join('') : '';
  addPage('/verify/', shell({
    title: 'আরবি যাচাই রিপোর্ট (বিল্ড)', desc: 'প্রতিটি বিল্ডে আরবি টেক্সটের স্বয়ংক্রিয় যাচাইয়ের ফলাফল।', path: '/verify/', active: '/verify/',
    body: `<h1>আরবি যাচাই রিপোর্ট</h1><div class="notice">এই রিপোর্ট প্রতিটি বিল্ডে স্বয়ংক্রিয়ভাবে তৈরি হয় (${esc(cfg.buildDate)})। কিছুই নিজে ঠিক বা বদল করা হয় না—শুধু মিল/অমিল দেখানো হয়। আয়াত-সংখ্যা বা অবৈধ ক্যারেক্টারে সমস্যা থাকলে বিল্ডই ব্যর্থ হয় (ভুল পাঠ প্রকাশ হয় না)।</div>
<div class="card"><h2 class="m0">হাতে এম্বেড করা আরবির যাচাই (${B(all.length)}টি)</h2><p>✔ হুবহু মিলেছে: ${B(cnt('exact'))} · ◐ আংশিক: ${B(cnt('partial'))} · ✖ মেলেনি: ${B(cnt('none'))} · স্বয়ংক্রিয় যাচাই অসম্ভব (হাদিস/দোয়া): ${B(cnt('manual'))} · API থেকে সরাসরি: ${B(cnt('api'))}</p><p class="muted">“যাচাই অসম্ভব” ও “আংশিক/মেলেনি” সবগুলো স্কলার রিভিউ তালিকায় আছে।</p></div>
${CH ? `<div class="card scroll"><h2 class="m0">সূরাভিত্তিক আরবি টেক্সট চেক</h2><table><thead><tr><th>সূরা</th><th>আয়াত</th><th>চেকসাম</th><th>দ্বিতীয় সোর্স</th></tr></thead><tbody>${chapterRows}</tbody></table></div>` : '<div class="notice">এই বিল্ডে আরবি টেক্সট এম্বেড করা হয়নি।</div>'}`
  }));
}
function staticPages() {
  addPage('/about/', shell({
    title: 'সূত্র ও সীমাবদ্ধতা', desc: 'এই সাইটের তথ্যের উৎস, যাচাই-নীতি ও সীমাবদ্ধতা।', path: '/about/',
    body: `<h1>সূত্র ও সীমাবদ্ধতা</h1><div class="card"><h2 class="m0">তথ্যের উৎস</h2><ul><li><b>কুরআনের আরবি:</b> Quran.com API v4 (<code>text_uthmani</code>), বিল্ডের সময় সংগৃহীত; দ্বিতীয় সোর্স alquran.cloud-এর সাথে হরফ-মিল করা হয়।</li><li><b>পাঠ, দোয়া, মতভেদ সারণি:</b> এই প্রকল্পের নিজস্ব কনটেন্ট (অ্যাপের একই ডেটা থেকে তৈরি)।</li><li><b>অনুবাদ, তাফসির, তাজবিদ, অডিও, শব্দার্থ:</b> <a href="${u('/app/')}">অ্যাপে</a> (Quran.com, alquran.cloud, everyayah.com)।</li></ul></div><div class="card"><h2 class="m0">যাচাই-নীতি</h2><ul><li>কুরআনের আরবি কখনো হাতে টাইপ করা হয় না।</li><li>হাতে এম্বেড করা আরবির প্রতিটিতে লেবেল আছে; <a href="${u('/verify/')}">যাচাই রিপোর্ট</a> দেখুন।</li><li>হাদিসের নম্বর ও মান যেখানে জানা নেই, সেখানে “${NEEDS}” লেখা আছে।</li><li>মতভেদ নিরপেক্ষভাবে দেখানো হয়েছে।</li></ul></div><div class="card"><h2 class="m0">সীমাবদ্ধতা</h2><ul><li>বাংলা উচ্চারণ ও ব্যাখ্যা <b>আলেম দ্বারা রিভিউ হয়নি</b>।</li><li>শানে নুযুলের সম্পূর্ণ ডেটাবেস নেই।</li><li>নামাজের শেখানো ধাপ হানাফি মত ভিত্তিক।</li></ul></div>`
  }));
  addPage('/privacy/', shell({
    title: 'গোপনীয়তা', desc: 'এই সাইট ও অ্যাপ কোনো ডেটা সংগ্রহ করে না।', path: '/privacy/',
    body: `<h1>গোপনীয়তা</h1><div class="card"><ul><li>কোনো অ্যানালিটিক্স, কুকি, অ্যাকাউন্ট বা ট্র্যাকিং নেই।</li><li>এই পাতাগুলো কোনো বাইরের সার্ভারে অনুরোধ পাঠায় না (CSP দিয়ে বাধা দেওয়া)।</li><li>“ভুল পেলে জানান” লিংকে চাপলে GitHub-এর একটি নতুন-ইস্যু পাতা খোলে—আপনি নিজে জমা দিলেই কেবল কিছু যায়।</li><li>পূর্ণ অ্যাপের (<a href="${u('/app/')}">/app/</a>) বুকমার্ক, নোট, অগ্রগতি ও রিপোর্ট শুধু আপনার ডিভাইসে থাকে। অ্যাপ শুধু Quran.com, alquran.cloud, everyayah.com, cdn.islamic.network ও (ঐচ্ছিক) Google Fonts-এ যোগাযোগ করে—বিস্তারিত অ্যাপের “গোপনীয়তা” পাতায়।</li></ul></div>`
  }));
  write('/404.html', shell({ title: 'পাতা পাওয়া যায়নি', desc: 'পাতা পাওয়া যায়নি', path: '/404.html', noindex: true, body: `<h1>পাতা পাওয়া যায়নি</h1><p><a href="${u('/')}">হোমে যান</a> · <a href="${u('/quran/')}">সূরা তালিকা</a> · <a href="${u('/app/')}">অ্যাপ</a></p>` }));
}

// ---------- run ----------
landing(); quranIndex(); SR.forEach(surahPage); namazPages(); recitations(); duaPage(); madhhabPage(); verifyPage(); staticPages();

write('/assets/site.css', CSS);
write('/assets/legacy.js', LEGACY_JS);
write('/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${abs('/sitemap.xml')}\n`);
write('/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((p) => `<url><loc>${esc(abs(p))}</loc><lastmod>${cfg.buildDate}</lastmod></url>`).join('\n')}\n</urlset>\n`);
// Kill-switch for the legacy root-scope service worker (old layout served the app from the site root).
write('/sw.js', `/* Retires the old root-scope service worker. The app now lives at ${cfg.base}/app/ with its own sw.js. */\nself.addEventListener('install',function(){self.skipWaiting()});\nself.addEventListener('activate',function(e){e.waitUntil((async function(){try{var k=await caches.keys();await Promise.all(k.map(function(x){return caches.delete(x)}))}catch(_){}try{await self.registration.unregister()}catch(_){}})())});\n`);
write('/verify-report.json', JSON.stringify({ app: 'quran-namaz-site', date: cfg.buildDate, embedArabic: cfg.embedArabic, embedTranslation: cfg.embedTranslation, chapters: CH ? CH.map((c) => ({ n: c.n, ayahs: c.ar.length, csum: c.csum, source: c.src, secondSource: c.second.error ? { error: c.second.error } : { ok: c.second.ok, diffs: c.second.diffs } })) : null, embeddedArabic: verifyResults }, null, 1));

// ---------- emit ----------
fs.rmSync(cfg.out, { recursive: true, force: true });
for (const [p, c] of files) { const f = path.join(cfg.out, p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, c); }
// the app itself — copied byte for byte (hashes printed so a diff against the repo is easy)
const appDir = path.join(cfg.out, 'app'); fs.mkdirSync(appDir, { recursive: true });
fs.copyFileSync(cfg.appHtml, path.join(appDir, 'index.html')); fs.copyFileSync(cfg.appSw, path.join(appDir, 'sw.js'));
const h = (f) => fnv(fs.readFileSync(f, 'utf8'));
console.log(`built ${files.size} files + app (app/index.html fnv=${h(path.join(appDir, 'index.html'))}, app/sw.js fnv=${h(path.join(appDir, 'sw.js'))})`);
console.log(`pages in sitemap: ${urls.length}; base='${cfg.base}'; origin='${cfg.origin}'; arabic=${cfg.embedArabic}; translation=${cfg.embedTranslation}`);
