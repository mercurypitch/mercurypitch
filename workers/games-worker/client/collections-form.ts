// ============================================================
// Custom Collection Maker — LineForm composer renderers & inline validation
// ============================================================
//
// Inspired by TokenCircles' LineForm ("questions on a line"):
//   - Orbital circle nodes linked by a vertical wire that lights up as rows fill
//   - Borderless underline typography instead of heavy nested grey boxes
//   - Optional fields (hint, explanation, debate hints) tucked behind dashed chips
//   - Field-scoped inline validation errors returned with field + focus target

import { PARTY_PACK_TEXT_LIMITS } from '../../../src/lib/party-game-packs'
import { escapeHtml } from '../../party-shared/client/dom'
import type { CustomDebatePrompt } from '../games/debate/types'
import type { CustomQuizQuestion, CustomQuizQuestionKind, } from '../games/quiz/types'
import type { PlayableGameId } from '../games/registry'
import type { GamesLocale } from '../src/i18n'
import type { CollectionItem } from './collections-store'

const LETTERS = ['A', 'B', 'C', 'D']

export type ComposerFieldKey =
  | 'title'
  | 'prompt'
  | 'options'
  | 'answer'
  | 'est-ans'
  | 'statement'

export interface OptionalDrawerState {
  hint: boolean
  explanation: boolean
  debateHints: boolean
}

export type FormValidationError = {
  ok: false
  field: ComposerFieldKey
  focusId: string
  error: string
}

export type QuizFormResult =
  | { ok: true; item: CustomQuizQuestion }
  | FormValidationError

export type DebateFormResult =
  | { ok: true; item: CustomDebatePrompt }
  | FormValidationError

function valOf(id: string): string {
  const el = document.getElementById(id) as
    | HTMLInputElement
    | HTMLTextAreaElement
    | null
  return el === null ? '' : el.value.trim()
}

export function quizKindLabelFor(
  kind: CustomQuizQuestionKind,
  en: boolean,
): string {
  if (kind === 'type') return en ? 'Type answer' : 'Upiši odgovor'
  if (kind === 'two_lies') return en ? '2 Lies & 1 Truth' : '2 laži i 1 istina'
  if (kind === 'estimate') return en ? 'Estimate' : 'Procjena'
  return en ? 'Multiple choice' : 'Izbor (A–D)'
}

export const ERROR_GLYPH_SVG =
  '<svg class="lf-err-ic" viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 4.7v4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="8" cy="11.3" r="0.85" fill="currentColor"/></svg>'

const NODE_ICONS = {
  question:
    '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M7.4 7.3a2.7 2.7 0 0 1 5.2.9c0 1.8-2.6 2.1-2.6 3.8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><circle cx="10" cy="15.2" r="1" fill="currentColor"/></svg>',
  options:
    '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M4.5 6.5h11M4.5 10.5h11M4.5 14.5h7" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
  answer:
    '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M4.5 10.5l3.6 3.6 7.4-7.8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  number:
    '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M4 13.5h12M6.5 10.5v3M10 8v5.5M13.5 10.5v3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
  hint: '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M10 3.5a4.5 4.5 0 0 0-2.5 8.2v1.6h5v-1.6A4.5 4.5 0 0 0 10 3.5zM8 16h4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  note: '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M5 4.5h10a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1zM7 8.2h6M7 11.6h4.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
  stance:
    '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M4 7h12M12.5 4l3.5 3-3.5 3M16 13H4M7.5 10L4 13l3.5 3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
} as const

const FORM_COPY = {
  hr: {
    ansLabel: 'Točan odgovor',
    ansPh: 'Točni odgovori odvojeni zarezom (npr. Zagreb, Grad Zagreb)',
    estAns: 'Točan broj',
    estAnsPh: 'Točan broj (npr. 1991)',
    estUnit: 'Jedinica',
    estUnitPh: 'km, god., %',
    estMin: 'Min',
    estMax: 'Max',
    estRangeLabel: 'Raspon klizača',
    stmtWord: 'Tvrdnja',
    optWord: 'Opcija',
    correctWord: 'Točno',
    twoLiesHint: 'Dodirni slovo za JEDNU istinitu tvrdnju',
    choiceHint: 'Dodirni slovo za točan odgovor',
    promptLabel: 'Pitanje',
    promptPh: 'Upiši svoje pitanje...',
    hintLabel: 'Hint',
    hintPh: 'Kratki trag za igrače...',
    explLabel: 'Objašnjenje',
    explPh: 'Zanimljivost koja se prikaže nakon odgovora...',
    addHintChip: 'Dodaj hint',
    addExplChip: 'Dodaj objašnjenje',
    addDebateHintsChip: 'Dodaj hintove za stavove',
    stmtLabel: 'Tvrdnja',
    stmtPh: 'Npr. Ananas na pizzi treba zakonom zabraniti.',
    stanceALabel: 'Stav A (ZA)',
    stanceAPh: 'Brani stav',
    stanceBLabel: 'Stav B (PROTIV)',
    stanceBPh: 'Napadni stav',
    hintsALabel: 'Hintovi A',
    hintsAPh: 'Hintovi za ZA (jedan po redu, max 3)',
    hintsBLabel: 'Hintovi B',
    hintsBPh: 'Hintovi za PROTIV (jedan po redu, max 3)',
    errPrompt: 'Upiši pitanje od barem 4 znaka.',
    errAnswer: 'Upiši barem jedan točan odgovor.',
    errNum: 'Upiši valjani točan broj.',
    errOpts: 'Ispuni barem 2 ponuđene opcije.',
    errCorrectEmpty: 'Označi ispunjeni odgovor kao točan.',
    errStatement: 'Upiši tvrdnju od barem 6 znakova.',
    empty: 'Još nema unosa. Upiši prvo pitanje ili temu iznad.',
    answerKey: 'Odgovor',
    targetKey: 'Točno',
    debateTag: 'Debata',
    edit: 'Uredi',
    del: 'Obriši',
  },
  en: {
    ansLabel: 'Answer',
    ansPh: 'Accepted answers, comma-separated (e.g. Zagreb, Grad Zagreb)',
    estAns: 'Exact number',
    estAnsPh: 'Target number (e.g. 1991)',
    estUnit: 'Unit',
    estUnitPh: 'km, years, %',
    estMin: 'Min',
    estMax: 'Max',
    estRangeLabel: 'Slider range',
    stmtWord: 'Statement',
    optWord: 'Option',
    correctWord: 'Correct',
    twoLiesHint: 'Tap a letter to mark the ONE true statement',
    choiceHint: 'Tap a letter to mark the correct answer',
    promptLabel: 'Question',
    promptPh: 'Write your question...',
    hintLabel: 'Hint',
    hintPh: 'Optional clue for players...',
    explLabel: 'Explanation',
    explPh: 'Short note shown on reveal...',
    addHintChip: 'Add hint',
    addExplChip: 'Add explanation',
    addDebateHintsChip: 'Add debate hints',
    stmtLabel: 'Statement',
    stmtPh: 'e.g. Pineapple belongs on pizza.',
    stanceALabel: 'Stance A (FOR)',
    stanceAPh: 'Defend it',
    stanceBLabel: 'Stance B (AGAINST)',
    stanceBPh: 'Attack it',
    hintsALabel: 'Hints A',
    hintsAPh: 'Hints for A (one per line, max 3)',
    hintsBLabel: 'Hints B',
    hintsBPh: 'Hints for B (one per line, max 3)',
    errPrompt: 'Enter a question of at least 4 characters.',
    errAnswer: 'Enter at least one accepted answer.',
    errNum: 'Enter a valid target number.',
    errOpts: 'Fill in at least 2 options.',
    errCorrectEmpty: 'Mark a filled-in option as correct.',
    errStatement: 'Enter a debate statement of at least 6 characters.',
    empty: 'No entries yet. Write your first entry above.',
    answerKey: 'Answer',
    targetKey: 'Target',
    debateTag: 'Debate',
    edit: 'Edit',
    del: 'Delete',
  },
} as const

type FormCopy = (typeof FORM_COPY)[GamesLocale]

function renderOrbitalLine(
  field: ComposerFieldKey | 'optional',
  icon: keyof typeof NODE_ICONS,
  answered: boolean,
  bodyHtml: string,
  extraCls = '',
): string {
  const ansCls = answered ? 'is-answered' : ''
  return `
    <div class="lf-line ${ansCls} ${extraCls}" data-field="${field}">
      <span class="lf-wire" aria-hidden="true"><i></i></span>
      <span class="lf-mark" aria-hidden="true">${NODE_ICONS[icon]}</span>
      <div class="lf-content">
        ${bodyHtml}
        <p class="lf-error" data-error-for="${field}" role="alert" hidden></p>
      </div>
    </div>`
}

function renderEstimateLinesHtml(
  editing: CustomQuizQuestion | null,
  c: FormCopy,
): string {
  const ans = editing?.answer !== undefined ? String(editing.answer) : ''
  const unit = editing?.unit ?? ''
  const min = editing?.min !== undefined ? String(editing.min) : ''
  const max = editing?.max !== undefined ? String(editing.max) : ''
  const numRow = `
    <div class="lf-twin">
      <div class="lf-slot is-main">
        <input id="ci-est-ans" class="lf-input lf-num" type="number" step="any" value="${escapeHtml(ans)}" placeholder="${escapeHtml(c.estAnsPh)}" aria-label="${escapeHtml(c.estAns)}" />
        <span class="lf-tag">${escapeHtml(c.estAns)}</span>
      </div>
      <div class="lf-slot is-side">
        <input id="ci-est-unit" class="lf-input" type="text" maxlength="${PARTY_PACK_TEXT_LIMITS.quizUnit}" value="${escapeHtml(unit)}" placeholder="${escapeHtml(c.estUnitPh)}" aria-label="${escapeHtml(c.estUnit)}" />
        <span class="lf-tag">${escapeHtml(c.estUnit)}</span>
      </div>
    </div>`
  const rangeRow = `
    <div class="lf-twin">
      <div class="lf-slot">
        <input id="ci-est-min" class="lf-input lf-num" type="number" step="any" value="${escapeHtml(min)}" placeholder="${escapeHtml(c.estMin)}" aria-label="${escapeHtml(c.estMin)}" />
        <span class="lf-tag">${escapeHtml(c.estMin)}</span>
      </div>
      <div class="lf-slot">
        <input id="ci-est-max" class="lf-input lf-num" type="number" step="any" value="${escapeHtml(max)}" placeholder="${escapeHtml(c.estMax)}" aria-label="${escapeHtml(c.estMax)}" />
        <span class="lf-tag">${escapeHtml(c.estMax)}</span>
      </div>
    </div>`
  return (
    renderOrbitalLine('est-ans', 'answer', ans !== '', numRow) +
    renderOrbitalLine('optional', 'number', min !== '' || max !== '', rangeRow)
  )
}

function renderChoiceLinesHtml(
  kind: 'choice' | 'two_lies',
  editing: CustomQuizQuestion | null,
  c: FormCopy,
): string {
  const isLies = kind === 'two_lies'
  const count = isLies ? 3 : 4
  const opts = editing?.options ?? []
  const correctIdx = editing?.correctIndex ?? 0
  const word = isLies ? c.stmtWord : c.optWord
  const hint = isLies ? c.twoLiesHint : c.choiceHint
  const filledCount = opts.filter((o) => o.trim() !== '').length
  const rows = Array.from({ length: count }, (_, i) => {
    const letter = LETTERS[i] ?? String(i + 1)
    const isCorrect = i === correctIdx
    return `
      <div class="lf-opt-row ${isCorrect ? 'is-correct' : ''}" data-opt-slot="${i}">
        <button type="button" class="lf-opt-pick" data-pick-correct="${i}" aria-pressed="${String(isCorrect)}" aria-label="${escapeHtml(`${c.correctWord}: ${letter}`)}">${letter}</button>
        <input id="ci-opt-${i}" class="lf-input lf-opt-input" type="text" maxlength="${PARTY_PACK_TEXT_LIMITS.quizOption}" value="${escapeHtml(opts[i] ?? '')}" placeholder="${escapeHtml(`${word} ${letter}`)}" />
        <span class="lf-opt-badge">${escapeHtml(c.correctWord)}</span>
      </div>`
  }).join('')
  const body = `
    <input id="ci-correct-idx" type="hidden" value="${correctIdx}" />
    <div class="lf-opts-head">${escapeHtml(hint)}</div>
    <div class="lf-opts">${rows}</div>`
  return renderOrbitalLine('options', 'options', filledCount >= 2, body)
}

function renderQuizOptionalLines(
  editing: CustomQuizQuestion | null,
  open: OptionalDrawerState,
  c: FormCopy,
): { linesHtml: string; chipsHtml: string } {
  const hintVal = editing?.hint ?? ''
  const explVal = editing?.explanation ?? ''
  const showHint = open.hint || hintVal !== ''
  const showExpl = open.explanation || explVal !== ''
  let linesHtml = ''
  if (showHint) {
    linesHtml += renderOrbitalLine(
      'optional',
      'hint',
      hintVal !== '',
      `<div class="lf-row lf-title-row">
        <textarea id="ci-hint" class="lf-textarea" rows="1" maxlength="${PARTY_PACK_TEXT_LIMITS.quizHint}" placeholder="${escapeHtml(c.hintPh)}" aria-label="${escapeHtml(c.hintLabel)}">${escapeHtml(hintVal)}</textarea>
        <span class="lf-tag">${escapeHtml(c.hintLabel)}</span>
      </div>`,
      'lf-reveal',
    )
  }
  if (showExpl) {
    linesHtml += renderOrbitalLine(
      'optional',
      'note',
      explVal !== '',
      `<div class="lf-row lf-title-row">
        <textarea id="ci-expl" class="lf-textarea" rows="1" maxlength="${PARTY_PACK_TEXT_LIMITS.quizExplanation}" placeholder="${escapeHtml(c.explPh)}" aria-label="${escapeHtml(c.explLabel)}">${escapeHtml(explVal)}</textarea>
        <span class="lf-tag">${escapeHtml(c.explLabel)}</span>
      </div>`,
      'lf-reveal',
    )
  }
  const chips: string[] = []
  if (!showHint) {
    chips.push(
      `<button type="button" class="lf-chip" data-open-more="hint">+ ${escapeHtml(c.addHintChip)}</button>`,
    )
  }
  if (!showExpl) {
    chips.push(
      `<button type="button" class="lf-chip" data-open-more="explanation">+ ${escapeHtml(c.addExplChip)}</button>`,
    )
  }
  const chipsHtml =
    chips.length > 0 ? `<div class="lf-more">${chips.join('')}</div>` : ''
  return { linesHtml, chipsHtml }
}

function renderQuizAnswerLines(
  kind: CustomQuizQuestionKind,
  editing: CustomQuizQuestion | null,
  c: FormCopy,
): string {
  if (kind === 'type') {
    const ansText = editing?.answerText ?? ''
    return renderOrbitalLine(
      'answer',
      'answer',
      ansText !== '',
      `<div class="lf-row">
        <input id="ci-answer" class="lf-input" type="text" maxlength="${PARTY_PACK_TEXT_LIMITS.quizAnswerText}" value="${escapeHtml(ansText)}" placeholder="${escapeHtml(c.ansPh)}" aria-label="${escapeHtml(c.ansLabel)}" />
        <span class="lf-tag">${escapeHtml(c.ansLabel)}</span>
      </div>`,
    )
  }
  if (kind === 'estimate') return renderEstimateLinesHtml(editing, c)
  return renderChoiceLinesHtml(kind, editing, c)
}

export function renderQuizItemComposer(
  kind: CustomQuizQuestionKind,
  editing: CustomQuizQuestion | null,
  locale: GamesLocale,
  open: OptionalDrawerState,
): string {
  const en = locale === 'en'
  const c = FORM_COPY[locale]
  const kinds: CustomQuizQuestionKind[] = [
    'choice',
    'type',
    'two_lies',
    'estimate',
  ]
  const trackHtml = kinds
    .map(
      (k) =>
        `<button type="button" class="lf-seg ${k === kind ? 'is-on' : ''}" role="radio" aria-checked="${String(k === kind)}" data-item-kind="${k}">${escapeHtml(quizKindLabelFor(k, en))}</button>`,
    )
    .join('')

  const promptVal = editing?.prompt ?? ''
  const promptLine = renderOrbitalLine(
    'prompt',
    'question',
    promptVal.length >= 4,
    `<div class="lf-row lf-title-row">
      <textarea id="ci-prompt" class="lf-textarea lf-title-input" rows="1" maxlength="${PARTY_PACK_TEXT_LIMITS.quizPrompt}" placeholder="${escapeHtml(c.promptPh)}" aria-label="${escapeHtml(c.promptLabel)}">${escapeHtml(promptVal)}</textarea>
      <span class="lf-tag">${escapeHtml(c.promptLabel)}</span>
    </div>`,
  )

  const answerLines = renderQuizAnswerLines(kind, editing, c)
  const opt = renderQuizOptionalLines(editing, open, c)

  return `
    <div class="lf-track" role="radiogroup">${trackHtml}</div>
    <div class="lf-path">
      ${promptLine}
      ${answerLines}
      ${opt.linesHtml}
    </div>
    ${opt.chipsHtml}`
}

function renderDebateHintsBlock(
  showHints: boolean,
  hintsA: string,
  hintsB: string,
  c: FormCopy,
): { line: string; chip: string } {
  if (!showHints) {
    return {
      line: '',
      chip: `<div class="lf-more"><button type="button" class="lf-chip" data-open-more="debateHints">+ ${escapeHtml(c.addDebateHintsChip)}</button></div>`,
    }
  }
  const hasAny = hintsA !== '' || hintsB !== ''
  const line = renderOrbitalLine(
    'optional',
    'hint',
    hasAny,
    `<div class="lf-twin">
      <div class="lf-slot">
        <textarea id="ci-hints-a" class="lf-textarea" rows="2" placeholder="${escapeHtml(c.hintsAPh)}" aria-label="${escapeHtml(c.hintsALabel)}">${escapeHtml(hintsA)}</textarea>
        <span class="lf-tag">${escapeHtml(c.hintsALabel)}</span>
      </div>
      <div class="lf-slot">
        <textarea id="ci-hints-b" class="lf-textarea" rows="2" placeholder="${escapeHtml(c.hintsBPh)}" aria-label="${escapeHtml(c.hintsBLabel)}">${escapeHtml(hintsB)}</textarea>
        <span class="lf-tag">${escapeHtml(c.hintsBLabel)}</span>
      </div>
    </div>`,
    'lf-reveal',
  )
  return { line, chip: '' }
}

export function renderDebateItemComposer(
  editing: CustomDebatePrompt | null,
  locale: GamesLocale,
  open: OptionalDrawerState,
): string {
  const c = FORM_COPY[locale]
  const stmtVal = editing?.statement ?? ''
  const stanceA = editing?.stanceA ?? ''
  const stanceB = editing?.stanceB ?? ''
  const hintsA = (editing?.hintsA ?? []).join('\n')
  const hintsB = (editing?.hintsB ?? []).join('\n')
  const showHints = open.debateHints || hintsA !== '' || hintsB !== ''

  const stmtLine = renderOrbitalLine(
    'statement',
    'question',
    stmtVal.length >= 6,
    `<div class="lf-row lf-title-row">
      <textarea id="ci-statement" class="lf-textarea lf-title-input" rows="1" maxlength="${PARTY_PACK_TEXT_LIMITS.debateStatement}" placeholder="${escapeHtml(c.stmtPh)}" aria-label="${escapeHtml(c.stmtLabel)}">${escapeHtml(stmtVal)}</textarea>
      <span class="lf-tag">${escapeHtml(c.stmtLabel)}</span>
    </div>`,
  )

  const stancesLine = renderOrbitalLine(
    'optional',
    'stance',
    Boolean(stanceA || stanceB),
    `<div class="lf-twin">
      <div class="lf-slot">
        <input id="ci-stance-a" class="lf-input" type="text" maxlength="${PARTY_PACK_TEXT_LIMITS.debateStance}" value="${escapeHtml(stanceA)}" placeholder="${escapeHtml(c.stanceAPh)}" aria-label="${escapeHtml(c.stanceALabel)}" />
        <span class="lf-tag">${escapeHtml(c.stanceALabel)}</span>
      </div>
      <div class="lf-slot">
        <input id="ci-stance-b" class="lf-input" type="text" maxlength="${PARTY_PACK_TEXT_LIMITS.debateStance}" value="${escapeHtml(stanceB)}" placeholder="${escapeHtml(c.stanceBPh)}" aria-label="${escapeHtml(c.stanceBLabel)}" />
        <span class="lf-tag">${escapeHtml(c.stanceBLabel)}</span>
      </div>
    </div>`,
  )

  const hints = renderDebateHintsBlock(showHints, hintsA, hintsB, c)

  return `
    <div class="lf-path">
      ${stmtLine}
      ${stancesLine}
      ${hints.line}
    </div>
    ${hints.chip}`
}

function readEstimateQuizFromForm(
  base: { id: string; prompt: string; hint: string; explanation: string },
  errNum: string,
): QuizFormResult {
  const rawAns = valOf('ci-est-ans')
  const answer = rawAns === '' ? NaN : Number(rawAns)
  if (!Number.isFinite(answer)) {
    return { ok: false, field: 'est-ans', focusId: 'ci-est-ans', error: errNum }
  }
  const rawMin = valOf('ci-est-min')
  const rawMax = valOf('ci-est-max')
  const min = rawMin === '' ? NaN : Number(rawMin)
  const max = rawMax === '' ? NaN : Number(rawMax)
  const safeMin = Number.isFinite(min) ? min : Math.floor(answer * 0.25)
  const safeMax =
    Number.isFinite(max) && max > safeMin
      ? max
      : Math.ceil(Math.max(answer * 2, safeMin + 10))
  return {
    ok: true,
    item: {
      ...base,
      kind: 'estimate',
      answer,
      unit: valOf('ci-est-unit').slice(0, PARTY_PACK_TEXT_LIMITS.quizUnit),
      min: safeMin,
      max: safeMax,
    },
  }
}

function readChoiceQuizFromForm(
  kind: 'choice' | 'two_lies',
  base: { id: string; prompt: string; hint: string; explanation: string },
  errOpts: string,
  errCorrectEmpty: string,
): QuizFormResult {
  const count = kind === 'two_lies' ? 3 : 4
  const rawIdx = parseInt(valOf('ci-correct-idx'), 10)
  const wantedSlot = Number.isNaN(rawIdx) ? 0 : rawIdx
  const options: string[] = []
  let correctIndex = -1
  let firstEmptyIdx = 0
  let foundEmpty = false
  for (let i = 0; i < count; i += 1) {
    const v = valOf(`ci-opt-${i}`).slice(0, PARTY_PACK_TEXT_LIMITS.quizOption)
    if (v !== '') {
      if (i === wantedSlot) correctIndex = options.length
      options.push(v)
    } else if (!foundEmpty) {
      firstEmptyIdx = i
      foundEmpty = true
    }
  }
  if (options.length < 2) {
    return {
      ok: false,
      field: 'options',
      focusId: `ci-opt-${firstEmptyIdx}`,
      error: errOpts,
    }
  }
  if (correctIndex === -1) {
    return {
      ok: false,
      field: 'options',
      focusId: `ci-opt-${wantedSlot}`,
      error: errCorrectEmpty,
    }
  }
  return { ok: true, item: { ...base, kind, options, correctIndex } }
}

export function readQuizItemFromForm(
  kind: CustomQuizQuestionKind,
  existingId: string | null,
  en: boolean,
): QuizFormResult {
  const c = FORM_COPY[en ? 'en' : 'hr']
  const prompt = valOf('ci-prompt').slice(0, PARTY_PACK_TEXT_LIMITS.quizPrompt)
  if (prompt.length < 4) {
    return {
      ok: false,
      field: 'prompt',
      focusId: 'ci-prompt',
      error: c.errPrompt,
    }
  }
  const base = {
    id: existingId ?? `q-${Date.now().toString(36)}`,
    prompt,
    hint: valOf('ci-hint').slice(0, PARTY_PACK_TEXT_LIMITS.quizHint),
    explanation: valOf('ci-expl').slice(
      0,
      PARTY_PACK_TEXT_LIMITS.quizExplanation,
    ),
  }
  if (kind === 'type') {
    const answerText = valOf('ci-answer').slice(
      0,
      PARTY_PACK_TEXT_LIMITS.quizAnswerText,
    )
    return answerText === ''
      ? {
          ok: false,
          field: 'answer',
          focusId: 'ci-answer',
          error: c.errAnswer,
        }
      : { ok: true, item: { ...base, kind, answerText } }
  }
  if (kind === 'estimate') return readEstimateQuizFromForm(base, c.errNum)
  return readChoiceQuizFromForm(kind, base, c.errOpts, c.errCorrectEmpty)
}

export function readDebateItemFromForm(
  existingId: string | null,
  en: boolean,
): DebateFormResult {
  const c = FORM_COPY[en ? 'en' : 'hr']
  const statement = valOf('ci-statement').slice(
    0,
    PARTY_PACK_TEXT_LIMITS.debateStatement,
  )
  if (statement.length < 6) {
    return {
      ok: false,
      field: 'statement',
      focusId: 'ci-statement',
      error: c.errStatement,
    }
  }
  const stanceA =
    valOf('ci-stance-a').slice(0, PARTY_PACK_TEXT_LIMITS.debateStance) ||
    (en ? 'FOR' : 'ZA')
  const stanceB =
    valOf('ci-stance-b').slice(0, PARTY_PACK_TEXT_LIMITS.debateStance) ||
    (en ? 'AGAINST' : 'PROTIV')
  const splitHints = (id: string): string[] =>
    valOf(id)
      .split('\n')
      .map((s) => s.trim().slice(0, PARTY_PACK_TEXT_LIMITS.debateHint))
      .filter((s) => s !== '')
      .slice(0, 3)
  const hintsA = splitHints('ci-hints-a')
  const hintsB = splitHints('ci-hints-b')
  return {
    ok: true,
    item: {
      id: existingId ?? `d-${Date.now().toString(36)}`,
      statement,
      stanceA,
      stanceB,
      ...(hintsA.length > 0 ? { hintsA } : {}),
      ...(hintsB.length > 0 ? { hintsB } : {}),
    },
  }
}

function summarizeQuizItem(
  q: CustomQuizQuestion,
  badge: string,
  c: FormCopy,
): { badge: string; title: string; sub: string } {
  if (q.kind === 'type') {
    return {
      badge,
      title: q.prompt,
      sub: `${c.answerKey}: ${q.answerText ?? ''}`,
    }
  }
  if (q.kind === 'estimate') {
    const unit = q.unit ? ` ${q.unit}` : ''
    const range = `${q.min ?? 0}–${q.max ?? 100}`
    return {
      badge,
      title: q.prompt,
      sub: `${c.targetKey}: ${q.answer ?? 0}${unit} (${range})`,
    }
  }
  const ci = q.correctIndex ?? 0
  const letter = LETTERS[ci] ?? 'A'
  return {
    badge,
    title: q.prompt,
    sub: `${c.correctWord}: ${letter} · ${q.options?.[ci] ?? ''}`,
  }
}

function summarizeCollectionItem(
  gameId: PlayableGameId,
  item: CollectionItem,
  idx: number,
  locale: GamesLocale,
): { badge: string; title: string; sub: string } {
  const c = FORM_COPY[locale]
  if (gameId !== 'quiz') {
    const d = item as CustomDebatePrompt
    return {
      badge: `${idx + 1}. ${c.debateTag}`,
      title: d.statement,
      sub: `${d.stanceA} / ${d.stanceB}`,
    }
  }
  const q = item as CustomQuizQuestion
  const badge = `${idx + 1}. ${quizKindLabelFor(q.kind, locale === 'en')}`
  return summarizeQuizItem(q, badge, c)
}

export function renderCollectionItemsList(
  gameId: PlayableGameId,
  items: readonly CollectionItem[],
  editingIdx: number | null,
  locale: GamesLocale,
): string {
  const c = FORM_COPY[locale]
  if (items.length === 0) {
    return `<p class="col-empty">${escapeHtml(c.empty)}</p>`
  }
  return items
    .map((item, idx) => {
      const { badge, title, sub } = summarizeCollectionItem(
        gameId,
        item,
        idx,
        locale,
      )
      const activeCls = editingIdx === idx ? 'is-editing' : ''
      return `
        <div class="col-item-card ${activeCls}">
          <div class="col-item-body">
            <span class="col-item-badge">${escapeHtml(badge)}</span>
            <div class="col-item-title">${escapeHtml(title)}</div>
            <div class="col-item-sub">${escapeHtml(sub)}</div>
          </div>
          <div class="col-item-acts">
            <button type="button" class="col-btn is-sm" data-item-up="${idx}" ${idx === 0 ? 'disabled' : ''} aria-label="Up">&#8593;</button>
            <button type="button" class="col-btn is-sm" data-item-down="${idx}" ${idx === items.length - 1 ? 'disabled' : ''} aria-label="Down">&#8595;</button>
            <button type="button" class="col-btn is-sm" data-item-edit="${idx}">${escapeHtml(c.edit)}</button>
            <button type="button" class="col-btn is-sm is-danger" data-item-del="${idx}">${escapeHtml(c.del)}</button>
          </div>
        </div>`
    })
    .join('')
}
