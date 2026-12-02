'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {createRenderer} = require('../beast-mammon-jubilee-20261125/build.cjs');

const ROOT = __dirname;
const WIKI = path.dirname(ROOT);
const HUB = 'big-religious-history';
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hash = value => crypto.createHash('sha256').update(value).digest('hex');
const slugify = value => value.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const pageHref = slug => slug === HUB ? 'index.html' : slug + '.html';
const link = (label, href, attrs = '') => '<a href="' + esc(href) + '"' + attrs + '>' + esc(label) + '</a>';

function normalizeBibliography(source) {
  const start = source.search(/^## Sources and access notes\s*$/m);
  if (start < 0) return source;
  return source.slice(0, start) + source.slice(start).replace(/^\[(\d+)\]\s+/gm, '$1. ');
}

function renderSourceRecord(renderer, source) {
  const quotations = [];
  const prepared = source.replace(/^> (.+)$/gm, (_, text) => {
    const token = 'BRH_SOURCE_QUOTE_' + quotations.length + '_TOKEN';
    if (source.includes(token)) throw Error('Reserved source quotation marker in the source record.');
    quotations.push({token, text});
    return '\n' + token + '\n';
  });
  const rendered = renderer.render(normalizeBibliography(prepared));
  for (const {token, text} of quotations) {
    const marker = '<p>' + token + '</p>';
    if (!rendered.html.includes(marker)) throw Error('Source quotation did not render as a separate paragraph.');
    rendered.html = rendered.html.replace(marker, () => '<blockquote class="source-quotation"><p>' + esc(text) + '</p></blockquote>');
    for (const section of rendered.sections) section.text = section.text.split(token).join(text);
  }
  return rendered;
}

function plainText(value) {
  return value
    .replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, target, label) => label || target)
    .replace(/\[([^\]]+)\]\([^\s]+\)/g, '$1')
    .replace(/[*`|]/g, '')
    .replace(/\s+/g, ' ').trim();
}

function groupPages(pages) {
  const groups = [];
  for (const page of pages.filter(p => p.kind === 'study')) {
    let group = groups.find(g => g.label === page.group);
    if (!group) {
      const base = 'series-group-' + slugify(page.group);
      let id = base;
      for (let n = 2; groups.some(g => g.id === id); n++) id = base + '-' + n;
      group = {label: page.group, id, pages: []};
      groups.push(group);
    }
    group.pages.push(page);
  }
  return groups;
}

function prepare() {
  const manifestRaw = fs.readFileSync(path.join(ROOT, 'manifest.json'), 'utf8');
  const cfg = JSON.parse(manifestRaw);
  if (!Array.isArray(cfg.pages) || cfg.pages.length !== 18) throw Error('This edition must contain an overview, 16 studies, and one source record.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(cfg.publicationDate || '')) throw Error('A publicationDate in YYYY-MM-DD form is required.');
  const pages = cfg.pages.map(p => ({...p, kind: p.kind || (p.slug === HUB ? 'overview' : 'study'), navLabel: p.navLabel || p.title, group: p.group || 'Connected studies'}));
  const newPages = new Set(pages.map(p => p.slug));
  if (newPages.size !== pages.length || !newPages.has(HUB)) throw Error('Page slugs must be unique and include the Big Religious History hub.');
  if (pages.filter(p => p.kind === 'overview').length !== 1 || pages.find(p => p.slug === HUB).kind !== 'overview'
      || pages.filter(p => p.kind === 'study').length !== 16 || pages.filter(p => p.kind === 'source').length !== 1) {
    throw Error('The overview, 16 studies, and source record must retain distinct page kinds.');
  }
  for (const p of pages) {
    if (!/^[a-z0-9-]+$/.test(p.slug)) throw Error('Unsafe page slug: ' + p.slug);
    if (typeof p.title !== 'string' || !p.title || typeof p.summary !== 'string') throw Error('Each page needs a title and summary: ' + p.slug);
    if (typeof p.source !== 'string' || !/^sources\/[a-z0-9-]+\.md$/.test(p.source)) throw Error('Unsafe source path: ' + p.source);
    if (typeof p.group !== 'string' || typeof p.navLabel !== 'string') throw Error('Page group and navigation label must be strings: ' + p.slug);
    if (p.output && p.output !== pageHref(p.slug)) throw Error('Unexpected output path: ' + p.output);
  }
  const known = new Set(JSON.parse(fs.readFileSync(path.join(WIKI, 'data/page-index.json'), 'utf8')).map(p => p.slug));
  const groups = groupPages(pages);
  const sourcePages = pages.filter(p => p.kind === 'source');
  const studyCount = pages.filter(p => p.kind === 'study').length;
  const sourceRecordRegister = fs.readFileSync(path.join(ROOT, 'source-discussion.json'), 'utf8');
  const docs = [];
  const outputs = {};
  const search = [];
  const allWikilinks = new Set();
  const hubPage = pages.find(p => p.slug === HUB);

  for (const p of pages) {
    const raw = fs.readFileSync(path.join(ROOT, p.source), 'utf8');
    const source = raw.replace(/\r\n/g, '\n');
    const title = source.match(/^# (.+)$/m)?.[1];
    if (title !== p.title) throw Error('Source title does not match manifest for ' + p.slug + ': ' + title);
    const renderer = createRenderer(known, newPages);
    const rendered = p.kind === 'source' ? renderSourceRecord(renderer, source) : renderer.render(normalizeBibliography(source));
    rendered.html = rendered.html.replace(/href="(?:\.\/)?big-religious-history\.html([#?][^"]*)?"/g, (_, suffix) => 'href="index.html' + (suffix || '') + '"');
    for (const target of renderer.wikilinks) allWikilinks.add(target);
    const words = plainText(source).split(/\s+/).filter(Boolean).length;
    docs.push({...p, rendered, words, readMinutes: Math.max(1, Math.ceil(words / 220)), sourceSha256: hash(raw), sourceBytes: Buffer.byteLength(raw)});
    for (const section of rendered.sections) {
      search.push({title: p.title, kind: p.slug, pageKind: p.kind, group: p.group, heading: plainText(section.heading), url: pageHref(p.slug) + '#' + section.anchor, text: plainText(section.text)});
    }
  }

  const nav = current => '<nav class="series-nav" aria-label="Big Religious History navigation">'
    + link('Overview', 'index.html', current.slug === HUB ? ' aria-current="page"' : '')
    + groups.map(group => link(group.label, 'index.html#' + group.id, current.group === group.label && current.slug !== HUB ? ' class="active-group"' : '')).join('')
    + link('Source record', 'index.html#series-source-records', current.kind === 'source' ? ' class="active-group"' : '')
    + link('Search', 'index.html#series-search') + '</nav>';

  const cards = '<section class="reading-paths" id="series-reading-paths" aria-labelledby="reading-paths-title">'
    + '<h2 id="reading-paths-title">Explore the connected studies</h2>'
    + '<p class="section-intro">Follow a theme or open a study on its own. Each article connects its proposal to sources and related work in the Theology Wiki.</p>'
    + groups.map(group => '<section class="study-group" id="' + group.id + '" aria-labelledby="' + group.id + '-title">'
      + '<h3 id="' + group.id + '-title">' + esc(group.label) + '</h3><div class="cards">'
      + group.pages.map(p => {
        const doc = docs.find(d => d.slug === p.slug);
        return '<article class="card"><h4>' + link(doc.title, pageHref(doc.slug)) + '</h4><p>' + esc(doc.summary) + '</p><p class="meta">' + doc.readMinutes + ' minute read</p></article>';
      }).join('') + '</div></section>').join('') + '</section>';

  const sourceCards = '<section class="reading-paths" id="series-source-records" aria-labelledby="source-records-title">'
    + '<h2 id="source-records-title">Source record</h2>'
    + '<p class="section-intro">Read selected words from the discussion behind these studies, with attribution and separate editorial context.</p><div class="cards">'
    + sourcePages.map(p => {
      const doc = docs.find(d => d.slug === p.slug);
      return '<article class="card"><h3>' + link(doc.title, pageHref(doc.slug)) + '</h3><p>' + esc(doc.summary) + '</p><p class="meta">Source record / ' + doc.readMinutes + ' minute read</p></article>';
    }).join('') + '</div></section>';

  const searchUI = '<section class="search" id="series-search" aria-labelledby="search-title"><h2 id="search-title">Search all ' + pages.length + ' pages</h2>'
    + '<form id="search-form" role="search"><div class="query-field"><label for="query">Search words</label>'
    + '<input type="search" id="query" name="q" placeholder="Eden, greater works, or Teacher of Righteousness" autocomplete="off" aria-describedby="search-help"></div>'
    + '<div class="scope-field"><label for="scope">Page</label><select id="scope" name="study"><option value="">All pages</option>'
    + '<option value="' + HUB + '">' + esc(hubPage.navLabel) + '</option>'
    + groups.map(group => '<optgroup label="' + esc(group.label) + '">' + group.pages.map(p => '<option value="' + p.slug + '">' + esc(p.navLabel) + '</option>').join('') + '</optgroup>').join('')
    + '<optgroup label="Source record">' + sourcePages.map(p => '<option value="' + p.slug + '">' + esc(p.navLabel) + '</option>').join('') + '</optgroup>'
    + '</select></div><button type="submit">Search</button><button type="button" id="reset" class="secondary">Clear</button></form>'
    + '<p id="search-help" class="meta">Search covers the full text of every section. All entered words must match; the words can appear in any order.</p>'
    + '<p id="search-status" role="status" aria-live="polite">Enter words to search this collection.</p><div id="search-results"></div>'
    + '<button type="button" id="more-results" class="secondary" hidden>Show more results</button>'
    + '<noscript><p>Search requires JavaScript. All pages remain available through the links above.</p></noscript></section>';

  function shell(doc, body) {
    return '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
      + '<meta name="description" content="' + esc(doc.summary) + '"><title>' + esc(doc.title) + ' | Theology Wiki</title>'
      + (doc.kind === 'source' ? '<meta name="theology-page-kind" content="source">' : '')
      + '<link rel="stylesheet" href="series.css"></head><body data-page-kind="' + doc.kind + '"><a class="skip" href="#main">Skip to content</a>'
      + '<header class="site-header"><div class="header-inner"><p class="eyebrow">THEOLOGY WIKI / BIG RELIGIOUS HISTORY' + (doc.kind === 'source' ? ' / SOURCE RECORD' : '') + '</p>'
      + '<nav class="wiki-nav" aria-label="Theology Wiki navigation">' + link('Theology Wiki', '../san-reader.html?page=home') + link('All topics', '../discover/index.html') + '</nav>'
      + '<h1>' + esc(doc.title) + '</h1><p class="lede">' + esc(doc.summary) + '</p>' + nav(doc) + '</div></header>'
      + '<main id="main">' + body + '</main>'
      + '<footer><p>' + (doc.kind === 'source'
        ? 'Selected quotations from Micah Blumberg\'s source discussion, with editorial framing and links to the developed studies.'
        : 'Developed from Micah Blumberg\'s arguments with AI assistance. Primary texts, historical interpretation, and contemporary ethical proposals are identified in the studies.') + '</p>'
      + '<p>' + link('Big Religious History', 'index.html') + ' <span aria-hidden="true">/</span> ' + link('Theology Wiki', '../san-reader.html?page=home') + '</p></footer>'
      + (doc.slug === HUB ? '<script src="search-data.js"></script><script src="search.js"></script>' : '') + '</body></html>\n';
  }

  const studySequence = docs.filter(doc => doc.kind !== 'source');
  docs.forEach(doc => {
    const isHub = doc.slug === HUB;
    const isSource = doc.kind === 'source';
    const index = studySequence.indexOf(doc);
    const headings = doc.rendered.headings.filter(h => h.level === 2);
    const toc = headings.length ? '<details class="contents"' + (isHub ? '' : ' open') + '><summary>' + (isSource ? 'In this source record' : 'In this study') + '</summary><ol>'
      + headings.map(h => '<li>' + link(plainText(h.title), '#' + h.id) + '</li>').join('') + '</ol></details>' : '';
    const previous = index > 0 ? studySequence[index - 1] : null;
    const next = index >= 0 && index + 1 < studySequence.length ? studySequence[index + 1] : null;
    const sequence = isSource ? '<nav class="sequence" aria-label="Continue reading">' + link('Read the connected studies', 'index.html#series-reading-paths') + link('Return to the overview', 'index.html') + '</nav>'
      : '<nav class="sequence" aria-label="Continue reading">'
      + (previous ? link('Previous: ' + previous.navLabel, pageHref(previous.slug)) : link('Browse the studies', 'index.html#series-reading-paths'))
      + (next ? link('Next: ' + next.navLabel, pageHref(next.slug)) : link('Return to the overview', 'index.html')) + '</nav>';
    const intro = '<p class="edition"><time datetime="' + cfg.publicationDate + '">' + cfg.publicationDate + '</time> <span aria-hidden="true">/</span> '
      + doc.readMinutes + ' minute read <span aria-hidden="true">/</span> ' + link('Source text', doc.source)
      + (isSource ? ' <span aria-hidden="true">/</span> ' + link('Excerpt register', 'source-discussion.json') : '') + '</p>';
    const hubLinks = isHub ? '<nav class="hub-shortcuts" aria-label="Choose how to read">' + link('Browse ' + studyCount + ' connected studies', '#series-reading-paths') + link('Read the source discussion', '#series-source-records') + link('Search every section', '#series-search') + '</nav>' : '';
    outputs[pageHref(doc.slug)] = shell(doc, intro + hubLinks + toc + '<article class="prose">' + doc.rendered.html + '</article>' + (isHub ? cards + sourceCards + searchUI : sequence));
  });

  outputs['search-index.json'] = JSON.stringify(search, null, 2) + '\n';
  outputs['search-data.js'] = 'window.BRH_SEARCH=' + JSON.stringify(search).replace(/</g, '\\u003c') + ';\n';
  outputs['build-report.json'] = JSON.stringify({
    schema: 1,
    date: cfg.publicationDate,
    pages: docs.length,
    studies: studyCount,
    overviews: 1,
    sourceRecords: sourcePages.length,
    hub: 'index.html',
    searchSections: search.length,
    manifestSha256: hash(manifestRaw),
    sourceRecordRegister: {path: 'source-discussion.json', sha256: hash(sourceRecordRegister), bytes: Buffer.byteLength(sourceRecordRegister)},
    wikilinks: [...allWikilinks].sort(),
    groups: groups.map(group => ({label: group.label, anchor: group.id, pages: group.pages.map(p => p.slug)})),
    docs: docs.map(doc => ({slug: doc.slug, title: doc.title, kind: doc.kind, group: doc.group, source: doc.source, output: pageHref(doc.slug), sourceSha256: doc.sourceSha256, sourceBytes: doc.sourceBytes, words: doc.words, readMinutes: doc.readMinutes, sections: doc.rendered.sections.length, renderedSha256: hash(outputs[pageHref(doc.slug)])})),
    assets: ['series.css', 'search.js'].map(name => ({path: name, sha256: hash(fs.readFileSync(path.join(ROOT, name)))})),
    outputs: Object.entries(outputs).map(([name, value]) => ({path: name, bytes: Buffer.byteLength(value), sha256: hash(value)}))
  }, null, 2) + '\n';
  return {outputs, docs, search};
}

function build(check = false) {
  const {outputs, docs, search} = prepare();
  const stale = [];
  for (const [name, value] of Object.entries(outputs)) {
    const target = path.join(ROOT, name);
    if (check) {
      if (!fs.existsSync(target) || fs.readFileSync(target, 'utf8') !== value) stale.push(name);
    } else fs.writeFileSync(target, value, 'utf8');
  }
  if (stale.length) throw Error('Generated files are missing or stale: ' + stale.join(', '));
  if (fs.existsSync(path.join(ROOT, HUB + '.html'))) throw Error('The overview must be index.html; remove the duplicate big-religious-history.html output.');
  return {pages: docs.length, searchSections: search.length, outputs: Object.keys(outputs).length, check};
}

if (require.main === module) console.log(JSON.stringify(build(process.argv.includes('--check')), null, 2));
module.exports = {build, prepare, pageHref, normalizeBibliography, renderSourceRecord};
