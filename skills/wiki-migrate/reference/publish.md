# Publishing a migration

Read at Steps M8 and M9. Every write is a proposal and an approval of exactly that proposal; a changed draft means a new proposal. The job is published as **one `changeset`**, or a few when the limits force it; the page-by-page loop below is the fallback for a gateway without the `changeset` kind. The `changeset` input schema (in the `propose` tool) lists every field; the preview's errors name an op by its `key`, all together.

## Order and sets

`check-ledger.mjs <job> --order` prints the order: a page comes after the new pages it links (`links_to` in plan.yaml), **archive pages come last**; pages that link each other (a cycle) are published without those links and a second changeset adds them. An existing page that should link new pages is an `update` in the plan, published after the new ones. `--layers` prints the sets: one unless the job is bigger than 40 ops, 25 creates or about 1.2 million characters (the script keeps a margin under the server's limit of 1,500,000); a split falls in dependency order, so a later set links earlier pages by their real ids.

## The job as changesets

For each set, in order (a later set only after the previous one is applied and its ids are in `state.yaml`):

1. `phase: publish` in `state.yaml` (once) and `changesets: [{status: previewed, plan: [keys]}]` for this set.
2. **Links in the ops' text** (the draft files keep `ledger:<key>`): a `ledger:<key>` of a page **in this set** becomes a markdown link whose address is `draft:<key>` (the op key is the plan key, lower-cased); of a page published earlier, `/link/<id>` from `state.yaml`; of a page in a cycle with this one, plain text (the title), and the link goes in the fixup set. Never a `ledger:` or bare `draft:` elsewhere.
3. **Ops:** a plan `create` is a `create` op (`bookId`; `chapterId` from `list({type: "chapter", bookId})`, or `newChapterName` once the human confirmed what common.md "Structure" says; tags from the vocabulary, `status:draft`, never `last-reviewed`). A plan `update` is an `edit` op with **section ops** (`replace-section`, `insert-section-after`, `append-section`) over `replace-all`, which retypes the whole page and can hide a typo in the diff; the sections are the headings in the plan page's `template`; `tags {add, remove, set}` ride in the same op; `reviewed: false` unless the human said the whole page is accurate; a visual-editor (html) page goes in with the conversion's loss report first and without `tags` / `reviewed`. A page that keeps AI out is never an op that changes its text. Before the proposal the script must have run clean at `phase: verify`, and each draft's sha256 must equal `state.verified`.
4. `propose({kind: "changeset", input: {title, ops}})`. Give the human the `reviewUrl` with one line (counts, what the set does) and the `warnings` (a page that keeps AI out, tags already as asked, a page edited since an earlier run); do not retell the diffs. Without a `reviewUrl`, show each op's `summary`. Then the approval the result's `gate` names (common.md "Writes": under `require` the human presses Approve on the page; a typed yes is not enough), then `confirm({token, options: {limit}})` (up to 25 ops per call). It re-reads every target first and writes **nothing** if a page changed since the preview or closed to AI; it then writes op by op, **stops at the first failure** (later ops `not-run`, nothing rolled back) and a repeated call never writes an op twice. Follow `continue`.
5. **Write the ids into `state.yaml` at once, all together:** `published: - {plan: p1, page_id: 612}` for every entry of `result.created[]`, the entry's `run_id` and `status: applied` (or `stopped`). A page the human decides not to publish gets `skipped: [{plan, reason}]`; `--close` accepts nothing else and fails a `changesets` entry that is not `applied`.
6. **A stopped run:** `note` and `continue` say what to do. The same token again if the cause was temporary (BookStack down). If a page changed or an op must change ("edited since the preview": `get`, merge, update the draft), propose again with the ops that are left and `resume: <runId>`: written ops are skipped, the new pages' ids bind to the `draft:` links of the rest, and the human approves the smaller set. After a gateway restart the same `resume` continues from the run log.
7. **How to go back:** created pages are deleted by a person in BookStack (recycle bin); an edited page is restored to its `revisionBefore` (page > Revisions). There is no undo tool for text edits.

**Pages that link each other in a circle:** the first set creates them without those links; after it is applied, one more changeset of `edit` ops (`append-section` / `replace-section`, `reviewed` false) adds them with the now-known `/link/<id>`. Then `check-ledger.mjs --final`.

**What the approval proves:** the token proves what is written is exactly the set previewed. With Approve on the page it also proves that the person who made the preview pressed a button the model cannot press; a typed yes proves only that the chat said yes, which is why the review link comes first. Never ask for a typed yes as a substitute for the button when the gate requires it.

## The loop, per page (fallback: no `changeset` kind)

1. `phase: publish` once. Links in the text sent to the proposal: a `ledger:<key>` of a published page becomes `/link/<id>`; of a page without an id yet, plain text (the draft file keeps `ledger:`).
2. New page: `propose({kind: "publish", input: {draft}})` (`relatedPageIds` for back-links, never a `no-ai` page's, and only pages that pass common.md, "Links between pages"). Existing page: `propose({kind: "edit", input: {pageId, ops, tags, summary, reviewed}})` with section ops as above. Show it as wiki-builder's preview does (review link, summary, what the human decides, diff, one question).
3. **Before a proposal for an existing page, re-read its revision** (`get`, or `list` / a search hit's `revision_count`) and record it as `revision_rechecked` in its `pages.yaml` row (`ledger.mjs upsert-page`). A value other than the row's `revision` means the page changed since it was digested: read it again, redo the compare for its units, propose again. A row **without** `revision` is re-read with `get` and gets `reread: get`. The script checks this from `publish` on.
4. After the yes: `confirm({token})`. **Write the id into `state.yaml` `published` before anything else** (`- {plan: p1, page_id: 612}`); a page not published gets `skipped: [{plan, reason}]`.

A refusal: fix the draft with the human, propose again. A failure after some pages are published: stop; `state.yaml` says which are; resume from there. **Link pass** after the last page: for each draft with a `ledger:<key>` link, replace it with `/link/<id>` in the draft and `edit` the live page (`replace-section` of that section), show, yes, confirm. Then `check-ledger.mjs --final`.

## Split and merge

Neither is a move: they rewrite text, so they go through the ledger and this flow.

- **Split page X into A, B, C:** all of X's units are mapped to the new pages (`create`) or back to X (`update`; X keeps what stays). X is read once (units, in a subagent if the page is long); drafts only from units. Publish A, B, C first, then shrink X to what stays or retire it. Inbound links to X: `search_wiki` for X's title and slug; links shown with X's title are handled by the `link_titles` kind after a rename, the others are edited.
- **Merge pages X, Y into Z:** both pages' units in the ledger, conflicts reconciled (M5), one draft. Publish or update Z, then **retire X and Y**: pointer text (`edit`), then an `archive` row of the steward kind `restructure` (`action: "archive"`, `shelf: "archive"`, `book` the Deprecated pages slug, `type` and `subsystem` copied from the page because they are replaced wholesale, `also` left out so the page keeps its `also:` tags; it sets `status:deprecated`, changes no text and no `last-reviewed`; a page kept AI-free only by its book needs `tags: {add: ["no-ai"]}` in the row when it leaves that book, which the human decides; details in wiki-builder `retire.md` and wiki-maintenance `proposal-format.md`); without the steward kinds mark `status:deprecated` with `page_tags` and give the human the archive rows. Never retire before Z is published and its id is in the ledger.
- A `no-ai` or restricted page can be moved or retired, never split or merged (its text isn't readable, or may not go to a page others read).
- **Retire order:** edit every page that links a page to be archived (and the link-pass edits) **first, archive last**. BookStack rewrites full links to a page on the pages that link it when the page is moved or renamed and saves a new revision of each, so an approved edit of such a page is refused afterwards. `/link/<id>` links are not rewritten, which is why drafts use them. The script lists archive pages last (`--order`) and refuses one published before the edits. Archive rows are `action: archive` with `page_id` in plan.yaml, shown in the plan table.

## Source restructuring (Step M9)

After the last page is published, the sources get a proposal, never an action. Set each row's fields in `inventory.yaml` (ledger.md, "Source fates"), run `check-ledger.mjs <job> --dispositions` and show its table: **one table, one row per source**.

| Column | Content |
|---|---|
| path | the source's path or URL, and its version from the inventory |
| `disposition` | `ready-to-delete`: every unit is on a published page, linked elsewhere or dropped with the human's decision (the script proves it); `move` / `rename`: to mirror the wiki structure, e.g. one folder per Area; `keep-linked`: it stays and the named wiki page links it (OneDrive material: CAD, raw data, measurements, slides as records, contracts, spreadsheets used as tools); `edit`: e.g. a GitHub README whose duplicated text is replaced by a link to the wiki page; `leave`: nothing changes |
| reason | one line |
| lives at | the wiki links where its content now lives |
| breaks | for `move` / `rename`: the wiki pages that link the old path, and the order that avoids a broken link: move, then `edit` those pages with a yes each |

A live wiki page is no row for delete, move or rename: the plan retired it with an archive row (`fate: archived`). A **repository file** (`kind: github`) is only ever `edit`, `keep-linked` or `leave`.

**Doing it, only after the human's yes for exactly the rows they name** (a yes to the plan or to publishing is none; a yes for some rows leaves the others untouched):

1. Ask a direct question that **names the rows** (show the table; `open_questions` entry with `rows: [s03, s05]`). A **short "apply" or "go" answering it is a valid yes** for exactly those rows, also for SharePoint moves. Write it as a decision: `{id, rows: [s03, s05], text: "apply", via_question: q7, decided_by: user}`; the script refuses any decision with `rows` that has no `via_question`, whatever its length. A hard delete only when the human asks for that (`hard_delete: true`).
2. Re-read the source's version (`wiki-source-reader` in `inventory` mode, or the connector). Not equal to the row's `version`: **stop for that row**, re-decompose the changed source (M3), don't delete.
3. Do it with the tool the human confirms each call of (the SharePoint and GitHub write tools are never on an allow list). Delete = move to `_moved-to-wiki/<job>/…` at the top of the source's folder tree. A move that breaks wiki links: move, then update each page with `edit` and a yes, and check with `get` that the new link is there. A repository edit: clone locally, a new branch, the change, `gh pr create`, each command confirmed; never a push to the default branch and never a merge by you.
4. Write the row at once: `fate` (`moved`, `renamed`, `edited`, `deleted`), `decision`, `executed_at`, `version_checked`; for a repository edit also `branch` and `pr`. The script fails a changed source or an edit without them.
