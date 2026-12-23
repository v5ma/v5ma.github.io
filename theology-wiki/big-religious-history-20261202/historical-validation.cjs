'use strict';

// Undo this edition's bounded additions when checking frozen earlier receipts.
// The receipts keep their original hashes; current releases have separate tests.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {stripIntegration: stripBigHistory} = require('./entrypoints.cjs');
const {stripIntegration: stripContested} = require('../contested-inheritance/entrypoints.cjs');
const stripIntegration = (html,name) => stripBigHistory(stripContested(html),name);
const {render} = require('../latest/build.cjs');
// Keep these removals independent of the evolving edition manifest. Only the
// original 17 routes and the explicitly added source record belong here.
const editionHrefs = new Set([
  'index.html',
  'eden-childhood-and-responsibility.html',
  'gobekli-tepe-and-edens-neolithic-world.html',
  'from-garden-to-field.html',
  'animals-images-and-sacred-education.html',
  'adam-eve-and-mesopotamian-traditions.html',
  'eden-childhood-knowledge-and-original-sin.html',
  'mesopotamian-religion-and-human-responsibility.html',
  'indus-world-and-its-neighbors.html',
  'personal-apocalypse-and-spiritual-transformation.html',
  'collective-moral-compass.html',
  'greater-works-and-moral-fruit.html',
  'canon-conscience-and-revising-christianity.html',
  'kingdom-practice-and-resurrection-belief.html',
  'jesus-scripture-and-coming-son-of-man.html',
  'historical-memory-without-central-archive.html',
  'historical-jesus-criticism-and-teacher-hypothesis.html',
  'eden-childhood-and-greater-works-source-discussion.html'
].map(output => '../big-religious-history-20261202/' + output));
const contestedImport = "const {stripIntegration: stripContested} = require('../contested-inheritance/entrypoints.cjs');\n";
const latestImport = "const {stripIntegration: stripBigHistory} = require('../big-religious-history-20261202/entrypoints.cjs');\n";
const receiptImport = "const {stripIntegration: stripBigHistory, publicationBytes} = require('../big-religious-history-20261202/historical-validation.cjs');\n";

function latestManifests(root) {
  const source = fs.readFileSync(path.join(root, 'theology-wiki/latest/manifest.json'), 'utf8');
  const current = JSON.parse(source);
  assert.equal(source, JSON.stringify(current, null, 2) + '\n', 'Latest manifest formatting changed');
  const entries = current.entries.filter(entry => !editionHrefs.has(entry.href)
    && !entry.href.startsWith('../contested-inheritance/'));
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
    return bytes.toString('utf8').replace(contestedImport, '').replace(latestImport, '')
      .replace('stripBigHistory(stripContested(original), name)', 'original');
  }
  if (file.startsWith('theology-wiki/rppa-power-20261109/')) {
    const rel=path.basename(file);
    if (['build.cjs','index.html','rppa-battles-economic-power-and-gaza.html'].includes(rel)) {
      return require('../rppa-power-20261109/reading-additions.cjs').historicalBytes(rel,bytes.toString('utf8'));
    }
  }
  if (file === 'theology-wiki/rppa-power-20261109/test.cjs') {
    // This receipt also pins its own test, so reverse these exact bounded edits.
    return bytes.toString('utf8').replace(receiptImport, '')
      .replace("const p=u.startsWith('/theology-wiki/')?path.resolve(__dirname,'../..','.'+u.split(/[?#]/)[0]):path.resolve(__dirname,u.split(/[?#]/)[0])",'const p=path.resolve(__dirname,u.split(/[?#]/)[0])')
      .replace("hash(stripBigHistory(s,p).replace(tag,''))", "hash(s.replace(tag,''))")
      .replace("hash(publicationBytes(path.join(__dirname,'../..'),r.path))", "hash(fs.readFileSync(path.join(__dirname,'../..',r.path)))");
  }
  return bytes;
}

module.exports = {stripIntegration, publicationBytes};
