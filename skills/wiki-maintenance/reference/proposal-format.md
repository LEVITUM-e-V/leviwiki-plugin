# Proposal format

The input of `propose({kind: "restructure", input: {proposal}})`: one proposal per Area, a JSON object (never YAML or a string; the YAML working file is converted). Rows going to Organisation are in a proposal with `area: board`, rows going to Projects or Archive in `area: steward`. The input schema in `propose` lists every field; the preview's errors and warnings name the row and the fix, so this file keeps only what they do not say.

| Field | Meaning |
|---|---|
| `area` (top level) | an Area slug, an owner slug (`board`) or `steward` |
| `page_id`, `action`, `confidence` | required. `action`: `move`, `archive` (also sets `status:deprecated`), `retag` (tags only, the page stays), `skip` |
| `shelf`, `area` / `book` | target: `areas` + the Area slug, or `projects` / `archive` / `organisation` + the book's slug from `get_wiki_structure` |
| `chapter` | an existing chapter's name or a new one; required on the Areas shelf |
| `type`, `also`, `subsystem` | the page's own tags. `type` and `subsystem` are replaced wholesale, so copy current values; `also` left out keeps the page's current `also:` values (`[]` clears them; a kept value that repeats the new type or is not allowed is dropped, with a warning) |
| `tags` | `{add, remove}` of vocabulary tags; on a `retag` row the only change |
| `reason` | one line: why this place |

A `move` or `archive` row writes the page's book, chapter and its `type:`, `also:`, `subsystem:` tags in one update; an `archive` row sets `status:deprecated`. It never changes text, `last-reviewed` or (except archive) `status:`. A `retag` row never moves. Pages that keep AI out are moved, archived and retagged without being read; a page kept out only by its book needs `tags.add: ["no-ai"]` before it leaves that book (ask the human: it keeps the page out of AI for good). A change marked `access` (`opens`, `closes`, `changes`) may change who can read the page: show it on its own and get its own yes; a target that became restricted since the preview voids the token.

The preview lists `changes`, `unchanged`, `skipped`, `newChapters`, `chapterCounts` and an `estimate`; errors mean no token. After `confirm`, `remaining` above 0 means call again with the same token (`continue: "same-token"`); a failed row with "BookStack refused (403)" needs someone with delete rights; "moved but its tags weren't set" is fixed by calling again. Each run writes an undo log first.
