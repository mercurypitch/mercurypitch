// ============================================================
// license-text: a license text as Licenses and credits draws it
// ============================================================
//
// Licenses keep their authors' hard line breaks, made for a terminal 70 to
// 80 columns wide. A phone fits about 45 of those characters on a line, so
// every stored line wrapped again and left a stub: 14 of them in an MIT text
// at 320 px. third-party-notices.json keeps each text verbatim; only what is
// drawn is flowed, here.
//
// The flow joins the lines an author wrapped inside a paragraph and keeps
// apart what was laid out by line: blank lines, list items, indented blocks,
// headings, copyright lines, labelled lines ("URL: ..."), table rows and
// short lines. A rule line ("=====") is a piece of its own, so the screen
// keeps it on one line and clips it. A join puts one space where the break
// and the spaces around it were, so the words never change: what is drawn,
// with every run of whitespace collapsed to one space, is what is stored,
// collapsed the same way. A flow that cannot hold that draws the text as
// stored (orAsStored), and a test holds every text the list can carry to it
// (scripts/third-party-texts-flow.test.mjs, and assert-bundle over the
// generated file).

/** A stretch of drawn text, or one rule line to keep on a line of its own. */
export interface Piece {
  readonly rule: boolean
  readonly text: string
}

/** A blank line: kept, and it ends a paragraph. */
const BLANK = /^\s*$/

/** Three or more of "=", "-", "*" and "_", alone on a line. */
const RULE = /^[ \t]*(?:[=\-*_][ \t]*){3,}$/

/**
 * A list item's marker and the space after it: "-", "1.", "(a)", "iv)", or
 * a bare "2.1" with a capital after it. A bare number before a word in lower
 * case is a reference the sentence goes on with: MPL-2.0 wraps "under
 * Section" / "2.1 of this License".
 */
const ITEM =
  /^[ \t]*(?:(?:[-*+\u2022]|\(?(?:\d+(?:\.\d+)*|[a-zA-Z]|[ivxlcdmIVXLCDM]{1,6})[.)])[ \t]+(?=\S)|\d+(?:\.\d+)+[ \t]+(?=[^\sa-z]))/

/**
 * A line that starts a line of its own, though a long one may wrap onto the
 * next: a copyright, a comment, a quote, a table row, a labelled field, a
 * file named with its copyright.
 */
const OWN =
  /^[ \t]*(?:Copyright\b|COPYRIGHT\b|\([Cc]\)|\u00a9|\/\/|\/\*|\*\/|>|\||[A-Z][A-Za-z0-9 ./_-]{0,30}:[ \t]+\S|[^\s:]{1,40}:[ \t]+(?:Copyright|COPYRIGHT|\([Cc]\)|\u00a9))/

/**
 * A line that stands alone, joined to nothing on either side: a markdown
 * heading, a row of aligned columns, a name with an email address.
 */
const ALONE = /^[ \t]*#|\S(?: {3,}|\t)\S|<[^<>\s]+@[^<>\s]+>\s*$/

/** A line that ends a sentence or a clause. */
const ENDS = /[.!?;:]["')\]]*[ \t]*$/

/** A line shorter than this was broken by its author, not by a margin. */
const MIN_FULL = 40

/**
 * How far short of a paragraph's margin a line may end and still have been
 * wrapped there, counting the next line's first word: hand-wrapped texts
 * have a ragged margin (Apache-2.0 leaves up to 8 columns, CC BY 4.0 up to
 * 15). After the end of a sentence the line must reach the margin, since a
 * list without markers breaks there.
 */
const SLACK = 16
const SLACK_AFTER_SENTENCE = 3

/** Columns a line's text takes, a tab reaching the next multiple of 8. */
function columns(text: string): number {
  let width = 0
  for (const char of text) {
    width = char === '\t' ? width + 8 - (width % 8) : width + 1
  }
  return width
}

const indentOf = (line: string): number =>
  columns(/^[ \t]*/.exec(line)?.[0] ?? '')

const isRule = (line: string | undefined): boolean =>
  line !== undefined && RULE.test(line)

const breaks = (line: string | undefined): boolean =>
  line === undefined || BLANK.test(line) || isRule(line)

/**
 * Whether a rule under a line makes it a heading: the rule is drawn to the
 * line's length, or the line is a paragraph of its own. A rule under the
 * last line of a longer paragraph only ends the paragraph.
 */
function underlined(lines: readonly string[], index: number): boolean {
  const rule = lines[index + 1]
  if (rule === undefined || !isRule(rule)) return false
  const width = columns((lines[index] ?? '').trim())
  return breaks(lines[index - 1]) || Math.abs(columns(rule.trim()) - width) <= 2
}

/**
 * The margin of each line's paragraph: the widest line in it that could
 * have been wrapped (a line with a space inside, not standing alone), or
 * the widest line when none could.
 */
function margins(lines: readonly string[]): number[] {
  const margin = new Array<number>(lines.length).fill(0)
  let start = 0
  while (start < lines.length) {
    if (breaks(lines[start])) {
      start += 1
      continue
    }
    let end = start
    let wrappable = 0
    let widest = 0
    while (end < lines.length && !breaks(lines[end])) {
      const line = (lines[end] ?? '').trimEnd()
      widest = Math.max(widest, columns(line))
      if (/\S[ \t]+\S/.test(line.trim()) && !ALONE.test(line)) {
        wrappable = Math.max(wrappable, columns(line))
      }
      end += 1
    }
    margin.fill(wrappable || widest, start, end)
    start = end
  }
  return margin
}

/** Whether a line reaches far enough to have been wrapped before `next`. */
function full(line: string, next: string, margin: number): boolean {
  const width = columns(line.trimEnd())
  if (width < MIN_FULL) return false
  const word = columns(/^\S+/.exec(next.trimStart())?.[0] ?? '')
  const short = margin - (width + 1 + word)
  return short <= (ENDS.test(line) ? SLACK_AFTER_SENTENCE : SLACK)
}

/** The indents a paragraph's lines go on at: its own, or an item's two. */
interface Open {
  readonly at: number
  readonly or?: number
}

/**
 * A text flowed for the screen: its wrapped paragraphs joined, its rule
 * lines as pieces of their own. Unchecked: flowText is what draws.
 */
export function flowLines(stored: string): readonly Piece[] {
  const lines = stored.split('\n')
  const margin = margins(lines)
  const pieces: Piece[] = []
  // The drawn text since the last rule, in parts: the last part is always
  // the end of the line before, so a join trims only that line, never the
  // whole text so far (ORT's notices are 325,017 characters).
  let parts: string[] = []
  const flush = (): void => {
    const text = parts.join('')
    if (text !== '') pieces.push({ rule: false, text })
    parts = []
  }
  let open: Open | null = null

  lines.forEach((line, index) => {
    const before = index === 0 ? '' : '\n'
    if (BLANK.test(line)) {
      parts.push(before, line)
      open = null
      return
    }
    if (isRule(line)) {
      parts.push(before)
      flush()
      pieces.push({ rule: true, text: line })
      open = null
      return
    }
    const alone = ALONE.test(line) || underlined(lines, index)
    const item = ITEM.exec(line)
    const indent = indentOf(line)
    const at: Open | null = open
    const joins =
      at !== null &&
      !alone &&
      item === null &&
      !OWN.test(line) &&
      (indent === at.at || indent === at.or) &&
      full(lines[index - 1] ?? '', line, margin[index] ?? 0)
    if (joins) {
      const last = parts.length - 1
      parts[last] = (parts[last] ?? '').replace(/[ \t]+$/, '')
      parts.push(' ', line.replace(/^[ \t]+/, ''))
      return
    }
    parts.push(before, line)
    open = alone
      ? null
      : item === null
        ? { at: indent }
        : { at: columns(item[0]), or: indent }
  })
  flush()
  return pieces.length > 0 ? pieces : [{ rule: false, text: '' }]
}

/** The text a run of pieces draws. */
export function drawnText(pieces: readonly Piece[]): string {
  return pieces.map((piece) => piece.text).join('')
}

/** Whether two texts are the same once every run of whitespace is one space. */
export function sameWords(drawn: string, stored: string): boolean {
  return drawn.replace(/\s+/g, ' ') === stored.replace(/\s+/g, ' ')
}

/** The pieces, or the text as stored when they would change its words. */
export function orAsStored(
  stored: string,
  pieces: readonly Piece[],
): readonly Piece[] {
  return sameWords(drawnText(pieces), stored)
    ? pieces
    : [{ rule: false, text: stored }]
}

/** A text as the screen draws it. */
export function flowText(stored: string): readonly Piece[] {
  return orAsStored(stored, flowLines(stored))
}

// ---------- Drawing a long text a stretch at a time ----------
//
// The longest text, ORT's third-party notices, is 325,017 characters: built
// and laid out in one go it took one 480 to 560 ms task at 6x CPU, and Back
// waited behind it. The screen draws a text's first stretch with itself,
// about a screenful, and the rest a stretch a frame, each flowed on its own;
// closing the screen stops the rest.

/** The first stretch: more than a phone's screenful of text. */
export const FIRST_STRETCH = 4000

/** Each later stretch, drawn in a frame of its own. */
export const STRETCH = 12_000

/**
 * A text cut into stretches to draw one at a time: the first `first`
 * characters or a little more, the rest `size` or a little more. Each cut
 * comes after a line's end, at a blank line when one comes within `size`
 * of the mark (so a paragraph is flowed whole), and each stretch but the
 * last ends with its line break. Joined, the stretches are the text.
 */
export function stretchesOf(
  text: string,
  first = FIRST_STRETCH,
  size = STRETCH,
): string[] {
  const stretches: string[] = []
  let start = 0
  let length = first
  while (text.length - start > length) {
    const mark = start + length
    const blank = text.indexOf('\n\n', mark - 1)
    const cut =
      blank !== -1 && blank < mark + size
        ? blank + 1
        : text.indexOf('\n', mark) + 1
    if (cut <= start || cut >= text.length) break
    stretches.push(text.slice(start, cut))
    start = cut
    length = size
  }
  stretches.push(text.slice(start))
  return stretches
}

/** A source of frames: run a step at the next one; returns a cancel. */
export interface Frames {
  next(step: () => void): () => void
}

/** The browser's frames, or a timer where there are none. */
export const FRAMES: Frames = {
  next(step) {
    if (typeof requestAnimationFrame === 'function') {
      const id = requestAnimationFrame(() => {
        step()
      })
      return () => {
        cancelAnimationFrame(id)
      }
    }
    const id = setTimeout(step, 16)
    return () => {
      clearTimeout(id)
    }
  },
}

/**
 * Draw stretches one a frame, in order, so the screen answers a tap between
 * any two. Returns a cancel that stops the ones not yet drawn.
 */
export function drawLater(
  rest: readonly string[],
  draw: (stretch: string) => void,
  frames: Frames = FRAMES,
): () => void {
  let index = 0
  let waiting: (() => void) | null = null
  const step = (): void => {
    waiting = null
    const stretch = rest[index]
    if (stretch === undefined) return
    index += 1
    draw(stretch)
    if (index < rest.length) waiting = frames.next(step)
  }
  if (rest.length > 0) waiting = frames.next(step)
  return () => {
    index = rest.length
    waiting?.()
    waiting = null
  }
}

/**
 * The words the screen would draw for a text, stretch by stretch and before
 * the fallback to the text as stored: what the checks hold to the stored
 * text.
 */
export function flowedText(stored: string): string {
  return stretchesOf(stored)
    .map((stretch) => drawnText(flowLines(stretch)))
    .join('')
}
