// Self-hosted fonts (all SIL OFL). Downloaded at build time from the Fontsource mirror on jsDelivr and written
// into dist/assets/fonts, so visitors' browsers never contact Google or any CDN. A failed download is NOT fatal:
// that face is skipped and the CSS falls back to system fonts (reported in the build log and verify-report.json).
const CDN = process.env.FONT_CDN || 'https://cdn.jsdelivr.net/fontsource/fonts';
const AR = 'U+0600-06FF,U+0750-077F,U+08A0-08FF,U+FB50-FDFF,U+FE70-FEFF';
const BN = 'U+0980-09FF,U+200C-200D,U+25CC';
const LA = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122';
export const FACES = [
  { fam: 'Amiri Quran', id: 'amiri-quran', subset: 'arabic', weight: 400, style: 'normal', range: AR },
  { fam: 'Noto Sans Bengali', id: 'noto-sans-bengali', subset: 'bengali', weight: 400, style: 'normal', range: BN },
  { fam: 'Noto Sans Bengali', id: 'noto-sans-bengali', subset: 'bengali', weight: 600, style: 'normal', range: BN },
  { fam: 'Noto Serif Bengali', id: 'noto-serif-bengali', subset: 'bengali', weight: 500, style: 'normal', range: BN },
  { fam: 'Noto Serif Bengali', id: 'noto-serif-bengali', subset: 'bengali', weight: 700, style: 'normal', range: BN },
  { fam: 'Cormorant Garamond', id: 'cormorant-garamond', subset: 'latin', weight: 500, style: 'italic', range: LA }
];
export async function fetchFonts(write, base) {
  const ok = [], failed = []; let css = '';
  for (const f of FACES) {
    const file = `${f.id}-${f.subset}-${f.weight}-${f.style}.woff2`;
    try {
      const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 20000);
      const r = await fetch(`${CDN}/${f.id}@latest/${f.subset}-${f.weight}-${f.style}.woff2`, { signal: ctl.signal }); clearTimeout(tm);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const buf = Buffer.from(await r.arrayBuffer());
      if (buf.length < 2000 || buf.toString('latin1', 0, 4) !== 'wOF2') throw new Error('not a woff2 file');
      write('/assets/fonts/' + file, buf);
      css += `@font-face{font-family:"${f.fam}";font-style:${f.style};font-weight:${f.weight};font-display:swap;src:url("${base}/assets/fonts/${file}") format("woff2");unicode-range:${f.range}}\n`;
      ok.push(file);
    } catch (e) { failed.push(file + ': ' + e.message); }
  }
  return { css, ok, failed };
}
