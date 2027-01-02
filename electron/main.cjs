'use strict';

const { app, BrowserWindow, Menu, dialog, shell } = require('electron');
const { createServer } = require('../server');

let server;
let appOrigin;
let mainWindow;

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

function installApplicationMenu() {
  const viewMenu = [
    { role: 'reload' },
    { role: 'forceReload' },
    { type: 'separator' },
    { role: 'zoomIn' },
    { role: 'zoomOut' },
    { role: 'resetZoom' },
    { type: 'separator' },
    { role: 'togglefullscreen' }
  ];
  if (!app.isPackaged) viewMenu.push({ type: 'separator' }, { role: 'toggleDevTools' });

  const template = [
    { label: 'File', submenu: [{ role: 'close' }, { type: 'separator' }, { role: 'quit' }] },
    { label: 'Edit', submenu: [
      { role: 'undo' }, { role: 'redo' }, { type: 'separator' },
      { role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { type: 'separator' },
      { role: 'selectAll' }
    ] },
    { label: 'View', submenu: viewMenu },
    { label: 'Help', submenu: [
      { label: 'Hidayah Toolkit on GitHub', click: () => openExternalSafely('https://github.com/AbdurahmanHanifff/hidaya-toolkit') },
      { label: 'Latest releases', click: () => openExternalSafely('https://github.com/AbdurahmanHanifff/hidaya-toolkit/releases') }
    ] }
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

async function openWindow() {
  if (mainWindow && !mainWindow.isDestroyed()) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.show();
    mainWindow.focus();
    return;
  }

  server = createServer();
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    // Keep this origin stable so localStorage and IndexedDB survive app restarts.\n    server.listen(43821, '127.0.0.1', resolve);
  });
  const address = server.address();
  appOrigin = 'http://127.0.0.1:' + address.port;

  const window = new BrowserWindow({
    width: 1440,
    height: 940,
    minWidth: 920,
    minHeight: 680,
    show: false,
    backgroundColor: '#f3f6f2',
    title: "The Muslim's Companion",
    autoHideMenuBar: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      devTools: !app.isPackaged
    }
  });
  mainWindow = window;
  window.once('ready-to-show', () => window.show());
  window.webContents.setWindowOpenHandler(({ url }) => {
    if (!isAppUrl(url)) openExternalSafely(url);
    return { action: 'deny' };
  });
  window.webContents.on('will-navigate', (event, url) => {
    if (!isAppUrl(url)) {
      event.preventDefault();
      openExternalSafely(url);
    }
  });
  window.on('closed', () => {
    if (mainWindow === window) mainWindow = null;
    if (BrowserWindow.getAllWindows().length === 0) closeServer();
  });
  try {
    await window.loadURL(appOrigin);
  } catch (error) {
    if (!window.isDestroyed()) window.destroy();
    closeServer();
    throw error;
  }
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
    installApplicationMenu();
    await openWindow();
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) openWindow();
    });
  }).catch(error => {
    console.error("Unable to start The Muslim's Companion:", error);
    const detail = error && error.code === 'EADDRINUSE'
      ? 'The local app port 43821 is already in use. Close the other application using it and try again. Your saved app data has not been changed.'
      : (error && error.message) || 'An unexpected startup error occurred.';
    dialog.showErrorBox("The Muslim's Companion could not start", detail);
    app.quit();
  });
  app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
  app.on('before-quit', closeServer);
}
