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
  # הורדה עם ניסיונות חוזרים: פעם הגיע דף שגיאה במקום הגופן ו-pyftsubset נפל (27.12, מגילה כה)
  for i in 1 2 3 4 5; do
    curl -sfL --retry 3 --retry-delay 5 -o DavidLibre.ttf https://raw.githubusercontent.com/google/fonts/main/ofl/davidlibre/DavidLibre-Regular.ttf \
      && python3 -c "from fontTools.ttLib import TTFont; TTFont('DavidLibre.ttf')" 2>/dev/null && break
    rm -f DavidLibre.ttf; sleep 10
  done
  pyftsubset DavidLibre.ttf --unicodes=U+05F3,U+05F4 --output-file=gersh.ttf --no-hinting
  rm DavidLibre.ttf
fi
# גופני ההשוואה (TZ_VAR, render.py): Romm Vilna · Frank Ruhl Libre · Noto Serif Hebrew · David Libre (OFL) · Culmus (GPL + חריגת גופן)
# לא חובה לבנייה: הורדה שנכשלה רק מזהירה (27.12 - ארבע בניות של מגילה כא נפלו כאן על curl -f).
G=https://raw.githubusercontent.com/google/fonts/main/ofl
[ -f RommVilna-Regular.ttf ] || curl -sfL -o RommVilna-Regular.ttf "https://raw.githubusercontent.com/aharonium/fonts/HEAD/Fonts/Hebrew%20Letters%20only/Ilan%20Elovitz%20(OFL)/RommVilna/RommVilna-Regular.ttf" || echo "אזהרה: הורדת RommVilna-Regular.ttf נכשלה (גופן השוואה, לא חובה)"
[ -f FrankRuhlLibre.ttf ] || curl -sfL -o FrankRuhlLibre.ttf "$G/frankruhllibre/FrankRuhlLibre%5Bwght%5D.ttf" || echo "אזהרה: הורדת FrankRuhlLibre.ttf נכשלה (גופן השוואה, לא חובה)"
[ -f NotoSerifHebrew.ttf ] || curl -sfL -o NotoSerifHebrew.ttf "$G/notoserifhebrew/NotoSerifHebrew%5Bwdth,wght%5D.ttf" || echo "אזהרה: הורדת NotoSerifHebrew.ttf נכשלה (גופן השוואה, לא חובה)"
[ -f DavidLibre-Regular.ttf ] || curl -sfL -o DavidLibre-Regular.ttf "$G/davidlibre/DavidLibre-Regular.ttf" || echo "אזהרה: הורדת DavidLibre-Regular.ttf נכשלה (גופן השוואה, לא חובה)"
if [ ! -f KeterYG-Bold.ttf ]; then
  curl -sfL -o culmus.tgz "https://sourceforge.net/projects/culmus/files/culmus/0.140/culmus-0.140.tar.gz/download" || echo "אזהרה: הורדת Culmus נכשלה (גופן השוואה, לא חובה)"
  [ -s culmus.tgz ] && tar xzf culmus.tgz && cp culmus-0.140/FrankRuehlCLM-Bold.otf culmus-0.140/DrugulinCLM-Bold.otf culmus-0.140/KeterYG-Bold.ttf . && rm -rf culmus.tgz culmus-0.140 || { echo "אזהרה: Culmus לא נפתח"; rm -rf culmus.tgz culmus-0.140; }
fi
# גופן הגמרא — OT Vilna (אוצר פונט, Vilna_-_regular.ttf): אינו להורדה חופשית ואינו בריפו.
# להעתיק ידנית ל-vendor/OTVilna-Regular.ttf בלי לשנות אותו.
# ב-workflow (tz-pisuk.yml): הקובץ המוצפן שבריפו (fonts-enc/), והמפתח — הסוד TZ_FONT_KEY בגיטהאב.
if [ ! -f OTVilna-Regular.ttf ] && [ -n "$TZ_FONT_KEY" ]; then
  openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -in ../fonts-enc/OTVilna.ttf.enc -out OTVilna-Regular.ttf -pass env:TZ_FONT_KEY
fi
[ -f OTVilna-Regular.ttf ] || echo "חסר vendor/OTVilna-Regular.ttf (OT Vilna) — בלעדיו אין גופן גמרא"
echo "מוכן"
