# Retiring a page (Step 8b)

A page merged into another, replaced or obsolete is archived: moved to the Deprecated pages book with `status:deprecated`. It is not left in place and not shrunk to a pointer unless the steward tools exist. The tool is an `archive` row of the steward kind `restructure`. A page the human asked to "delete" is archived: say so in one line (a page is never deleted here).

**Order when pages link the old page: edit those pages first, archive last.** Moving or renaming a page makes BookStack rewrite full `/books/.../page/...` links to it on the linking pages and save a new revision of each (`/link/<id>` links are not rewritten), which makes an approved edit of such a page "edited since the preview". If it happened the other way, `get` those pages again and propose again.

1. **Check the content.** `get` the old page and its replacement: the replacement holds what is worth keeping.
2. **Without the steward kinds** (not in the `propose` description: only the `LeviWiki-Stewards` group has them): do not shrink the page to a pointer. Mark it deprecated where it is with `page_tags` (`set: ["status:deprecated"]`) and give the human the archive row of step 5 ready-made for a steward. Stop there.
3. **Related links first:** pages whose Related entries name the old page get an `edit` each (one yes per page) pointing at the replacement, or are listed for the human.
4. **Pointer text:** `edit` the old page down to a pointer to the replacement (not for a `no-ai` page: its text is not readable; its place and tags still work).
5. **Archive, last:** `propose({kind: "restructure", input: {proposal: {area: "steward", rows: [{page_id, action: "archive", shelf: "archive", book: "<Deprecated pages slug from get_wiki_structure>", type: "<current type>", subsystem: ["<the page's Area>"], confidence: "high", reason: "merged into / replaced by …"}]}}})`. An archive row replaces `type:` and `subsystem:` wholesale, so copy the current values; `also` left out keeps the page's `also:` tags; the preview's errors name any field to fix (a page kept AI-free only by its book needs `tags: {add: ["no-ai"]}`). Show the preview, `confirm` after a yes. It never changes text or `last-reviewed`.

Report the run id. Undo is the steward kind `undo` (`propose({kind: "undo", input: {runId}})`, a yes, `confirm`); it restores book, chapter and tags, not the pointer-text edit (restore that from the page's revisions).
