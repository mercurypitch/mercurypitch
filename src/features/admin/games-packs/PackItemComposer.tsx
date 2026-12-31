// ============================================================
// PackItemComposer — TokenCircles LineForm entry composer for Quiz & Debate
// ============================================================

import type { JSX } from 'solid-js'
import { createEffect, createMemo, createSignal, on, onCleanup, onMount, Show, } from 'solid-js'
import type { PartyPackDebateItem, PartyPackGameId, PartyPackItem, PartyPackQuizItem, PartyPackQuizKind, } from '@/lib/party-game-packs'
import { computeEstimateBounds, PARTY_PACK_TEXT_LIMITS, } from '@/lib/party-game-packs'
import styles from '../AdminGamesPage.module.css'
import { DebateComposerFields } from './DebateComposerFields'
import { focusFieldById, syncAllTextareas } from './LineFormLine'
import lf from './LineFormLine.module.css'
import { QuizComposerFields } from './QuizComposerFields'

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
    .map((line) => line.trim().slice(0, PARTY_PACK_TEXT_LIMITS.debateHint))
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

  let formRef: HTMLFormElement | undefined

  const fail = (err: ComposerError): null => {
    setFieldError(err)
    queueMicrotask(() => focusFieldById(err.focusId))
    return null
  }

  const syncFormTextareas = (): void => {
    queueMicrotask(() => syncAllTextareas(formRef))
  }

  onMount(() => {
    if (formRef === undefined || typeof ResizeObserver === 'undefined') return
    let lastWidth = formRef.clientWidth
    const observer = new ResizeObserver((entries) => {
      const nextWidth = entries[0]?.contentRect.width ?? formRef?.clientWidth
      if (nextWidth !== undefined && Math.abs(nextWidth - lastWidth) >= 1) {
        lastWidth = nextWidth
        syncAllTextareas(formRef)
      }
    })
    observer.observe(formRef)
    onCleanup(() => observer.disconnect())
  })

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
    syncFormTextareas()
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
      syncFormTextareas()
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
    const ans = answerText()
      .trim()
      .slice(0, PARTY_PACK_TEXT_LIMITS.quizAnswerText)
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
      unit: estUnit().trim().slice(0, PARTY_PACK_TEXT_LIMITS.quizUnit),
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
      const val = (options()[i] ?? '')
        .trim()
        .slice(0, PARTY_PACK_TEXT_LIMITS.quizOption)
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
    const cleanPrompt = prompt()
      .trim()
      .slice(0, PARTY_PACK_TEXT_LIMITS.quizPrompt)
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
      hint: hint().trim().slice(0, PARTY_PACK_TEXT_LIMITS.quizHint),
      explanation: explanation()
        .trim()
        .slice(0, PARTY_PACK_TEXT_LIMITS.quizExplanation),
    }
    const kind = quizKind()
    if (kind === 'type') return buildTypeQuizItem(base)
    if (kind === 'estimate') return buildEstimateQuizItem(base)
    return buildChoiceQuizItem(kind, base)
  }

  const buildDebateItem = (): PartyPackDebateItem | null => {
    const cleanStatement = statement()
      .trim()
      .slice(0, PARTY_PACK_TEXT_LIMITS.debateStatement)
    if (cleanStatement.length < 6) {
      return fail({
        field: 'statement',
        focusId: 'admin-pack-statement',
        message: 'Enter a debate statement of at least 6 characters.',
      })
    }
    const cleanA =
      stanceA().trim().slice(0, PARTY_PACK_TEXT_LIMITS.debateStance) || 'FOR'
    const cleanB =
      stanceB().trim().slice(0, PARTY_PACK_TEXT_LIMITS.debateStance) ||
      'AGAINST'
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

  return (
    <form
      ref={formRef}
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
            onStatementChange={(val) => {
              setStatement(val)
              clearErrorIf('statement')
            }}
            onStanceAChange={setStanceA}
            onStanceBChange={setStanceB}
            onHintsAChange={setHintsA}
            onHintsBChange={setHintsB}
            onOpenHints={() => {
              setShowDebateHints(true)
              syncFormTextareas()
            }}
          />
        }
      >
        <QuizComposerFields
          quizKind={quizKind()}
          prompt={prompt()}
          options={options()}
          correctIndex={correctIndex()}
          answerText={answerText()}
          estAnswer={estAnswer()}
          estUnit={estUnit()}
          estMin={estMin()}
          estMax={estMax()}
          hint={hint()}
          explanation={explanation()}
          showHint={showHint()}
          showExplanation={showExplanation()}
          promptError={errorFor('prompt')}
          optionsError={errorFor('options')}
          answerError={errorFor('answer')}
          estimateError={errorFor('estimate')}
          estimateRangeError={errorFor('estimate-range')}
          onKindChange={(next) => {
            setQuizKind(next)
            if (next === 'two_lies' && correctIndex() > 2) setCorrectIndex(0)
            setFieldError(null)
            syncFormTextareas()
          }}
          onPromptChange={(val) => {
            setPrompt(val)
            clearErrorIf('prompt')
          }}
          onOptionChange={setOptionAt}
          onCorrectIndexChange={(idx) => {
            setCorrectIndex(idx)
            clearErrorIf('options')
          }}
          onAnswerTextChange={(val) => {
            setAnswerText(val)
            clearErrorIf('answer')
          }}
          onEstAnswerChange={(val) => {
            setEstAnswer(val)
            clearErrorIf('estimate')
            clearErrorIf('estimate-range')
          }}
          onEstUnitChange={setEstUnit}
          onEstMinChange={(val) => {
            setEstMin(val)
            clearErrorIf('estimate-range')
          }}
          onEstMaxChange={(val) => {
            setEstMax(val)
            clearErrorIf('estimate-range')
          }}
          onHintChange={setHint}
          onExplanationChange={setExplanation}
          onOpenHint={() => setShowHint(true)}
          onOpenExplanation={() => setShowExplanation(true)}
        />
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
