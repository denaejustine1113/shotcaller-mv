import re, sys
# usage: sethead.py head.html index.html
# Puts the static <head> tags (title, canonical, Open Graph) into the outer bundle page,
# where link-preview crawlers read them (they don't run the bundle's JavaScript).
head_file, page = sys.argv[1:3]
head = open(head_file, encoding='utf-8').read().strip()
h = open(page, encoding='utf-8').read()
START, END = '<!-- sc:head -->', '<!-- /sc:head -->'
block = START + '\n  ' + head + '\n  ' + END
if START in h:
    h = re.sub(re.escape(START) + r'.*?' + re.escape(END), lambda m: block, h, count=1, flags=re.S)
else:
    h, n = re.subn(r'<title>[^<]*</title>', lambda m: block, h, count=1)
    assert n == 1, 'no <title> in the outer page'
open(page, 'w', encoding='utf-8').write(h); print('head ok')
