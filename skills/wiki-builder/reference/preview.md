# What the human sees before publishing

Read this at the confirm step. Same shape every time, so people learn where to look.

## The message

For `publish`, `edit`, `convert` and `link_titles` alike:

0. **The review link.** When the result has a `reviewUrl`, give it first, with one line on what changes. It opens the exact preview (diff and the page as it would read) after the same Microsoft sign-in. The yes is given here in the chat unless the gateway requires Approve on the page (common.md, "Writes"). Don't retell the diff in place of the link; where the client can't show a link, or there is no `reviewUrl`, show the content as below.
1. The `summary` exactly as returned (where it lands, type, tags, back-links, files).
2. Anything the human must decide or should know, one line each: `confidence:low` choices, `tagIssues`, a new chapter (with the preview's warnings and which team lead agreed), a page in a restricted book, what was left out because it came from a restricted page, cold-reader questions you couldn't answer, each back-link with its level and what that page's reader gains (common.md, "Links between pages").
3. The content:
   - **edit:** the whole `diff` (never cut it: the human approves exactly what it shows); on a visual-editor page the conversion's loss report, `textDiff` and `structureChanges` first. Offer the full page on request.
   - **convert:** the `summary`, the loss report, `textDiff` and `structureChanges` in full.
   - **link_titles:** the summary, every page's `diff`, the pages for a person.
   - **publish, short page (≈ 40 lines or less):** the markdown in a fenced block; **longer:** where the client can write files, the draft file (below) plus the headings and the first section inline, otherwise the full markdown.
4. One question: **Publish** / **Apply**, **Change something** (say what), or **Cancel**. Use the client's multiple-choice question tool if it has one.

## Example

> **New page** "FC brownout when servo & logic share the BEC"
> **Where:** Avionics & Flight Control › Flight controller
> **Type:** note
> **Tags:** status:draft, validation:researched, safety; last-reviewed is set to today on publish
> **Back-links added to:** "BEC wiring"
>
> Back-links: "BEC wiring" (same level): its readers wire the servo rail, and this is the failure that wiring causes. Not linked back: "Flight controller pinout" (lower; linked from the text only) and the Avionics overview (higher; the chapter already leads there).
>
> To decide: you bench-tested this on 12 Oct. Mark it `validation:tested`? Then I'll link the test log entry for that session.
>
> Publish, change something, or cancel?

## The draft file (clients with file access)

For a page longer than about 40 lines, also write the markdown to `~/.leviwiki/drafts/<slug>.md` and give its full path, so the human can edit it. Never write it into the current directory (often a code repository). If they edit it, read it back and propose again: the old token no longer matches.

## After publishing

Report the url, the back-links written (and any not, with why), the attachments, and how to undo: an edit or conversion is restored from the page's Revisions in BookStack (a conversion that fails its read-back names the revision), a new page is deleted by a person.
