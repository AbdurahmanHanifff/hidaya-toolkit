'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { createServer } = require('../server');

test('desktop server exposes the responsive design system and application shell', async (t) => {
  const server = createServer();
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const address = server.address();
  const base = 'http://127.0.0.1:' + address.port;

  const [home, stylesheet] = await Promise.all([
    fetch(base + '/'),
    fetch(base + '/ui.css')
  ]);
  assert.equal(home.status, 200);
  assert.match(await home.text(), /href="\/ui\.css"/);
  assert.equal(stylesheet.status, 200);
  assert.match(stylesheet.headers.get('content-type'), /text\/css/);
  const css = await stylesheet.text();
  assert.match(css, /@media \(min-width:\s*900px\)/);
  assert.match(css, /html body \.bnav::before/);
  assert.match(css, /html body #tab-home\.active/);
});

test('desktop server rejects paths outside the explicit asset allowlist', async (t) => {
  const server = createServer();
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const response = await fetch('http://127.0.0.1:' + server.address().port + '/../../server.js');
  assert.equal(response.status, 404);
});

test('Electron renderer is isolated from Node and external navigation is denied', async () => {
  const fs = require('node:fs');
  const source = fs.readFileSync(require('node:path').join(__dirname, '..', 'electron', 'main.cjs'), 'utf8');
  assert.match(source, /contextIsolation:\s*true/);
  assert.match(source, /nodeIntegration:\s*false/);
  assert.match(source, /sandbox:\s*true/);
  assert.match(source, /requestSingleInstanceLock/);
  assert.match(source, /setWindowOpenHandler/);
  assert.match(source, /will-navigate/);
  const workflow = fs.readFileSync(require('node:path').join(__dirname, '..', '.github', 'workflows', 'windows-desktop.yml'), 'utf8');
  assert.match(workflow, /pull_request:/);
  assert.match(workflow, /workflow_run:/);
  assert.match(workflow, /npm run build:win/);
  assert.match(source, /listen\\(43821, '127\\.0\\.0\\.1'/);
  assert.match(source, /Menu\.buildFromTemplate/);
  assert.match(source, /role: 'zoomIn'/);
  assert.match(source, /devTools: !app\.isPackaged/);
  assert.match(source, /backgroundColor: '#f3f6f2'/);
  assert.match(source, /autoHideMenuBar: false/);
});
