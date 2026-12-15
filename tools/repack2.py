import re, json, sys
# usage: repack2.py original_index.html markup.html dc.js out_index.html
src, mk, dcfile, out = sys.argv[1:5]
h = open(src, encoding='utf-8').read()
m = re.search(r'(<script type="__bundler/template">)(.*?)(</script>)', h, re.S)
def enc(x): return json.dumps(x, ensure_ascii=False).replace('</', '<\\u002F')
assert '\n' + enc(json.loads(m.group(2))) + '\n  ' == m.group(2)
markup = open(mk, encoding='utf-8').read(); dc = open(dcfile, encoding='utf-8').read()
assert '</script' not in dc and markup.count('@@DC_SCRIPT@@') == 1
t2 = markup.replace('@@DC_SCRIPT@@', dc)
h2 = h[:m.start(2)] + '\n' + enc(t2) + '\n  ' + h[m.end(2):]
open(out, 'w', encoding='utf-8').write(h2); print('ok', len(h2))
