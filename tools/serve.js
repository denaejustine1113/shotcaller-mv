// Serve dist/index.html over http for tests that reload the page: on file:// Chromium can hand
// the reloaded page an older localStorage, which looks like a lost project. Hosted pages don't.
const http = require('http'), fs = require('fs'), path = require('path');
exports.serve = () => new Promise(r => { const s = http.createServer((q, a) => {
  if(q.url.split('?')[0] !== '/'){ a.statusCode = 404; return a.end(); }
  a.setHeader('content-type', 'text/html'); a.end(fs.readFileSync(path.resolve(__dirname, '../dist/index.html'))); });
  s.listen(0, '127.0.0.1', () => { s.unref(); r('http://127.0.0.1:' + s.address().port + '/'); }); });
