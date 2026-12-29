// ============================================================
// Custom Collection Maker form renderers & readers (Quiz & Debate items)
// ============================================================

import { escapeHtml } from '../../party-shared/client/dom'
import type { CustomDebatePrompt } from '../games/debate/types'
import type { CustomQuizQuestion, CustomQuizQuestionKind, } from '../games/quiz/types'
import type { PlayableGameId } from '../games/registry'
import type { GamesLocale } from '../src/i18n'
import type { CollectionItem } from './collections-store'

const LETTERS = ['A', 'B', 'C', 'D']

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

const FORM_COPY = {
  hr: {
    ansLabel: 'Točni odgovori (odvoji zarezom)',
    ansPh: 'Npr. Zagreb, Grad Zagreb',
    estAns: 'Točan broj',
    estUnit: 'Jedinica (opcionalno)',
    estUnitPh: 'km, god., %',
    estMin: 'Minimum klizača',
    estMax: 'Maksimum klizača',
    stmtWord: 'Tvrdnja',
    optWord: 'Opcija',
    correctWord: 'Točno',
    twoLiesLabel: 'Tvrdnje (označi JEDNU istinitu tvrdnju)',
    choiceLabel: 'Ponuđeni odgovori (označi točan)',
    promptLabel: 'Tekst pitanja',
    promptPh: 'Upiši svoje pitanje...',
    hintLabel: 'Hint (opcionalno)',
    explLabel: 'Objašnjenje na otkrivanju (opcionalno)',
    errPrompt: 'Tekst pitanja je prekratak',
    errAnswer: 'Upiši točan odgovor',
    errNum: 'Upiši valjani točan broj',
    errOpts: 'Upiši barem 2 ponuđene opcije',
    errCorrectEmpty: 'Označi ispunjeni odgovor kao točan',
    empty: 'Još nema unosa. Dodaj prvo pitanje ili temu iznad.',
    answerKey: 'Odgovor',
    targetKey: 'Točno',
    debateTag: 'Debata',
    edit: 'Uredi',
    del: 'Obriši',
  },
  en: {
    ansLabel: 'Accepted answers (comma-separated)',
    ansPh: 'e.g. Zagreb, Grad Zagreb',
    estAns: 'Exact answer',
    estUnit: 'Unit (optional)',
    estUnitPh: 'km, years, %',
    estMin: 'Slider min',
    estMax: 'Slider max',
    stmtWord: 'Statement',
    optWord: 'Option',
    correctWord: 'Correct',
    twoLiesLabel: 'Statements (pick the ONE true statement)',
    choiceLabel: 'Options (pick the correct answer)',
    promptLabel: 'Question prompt',
    promptPh: 'Write your question...',
    hintLabel: 'Hint (optional)',
    explLabel: 'Reveal explanation (optional)',
    errPrompt: 'Question prompt is too short',
    errAnswer: 'Enter at least one accepted answer',
    errNum: 'Enter a valid target number',
    errOpts: 'Fill in at least 2 options',
    errCorrectEmpty: 'Select a filled-in option as correct',
    empty: 'No entries yet. Use the form above to add your first one.',
    answerKey: 'Answer',
    targetKey: 'Target',
    debateTag: 'Debate',
    edit: 'Edit',
    del: 'Delete',
  },
} as const

function renderEstimateFieldsHtml(
  editing: CustomQuizQuestion | null,
  c: (typeof FORM_COPY)[GamesLocale],
): string {
  const ans = editing?.answer ?? ''
  const unit = editing?.unit ?? ''
  const min = editing?.min ?? 0
  const max = editing?.max ?? 100
  return `
      <div class="col-row-2">
        <div class="col-field">
          <label for="ci-est-ans">${escapeHtml(c.estAns)}</label>
          <input id="ci-est-ans" type="number" step="any" value="${escapeHtml(String(ans))}" />
        </div>
        <div class="col-field">
          <label for="ci-est-unit">${escapeHtml(c.estUnit)}</label>
          <input id="ci-est-unit" type="text" maxlength="24" value="${escapeHtml(unit)}" placeholder="${escapeHtml(c.estUnitPh)}" />
        </div>
      </div>
      <div class="col-row-2">
        <div class="col-field">
          <label for="ci-est-min">${escapeHtml(c.estMin)}</label>
          <input id="ci-est-min" type="number" step="any" value="${escapeHtml(String(min))}" />
        </div>
        <div class="col-field">
          <label for="ci-est-max">${escapeHtml(c.estMax)}</label>
          <input id="ci-est-max" type="number" step="any" value="${escapeHtml(String(max))}" />
        </div>
      </div>`
}

function renderChoiceFieldsHtml(
  kind: 'choice' | 'two_lies',
  editing: CustomQuizQuestion | null,
  c: (typeof FORM_COPY)[GamesLocale],
): string {
  const isLies = kind === 'two_lies'
  const count = isLies ? 3 : 4
  const opts = editing?.options ?? []
  const correctIdx = editing?.correctIndex ?? 0
  const word = isLies ? c.stmtWord : c.optWord
  const heading = isLies ? c.twoLiesLabel : c.choiceLabel
  const rows = Array.from({ length: count }, (_, i) => {
    const letter = LETTERS[i] ?? String(i + 1)
    const checked = i === correctIdx ? 'checked' : ''
    return `
        <div class="col-opt-row">
          <input type="radio" name="ci-correct" value="${i}" ${checked} aria-label="${escapeHtml(`${c.correctWord} ${letter}`)}" />
          <span class="col-opt-letter">${letter}</span>
          <input id="ci-opt-${i}" type="text" maxlength="120" value="${escapeHtml(opts[i] ?? '')}" placeholder="${escapeHtml(`${word} ${letter}`)}" />
        </div>`
  }).join('')
  return `<div class="col-field"><label>${escapeHtml(heading)}</label>${rows}</div>`
}

export function renderQuizItemComposer(
  kind: CustomQuizQuestionKind,
  editing: CustomQuizQuestion | null,
  locale: GamesLocale,
): string {
  const en = locale === 'en'
  const c = FORM_COPY[locale]
  const kinds: CustomQuizQuestionKind[] = [
    'choice',
    'type',
    'two_lies',
    'estimate',
  ]
  const tabsHtml = kinds
    .map(
      (k) =>
        `<button type="button" class="col-kind-tab ${k === kind ? 'is-on' : ''}" data-item-kind="${k}">${escapeHtml(quizKindLabelFor(k, en))}</button>`,
    )
    .join('')

  const bodyHtml =
    kind === 'type'
      ? `<div class="col-field"><label for="ci-answer">${escapeHtml(c.ansLabel)}</label><input id="ci-answer" type="text" maxlength="80" value="${escapeHtml(editing?.answerText ?? '')}" placeholder="${escapeHtml(c.ansPh)}" /></div>`
      : kind === 'estimate'
        ? renderEstimateFieldsHtml(editing, c)
        : renderChoiceFieldsHtml(kind, editing, c)

  return `
    <div class="col-kind-tabs">${tabsHtml}</div>
    <div class="col-field">
      <label for="ci-prompt">${escapeHtml(c.promptLabel)}</label>
      <textarea id="ci-prompt" rows="2" maxlength="200" placeholder="${escapeHtml(c.promptPh)}">${escapeHtml(editing?.prompt ?? '')}</textarea>
    </div>
    ${bodyHtml}
    <div class="col-row-2">
      <div class="col-field">
        <label for="ci-hint">${escapeHtml(c.hintLabel)}</label>
        <input id="ci-hint" type="text" maxlength="140" value="${escapeHtml(editing?.hint ?? '')}" />
      </div>
      <div class="col-field">
        <label for="ci-expl">${escapeHtml(c.explLabel)}</label>
        <input id="ci-expl" type="text" maxlength="240" value="${escapeHtml(editing?.explanation ?? '')}" />
      </div>
    </div>`
}

export function renderDebateItemComposer(
  editing: CustomDebatePrompt | null,
  locale: GamesLocale,
): string {
  const en = locale === 'en'
  const hintsA = (editing?.hintsA ?? []).join('\n')
  const hintsB = (editing?.hintsB ?? []).join('\n')
  return `
    <div class="col-field">
      <label for="ci-statement">${escapeHtml(en ? 'Debate statement' : 'Tvrdnja za debatu')}</label>
      <textarea id="ci-statement" rows="2" maxlength="180" placeholder="${escapeHtml(en ? 'e.g. Pineapple belongs on pizza.' : 'Npr. Ananas na pizzi treba zakonom zabraniti.')}">${escapeHtml(editing?.statement ?? '')}</textarea>
    </div>
    <div class="col-row-2">
      <div class="col-field">
        <label for="ci-stance-a">${escapeHtml(en ? 'Stance A (FOR)' : 'Stav A (ZA)')}</label>
        <input id="ci-stance-a" type="text" maxlength="60" value="${escapeHtml(editing?.stanceA ?? '')}" placeholder="${escapeHtml(en ? 'Defend it' : 'Brani stav')}" />
      </div>
      <div class="col-field">
        <label for="ci-stance-b">${escapeHtml(en ? 'Stance B (AGAINST)' : 'Stav B (PROTIV)')}</label>
        <input id="ci-stance-b" type="text" maxlength="60" value="${escapeHtml(editing?.stanceB ?? '')}" placeholder="${escapeHtml(en ? 'Attack it' : 'Napadni stav')}" />
      </div>
    </div>
    <div class="col-row-2">
      <div class="col-field">
        <label for="ci-hints-a">${escapeHtml(en ? 'Optional hints for A (one per line, max 3)' : 'Opcionalni hintovi za A (jedan po redu, max 3)')}</label>
        <textarea id="ci-hints-a" rows="2">${escapeHtml(hintsA)}</textarea>
      </div>
      <div class="col-field">
        <label for="ci-hints-b">${escapeHtml(en ? 'Optional hints for B (one per line, max 3)' : 'Opcionalni hintovi za B (jedan po redu, max 3)')}</label>
        <textarea id="ci-hints-b" rows="2">${escapeHtml(hintsB)}</textarea>
      </div>
    </div>`
}

type QuizFormResult =
  | { ok: true; item: CustomQuizQuestion }
  | { ok: false; error: string }

function readEstimateQuizFromForm(
  base: { id: string; prompt: string; hint: string; explanation: string },
  errNum: string,
): QuizFormResult {
  const rawAns = valOf('ci-est-ans')
  const answer = rawAns === '' ? NaN : Number(rawAns)
  if (!Number.isFinite(answer)) return { ok: false, error: errNum }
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
      unit: valOf('ci-est-unit'),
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
  const checked = document.querySelector<HTMLInputElement>(
    'input[name="ci-correct"]:checked',
  )
  const rawIdx = checked !== null ? parseInt(checked.value, 10) : 0
  const wantedSlot = Number.isNaN(rawIdx) ? 0 : rawIdx
  const options: string[] = []
  let correctIndex = -1
  for (let i = 0; i < count; i += 1) {
    const v = valOf(`ci-opt-${i}`)
    if (v !== '') {
      if (i === wantedSlot) correctIndex = options.length
      options.push(v)
    }
  }
  if (options.length < 2) return { ok: false, error: errOpts }
  if (correctIndex === -1) return { ok: false, error: errCorrectEmpty }
  return { ok: true, item: { ...base, kind, options, correctIndex } }
}

export function readQuizItemFromForm(
  kind: CustomQuizQuestionKind,
  existingId: string | null,
  en: boolean,
): QuizFormResult {
  const c = FORM_COPY[en ? 'en' : 'hr']
  const prompt = valOf('ci-prompt')
  if (prompt.length < 4) return { ok: false, error: c.errPrompt }
  const base = {
    id: existingId ?? `q-${Date.now().toString(36)}`,
    prompt,
    hint: valOf('ci-hint'),
    explanation: valOf('ci-expl'),
  }
  if (kind === 'type') {
    const answerText = valOf('ci-answer')
    return answerText === ''
      ? { ok: false, error: c.errAnswer }
      : { ok: true, item: { ...base, kind, answerText } }
  }
  if (kind === 'estimate') return readEstimateQuizFromForm(base, c.errNum)
  return readChoiceQuizFromForm(kind, base, c.errOpts, c.errCorrectEmpty)
}

export function readDebateItemFromForm(
  existingId: string | null,
  en: boolean,
): { ok: true; item: CustomDebatePrompt } | { ok: false; error: string } {
  const statement = valOf('ci-statement')
  if (statement.length < 6) {
    return {
      ok: false,
      error: en
        ? 'Debate statement must be at least 6 characters'
        : 'Tvrdnja mora imati barem 6 znakova',
    }
  }
  const stanceA = valOf('ci-stance-a') || (en ? 'FOR' : 'ZA')
  const stanceB = valOf('ci-stance-b') || (en ? 'AGAINST' : 'PROTIV')
  const splitHints = (id: string): string[] =>
    valOf(id)
      .split('\n')
      .map((s) => s.trim().slice(0, 140))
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
  if (q.kind === 'type') {
    return {
      badge,
      title: q.prompt,
      sub: `${c.answerKey}: ${q.answerText ?? ''}`,
    }
  }
  if (q.kind === 'estimate') {
    const unit = q.unit ? ` ${q.unit}` : ''
    return {
      badge,
      title: q.prompt,
      sub: `${c.targetKey}: ${q.answer ?? 0}${unit} (${q.min ?? 0}–${q.max ?? 100})`,
    }
  }
  const ci = q.correctIndex ?? 0
  const ans = q.options?.[ci] ?? ''
  return {
    badge,
    title: q.prompt,
    sub: `${c.correctWord}: ${LETTERS[ci] ?? 'A'} · ${ans}`,
  }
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
            <button type="button" class="col-btn is-sm" data-item-up="${idx}" ${idx === 0 ? 'disabled' : ''} aria-label="Up">↑</button>
            <button type="button" class="col-btn is-sm" data-item-down="${idx}" ${idx === items.length - 1 ? 'disabled' : ''} aria-label="Down">↓</button>
            <button type="button" class="col-btn is-sm" data-item-edit="${idx}">${escapeHtml(c.edit)}</button>
            <button type="button" class="col-btn is-sm is-danger" data-item-del="${idx}">${escapeHtml(c.del)}</button>
          </div>
        </div>`
    })
    .join('')
}
