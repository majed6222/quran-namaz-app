import { esc, B, wrapAr, NEEDS, refInfo } from './text.mjs';

export const CSS = `
:root{--bg:#fbf8f0;--card:#fff;--tx:#1c2b25;--mut:#55625b;--bd:#e4ddc9;--em:#0b5d45;--em-d:#073d2d;--em-l:#e3f1ec;--gold:#b8913a;--gold-tx:#7a5a10;--gold-l:#f4ead0;--err:#fde8e6;--err-tx:#8a1f17;--warn:#fff4d6}
@media(prefers-color-scheme:dark){:root{--bg:#0f1a16;--card:#16251f;--tx:#e8efe9;--mut:#9db0a6;--bd:#2a3d34;--em:#4fbf93;--em-d:#0a3d2d;--em-l:#1c3329;--gold:#d6b25e;--gold-tx:#e3c777;--gold-l:#2b2514;--err:#3a1a17;--err-tx:#ffb4ab;--warn:#2b2514}}
*{box-sizing:border-box}html{scroll-behavior:smooth}
body{margin:0;font-family:system-ui,"Noto Sans Bengali","Segoe UI",sans-serif;background:var(--bg);color:var(--tx);line-height:1.85;font-size:17px}
a{color:var(--em)}a:focus-visible,button:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
.skip{position:absolute;left:-9999px}.skip:focus{left:8px;top:8px;background:var(--card);padding:8px 14px;border:3px solid var(--gold);z-index:9}
header.site{background:linear-gradient(135deg,var(--em-d),#0b5d45);color:#fff;border-bottom:3px solid var(--gold)}
header.site .in{max-width:1080px;margin:0 auto;padding:10px 18px;display:flex;gap:14px;align-items:center;flex-wrap:wrap;justify-content:space-between}
header.site a{color:#fff;text-decoration:none}.brand{font-weight:700;font-size:1.05rem}
header.site nav{display:flex;gap:6px 16px;flex-wrap:wrap}header.site nav a{padding:2px 4px;border-radius:6px}header.site nav a[aria-current=page]{background:rgba(255,255,255,.18)}
.btn{display:inline-block;background:var(--gold);color:#1b1500!important;padding:8px 16px;border-radius:12px;font-weight:700;text-decoration:none}
main{max-width:1080px;margin:0 auto;padding:24px 18px 56px}
.hero{background:linear-gradient(135deg,var(--em-d),#0b5d45);color:#fff;border:2px solid var(--gold);border-radius:18px;padding:24px;margin-bottom:18px}
.hero h1{margin:0 0 6px;font-size:clamp(1.6rem,4vw,2.4rem);line-height:1.4}.hero p{margin:6px 0}.hero a.btn{margin-top:8px}
.card{background:var(--card);border:1px solid var(--bd);border-radius:14px;padding:16px 18px;margin:0 0 14px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px}
.tile{display:block;background:var(--card);border:1px solid var(--bd);border-radius:14px;padding:14px 16px;text-decoration:none;color:var(--tx)}.tile:hover{border-color:var(--gold)}.tile small{display:block;color:var(--mut)}
.srow{display:flex;gap:12px;align-items:center;background:var(--card);border:1px solid var(--bd);border-radius:12px;padding:10px 14px;text-decoration:none;color:var(--tx)}.srow:hover{border-color:var(--gold)}
.srow .num{background:var(--em-l);color:var(--em);border-radius:10px;min-width:42px;text-align:center;font-weight:700}.srow .nm{flex:1}.srow .nm small{display:block;color:var(--mut)}
.srow .arn{font-family:"Amiri Quran","Noto Naskh Arabic","Scheherazade New","Traditional Arabic",serif;font-size:1.5rem;direction:rtl}
.sgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:10px}
.ar{font-family:"Amiri Quran","Noto Naskh Arabic","Scheherazade New","Traditional Arabic",serif;font-size:clamp(1.7rem,4vw,2.3rem);line-height:2.3;direction:rtl;text-align:right;margin:4px 0}
.ar.c{text-align:center}.arinline{font-family:"Amiri Quran","Noto Naskh Arabic",serif;font-size:1.2em}
.ayah{border-bottom:1px solid var(--bd);padding:10px 0}.ayah .n{display:inline-block;background:var(--em-l);color:var(--em);border-radius:10px;padding:0 10px;font-weight:700;text-decoration:none}
.ayah .links{font-size:.9rem;color:var(--mut)}.mean{margin:4px 0}.muted{color:var(--mut)}
.chip{display:inline-block;background:var(--gold-l);color:var(--gold-tx);border-radius:99px;padding:0 12px;font-size:.88rem;margin:2px 4px 2px 0}
.notice{background:var(--warn);border:1px solid var(--gold);border-radius:12px;padding:10px 14px;margin:0 0 14px}
.errbox{background:var(--err);color:var(--err-tx);border-radius:12px;padding:10px 14px;margin:0 0 14px}
.refbox{border:1px solid var(--bd);border-inline-start:5px solid var(--gold);border-radius:12px;padding:8px 12px;font-size:.92rem;margin-top:12px}
.refbox dl{margin:4px 0;display:grid;grid-template-columns:max-content 1fr;gap:2px 10px}.refbox dt{color:var(--mut)}.refbox dd{margin:0}.unk{color:var(--err-tx);font-weight:700}
.badge{display:inline-block;font-size:.84rem;padding:1px 10px;border-radius:99px;border:1px solid var(--bd)}.badge.ok{background:var(--em-l);color:var(--em)}.badge.no{background:var(--warn)}.badge.bad{background:var(--err);color:var(--err-tx)}
.m0{margin-top:0}.mt16{margin-top:16px}table.wide{min-width:720px}
.pager{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:18px 0}
table{border-collapse:collapse;width:100%}th,td{padding:6px 8px;border-bottom:1px solid var(--bd);text-align:start;vertical-align:top}.scroll{overflow-x:auto}
footer.site{border-top:1px solid var(--bd);color:var(--mut);text-align:center;padding:20px 14px;font-size:.92rem}
h2,h3{line-height:1.5}code{background:var(--em-l);padding:0 6px;border-radius:6px}
@media print{header.site,footer.site,.pager,.btn,.skip{display:none!important}body{background:#fff;color:#000}.card,.refbox{border-color:#888;break-inside:avoid}a{color:#000;text-decoration:none}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
`;

export const LEGACY_JS = `(function(){var b=document.documentElement.getAttribute('data-base')||'';if(/^#\\//.test(location.hash)){location.replace(b+'/app/'+location.hash)}})();`;

export function makeCtx({ base, origin, repo, buildDate }) {
  const u = (p) => base + p;
  const abs = (p) => origin + base + p;
  const issue = (title, body) => `https://github.com/${repo}/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
  const NAV = [['/', 'হোম'], ['/quran/', 'কুরআন'], ['/namaz/', 'নামাজ শিক্ষা'], ['/dua/', 'দোয়া'], ['/madhhab/', 'মতভেদ'], ['/verify/', 'যাচাই']];
  function shell({ title, desc, path, body, ld, active, noindex }) {
    const ldJson = ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>` : '';
    return `<!doctype html>
<html lang="bn" data-base="${esc(base)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; script-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${esc(abs(path))}">
${noindex ? '<meta name="robots" content="noindex">' : ''}
<meta name="theme-color" content="#0b5d45">
<meta property="og:type" content="website"><meta property="og:locale" content="bn_BD"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${esc(abs(path))}">
<link rel="stylesheet" href="${u('/assets/site.css')}">
${ldJson}
</head>
<body>
<a class="skip" href="#main">মূল অংশে যান</a>
<header class="site"><div class="in"><a class="brand" href="${u('/')}">আল-কুরআন ও নামাজ শিক্ষা</a>
<nav aria-label="প্রধান নেভিগেশন">${NAV.map(([p, t]) => `<a href="${u(p)}"${active === p ? ' aria-current="page"' : ''}>${t}</a>`).join('')}<a class="btn" href="${u('/app/')}">📱 অ্যাপ চালু করুন</a></nav></div></header>
<main id="main" tabindex="-1">
${body}
</main>
<footer class="site">কুরআন ও নামাজ শেখার সহায়ক · কোনো অ্যানালিটিক্স নেই, কোনো কুকি নেই · <a href="${u('/about/')}">সূত্র ও সীমাবদ্ধতা</a> · <a href="${u('/privacy/')}">গোপনীয়তা</a> · <a href="https://github.com/${esc(repo)}">GitHub</a><br><span class="muted">তৈরি: ${esc(buildDate)}</span></footer>
<script src="${u('/assets/legacy.js')}"></script>
</body></html>`;
  }
  const crumbs = (items) => ({ '@type': 'BreadcrumbList', itemListElement: items.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(p) })) });
  return { u, abs, issue, shell, crumbs };
}

// ----- shared fragments -----
export function refBox(txt, extra = '') {
  const i = refInfo(txt);
  return `<div class="refbox"><b>📌 সূত্র ও যাচাই</b><dl><dt>সংকলন/সূত্র</dt><dd>${esc(txt)}</dd>${i.hadith ? `<dt>খণ্ড/অধ্যায়/নম্বর</dt><dd class="unk">${NEEDS}</dd>` : ''}<dt>মান (গ্রেড)</dt><dd class="${i.known ? '' : 'unk'}">${esc(i.grade)}</dd><dt>রিভিউ করেছেন</dt><dd>— (এখনো কেউ নন; স্কলার রিভিউয়ের পর মালিক পূরণ করবেন)</dd></dl>${extra}</div>`;
}
export function lessonBody(l) {
  let h = '', ul = false;
  const W = (x) => wrapAr(esc(x));
  for (const x of l.b) {
    if (x.startsWith('- ')) { if (!ul) { h += '<ul>'; ul = true; } h += `<li>${W(x.slice(2))}</li>`; }
    else { if (ul) { h += '</ul>'; ul = false; } h += x.startsWith('## ') ? `<h3>${W(x.slice(3))}</h3>` : `<p>${W(x)}</p>`; }
  }
  if (ul) h += '</ul>';
  return h;
}
const BADGE = {
  api: ['ok', '✔ আরবি API থেকে সরাসরি (হার্ডকোড নয়)'], exact: ['ok', '✔ উদ্ধৃত আয়াতের টেক্সটে হুবহু মিলেছে (হরকত-নিরপেক্ষ)'],
  partial: ['no', '◐ আংশিক মিল — স্কলার রিভিউ প্রয়োজন'], none: ['bad', '✖ উদ্ধৃত আয়াতের সাথে মেলেনি — স্কলার রিভিউ প্রয়োজন'],
  manual: ['no', 'হাতে এম্বেড করা আরবি — স্বয়ংক্রিয়ভাবে যাচাই হয়নি; আলেম/ক্বারি দিয়ে মিলিয়ে নিন']
};
export const badge = (st, pct) => { const b = BADGE[st] || BADGE.manual; return `<span class="badge ${b[0]}">${b[1]}${pct != null && (st === 'partial' || st === 'none') ? ` (${B(pct)}%)` : ''}</span>`; };
