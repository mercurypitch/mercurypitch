// ============================================================
// PackItemsList — reorderable entries list matching LineForm aesthetic
// ============================================================

import type { JSX } from 'solid-js'
import { For, Show } from 'solid-js'
import { ChevronDown, ChevronUp } from '@/components/icons'
import type { PartyPackDebateItem, PartyPackGameId, PartyPackItem, PartyPackQuizItem, } from '@/lib/party-game-packs'
import styles from '../AdminGamesPage.module.css'

const LETTERS = ['A', 'B', 'C', 'D'] as const

export interface PackItemsListProps {
  gameId: PartyPackGameId
  items: readonly PartyPackItem[]
  editingIndex: number | null
  onMove: (index: number, delta: -1 | 1) => void
  onEdit: (index: number) => void
  onRemove: (index: number) => void
}

function kindBadge(item: PartyPackQuizItem): string {
  if (item.kind === 'type') return 'Type answer'
  if (item.kind === 'two_lies') return '2 Lies & 1 Truth'
  if (item.kind === 'estimate') return 'Estimate'
  return 'Multiple choice'
}

function summarizeItem(
  gameId: PartyPackGameId,
  item: PartyPackItem,
  index: number,
): { badge: string; title: string; detail: string } {
  if (gameId === 'debate') {
    const d = item as PartyPackDebateItem
    return {
      badge: `${index + 1}. Debate`,
      title: d.statement,
      detail: `${d.stanceA} / ${d.stanceB}`,
    }
  }
  const q = item as PartyPackQuizItem
  const badge = `${index + 1}. ${kindBadge(q)}`
  if (q.kind === 'type') {
    return { badge, title: q.prompt, detail: `Answer: ${q.answerText ?? ''}` }
  }
  if (q.kind === 'estimate') {
    const unit = q.unit !== undefined && q.unit !== '' ? ` ${q.unit}` : ''
    return {
      badge,
      title: q.prompt,
      detail: `Target: ${q.answer ?? 0}${unit} (${q.min ?? 0} to ${q.max ?? 100})`,
    }
  }
  const ci = q.correctIndex ?? 0
  const letter = LETTERS[ci] ?? 'A'
  return {
    badge,
    title: q.prompt,
    detail: `Correct: ${letter} · ${q.options?.[ci] ?? ''}`,
  }
}

export function PackItemsList(props: PackItemsListProps): JSX.Element {
  return (
    <Show
      when={props.items.length > 0}
      fallback={
        <p class={styles.emptyItems}>
          No entries yet. Write your first question or debate prompt above, or
          import a JSON pack.
        </p>
      }
    >
      <ul class={styles.itemsList}>
        <For each={props.items}>
          {(item, index) => {
            const summary = () => summarizeItem(props.gameId, item, index())
            return (
              <li
                class={styles.itemRow}
                classList={{
                  [styles.itemRowEditing]: props.editingIndex === index(),
                }}
              >
                <div class={styles.itemMeta}>
                  <span class={styles.itemBadge}>{summary().badge}</span>
                  <strong class={styles.itemTitle}>{summary().title}</strong>
                  <span class={styles.itemDetail}>{summary().detail}</span>
                </div>
                <div class={styles.itemActions}>
                  <button
                    type="button"
                    class={`${styles.miniButton} ${styles.miniIconButton}`}
                    disabled={index() === 0}
                    aria-label="Move entry up"
                    onClick={() => props.onMove(index(), -1)}
                  >
                    <ChevronUp />
                  </button>
                  <button
                    type="button"
                    class={`${styles.miniButton} ${styles.miniIconButton}`}
                    disabled={index() === props.items.length - 1}
                    aria-label="Move entry down"
                    onClick={() => props.onMove(index(), 1)}
                  >
                    <ChevronDown size={14} />
                  </button>
                  <button
                    type="button"
                    class={styles.miniButton}
                    onClick={() => props.onEdit(index())}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    class={styles.miniDanger}
                    onClick={() => props.onRemove(index())}
                  >
                    Remove
                  </button>
                </div>
              </li>
            )
          }}
        </For>
      </ul>
    </Show>
  )
}
