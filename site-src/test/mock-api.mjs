// Local stand-in for the Quran APIs (development only). Serves deterministic, diacritised Arabic so the
// build and its verification can be exercised offline.  Usage: node test/mock-api.mjs [port]
import http from 'node:http';
import { extractAppData } from '../lib/extract.mjs';
import { citesOf } from '../lib/text.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const D = extractAppData(path.resolve(here, process.env.APP_HTML || '../../index.html'));
const W = ['قُلْ', 'هُوَ', 'ٱللَّهُ', 'أَحَدٌ', 'ٱلصَّمَدُ', 'لَمْ', 'يَلِدْ', 'وَلَمْ', 'يُولَدْ', 'إِنَّآ', 'أَعْطَيْنَـٰكَ', 'ٱلْكَوْثَرَ', 'ٱلرَّحْمَـٰنِ', 'ٱلرَّحِيمِ'];
const ayah = (n, a) => Array.from({ length: 5 }, (_, i) => W[(n * 3 + a * 5 + i * 7) % W.length]).join(' ');
const BSM = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ';
// plant real dua text into the verse the app cites, so "exact match" can be observed
const planted = {};
D.DUAS.forEach((d) => { if (/সূরা/.test(d.src)) { const c = citesOf(d.src, D.SR)[0]; if (c) planted[c[0] + ':' + c[1]] = d.ar; } });
const SIGN = { '4:12': '\u06DE ', '4:24': '\u06DE ', '2:158': '\u06DE ' };  // rub el hizb at the start of some real ayahs
const text = (n, a) => (SIGN[n + ':' + a] || '') + (planted[n + ':' + a] ? 'قَبْلَ ' + planted[n + ':' + a] + ' بَعْدَ' : ayah(n, a));
const fail = new Set((process.env.MOCK_FAIL || '').split(',').filter(Boolean).map(Number));
const diff = new Set((process.env.MOCK_DIFF || '').split(',').filter(Boolean).map(Number));
const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x'); const send = (o, c = 200) => { res.writeHead(c, { 'content-type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(o)); };
  let m;
  if ((m = u.pathname.match(/^\/api\/v4\/quran\/verses\/uthmani$/))) { const n = +u.searchParams.get('chapter_number'); if (fail.has(n)) return send({}, 500); return send({ verses: Array.from({ length: D.SR[n - 1].a }, (_, i) => ({ text_uthmani: text(n, i + 1) })) }); }
  if (u.pathname === '/api/v4/resources/translations') return send({ translations: [{ id: 161, name: 'Mock Bn', author_name: 'Mock Author', language_name: 'bengali' }] });
  if ((m = u.pathname.match(/^\/api\/v4\/quran\/translations\/\d+$/))) { const n = +u.searchParams.get('chapter_number'); return send({ translations: Array.from({ length: D.SR[n - 1].a }, (_, i) => ({ text: `অনুবাদ ${n}:${i + 1}<sup foot_note=1>1</sup>` })) }); }
  if ((m = u.pathname.match(/^\/alt\/v1\/surah\/(\d+)\/quran-uthmani$/))) { const n = +m[1]; return send({ data: { ayahs: Array.from({ length: D.SR[n - 1].a }, (_, i) => { let t = n === 1 && i === 0 ? BSM : (i === 0 && n !== 9 ? BSM + ' ' : '') + text(n, i + 1); if (diff.has(n) && i === 1) t = t.split(' ').slice(1).join(' '); return { text: t }; }) } }); }
  send({}, 404);
});
const port = +process.argv[2] || 9099;
server.listen(port, () => console.log('mock api on', port));
