# Changesets: one preview and one approval for several pages

Read at Step 8 when the job is **more than about three pages, or pages that link each other** (a
migration uses the same kind: wiki-migrate). One page stays `publish` / `edit`. The input schema
of `changeset` lists every field; the preview's errors name an op by its `key`, all together:
fix and propose again. Without the `changeset` kind work page by page and say so.

## What goes in

`propose({kind: "changeset", input: {title?, ops, resume?}})`; each op has a unique `key` and a
`kind`: `create` (book, chapter or `newChapterName`, title, markdown, tags), `edit` (the
`edit` kind's input plus `key`), `tags` (one page's tag changes; a page that has an `edit` op
takes its tags there, two ops on one page are refused).

- **Links between new pages:** an ordinary markdown link whose address is `draft:child-1` (text "First finding") to the
  `key` of another `create`, nowhere else; the server writes the real `/link/<id>` in dependency
  order. Two new pages that link each other are refused: leave the back link out of the second
  and add it afterwards with a second changeset of `edit` ops. Links to existing pages are
  `/link/<id>`.
- **Limits:** 40 ops, 25 creates, about 1.5 million characters; a bigger job is several
  changesets in dependency order (a page after the pages it links; later sets link the earlier
  pages by their real ids, which `confirm` returns in `result.created[]`).
- Never an op for a page the human has not seen as a draft (cold read first).

## The flow

1. **Propose,** show the `reviewUrl` with one line (counts, what the set does) and the `warnings`
   (a page that keeps AI out, tags already as asked, a page edited since an earlier run); do
   not retell the diffs. Without a `reviewUrl` show each op's `summary` and offer `get`.
2. **Approval** as common.md ("Writes") says for the gate in `note`.
3. **`confirm({token, options: {limit}})`** (up to 25 ops per call). It re-reads every
   target first and writes **nothing** if a page changed or is now closed to AI. It then
   writes op by op and **stops at the first failure** (later ops `not-run`, nothing rolled
   back). Follow `continue`: the same token while the run is incomplete and nothing failed; a
   repeated call never writes an op twice.
4. **Record at once** the page ids of `result.created[]` and the run id.
5. **A stopped run:** `note` says what to do. If a page changed or an op must change, propose
   again with only the ops that are left and `resume: <runId>`: written ops are skipped, new
   pages' ids bind to the `draft:` links, the human approves the smaller set. This also works
   after a gateway restart.
6. **Report:** the urls, `result.created[]`, what failed and why, and how to go back: created pages
   are deleted by a person in BookStack (recycle bin); an edited page is restored to its
   `revisionBefore` (page > Revisions).
