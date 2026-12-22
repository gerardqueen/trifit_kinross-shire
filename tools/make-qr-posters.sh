#!/usr/bin/env bash
# Builds the print files from tools/make-qr-posters.mjs with headless Chrome. Run from the repo root.
set -euo pipefail
node tools/make-qr-posters.mjs
printf '<style>html,body{margin:0}svg{width:500px;height:500px;display:block}</style>%s' "$(cat print/qr.svg)" > print/qr-page.html
CHROME=${CHROME:-google-chrome}
for v in dark light; do
  "$CHROME" --headless --no-sandbox --disable-gpu --no-pdf-header-footer --print-to-pdf="print/poster-a4-$v.pdf" "file://$PWD/print/poster-a4-$v.html" 2>/dev/null
  "$CHROME" --headless --no-sandbox --disable-gpu --hide-scrollbars --force-device-scale-factor=2 --window-size=794,1123 --screenshot="print/poster-a4-$v.png" "file://$PWD/print/poster-a4-$v.html" 2>/dev/null
done
# Plain QR for anything else (website, social, other print): 2000px PNG from the SVG
"$CHROME" --headless --no-sandbox --disable-gpu --hide-scrollbars --force-device-scale-factor=4 --window-size=500,500 --screenshot=print/qr.png "file://$PWD/print/qr-page.html" 2>/dev/null
rm -f print/qr-page.html
ls -la print
