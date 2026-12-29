# Chat transcript: Company Search project

Messages between the user and Claude Code. Actions are listed by their short description; tool output is left out.

## User

Act as a senior frontend engineer and JavaScript developer. Build a complete, professional, responsive Company Search application based on the requirements below.

## 1. Project objective

Build a company search page that searches through a dataset of 600 fictional companies.

Users should be able to find a company even when:
- They enter an incorrect spelling.
- They search using an old company name.
- They search using a company registration number.
- Multiple companies have similar or identical names.

The application should make it easy to identify the correct company, filter results, and understand when no results are found.

## 2. Strict technology stack

Use ONLY the following technologies:

- HTML5 – index.html
- CSS3 – styles.css
- Vanilla JavaScript ES modules.
- app.js – interface and application logic.
- search.js – CSV parsing, matching, scoring and ranking.
- companies.csv – supplied dataset of 600 fictional companies.
- Node.js 20+ – automated tests.
- Node.js built-in test runner – `node --test test.mjs`.
- Python HTTP server – local development.
- GitHub Pages – deployment.

IMPORTANT:
- Do not use React, Vue, Angular or other frameworks.
- Do not use Tailwind or Bootstrap.
- Do not use Fuse.js or any fuzzy-search library.
- Do not use external UI libraries.
- Implement typo-tolerant search logic yourself using plain JavaScript.
- Do not introduce unnecessary dependencies.

## 3. Required project structure

Create the following structure:

company-search/
├── index.html
├── styles.css
├── app.js
├── search.js
├── companies.csv
├── test.mjs
├── package.json
└── README.md

Keep the code modular, readable and maintainable.

## 4. CSV data handling

Use the supplied companies.csv file as the actual source of company records.

Load the CSV directly in the browser using JavaScript.

Requirements:
- Correctly parse CSV headers and rows.
- Handle commas inside quoted values.
- Handle escaped quotation marks.
- Handle empty fields.
- Do not hardcode company records.
- Do not modify or replace the supplied dataset.
- Support all 600 company records.

Expected fields:
- company_number
- name
- old_name
- state
- incorporated
- status
- paid_up_capital_inr

Validate and normalize the data where appropriate.

## 5. Search implementation

Implement a custom typo-tolerant search engine in search.js.

Search must support:

1. Current company name.
2. Previous company name.
3. Company registration number.

Implement your own matching and ranking logic using suitable JavaScript techniques, such as:
- Case-insensitive matching.
- Whitespace normalization.
- Token-based matching.
- Substring matching.
- Edit distance / Levenshtein distance.
- Partial word matching.
- Relevance scoring.

Ranking requirements:
- Exact company number matches should rank highest.
- Exact current company name matches should rank very highly.
- Exact previous company name matches should be recognized.
- Prefix and substring matches should rank appropriately.
- Small spelling mistakes should still return relevant companies.
- Avoid irrelevant results where possible.

Make the search responsive and efficient for 600 records.

Keep search parsing, matching, scoring and ranking inside search.js.

## 6. User interface

Create a clean, modern, professional company search interface.

The interface should contain:

### Header
- Application name: Company Search.
- Short description explaining what users can search.

### Search section
- Large search input.
- Placeholder: "Search by company name, old name or company number..."
- Clear search button.
- Helpful indication that spelling mistakes are supported.

### Filters
- State dropdown.
- Company status dropdown.
- Both filters must work together with search.
- Include an option to show all states and statuses.

### Search results
Each company result should clearly display:
- Current company name.
- Previous company name, if available.
- Company number.
- State.
- Company status.
- Incorporation date.
- Paid-up capital.

Make similar company names easy to distinguish.

### Result information
Display:
- Total number of matching results.
- Current search query.
- Appropriate result count.

### Empty state
When no results match:
- Clearly display "No companies found".
- Suggest checking spelling.
- Suggest searching by company number or previous name.
- Allow users to clear filters and search again.

### Loading and error handling
- Display a loading indication while loading CSV data.
- Display a useful error if the CSV cannot be loaded.
- Handle invalid or missing data gracefully.

## 7. Design requirements

Use a professional business-oriented visual design.

Design direction:
- Clean and minimal.
- White or light background.
- Dark navy or charcoal typography.
- Subtle borders and shadows.
- Good spacing.
- Clear visual hierarchy.
- Professional status indicators.
- Responsive layout for desktop, tablet and mobile.

Avoid:
- Excessive animations.
- Unnecessary gradients.
- Overly colorful elements.
- Complicated navigation.
- Unnecessary dashboard features.

The application should feel like a real company information search tool.

## 8. Automated tests

Use Node.js built-in test runner.

Create test.mjs and test the actual search.js implementation.

Include tests for:

1. Exact company name matching.
2. Case-insensitive search.
3. Company number matching.
4. Previous company name matching.
5. Typo-tolerant matching.
6. Partial company name matching.
7. Ranking of exact matches above weaker matches.
8. State filtering.
9. Status filtering.
10. Combined state and status filtering.
11. Empty search handling.
12. No-result handling.
13. CSV parsing with quoted commas and escaped quotes.

Do not just write placeholder tests. Tests must execute against the actual application logic.

Use Node.js ES modules and ensure the tests can run with:

node --test test.mjs

## 9. Running locally

Configure package.json with a start script.

The application should be runnable using:

npm start

Use Python's built-in HTTP server on port 8000.

For example, configure the npm start script to execute:

python -m http.server 8000

The application should then be available at:

http://localhost:8000

Also document the alternative command:

python -m http.server 8000

## 10. GitHub Pages deployment

Prepare the application for GitHub Pages.

Requirements:
- Use relative file paths.
- Ensure JavaScript ES modules work correctly.
- Ensure companies.csv loads correctly after deployment.
- Do not depend on a backend server.
- Provide clear GitHub Pages deployment instructions in README.md.

## 11. Code quality requirements

- Separate interface logic from search logic.
- Use meaningful function and variable names.
- Write reusable functions.
- Add comments where the logic is not immediately obvious.
- Avoid duplicated code.
- Avoid unnecessary abstractions.
- Do not use inline JavaScript in HTML.
- Ensure the application works without a build process.
- Ensure there are no console errors.
- Ensure all search and filtering features work together.

## 12. Expected output

Generate the complete contents of every project file:

1. index.html
2. styles.css
3. app.js
4. search.js
5. test.mjs
6. package.json
7. README.md

The supplied companies.csv must remain unchanged.

Do not omit any file.
Do not provide pseudocode.
Do not leave TODO comments or unfinished functions.
Do not replace working implementations with placeholders.

Before finishing:
- Review the complete implementation.
- Check imports and exports.
- Verify the search logic and ranking.
- Verify that the tests are meaningful and executable.
- Ensure GitHub Pages compatibility.

If you have access to a coding workspace, create the files directly in the project directory instead of only printing code.

If you cannot create files directly, provide each complete file in a separate clearly labelled code block.

Build this as a straightforward, reliable and polished internship assignment. Prioritize correctness, usability and maintainability over unnecessary complexity.

## Claude

> *Action: Inspect project folder and tool versions*

> *Action: Profile the supplied company dataset*

> *Action: Create project folder and copy dataset unchanged*

> *Action: Write search.js*

> *Action: Write app.js*

> *Action: Write index.html*

> *Action: Write styles.css*

> *Action: Write test.mjs*

> *Action: Write package.json*

> *Action: Run tests and probe search relevance on real data*

> *Action: Investigate the failing ranking case*

> *Action: Fix ranking and common-word handling, rerun tests*

The search code is written and all 27 tests pass. Next I'm writing the README, then checking the app on a local server and in a real browser.

> *Action: Write README.md*

> *Action: Check whether port 8000 is already in use*

> *Action: Start local server on port 8000*

> *Action: Check served files and content types*

No browser extension, so I'll smoke-test `app.js` in Node with a small stand-in for the page, and leave the visual check to you.

> *Action: Smoke-test interface logic and verify dataset unchanged*

> *Action: List any leftover local server processes*

My earlier port check had left a server of my own running (PID 12748), so I'm stopping it. I'm also fixing a bug where short company-number prefixes such as `U63` found nothing.

> *Action: Stop my leftover server and confirm port is free*

> *Action: Fix short number prefix search and rerun tests*

> *Action: Start the server alone for verification*

> *Action: Request pages and identify the server process*

> *Action: Confirm the server has stopped*

I built the app in `Desktop\Project\company-search\` with all the files you listed. All 28 tests pass, and `npm start` serves it at `http://localhost:8000`.

**What it does**
- Searches current names, previous names and company numbers, including partial and misspelled input.
- Combines the state and status filters with the search.
- Shows 30 results at a time with a "Show more" button, plus loading, error and "No companies found" states.

The dataset has many duplicate names (424 unique names across 600 companies), so each result shows its company number, state and incorporation date.

**Not checked in a real browser**
I haven't seen the layout, mobile view or browser console. I ran `app.js` in Node against a stand-in page, where loading, filtering, reset and retry after a failed load worked. Please check it yourself:
1. Run `npm start` inside `company-search` and open the page.
2. Search `manthn logistics`, then choose Telangana and Active.
3. Search `zzzz` and use the reset button on the empty screen.
4. Narrow the window to phone width and check the console (F12) for errors.

**Before you publish to GitHub**
- **Don't push from your current Git repository.** It is rooted at `C:\Users\dasar`, your whole home folder, so pushing it could publish personal files. Follow the README, which creates a separate repository inside `company-search`. I haven't committed or pushed anything.
- **You may already have a version of this.** `Desktop\filesureproject` has files with the same names. I didn't change it, so check which one you mean to submit.

**Known limit:** a misspelling combined with a missing space, such as `bluepekinfra`, finds nothing. The README says so.

Your `companies.csv` is unchanged, and the copy in the project is identical to it. I stopped the test servers, so port 8000 is free.

## User

no need i can pulisht and put it on github no worries

## Claude

Sounds good, the publishing is yours. When you do it, run `git init` inside `company-search` as the README shows, and do a quick browser check first, since I couldn't. Good luck with the internship assignment!

## User

create an md file of this chat

## Claude

> *Action: Locate this session's transcript file*

> *Action: Export this chat to a Markdown file*
