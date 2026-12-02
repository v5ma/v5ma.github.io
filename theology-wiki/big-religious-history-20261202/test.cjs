'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const vm = require('node:vm');
const {execFileSync} = require('node:child_process');
const {findSections, excerpt, normalize} = require('./search.js');

const ROOT = __dirname;
const WIKI = path.dirname(ROOT);
const HUB = 'big-religious-history';
const read = name => fs.readFileSync(path.join(ROOT, name), 'utf8');
const hash = value => crypto.createHash('sha256').update(value).digest('hex');
const manifest = JSON.parse(read('manifest.json'));
const report = JSON.parse(read('build-report.json'));
const rows = JSON.parse(read('search-index.json'));
const known = new Set(JSON.parse(fs.readFileSync(path.join(WIKI, 'data/page-index.json'), 'utf8')).map(p => p.slug));
const outputFor = p => p.slug === HUB ? 'index.html' : p.slug + '.html';
const decode = value => value.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const ids = html => [...html.matchAll(/\bid="([^"]+)"/g)].map(m => decode(m[1]));

function checkTarget(href, from) {
  if (/^(?:mailto:|tel:)/.test(href)) return;
  const url = new URL(href, 'https://wiki.onlyonedevil.com/theology-wiki/big-religious-history-20261202/' + from);
  if (!['wiki.onlyonedevil.com', 'v5ma.github.io'].includes(url.hostname)) return;
  if (!url.pathname.startsWith('/theology-wiki/')) return;
  const target = path.join(WIKI, decodeURIComponent(url.pathname.slice('/theology-wiki/'.length)));
  assert.ok(target === WIKI || target.startsWith(WIKI + path.sep), 'Link leaves the wiki directory: ' + href);
  const resolved = url.pathname.endsWith('/') ? path.join(target, 'index.html') : target;
  assert.ok(fs.existsSync(resolved), from + ' links to a missing local target: ' + href);
  const readerQuery = url.searchParams.get('page');
  if (readerQuery !== null && ['san-reader.html', 'index.html'].includes(path.basename(resolved))) {
    assert.ok(known.has(readerQuery), from + ' has an unknown reader page: ' + readerQuery);
    return;
  }
  if (url.hash && /\.html$/.test(resolved)) {
    const fragment = decodeURIComponent(url.hash.slice(1));
    assert.ok(ids(fs.readFileSync(resolved, 'utf8')).includes(fragment), from + ' links to a missing anchor: ' + href);
  }
}

test('The edition contains exactly 17 substantive pages and one overview file', () => {
  assert.equal(manifest.pages.length, 17);
  assert.equal(new Set(manifest.pages.map(p => p.slug)).size, 17);
  assert.equal(manifest.pages.filter(p => p.slug === HUB).length, 1);
  const expected = manifest.pages.map(outputFor).sort();
  const actual = fs.readdirSync(ROOT).filter(name => name.endsWith('.html')).sort();
  assert.deepEqual(actual, expected);
  assert.equal(report.pages, 17);
  assert.equal(report.hub, 'index.html');
  for (const p of manifest.pages) {
    const html = read(outputFor(p));
    assert.equal((html.match(/<h1[ >]/g) || []).length, 1, p.slug + ' needs one page title');
    const article = html.match(/<article class="prose">([\s\S]*?)<\/article>/)?.[1];
    assert.ok(article, p.slug + ' lacks its article');
    assert.ok(article.replace(/<[^>]*>/g, ' ').split(/\s+/).filter(Boolean).length >= 600, p.slug + ' has a missing or abbreviated article');
    const anchors = ids(html);
    assert.equal(anchors.length, new Set(anchors).size, p.slug + ' repeats an HTML id');
    assert.ok(anchors.includes('main'));
    assert.ok(!/href="(?:\.\/)?big-religious-history\.html(?:["#?])/.test(html), p.slug + ' links to the duplicate overview filename');
  }
});

test('Source and output provenance matches the actual files', () => {
  assert.equal(report.manifestSha256, hash(read('manifest.json')));
  for (const p of manifest.pages) {
    const doc = report.docs.find(d => d.slug === p.slug);
    assert.ok(doc, 'Missing report entry for ' + p.slug);
    assert.equal(doc.sourceSha256, hash(read(p.source)));
    assert.equal(doc.sourceBytes, Buffer.byteLength(read(p.source)));
    assert.equal(doc.renderedSha256, hash(read(outputFor(p))));
    assert.ok(doc.words >= 600 && doc.readMinutes >= 1);
  }
  for (const output of report.outputs) {
    assert.equal(output.sha256, hash(read(output.path)), 'Output digest mismatch: ' + output.path);
    assert.equal(output.bytes, Buffer.byteLength(read(output.path)));
  }
  for (const asset of report.assets) assert.equal(asset.sha256, hash(read(asset.path)));
});

test('All local links, assets, reader queries, and fragment targets resolve', () => {
  for (const p of manifest.pages) {
    const name = outputFor(p);
    for (const match of read(name).matchAll(/\b(?:href|src)="([^"]+)"/g)) checkTarget(decode(match[1]), name);
  }
});

test('Every numeric citation reaches a unique bibliography entry', () => {
  for (const p of manifest.pages) {
    const html = read(outputFor(p));
    const anchors = ids(html);
    const citations = [...html.matchAll(/class="citation" href="#(ref-\d+)"/g)].map(m => m[1]);
    assert.ok(citations.length > 0, p.slug + ' has no rendered source citations');
    for (const citation of citations) assert.equal(anchors.filter(id => id === citation).length, 1, p.slug + ' has a missing or repeated ' + citation);
  }
});

test('The overview exposes all study groups without repeating a 17-item header', () => {
  const html = read('index.html');
  assert.ok(html.includes('id="series-search"') && html.includes('id="series-reading-paths"'));
  const header = html.match(/<header\b[\s\S]*?<\/header>/)?.[0] || '';
  assert.ok((header.match(/<a /g) || []).length < 17);
  for (const p of manifest.pages.filter(p => p.slug !== HUB)) {
    assert.ok(html.includes('href="' + outputFor(p) + '"'), 'Overview lacks ' + p.slug);
  }
  for (const group of report.groups) assert.ok(ids(html).includes(group.anchor));
  assert.ok(html.includes('role="status"') && html.includes('aria-live="polite"'));
  assert.ok(html.includes('<label for="query">') && html.includes('<label for="scope">'));
  assert.ok(html.includes('<noscript>'));
});

test('Search includes every study and every substantive source section', () => {
  assert.equal(rows.length, report.searchSections);
  assert.deepEqual([...new Set(rows.map(row => row.kind))].sort(), manifest.pages.map(p => p.slug).sort());
  for (const p of manifest.pages) {
    const source = read(p.source);
    const pageRows = rows.filter(row => row.kind === p.slug);
    assert.equal(pageRows.length, report.docs.find(d => d.slug === p.slug).sections);
    assert.ok(pageRows.some(row => row.heading === 'Introduction'));
    for (const heading of [...source.matchAll(/^## (.+)$/gm)].map(m => m[1].replace(/[*`|]/g, ''))) {
      assert.ok(pageRows.some(row => row.heading === heading), p.slug + ' search omits section ' + heading);
    }
    for (const row of pageRows) {
      assert.ok(row.text.trim().length > 0);
      checkTarget(row.url, 'index.html');
      const tailWord = row.text.match(/[A-Za-z]{8,}/g)?.at(-1);
      if (tailWord) assert.ok(findSections(rows, tailWord, p.slug).some(result => result.url === row.url), 'Search cannot retrieve a late-section word in ' + row.url);
    }
  }
  const context = {window: {}};
  vm.runInNewContext(read('search-data.js'), context, {timeout: 1000});
  assert.equal(JSON.stringify(context.window.BRH_SEARCH), JSON.stringify(rows));
});

test('Search handles multiple words, scoped queries, diacritics, and useful excerpts', () => {
  const example = [
    {title: 'One study', heading: 'A long section', kind: 'one', text: 'The first words. ' + 'A distant context. '.repeat(30) + 'Gobekli and moral responsibility appear at the end.', url: 'one.html#end'},
    {title: 'Second study', heading: 'A different subject', kind: 'two', text: 'Moral responsibility has another discussion.', url: 'two.html#other'}
  ];
  assert.equal(findSections(example, 'gobekli responsibility', '').length, 1);
  assert.equal(findSections(example, 'responsibility', 'two')[0].kind, 'two');
  assert.equal(findSections(example, 'gobekli', 'two').length, 0);
  assert.equal(findSections(example, '   ', '').length, 0);
  assert.equal(normalize('G\u00f6bekli'), 'gobekli');
  assert.ok(excerpt(example[0].text, 'Gobekli').includes('Gobekli'));
});

test('The reader runtime exposes the subtitle and retains reversible historical bytes', () => {
  const {integrateRuntime, stripRuntime, nav} = require('./entrypoints.cjs');
  const runtime = fs.readFileSync(path.join(WIKI, 'assets/js/depth-tools.js'), 'utf8');
  const original = stripRuntime(runtime);
  // Original runtime before the Big Religious History entry-point additions.
  assert.equal(hash(original), '9904d67d4f08c00fb1bad5f6e5ef829c6dc360fb95f412c73f24581023c063a2');
  assert.equal(integrateRuntime(original), runtime);
  assert.equal(integrateRuntime(runtime), runtime);
  assert.equal(stripRuntime(integrateRuntime(original)), original);
  const shell = runtime.match(/function shell\(\)\{[\s\S]*?\n\}/)?.[0];
  assert.ok(shell, 'Missing reader shell');
  const hero = {hidden: true};
  const strip = {innerHTML: '', setAttribute() {}};
  const title = {innerHTML: ''};
  vm.runInNewContext(shell + ';shell();', {
    $: selector => ({'.wiki-family-strip': strip, '.hero .hero-text': hero, '.hero h1': title})[selector],
    link: (slug, label) => label || slug
  }, {timeout: 1000});
  assert.equal(hero.hidden, false, 'The shell must not hide the main-page subtitle');
  assert.ok(strip.innerHTML.includes(nav), 'The runtime navigation must retain the new edition');
});

test('The deterministic check succeeds without modifying generated files', () => {
  const names = [...report.outputs.map(output => output.path), 'build-report.json'];
  const before = names.map(name => hash(read(name)));
  execFileSync(process.execPath, [path.join(ROOT, 'build.cjs'), '--check'], {cwd: ROOT, encoding: 'utf8'});
  assert.deepEqual(names.map(name => hash(read(name))), before);
});
