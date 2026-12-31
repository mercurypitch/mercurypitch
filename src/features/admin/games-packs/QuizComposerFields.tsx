// ============================================================
// QuizComposerFields — LineForm orbital fields for Kviz na Eks entries
// ============================================================

import type { JSX } from 'solid-js'
import { For, Show } from 'solid-js'
import type { PartyPackQuizKind } from '@/lib/party-game-packs'
import { PARTY_PACK_TEXT_LIMITS } from '@/lib/party-game-packs'
import { autoSizeTextarea, focusFieldById, handleRadioKeyDown, OrbitalLine, } from './LineFormLine'
import lf from './LineFormLine.module.css'

const LETTERS = ['A', 'B', 'C', 'D'] as const
const QUIZ_KINDS: readonly { id: PartyPackQuizKind; label: string }[] = [
  { id: 'choice', label: 'Multiple choice' },
  { id: 'type', label: 'Type answer' },
  { id: 'two_lies', label: '2 Lies & 1 Truth' },
  { id: 'estimate', label: 'Estimate' },
]
const QUIZ_KIND_IDS = QUIZ_KINDS.map((k) => k.id)

export interface QuizComposerFieldsProps {
  quizKind: PartyPackQuizKind
  prompt: string
  options: readonly string[]
  correctIndex: number
  answerText: string
  estAnswer: string
  estUnit: string
  estMin: string
  estMax: string
  hint: string
  explanation: string
  showHint: boolean
  showExplanation: boolean
  promptError?: string
  optionsError?: string
  answerError?: string
  estimateError?: string
  estimateRangeError?: string
  onKindChange: (kind: PartyPackQuizKind) => void
  onPromptChange: (val: string) => void
  onOptionChange: (index: number, val: string) => void
  onCorrectIndexChange: (index: number) => void
  onAnswerTextChange: (val: string) => void
  onEstAnswerChange: (val: string) => void
  onEstUnitChange: (val: string) => void
  onEstMinChange: (val: string) => void
  onEstMaxChange: (val: string) => void
  onHintChange: (val: string) => void
  onExplanationChange: (val: string) => void
  onOpenHint: () => void
  onOpenExplanation: () => void
}

export function QuizComposerFields(
  props: QuizComposerFieldsProps,
): JSX.Element {
  const slotIndexes = (): number[] =>
    props.quizKind === 'two_lies' ? [0, 1, 2] : [0, 1, 2, 3]

  const filledOptionCount = (): number =>
    slotIndexes().filter((idx) => (props.options[idx] ?? '').trim() !== '')
      .length

  return (
    <>
      <div class={lf.lfTrack} role="radiogroup" aria-label="Question format">
        <For each={QUIZ_KINDS}>
          {(k) => (
            <button
              type="button"
              role="radio"
              aria-checked={props.quizKind === k.id}
              tabIndex={props.quizKind === k.id ? 0 : -1}
              class={lf.lfSeg}
              classList={{ [lf.lfSegActive]: props.quizKind === k.id }}
              onClick={() => props.onKindChange(k.id)}
              onKeyDown={(e) =>
                handleRadioKeyDown(
                  e,
                  QUIZ_KIND_IDS,
                  props.quizKind,
                  props.onKindChange,
                )
              }
            >
              {k.label}
            </button>
          )}
        </For>
      </div>

      <div class={lf.lfPath}>
        <OrbitalLine
          icon="question"
          answered={props.prompt.trim().length >= 4}
          error={props.promptError}
          errorId="admin-pack-prompt-err"
        >
          <div class={`${lf.lfRow} ${lf.lfTitleRow}`}>
            <textarea
              id="admin-pack-prompt"
              class={`${lf.lfTextarea} ${lf.lfTitleInput}`}
              rows={1}
              maxlength={PARTY_PACK_TEXT_LIMITS.quizPrompt}
              value={props.prompt}
              placeholder="Write your question..."
              aria-label="Question"
              aria-invalid={
                props.promptError !== undefined ? 'true' : undefined
              }
              aria-describedby={
                props.promptError !== undefined
                  ? 'admin-pack-prompt-err'
                  : undefined
              }
              onInput={(e) => {
                props.onPromptChange(e.currentTarget.value)
                autoSizeTextarea(e.currentTarget)
              }}
            />
            <span class={lf.lfTag}>Question</span>
          </div>
        </OrbitalLine>

        <Show
          when={props.quizKind === 'choice' || props.quizKind === 'two_lies'}
        >
          <OrbitalLine
            icon="options"
            answered={
              filledOptionCount() >= (props.quizKind === 'two_lies' ? 3 : 2)
            }
            error={props.optionsError}
            errorId="admin-pack-options-err"
          >
            <div class={lf.lfOptsHead}>
              {props.quizKind === 'two_lies'
                ? 'Tap a letter to mark the ONE true statement'
                : 'Tap a letter to mark the correct answer'}
            </div>
            <div class={lf.lfOpts}>
              <For each={slotIndexes()}>
                {(slotIdx) => (
                  <div
                    class={lf.lfOptRow}
                    classList={{
                      [lf.lfOptRowCorrect]: props.correctIndex === slotIdx,
                    }}
                  >
                    <button
                      type="button"
                      class={lf.lfOptPick}
                      aria-pressed={props.correctIndex === slotIdx}
                      aria-label={`Mark ${LETTERS[slotIdx]} correct`}
                      onClick={() => props.onCorrectIndexChange(slotIdx)}
                    >
                      {LETTERS[slotIdx]}
                    </button>
                    <input
                      id={`admin-pack-opt-${slotIdx}`}
                      class={lf.lfInput}
                      type="text"
                      maxlength={PARTY_PACK_TEXT_LIMITS.quizOption}
                      value={props.options[slotIdx] ?? ''}
                      placeholder={
                        props.quizKind === 'two_lies'
                          ? `Statement ${LETTERS[slotIdx]}`
                          : `Option ${LETTERS[slotIdx]}`
                      }
                      aria-invalid={
                        props.optionsError !== undefined ? 'true' : undefined
                      }
                      aria-describedby={
                        props.optionsError !== undefined
                          ? 'admin-pack-options-err'
                          : undefined
                      }
                      onInput={(e) =>
                        props.onOptionChange(slotIdx, e.currentTarget.value)
                      }
                    />
                    <span class={lf.lfOptBadge}>Correct</span>
                  </div>
                )}
              </For>
            </div>
          </OrbitalLine>
        </Show>

        <Show when={props.quizKind === 'type'}>
          <OrbitalLine
            icon="answer"
            answered={props.answerText.trim() !== ''}
            error={props.answerError}
            errorId="admin-pack-answer-err"
          >
            <div class={lf.lfRow}>
              <input
                id="admin-pack-answer"
                class={lf.lfInput}
                type="text"
                maxlength={PARTY_PACK_TEXT_LIMITS.quizAnswerText}
                value={props.answerText}
                placeholder="Accepted answers, comma-separated (e.g. Zagreb, Grad Zagreb)"
                aria-label="Accepted answers (comma-separated)"
                aria-invalid={
                  props.answerError !== undefined ? 'true' : undefined
                }
                aria-describedby={
                  props.answerError !== undefined
                    ? 'admin-pack-answer-err'
                    : undefined
                }
                onInput={(e) => props.onAnswerTextChange(e.currentTarget.value)}
              />
              <span class={lf.lfTag}>Answer</span>
            </div>
          </OrbitalLine>
        </Show>

        <Show when={props.quizKind === 'estimate'}>
          <OrbitalLine
            icon="answer"
            answered={props.estAnswer.trim() !== ''}
            error={props.estimateError}
            errorId="admin-pack-estimate-err"
          >
            <div class={lf.lfTwin}>
              <div class={`${lf.lfSlot} ${lf.lfSlotMain}`}>
                <input
                  id="admin-pack-est-ans"
                  class={`${lf.lfInput} ${lf.lfNum}`}
                  type="number"
                  step="any"
                  value={props.estAnswer}
                  placeholder="Target number (e.g. 1991)"
                  aria-label="Target number"
                  aria-invalid={
                    props.estimateError !== undefined ? 'true' : undefined
                  }
                  aria-describedby={
                    props.estimateError !== undefined
                      ? 'admin-pack-estimate-err'
                      : undefined
                  }
                  onInput={(e) =>
                    props.onEstAnswerChange(e.currentTarget.value)
                  }
                />
                <span class={lf.lfTag}>Target number</span>
              </div>
              <div class={`${lf.lfSlot} ${lf.lfSlotSide}`}>
                <input
                  id="admin-pack-est-unit"
                  class={lf.lfInput}
                  type="text"
                  maxlength={PARTY_PACK_TEXT_LIMITS.quizUnit}
                  value={props.estUnit}
                  placeholder="km, years, %"
                  aria-label="Unit"
                  onInput={(e) => props.onEstUnitChange(e.currentTarget.value)}
                />
                <span class={lf.lfTag}>Unit</span>
              </div>
            </div>
          </OrbitalLine>

          <OrbitalLine
            icon="number"
            answered={props.estMin.trim() !== '' || props.estMax.trim() !== ''}
            error={props.estimateRangeError}
            errorId="admin-pack-estimate-range-err"
          >
            <div class={lf.lfTwin}>
              <div class={lf.lfSlot}>
                <input
                  id="admin-pack-est-min"
                  class={`${lf.lfInput} ${lf.lfNum}`}
                  type="number"
                  step="any"
                  value={props.estMin}
                  placeholder="Min (auto)"
                  aria-label="Min"
                  aria-invalid={
                    props.estimateRangeError !== undefined ? 'true' : undefined
                  }
                  aria-describedby={
                    props.estimateRangeError !== undefined
                      ? 'admin-pack-estimate-range-err'
                      : undefined
                  }
                  onInput={(e) => props.onEstMinChange(e.currentTarget.value)}
                />
                <span class={lf.lfTag}>Min</span>
              </div>
              <div class={lf.lfSlot}>
                <input
                  id="admin-pack-est-max"
                  class={`${lf.lfInput} ${lf.lfNum}`}
                  type="number"
                  step="any"
                  value={props.estMax}
                  placeholder="Max (auto)"
                  aria-label="Max"
                  aria-invalid={
                    props.estimateRangeError !== undefined ? 'true' : undefined
                  }
                  aria-describedby={
                    props.estimateRangeError !== undefined
                      ? 'admin-pack-estimate-range-err'
                      : undefined
                  }
                  onInput={(e) => props.onEstMaxChange(e.currentTarget.value)}
                />
                <span class={lf.lfTag}>Max</span>
              </div>
            </div>
          </OrbitalLine>
        </Show>

        <Show when={props.showHint}>
          <OrbitalLine icon="hint" answered={props.hint.trim() !== ''} reveal>
            <div class={`${lf.lfRow} ${lf.lfTitleRow}`}>
              <textarea
                id="admin-pack-hint"
                class={lf.lfTextarea}
                rows={1}
                maxlength={PARTY_PACK_TEXT_LIMITS.quizHint}
                value={props.hint}
                placeholder="Optional clue for players..."
                aria-label="Hint"
                onInput={(e) => {
                  props.onHintChange(e.currentTarget.value)
                  autoSizeTextarea(e.currentTarget)
                }}
              />
              <span class={lf.lfTag}>Hint</span>
            </div>
          </OrbitalLine>
        </Show>

        <Show when={props.showExplanation}>
          <OrbitalLine
            icon="note"
            answered={props.explanation.trim() !== ''}
            reveal
          >
            <div class={`${lf.lfRow} ${lf.lfTitleRow}`}>
              <textarea
                id="admin-pack-expl"
                class={lf.lfTextarea}
                rows={1}
                maxlength={PARTY_PACK_TEXT_LIMITS.quizExplanation}
                value={props.explanation}
                placeholder="Short note or trivia shown on reveal..."
                aria-label="Explanation"
                onInput={(e) => {
                  props.onExplanationChange(e.currentTarget.value)
                  autoSizeTextarea(e.currentTarget)
                }}
              />
              <span class={lf.lfTag}>Explanation</span>
            </div>
          </OrbitalLine>
        </Show>
      </div>

      <Show when={!props.showHint || !props.showExplanation}>
        <div class={lf.lfMore}>
          <Show when={!props.showHint}>
            <button
              type="button"
              class={lf.lfChip}
              onClick={() => {
                props.onOpenHint()
                queueMicrotask(() => focusFieldById('admin-pack-hint'))
              }}
            >
              + Add hint
            </button>
          </Show>
          <Show when={!props.showExplanation}>
            <button
              type="button"
              class={lf.lfChip}
              onClick={() => {
                props.onOpenExplanation()
                queueMicrotask(() => focusFieldById('admin-pack-expl'))
              }}
            >
              + Add explanation
            </button>
          </Show>
        </div>
      </Show>
    </>
  )
}
