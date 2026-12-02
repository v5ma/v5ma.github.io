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
const SOURCE_RECORD = 'eden-childhood-and-greater-works-source-discussion';
const read = name => fs.readFileSync(path.join(ROOT, name), 'utf8');
const hash = value => crypto.createHash('sha256').update(value).digest('hex');
const manifest = JSON.parse(read('manifest.json'));
const report = JSON.parse(read('build-report.json'));
const rows = JSON.parse(read('search-index.json'));
const known = new Set(JSON.parse(fs.readFileSync(path.join(WIKI, 'data/page-index.json'), 'utf8')).map(p => p.slug));
const outputFor = p => p.slug === HUB ? 'index.html' : p.slug + '.html';
const kindFor = p => p.kind || (p.slug === HUB ? 'overview' : 'study');
const decode = value => value.replace(/&(amp|quot|#39|lt|gt);/g, (_, entity) => ({amp: '&', quot: '"', '#39': "'", lt: '<', gt: '>'}[entity]));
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

test('The edition contains an overview, 16 studies, and one distinct source record', () => {
  assert.equal(manifest.pages.length, 18);
  assert.equal(new Set(manifest.pages.map(p => p.slug)).size, 18);
  assert.equal(manifest.pages.filter(p => p.slug === HUB).length, 1);
  assert.equal(manifest.pages.filter(p => kindFor(p) === 'study').length, 16);
  assert.deepEqual(manifest.pages.filter(p => kindFor(p) === 'source').map(p => p.slug), [SOURCE_RECORD]);
  const expected = manifest.pages.map(outputFor).sort();
  const actual = fs.readdirSync(ROOT).filter(name => name.endsWith('.html')).sort();
  assert.deepEqual(actual, expected);
  assert.equal(report.pages, 18);
  assert.equal(report.studies, 16);
  assert.equal(report.overviews, 1);
  assert.equal(report.sourceRecords, 1);
  assert.equal(report.hub, 'index.html');
  for (const p of manifest.pages) {
    const html = read(outputFor(p));
    assert.equal((html.match(/<h1[ >]/g) || []).length, 1, p.slug + ' needs one page title');
    const article = html.match(/<article class="prose">([\s\S]*?)<\/article>/)?.[1];
    assert.ok(article, p.slug + ' lacks its article');
    const minimumWords = kindFor(p) === 'source' ? 1 : 600;
    assert.ok(article.replace(/<[^>]*>/g, ' ').split(/\s+/).filter(Boolean).length >= minimumWords, p.slug + ' has a missing or abbreviated article');
    assert.ok(html.includes('data-page-kind="' + kindFor(p) + '"'));
    assert.equal(html.includes('<meta name="theology-page-kind" content="source">'), kindFor(p) === 'source');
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
    assert.equal(doc.kind, kindFor(p));
    assert.ok(doc.words >= (kindFor(p) === 'source' ? 1 : 600) && doc.readMinutes >= 1);
  }
  for (const output of report.outputs) {
    assert.equal(output.sha256, hash(read(output.path)), 'Output digest mismatch: ' + output.path);
    assert.equal(output.bytes, Buffer.byteLength(read(output.path)));
  }
  for (const asset of report.assets) assert.equal(asset.sha256, hash(read(asset.path)));
  assert.equal(report.sourceRecordRegister.path, 'source-discussion.json');
  assert.equal(report.sourceRecordRegister.sha256, hash(read('source-discussion.json')));
  assert.equal(report.sourceRecordRegister.bytes, Buffer.byteLength(read('source-discussion.json')));
});

test('All local links, assets, reader queries, and fragment targets resolve', () => {
  for (const p of manifest.pages) {
    const name = outputFor(p);
    for (const match of read(name).matchAll(/\b(?:href|src)="([^"]+)"/g)) checkTarget(decode(match[1]), name);
  }
});

test('Studies have historical citations and every rendered citation resolves', () => {
  for (const p of manifest.pages) {
    const html = read(outputFor(p));
    const anchors = ids(html);
    const citations = [...html.matchAll(/class="citation" href="#(ref-\d+)"/g)].map(m => m[1]);
    if (kindFor(p) !== 'source') assert.ok(citations.length > 0, p.slug + ' has no rendered source citations');
    for (const citation of citations) assert.equal(anchors.filter(id => id === citation).length, 1, p.slug + ' has a missing or repeated ' + citation);
  }
});

test('The overview keeps 16 study cards separate from its source record', () => {
  const html = read('index.html');
  assert.ok(html.includes('id="series-search"') && html.includes('id="series-reading-paths"'));
  const header = html.match(/<header\b[\s\S]*?<\/header>/)?.[0] || '';
  assert.ok((header.match(/<a /g) || []).length < manifest.pages.length);
  const studyCards = html.slice(html.indexOf('<section class="reading-paths" id="series-reading-paths"'), html.indexOf('<section class="reading-paths" id="series-source-records"'));
  assert.equal((studyCards.match(/<article class="card">/g) || []).length, 16);
  assert.ok(!studyCards.includes('href="' + SOURCE_RECORD + '.html"'));
  assert.ok(html.includes('Browse 16 connected studies'));
  assert.ok(html.includes('Search all 18 pages'));
  assert.ok(ids(html).includes('series-source-records'));
  assert.deepEqual(report.groups.flatMap(group => group.pages).sort(), manifest.pages.filter(p => kindFor(p) === 'study').map(p => p.slug).sort());
  for (const p of manifest.pages.filter(p => p.slug !== HUB)) {
    assert.ok(html.includes('href="' + outputFor(p) + '"'), 'Overview lacks ' + p.slug);
  }
  for (const group of report.groups) assert.ok(ids(html).includes(group.anchor));
  assert.ok(html.includes('role="status"') && html.includes('aria-live="polite"'));
  assert.ok(html.includes('<label for="query">') && html.includes('<label for="scope">'));
  assert.ok(html.includes('<noscript>'));
});

test('Search includes all 18 pages and every source section', () => {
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
      assert.equal(row.pageKind, kindFor(p));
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

test('Source-record quotations preserve the independent excerpt register and attribution', () => {
  const registry = JSON.parse(read('source-discussion.json'));
  assert.equal(registry.schema, 1);
  assert.ok(typeof registry.author === 'string' && registry.author.trim());
  assert.ok(Array.isArray(registry.excerpts) && registry.excerpts.length > 0);
  assert.equal(new Set(registry.excerpts.map(excerpt => excerpt.id)).size, registry.excerpts.length);
  const page = manifest.pages.find(p => p.slug === SOURCE_RECORD);
  const source = read(page.source);
  const html = read(outputFor(page));
  const quotations = [...html.matchAll(/<blockquote class="source-quotation"><p>([\s\S]*?)<\/p><\/blockquote>/g)];
  assert.deepEqual(quotations.map(match => decode(match[1])), registry.excerpts.map(excerpt => excerpt.text));
  assert.deepEqual([...source.matchAll(/^> (.+)$/gm)].map(match => match[1]), registry.excerpts.map(excerpt => excerpt.text));
  let previousOrder = 0;
  let previousQuoteEnd = html.indexOf('<article class="prose">');
  for (const [index, excerpt] of registry.excerpts.entries()) {
    assert.ok(typeof excerpt.id === 'string' && excerpt.id.trim());
    assert.equal(excerpt.author, registry.author);
    assert.ok(Number.isInteger(excerpt.messageOrder) && excerpt.messageOrder >= previousOrder && excerpt.messageOrder > 0);
    assert.ok(typeof excerpt.text === 'string' && excerpt.text.length > 0);
    assert.ok(typeof excerpt.selection === 'string' && excerpt.selection.trim());
    const attribution = decode(html.slice(previousQuoteEnd, quotations[index].index).replace(/<[^>]*>/g, ' '));
    assert.ok(attribution.includes(excerpt.author), 'Missing attribution for ' + excerpt.id);
    previousOrder = excerpt.messageOrder;
    previousQuoteEnd = quotations[index].index + quotations[index][0].length;
  }
  assert.ok(html.includes('href="source-discussion.json"'));
});

test('Discovery and connections identify the attributed discussion as a source record', () => {
  const context = {window: {}};
  vm.runInNewContext(fs.readFileSync(path.join(WIKI, 'discover/data.js'), 'utf8'), context);
  const id = 'static:big-religious-history-20261202/' + SOURCE_RECORD + '.html';
  const discovery = context.window.THEOLOGY_DISCOVERY.pages.find(page => page.id === id);
  assert.ok(discovery, 'Source record is missing from discovery');
  assert.equal(discovery.type, 'discussion');
  assert.equal(discovery.topic, 'Source discussion');
  const {expandGraph} = require('../../scripts/theology-connectivity-artifact.cjs');
  const graph = expandGraph(JSON.parse(fs.readFileSync(path.join(WIKI, 'connections/data.json'), 'utf8')));
  const source = graph.pages.find(page => page.id === id);
  assert.ok(source, 'Source record is missing from the connection graph');
  assert.equal(source.kind, 'Source record');
  for (const page of graph.pages) for (const connection of page.links) {
    for (const evidence of connection.evidence) if (evidence.endpoint === id && evidence.matchedTerms) {
      assert.equal(evidence.sourceContext, "Attributed source discussion; quotations record the author's proposals, not independent verification.");
    }
  }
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
