const http = require('http');
const fs = require('fs');
const path = require('path');

// Only these files are served.
const files = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/index.html': ['index.html', 'text/html; charset=utf-8'],
  '/manifest.webmanifest': ['manifest.webmanifest', 'application/manifest+json'],
  '/quran.js': ['quran.js', 'text/javascript; charset=utf-8'],
  '/quran-font.woff2': ['quran-font.woff2', 'font/woff2'],
  '/quran-font-LICENSE.txt': ['quran-font-LICENSE.txt', 'text/plain; charset=utf-8'],
  '/tajweed.js': ['tajweed.js', 'text/javascript; charset=utf-8'],
  '/tajweed-LICENSE.txt': ['tajweed-LICENSE.txt', 'text/plain; charset=utf-8'],
  '/sw.js': ['sw.js', 'text/javascript; charset=utf-8'],
  '/icon-192.png': ['icon-192.png', 'image/png'],
  '/icon-512.png': ['icon-512.png', 'image/png'],
};
const port = process.env.PORT || 3000;

http.createServer((req, res) => {
  const url = req.url.split('?')[0];
  if (!Object.prototype.hasOwnProperty.call(files, url)) {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    return res.end('Not found');
  }
  const [name, type] = files[url];
  fs.readFile(path.join(__dirname, 'public', name), (err, data) => {
    if (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain' });
      return res.end('Server error');
    }
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' });
    res.end(data);
  });
}).listen(port, '0.0.0.0', () => console.log('Listening on ' + port));
