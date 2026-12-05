// Build gate: verifies the generated site is self-consistent (no dependencies).
//   node test/check-dist.mjs <distDir> <base>
import fs from 'node:fs';
import path from 'node:path';
const dist = path.resolve(process.argv[2] || '../dist'); const base = (process.argv[3] ?? '/quran-namaz-app').replace(/\/$/, '');
const errors = []; const warn = [];
const all = []; (function walk(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); f.isDirectory() ? walk(p) : all.push(p); } })(dist);
const rel = (p) => '/' + path.relative(dist, p).split(path.sep).join('/');
const exists = (u) => { const p = u.split('#')[0].split('?')[0]; if (!p) return true; const f = path.join(dist, p); return fs.existsSync(f) && (fs.statSync(f).isFile() || fs.existsSync(path.join(f, 'index.html'))); };
const html = all.filter((f) => f.endsWith('.html') && !rel(f).startsWith('/app/'));
let links = 0;
for (const f of html) {
  const s = fs.readFileSync(f, 'utf8'); const r = rel(f);
  if (!/<html lang="bn"/.test(s)) errors.push(r + ': missing lang=bn');
  if (!/<title>[^<]+<\/title>/.test(s)) errors.push(r + ': missing <title>');
  if (r !== '/404.html' && !/rel="canonical"/.test(s)) errors.push(r + ': missing canonical');
  for (const m of s.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const u = m[1]; if (/^(https?:|mailto:|#|data:)/.test(u)) { if (/^https?:/.test(u) && !/github\.com|schema\.org/.test(u) && !/rel="canonical"|og:url/.test(s.slice(Math.max(0, m.index - 40), m.index))) { if (!/canonical|og:/.test(s.slice(Math.max(0, m.index - 60), m.index))) warn.push(r + ': external ' + u.slice(0, 60)); } continue; }
    links++; if (!u.startsWith(base + '/') && u !== base) { errors.push(`${r}: link outside base: ${u}`); continue; }
    if (!exists(u.slice(base.length) || '/')) errors.push(`${r}: broken link ${u}`);
  }
  for (const m of s.matchAll(/id="([^"]+)"/g)) { /* ids unique per page */ }
  const ids = [...s.matchAll(/ id="([^"]+)"/g)].map((x) => x[1]); const dup = ids.filter((x, i) => ids.indexOf(x) !== i); if (dup.length) errors.push(r + ': duplicate ids ' + [...new Set(dup)].slice(0, 3));
  if (/<script(?![^>]*(?:src=|type="application\/ld\+json"))/.test(s)) errors.push(r + ': inline script (blocked by CSP)');
}
const need = ['/index.html', '/quran/index.html', '/namaz/index.html', '/dua/index.html', '/madhhab/index.html', '/verify/index.html', '/sitemap.xml', '/robots.txt', '/sw.js', '/404.html', '/app/index.html', '/app/sw.js', '/assets/site.css'];
for (const n of need) if (!all.some((f) => rel(f) === n)) errors.push('missing ' + n);
const count = (re) => all.filter((f) => re.test(rel(f))).length;
if (count(/^\/quran\/(?!\d+\/)[a-z0-9-]+\/index\.html$/) !== 114) errors.push('expected 114 named surah pages, got ' + count(/^\/quran\/(?!\d+\/)[a-z0-9-]+\/index\.html$/));
if (count(/^\/quran\/\d+\/index\.html$/) !== 114) errors.push('expected 114 numeric redirect pages');
if (count(/^\/namaz\/lesson\/\d+\/index\.html$/) !== 39) errors.push('expected 39 lesson pages, got ' + count(/^\/namaz\/lesson\/\d+\/index\.html$/));
const sm = fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8'); const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (!locs.every((l) => l.includes(base + '/'))) errors.push('sitemap URL without base');
for (const l of locs) { const p = l.replace(/^https?:\/\/[^/]+/, '').slice(base.length) || '/'; if (!exists(p)) errors.push('sitemap URL not built: ' + l); }
const rb = fs.readFileSync(path.join(dist, 'robots.txt'), 'utf8'); if (!/Sitemap: https?:\/\/[^\s]+\/sitemap\.xml/.test(rb) || /example\.pages\.dev/.test(rb)) errors.push('robots.txt sitemap line wrong');
console.log(`checked ${html.length} pages, ${links} internal links, ${locs.length} sitemap URLs; warnings: ${warn.length}`);
if (warn.length) console.log(warn.slice(0, 5).join('\n'));
if (errors.length) { console.error('FAILED:\n' + errors.slice(0, 30).join('\n')); process.exit(1); }
console.log('dist OK');
