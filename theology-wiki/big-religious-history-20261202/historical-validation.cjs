'use strict';

// Undo this edition's bounded additions when checking frozen earlier receipts.
// The receipts keep their original hashes; current releases have separate tests.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {stripIntegration} = require('./entrypoints.cjs');
const {render} = require('../latest/build.cjs');
const edition = require('./manifest.json');
const editionHrefs = new Set(edition.pages.map(page => '../big-religious-history-20261202/' + page.output));
const latestImport = "const {stripIntegration: stripBigHistory} = require('../big-religious-history-20261202/entrypoints.cjs');\n";
const receiptImport = "const {stripIntegration: stripBigHistory, publicationBytes} = require('../big-religious-history-20261202/historical-validation.cjs');\n";

function latestManifests(root) {
  const source = fs.readFileSync(path.join(root, 'theology-wiki/latest/manifest.json'), 'utf8');
  const current = JSON.parse(source);
  assert.equal(source, JSON.stringify(current, null, 2) + '\n', 'Latest manifest formatting changed');
  const entries = current.entries.filter(entry => !editionHrefs.has(entry.href));
  assert.equal(current.entries.length - entries.length, edition.pages.length, 'Expected one Latest entry for each new study');
  return {current, previous: {...current, entries}};
}

function publicationBytes(root, file) {
  const bytes = fs.readFileSync(path.join(root, file));
  if (file === 'theology-wiki/index.html' || file === 'theology-wiki/san-reader.html') {
    return stripIntegration(bytes.toString('utf8'), path.basename(file));
  }
  if (file === 'theology-wiki/latest/manifest.json') {
    return JSON.stringify(latestManifests(root).previous, null, 2) + '\n';
  }
  if (file === 'theology-wiki/latest/index.html') {
    const {current, previous} = latestManifests(root);
    assert.equal(bytes.toString('utf8'), render(current), 'Current Latest HTML differs from its manifest');
    return render(previous);
  }
  if (file === 'theology-wiki/latest/test.cjs') {
    return bytes.toString('utf8').replace(latestImport, '').replace('stripBigHistory(original, name)', 'original');
  }
  if (file === 'theology-wiki/rppa-power-20261109/test.cjs') {
    // This receipt also pins its own test, so reverse these three exact edits.
    return bytes.toString('utf8').replace(receiptImport, '')
      .replace("hash(stripBigHistory(s,p).replace(tag,''))", "hash(s.replace(tag,''))")
      .replace("hash(publicationBytes(path.join(__dirname,'../..'),r.path))", "hash(fs.readFileSync(path.join(__dirname,'../..',r.path)))");
  }
  return bytes;
}

module.exports = {stripIntegration, publicationBytes};
