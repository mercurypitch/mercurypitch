// ============================================================
// The pinned row under the pads while a run is on: Hear it again, then
// Compare on a miss whose pick the drill can sound, then what the room
// says while nothing is due, or Next once the verdict waits for it.
// Each button is 44 px, outlined; none sounds over a sound.
// ============================================================

import type { JSX } from 'solid-js'
import { For, Show } from 'solid-js'
import { IconPlay } from '@/features/ear-lab/ear-icons'
import type { ReplayRun } from '@/features/ear-lab/replay-policy'
import type { RoomBeat, RoomCompare, StageRoom, } from '@/features/ear-lab/stage-room'
import { DRILL_ROOM } from './drill-room.messages'
import { IconCompare, IconReplay } from './merc-icons'
import { compareLabel, onceLines } from './merc-lines'
import styles from './room.module.css'

export interface PinnedRowProps {
  room: StageRoom | undefined
  beat: RoomBeat
  run: ReplayRun
  /** Compare, while a miss it can sound is on the stage. */
  compare: RoomCompare | null
}

export function PinnedRow(props: PinnedRowProps): JSX.Element {
  const replayLabel = (): string => {
    const left = props.room?.replay?.left?.() ?? null
    return left === null || props.beat === 'reveal'
      ? DRILL_ROOM.again
      : DRILL_ROOM.againLeft(left)
  }

  /** "Compare: the fifth, then your fourth". */
  const compareName = (offered: RoomCompare): string => {
    const names = offered.names()
    return names === null ? DRILL_ROOM.compare : compareLabel(names)
  }

  const pinnedWords = (): readonly string[] => {
    const own = props.room?.pinned?.() ?? null
    if (own !== null) return [own]
    if (props.beat === 'reveal') return [DRILL_ROOM.nextSoon]
    if (
      props.run !== 'practice' &&
      (props.beat === 'listen' || props.beat === 'answer')
    ) {
      return onceLines(props.run === 'sealed' ? 'sealed' : 'rated')
    }
    if (props.beat === 'listen') return [DRILL_ROOM.listening]
    return [DRILL_ROOM.yourCall]
  }

  return (
    <div class={styles.bottomRow} data-testid="merc-pinned">
      <Show when={props.room?.replay}>
        {(replay) => (
          <button
            type="button"
            class={styles.again}
            disabled={!replay().allowed()}
            data-testid="merc-replay"
            onClick={() => replay().play()}
          >
            <IconReplay size={18} />
            {replayLabel()}
          </button>
        )}
      </Show>
      <Show when={props.compare}>
        {(offered) => (
          <button
            type="button"
            class={`${styles.again} ${styles.compare}`}
            disabled={!offered().allowed()}
            aria-label={compareName(offered())}
            data-testid="merc-compare"
            onClick={() => offered().play()}
          >
            <IconCompare size={18} />
            {DRILL_ROOM.compare}
          </button>
        )}
      </Show>
      <Show
        when={props.room?.parked() === true}
        fallback={
          <p class={styles.status} data-testid="merc-status">
            <For each={pinnedWords()}>
              {(line, i) => (
                <>
                  {i() > 0 ? <br /> : null}
                  {line}
                </>
              )}
            </For>
          </p>
        }
      >
        <button
          type="button"
          class={styles.next}
          data-testid="merc-next"
          onClick={() => props.room?.next()}
        >
          {DRILL_ROOM.next}
          <IconPlay size={16} />
        </button>
      </Show>
    </div>
  )
}
