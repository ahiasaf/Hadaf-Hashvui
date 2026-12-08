#!/bin/bash
# מוריד את מה שלא נשמר בריפו: daf-renderer (MIT) עם הגופנים שלו, וגרש/גרשיים מ-David Libre (OFL).
set -e
cd "$(dirname "$0")"
mkdir -p vendor out && cd vendor
if [ ! -f daf-renderer.umd.js ]; then
  npm pack daf-renderer@1.1.4 --silent >/dev/null
  tar xzf daf-renderer-1.1.4.tgz
  cp package/dist/daf-renderer.umd.js package/LICENSE package/examples/fonts/Mekorot-Vilna.ttf package/examples/fonts/Mekorot-Rashi.ttf .
  rm -rf package daf-renderer-1.1.4.tgz
fi
if [ ! -f gersh.ttf ]; then
  python3 -c "import fontTools" 2>/dev/null || pip install -q fonttools
  curl -sL -o DavidLibre.ttf https://raw.githubusercontent.com/google/fonts/main/ofl/davidlibre/DavidLibre-Regular.ttf
  pyftsubset DavidLibre.ttf --unicodes=U+05F3,U+05F4 --output-file=gersh.ttf --no-hinting
  rm DavidLibre.ttf
fi
# גופן הגמרא: Romm Vilna (אילן אלוביץ, OFL) — הכי קרוב לסריקה של וילנא (בחירת אחיאסף, 8.12)
if [ ! -f RommVilna-Regular.ttf ]; then
  curl -sfL -o RommVilna-Regular.ttf "https://raw.githubusercontent.com/aharonium/fonts/HEAD/Fonts/Hebrew%20Letters%20only/Ilan%20Elovitz%20(OFL)/RommVilna/RommVilna-Regular.ttf"
fi
echo "מוכן"
