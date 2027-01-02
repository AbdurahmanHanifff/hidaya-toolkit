'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const css = fs.readFileSync(path.join(__dirname, '..', 'public', 'ui.css'), 'utf8');

test('premium design tokens override the legacy theme without changing app logic', () => {
  assert.match(css, /html:root\s*\{/);
  assert.match(css, /--ui-accent:\s*#[0-9a-f]{6}/i);
  assert.match(css, /--ui-radius:\s*\d+px/);
  assert.match(css, /--ui-shadow:/);
});

test('light, dark and system appearance modes have dedicated design tokens', () => {
  assert.match(css, /prefers-color-scheme:\s*dark/);
  assert.match(css, /html:root\[data-theme="dark"\]/);
  assert.match(css, /--bg:\s*#[0-9a-f]{6}/i);
});

test('wide landscape layouts provide a desktop application shell', () => {
  assert.match(css, /min-width:\s*900px/);
  assert.match(css, /orientation:\s*landscape/);
  assert.match(css, /html body \.bnav\s*\{/);
  assert.match(css, /html body #tab-home\.active\s*\{/);
  assert.match(css, /grid-template-columns:\s*minmax\(330px, 390px\)/);
});

test('compact screens retain responsive bottom navigation and safe-area spacing', () => {
  assert.match(css, /max-width:\s*699px/);
  assert.match(css, /env\(safe-area-inset-bottom/);
  assert.match(css, /html body \.bnav button/);
});

test('keyboard focus, reduced motion and forced-colour modes are covered', () => {
  assert.match(css, /button:focus-visible/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /forced-colors:\s*active/);
});
