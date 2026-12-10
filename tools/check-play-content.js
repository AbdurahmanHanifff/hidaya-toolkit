#!/usr/bin/env node
'use strict';

// Do not create a distributable Play bundle while shipped content has unresolved rights.
const fs = require('node:fs');
const sources = require('../public/js/sources.js');
const data = fs.readFileSync(require('node:path').join(__dirname, '../public/hadith.js'), 'utf8');
const version = /\"version\":\"([^\"]+)\"/.exec(data);
const hadeeth = sources.entries.find(entry => entry.id === 'hadeethenc');
if (!version || !hadeeth || !hadeeth.name.includes('v' + version[1])) {
  console.error('Play bundle blocked: HadeethEnc dataset version and source registry do not match.');
  process.exit(1);
}
const blocked = sources.byStatus('review');
if (blocked.length) {
  console.error('Play bundle blocked: bundled content still requires rights review.');
  for (const entry of blocked) {
    console.error('- ' + entry.name + ' (' + entry.id + '): ' + entry.use);
    console.error('  Evidence: ' + entry.evidence);
  }
  process.exitCode = 1;
} else {
  console.log('Content-rights gate passed: no bundled source is marked for review.');
}
