// Small text helpers shared by the build (ports of helpers in the app, same behaviour).
export const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const B = (n) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);
export const bd2en = (s) => String(s).replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d));
export const fnv = (s) => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };
const AR_MARKS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
export function nz(s) {
  s = String(s == null ? '' : s).normalize('NFKC');
  s = s.replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d)).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
  s = s.replace(AR_MARKS, '').replace(/[\u0622\u0623\u0625\u0671-\u0673]/g, '\u0627').replace(/[\u0649\u0626\u06CC]/g, '\u064A').replace(/\u0629/g, '\u0647').replace(/\u0624/g, '\u0648').replace(/\u06A9/g, '\u0643');
  s = s.replace(/[\u200b-\u200f]/g, '').toLowerCase();
  return s.replace(/[^a-z0-9\u0621-\u064A\u0980-\u09ff\s]/g, ' ').replace(/\s+/g, ' ').trim();
}
export const skel = (s) => nz(s).replace(/\s+/g, '');
const AR_RUN = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]+(?:[\s\u200c\u200d]+[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]+)*/g;
export const wrapAr = (escapedHtml) => escapedHtml.replace(AR_RUN, (m) => `<span lang="ar" dir="rtl" class="arinline">${m}</span>`);
export const NEEDS = 'সূত্র যাচাই প্রয়োজন';
export function citesOf(s, SR) {
  const r = []; const t = bd2en(s || ''); const re = /(\d{1,3})\s*[:：]\s*(\d{1,3})(?:\s*[-–]\s*(\d{1,3}))?/g; let m;
  while ((m = re.exec(t))) { const n = +m[1], a = +m[2], b = +(m[3] || m[2]); if (n >= 1 && n <= 114 && a >= 1 && b <= SR[n - 1].a && a <= b) r.push([n, a, b]); }
  return r;
}
// Same grading rules as the app's refInfo(): never invents a number or grade.
export function refInfo(txt) {
  const t = String(txt || '');
  const quran = /[০-৯0-9]+\s*[:：]\s*[০-৯0-9]+/.test(t);
  const colls = ['বুখারি', 'মুসলিম', 'আবু দাউদ', 'তিরমিযি', 'নাসায়ি', 'ইবনে মাজাহ', 'আহমাদ'].filter((c) => t.includes(c));
  const hadith = colls.length > 0 || /হাদিস/.test(t);
  const sahih = t.includes('সহিহ') && colls.some((c) => c === 'বুখারি' || c === 'মুসলিম') && !colls.some((c) => !['বুখারি', 'মুসলিম'].includes(c));
  let grade = NEEDS, known = false;
  if (sahih) { grade = 'সহিহ বুখারি/মুসলিমে সংকলিত (সংকলন-স্তরের তথ্য; নির্দিষ্ট বর্ণনা যাচাই প্রয়োজন)'; known = true; }
  else if (/সনদ নিয়ে|আলোচনা আছে/.test(t)) grade = 'সনদ নিয়ে আলোচনা আছে — ' + NEEDS;
  else if (t.includes('হাসান')) { grade = 'হাসান (সূত্রে উল্লেখিত)'; known = true; }
  else if (!hadith && quran) { grade = 'কুরআনের আয়াত (আরবি টেক্সট API থেকে মেলানো যায়)'; known = true; }
  else if (!hadith) grade = 'ফিকহি/আসার ভিত্তিক — হাদিসের মান প্রযোজ্য নয় বা ' + NEEDS;
  return { quran, hadith, grade, known };
}
