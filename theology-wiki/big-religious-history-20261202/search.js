(function (global) {
  'use strict';

  function normalize(value) {
    return String(value).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  }

  function terms(query) {
    return [...new Set(normalize(query).split(/\s+/).map(word => word.replace(/^["']+|["']+$/g, '')).filter(Boolean))];
  }

  function findSections(rows, query, scope) {
    const words = terms(query);
    if (!words.length) return [];
    return rows.map((row, index) => {
      if (scope && row.kind !== scope) return null;
      const title = normalize(row.title);
      const heading = normalize(row.heading);
      const body = normalize(row.text);
      const all = title + ' ' + heading + ' ' + body;
      if (!words.every(word => all.includes(word))) return null;
      const score = words.reduce((value, word) => value + (heading.includes(word) ? 4 : 0) + (title.includes(word) ? 2 : 0) + (body.includes(word) ? 1 : 0), 0);
      return {row, score, index};
    }).filter(Boolean).sort((a, b) => b.score - a.score || a.index - b.index).map(match => match.row);
  }

  function excerpt(text, query, length = 300) {
    const value = String(text);
    if (value.length <= length) return value;
    const folded = normalize(value);
    const positions = terms(query).map(term => folded.indexOf(term)).filter(position => position >= 0);
    let start = positions.length ? Math.max(0, Math.min(...positions) - 65) : 0;
    if (start) {
      const boundary = value.indexOf(' ', start);
      if (boundary >= start && boundary < start + 30) start = boundary + 1;
    }
    let end = Math.min(value.length, start + length);
    if (end < value.length) {
      const boundary = value.lastIndexOf(' ', end);
      if (boundary > end - 30) end = boundary;
    }
    return (start ? '...' : '') + value.slice(start, end) + (end < value.length ? '...' : '');
  }

  if (typeof module === 'object' && module.exports) module.exports = {normalize, terms, findSections, excerpt};
  if (!global || !global.document) return;
  const document = global.document;
  const query = document.getElementById('query');
  const scope = document.getElementById('scope');
  const form = document.getElementById('search-form');
  const reset = document.getElementById('reset');
  const status = document.getElementById('search-status');
  const output = document.getElementById('search-results');
  const more = document.getElementById('more-results');
  if (!query || !scope || !form || !reset || !status || !output || !more) return;
  const rows = Array.isArray(global.BRH_SEARCH) ? global.BRH_SEARCH : [];
  const batchSize = 30;
  let matches = [];
  let shown = 0;
  let timer;

  function updateAddress() {
    if (!global.history || !global.location) return;
    const url = new URL(global.location.href);
    if (query.value.trim()) url.searchParams.set('q', query.value.trim());
    else url.searchParams.delete('q');
    if (scope.value) url.searchParams.set('study', scope.value);
    else url.searchParams.delete('study');
    try { global.history.replaceState(null, '', url); } catch (_) { /* File previews can restrict history updates. */ }
  }

  function showNext() {
    const end = Math.min(shown + batchSize, matches.length);
    for (const row of matches.slice(shown, end)) {
      const article = document.createElement('article');
      article.className = 'result';
      const meta = document.createElement('p');
      meta.className = 'meta';
      meta.textContent = (row.pageKind === 'source' ? 'Source record / ' : '') + row.title;
      const heading = document.createElement('h3');
      const anchor = document.createElement('a');
      anchor.href = row.url;
      anchor.textContent = row.heading;
      heading.append(anchor);
      const description = document.createElement('p');
      description.textContent = excerpt(row.text, query.value);
      article.append(meta, heading, description);
      output.append(article);
    }
    shown = end;
    more.hidden = shown >= matches.length;
    status.textContent = matches.length === 0
      ? 'No sections match these words. Try fewer words or choose all pages.'
      : matches.length + ' matching section' + (matches.length === 1 ? '' : 's') + (shown < matches.length ? '. Showing ' + shown + '.' : '.');
  }

  function run() {
    global.clearTimeout(timer);
    output.replaceChildren();
    shown = 0;
    more.hidden = true;
    updateAddress();
    if (!terms(query.value).length) {
      matches = [];
      status.textContent = 'Enter words to search this collection.';
      return;
    }
    matches = findSections(rows, query.value, scope.value);
    showNext();
  }

  form.addEventListener('submit', event => { event.preventDefault(); run(); });
  query.addEventListener('input', () => { global.clearTimeout(timer); timer = global.setTimeout(run, 120); });
  scope.addEventListener('change', run);
  more.addEventListener('click', showNext);
  reset.addEventListener('click', () => { query.value = ''; scope.value = ''; run(); query.focus(); });
  if (global.location) {
    const params = new URL(global.location.href).searchParams;
    query.value = params.get('q') || '';
    const initialScope = params.get('study') || '';
    scope.value = rows.some(row => row.kind === initialScope) ? initialScope : '';
  }
  run();
})(typeof window !== 'undefined' ? window : globalThis);
