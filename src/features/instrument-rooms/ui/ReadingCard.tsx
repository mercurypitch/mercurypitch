// ============================================================
// A file on its way in, or one that stayed shut: a card in the room
// ============================================================

import type { Component } from 'solid-js'
import { Match, Show, Switch } from 'solid-js'
import { RoomButton } from '@/components/room-stage/RoomControls'
import type { Reading } from '../instrument-room'
import { ROOMS } from '../instrument-rooms.messages'
import type { SongFileProblem } from '../reading/song-file'
import styles from './room-ui.module.css'

interface ReadingCardProps {
  reading: Reading
  /** What this room opens, as a sentence. */
  opens: string
  onClose: () => void
  onPickAnother: () => void
}

const whatItIs = (problem: SongFileProblem): string =>
  ROOMS.whatItIs(problem.why === 'other-kind' ? problem.kind : problem.why)

export const ReadingCard: Component<ReadingCardProps> = (props) => {
  const problem = (): SongFileProblem | null =>
    'problem' in props.reading ? props.reading.problem : null
  const found = () => ('found' in props.reading ? props.reading.found : null)
  return (
    <div class={styles.over}>
      <Switch>
        <Match when={problem()}>
          {(wrong) => (
            <div
              class={styles.plate}
              role="alertdialog"
              aria-label={ROOMS.stayedShut({ file: props.reading.file })}
              data-testid="room-file-shut"
            >
              <h2 class={styles.plateTitle}>
                {ROOMS.stayedShut({ file: props.reading.file })}
              </h2>
              <p class={styles.plateText}>
                {whatItIs(wrong())} {props.opens}
              </p>
              <div class={styles.ways}>
                <RoomButton kind="word" onClick={() => props.onClose()}>
                  {ROOMS.cancel}
                </RoomButton>
                <RoomButton kind="main" onClick={() => props.onPickAnother()}>
                  {ROOMS.pickAnother}
                </RoomButton>
              </div>
            </div>
          )}
        </Match>
        <Match when={true}>
          <div class={styles.plate} role="status" data-testid="room-reading">
            <h2 class={styles.plateTitle}>
              {ROOMS.reading({ file: props.reading.file })}
            </h2>
            {/* A reader gives no share of its work, so the bar stands where
                the reading does: begun, then done. */}
            <div class={styles.progress}>
              <i
                style={{
                  transform: `scaleX(${found() === null ? 0.35 : 1})`,
                }}
              />
            </div>
            <p class={styles.plateText}>
              <Show when={found()} fallback={'\u00a0'}>
                {(counts) => (
                  <>
                    {ROOMS.found({
                      parts: ROOMS.parts(counts().parts),
                      bars: ROOMS.bars(counts().bars),
                    })}
                  </>
                )}
              </Show>
            </p>
          </div>
        </Match>
      </Switch>
    </div>
  )
}
