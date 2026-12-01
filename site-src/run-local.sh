#!/bin/sh
# Local dev check: start the mock API, build, run the output checks, stop the mock.
# Usage (from site-src/):  ./run-local.sh      (needs Node >= 20; no npm install)
cd "$(dirname "$0")"
ROOT="$(cd .. && pwd)"
APP_HTML="${APP_HTML:-$ROOT/index.html}" node test/mock-api.mjs 9099 >/tmp/mock.log 2>&1 &
MP=$!
sleep 1.5
export QURAN_API=http://localhost:9099/api/v4 ALT_API=http://localhost:9099/alt/v1
export APP_HTML="${APP_HTML:-$ROOT/index.html}" APP_SW="${APP_SW:-$ROOT/sw.js}" OUT_DIR="${OUT_DIR:-$ROOT/dist-test}" SITE_BASE="${SITE_BASE-/quran-namaz-app}"
node build.mjs 2>&1 | tail -${TAILN:-8}
node test/check-dist.mjs "$OUT_DIR" "$SITE_BASE"; RC=$?
kill $MP 2>/dev/null
exit $RC
