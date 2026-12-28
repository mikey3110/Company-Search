# Company search

Search 600 made-up companies by name, former name or company number, with spelling mistakes allowed. Filter by state and status, and download the results or the full list as CSV.

**Live page:** https://mikey3110.github.io/Company-Search/

## Run it

No build step and no dependencies.

```
npm start      # serves the folder at http://localhost:8000 (needs Python)
npm test       # search tests (needs Node 20 or later)
```

## How it fits together

```
companies.csv ──► search.js ──► app.js ──► index.html + styles.css
  (the data)      parse, index,   events, cards,
                  match, rank     filters, URL, CSV
```

`search.js` never touches the page, so the tests run it directly against the real data.

One example: `vasundra chemcials`

1. The text is lower-cased and split into words. `Pvt`, `Ltd`, `Private` and `Limited` are set aside.
2. Each word is compared with every word found in company names. One mistake is allowed in words of 4–7 letters, two when the typed or matched word is longer. Words of three letters or fewer must be typed correctly. Swapped neighbouring letters count as one.
3. A company matches when every typed word is found in its current or former name ("India" and a half-typed suffix may be left unmatched).
4. Exact and prefix matches win. Misspelt matches appear only if there are none, and the page says so.
5. Ties go to active companies, then name, then incorporation date.

## Decisions

- **Static page, search in the browser.** 600 rows need no server. A register of millions would need a search service.
- **Own matching code instead of a fuzzy-search library.** The ranking rules (current name before former name, legal suffixes ignored) stay readable and testable.
- **Show identifying facts on every result.** Many companies share a name exactly, so number, state, date, capital and status are always visible, with a warning.
- **No guesses for company numbers that are far off.** A wrong company is worse than no company.

## Problems found and fixed

The first version passed its own tests. Claude then probed it with other queries and found:

| Problem | Fix |
|---|---|
| Searching "X India" could put "X (India)", a different company, first (8 names affected) | The name as written, brackets included, breaks the tie |
| `PTC100411` or `CIN U91543…` found nothing | Accept partial numbers and a "CIN" prefix |
| Adding "India" to a name without it found nothing | "India" lowers the rank but no longer rules a company out |
| Typing a state after the name was a dead end | Offer the same search with the state filter set |
| Results vanished while typing a full name (at "… P", "… L", "Pv", "Lt") | A half-typed suffix may match nothing |
| `vasudra`, `chemcal`, `logstic`, `zepirus` found nothing | Allow mistakes based on the longer word |
| `M/s …` and a CIN with the letter O for zero found nothing | Strip `M/s`; treat near-CIN text as a number |

## Limits

- A mistake in a word of three letters or fewer is not corrected.
- Words that sound alike but differ by more than two letters are not matched.
- The list is loaded in full by the browser.
