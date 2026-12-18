# Files: staging, extraction, attachment, images

Read this when the material includes a file (datasheet, log, CSV, image, CAD, slide deck) or a link to one.

Every file becomes a BookStack attachment on a searchable stub page; the stub's text is what search finds. Stage the file first — nothing is written to the wiki yet:

- **Laptop install (the tool takes `path`):** call `stage_file` with the file's path; it hashes and checks the file and returns its sha256.
- **Hosted gateway (the tool takes `filename`, `contentType`, `sha256`, `sizeBytes`):** compute the file's sha256 and size in bytes yourself first, call `stage_file` with them, then PUT the bytes to the returned `uploadUrl` with exactly `requiredContentType` as Content-Type, e.g. `curl -T <file> -H 'Content-Type: <requiredContentType>' <uploadUrl>`. The URL works once; a 400 means the bytes didn't match what you declared: call it again for a new URL. `alreadyStaged: true` means skip the PUT. If you cannot run a command to PUT the file, say so and suggest the laptop install; never paste file contents into a tool call instead.

Staged files wait a few hours like a preview (the preview's files line says how long). The `publish` preview names hashes that are not staged (`filesNotStaged`): stage those before the human's yes. List every file's sha256 in the draft's `assetHashes`: `confirm` attaches exactly those.

Then `extract_asset` (sha256 + kind) for datasheet/slides/tabular/log to get text back, and by kind:

- **Datasheet (PDF):** `extract_asset` (kind: datasheet) → reference stub (`asset:datasheet`) + key specs in the At-a-glance table; the PDF is attached. Put in the table the specs LEVITUM actually uses or measured; the full spec stays in the PDF (do not retype it: the scope check in SKILL.md Step 5).
- **Log:** `extract_asset` (kind: log) → note/reference summary (`asset:log`); for a test session draft the summary from the `log` template and name the attached file under Raw data. NEVER embed the raw log.
- **Spreadsheet or table (`asset:tabular`: csv, tsv, xlsx):** csv/tsv → `extract_asset` (kind: tabular); small → table; large → summary + attached file. xlsx has no extractor: attach it, describe its sheets only from what the user tells you, or have them export to csv. Never tag `asset:csv` (deprecated).
- **Image for a page:** describe what you actually SEE (never invent values); the description is the searchable text. Stage the image, then `propose({kind: "upload_image", input: {pageId, sha256, name?}})` puts it into the page's gallery and returns the markdown to embed; the page text is not changed, so put that markdown in with `edit` (for a new page: publish it first, the gallery needs a page id). png, jpeg, gif, webp only; images are not scanned for secrets, so look at it first.
- **CAD/binary:** reference stub (`asset:cad`) with name/revision/subsystem; no extractor; describe from what you already know.
- **Slide deck (.pptx):** `extract_asset` (kind: slides) → extract durable items into their homes; create ONE dated meeting-record page linking them; attach the deck to it. Extract only what slides state; flag inferred items `confidence:low`.
- **OneDrive/SharePoint link:** reference stub linking the file where it lives (no staging, no attachment); describe only what the user tells you or search returned.
- **GitHub repo:** reference stub in the owning Area linking the repo (`source:github`); do NOT copy the README in: the repo is the source of truth.

After `confirm`, the result lists each file in `attachments`. One with `attached: false` (usually expired) is staged again and then attached with `attach_file {pageId, sha256, previewToken}` (the confirm token, no new preview as long as the hash was in the confirmed draft).
