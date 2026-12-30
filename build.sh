#!/usr/bin/env bash
# Rebuild dist/index.html from src/markup.html + src/dc.js
set -e
cd "$(dirname "$0")"
(echo 'class DCLogic{}'; cat src/dc.js) > /tmp/_c.js && node --check /tmp/_c.js   # syntax check
cp dist/index.html /tmp/_index.prev.html
python3 -I tools/repack2.py /tmp/_index.prev.html src/markup.html src/dc.js dist/index.html
python3 -I tools/sethead.py src/head.html dist/index.html
python3 -I tools/patchrt.py dist/index.html
cp src/og.png dist/og.png
mkdir -p dist/prep && cp tools/prep/prep.py tools/prep/requirements.txt dist/prep/
cp src/pages/pricing.html src/pages/refunds.html src/pages/privacy.html src/pages/legal.css src/pages/logo.svg dist/
