// ============================================================
// How to sing it: taking turns, or together in headphones
// ============================================================
//
// The first chip in the bar names the way ("Turns", "Together"); a tap
// opens a sheet with the two, each saying what it is, in the level
// control's look (LevelControl.module.css). Taking turns: Merc sings his
// line, then the singer sings theirs, on the phone's speaker. Together:
// the singer sings while he does, headphones on, so the mic hears only
// them. The room keeps the choice for next time (harmony-store.ts), as the
// sheet says (the owner's call of 1 Nov 2026, the room's mock-ups).

import type { JSX } from 'solid-js'
import { createSignal, For, Show } from 'solid-js'
import { CheckSmall, ChevronDown, X } from '@/components/icons'
import { Sheet } from '@/components/mobile/Sheet'
import styles from '@/components/room-kit/LevelControl.module.css'
import { ROOM_KIT } from '@/components/room-kit/room-kit.messages'
import type { HarmonyWayId } from '@/stores/harmony-store'
import { harmonyWay, setHarmonyWay } from '@/stores/harmony-store'
import { HARMONY } from './harmony.messages'

interface WayOption {
  readonly id: HarmonyWayId
  /** The chip's word. */
  readonly chip: string
  readonly name: string
  readonly line: string
}

/** The two ways, each word read where it is drawn. */
const WAYS: readonly WayOption[] = [
  {
    id: 'turns',
    get chip() {
      return HARMONY.turnsChip
    },
    get name() {
      return HARMONY.turnsName
    },
    get line() {
      return HARMONY.turnsLine
    },
  },
  {
    id: 'together',
    get chip() {
      return HARMONY.togetherChip
    },
    get name() {
      return HARMONY.togetherName
    },
    get line() {
      return HARMONY.togetherLine
    },
  },
]

const wayOf = (id: HarmonyWayId): WayOption =>
  WAYS.find((way) => way.id === id) ?? WAYS[0]

/** The chip, and the sheet it opens. */
export function HarmonyWays(): JSX.Element {
  const [open, setOpen] = createSignal(false)
  const pick = (id: HarmonyWayId): void => {
    setHarmonyWay(id)
    setOpen(false)
  }
  return (
    <span class={styles.control}>
      <button
        type="button"
        class={styles.pill}
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label={HARMONY.waysSaid(harmonyWay())}
        data-testid="harmony-ways"
      >
        {wayOf(harmonyWay()).chip}
        <ChevronDown size={12} />
      </button>
      <Sheet
        isOpen={open()}
        close={() => setOpen(false)}
        ariaLabel={HARMONY.ways}
      >
        <div class={styles.head}>
          <div>
            <h2 class={styles.title}>{HARMONY.ways}</h2>
            <p class={styles.sub}>{HARMONY.waysKept}</p>
          </div>
          <button
            type="button"
            class={styles.close}
            onClick={() => setOpen(false)}
            aria-label={ROOM_KIT.close}
          >
            <X />
          </button>
        </div>
        <div class={styles.levels} role="group" aria-label={HARMONY.waysGroup}>
          <For each={WAYS}>
            {(way) => (
              <button
                type="button"
                class={styles.level}
                aria-pressed={harmonyWay() === way.id}
                onClick={() => pick(way.id)}
                data-testid="harmony-ways-option"
                data-way={way.id}
              >
                <span class={styles.levelText}>
                  <span class={styles.levelName}>{way.name}</span>
                  <span class={styles.levelLine}>{way.line}</span>
                </span>
                <span class={styles.mark} aria-hidden="true">
                  <Show when={harmonyWay() === way.id}>
                    <CheckSmall size={18} />
                  </Show>
                </span>
              </button>
            )}
          </For>
        </div>
      </Sheet>
    </span>
  )
}
