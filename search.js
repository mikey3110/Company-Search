// Search logic only: no DOM, so it runs the same in the browser and in Node tests.

const LEGAL = new Set(['private', 'limited', 'llp', 'opc']);
const ALIASES = { pvt: 'private', ltd: 'limited', pte: 'private' };
const MAX_QUERY_TOKENS = 12;

export function parseCSV(text) {
  const rows = [];
  let row = [], cell = '', quoted = false;
  text = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (c !== '\r') cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [header, ...body] = rows;
  return body.filter((r) => r.length === header.length)
    .map((r) => Object.fromEntries(header.map((h, i) => [h, r[i]])));
}

export function tokenize(s) {
  return s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/&/g, ' and ').replace(/['’.]/g, '')
    .split(/[^a-z0-9]+/).filter(Boolean)
    .map((t) => ALIASES[t] || t);
}

// The name as written, keeping brackets: "X (India)" and "X India" are different companies.
const asWritten = (s) => (s || '').toLowerCase().replace(/[.,]/g, '')
  .replace(/\bpvt\b/g, 'private').replace(/\bltd\b/g, 'limited').replace(/\s+/g, ' ').trim();

// Edit distance where swapping two neighbouring letters counts as one mistake.
export function distance(a, b) {
  let prev2 = null;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        cur[j] = Math.min(cur[j], prev2[j - 2] + 1);
      }
    }
    prev2 = prev;
    prev = cur;
  }
  return prev[b.length];
}

const allowedEdits = (len) => (len <= 3 ? 0 : len <= 7 ? 1 : 2);

// How well does one typed word match one word of a name? null = not at all.
function matchWord(q, w) {
  if (q === w) return { score: 1, typo: false };
  if (w.startsWith(q)) return { score: 0.9, typo: false };
  if (!allowedEdits(q.length)) return null;
  // The longer word sets the allowance: leaving letters out must not reduce it.
  let d = distance(q, w);
  if (d <= allowedEdits(Math.max(q.length, w.length))) return { score: 0.85 - 0.12 * d, typo: true };
  // A mistake in a word that is still being typed, e.g. "chmei" for "chemicals".
  if (q.length >= 5 && w.length > q.length) {
    d = Math.min(...[-1, 0, 1].map((k) => distance(q, w.slice(0, q.length + k))));
    if (d <= 1) return { score: 0.6, typo: true };
  }
  return null;
}

export function buildIndex(rows) {
  const vocab = new Set();
  const companies = rows.map((r) => {
    const names = [r.name, r.old_name].map((n, i) => {
      const all = tokenize(n || '');
      const words = all.filter((t) => !LEGAL.has(t));
      words.forEach((t) => vocab.add(t));
      return { words, legal: all.filter((t) => LEGAL.has(t)), written: asWritten(n), isOld: i === 1 };
    }).filter((n) => n.words.length);
    return { ...r, number: r.company_number.toUpperCase(), names };
  });
  const nameCounts = new Map();
  companies.forEach((c) => nameCounts.set(c.name, (nameCounts.get(c.name) || 0) + 1));
  companies.forEach((c) => { c.sameName = nameCounts.get(c.name) - 1; });
  return { companies, vocab: [...vocab] };
}

// "blue peak" -> "bluepeak", "bluepeaktrading" -> "bluepeak trading"
function repairSpacing(words, vocab) {
  const known = new Set(vocab);
  const out = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i], next = words[i + 1];
    if (next && !known.has(w) && known.has(w + next)) { out.push(w + next); i++; continue; }
    if (!known.has(w)) {
      const head = vocab.find((v) => v.length >= 3 && w.startsWith(v) && known.has(w.slice(v.length)));
      if (head) { out.push(head, w.slice(head.length)); continue; }
    }
    out.push(w);
  }
  return out;
}

// Splits what was typed into the words that identify a company and the legal suffix.
function readQuery(query, vocab) {
  let tokens = tokenize(query).slice(0, MAX_QUERY_TOKENS);
  const legal = [];
  tokens = tokens.filter((t, i) => {
    const inVocab = vocab.some((v) => v.startsWith(t));
    const isLegal = LEGAL.has(t)
      // half-typed or misspelt "private" / "limited"
      || (!inVocab && ['private', 'limited'].some((l) =>
        (i > 0 && l.startsWith(t)) || (t.length >= 5 && distance(t, l) <= 2)));
    if (isLegal) legal.push(['private', 'limited', 'llp', 'opc'].find((l) => l.startsWith(t)) || t);
    return !isLegal;
  });
  const words = repairSpacing(tokens, vocab);
  // "Bluepeak Trading P", "... Pv": the last letters may be the start of a legal suffix
  // still being typed, so they are allowed to match nothing.
  const last = query.toLowerCase().match(/[a-z]+$/)?.[0];
  const optional = words.length > 1 && last && words.at(-1) === last
    && ['private', 'limited', 'pvt', 'ltd'].some((l) => l.startsWith(last)) ? words.length - 1 : -1;
  return { words, legal, optional };
}

function asNumber(query) {
  const compact = query.replace(/^\s*cin\b[\s:]*/i, '').replace(/[\s\-./:]/g, '').toUpperCase();
  // Whole or partial: "100411", "PTC100411", "WB1991PTC", "U91543WB...". Names here have no digits.
  const looksLikeOne = /^[A-Z]{0,3}\d{4}[A-Z0-9]*$/.test(compact) || /^[LU]\d+[A-Z0-9]*$/.test(compact)
    // full length with a letter typed for a digit, e.g. "O" for zero
    || (/^[A-Z0-9]{18,24}$/.test(compact) && compact.replace(/\D/g, '').length >= 8);
  return looksLikeOne ? compact : null;
}

function searchNumber(index, number) {
  const hits = [];
  for (const c of index.companies) {
    if (c.number === number) hits.push({ company: c, score: 3, via: 'number', typo: false });
    else if (c.number.includes(number)) hits.push({ company: c, score: 2, via: 'number', typo: false });
  }
  if (hits.length || number.length < 18) return hits;
  for (const c of index.companies) {
    const d = distance(number, c.number);
    if (d <= 2) hits.push({ company: c, score: 1.5 - 0.1 * d, via: 'number', typo: true });
  }
  return hits;
}

function scoreName(q, name, matches) {
  const used = new Set();
  let total = 0, typo = false;
  const matched = [];
  for (let i = 0; i < q.words.length; i++) {
    let best = null, at = -1;
    name.words.forEach((w, j) => {
      const m = !used.has(j) && matches[i].get(w);
      if (m && (!best || m.score > best.score)) { best = m; at = j; }
    });
    if (!best) {
      // "India" is often added or left out from memory, so it must not rule a company out.
      const skippable = i === q.optional || (q.words[i] === 'india' && q.words.length > 1);
      if (!skippable) return null;
      total += 0.5;
      continue;
    }
    used.add(at);
    matched.push(name.words[at]);
    total += best.score;
    typo ||= best.typo;
  }
  let score = total / q.words.length;
  score += 0.1 * (used.size / name.words.length); // prefer names with nothing left over
  if (q.legal.length && q.legal.join() === name.legal.join()) score += 0.03;
  if (q.written === name.written) score += 0.05;
  if (name.isOld) score -= 0.07; // a current name beats an identical former name
  return { score, typo, matched };
}

/**
 * Returns { kind, hits, corrected }.
 * kind: 'all' (empty box) | 'generic' (only "pvt ltd") | 'number' | 'name'
 * hits are ranked best first. corrected is set when only misspelt matches exist.
 */
export function search(index, query) {
  const raw = query.trim().replace(/^m\s*\/\s*s\b\.?\s*/i, ''); // "M/s Bluepeak"
  if (!raw) {
    const hits = index.companies
      .map((company) => ({ company, score: 0, via: 'all', typo: false }))
      .sort((a, b) => a.company.name.localeCompare(b.company.name));
    return { kind: 'all', hits };
  }
  const number = asNumber(raw);
  if (number) return { kind: 'number', hits: sortHits(searchNumber(index, number)) };

  const q = { ...readQuery(raw, index.vocab), written: asWritten(raw) };
  if (!q.words.length) return { kind: q.legal.length ? 'generic' : 'name', hits: [] };

  const matches = q.words.map((word) => {
    const found = new Map();
    for (const w of index.vocab) {
      const m = matchWord(word, w);
      if (m) found.set(w, m);
    }
    return found;
  });

  let hits = [];
  for (const company of index.companies) {
    let best = null;
    for (const name of company.names) {
      const s = scoreName(q, name, matches);
      if (s && (!best || s.score > best.score)) best = { ...s, via: name.isOld ? 'old' : 'name' };
    }
    if (best) hits.push({ company, ...best });
  }

  // Guesses are only shown when nothing matches the spelling as typed.
  const exact = hits.filter((h) => !h.typo);
  let corrected;
  if (exact.length) hits = exact;
  sortHits(hits);
  if (!exact.length && hits.length) corrected = hits[0].matched.join(' ');
  return { kind: 'name', hits, corrected };
}

function sortHits(hits) {
  return hits.sort((a, b) => b.score - a.score
    || (b.company.status === 'Active') - (a.company.status === 'Active')
    || a.company.name.localeCompare(b.company.name)
    || a.company.incorporated.localeCompare(b.company.incorporated));
}

export function applyFilters(hits, { state, status }) {
  return hits.filter((h) => (!state || h.company.state === state)
    && (!status || h.company.status === status));
}

// When nothing matches: which single typed words would find something on their own?
export function suggestions(index, query) {
  const words = [...new Set(tokenize(query).filter((t) => t.length >= 4 && !LEGAL.has(t)))];
  return words.slice(0, MAX_QUERY_TOKENS)
    .map((word) => {
      const r = search(index, word);
      return { word: r.corrected || word, count: r.hits.length };
    })
    .filter((s) => s.count)
    .slice(0, 3);
}
