// ============================================================
// PackItemComposer — TokenCircles LineForm entry composer for Quiz & Debate
// ============================================================

import type { JSX } from 'solid-js'
import { createEffect, createMemo, createSignal, For, on, Show } from 'solid-js'
import type { PartyPackDebateItem, PartyPackGameId, PartyPackItem, PartyPackQuizItem, PartyPackQuizKind, } from '@/lib/party-game-packs'
import { computeEstimateBounds } from '@/lib/party-game-packs'
import styles from '../AdminGamesPage.module.css'
import { DebateComposerFields } from './DebateComposerFields'
import { autoSizeTextarea, focusFieldById, OrbitalLine } from './LineFormLine'
import lf from './LineFormLine.module.css'

const LETTERS = ['A', 'B', 'C', 'D'] as const
const QUIZ_KINDS: readonly { id: PartyPackQuizKind; label: string }[] = [
  { id: 'choice', label: 'Multiple choice' },
  { id: 'type', label: 'Type answer' },
  { id: 'two_lies', label: '2 Lies & 1 Truth' },
  { id: 'estimate', label: 'Estimate' },
]

type ComposerErrorField =
  | 'prompt'
  | 'options'
  | 'answer'
  | 'estimate'
  | 'estimate-range'
  | 'statement'

interface ComposerError {
  field: ComposerErrorField
  focusId: string
  message: string
}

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
  const [showHint, setShowHint] = createSignal(false)
  const [showExplanation, setShowExplanation] = createSignal(false)

  const [statement, setStatement] = createSignal('')
  const [stanceA, setStanceA] = createSignal('')
  const [stanceB, setStanceB] = createSignal('')
  const [hintsA, setHintsA] = createSignal('')
  const [hintsB, setHintsB] = createSignal('')
  const [showDebateHints, setShowDebateHints] = createSignal(false)

  const [fieldError, setFieldError] = createSignal<ComposerError | null>(null)

  let promptRef: HTMLTextAreaElement | undefined
  let statementRef: HTMLTextAreaElement | undefined

  const fail = (err: ComposerError): null => {
    setFieldError(err)
    queueMicrotask(() => focusFieldById(err.focusId))
    return null
  }

  const syncTitleHeights = (): void => {
    queueMicrotask(() => {
      if (promptRef !== undefined) autoSizeTextarea(promptRef)
      if (statementRef !== undefined) autoSizeTextarea(statementRef)
    })
  }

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
    setShowHint(false)
    setShowExplanation(false)
    setStatement('')
    setStanceA('')
    setStanceB('')
    setHintsA('')
    setHintsB('')
    setShowDebateHints(false)
    setFieldError(null)
    syncTitleHeights()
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
        setOptions([
          q.options?.[0] ?? '',
          q.options?.[1] ?? '',
          q.options?.[2] ?? '',
          q.options?.[3] ?? '',
        ])
        setCorrectIndex(q.correctIndex ?? 0)
        setAnswerText(q.answerText ?? '')
        setEstAnswer(q.answer !== undefined ? String(q.answer) : '')
        setEstUnit(q.unit ?? '')
        setEstMin(q.min !== undefined ? String(q.min) : '')
        setEstMax(q.max !== undefined ? String(q.max) : '')
        setHint(q.hint ?? '')
        setExplanation(q.explanation ?? '')
        setShowHint((q.hint ?? '').trim() !== '')
        setShowExplanation((q.explanation ?? '').trim() !== '')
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
      syncTitleHeights()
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

  const clearErrorIf = (field: ComposerErrorField): void => {
    if (fieldError()?.field === field) setFieldError(null)
  }

  const errorFor = (field: ComposerErrorField): string | undefined =>
    fieldError()?.field === field ? fieldError()!.message : undefined

  const setOptionAt = (idx: number, val: string): void => {
    setOptions((prev) => {
      const next = [...prev]
      next[idx] = val
      return next
    })
    clearErrorIf('options')
  }

  const buildTypeQuizItem = (base: {
    id: string
    prompt: string
    hint: string
    explanation: string
  }): PartyPackQuizItem | null => {
    const ans = answerText().trim().slice(0, 80)
    if (ans === '') {
      return fail({
        field: 'answer',
        focusId: 'admin-pack-answer',
        message: 'Enter at least one accepted answer.',
      })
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
      return fail({
        field: 'estimate',
        focusId: 'admin-pack-est-ans',
        message: 'Enter a valid numeric target.',
      })
    }
    const minStr = estMin().trim()
    const maxStr = estMax().trim()
    const rawMin = minStr === '' ? undefined : Number(minStr)
    const rawMax = maxStr === '' ? undefined : Number(maxStr)
    if (
      (rawMin !== undefined && !Number.isFinite(rawMin)) ||
      (rawMax !== undefined && !Number.isFinite(rawMax))
    ) {
      return fail({
        field: 'estimate-range',
        focusId: 'admin-pack-est-min',
        message: 'Min and Max must be valid numbers.',
      })
    }
    if (rawMin !== undefined && rawMin > num) {
      return fail({
        field: 'estimate-range',
        focusId: 'admin-pack-est-min',
        message: 'Min cannot be greater than the target number.',
      })
    }
    if (rawMax !== undefined && rawMax < num) {
      return fail({
        field: 'estimate-range',
        focusId: 'admin-pack-est-max',
        message: 'Max cannot be lower than the target number.',
      })
    }
    if (rawMin !== undefined && rawMax !== undefined && rawMin >= rawMax) {
      return fail({
        field: 'estimate-range',
        focusId: 'admin-pack-est-max',
        message: 'Max must be greater than Min.',
      })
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
    let firstEmptyIdx = 0
    let foundEmpty = false
    for (let i = 0; i < slotCount; i += 1) {
      const val = (options()[i] ?? '').trim().slice(0, 120)
      if (val !== '') {
        if (i === wanted) mappedCorrect = cleaned.length
        cleaned.push(val)
      } else if (!foundEmpty) {
        firstEmptyIdx = i
        foundEmpty = true
      }
    }
    if (cleaned.length < minNeeded) {
      return fail({
        field: 'options',
        focusId: `admin-pack-opt-${firstEmptyIdx}`,
        message:
          kind === 'two_lies'
            ? 'Fill in all 3 statements for 2 Lies & 1 Truth.'
            : 'Fill in at least 2 options.',
      })
    }
    if (mappedCorrect === -1) {
      return fail({
        field: 'options',
        focusId: `admin-pack-opt-${wanted}`,
        message: 'Mark a filled-in option as the correct answer.',
      })
    }
    return { ...base, kind, options: cleaned, correctIndex: mappedCorrect }
  }

  const buildQuizItem = (): PartyPackQuizItem | null => {
    const cleanPrompt = prompt().trim().slice(0, 200)
    if (cleanPrompt.length < 4) {
      return fail({
        field: 'prompt',
        focusId: 'admin-pack-prompt',
        message: 'Enter a question of at least 4 characters.',
      })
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
      return fail({
        field: 'statement',
        focusId: 'admin-pack-statement',
        message: 'Enter a debate statement of at least 6 characters.',
      })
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

  const filledOptionCount = (): number =>
    slotIndexes().filter((idx) => (options()[idx] ?? '').trim() !== '').length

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
              ? 'New question'
              : 'New debate prompt'}
        </h4>
      </div>

      <Show
        when={props.gameId === 'quiz'}
        fallback={
          <DebateComposerFields
            statement={statement()}
            stanceA={stanceA()}
            stanceB={stanceB()}
            hintsA={hintsA()}
            hintsB={hintsB()}
            showHints={showDebateHints()}
            statementError={errorFor('statement')}
            onStatementRef={(el) => {
              statementRef = el
            }}
            onStatementChange={(val) => {
              setStatement(val)
              clearErrorIf('statement')
            }}
            onStanceAChange={setStanceA}
            onStanceBChange={setStanceB}
            onHintsAChange={setHintsA}
            onHintsBChange={setHintsB}
            onOpenHints={() => setShowDebateHints(true)}
          />
        }
      >
        <div class={lf.lfTrack} role="radiogroup" aria-label="Question format">
          <For each={QUIZ_KINDS}>
            {(k) => (
              <button
                type="button"
                role="radio"
                aria-checked={quizKind() === k.id}
                class={lf.lfSeg}
                classList={{ [lf.lfSegActive]: quizKind() === k.id }}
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

        <div class={lf.lfPath}>
          <OrbitalLine
            icon="question"
            answered={prompt().trim().length >= 4}
            wrong={errorFor('prompt') !== undefined}
            error={errorFor('prompt')}
          >
            <div class={`${lf.lfRow} ${lf.lfTitleRow}`}>
              <textarea
                ref={promptRef}
                id="admin-pack-prompt"
                class={`${lf.lfTextarea} ${lf.lfTitleInput}`}
                rows={1}
                maxlength={200}
                value={prompt()}
                placeholder="Write your question..."
                aria-label="Question"
                onInput={(e) => {
                  setPrompt(e.currentTarget.value)
                  autoSizeTextarea(e.currentTarget)
                  clearErrorIf('prompt')
                }}
              />
              <span class={lf.lfTag}>Question</span>
            </div>
          </OrbitalLine>

          <Show when={quizKind() === 'choice' || quizKind() === 'two_lies'}>
            <OrbitalLine
              icon="options"
              answered={
                filledOptionCount() >= (quizKind() === 'two_lies' ? 3 : 2)
              }
              wrong={errorFor('options') !== undefined}
              error={errorFor('options')}
            >
              <div class={lf.lfOptsHead}>
                {quizKind() === 'two_lies'
                  ? 'Tap a letter to mark the ONE true statement'
                  : 'Tap a letter to mark the correct answer'}
              </div>
              <div class={lf.lfOpts}>
                <For each={slotIndexes()}>
                  {(slotIdx) => (
                    <div
                      class={lf.lfOptRow}
                      classList={{
                        [lf.lfOptRowCorrect]: correctIndex() === slotIdx,
                      }}
                    >
                      <button
                        type="button"
                        class={lf.lfOptPick}
                        aria-pressed={correctIndex() === slotIdx}
                        aria-label={`Mark ${LETTERS[slotIdx]} correct`}
                        onClick={() => {
                          setCorrectIndex(slotIdx)
                          clearErrorIf('options')
                        }}
                      >
                        {LETTERS[slotIdx]}
                      </button>
                      <input
                        id={`admin-pack-opt-${slotIdx}`}
                        class={lf.lfInput}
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
                      <span class={lf.lfOptBadge}>Correct</span>
                    </div>
                  )}
                </For>
              </div>
            </OrbitalLine>
          </Show>

          <Show when={quizKind() === 'type'}>
            <OrbitalLine
              icon="answer"
              answered={answerText().trim() !== ''}
              wrong={errorFor('answer') !== undefined}
              error={errorFor('answer')}
            >
              <div class={lf.lfRow}>
                <input
                  id="admin-pack-answer"
                  class={lf.lfInput}
                  type="text"
                  maxlength={80}
                  value={answerText()}
                  placeholder="Accepted answers, comma-separated (e.g. Zagreb, Grad Zagreb)"
                  aria-label="Accepted answers (comma-separated)"
                  onInput={(e) => {
                    setAnswerText(e.currentTarget.value)
                    clearErrorIf('answer')
                  }}
                />
                <span class={lf.lfTag}>Answer</span>
              </div>
            </OrbitalLine>
          </Show>

          <Show when={quizKind() === 'estimate'}>
            <OrbitalLine
              icon="answer"
              answered={estAnswer().trim() !== ''}
              wrong={errorFor('estimate') !== undefined}
              error={errorFor('estimate')}
            >
              <div class={lf.lfTwin}>
                <div class={`${lf.lfSlot} ${lf.lfSlotMain}`}>
                  <input
                    id="admin-pack-est-ans"
                    class={`${lf.lfInput} ${lf.lfNum}`}
                    type="number"
                    step="any"
                    value={estAnswer()}
                    placeholder="Target number (e.g. 1991)"
                    aria-label="Target number"
                    onInput={(e) => {
                      setEstAnswer(e.currentTarget.value)
                      clearErrorIf('estimate')
                      clearErrorIf('estimate-range')
                    }}
                  />
                  <span class={lf.lfTag}>Exact number</span>
                </div>
                <div class={`${lf.lfSlot} ${lf.lfSlotSide}`}>
                  <input
                    id="admin-pack-est-unit"
                    class={lf.lfInput}
                    type="text"
                    maxlength={24}
                    value={estUnit()}
                    placeholder="km, years, %"
                    aria-label="Unit"
                    onInput={(e) => setEstUnit(e.currentTarget.value)}
                  />
                  <span class={lf.lfTag}>Unit</span>
                </div>
              </div>
            </OrbitalLine>

            <OrbitalLine
              icon="number"
              answered={estMin().trim() !== '' || estMax().trim() !== ''}
              wrong={errorFor('estimate-range') !== undefined}
              error={errorFor('estimate-range')}
            >
              <div class={lf.lfTwin}>
                <div class={lf.lfSlot}>
                  <input
                    id="admin-pack-est-min"
                    class={`${lf.lfInput} ${lf.lfNum}`}
                    type="number"
                    step="any"
                    value={estMin()}
                    placeholder="Min (auto)"
                    aria-label="Min"
                    onInput={(e) => {
                      setEstMin(e.currentTarget.value)
                      clearErrorIf('estimate-range')
                    }}
                  />
                  <span class={lf.lfTag}>Min</span>
                </div>
                <div class={lf.lfSlot}>
                  <input
                    id="admin-pack-est-max"
                    class={`${lf.lfInput} ${lf.lfNum}`}
                    type="number"
                    step="any"
                    value={estMax()}
                    placeholder="Max (auto)"
                    aria-label="Max"
                    onInput={(e) => {
                      setEstMax(e.currentTarget.value)
                      clearErrorIf('estimate-range')
                    }}
                  />
                  <span class={lf.lfTag}>Max</span>
                </div>
              </div>
            </OrbitalLine>
          </Show>

          <Show when={showHint()}>
            <OrbitalLine icon="hint" answered={hint().trim() !== ''} reveal>
              <div class={lf.lfRow}>
                <input
                  id="admin-pack-hint"
                  class={lf.lfInput}
                  type="text"
                  maxlength={140}
                  value={hint()}
                  placeholder="Optional clue for players..."
                  aria-label="Hint"
                  onInput={(e) => setHint(e.currentTarget.value)}
                />
                <span class={lf.lfTag}>Hint</span>
              </div>
            </OrbitalLine>
          </Show>

          <Show when={showExplanation()}>
            <OrbitalLine
              icon="note"
              answered={explanation().trim() !== ''}
              reveal
            >
              <div class={lf.lfRow}>
                <input
                  id="admin-pack-expl"
                  class={lf.lfInput}
                  type="text"
                  maxlength={240}
                  value={explanation()}
                  placeholder="Short note shown on reveal..."
                  aria-label="Explanation"
                  onInput={(e) => setExplanation(e.currentTarget.value)}
                />
                <span class={lf.lfTag}>Explanation</span>
              </div>
            </OrbitalLine>
          </Show>
        </div>

        <Show when={!showHint() || !showExplanation()}>
          <div class={lf.lfMore}>
            <Show when={!showHint()}>
              <button
                type="button"
                class={lf.lfChip}
                onClick={() => {
                  setShowHint(true)
                  queueMicrotask(() => focusFieldById('admin-pack-hint'))
                }}
              >
                + Add hint
              </button>
            </Show>
            <Show when={!showExplanation()}>
              <button
                type="button"
                class={lf.lfChip}
                onClick={() => {
                  setShowExplanation(true)
                  queueMicrotask(() => focusFieldById('admin-pack-expl'))
                }}
              >
                + Add explanation
              </button>
            </Show>
          </div>
        </Show>
      </Show>

      <div class={styles.composerFoot}>
        <Show when={props.editingIndex !== null}>
          <button
            type="button"
            class={lf.lfWordBtn}
            onClick={() => {
              resetFields()
              props.onCancelEdit()
            }}
          >
            Cancel edit
          </button>
        </Show>
        <button
          type="submit"
          class={`${styles.primaryButton} ${styles.commitBtn}`}
        >
          {props.editingIndex !== null ? 'Update entry' : 'Add entry to pack'}
        </button>
      </div>
    </form>
  )
}
