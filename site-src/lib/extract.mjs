// Pulls the app's own content (surahs, lessons, duas, recitations, notes, madhhab rows) out of the
// legacy single-file app, so the website and the app can never drift apart.  Nothing is retyped here.
import fs from 'node:fs';
import vm from 'node:vm';

const lines = (src) => src.split('\n');
const idx = (L, re, from = 0) => { for (let i = from; i < L.length; i++) if (re.test(L[i])) return i; throw new Error('anchor not found: ' + re); };

export function extractAppData(file) {
  const src = fs.readFileSync(file, 'utf8');
  const L = lines(src);
  const a1 = idx(L, /^const SR=\[/), a2 = idx(L, /^const qariName=/, a1);
  const b1 = idx(L, /^const MZ='/), b2 = idx(L, /^\/\* =+$/, idx(L, /^function fig\(/, b1));
  const n1 = idx(L, /^const NEEDS=/);
  const m1 = idx(L, /^const MZ_TABLE=\[/), m2 = idx(L, /^function vMadhhab\(/, m1);
  const code = [
    "const B=n=>String(n).replace(/\\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);",
    L.slice(a1, a2 + 1).join('\n'),
    L.slice(n1, n1 + 1).join('\n'),
    L.slice(b1, b2).join('\n'),
    L.slice(m1, m2).join('\n'),
    'return {SR,DISP,QARIS,LESSONS,REC,DUA_CATS,DUAS,SN,PRAYERS,MZ,MZ_TABLE,NEEDS,typeBn,buildSteps};'
  ].join('\n');
  const data = vm.runInNewContext('(function(){' + code + '})()', {}, { timeout: 5000 });
  // sanity: refuse to build if the app's data is not what we expect
  const total = data.SR.reduce((a, s) => a + s.a, 0);
  const checks = [
    [data.SR.length === 114, 'SR must have 114 surahs, got ' + data.SR.length],
    [total === 6236, 'ayah total must be 6236, got ' + total],
    [data.LESSONS.length === 39, 'LESSONS must be 39, got ' + data.LESSONS.length],
    [data.DUAS.length >= 15, 'DUAS looks too small: ' + data.DUAS.length],
    [data.REC.length >= 15, 'REC looks too small: ' + data.REC.length],
    [data.MZ_TABLE.length >= 10, 'MZ_TABLE looks too small']
  ];
  for (const [ok, msg] of checks) if (!ok) throw new Error('extract sanity failed: ' + msg);
  return data;
}
