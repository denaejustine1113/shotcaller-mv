import re, sys, json, gzip, base64
# usage: patchrt.py index.html
# Speed fixes to the dc-runtime inside the bundle (its source isn't in this repo). Safe to run on
# every build: a page that already has them is left alone; a runtime they don't fit stops the build.
page = sys.argv[1]
h = open(page, encoding='utf-8').read()
m = re.search(r'(<script type="__bundler/manifest">)(.*?)(</script>)', h, re.S)
man = json.loads(m.group(2))
PATCHES = [
    # every row of every list copied ALL of the app's ~2000 bindings, on every redraw
    ('const sub = { ...vals, [asName]: item, $index: i };',
     'const sub = Object.create(vals); sub[asName] = item; sub.$index = i;'),
    # the same style strings were parsed again on every redraw
    ('  function cssToObj(css) {\n    const o = {};',
     '  var CSS_SEEN = /* @__PURE__ */ new Map();\n  function cssToObj(css) {\n    const seen = CSS_SEEN.get(css);\n    if (seen) return seen;\n    if (CSS_SEEN.size > 5000) CSS_SEEN.clear();\n    const o = {};\n    CSS_SEEN.set(css, o);'),
]
for key, a in man.items():
    if 'javascript' not in (a.get('mime') or ''): continue
    raw = base64.b64decode(a['data'])
    js = (gzip.decompress(raw) if a.get('compressed') else raw).decode('utf-8')
    if 'function cssToObj' not in js: continue
    if all(new in js for _, new in PATCHES): print('runtime ok'); break
    for old, new in PATCHES:
        if new in js: continue
        assert js.count(old) == 1, 'runtime changed, patch does not fit: ' + old[:60]
        js = js.replace(old, new)
    out = js.encode('utf-8')
    a['data'] = base64.b64encode(gzip.compress(out, 9, mtime=0) if a.get('compressed') else out).decode()
    body = json.dumps(man, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\u002F')
    lead = re.match(r'\s*', m.group(2)).group(0); tail = re.search(r'\s*$', m.group(2)).group(0)
    open(page, 'w', encoding='utf-8').write(h[:m.start(2)] + lead + body + tail + h[m.end(2):])
    print('runtime patched'); break
else: raise SystemExit('dc-runtime not found in the bundle')
