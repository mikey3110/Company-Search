import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseCSV, buildIndex, search, applyFilters } from './search.js';

const rows = parseCSV(readFileSync(new URL('./companies.csv', import.meta.url), 'utf8'));
const index = buildIndex(rows);
const find = (q) => search(index, q);
const ids = (r) => r.hits.map((h) => h.company.company_number);

// Simple, repeatable typos in the longest word of a name.
const typos = {
  dropped: (w) => w.slice(0, 3) + w.slice(4),
  doubled: (w) => w.slice(0, 3) + w[2] + w.slice(3),
  swapped: (w) => w.slice(0, 2) + w[3] + w[2] + w.slice(4),
  wrong: (w) => w.slice(0, 3) + 'x' + w.slice(4),
};
const misspell = (name, fn) => {
  const longest = name.split(' ').filter((w) => !/^(Private|Limited|Pvt|Ltd)$/.test(w))
    .sort((a, b) => b.length - a.length)[0];
  return name.replace(longest, fn(longest));
};

test('loads all 600 companies', () => assert.equal(rows.length, 600));

test('every current name finds its company, top of the list', () => {
  for (const r of rows) {
    const { hits } = find(r.name);
    const top = hits.filter((h) => h.score === hits[0].score).map((h) => h.company.name);
    assert.ok(top.includes(r.name), r.name);
    assert.ok(ids({ hits }).includes(r.company_number), r.name);
  }
});

test('every old name finds its company', () => {
  for (const r of rows.filter((x) => x.old_name)) {
    assert.ok(ids(find(r.old_name)).includes(r.company_number), r.old_name);
  }
});

test('every number finds exactly one company: full, lower case, spaced, last 6 digits', () => {
  for (const r of rows) {
    const n = r.company_number;
    for (const q of [n, n.toLowerCase(), `${n.slice(0, 6)} ${n.slice(6)}`, n.slice(-6)]) {
      assert.equal(ids(find(q))[0], n, q);
    }
  }
});

for (const [label, fn] of Object.entries(typos)) {
  test(`finds every company with a ${label} letter`, () => {
    const missed = rows.filter((r) => !ids(find(misspell(r.name, fn))).includes(r.company_number));
    assert.deepEqual(missed.map((r) => misspell(r.name, fn)), []);
  });
}

test('short forms, punctuation and spacing', () => {
  const target = rows.find((r) => r.name === 'Bluepeak Trading Private Limited').company_number;
  for (const q of ['bluepeak trading pvt ltd', 'BLUEPEAK TRADING PVT. LTD.', 'blue peak trading',
    'bluepeaktrading', 'Bluepeak Trading Pri', 'bluepeak tradng privte limted', 'trading bluepeak']) {
    assert.ok(ids(find(q)).includes(target), q);
  }
});

test('a current name ranks above the same text used as a former name', () => {
  const names = new Set(rows.map((r) => r.name));
  for (const r of rows.filter((x) => names.has(x.old_name))) {
    assert.equal(find(r.old_name).hits[0].via, 'name', r.old_name);
  }
});

test('nonsense, symbols and very long input return nothing without failing', () => {
  for (const q of ['qwxzv plomk', '!!!', '<script>alert(1)</script>', 'z'.repeat(5000),
    'bluepeak '.repeat(300) + 'qqqq', 'U99999ZZ9999ZZZ999999']) {
    assert.equal(find(q).hits.length, 0, q.slice(0, 40));
  }
});

test('empty, suffix-only and filtered searches', () => {
  assert.equal(find('   ').hits.length, 600);
  assert.equal(find('pvt ltd').kind, 'generic');
  const hits = applyFilters(find('chemicals').hits, { state: 'Delhi', status: 'Active' });
  assert.ok(hits.length > 0);
  assert.ok(hits.every((h) => h.company.state === 'Delhi' && h.company.status === 'Active'));
});

// The next tests each cover a bug found by probing the first version.
test('"India" and "(India)" twins: the name as typed comes first', () => {
  for (const r of rows) assert.equal(find(r.name).hits[0].company.name, r.name);
});

test('partial numbers from the middle or end, with or without "CIN"', () => {
  for (const q of ['PTC100411', 'WB1991PTC', 'CIN U91543WB1991PTC100411', 'cin: U91543WB1991PTC100411']) {
    assert.ok(ids(find(q)).includes('U91543WB1991PTC100411'), q);
  }
  assert.equal(ids(find('WB1991PTC')).length, 2); // two companies share this part
});

test('adding "India" from memory does not hide a company', () => {
  assert.ok(find('Quillon Textiles India').hits.length >= find('Quillon Textiles').hits.filter((h) => h.company.name.includes('India')).length);
  for (const r of rows.filter((x) => !x.name.includes('India'))) {
    assert.ok(ids(find(`${r.name} India`)).includes(r.company_number), r.name);
  }
});

test('results do not disappear while a full name is being typed', () => {
  for (const r of rows) {
    for (const name of [r.name, r.name.replace('Private', 'Pvt').replace('Limited', 'Ltd')]) {
      for (let i = 3; i <= name.length; i++) {
        assert.ok(ids(find(name.slice(0, i))).includes(r.company_number), name.slice(0, i));
      }
    }
  }
});

test('heavier typos, "M/s" and a mistyped number', () => {
  for (const [q, word] of [['vasudra', 'Vasundhra'], ['chemcal', 'Chemicals'], ['logstic', 'Logistics'],
    ['zepirus', 'Zephyrus'], ['agor', 'Agro'], ['infrra', 'Infra'], ['girnr', 'Girnar']]) {
    assert.ok(find(q).hits.some((h) => h.company.name.includes(word)), q);
  }
  assert.ok(find('vasudra chemcal').hits[0].company.name.startsWith('Vasundhra Chemicals'));
  assert.ok(find('M/s Bluepeak Trading').hits.length);
  assert.equal(ids(find('U6O241UP2023PTC100000'))[0], 'U63241UP2023PTC100000');
  assert.ok(find('U6').hits.length);
});
