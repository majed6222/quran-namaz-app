import { esc, B, wrapAr, NEEDS, refInfo } from './text.mjs';

export const CSS = `
:root{--bg:#f4efe6;--card:#fbf8f2;--tx:#10261b;--mut:#56635b;--bd:#e0d7c4;--ink:#0b2a1c;--on-ink:#f4efe6;--em:#0b5d45;--em-l:#e4efe8;--gold:#b8913a;--gold-tx:#7a5a10;--gold-l:#f3e9cf;--err:#fde8e6;--err-tx:#8a1f17;--warn:#fff4d6;--shadow:0 10px 30px rgba(11,42,28,.08);--serif:"Noto Serif Bengali","Cormorant Garamond",Georgia,"Times New Roman",serif;--sans:"Noto Sans Bengali",system-ui,"Segoe UI",sans-serif;--arab:"Amiri Quran","Noto Naskh Arabic","Scheherazade New","Traditional Arabic",serif}
:root[data-theme=dark]{--bg:#0c1713;--card:#12211b;--tx:#e9efe9;--mut:#a3b4aa;--bd:#25382e;--ink:#e9efe9;--on-ink:#0c1713;--em:#58c49a;--em-l:#193126;--gold:#d6b25e;--gold-tx:#e3c777;--gold-l:#2a2412;--err:#3a1a17;--err-tx:#ffb4ab;--warn:#2a2412;--shadow:0 10px 30px rgba(0,0,0,.35)}
@media(prefers-color-scheme:dark){:root:not([data-theme=light]){--bg:#0c1713;--card:#12211b;--tx:#e9efe9;--mut:#a3b4aa;--bd:#25382e;--ink:#e9efe9;--on-ink:#0c1713;--em:#58c49a;--em-l:#193126;--gold:#d6b25e;--gold-tx:#e3c777;--gold-l:#2a2412;--err:#3a1a17;--err-tx:#ffb4ab;--warn:#2a2412;--shadow:0 10px 30px rgba(0,0,0,.35)}}
*{box-sizing:border-box}html{scroll-behavior:smooth;font-size:100%}html[data-fs="-1"]{font-size:90%}html[data-fs="1"]{font-size:112.5%}html[data-fs="2"]{font-size:125%}html[data-fs="3"]{font-size:140%}[id]{scroll-margin-top:130px}
body{margin:0;font-family:var(--sans);background:var(--bg);color:var(--tx);line-height:1.9;font-size:1.0625rem;-webkit-font-smoothing:antialiased}
a{color:var(--em);text-underline-offset:3px}a:focus-visible,button:focus-visible,summary:focus-visible{outline:3px solid var(--gold);outline-offset:3px;border-radius:6px}
h1,h2,h3{font-family:var(--serif);font-weight:700;line-height:1.35;letter-spacing:-.005em}
.skip{position:absolute;left:-9999px}.skip:focus{left:8px;top:8px;background:var(--card);padding:8px 14px;border:3px solid var(--gold);z-index:99}
.wrap{max-width:1120px;margin:0 auto;padding:0 22px}
header.site{position:sticky;top:0;z-index:50;background:color-mix(in srgb,var(--bg) 92%,transparent);backdrop-filter:blur(10px);border-bottom:1px solid var(--bd)}
.announce{background:#0b2a1c;color:#f4efe6;font-size:.86rem;padding:6px 22px;display:flex;justify-content:center;gap:16px;flex-wrap:wrap;text-align:center}
.announce a{color:#f1d98f;font-weight:600;text-decoration:none}.announce a:hover{text-decoration:underline}
.bar{max-width:1120px;margin:0 auto;padding:12px 22px;display:flex;align-items:center;gap:22px}
.brand{font-family:var(--serif);font-weight:700;font-size:1.12rem;color:var(--tx);text-decoration:none;display:flex;gap:8px;align-items:center;white-space:nowrap}.brand .mark{color:var(--gold-tx)}
.dnav{display:flex;gap:4px 22px;flex:1;justify-content:center;flex-wrap:wrap}.dnav a,.mnav nav a{color:var(--tx);text-decoration:none;font-size:.95rem;letter-spacing:.02em;padding:2px 2px;border-bottom:2px solid transparent}
.dnav a:hover,.dnav a[aria-current=page]{border-bottom-color:var(--gold)}
.btn{display:inline-block;padding:10px 22px;border-radius:999px;font-weight:600;text-decoration:none;border:1px solid var(--ink);line-height:1.4;transition:transform .15s,box-shadow .2s,background .2s}
.btn.primary{background:var(--ink);color:var(--on-ink)}.btn.ghost{background:transparent;color:var(--tx)}.btn:hover{transform:translateY(-1px);box-shadow:var(--shadow)}.btn.sm{padding:6px 16px;font-size:.92rem}
.mnav{display:none;margin-inline-start:auto}.mnav summary{list-style:none;cursor:pointer;font-size:1.4rem;padding:2px 10px;border:1px solid var(--bd);border-radius:10px}.mnav summary::-webkit-details-marker{display:none}
.mnav nav{position:absolute;right:16px;top:100%;background:var(--card);border:1px solid var(--bd);border-radius:16px;padding:10px 14px;display:flex;flex-direction:column;gap:6px;min-width:220px;box-shadow:var(--shadow)}.mnav nav a{padding:6px 4px}
@media(max-width:860px){.dnav,.bar>.cta{display:none}.mnav{display:block}}
main{padding:0 0 64px}.page{max-width:1120px;margin:0 auto;padding:34px 22px 0}.narrow{max-width:800px}
.eyebrow{color:var(--gold-tx);font-size:.8rem;letter-spacing:.16em;text-transform:uppercase;font-weight:600;margin:0 0 10px}
.lead{font-family:var(--serif);font-size:clamp(1.1rem,2.2vw,1.35rem);color:var(--mut);max-width:640px;line-height:1.85}
.hero2{position:relative;padding:72px 22px 58px;overflow:hidden;border-bottom:1px solid var(--bd)}.hero2 .in{max-width:1120px;margin:0 auto;position:relative}
.hero2:before{content:"";position:absolute;inset:0;opacity:.5;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='88' height='88' viewBox='0 0 88 88'%3E%3Cg fill='none' stroke='%23b8913a' stroke-opacity='.28' stroke-width='1'%3E%3Cpath d='M44 6l9 20 20-9-9 20 20 9-20 9 9 20-20-9-9 20-9-20-20 9 9-20-20-9 20-9-9-20 20 9z'/%3E%3Ccircle cx='44' cy='44' r='9'/%3E%3C/g%3E%3C/svg%3E");mask-image:linear-gradient(90deg,transparent 35%,#000 100%);-webkit-mask-image:linear-gradient(90deg,transparent 35%,#000 100%)}
.hero2 h1{font-size:clamp(2rem,5.2vw,3.6rem);margin:0 0 16px;max-width:760px}.cta-row{display:flex;gap:12px;flex-wrap:wrap;margin-top:26px}
.trust{display:flex;gap:10px 26px;flex-wrap:wrap;margin:26px 0 0;padding:0;list-style:none;color:var(--mut);font-size:.95rem}.trust li:before{content:"✔ ";color:var(--em)}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));max-width:1120px;margin:0 auto;border-bottom:1px solid var(--bd)}
.stats div{padding:24px 22px;border-inline-end:1px solid var(--bd)}.stats div:last-child{border:0}.stats b{display:block;font-family:var(--serif);font-size:2.1rem;line-height:1.2}.stats span{color:var(--mut);font-size:.92rem}
.section{max-width:1120px;margin:0 auto;padding:54px 22px 0}.section>h2{font-size:clamp(1.5rem,3vw,2.1rem);margin:0 0 6px}.section>.lead{margin:0 0 24px}
.cards3{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:18px}
.big{display:block;background:var(--card);border:1px solid var(--bd);border-radius:22px;padding:26px;text-decoration:none;color:var(--tx);transition:transform .2s,box-shadow .2s,border-color .2s}.big:hover{transform:translateY(-3px);box-shadow:var(--shadow);border-color:var(--gold)}
.big .ic{font-size:1.7rem;color:var(--gold-tx)}.big h3{margin:8px 0 6px;font-size:1.3rem}.big p{margin:0;color:var(--mut)}.big .go{display:inline-block;margin-top:14px;color:var(--em);font-weight:600}
.pills{display:flex;gap:10px;flex-wrap:wrap}.pill{display:inline-block;padding:8px 18px;border:1px solid var(--bd);border-radius:999px;background:var(--card);color:var(--tx);text-decoration:none}.pill:hover{border-color:var(--gold)}
.principles{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:0;border:1px solid var(--bd);border-radius:22px;overflow:hidden;background:var(--card)}.principles>div{padding:24px;border-inline-end:1px solid var(--bd)}.principles>div:last-child{border:0}.principles h3{margin:0 0 6px;font-size:1.1rem}.principles p{margin:0;color:var(--mut)}
.promo{background:#0b2a1c;color:#f4efe6;border:1px solid var(--bd);border-radius:26px;padding:38px;display:grid;gap:18px;grid-template-columns:1.2fr 1fr;align-items:center}.promo h2{margin:0 0 8px;color:#f4efe6}.promo .eyebrow{color:#f1d98f}.promo p{margin:0;opacity:.85}.promo ul{margin:0;padding:0;list-style:none;display:grid;grid-template-columns:1fr 1fr;gap:6px 18px}.promo li:before{content:"✦ ";color:#f1d98f}
.promo .btn.primary{background:#f4efe6;color:#0b2a1c;border-color:#f4efe6}
@media(max-width:760px){.promo{grid-template-columns:1fr;padding:28px}.principles>div{border-inline-end:0;border-bottom:1px solid var(--bd)}.hero2{padding:48px 22px 40px}}
.card{background:var(--card);border:1px solid var(--bd);border-radius:18px;padding:20px 22px;margin:0 0 16px}
.hero{background:var(--card);border:1px solid var(--bd);border-radius:26px;padding:30px 26px;margin:0 0 20px;text-align:center}.hero h1{margin:6px 0;font-size:clamp(1.7rem,4vw,2.5rem)}.hero p{margin:4px 0;color:var(--mut)}.hero .btn{margin-top:12px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px}
.tile{display:block;background:var(--card);border:1px solid var(--bd);border-radius:16px;padding:14px 18px;text-decoration:none;color:var(--tx)}.tile:hover{border-color:var(--gold)}.tile small{display:block;color:var(--mut)}
.sgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px}
.srow{display:flex;gap:14px;align-items:center;background:var(--card);border:1px solid var(--bd);border-radius:16px;padding:12px 16px;text-decoration:none;color:var(--tx);transition:border-color .2s,transform .2s}.srow:hover{border-color:var(--gold);transform:translateY(-2px)}
.srow .num{display:grid;place-items:center;min-width:42px;height:42px;border-radius:50%;border:1px solid var(--gold);color:var(--gold-tx);font-weight:700}.srow .nm{flex:1}.srow .nm small{display:block;color:var(--mut)}
.srow .arn{font-family:var(--arab);font-size:1.6rem;direction:rtl}
.ar{font-family:var(--arab);font-size:clamp(1.9rem,4.4vw,2.6rem);line-height:2.35;direction:rtl;text-align:right;margin:6px 0}.ar.c{text-align:center}.arinline{font-family:var(--arab);font-size:1.2em}
.ayah{border-bottom:1px solid var(--bd);padding:14px 0}.ayah .n{display:inline-grid;place-items:center;min-width:44px;height:30px;border:1px solid var(--gold);border-radius:999px;color:var(--gold-tx);font-size:.88rem;font-weight:600;text-decoration:none;padding:0 10px}
.ayah .links{font-size:.9rem;color:var(--mut)}.mean{margin:4px 0}.muted{color:var(--mut)}
.chip{display:inline-block;background:var(--gold-l);color:var(--gold-tx);border-radius:99px;padding:0 12px;font-size:.88rem;margin:2px 4px 2px 0}
.notice{background:var(--warn);border:1px solid var(--gold);border-radius:16px;padding:12px 16px;margin:0 0 16px}.errbox{background:var(--err);color:var(--err-tx);border-radius:12px;padding:10px 14px;margin:0 0 14px}
.refbox{border:1px solid var(--bd);border-inline-start:5px solid var(--gold);border-radius:14px;padding:10px 14px;font-size:.92rem;margin-top:14px}.refbox dl{margin:4px 0;display:grid;grid-template-columns:max-content 1fr;gap:2px 12px}.refbox dt{color:var(--mut)}.refbox dd{margin:0}.unk{color:var(--err-tx);font-weight:700}
.badge{display:inline-block;font-size:.84rem;padding:1px 10px;border-radius:99px;border:1px solid var(--bd)}.badge.ok{background:var(--em-l);color:var(--em)}.badge.no{background:var(--warn)}.badge.bad{background:var(--err);color:var(--err-tx)}
.pager{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:24px 0}.m0{margin-top:0}.mt16{margin-top:16px}table.wide{min-width:720px}
table{border-collapse:collapse;width:100%}th,td{padding:8px 10px;border-bottom:1px solid var(--bd);text-align:start;vertical-align:top}.scroll{overflow-x:auto}code{background:var(--em-l);padding:0 6px;border-radius:6px}
footer.site{margin-top:70px;background:#0b2a1c;color:#d9e3dc;padding:46px 22px 26px}footer.site .cols{max-width:1120px;margin:0 auto;display:grid;grid-template-columns:1.4fr 1fr 1fr 1fr;gap:26px}
footer.site .fh{color:#f1d98f;font-size:1rem;font-weight:700;font-family:var(--serif);margin:0 0 8px}footer.site a{color:#d9e3dc;text-decoration:none;display:block;padding:2px 0}footer.site a:hover{color:#fff;text-decoration:underline}footer.site p{margin:0;opacity:.85;font-size:.95rem}
footer.site .fine{max-width:1120px;margin:26px auto 0;padding-top:16px;border-top:1px solid rgba(255,255,255,.14);font-size:.88rem;opacity:.75}
@media(max-width:760px){footer.site .cols{grid-template-columns:1fr 1fr}}
@media print{header.site,footer.site,.pager,.btn,.skip,.promo{display:none!important}body{background:#fff;color:#000}.card,.refbox{border-color:#888;break-inside:avoid}a{color:#000;text-decoration:none}.hero2:before{display:none}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}.btn,.big,.srow{transition:none}.btn:hover,.big:hover,.srow:hover{transform:none}}
.tools{display:flex;gap:6px;align-items:center}.tools[hidden]{display:none}
.tools button{font:inherit;font-weight:600;font-size:.9rem;min-width:40px;height:36px;padding:0 10px;border:1px solid var(--bd);border-radius:999px;background:var(--card);color:var(--tx);cursor:pointer;line-height:1}.tools button:hover{border-color:var(--gold)}.tools button svg{display:block;margin:auto}.tools button:disabled{opacity:.4;cursor:default}
@media(max-width:860px){.tools{margin-inline-start:auto}.tools+.cta+.mnav{margin-inline-start:0}}
@media(max-width:520px){.bar{gap:8px;padding:10px 14px}.brand{font-size:.98rem;white-space:normal;line-height:1.3}.tools{gap:4px}.tools button{min-width:34px;height:34px;padding:0 6px}}
.srcbox{background:var(--card);border:1px solid var(--bd);border-inline-start:5px solid var(--em);border-radius:16px;padding:14px 18px;margin:0 0 22px;font-size:.92rem;line-height:1.85}.srcbox .badge{margin:3px 4px 3px 0}
.hero .eyebrow{margin:0 0 4px}.hero .ar.c{color:var(--em);margin:2px 0}
.bsm{text-align:center;font-family:var(--arab);font-size:clamp(1.7rem,4vw,2.3rem);line-height:2.2;color:var(--em);margin:4px 0 14px;direction:rtl}
.ayahs{background:var(--card);border:1px solid var(--bd);border-radius:22px;padding:6px 24px;margin:0 0 20px}
.ayahs .ayah{padding:20px 0}.ayahs .ayah:last-child{border-bottom:0}.ayah .ar{margin:10px 0 12px}
.ayah .links a{text-decoration:none;font-weight:600}.ayah .links a:hover{text-decoration:underline}
@media(max-width:520px){.ayahs{padding:4px 16px;border-radius:18px}.page{padding:24px 16px 0}}
.pager a{display:block;flex:1 1 220px;background:var(--card);border:1px solid var(--bd);border-radius:16px;padding:12px 18px;text-decoration:none;color:var(--tx);font-weight:600;transition:border-color .2s}.pager a:hover{border-color:var(--gold)}.pager a small{display:block;color:var(--mut);font-size:.82rem;font-weight:400}.pager a.nx{text-align:end}.pager>span{flex:1 1 220px}
progress.pg{display:block;width:100%;height:6px;-webkit-appearance:none;appearance:none;border:0;border-radius:99px;background:var(--bd);overflow:hidden;margin:0 0 22px}progress.pg::-webkit-progress-bar{background:var(--bd)}progress.pg::-webkit-progress-value{background:var(--gold)}progress.pg::-moz-progress-bar{background:var(--gold)}
.lesson{padding:28px 30px}.lesson h1{margin:0 0 10px;font-size:clamp(1.6rem,3.6vw,2.2rem)}.lesson h3{margin:28px 0 8px;padding-bottom:6px;border-bottom:1px solid var(--bd);font-size:1.2rem}
.lesson ul{padding-inline-start:1.3em}.lesson li{margin:5px 0}.lesson li::marker{color:var(--gold)}
@media(max-width:520px){.lesson{padding:20px 18px}}
.catnav{margin:6px 0 10px}.catnav .pill{font-size:.92rem;padding:5px 14px}
h2.cat{margin:38px 0 14px;font-size:clamp(1.3rem,2.6vw,1.6rem);display:flex;gap:14px;align-items:center}h2.cat:after{content:"";flex:1;height:1px;background:var(--bd)}
.dua h3,.rec h2{margin:0 0 4px;font-size:1.3rem}.dua .ar,.rec .ar{margin:12px 0}
.tr{background:var(--em-l);border-radius:12px;padding:10px 14px;margin:10px 0}
.page>h1{font-size:clamp(1.8rem,4.2vw,2.6rem);margin:0 0 12px}
@media print{.tools,.catnav,progress.pg{display:none!important}.ayahs{border:0;padding:0}}
`;

export const SITE_JS = `(function(){var d=document.documentElement,t=null,f=0;
try{t=localStorage.getItem('site_theme');f=parseInt(localStorage.getItem('site_fs'),10)||0}catch(e){}
if(t==='dark'||t==='light')d.setAttribute('data-theme',t);f=Math.max(-1,Math.min(3,f));if(f)d.setAttribute('data-fs',String(f));
function save(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function isDark(){var a=d.getAttribute('data-theme');return a?a==='dark':!!(window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches)}
function sync(b){b.querySelector('[data-act=dec]').disabled=f<=-1;b.querySelector('[data-act=inc]').disabled=f>=3;var th=b.querySelector('[data-act=theme]');th.setAttribute('aria-pressed',isDark()?'true':'false');th.title=isDark()?'লাইট মোড':'ডার্ক মোড'}
document.addEventListener('DOMContentLoaded',function(){var b=document.querySelector('.tools');if(!b)return;b.hidden=false;sync(b);
b.addEventListener('click',function(e){var x=e.target.closest('button');if(!x)return;var a=x.getAttribute('data-act');
if(a==='theme'){var n=isDark()?'light':'dark';d.setAttribute('data-theme',n);save('site_theme',n)}
else{f=Math.max(-1,Math.min(3,f+(a==='inc'?1:-1)));if(f)d.setAttribute('data-fs',String(f));else d.removeAttribute('data-fs');save('site_fs',String(f))}
sync(b)})})})();`;

export const LEGACY_JS = `(function(){var b=document.documentElement.getAttribute('data-base')||'';if(/^#\\//.test(location.hash)){location.replace(b+'/app/'+location.hash)}})();`;

export function makeCtx({ base, origin, repo, buildDate, gsv }) {
  const u = (p) => base + p;
  const abs = (p) => origin + base + p;
  const issue = (title, body) => `https://github.com/${repo}/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
  const NAV = [['/quran/', 'কুরআন'], ['/namaz/', 'নামাজ শিক্ষা'], ['/dua/', 'দোয়া'], ['/madhhab/', 'মতভেদ'], ['/verify/', 'যাচাই'], ['/about/', 'সূত্র']];
  function shell({ title, desc, path, body, ld, active, noindex, layout }) {
    const ldJson = ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>` : '';
    return `<!doctype html>
<html lang="bn" data-base="${esc(base)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; script-src 'self'; img-src 'self' data:; font-src 'self'; base-uri 'none'; form-action 'none'">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${esc(abs(path))}">
${noindex ? '<meta name="robots" content="noindex">' : ''}
<meta name="theme-color" content="#0b5d45">${gsv ? `\n<meta name="google-site-verification" content="${esc(gsv)}">` : ''}
<meta property="og:type" content="website"><meta property="og:locale" content="bn_BD"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${esc(abs(path))}">
<link rel="stylesheet" href="${u('/assets/site.css')}">
<script src="${u('/assets/site.js')}"></script>
${ldJson}
</head>
<body>
<a class="skip" href="#main">মূল অংশে যান</a>
<header class="site"><div class="announce"><span>কোনো অ্যানালিটিক্স নেই · প্রতিটি পাতায় সূত্র ও যাচাই</span><a href="${u('/app/')}">পূর্ণ অ্যাপ চালু করুন →</a></div>
<div class="bar"><a class="brand" href="${u('/')}"><span class="mark" aria-hidden="true">✦</span>আল-কুরআন ও নামাজ শিক্ষা</a>
<nav class="dnav" aria-label="প্রধান নেভিগেশন">${NAV.map(([p, t]) => `<a href="${u(p)}"${active === p ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
<div class="tools" role="group" aria-label="পড়ার সেটিংস" hidden><button type="button" data-act="dec" aria-label="লেখা ছোট করুন">A−</button><button type="button" data-act="inc" aria-label="লেখা বড় করুন">A+</button><button type="button" data-act="theme" aria-label="ডার্ক বা লাইট মোড"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/></svg></button></div>
<a class="btn primary sm cta" href="${u('/app/')}">অ্যাপ</a>
<details class="mnav"><summary aria-label="মেনু খুলুন">☰</summary><nav aria-label="মোবাইল নেভিগেশন">${NAV.map(([p, t]) => `<a href="${u(p)}">${t}</a>`).join('')}<a href="${u('/app/')}"><b>📱 অ্যাপ চালু করুন</b></a></nav></details></div></header>
<main id="main" tabindex="-1">
${layout === 'full' ? body : `<div class="page${layout === 'wide' ? '' : ' narrow'}">${body}</div>`}
</main>
<footer class="site"><div class="cols"><div><p class="fh">আল-কুরআন ও নামাজ শিক্ষা</p><p>শুদ্ধ তিলাওয়াত, নামাজ ও দোয়া শেখার সহায়ক। উৎস সামনে, মতভেদ নিরপেক্ষ, কোনো ট্র্যাকিং নেই।</p></div>
<div><p class="fh">পড়ুন</p><a href="${u('/quran/')}">১১৪টি সূরা</a><a href="${u('/dua/')}">দোয়া ও যিকির</a><a href="${u('/namaz/recitations/')}">নামাজের পাঠ</a></div>
<div><p class="fh">শিখুন</p><a href="${u('/namaz/')}">নামাজ শিক্ষা</a><a href="${u('/madhhab/')}">মতভেদ সারণি</a><a href="${u('/app/')}">হিফজ, কুইজ, সময়সূচি</a></div>
<div><p class="fh">বিশ্বাস</p><a href="${u('/verify/')}">আরবি যাচাই রিপোর্ট</a><a href="${u('/about/')}">সূত্র ও সীমাবদ্ধতা</a><a href="${u('/privacy/')}">গোপনীয়তা</a><a href="https://github.com/${esc(repo)}">GitHub</a></div></div>
<div class="fine">বাংলা উচ্চারণ শেখার সহায়ক মাত্র, আলেম দ্বারা রিভিউ হয়নি। তৈরি: ${esc(buildDate)}</div></footer>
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
