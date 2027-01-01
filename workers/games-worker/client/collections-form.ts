// ============================================================
// Collections form — the fields of one question, and what a card says of it
// ============================================================
//
// Inspired by TokenCircles' LineForm ("questions on a line"): a vertical wire
// of round nodes that lights up as the rows fill, with everything optional
// behind dashed chips. The form is drawn from what was typed (`Typed`), letter
// for letter, whether that is a question already or not.

import { PARTY_PACK_TEXT_LIMITS } from '../../../src/lib/party-game-packs'
import { escapeHtml } from '../../party-shared/client/dom'
import type { PlayableGameId } from '../games/registry'
import type { GamesLocale } from '../src/i18n'
import type { CollectionsCopy } from './collections-copy'
import type { Entry, TextField, Typed } from './collections-entries'
import { finishTyped, MAX_FIELD_CHARS, shownTyped, typedFrom, } from './collections-entries'

const LETTERS = ['A', 'B', 'C', 'D']
const OPTIONS = ['opt0', 'opt1', 'opt2', 'opt3'] as const
const KINDS = ['choice', 'type', 'two_lies', 'estimate'] as const

/** The optional fields somebody asked to see. */
export interface OpenFields {
  hint: boolean
  expl: boolean
  hints: boolean
}

export type LineName =
  | 'prompt'
  | 'options'
  | 'answer'
  | 'estAns'
  | 'range'
  | 'statement'
  | 'stances'
  | 'hint'
  | 'expl'
  | 'hints'

const LINE_OF: { [field in TextField]: LineName } = {
  prompt: 'prompt',
  opt0: 'options',
  opt1: 'options',
  opt2: 'options',
  opt3: 'options',
  answer: 'answer',
  estAns: 'estAns',
  estUnit: 'estAns',
  estMin: 'range',
  estMax: 'range',
  hint: 'hint',
  expl: 'expl',
  statement: 'statement',
  stanceA: 'stances',
  stanceB: 'stances',
  hintsA: 'hints',
  hintsB: 'hints',
}

const MAX_CHARS: { [field in TextField]: number } = {
  prompt: PARTY_PACK_TEXT_LIMITS.quizPrompt,
  opt0: PARTY_PACK_TEXT_LIMITS.quizOption,
  opt1: PARTY_PACK_TEXT_LIMITS.quizOption,
  opt2: PARTY_PACK_TEXT_LIMITS.quizOption,
  opt3: PARTY_PACK_TEXT_LIMITS.quizOption,
  answer: PARTY_PACK_TEXT_LIMITS.quizAnswerText,
  estAns: 32,
  estUnit: PARTY_PACK_TEXT_LIMITS.quizUnit,
  estMin: 32,
  estMax: 32,
  hint: PARTY_PACK_TEXT_LIMITS.quizHint,
  expl: PARTY_PACK_TEXT_LIMITS.quizExplanation,
  statement: PARTY_PACK_TEXT_LIMITS.debateStatement,
  stanceA: PARTY_PACK_TEXT_LIMITS.debateStance,
  stanceB: PARTY_PACK_TEXT_LIMITS.debateStance,
  hintsA: MAX_FIELD_CHARS,
  hintsB: MAX_FIELD_CHARS,
}

const LINE_ICONS: { [line in LineName]: string } = {
  prompt:
    '<path d="M7.4 7.3a2.7 2.7 0 0 1 5.2.9c0 1.8-2.6 2.1-2.6 3.8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><circle cx="10" cy="15.2" r="1" fill="currentColor"/>',
  statement:
    '<path d="M7.4 7.3a2.7 2.7 0 0 1 5.2.9c0 1.8-2.6 2.1-2.6 3.8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><circle cx="10" cy="15.2" r="1" fill="currentColor"/>',
  options:
    '<path d="M4.5 6.5h11M4.5 10.5h11M4.5 14.5h7" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
  answer:
    '<path d="M4.5 10.5l3.6 3.6 7.4-7.8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  estAns:
    '<path d="M4.5 10.5l3.6 3.6 7.4-7.8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  range:
    '<path d="M4 13.5h12M6.5 10.5v3M10 8v5.5M13.5 10.5v3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  stances:
    '<path d="M4 7h12M12.5 4l3.5 3-3.5 3M16 13H4M7.5 10L4 13l3.5 3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
  hint: '<path d="M10 3.5a4.5 4.5 0 0 0-2.5 8.2v1.6h5v-1.6A4.5 4.5 0 0 0 10 3.5zM8 16h4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
  hints:
    '<path d="M10 3.5a4.5 4.5 0 0 0-2.5 8.2v1.6h5v-1.6A4.5 4.5 0 0 0 10 3.5zM8 16h4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
  expl: '<path d="M5 4.5h10a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1zM7 8.2h6M7 11.6h4.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
}

/** The id of a field's input. */
export const inputId = (field: TextField): string => `ci-${field}`

const textOf = (typed: Typed, field: TextField): string =>
  typed.text[field] ?? ''

const isFilled = (typed: Typed, field: TextField): boolean =>
  textOf(typed, field).trim() !== ''

/** Whether the wire lights up at this line. */
function isAnswered(typed: Typed, line: LineName): boolean {
  if (line === 'prompt') return textOf(typed, 'prompt').trim().length >= 4
  if (line === 'statement') {
    return textOf(typed, 'statement').trim().length >= 6
  }
  const fields = Object.keys(LINE_OF) as TextField[]
  const filled = fields.filter(
    (field) => LINE_OF[field] === line && isFilled(typed, field),
  )
  return filled.length >= (line === 'options' ? 2 : 1)
}

// ── One line ─────────────────────────────────────────────────

interface Drawn {
  typed: Typed
  c: CollectionsCopy
}

function lineHtml(
  { typed }: Drawn,
  line: LineName,
  body: string,
  cls = '',
): string {
  const on = isAnswered(typed, line) ? 'is-answered' : ''
  return `
    <div class="lf-line ${on} ${cls}" data-line="${line}">
      <span class="lf-wire" aria-hidden="true"><i></i></span>
      <span class="lf-mark" aria-hidden="true"><svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">${LINE_ICONS[line]}</svg></span>
      <div class="lf-content">
        ${body}
        <p class="lf-error" data-error-for="${line}" role="alert" hidden></p>
      </div>
    </div>`
}

/** The attributes every input and textarea has. */
function fieldAttrs(
  { c }: Drawn,
  field: Exclude<TextField, (typeof OPTIONS)[number]>,
): string {
  const [label, placeholder] = c.field[field]
  return `id="${inputId(field)}" data-text="${field}" autocomplete="off" maxlength="${MAX_CHARS[field]}" placeholder="${escapeHtml(placeholder ?? '')}" aria-label="${escapeHtml(label ?? '')}"`
}

const tagHtml = ({ c }: Drawn, field: keyof CollectionsCopy['field']): string =>
  `<span class="lf-tag">${escapeHtml(c.field[field][0] ?? '')}</span>`

function areaHtml(
  drawn: Drawn,
  field: keyof CollectionsCopy['field'],
  cls = '',
  rows = 1,
): string {
  const text = escapeHtml(textOf(drawn.typed, field))
  // A line break right after the tag would be swallowed.
  return `<textarea class="lf-textarea ${cls}" rows="${rows}" ${fieldAttrs(drawn, field)}>\n${text}</textarea>${tagHtml(drawn, field)}`
}

function inputHtml(
  drawn: Drawn,
  field: keyof CollectionsCopy['field'],
  cls = '',
  more = '',
): string {
  const value = escapeHtml(textOf(drawn.typed, field))
  return `<input class="lf-input ${cls}" type="text" ${more} value="${value}" ${fieldAttrs(drawn, field)} />${tagHtml(drawn, field)}`
}

/**
 * Text and not a number field: that one says nothing of a number that isn't
 * finished, and an iPhone's number pad has no minus.
 */
function numberHtml(
  drawn: Drawn,
  field: 'estAns' | 'estMin' | 'estMax',
): string {
  const isApple = /iP(hone|ad|od)|Macintosh/.test(window.navigator.userAgent)
  const pad = isApple ? '' : 'inputmode="decimal"'
  return inputHtml(drawn, field, 'lf-num', pad)
}

const twinHtml = (first: string, second: string, sides = ['', '']): string =>
  `<div class="lf-twin"><div class="lf-slot ${sides[0] ?? ''}">${first}</div><div class="lf-slot ${sides[1] ?? ''}">${second}</div></div>`

const rowHtml = (body: string): string =>
  `<div class="lf-row lf-title-row">${body}</div>`

// ── A quiz question ──────────────────────────────────────────

function optionsHtml(drawn: Drawn): string {
  const { typed, c } = drawn
  const isLies = typed.kind === 'two_lies'
  const rows = OPTIONS.slice(0, isLies ? 3 : 4).map((field, i) => {
    const letter = LETTERS[i] ?? ''
    const isCorrect = i === typed.correct
    const placeholder = `${isLies ? c.lie : c.option} ${letter}`
    return `
      <div class="lf-opt-row ${isCorrect ? 'is-correct' : ''}" data-option="${i}">
        <button type="button" class="lf-opt-pick" data-act="correct" data-id="${i}" aria-pressed="${String(isCorrect)}" aria-label="${escapeHtml(`${c.correct}: ${letter}`)}">${letter}</button>
        <input id="${inputId(field)}" data-text="${field}" class="lf-input lf-opt-input" type="text" autocomplete="off" maxlength="${MAX_CHARS[field]}" value="${escapeHtml(textOf(typed, field))}" placeholder="${escapeHtml(placeholder)}" aria-label="${escapeHtml(placeholder)}" />
        <span class="lf-opt-badge">${escapeHtml(c.correct)}</span>
      </div>`
  })
  const head = isLies ? c.pickTruth : c.pickChoice
  return lineHtml(
    drawn,
    'options',
    `<div class="lf-opts-head">${escapeHtml(head)}</div><div class="lf-opts">${rows.join('')}</div>`,
  )
}

function answerHtml(drawn: Drawn): string {
  const { kind } = drawn.typed
  if (kind === 'type') {
    const body = `<div class="lf-row">${inputHtml(drawn, 'answer')}</div>`
    return lineHtml(drawn, 'answer', body)
  }
  if (kind !== 'estimate') return optionsHtml(drawn)
  const number = twinHtml(
    numberHtml(drawn, 'estAns'),
    inputHtml(drawn, 'estUnit'),
    ['is-main', 'is-side'],
  )
  const range = twinHtml(
    numberHtml(drawn, 'estMin'),
    numberHtml(drawn, 'estMax'),
  )
  return lineHtml(drawn, 'estAns', number) + lineHtml(drawn, 'range', range)
}

const chipHtml = (name: keyof OpenFields, label: string): string =>
  `<button type="button" class="lf-chip" data-act="more" data-id="${name}">+ ${escapeHtml(label)}</button>`

const chipsHtml = (chips: string[]): string =>
  chips.length === 0 ? '' : `<div class="lf-more">${chips.join('')}</div>`

function quizHtml(drawn: Drawn, open: OpenFields): string {
  const { typed, c } = drawn
  const track = KINDS.map((kind) => {
    const isOn = kind === typed.kind
    return `<button type="button" class="lf-seg ${isOn ? 'is-on' : ''}" role="radio" aria-checked="${String(isOn)}" data-act="kind" data-id="${kind}">${escapeHtml(c.kinds[kind])}</button>`
  })
  let lines = ''
  const chips: string[] = []
  for (const field of ['hint', 'expl'] as const) {
    if (open[field] || textOf(typed, field) !== '') {
      const body = rowHtml(areaHtml(drawn, field))
      lines += lineHtml(drawn, field, body, 'lf-reveal')
    } else {
      chips.push(chipHtml(field, c.more[field]))
    }
  }
  return `
    <div class="lf-track" role="radiogroup">${track.join('')}</div>
    <div class="lf-path">
      ${lineHtml(drawn, 'prompt', rowHtml(areaHtml(drawn, 'prompt', 'lf-title-input')))}
      ${answerHtml(drawn)}
      ${lines}
    </div>
    ${chipsHtml(chips)}`
}

// ── A debate prompt ──────────────────────────────────────────

function debateHtml(drawn: Drawn, open: OpenFields): string {
  const { typed, c } = drawn
  const isOpen =
    open.hints || textOf(typed, 'hintsA') + textOf(typed, 'hintsB') !== ''
  const hints = isOpen
    ? lineHtml(
        drawn,
        'hints',
        twinHtml(
          areaHtml(drawn, 'hintsA', '', 2),
          areaHtml(drawn, 'hintsB', '', 2),
        ),
        'lf-reveal',
      )
    : ''
  const statement = rowHtml(areaHtml(drawn, 'statement', 'lf-title-input'))
  const stances = twinHtml(
    inputHtml(drawn, 'stanceA'),
    inputHtml(drawn, 'stanceB'),
  )
  return `
    <div class="lf-path">
      ${lineHtml(drawn, 'statement', statement)}
      ${lineHtml(drawn, 'stances', stances)}
      ${hints}
    </div>
    ${chipsHtml(isOpen ? [] : [chipHtml('hints', c.more.hints)])}`
}

export function renderFields(
  gameId: PlayableGameId,
  typed: Typed,
  c: CollectionsCopy,
  open: OpenFields,
): string {
  const drawn: Drawn = { typed, c }
  return gameId === 'quiz' ? quizHtml(drawn, open) : debateHtml(drawn, open)
}

// ── The form once it is on the page ──────────────────────────

const lineAt = (line: LineName): HTMLElement | null =>
  document.querySelector<HTMLElement>(`[data-line="${line}"]`)

function clearError(line: LineName): void {
  const el = lineAt(line)
  if (el === null) return
  el.classList.remove('is-wrong')
  const error = el.querySelector<HTMLElement>('.lf-error')
  if (error !== null) {
    error.hidden = true
    error.innerHTML = ''
  }
  const wrong = el.querySelectorAll('[aria-invalid]')
  for (let i = 0; i < wrong.length; i += 1) {
    wrong[i]?.removeAttribute('aria-invalid')
  }
}

/** Lights the line of a field up, or not, and takes back what was wrong. */
export function syncLine(field: TextField, typed: Typed): void {
  const line = LINE_OF[field]
  clearError(line)
  lineAt(line)?.classList.toggle('is-answered', isAnswered(typed, line))
}

export function syncCorrect(correct: number): void {
  const rows = document.querySelectorAll<HTMLElement>('[data-option]')
  for (let i = 0; i < rows.length; i += 1) {
    const isOn = rows[i]?.getAttribute('data-option') === String(correct)
    rows[i]?.classList.toggle('is-correct', isOn)
    rows[i]
      ?.querySelector('.lf-opt-pick')
      ?.setAttribute('aria-pressed', String(isOn))
  }
  clearError('options')
}

const ERROR_GLYPH =
  '<svg class="lf-err-ic" viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 4.7v4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="8" cy="11.3" r="0.85" fill="currentColor"/></svg>'

/** Says at a field what it still needs, and goes there. */
export function showProblem(field: TextField, message: string): void {
  const names = Object.keys(LINE_ICONS) as LineName[]
  for (const line of names) clearError(line)
  const line = lineAt(LINE_OF[field])
  const error = line?.querySelector<HTMLElement>('.lf-error') ?? null
  if (line === null || error === null) return
  line.classList.add('is-wrong')
  error.innerHTML = `${ERROR_GLYPH}<span>${escapeHtml(message)}</span>`
  error.hidden = false
  const input = document.getElementById(inputId(field))
  if (input === null) return
  input.setAttribute('aria-invalid', 'true')
  input.scrollIntoView({ behavior: 'smooth', block: 'center' })
  input.focus()
}

// ── What a card says ─────────────────────────────────────────

export interface Summary {
  /** "3. Procjena" */
  badge: string
  title: string
  /** The answer, or what the question still misses. */
  sub: string
  /** Empty once the game can use it as it stands. */
  tag: string
}

function quizSub({ text, kind, correct }: Typed, c: CollectionsCopy): string {
  if (kind === 'type') return `${c.answerKey}: ${text.answer ?? ''}`
  if (kind === 'estimate') {
    const unit = text.estUnit === undefined ? '' : ` ${text.estUnit}`
    const range = `${text.estMin ?? ''}–${text.estMax ?? ''}`
    return `${c.correct}: ${text.estAns ?? ''}${unit} (${range})`
  }
  const right = text[OPTIONS[correct] ?? 'opt0'] ?? ''
  return `${c.correct}: ${LETTERS[correct] ?? 'A'} · ${right}`
}

const debateSub = ({ text }: Typed): string =>
  `${text.stanceA ?? ''} / ${text.stanceB ?? ''}`

export function summarize(
  gameId: PlayableGameId,
  locale: GamesLocale,
  entry: Entry,
  place: { n: number; isFull: boolean },
  c: CollectionsCopy,
): Summary {
  const { id, done, typed } = entry
  const made = typed === null ? null : finishTyped(gameId, locale, id, typed)
  const problem = made === null || made.ok ? null : made.problem
  const shown = made?.ok === true ? typedFrom(made.item) : shownTyped(entry)
  const isQuiz = gameId === 'quiz'
  const text = (isQuiz ? shown.text.prompt : shown.text.statement) ?? ''
  const label = isQuiz ? c.kinds[shown.kind] : c.debateTag
  let sub = isQuiz ? quizSub(shown, c) : debateSub(shown)
  let tag = problem === null ? '' : c.unfinishedChange
  if (done === null) {
    tag = c.unfinished
    if (place.isFull) sub = c.problem.full
  }
  if (problem !== null) sub = c.problem[problem]
  return {
    badge: `${place.n}. ${label}`,
    title: text.trim() === '' ? c.noText : text,
    sub,
    tag,
  }
}
