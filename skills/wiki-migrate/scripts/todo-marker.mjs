// The rule for a deliberate TODO marker on a wiki page, for the draft check (check-ledger.mjs).
//
// A marker is `TODO: text` or `TODO(name): text` at the start of a line, after optional whitespace and any of
// these prefixes: block quote `>`, list bullet (`-`, `*`, `+`, `1.`, `1)`), checkbox (`[ ]`, `[x]`), heading `#`.
// Upper case `TODO`, text after the colon required, outside fenced code, indented code (four spaces or a tab after a
// blank line, outside a list item) and inline code. The prefix may be wrapped in emphasis, as it is in the page's
// HTML: `**TODO:** x`, `**TODO**: x`, `__TODO(anna):__ x`, `*TODO:* x`, or the whole line `**TODO: x**` (the closing
// marks equal to the opening ones; they are not part of the marker's line). Not a marker: `todo`, `TODO` or `TODO:`
// alone on a line, a sentence that mentions the word, unbalanced marks.
//
// This is the markdown half of the wiki's own matcher (the plugin's server checks every page weekly with it and
// reports the pages that hold a marker to the Area's Team Lead or the stewards). A skill ships on its own and cannot
// import the server's code, so this is a copy; the repository tests that both give the same answer on a shared list
// of cases. Change both together.

/** The longest a marker's line is kept. */
export const TODO_LINE_MAX = 200;

const PREFIX = String.raw`[ \t]*(?:(?:>|[-*+][ \t]|\d{1,9}[.)][ \t]|\[[ xX]\][ \t]|#{1,6}[ \t])[ \t]*)*`;
const HEAD = new RegExp(`^${PREFIX}(\\*{1,3}|_{1,3})?(TODO(?:\\(\\s*([^()\\s][^()]{0,79}?)\\s*\\))?)(.*)$`);
const FENCE = /^[ \t]*(?:>[ \t]*)*(`{3,}|~{3,})(.*)$/;
const LIST_ITEM = /^ {0,3}(?:[-*+]|\d{1,9}[.)])[ \t]/;
const INDENTED = /^(?: {4}|\t)/;

/**
 * Parses one line as a marker (emphasis marks around the prefix allowed).
 * @param {string} text One line.
 * @returns {{marker: {line: string, name?: string}, rest: string} | undefined} The marker and the text after the colon, or undefined.
 */
function parseMarkerLine(text) {
  const m = HEAD.exec(text);
  if (!m) return undefined;
  const open = m[1] ?? "";
  let tail = m[4];
  let rest;
  if (!open) {
    if (!tail.startsWith(":")) return undefined;
    rest = tail.slice(1);
  } else if (tail.startsWith(`${open}:`) || tail.startsWith(`:${open}`)) {
    rest = tail.slice(open.length + 1);
    // `*TODO:** x` has more marks after the colon than before the word: not balanced.
    if (/^[*_]/.test(rest)) return undefined;
  } else if (tail.startsWith(":") && tail.trimEnd().endsWith(open)) {
    tail = tail.trimEnd();
    rest = tail.slice(1, tail.length - open.length);
  } else return undefined;
  if (!/\S/.test(rest)) return undefined;
  const line = `${m[2]}:${rest}`.trimEnd();
  return { marker: { line: line.length > TODO_LINE_MAX ? `${line.slice(0, TODO_LINE_MAX - 1).trimEnd()}…` : line, ...(m[3] ? { name: m[3] } : {}) }, rest };
}

/**
 * Reads markdown line by line and says for each which marker it holds, if any; code (fenced, or indented after a blank line outside a list item) is skipped.
 * @param {string} markdown A page draft.
 * @returns {{raw: string, marker?: {line: string, name?: string}, rest?: string}[]} One entry per line (split at `\n`).
 */
function scanLines(markdown) {
  const out = [];
  let fence;
  let blankBefore = true;
  let inCodeBlock = false;
  let inList = false;
  for (const raw of String(markdown).split("\n")) {
    const text = raw.replace(/\r$/, "");
    if (fence) {
      const close = FENCE.exec(text);
      if (close && close[1][0] === fence.char && close[1].length >= fence.length && close[2].trim() === "") fence = undefined;
      out.push({ raw });
      continue;
    }
    if (text.trim() === "") {
      blankBefore = true;
      out.push({ raw });
      continue;
    }
    if (INDENTED.test(text) && ((blankBefore && !inList) || inCodeBlock)) {
      inCodeBlock = true;
      blankBefore = false;
      out.push({ raw });
      continue;
    }
    inCodeBlock = false;
    if (!INDENTED.test(text)) inList = LIST_ITEM.test(text) || (inList && !blankBefore);
    blankBefore = false;
    const open = FENCE.exec(text);
    // A backtick fence's info string holds no backtick: "```code``` text" is an inline span, not a fence.
    if (open && !(open[1][0] === "`" && open[2].includes("`"))) {
      fence = { char: open[1][0], length: open[1].length };
      out.push({ raw });
      continue;
    }
    const parsed = parseMarkerLine(text);
    out.push(parsed ? { raw, marker: parsed.marker, rest: parsed.rest } : { raw });
  }
  return out;
}

/**
 * The markers in markdown, in text order.
 * @param {string} markdown A page draft.
 * @returns {{line: string, name?: string}[]} One entry per marker: the line from `TODO` on (trimmed, cut to TODO_LINE_MAX) and the name in `TODO(name):`, if any. Code is skipped; a line that starts with inline code is not a marker.
 */
export function findTodoMarkers(markdown) {
  return scanLines(markdown).flatMap((l) => (l.marker ? [l.marker] : []));
}

/**
 * @param {string} markdown A page draft.
 * @returns {string} The draft with each marker line reduced to the text after `TODO:` / `TODO(name):`, so the word that makes it a deliberate marker is gone and what it says is still checked for placeholders.
 */
export function withoutMarkerWord(markdown) {
  return scanLines(markdown)
    .map((l) => (l.marker ? l.rest.replace(/^[ \t]+/, "") : l.raw))
    .join("\n");
}
