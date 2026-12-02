'use strict';
// Reversible, bounded entry-point additions; earlier preservation hashes stay valid.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const DIR = 'big-religious-history-20261202';
const subtitle = "We revisit humanity's sacred inheritance through archaeology, critical history, and research aided by AI, exploring how our ancestors understood the world and how we might learn to care for it.";
const previous = {
  'san-reader.html': 'Follow the argument. Read the conversation. Explore awakening, authority and repair through a connected research library.',
  'index.html': 'A theology-domain reader for authored pages and source notes, with local wikilinks only.'
};
const nav = '<a class="wiki-family-link" href="./' + DIR + '/index.html">Big Religious History</a>';
const latest = '<a class="wiki-family-link" href="./latest/index.html">Latest</a>';
const insertion = nav + '\n      ';
const cache = '&amp;bighistory=20261202';
const hiddenSubtitle = "const hero=$('.hero .hero-text');if(hero)hero.hidden=true;";
const visibleSubtitle = "const hero=$('.hero .hero-text');if(hero)hero.hidden=false;";
const banner = '<!-- theology-big-history-intro:start -->\n'
  + '    <section class="purpose-entry" aria-labelledby="big-history-entry-title">\n'
  + '      <p class="purpose-entry-kicker">New connected history</p>\n'
  + '      <h2 id="big-history-entry-title">Big Religious History</h2>\n'
  + '      <p class="purpose-entry-context">Explore 17 studies of Eden, childhood, ancient civilizations, personal revelation, Christian ethics, and humanity\'s search for a shared moral compass.</p>\n'
  + '      <a class="purpose-entry-link" href="./' + DIR + '/index.html">Read the overview and explore the studies</a>\n'
  + '    </section>\n'
  + '<!-- theology-big-history-intro:end -->\n';

function nameFor(html) {
  return html.includes('wiki-theme-san') ? 'san-reader.html' : 'index.html';
}

function integrate(html, name = nameFor(html)) {
  assert.ok(previous[name], 'Unknown reader');
  if (!html.includes(subtitle)) {
    assert.ok(html.includes(previous[name]), 'Unexpected previous subtitle');
    html = html.replace(previous[name], subtitle);
  }
  if (!html.includes(nav)) {
    assert.ok(html.includes(latest), 'Missing Latest navigation');
    html = html.replace(latest, insertion + latest);
  }
  if (!html.includes(banner)) {
    assert.ok(!html.includes('<!-- theology-big-history-intro:'), 'Malformed introduction');
    const anchor = '<!-- theology-purpose-intro:start -->';
    assert.ok(html.includes(anchor), 'Missing existing purpose entrance');
    html = html.replace(anchor, banner + anchor);
  }
  html = html.replace(/(\.\/assets\/js\/depth-tools\.js\?[^"']*)(["'])/g, (_, source, end) => source.includes(cache) ? source + end : source + cache + end);
  return html;
}

function stripIntegration(html, name = nameFor(html)) {
  if (html.includes(subtitle)) html = html.replace(subtitle, previous[name]);
  return html.replace(banner, '').replace(insertion, '').replaceAll(cache, '');
}

function integrateRuntime(source) {
  if (!source.includes(nav)) {
    assert.ok(source.includes(latest), 'Missing runtime Latest navigation');
    source = source.replace(latest, nav + latest);
  }
  if (!source.includes(visibleSubtitle)) {
    assert.ok(source.includes(hiddenSubtitle), 'Unexpected runtime subtitle visibility');
    source = source.replace(hiddenSubtitle, visibleSubtitle);
  }
  return source;
}

function stripRuntime(source) {
  return source.replace(nav, '').replace(visibleSubtitle, hiddenSubtitle);
}

if (require.main === module) {
  const wiki = path.dirname(__dirname);
  for (const name of Object.keys(previous)) {
    const file = path.join(wiki, name);
    const before = fs.readFileSync(file, 'utf8');
    fs.writeFileSync(file, integrate(before, name));
  }
  const runtime = path.join(wiki, 'assets/js/depth-tools.js');
  fs.writeFileSync(runtime, integrateRuntime(fs.readFileSync(runtime, 'utf8')));
  console.log('Big Religious History is linked from both reader entrances and the runtime menu.');
}
module.exports = {integrate, stripIntegration, integrateRuntime, stripRuntime, banner, nav, subtitle};
