const http = require('http');
const fs = require('fs');
const path = require('path');

// Only these files are served.
const files = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/index.html': ['index.html', 'text/html; charset=utf-8'],
  '/ui.css': ['ui.css', 'text/css; charset=utf-8'],
  '/manifest.webmanifest': ['manifest.webmanifest', 'application/manifest+json'],
  '/quran.js': ['quran.js', 'text/javascript; charset=utf-8'],
  '/quran-font.woff2': ['quran-font.woff2', 'font/woff2'],
  '/quran-font-LICENSE.txt': ['quran-font-LICENSE.txt', 'text/plain; charset=utf-8'],
  '/tajweed.js': ['tajweed.js', 'text/javascript; charset=utf-8'],
  '/tajweed-LICENSE.txt': ['tajweed-LICENSE.txt', 'text/plain; charset=utf-8'],
  '/faraid.js': ['faraid.js', 'text/javascript; charset=utf-8'],
  '/hadith.js': ['hadith.js', 'text/javascript; charset=utf-8'],
  '/fonts/amiri-arabic-400.woff2': ['fonts/amiri-arabic-400.woff2', 'font/woff2'],
  '/fonts/amiri-arabic-700.woff2': ['fonts/amiri-arabic-700.woff2', 'font/woff2'],
  '/fonts/amiri-latin-400.woff2': ['fonts/amiri-latin-400.woff2', 'font/woff2'],
  '/fonts/amiri-latin-700.woff2': ['fonts/amiri-latin-700.woff2', 'font/woff2'],
  '/fonts/source-400.woff2': ['fonts/source-400.woff2', 'font/woff2'],
  '/fonts/source-600.woff2': ['fonts/source-600.woff2', 'font/woff2'],
  '/fonts/source-700.woff2': ['fonts/source-700.woff2', 'font/woff2'],
  '/fonts/LICENSE.txt': ['fonts/LICENSE.txt', 'text/plain; charset=utf-8'],
  '/books/bukhari.js': ['books/bukhari.js', 'text/javascript; charset=utf-8'],
  '/books/muslim.js': ['books/muslim.js', 'text/javascript; charset=utf-8'],
  '/books/abudawud.js': ['books/abudawud.js', 'text/javascript; charset=utf-8'],
  '/books/tirmidhi.js': ['books/tirmidhi.js', 'text/javascript; charset=utf-8'],
  '/books/nasai.js': ['books/nasai.js', 'text/javascript; charset=utf-8'],
  '/books/ibnmajah.js': ['books/ibnmajah.js', 'text/javascript; charset=utf-8'],
  '/books/malik.js': ['books/malik.js', 'text/javascript; charset=utf-8'],
  '/js/adhkar.js': ['js/adhkar.js', 'text/javascript; charset=utf-8'],
  '/js/mosque.js': ['js/mosque.js', 'text/javascript; charset=utf-8'],
  '/js/hajj.js': ['js/hajj.js', 'text/javascript; charset=utf-8'],
  '/js/sources.js': ['js/sources.js', 'text/javascript; charset=utf-8'],
  '/js/ios-bridge.js': ['js/ios-bridge.js', 'text/javascript; charset=utf-8'],
  '/js/manzil.js': ['js/manzil.js', 'text/javascript; charset=utf-8'],
  '/js/tajlearn.js': ['js/tajlearn.js', 'text/javascript; charset=utf-8'],
  '/js/history.js': ['js/history.js', 'text/javascript; charset=utf-8'],
  '/js/vault.js': ['js/vault.js', 'text/javascript; charset=utf-8'],
  '/js/assistant.js': ['js/assistant.js', 'text/javascript; charset=utf-8'],
  '/riwayat/warsh.js': ['riwayat/warsh.js', 'text/javascript; charset=utf-8'],
  '/riwayat/UthmanicWarsh-v-3.0.woff2': ['riwayat/UthmanicWarsh-v-3.0.woff2', 'font/woff2'],
  '/riwayat/qalun.js': ['riwayat/qalun.js', 'text/javascript; charset=utf-8'],
  '/riwayat/UthmanicQaloun-v-3.0.woff2': ['riwayat/UthmanicQaloun-v-3.0.woff2', 'font/woff2'],
  '/riwayat/duri.js': ['riwayat/duri.js', 'text/javascript; charset=utf-8'],
  '/riwayat/UthmanicDouri-V20.woff2': ['riwayat/UthmanicDouri-V20.woff2', 'font/woff2'],
  '/riwayat/shubah.js': ['riwayat/shubah.js', 'text/javascript; charset=utf-8'],
  '/riwayat/UthmanicShubah-v-3.0.woff2': ['riwayat/UthmanicShubah-v-3.0.woff2', 'font/woff2'],
  '/riwayat/bazzi.js': ['riwayat/bazzi.js', 'text/javascript; charset=utf-8'],
  '/riwayat/UthmanicBazzi-v-3.0.woff2': ['riwayat/UthmanicBazzi-v-3.0.woff2', 'font/woff2'],
  '/riwayat/susi.js': ['riwayat/susi.js', 'text/javascript; charset=utf-8'],
  '/riwayat/UthmanicSousi-v-3.0.woff2': ['riwayat/UthmanicSousi-v-3.0.woff2', 'font/woff2'],
  '/sw.js': ['sw.js', 'text/javascript; charset=utf-8'],
  '/icon-192.png': ['icon-192.png', 'image/png'],
  '/icon-512.png': ['icon-512.png', 'image/png'],
};
function createServer() {
  return http.createServer((req, res) => {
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
  });
}

if (require.main === module) {
  const port = process.env.PORT || 3000;
  createServer().listen(port, '0.0.0.0', () => console.log('Listening on ' + port));
}

module.exports = { createServer };
