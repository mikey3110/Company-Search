# Video preparation and this export (saved while still running)

Exported by script from the saved Claude Code session `ea29b333`. Message text is copied as saved. Tool calls are listed by short description; tool output and internal reasoning are left out. Personal email addresses are replaced with `[email removed]` (0 replaced).

## User

A video where you show us your project, as you would in a live interview. About 5 minutes, 10 at most. How to make it is just below.
what can i say

## Claude

> *Action (Bash): *

> *Action (Bash): *

> *Action (Read): C:\Users\dasar\.claude\projects\C--Users-dasar-OneDrive-Desktop-filesureproject\ea29b333-9fd4-4809-a2e9-ed215c559d2b\tool-results\b3m4gpxqj.txt*

> *Action (Bash): *

> *Action (Read): C:\Users\dasar\OneDrive\Desktop\filesureproject\ai-chats\ChatGPT-chat.md*

> *Action (Bash): *

I ran your tests (17 of 17 pass) and tried the demo searches. Now I'm checking the script's facts before writing it up.

> *Action (Bash): *

Here is a script of about 5 minutes. I don't have the "how to make it" instructions that were meant to follow your message, so paste them in case they set rules on camera, recording tool or upload.

## Script

**1. The problem (20 sec)**
> "Hi, I'm [name]. People rarely type a company name the way it's registered. This page finds the right company among 600 made-up ones anyway."

**2. Demo (2 min)**

*Type `vasundra chemcials`*
> "I've made two mistakes: a missing letter, and two swapped letters. It still finds the company, and tells me it's showing the closest spelling."

*Point at the results*
> "There are five companies with this exact name. So every result shows number, state, date, capital and status, with a warning to check them."

*Set State to Kerala*
> "Filtering by state narrows it to one. Status works the same way."

*Clear filters, type `Everline Foods`*
> "This is a former name. It finds Quillon Agro India and says it matched on the old name."

*Type `100411`*
> "Part of the company number finds the same company."

*Type `quillon agro west bengal`, then click the suggested button*
> "Nothing matches, because I typed the state as part of the name. The page offers to use it as a filter instead."

**3. How it works (1 min)**

*Show the README diagram, then `search.js` line 57*
> "It's plain HTML, CSS and JavaScript, with no build step. `search.js` does the matching and never touches the page, so tests can run it directly. `app.js` handles the interface."
>
> "Short words must be exact. Words of 4 to 7 letters allow one mistake, and longer words allow two. Swapped neighbouring letters count as one. Misspelt matches appear only when nothing matches as typed."

**4. A decision and a bug (45 sec)**
> "I wrote no dependency on a search library. Our own matching code keeps the ranking rules readable and testable."
>
> "The first version passed its tests but still had gaps. For example, searching 'X India' could put 'X (India)', a different company, first. Now the name as written breaks the tie."

**5. AI, limits and next steps (45 sec)**
> "I used ChatGPT to write the prompt and Claude to build the code. ChatGPT suggested React and a fuzzy-search library; I chose plain JavaScript and our own matching. I checked [say what you really checked or changed]."
>
> "Typos in words of three letters or fewer aren't corrected. For millions of companies, I'd move the search to a server."

## Likely questions

| Question | Short answer |
|---|---|
| Why no library? | Control over ranking, and it's easy to test. |
| What is edit distance? | The number of letter changes needed to turn one word into another. |
| How did you test it? | 17 tests on the real data, including generated typos. All passed when I ran them just now. |
| Is it safe against typed HTML? | Text is inserted as text, never as HTML. |

Be ready to explain `matchWord` (`search.js` line 60) in your own words.

## Before you record or submit
- **Your AI chats look incomplete.** `ai-chats/Claude-chat.md` describes a build in `Desktop\Project\company-search` with 28 tests and 30 results per page. This project has 17 tests and 20 per page. The session that produced this version, including the bug fixes, doesn't seem to be there. Since they ask for every chat unedited, find and export it.
- **`ai-chats/` isn't committed**, so it isn't on GitHub yet.
- **Try the demo on your live page first.** I checked the search results locally, not the deployed page or the clicks.

## User

export the missing claude chat as md push all into github after that i will start recording

## Claude

I'll find the saved Claude Code sessions for this project first, then export and check them before pushing.

> *Action (Bash): List saved Claude Code sessions and which mention the project code*

> *Action (Bash): Show the user messages in each candidate session*

> *Action (Bash): Read the three earlier sessions for this project*

The build session is still saved, and it includes FileSure's brief with the video instructions. I'm reading that, and checking the sessions for private details before anything goes public.

> *Action (Bash): Scan sessions for emails and secrets and print the brief*

> *Action (Bash): Export the five sessions to Markdown and check for private details*
