# site-src — static site generator (no dependencies)

Builds `dist/` from the app's own data (`../index.html`) plus verified Quran text:
- `/quran/N/`, `/namaz/lesson/N/`, `/dua/`, `/namaz/recitations/`, `/madhhab/`, `/verify/`, sitemap, robots
- `/app/` = the unchanged app (`index.html` + `sw.js`, copied byte for byte)
- `/sw.js` = kill-switch that retires the old root-scope service worker

Build in CI only (needs network). Environment: `SITE_BASE`, `SITE_ORIGIN`, `GITHUB_REPO`,
`EMBED_ARABIC=1`, `EMBED_TRANSLATION=0` (off until the translation licence is confirmed),
`STRICT_SECOND=0` (1 = fail the build on any second-source difference).

The build FAILS (nothing is published) if an API call fails, an ayah count is wrong, or the Arabic
contains invalid characters. Local check without network: `./run-local.sh` (mock API).

One-time setting: repo Settings → Pages → Source = "GitHub Actions".
