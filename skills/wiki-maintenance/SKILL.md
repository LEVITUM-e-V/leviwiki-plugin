---
name: wiki-maintenance
description: >
  Work through the wiki's open issues and restructure it Area by Area: list
  the issues (unfiled pages, pages without a type: tag, stale pages, chapter
  sprawl, tag problems, possible secrets), propose fixes, preview them, and
  apply only after the human confirms. Triggers on "wiki maintenance",
  "what needs fixing in the wiki", "open wiki issues", "work the steward
  queue", "restructure" plus an Area name, "file the unfiled pages". Never writes to
  the wiki without an explicit go on the exact preview.
---

# Wiki maintenance

One loop: **list issues → propose a fix → preview → the human confirms → apply.**
Writes are `propose` / `confirm` ([reference/common.md](reference/common.md), "Writes").

**Modes** (default A):
- **A, maintenance:** work the open issues.
- **B, restructure:** file many pages into one Area with a `restructure` proposal. Switch when most open issues are `outside-area` / `no-type`, or the user names an Area.
- **C, structure:** the wiki and the approved structure have drifted (`structure-drift` findings: `repair_structure` makes what is missing; conflicts, `tag-vocabulary` findings with a `renameHint`, a rename).

## Before anything
1. **Check your tools.** No `list`: say the leviwiki plugin isn't connected and stop. The steward kinds (`structure_fix`, `restructure`, `tag_rename`, `undo`, `move`, `delete_empty`, `edit_container`) appear in `propose`'s description only for members of the `LeviWiki-Stewards` group. If you need one and it is missing, say: "The steward tools are missing: you need to be in the LeviWiki-Stewards group, then sign in again (Claude Code: `/mcp` → Authenticate; Claude Desktop or claude.ai: disconnect and reconnect the leviwiki connector). If you are, the gateway's STEWARD_GROUP_ID isn't set up." Then continue report-only; never improvise another way to write.
2. **`get_wiki_structure`** (later `rules: false`): Areas, books, chapter templates, the tag vocabulary and `limits.chaptersPerAreaMax`; chapters of an Area book are `list({type: "chapter", bookId})`. No `rules` field: stop and tell the human the backend is out of date.

On Claude Desktop or claude.ai the working files below (`~/.leviwiki/restructure/`) may be unreachable: say so, keep the proposal in the conversation, preview per Area in one sitting.

## Hard rules
- **Only after an explicit go on the exact preview you showed.** Any changed input is a new `propose`. Never `confirm` (any kind, a `dismiss_issue` included) or `mark_reviewed` without that go; under gate `require` the go is the human pressing Approve on the review page, a typed yes is not the approval (common.md, "Writes"). Give the human the `reviewUrl` of every preview with a one-line summary; don't retell the list.
- **`confidence: low` is the human's call:** present the two most likely placements as options; never raise a row yourself.
- **A list is not complete until `coverage` says so:** check `coverage.truncated` (page on with `offset: coverage.nextOffset`) and `coverage.gaps` (a check that skipped items, no issue history, no content scan): when `gaps` is present, say the list is partial and never call anything clean.
- **Pages you may not read or share** (common.md: "AI-free pages", "Secret scan", "Restricted content"): a `no-ai` or `secret-scan` page (`aiBlocked: true`) is metadata only: never get its text another way, never put its title in a search. `move`, `archive` and `retag` rows work on a `no-ai` page without reading it; the human decides its row from the title. A `secret-scan` page is always `action: skip` ("secret-scan finding"): report link plus pattern name and tell the human to involve the IT Infrastructure owner. A restricted page is read and filed like any other, but its content goes only where the same people or fewer can read it (never into a proposal `reason` or a `dismiss_issue` reason). A move whose preview carries `access: opens | closes | changes` is shown on its own with its own explicit yes.
- **Proposals name Area slugs, never book ids; tags only from the vocabulary** (a missing value is a proposal for the steward). Merging or splitting pages is the **wiki-migrate** skill: tell the human to start it there.
- **Scope:** a topic-chapter page that is mostly commit hashes, "merged"/"bumped" events, per-run logs or to-dos is a finding however current it looks. Report it as a link plus a reason; the fix is the human's or an `edit` after a yes (no `reviewed: true` unless they confirmed the whole page). No check detects this: it is your judgement, and a `no-ai` page can't be judged.
- Everything else (a bad tag, a refused move, a chapter rule, a stale row, a locked kind) comes back from the preview as errors and warnings: fix the input with the human and propose again.

## Mode A: maintenance
1. **List.** `list({type: "issue", area?, onlyNew?})` (`area`: an Area slug, or `board` for Organisation books). Most urgent first.
2. **Group by the fix the findings carry.** Every finding has `fixes`: steps for your reader, each naming a `kind` (or the plain tool `mark_reviewed`), an example `input` and one sentence; a member sees member steps or "Ask a steward", a steward the steward steps and the admin steps ("Admin only"). **Use the fix's kind and example input as the proposal; don't keep your own table.** Group the findings by kind, with a short table per group (title, link, Area, message), and ask the human per group:
   - `mark_reviewed` (`stale`, `canonical-without-review`): ask whether the page is still accurate (you may summarise a page that doesn't keep AI out); on a clear yes `mark_reviewed {pageId}` or, for several the human named, `{pageIds: [...]}`.
   - `move`, `restructure`, `page_tags`, `structure_fix`, `delete_empty`, `edit_container`, `comment`: fill the kind's input as the fix says (a `restructure` proposal for many rows: Mode B), preview, show, ask.
   - admin steps: show the sentence and the link; nothing to propose.
   - `dismiss_issue {issueId, reason}` is a write kind like the others (`propose`, then `confirm` after the go), only on the human's word with their reason; the server refuses what may not be dismissed. A list whose `coverage.gaps` says "no issue history" has no `firstSeen`, no dismissals and no `onlyNew`: the filter finds nothing new and dismissed findings show again, so do not use `onlyNew` on it and do not dismiss from it (the dismissal could not be recorded).
3. A book finding (`book-unapproved`, `approval-orphaned`, `shelf-kind-mismatch`) is the steward's: its fix names `approve_book`, `revoke_approval` or `set_shelf_kind`; ask which shelf, owner and whether AI may read it, never guess them. Until then AI cannot read the book's pages. `projection-changed` needs nothing from you unless it stays: governance puts hand-edited `owner:`, `book:`, `no-ai` and approval tags and the permissions of restricted books back by itself, and only closes, never opens. A chapter finding (`chapter-unapproved`) needs the owning team's lead first; a chapter that is not meant is emptied with `move` and deleted with `delete_empty`. A `needs-work` finding is a deliberate TODO marker on a page (`data.markerCount`, `data.firstMarker`, left out for a page that keeps AI out): it is open work, not a defect. Show the page and its first marker; remove the line with `edit` only when the human says the work is done, and `dismiss_issue` a marker that should stay. Never remove or reword a marker on your own.
4. **After any write,** list again and report what is left. Nothing open: say so in one line.

## Mode B: restructure one Area
1. **Inventory.** `list({type: "issue", check: "outside-area"})` and `no-type`; page on while `coverage.truncated`. Split off and list for the human (title + link): pages that keep AI out and pages with a `secret-scan` finding. If `coverage.gaps` says content was not scanned, there are no `secret-scan` findings to split off: say so.
2. **Classify in batches of 10–15.** `get({type: "page", id})` each remaining page (an `aiBlocked` one goes to the split-off list). Decide by the filing tests and page types of `rules`: shelf, Area (or the book's slug), type and `also:`, `subsystem:`, a topic chapter, `archive` for an obsolete page, a `confidence` and a one-line `reason`. Write each row into the target Area's working file at once (`~/.leviwiki/restructure/<area>.yaml`, `board.yaml` for Organisation, `steward.yaml` for Projects or Archive; titles, ids and reasons only; never in the current directory, never in a git work tree).
3. **Chapters.** `list({type: "chapter", bookId})`; reuse existing ones first, spelled exactly as listed; a new chapter after what common.md "Structure" says to ask; name by topic, never by type.
4. **Review with the human:** a table of the rows; `low` rows first with two options each; they may change any row or `skip` it.
5. **Preview.** `propose({kind: "restructure", input: {proposal}})` with the working file as a JSON object ([reference/proposal-format.md](reference/proposal-format.md)); never YAML text. Errors: fix the rows and propose again. Show `warnings`, new chapters and the count.
6. **Apply** only after an explicit go: `confirm({token})`. It writes up to 25 pages per call: follow `continue` (the same token while `remaining` is above 0). Report `runId`, applied, skipped and failed (a 403 means the person's role may not delete pages, which a move needs). Append one line to `~/.leviwiki/restructure/runs.log`: date, Area, runId, counts. A named working folder is checked first as wiki-migrate does: `git -C <folder> rev-parse --is-inside-work-tree` must fail, else choose another folder.
   **Undo** is its own `undo` kind with its own preview and go: `{runId}`, `{pageId}` or `{area}`. It restores place and tags only, reads no text and never deletes; a page whose text was edited since the run is restored too, so say that before the yes. Relay the result's `note` and `chaptersKept` (chapters left because pages are still in them, or empty ones the run created) and offer `delete_empty` for those. Text edits, `link_titles` and `convert` are not in the undo log: undo them in the page's Revisions. `delete_empty` is reversible only through BookStack's recycle bin (an admin). Never propose a `move` that opens, closes or changes access just to tidy up. A scope-fix `edit` follows wiki-builder Step 8a.
7. List again, then the next Area.

One page or one chapter is `move`; description and order are `edit_container`; empty containers `delete_empty`. Tags without a move are `page_tags` (up to 50 pages; `set` replaces every value of a tag name); a rename is an `edit` with `title`, and the old links on other pages `link_titles` (the wiki-builder skill has the flow).

## Mode C: structure
Needs the steward kinds `structure_fix` and `tag_rename`. Read [reference/structure-mode.md](reference/structure-mode.md) before the first step.

## Running without a human (scheduled)
Mode A up to "propose" only: list, group, write the report. `propose` is allowed (it writes nothing); never call `confirm` or `mark_reviewed` (no dismissal at all): the report lists what a human would confirm.

## Skills version
If this skill's description ends in "(skills vX.Y.Z)" and the gateway's instructions name a newer skills version, tell the user once to replace the skill (reference/common.md, "Skills version").
