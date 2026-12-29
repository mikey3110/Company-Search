# Question about the tech stack

Exported by script from the saved Claude Code session `61a49e55`. Message text is copied as saved. Tool calls are listed by short description; tool output and internal reasoning are left out. Personal email addresses are replaced with `[email removed]` (0 replaced).

## User

what tech stack did we use

## Claude

> *Action (Bash): List tracked files and read project manifests*

The project is a static web page with **no framework, no build step and no dependencies**:

| Layer | What's used |
|---|---|
| Page | HTML (`index.html`) and CSS (`styles.css`) |
| Logic | Plain JavaScript ES modules: `app.js` for the interface, `search.js` for parsing, matching and ranking |
| Data | `companies.csv` (600 made-up companies), loaded and searched in the browser |
| Search | Our own typo-tolerant matching code, not a fuzzy-search library |
| Tests | Node's built-in test runner (`node --test test.mjs`), Node 20 or later |
| Local server | `python -m http.server 8000`, run with `npm start` |
| Hosting | [Live page on GitHub Pages](https://mikey3110.github.io/Company-Search/) |

There's no backend or database because 600 rows are small enough to search in the browser. A register with millions of companies would need a search service.
