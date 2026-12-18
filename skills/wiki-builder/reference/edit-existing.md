# Renames, link titles and visual-editor pages

Read from Step 8a for a rename, link titles after a rename, or a page with `format: html`.
Every write is `propose` then a yes on exactly that preview then `confirm`.

## Rename
`title` in the `edit` input, alone or with ops (sentence case, as the filing rules ask). A
rename alone works on any page (visual or `no-ai` too), reads no text, sets no last-reviewed.
Show the old and new title and the preview's notes (the slug changes; which pages link it with
the old title).

## Link titles after a rename
When the `edit` result has `next` (`{kind: "link_titles", input: {pageId, oldTitle, oldSlug?}, pages}`):
`propose({kind: next.kind, input: next.input})` (`pages` is how many pages show the old title). It changes only link text that is exactly the old title.
Show the summary and every page's `diff`; name the pages under `needsManualFix` (`no-ai`,
visual editor, links with formatting or in headings) for a person; `changedMeanwhile`: propose
again; `notExamined`: say so and offer to run it again afterwards. Not in the undo log: a page
goes back by restoring its previous revision in BookStack.

## `html` (visual editor)
**To change its text, `edit` as for any page:** the preview converts it first and applies the
ops to the converted markdown, one yes writes both. Show the conversion's loss report first
(what stays raw HTML such as draw.io diagrams, callouts, styled tables; what is dropped;
`conversion.textDiff` and `structureChanges`, both should be empty), then the diff. No
last-reviewed is set; `tags` and `reviewed` are refused there (use `page_tags` / `mark_reviewed`
afterwards). `gfmTables: true` (drops column widths) only if the human asks.

**To convert without editing:** `propose({kind: "convert", input: {pageId}})`; show the summary,
the loss report, `textDiff` and `structureChanges`. Name, tags and chapter stay; the page is
read back and the result names the revision to restore if the text differs.
