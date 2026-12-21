---
name: wiki-builder
description: >
  Create or update BookStack wiki pages from what was discovered in the
  current session, or from material the user provides — authored text,
  datasheets, log files, spreadsheets and CSVs, pasted images, CAD, or meeting
  slide decks. Triggers on "save this to the wiki", "write this up", "capture
  this", "/wiki", or when the user wants a finding, fix, decision, procedure,
  or reference preserved. Classifies into the PARA/DITA/tag structure, checks
  for related pages first, attaches files to a searchable stub page, and
  always requires human confirmation before publishing. Covers one source
  becoming at most two pages; many sources, splitting or merging pages is
  wiki-migrate.
---

# Wiki builder

Turn what the session found (or what the user hands over) into a wiki page:
gather → classify → check duplicates → ask → draft → cold read → propose →
**human yes** → confirm.

## Route
One source (or this session) that becomes **at most two pages**: this file.
**More sources or pages, one page split into several, or several merged into
one:** the **wiki-migrate** skill (ledger, units, coverage check); say which
way you routed and why, and if unsure ask once. Writes are `propose` /
`confirm` ([reference/common.md](reference/common.md), "Writes"); on Claude
Desktop or claude.ai the file upload and the long-draft file are untested
(common.md, "On Claude Desktop or claude.ai").

## Hard rules
1. **No write without a yes on the exact preview you showed.** Never
   auto-publish; any change to a draft or edit means a new `propose` and a new yes.
2. **Structure comes from `get_wiki_structure`, never from memory** (Areas,
   books, templates, filing rules, tag values; an Area's chapters:
   `list({type: "chapter", bookId})`). A missing tag value is a proposal for the steward.
3. **Update before duplicate; one idea per page.**
4. **Only what is there.** Describe and extract only what is present; never
   invent specs or values. `validation:researched` by default; never claim
   tested or flight-proven without a linked test or flight and the human's
   confirmation.
5. **Low confidence is shown, not hidden:** present the two most likely
   options and add `confidence:low`.
6. **Long-term knowledge and changelog content never share a page** (scope, Step 2).
7. **Secrets, AI-free places, restricted content:** common.md ("AI-free pages",
   "Secret scan", "Restricted content"). Passwords and tokens never go in the
   wiki or the conversation. Nothing from a restricted page goes into an open one.
   A page that keeps AI out (`aiBlocked`) is metadata only: use no other tool to
   get its text, no title search, and never ask the user to paste it; give them
   the page and its filing. An `ai: false` book is the safe place for anything
   confidential: the user writes that page in BookStack themselves.

The preview's `errors` and `warnings` say what the server found wrong (type
tag, vocabulary, filing, secrets, access, a stale page): fix and propose again;
don't keep a checklist of them.

## Step 1 — Gather from context first
Runs on an explicit request, or when the user signals they want the session's
findings kept (implicit and unsure: ask once). Pull the substance and any
provided artifacts from the session; never ask the user to re-explain what is
already in the conversation.

## Step 2 — Classify (with confidence)
- `get_wiki_structure` once per session (later `rules: false`): `rules`,
  `tags.rules` and `chapterTemplates` say how to classify. No book or chapter
  fits: surface it rather than inventing a home.
- Propose subsystem/project tags (`project:` is the prototype book's slug), any
  `also:`, and the `validation:` level. More `subsystem:` values than the rules
  allow means the page is several pages: split by concern. Add `safety` on any
  hazard, limit, failure mode or abort condition.

**Scope: what the wiki keeps.** Sort the material before drafting:
- *Long-term knowledge* (topic pages): design, how it works, decisions with
  dates and reasons, durable procedures, reference data, version and parameter
  numbers, pinouts, lessons, the current state as "what works, what doesn't,
  why, what is next".
- *Changelog content* (never in a topic page): which commit was merged, a
  submodule pin bumped, a per-run log, a to-do list, wiki housekeeping. Link it
  (commit, issue, repo file) or drop it; if worth keeping it is a separate
  dated log page. There is no log chapter: don't invent one; test logs keep
  their place (a prototype's Flight tests; in Testing: Fuel cell tests, Test
  rigs); surface anything else to the human.

## Step 3 — Duplicates and relations
Before asking anything: a strong match turns a new page into an update.
- `search_wiki` (`query` one English sentence, `keywords` up to 3 variants:
  common.md, "Searching"), then `get` the best hits.
- **Links** (common.md, "Links between pages"): per hit decide a link from the
  new page, a back-link (`relatedPageIds`, a new revision of that page) or
  none, by who needs it and whether it is higher, the same level or lower. A
  higher page (an overview) gets no back-link unless the rule's special cases
  apply. Zero back-links is a normal answer.
- `source: onedrive` hits are files: link them, never copy or upload them again.

## Step 4 — Ask only for real gaps
One short batch: ambiguous shelf/book (show your proposal), create vs update
when a near-duplicate exists, subsystem/project, validation level, and
confirmation of any asset to store.

## Step 5 — Draft
- **Template:** the page type's entry in `templates` (headings in order, a hint
  under each). A decision record is the `adr` template, a test log entry the
  `log` template (both type `note`). A hybrid (`also:`) adds the also type's
  `alsoSection` before Related. Atomic notes; the filing rules' worked examples
  show titles and placement. If Step 3 found a good page of the same type in the
  same Area, match its level of detail, not its content.
- **Chapter:** always a topic chapter of its book, never a type-named one
  (prototype books: their template's, Overview, Design, Airframe, Powertrain,
  Avionics, Flight tests, plus any topic chapter). Reuse one from `list`; a
  template chapter the book lacks (`missingTemplateChapters`) is
  `newChapterName` with its exact name; any other new one only after the human
  confirmed what common.md ("Structure") says to ask.
- **Existing page:** start from it (`get`: `format`, `sections`) and change it
  with `edit`, Step 8a; a `publish` update is deprecated.

**Scope check** before the cold read and every proposal: scan the draft for
commit hashes, branch names, "was merged/bumped", per-run tables, lists of
unfinished work, wiki housekeeping (not: decisions with dates and reasons,
version or parameter numbers, pinouts, lessons, the current state). A deliberate
**TODO marker** is allowed (`TODO: text` or `TODO(name): text` at the start of a
line, see common.md, "TODO markers"): the weekly report lists the page for the
Area's Team Lead or the stewards, and removing the line closes it. A TODO in any
other form (`TBD`, `FIXME`, a bare `TODO`) is not a marker: write it in marker
form or remove it. For each hit offer **link**,
**remove**, or **move** into a separate log-page draft; never propose a page that
still mixes them. A dated `log`-template entry is fine with all its sections.
Detail that changes often (a state or run table) stays in the repository; the
page summarises and links.

**"What does LEVITUM add?"** Ask it of every paragraph. Keep what is ours: our
choices and reasons, values and settings, measured values, deviations from a
vendor default, pitfalls where public docs are wrong or missing, owners,
procedures, decisions, lessons. A passage that is the same for every team using
the tool (how a CAN bus works, how to install ROS, vendor setup steps,
datasheet specs) and has a stable public source you can name is generic: tell
the human and offer **link** (to the named source, URL from a search or fetch
result, never from memory, the document's name kept in the text), **keep** (with
a reason: hard-won, paywalled or behind a login, a LEVITUM-specific delta) or
**one sentence plus the link** ("We use X (vendor guide v3, <link>) with these
three settings changed, because …"). Hard-won or paywalled knowledge is kept.
If you can't tell, ask; never decide silently.

**`publish` input** `{draft: {op: "create" | "update", bookId, chapterId |
newChapterName, title, markdown, tags, relatedPageIds?, assetHashes?}}`: `tags` is `[{name, value}]`
with one `type`, `status:draft` for a new page, never `last-reviewed`
(publishing sets it). `relatedPageIds` get a back-link (not a `no-ai` page;
the summary says which pages got none and why): only the pages Step 3 kept
for their readers' sake, not every related hit.

## Step 6 — Files and images (only if there are any)
Read [reference/files.md](reference/files.md) before the first file step:
staging, extraction per file kind, the stub page around each file, and images
(`upload_image`).

## Step 7 — Cold read
Skip it for a short note (a few lines) or when the human asks. Otherwise have
the draft read by someone without this conversation: the
`leviwiki:wiki-cold-reader` agent with ONLY the title, filing (book › chapter),
type, that template's headings and hints, and the markdown; never the
conversation or restricted-page content for an open-book draft. Without the
Agent tool, or if the agent doesn't exist (usual on Desktop and claude.ai),
reread it yourself as a stranger and be hard on it: undefined terms, numbers
without units, "the fix above" / "we" / "last time", missing steps, unsourced
claims; say in the preview that you did it. Answer each question from the
session and fix the draft, or keep it for the confirm step (one batch);
tell the human how many it raised and how many you fixed.

## Step 8 — Propose and confirm
`propose({kind: "publish", input: {draft}})`; errors: fix and propose again.
Under gate `require` the human presses **Approve on the review page**; a typed
yes is not the approval (common.md, "Writes").
Show it as [reference/preview.md](reference/preview.md) lays out: the review
link, the `summary` as returned, what the human must decide (`confidence:low`,
`tagIssues`, a new chapter, open cold-reader questions, each back-link with
its reason), the content, and one
question: publish, change something, or cancel. After the yes `confirm({token})`;
report the url, back-links, attachments and how to undo (preview.md).

**More than about 3 pages, or new pages that link each other:** one
`changeset` ([reference/changeset.md](reference/changeset.md)): one review link,
one approval. Several pages that are really a migration: wiki-migrate.

## Step 8a — Changing an existing page
`get` first (`format`, `sections`), then `propose({kind: "edit", input:
{pageId, ops, summary}})`: `replace-section`, `insert-section-after`,
`append-section` (goes before a closing Related), `replace-all` (the whole page;
it must be the only op; also how an empty page is filled), `title` for a rename,
`tags` to ride along. `insert-section-after` is never after or inside a closing
Related. `summary` is one line, ≤ 180 characters, the
revision note. Show the `summary` and the whole diff; after a yes on that
preview `confirm`. **An edit is not a review:** `last-reviewed` stays unless you
pass `reviewed: true`, only after asking "is the whole page accurate today?" and
getting a yes (not for a partial change). Say which in the summary. Tags alone
are `page_tags`, a review alone `mark_reviewed`. A visual-editor page (`html`)
is converted by the same edit (loss report first, one yes). Renames, link titles
and `html` details: [reference/edit-existing.md](reference/edit-existing.md).
- A question or note for a page's owners that should not change the page is a
  `comment` (or a reply with `replyTo`).
- "edited since the preview": `get`, propose again, confirm again.

## Step 8b — Retiring a page
A page merged into another, replaced or obsolete is archived, not left in
place and not shrunk to a pointer without the steward tools. Read
[reference/retire.md](reference/retire.md) before the first step.

## Skills version
If this skill's description ends in "(skills vX.Y.Z)" and the gateway's
instructions name a newer skills version, tell the user once to replace the
skill (reference/common.md, "Skills version").
