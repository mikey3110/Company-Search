import { parseCSV, buildIndex, search, applyFilters, suggestions, tokenize } from './search.js';

const PAGE = 20;
const $ = (id) => document.getElementById(id);
const input = $('q'), stateSelect = $('state'), statusSelect = $('status');
let index, shown = PAGE, current = [];

// All text goes in through textContent, never innerHTML, so typed input cannot inject markup.
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter((c) => c !== null && c !== false && c !== ''));
  return node;
}

const button = (text, onclick, className = 'link') => el('button', { type: 'button', className, onclick }, text);

const dateFormat = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const rupees = (n) => (n >= 1e7 ? `₹${+(n / 1e7).toFixed(2)} crore` : `₹${+(n / 1e5).toFixed(2)} lakh`);

// Marks the words of a name that the typed words matched.
function highlight(text, words) {
  return text.split(/(\s+)/).map((part) => {
    const [t] = tokenize(part);
    return t && words.includes(t) ? el('mark', {}, part) : part;
  });
}

function numberWithMatch(number, typed) {
  const q = typed.replace(/[\s\-./]/g, '').toUpperCase();
  const at = q ? number.indexOf(q) : -1;
  if (at < 0) return [number];
  return [number.slice(0, at), el('mark', {}, q), number.slice(at + q.length)];
}

function card({ company: c, via, matched = [] }) {
  const fact = (label, value) => el('div', {}, el('dt', {}, label), el('dd', {}, value));
  const copy = button('Copy', async () => {
    try {
      await navigator.clipboard.writeText(c.number);
      copy.textContent = 'Copied';
    } catch {
      copy.textContent = 'Select and copy';
    }
    setTimeout(() => { copy.textContent = 'Copy'; }, 1500);
  });
  copy.setAttribute('aria-label', `Copy company number of ${c.name}`);

  return el('li', { className: `card is-${c.status.toLowerCase().replace(/\s+/g, '-')}` },
    el('div', { className: 'card-head' },
      el('h2', {}, ...highlight(c.name, via === 'name' ? matched : [])),
      el('span', { className: `status status-${c.status.toLowerCase().replace(/\s+/g, '-')}` }, c.status)),
    c.old_name && el('p', { className: 'former' }, 'Formerly ', ...highlight(c.old_name, via === 'old' ? matched : []),
      via === 'old' && el('span', { className: 'tag' }, 'Matched on former name')),
    el('p', { className: 'number' }, el('span', {}, ...numberWithMatch(c.number, via === 'number' ? input.value : '')), copy),
    el('dl', {},
      fact('State', c.state),
      fact('Incorporated', dateFormat.format(new Date(c.incorporated))),
      fact('Paid-up capital', rupees(Number(c.paid_up_capital_inr)))),
    c.sameName > 0 && el('p', { className: 'twin' },
      `${c.sameName} other ${c.sameName === 1 ? 'company has' : 'companies have'} this exact name. Check the number, state and date.`));
}

function setQuery(value) {
  input.value = value;
  update();
  // Focusing on a touch screen would open the keyboard over the results.
  if (matchMedia('(pointer: fine)').matches) input.focus();
}

function clearFilters() {
  stateSelect.value = '';
  statusSelect.value = '';
  update();
}

// Each option shows how many of the current matches it would give.
function countOptions(select, field, hits) {
  const counts = {};
  hits.forEach((h) => { counts[h.company[field]] = (counts[h.company[field]] || 0) + 1; });
  [...select.options].slice(1).forEach((o) => { o.textContent = `${o.value} (${counts[o.value] || 0})`; });
}

function emptyState(result, filtered) {
  const title = (text) => el('h2', {}, text);
  if (result.kind === 'generic') {
    return [title('Add a distinctive part of the name'),
      el('p', {}, '“Private” and “Limited” appear in almost every company name. Type the words before them.')];
  }
  if (result.hits.length && !filtered.length) {
    const n = result.hits.length;
    return [title('No matches with these filters'),
      el('p', {}, `${n} ${n === 1 ? 'company matches' : 'companies match'} your search outside the selected state or status.`),
      button(`Show ${n === 1 ? 'it' : 'all ' + n}`, clearFilters, 'button primary')];
  }
  const inState = stateInQuery();
  const tries = result.kind === 'number' ? [] : suggestions(index, input.value);
  return [title('No company found'),
    el('p', { className: 'typed' }, `Nothing matches “${input.value.trim()}”.`),
    inState && el('p', {}, button(`Search “${inState.rest}” in ${inState.state} (${inState.count})`, () => {
      stateSelect.value = inState.state;
      statusSelect.value = '';
      setQuery(inState.rest);
    }, 'button primary')),
    tries.length > 0 && el('p', {}, 'Search one word instead: ',
      ...tries.map((s) => button(`${s.word} (${s.count})`, () => setQuery(s.word), 'chip'))),
    el('ul', {},
      el('li', {}, result.kind === 'number'
        ? 'Check the company number. It has 21 characters. You can also type just the last 6 digits.'
        : 'Use one or two distinctive words from the name.'),
      el('li', {}, 'Try the company’s former name, or its company number.'),
      el('li', {}, 'This demo holds 600 companies, so a real company may not be in it.')),
    button('Clear search', () => { clearFilters(); setQuery(''); }, 'button')];
}

// People often type the state after the name. Offer it as a filter instead.
function stateInQuery() {
  const typed = input.value.trim();
  for (const { value } of [...stateSelect.options].slice(1)) {
    const at = typed.toLowerCase().indexOf(value.toLowerCase());
    if (at < 0) continue;
    const rest = (typed.slice(0, at) + typed.slice(at + value.length)).replace(/[\s,]+/g, ' ').trim();
    const count = rest && applyFilters(search(index, rest).hits, { state: value }).length;
    if (count) return { state: value, rest, count };
  }
  return null;
}

function renderList() {
  $('results').replaceChildren(...current.slice(0, shown).map(card));
  const left = current.length - shown;
  $('more').hidden = left <= 0;
  $('more').textContent = `Show ${Math.min(PAGE, left)} more (${left} left)`;
}

function update() {
  shown = PAGE;
  const filters = { state: stateSelect.value, status: statusSelect.value };
  const result = search(index, input.value);
  current = applyFilters(result.hits, filters);

  countOptions(stateSelect, 'state', applyFilters(result.hits, { status: filters.status }));
  countOptions(statusSelect, 'status', applyFilters(result.hits, { state: filters.state }));
  const filtering = Boolean(filters.state || filters.status);
  $('clear').hidden = !filtering;
  $('export').hidden = !current.length || current.length === index.companies.length;
  $('export').textContent = `These results (CSV)`;

  const noun = current.length === 1 ? 'company' : 'companies';
  $('count').textContent = !current.length ? '0 matches'
    : result.kind === 'all' ? `${current.length} ${noun}${filtering ? '' : ', A to Z'}`
      : `${current.length} ${noun} found`;

  const notice = $('notice');
  if (!current.length) notice.replaceChildren(el('div', { className: 'empty' }, ...emptyState(result, current)));
  else if (result.corrected) {
    notice.replaceChildren(el('p', { className: 'guess' },
      'No exact match. Showing the closest spelling: ', el('strong', {}, result.corrected)));
  } else if (current[0].via === 'number' && result.hits[0].typo) {
    notice.replaceChildren(el('p', { className: 'guess' },
      'No company has that number. These numbers are very close, so check them carefully.'));
  } else notice.replaceChildren();

  $('examples').hidden = input.value.trim() !== '';
  renderList();
  saveToURL(filters);
}

function saveToURL({ state, status }) {
  const params = new URLSearchParams();
  if (input.value.trim()) params.set('q', input.value.trim());
  if (state) params.set('state', state);
  if (status) params.set('status', status);
  const query = params.toString();
  history.replaceState(null, '', query ? `?${query}` : location.pathname);
}

function readURL() {
  const params = new URLSearchParams(location.search);
  input.value = (params.get('q') || '').slice(0, input.maxLength);
  for (const [select, key] of [[stateSelect, 'state'], [statusSelect, 'status']]) {
    select.value = params.get(key) || '';
    if (select.selectedIndex < 0) select.value = '';
  }
}

function exportResults() {
  const columns = ['company_number', 'name', 'old_name', 'state', 'incorporated', 'status', 'paid_up_capital_inr'];
  const quote = (v) => (/[",\r\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  const csv = [columns, ...current.map((h) => columns.map((k) => h.company[k]))]
    .map((row) => row.map(quote).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' }));
  el('a', { href: url, download: 'company-search-results.csv' }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Examples are picked from the data, so they keep working if the list changes.
function showExamples() {
  const { companies } = index;
  const renamed = companies.find((c) => c.old_name && !companies.some((o) => o.name === c.old_name));
  const shared = companies.find((c) => c.sameName >= 3);
  const examples = [
    shared && ['A shared name', shared.name],
    renamed && ['A former name', renamed.old_name],
    ['A misspelling', 'vasundra chemcials'],
    ['A number', companies[0].number],
  ].filter(Boolean);
  $('examples').replaceChildren('Try: ',
    ...examples.map(([label, q]) => Object.assign(button(label, () => setQuery(q), 'chip'), { title: q })));
}

async function start() {
  try {
    const response = await fetch('companies.csv');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    index = buildIndex(parseCSV(await response.text()));
    if (!index.companies.length) throw new Error('empty list');
  } catch {
    $('count').textContent = '';
    $('notice').replaceChildren(el('div', { className: 'empty' },
      el('h2', {}, 'The company list did not load'),
      el('p', {}, 'Check your connection and try again.'),
      button('Try again', () => location.reload(), 'button primary')));
    return;
  }

  for (const [select, field] of [[stateSelect, 'state'], [statusSelect, 'status']]) {
    [...new Set(index.companies.map((c) => c[field]))].sort()
      .forEach((v) => select.add(new Option(v, v)));
    select.disabled = false;
    select.addEventListener('change', update);
  }
  input.disabled = false;
  input.addEventListener('input', update);
  $('form').addEventListener('submit', (e) => { e.preventDefault(); input.blur(); });
  $('clear').addEventListener('click', clearFilters);
  $('export').addEventListener('click', exportResults);
  $('more').addEventListener('click', () => { shown += PAGE; renderList(); });

  showExamples();
  readURL();
  update();
  // Focusing on a touch screen would open the keyboard over the page.
  if (matchMedia('(pointer: fine)').matches) input.focus();
}

start();
