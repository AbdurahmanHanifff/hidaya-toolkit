'use strict';

const { app, BrowserWindow, shell } = require('electron');
const { createServer } = require('../server');

let server;
let appOrigin;

function closeServer() {
  if (!server) return;
  const active = server;
  server = null;
  if (active.listening) active.close();
}

function isAppUrl(raw) {
  try { return new URL(raw).origin === appOrigin; }
  catch { return false; }
}

function openExternalSafely(raw) {
  try {
    const url = new URL(raw);
    if (['https:', 'http:', 'mailto:'].includes(url.protocol)) shell.openExternal(url.href);
  } catch { /* Ignore malformed or unsupported external URLs. */ }
}

async function openWindow() {
  server = createServer();
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(43821, '127.0.0.1', resolve);
  });
  const address = server.address();
  appOrigin = 'http://127.0.0.1:' + address.port;

  const window = new BrowserWindow({
    width:1440, height:940, minWidth:920, minHeight:680,
    show:false, backgroundColor:'#f6f4ee',
    title:"The Muslim's Companion", autoHideMenuBar:true,
    webPreferences:{ contextIsolation:true, nodeIntegration:false, sandbox:true }
  });
  window.once('ready-to-show', () => window.show());
  window.webContents.setWindowOpenHandler(({url}) => {
    if (!isAppUrl(url)) openExternalSafely(url);
    return {action:'deny'};
  });
  window.webContents.on('will-navigate', (event,url) => {
    if (!isAppUrl(url)) { event.preventDefault(); openExternalSafely(url); }
  });
  window.on('closed', () => { if (BrowserWindow.getAllWindows().length === 0) closeServer(); });
  await window.loadURL(appOrigin);
}

const hasSingleInstanceLock = app.requestSingleInstanceLock();
if (!hasSingleInstanceLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    const existing = BrowserWindow.getAllWindows()[0];
    if (existing) {
      if (existing.isMinimized()) existing.restore();
      existing.show();
      existing.focus();
    }
  });
  app.whenReady().then(async () => {
    app.setAppUserModelId('org.hidayatoolkit.companion');
    await openWindow();
    app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) openWindow(); });
  }).catch(error => {
    console.error("Unable to start The Muslim's Companion:", error);
    app.quit();
  });
  app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
  app.on('before-quit', closeServer);
}
