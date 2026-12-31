// ============================================================
// PackItemComposer — reusable inline entry authoring for Quiz & Debate packs
// ============================================================

import type { JSX } from 'solid-js'
import { createEffect, createMemo, createSignal, For, on, Show } from 'solid-js'
import type { PartyPackDebateItem, PartyPackGameId, PartyPackItem, PartyPackQuizItem, PartyPackQuizKind, } from '@/lib/party-game-packs'
import { computeEstimateBounds } from '@/lib/party-game-packs'
import styles from '../AdminGamesPage.module.css'

const LETTERS = ['A', 'B', 'C', 'D'] as const
const QUIZ_KINDS: readonly { id: PartyPackQuizKind; label: string }[] = [
  { id: 'choice', label: 'Multiple choice' },
  { id: 'type', label: 'Type answer' },
  { id: 'two_lies', label: '2 Lies & 1 Truth' },
  { id: 'estimate', label: 'Estimate' },
]

export interface PackItemComposerProps {
  /** Monotonic key incremented ONLY when switching/creating/importing/deleting a pack. */
  draftKey: number
  gameId: PartyPackGameId
  editingItem: PartyPackItem | null
  editingIndex: number | null
  /** Returns true when accepted (clears fields) or false when rejected (keeps text). */
  onCommit: (item: PartyPackItem) => boolean
  onCancelEdit: () => void
  onComposerDirtyChange?: (dirty: boolean) => void
  /** Fired whenever the user edits any composer input (guards in-flight refreshes). */
  onComposerEdit?: () => void
}

let localItemSeq = 0

function nextItemId(prefix: 'q' | 'd'): string {
  localItemSeq += 1
  return `${prefix}-${Date.now().toString(36)}-${localItemSeq}`
}

function emptyOptions(): [string, string, string, string] {
  return ['', '', '', '']
}

function splitLines(raw: string): string[] {
  return raw
    .split('\n')
    .map((line) => line.trim().slice(0, 140))
    .filter((line) => line !== '')
    .slice(0, 3)
}

export function PackItemComposer(props: PackItemComposerProps): JSX.Element {
  const [quizKind, setQuizKind] = createSignal<PartyPackQuizKind>('choice')
  const [prompt, setPrompt] = createSignal('')
  const [options, setOptions] = createSignal<string[]>(emptyOptions())
  const [correctIndex, setCorrectIndex] = createSignal(0)
  const [answerText, setAnswerText] = createSignal('')
  const [estAnswer, setEstAnswer] = createSignal('')
  const [estUnit, setEstUnit] = createSignal('')
  const [estMin, setEstMin] = createSignal('')
  const [estMax, setEstMax] = createSignal('')
  const [hint, setHint] = createSignal('')
  const [explanation, setExplanation] = createSignal('')
  const [showQuizExtras, setShowQuizExtras] = createSignal(false)

  const [statement, setStatement] = createSignal('')
  const [stanceA, setStanceA] = createSignal('')
  const [stanceB, setStanceB] = createSignal('')
  const [hintsA, setHintsA] = createSignal('')
  const [hintsB, setHintsB] = createSignal('')
  const [showDebateHints, setShowDebateHints] = createSignal(false)

  const [fieldError, setFieldError] = createSignal<{
    field: string
    message: string
  } | null>(null)

  const resetFields = (): void => {
    setQuizKind('choice')
    setPrompt('')
    setOptions(emptyOptions())
    setCorrectIndex(0)
    setAnswerText('')
    setEstAnswer('')
    setEstUnit('')
    setEstMin('')
    setEstMax('')
    setHint('')
    setExplanation('')
    setShowQuizExtras(false)
    setStatement('')
    setStanceA('')
    setStanceB('')
    setHintsA('')
    setHintsB('')
    setShowDebateHints(false)
    setFieldError(null)
  }

  // Memoize primitive key so Solid compares by `===`: recreating props.editingItem
  // with the same id (on Save, Publish, Move, or Remove of another entry) will NOT
  // rerun this effect and wipe unsaved text being typed.
  const editingKey = createMemo(
    () => `${props.draftKey}:${props.gameId}:${props.editingItem?.id ?? ''}`,
  )

  createEffect(
    on(editingKey, () => {
      const item = props.editingItem
      const gameId = props.gameId
      if (item === null) {
        resetFields()
        return
      }
      setFieldError(null)
      if (gameId === 'quiz') {
        const q = item as PartyPackQuizItem
        setQuizKind(q.kind)
        setPrompt(q.prompt)
        const padded = [
          q.options?.[0] ?? '',
          q.options?.[1] ?? '',
          q.options?.[2] ?? '',
          q.options?.[3] ?? '',
        ]
        setOptions(padded)
        setCorrectIndex(q.correctIndex ?? 0)
        setAnswerText(q.answerText ?? '')
        setEstAnswer(q.answer !== undefined ? String(q.answer) : '')
        setEstUnit(q.unit ?? '')
        setEstMin(q.min !== undefined ? String(q.min) : '')
        setEstMax(q.max !== undefined ? String(q.max) : '')
        setHint(q.hint ?? '')
        setExplanation(q.explanation ?? '')
        setShowQuizExtras(
          (q.hint ?? '').trim() !== '' || (q.explanation ?? '').trim() !== '',
        )
      } else {
        const d = item as PartyPackDebateItem
        setStatement(d.statement)
        setStanceA(d.stanceA)
        setStanceB(d.stanceB)
        setHintsA((d.hintsA ?? []).join('\n'))
        setHintsB((d.hintsB ?? []).join('\n'))
        setShowDebateHints(
          (d.hintsA?.length ?? 0) > 0 || (d.hintsB?.length ?? 0) > 0,
        )
      }
    }),
  )

  createEffect(() => {
    const hasQuizInput =
      prompt().trim() !== '' ||
      answerText().trim() !== '' ||
      estAnswer().trim() !== '' ||
      estUnit().trim() !== '' ||
      estMin().trim() !== '' ||
      estMax().trim() !== '' ||
      hint().trim() !== '' ||
      explanation().trim() !== '' ||
      options().some((o) => o.trim() !== '')
    const hasDebateInput =
      statement().trim() !== '' ||
      stanceA().trim() !== '' ||
      stanceB().trim() !== '' ||
      hintsA().trim() !== '' ||
      hintsB().trim() !== ''
    const hasText = props.gameId === 'quiz' ? hasQuizInput : hasDebateInput
    props.onComposerDirtyChange?.(hasText || props.editingIndex !== null)
  })

  const setOptionAt = (idx: number, val: string): void => {
    setOptions((prev) => {
      const next = [...prev]
      next[idx] = val
      return next
    })
    if (fieldError()?.field === 'options') setFieldError(null)
  }

  const buildTypeQuizItem = (base: {
    id: string
    prompt: string
    hint: string
    explanation: string
  }): PartyPackQuizItem | null => {
    const ans = answerText().trim().slice(0, 80)
    if (ans === '') {
      setFieldError({
        field: 'answer',
        message: 'Enter at least one accepted answer.',
      })
      return null
    }
    return { ...base, kind: 'type', answerText: ans }
  }

  const buildEstimateQuizItem = (base: {
    id: string
    prompt: string
    hint: string
    explanation: string
  }): PartyPackQuizItem | null => {
    const num = estAnswer().trim() === '' ? NaN : Number(estAnswer().trim())
    if (!Number.isFinite(num)) {
      setFieldError({
        field: 'estimate',
        message: 'Enter a valid numeric target.',
      })
      return null
    }
    const minStr = estMin().trim()
    const maxStr = estMax().trim()
    const rawMin = minStr === '' ? undefined : Number(minStr)
    const rawMax = maxStr === '' ? undefined : Number(maxStr)
    if (
      (rawMin !== undefined && !Number.isFinite(rawMin)) ||
      (rawMax !== undefined && !Number.isFinite(rawMax))
    ) {
      setFieldError({
        field: 'estimate',
        message: 'Min and Max must be valid numbers.',
      })
      return null
    }
    if (rawMin !== undefined && rawMin > num) {
      setFieldError({
        field: 'estimate',
        message: 'Min cannot be greater than the target number.',
      })
      return null
    }
    if (rawMax !== undefined && rawMax < num) {
      setFieldError({
        field: 'estimate',
        message: 'Max cannot be lower than the target number.',
      })
      return null
    }
    if (rawMin !== undefined && rawMax !== undefined && rawMin >= rawMax) {
      setFieldError({
        field: 'estimate',
        message: 'Max must be greater than Min.',
      })
      return null
    }
    const { min, max } = computeEstimateBounds(num, rawMin, rawMax)
    return {
      ...base,
      kind: 'estimate',
      answer: num,
      unit: estUnit().trim().slice(0, 24),
      min,
      max,
    }
  }

  const buildChoiceQuizItem = (
    kind: 'choice' | 'two_lies',
    base: { id: string; prompt: string; hint: string; explanation: string },
  ): PartyPackQuizItem | null => {
    const slotCount = kind === 'two_lies' ? 3 : 4
    const minNeeded = kind === 'two_lies' ? 3 : 2
    const wanted = correctIndex()
    const cleaned: string[] = []
    let mappedCorrect = -1
    for (let i = 0; i < slotCount; i += 1) {
      const val = (options()[i] ?? '').trim().slice(0, 120)
      if (val !== '') {
        if (i === wanted) mappedCorrect = cleaned.length
        cleaned.push(val)
      }
    }
    if (cleaned.length < minNeeded) {
      setFieldError({
        field: 'options',
        message:
          kind === 'two_lies'
            ? 'Fill in all 3 statements for 2 Lies & 1 Truth.'
            : 'Fill in at least 2 options.',
      })
      return null
    }
    if (mappedCorrect === -1) {
      setFieldError({
        field: 'options',
        message: 'Mark a filled-in option as the correct answer.',
      })
      return null
    }
    return { ...base, kind, options: cleaned, correctIndex: mappedCorrect }
  }

  const buildQuizItem = (): PartyPackQuizItem | null => {
    const cleanPrompt = prompt().trim().slice(0, 200)
    if (cleanPrompt.length < 4) {
      setFieldError({
        field: 'prompt',
        message: 'Enter a question of at least 4 characters.',
      })
      return null
    }
    const base = {
      id: props.editingItem?.id ?? nextItemId('q'),
      prompt: cleanPrompt,
      hint: hint().trim().slice(0, 140),
      explanation: explanation().trim().slice(0, 240),
    }
    const kind = quizKind()
    if (kind === 'type') return buildTypeQuizItem(base)
    if (kind === 'estimate') return buildEstimateQuizItem(base)
    return buildChoiceQuizItem(kind, base)
  }

  const buildDebateItem = (): PartyPackDebateItem | null => {
    const cleanStatement = statement().trim().slice(0, 180)
    if (cleanStatement.length < 6) {
      setFieldError({
        field: 'statement',
        message: 'Enter a debate statement of at least 6 characters.',
      })
      return null
    }
    const cleanA = stanceA().trim().slice(0, 60) || 'FOR'
    const cleanB = stanceB().trim().slice(0, 60) || 'AGAINST'
    const hA = splitLines(hintsA())
    const hB = splitLines(hintsB())
    return {
      id: props.editingItem?.id ?? nextItemId('d'),
      statement: cleanStatement,
      stanceA: cleanA,
      stanceB: cleanB,
      ...(hA.length > 0 ? { hintsA: hA } : {}),
      ...(hB.length > 0 ? { hintsB: hB } : {}),
    }
  }

  const submit = (event: SubmitEvent): void => {
    event.preventDefault()
    setFieldError(null)
    const built = props.gameId === 'quiz' ? buildQuizItem() : buildDebateItem()
    if (built === null) return
    if (props.onCommit(built)) resetFields()
  }

  const slotIndexes = (): number[] =>
    quizKind() === 'two_lies' ? [0, 1, 2] : [0, 1, 2, 3]

  return (
    <form
      class={styles.composer}
      onSubmit={submit}
      onInput={() => props.onComposerEdit?.()}
      novalidate
    >
      <div class={styles.composerHead}>
        <h4>
          {props.editingIndex !== null
            ? `Editing entry #${props.editingIndex + 1}`
            : props.gameId === 'quiz'
              ? 'Add quiz question'
              : 'Add debate prompt'}
        </h4>
        <Show when={props.editingIndex !== null}>
          <button
            type="button"
            class={styles.subtleButton}
            onClick={() => {
              resetFields()
              props.onCancelEdit()
            }}
          >
            Cancel edit
          </button>
        </Show>
      </div>

      <Show
        when={props.gameId === 'quiz'}
        fallback={
          <div class={styles.fieldStack}>
            <div class={styles.field}>
              <label for="admin-pack-statement">Debate statement</label>
              <textarea
                id="admin-pack-statement"
                rows={2}
                maxlength={180}
                value={statement()}
                placeholder="e.g. Pineapple belongs on pizza."
                onInput={(e) => {
                  setStatement(e.currentTarget.value)
                  if (fieldError()?.field === 'statement') setFieldError(null)
                }}
              />
              <Show when={fieldError()?.field === 'statement'}>
                <p class={styles.fieldError} role="alert">
                  {fieldError()!.message}
                </p>
              </Show>
            </div>

            <div class={styles.twinGrid}>
              <div class={styles.field}>
                <label for="admin-pack-stance-a">Stance A (FOR)</label>
                <input
                  id="admin-pack-stance-a"
                  type="text"
                  maxlength={60}
                  value={stanceA()}
                  placeholder="Defend it"
                  onInput={(e) => setStanceA(e.currentTarget.value)}
                />
              </div>
              <div class={styles.field}>
                <label for="admin-pack-stance-b">Stance B (AGAINST)</label>
                <input
                  id="admin-pack-stance-b"
                  type="text"
                  maxlength={60}
                  value={stanceB()}
                  placeholder="Attack it"
                  onInput={(e) => setStanceB(e.currentTarget.value)}
                />
              </div>
            </div>

            <Show
              when={showDebateHints()}
              fallback={
                <button
                  type="button"
                  class={styles.chipButton}
                  onClick={() => setShowDebateHints(true)}
                >
                  + Add debate hints (optional)
                </button>
              }
            >
              <div class={styles.twinGrid}>
                <div class={styles.field}>
                  <label for="admin-pack-hints-a">Hints A (one per line)</label>
                  <textarea
                    id="admin-pack-hints-a"
                    rows={2}
                    value={hintsA()}
                    placeholder="Up to 3 hints for stance A"
                    onInput={(e) => setHintsA(e.currentTarget.value)}
                  />
                </div>
                <div class={styles.field}>
                  <label for="admin-pack-hints-b">Hints B (one per line)</label>
                  <textarea
                    id="admin-pack-hints-b"
                    rows={2}
                    value={hintsB()}
                    placeholder="Up to 3 hints for stance B"
                    onInput={(e) => setHintsB(e.currentTarget.value)}
                  />
                </div>
              </div>
            </Show>
          </div>
        }
      >
        <div class={styles.fieldStack}>
          <div
            class={styles.kindRow}
            role="radiogroup"
            aria-label="Question format"
          >
            <For each={QUIZ_KINDS}>
              {(k) => (
                <button
                  type="button"
                  role="radio"
                  aria-checked={quizKind() === k.id}
                  class={styles.kindButton}
                  classList={{ [styles.kindButtonActive]: quizKind() === k.id }}
                  onClick={() => {
                    setQuizKind(k.id)
                    if (k.id === 'two_lies' && correctIndex() > 2) {
                      setCorrectIndex(0)
                    }
                    setFieldError(null)
                  }}
                >
                  {k.label}
                </button>
              )}
            </For>
          </div>

          <div class={styles.field}>
            <label for="admin-pack-prompt">Question</label>
            <textarea
              id="admin-pack-prompt"
              rows={2}
              maxlength={200}
              value={prompt()}
              placeholder="Write the quiz question..."
              onInput={(e) => {
                setPrompt(e.currentTarget.value)
                if (fieldError()?.field === 'prompt') setFieldError(null)
              }}
            />
            <Show when={fieldError()?.field === 'prompt'}>
              <p class={styles.fieldError} role="alert">
                {fieldError()!.message}
              </p>
            </Show>
          </div>

          <Show when={quizKind() === 'choice' || quizKind() === 'two_lies'}>
            <div class={styles.field}>
              <span class={styles.fieldSubLabel}>
                {quizKind() === 'two_lies'
                  ? 'Select the letter of the ONE true statement'
                  : 'Select the letter of the correct answer'}
              </span>
              <div class={styles.optionRows}>
                <For each={slotIndexes()}>
                  {(slotIdx) => (
                    <div
                      class={styles.optionRow}
                      classList={{
                        [styles.optionRowCorrect]: correctIndex() === slotIdx,
                      }}
                    >
                      <button
                        type="button"
                        class={styles.optionLetter}
                        aria-pressed={correctIndex() === slotIdx}
                        aria-label={`Mark ${LETTERS[slotIdx]} correct`}
                        onClick={() => {
                          setCorrectIndex(slotIdx)
                          if (fieldError()?.field === 'options') {
                            setFieldError(null)
                          }
                        }}
                      >
                        {LETTERS[slotIdx]}
                      </button>
                      <input
                        type="text"
                        maxlength={120}
                        value={options()[slotIdx] ?? ''}
                        placeholder={
                          quizKind() === 'two_lies'
                            ? `Statement ${LETTERS[slotIdx]}`
                            : `Option ${LETTERS[slotIdx]}`
                        }
                        onInput={(e) =>
                          setOptionAt(slotIdx, e.currentTarget.value)
                        }
                      />
                    </div>
                  )}
                </For>
              </div>
              <Show when={fieldError()?.field === 'options'}>
                <p class={styles.fieldError} role="alert">
                  {fieldError()!.message}
                </p>
              </Show>
            </div>
          </Show>

          <Show when={quizKind() === 'type'}>
            <div class={styles.field}>
              <label for="admin-pack-answer">
                Accepted answers (comma-separated)
              </label>
              <input
                id="admin-pack-answer"
                type="text"
                maxlength={80}
                value={answerText()}
                placeholder="e.g. Zagreb, Grad Zagreb"
                onInput={(e) => {
                  setAnswerText(e.currentTarget.value)
                  if (fieldError()?.field === 'answer') setFieldError(null)
                }}
              />
              <Show when={fieldError()?.field === 'answer'}>
                <p class={styles.fieldError} role="alert">
                  {fieldError()!.message}
                </p>
              </Show>
            </div>
          </Show>

          <Show when={quizKind() === 'estimate'}>
            <div class={styles.quadGrid}>
              <div class={styles.field}>
                <label for="admin-pack-est-ans">Target number</label>
                <input
                  id="admin-pack-est-ans"
                  type="number"
                  step="any"
                  value={estAnswer()}
                  placeholder="1991"
                  onInput={(e) => {
                    setEstAnswer(e.currentTarget.value)
                    if (fieldError()?.field === 'estimate') setFieldError(null)
                  }}
                />
              </div>
              <div class={styles.field}>
                <label for="admin-pack-est-unit">Unit</label>
                <input
                  id="admin-pack-est-unit"
                  type="text"
                  maxlength={24}
                  value={estUnit()}
                  placeholder="km, yr, %"
                  onInput={(e) => setEstUnit(e.currentTarget.value)}
                />
              </div>
              <div class={styles.field}>
                <label for="admin-pack-est-min">Min</label>
                <input
                  id="admin-pack-est-min"
                  type="number"
                  step="any"
                  value={estMin()}
                  placeholder="Auto"
                  onInput={(e) => setEstMin(e.currentTarget.value)}
                />
              </div>
              <div class={styles.field}>
                <label for="admin-pack-est-max">Max</label>
                <input
                  id="admin-pack-est-max"
                  type="number"
                  step="any"
                  value={estMax()}
                  placeholder="Auto"
                  onInput={(e) => setEstMax(e.currentTarget.value)}
                />
              </div>
            </div>
            <Show when={fieldError()?.field === 'estimate'}>
              <p class={styles.fieldError} role="alert">
                {fieldError()!.message}
              </p>
            </Show>
          </Show>

          <Show
            when={showQuizExtras()}
            fallback={
              <button
                type="button"
                class={styles.chipButton}
                onClick={() => setShowQuizExtras(true)}
              >
                + Add hint or explanation (optional)
              </button>
            }
          >
            <div class={styles.twinGrid}>
              <div class={styles.field}>
                <label for="admin-pack-hint">Hint</label>
                <input
                  id="admin-pack-hint"
                  type="text"
                  maxlength={140}
                  value={hint()}
                  placeholder="Short clue for players"
                  onInput={(e) => setHint(e.currentTarget.value)}
                />
              </div>
              <div class={styles.field}>
                <label for="admin-pack-expl">Explanation</label>
                <input
                  id="admin-pack-expl"
                  type="text"
                  maxlength={240}
                  value={explanation()}
                  placeholder="Shown on reveal"
                  onInput={(e) => setExplanation(e.currentTarget.value)}
                />
              </div>
            </div>
          </Show>
        </div>
      </Show>

      <div class={styles.composerFoot}>
        <button type="submit" class={styles.primaryButton}>
          {props.editingIndex !== null ? 'Update entry' : 'Add entry to pack'}
        </button>
      </div>
    </form>
  )
}
