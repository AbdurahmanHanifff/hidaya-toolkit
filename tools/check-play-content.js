#!/usr/bin/env node
'use strict';

// Do not create a distributable Play bundle while shipped content has unresolved rights.
const sources = require('../public/js/sources.js');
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
