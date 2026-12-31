// ============================================================
// DebateComposerFields — LineForm orbital fields for Bez Filtera prompts
// ============================================================

import type { JSX } from 'solid-js'
import { Show } from 'solid-js'
import { PARTY_PACK_TEXT_LIMITS } from '@/lib/party-game-packs'
import { autoSizeTextarea, focusFieldById, OrbitalLine } from './LineFormLine'
import lf from './LineFormLine.module.css'

export interface DebateComposerFieldsProps {
  statement: string
  stanceA: string
  stanceB: string
  hintsA: string
  hintsB: string
  showHints: boolean
  statementError?: string
  onStatementChange: (val: string) => void
  onStanceAChange: (val: string) => void
  onStanceBChange: (val: string) => void
  onHintsAChange: (val: string) => void
  onHintsBChange: (val: string) => void
  onOpenHints: () => void
}

export function DebateComposerFields(
  props: DebateComposerFieldsProps,
): JSX.Element {
  return (
    <>
      <div class={lf.lfPath}>
        <OrbitalLine
          icon="question"
          answered={props.statement.trim().length >= 6}
          error={props.statementError}
          errorId="admin-pack-statement-err"
        >
          <div class={`${lf.lfRow} ${lf.lfTitleRow}`}>
            <textarea
              id="admin-pack-statement"
              class={`${lf.lfTextarea} ${lf.lfTitleInput}`}
              rows={1}
              maxlength={PARTY_PACK_TEXT_LIMITS.debateStatement}
              value={props.statement}
              placeholder="e.g. Pineapple belongs on pizza."
              aria-label="Debate statement"
              aria-invalid={
                props.statementError !== undefined ? 'true' : undefined
              }
              aria-describedby={
                props.statementError !== undefined
                  ? 'admin-pack-statement-err'
                  : undefined
              }
              onInput={(e) => {
                props.onStatementChange(e.currentTarget.value)
                autoSizeTextarea(e.currentTarget)
              }}
            />
            <span class={lf.lfTag}>Statement</span>
          </div>
        </OrbitalLine>

        <OrbitalLine
          icon="stance"
          answered={props.stanceA.trim() !== '' || props.stanceB.trim() !== ''}
        >
          <div class={lf.lfTwin}>
            <div class={lf.lfSlot}>
              <input
                id="admin-pack-stance-a"
                class={lf.lfInput}
                type="text"
                maxlength={PARTY_PACK_TEXT_LIMITS.debateStance}
                value={props.stanceA}
                placeholder="Defend it"
                aria-label="Stance A (FOR)"
                onInput={(e) => props.onStanceAChange(e.currentTarget.value)}
              />
              <span class={lf.lfTag}>For</span>
            </div>
            <div class={lf.lfSlot}>
              <input
                id="admin-pack-stance-b"
                class={lf.lfInput}
                type="text"
                maxlength={PARTY_PACK_TEXT_LIMITS.debateStance}
                value={props.stanceB}
                placeholder="Attack it"
                aria-label="Stance B (AGAINST)"
                onInput={(e) => props.onStanceBChange(e.currentTarget.value)}
              />
              <span class={lf.lfTag}>Against</span>
            </div>
          </div>
        </OrbitalLine>

        <Show when={props.showHints}>
          <OrbitalLine
            icon="hint"
            answered={props.hintsA.trim() !== '' || props.hintsB.trim() !== ''}
            reveal
          >
            <div class={lf.lfTwin}>
              <div class={lf.lfSlot}>
                <textarea
                  id="admin-pack-hints-a"
                  class={lf.lfTextarea}
                  rows={2}
                  value={props.hintsA}
                  placeholder="Hints for A (one per line, max 3)"
                  aria-label="Hints A (one per line)"
                  onInput={(e) => {
                    props.onHintsAChange(e.currentTarget.value)
                    autoSizeTextarea(e.currentTarget)
                  }}
                />
                <span class={lf.lfTag}>Hints A</span>
              </div>
              <div class={lf.lfSlot}>
                <textarea
                  id="admin-pack-hints-b"
                  class={lf.lfTextarea}
                  rows={2}
                  value={props.hintsB}
                  placeholder="Hints for B (one per line, max 3)"
                  aria-label="Hints B (one per line)"
                  onInput={(e) => {
                    props.onHintsBChange(e.currentTarget.value)
                    autoSizeTextarea(e.currentTarget)
                  }}
                />
                <span class={lf.lfTag}>Hints B</span>
              </div>
            </div>
          </OrbitalLine>
        </Show>
      </div>

      <Show when={!props.showHints}>
        <div class={lf.lfMore}>
          <button
            type="button"
            class={lf.lfChip}
            onClick={() => {
              props.onOpenHints()
              queueMicrotask(() => focusFieldById('admin-pack-hints-a'))
            }}
          >
            + Add debate hints
          </button>
        </div>
      </Show>
    </>
  )
}
