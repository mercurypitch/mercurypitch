// ============================================================
// FirstVerse: how the first verse went, with the song on hold
// ============================================================
//
// Karaoke Night's score after one verse (first-verse.ts says when): the share
// that was in tune, the line that went best, and three ways on. Sing it again,
// keep going, or keep the recording of it. No letter: a grade is for a song.
//
// - Mounted with the zen stage and drawn only once there is a score, so it is
//   there in the frame the song stops.
// - It shares its layer and its buttons with the microphone question, the card
//   the same visitor said yes to a minute ago (MicAsk.module.css).
// - Escape keeps going: the song is the way on. Back to the songs has its own
//   button, where the stage has it.

import type { Accessor, JSX } from 'solid-js'
import { createEffect, createSignal, onCleanup, Show } from 'solid-js'
import { Portal } from 'solid-js/web'
import { ChevronLeft } from '@/components/icons'
import { prefersReducedMotion } from '@/components/room-kit/reduced-motion'
import { isolateKeys } from '@/lib/keyboard-isolation'
import type { StageRun } from '@/lib/stage-run'
import { useFocusTrap } from '@/lib/use-focus-trap'
import type { SungVerse, Verse } from './first-verse'
import { createFirstVerse } from './first-verse'
import { FIRST_VERSE } from './first-verse-words'
import styles from './FirstVerse.module.css'
import { trackKaraokeSessionOnce } from './funnel'
import ask from './MicAsk.module.css'

const COUNT_UP_MS = 900
const RING_RADIUS = 52
const RING_LENGTH = 2 * Math.PI * RING_RADIUS

export interface FirstVerseCardProps {
  run: StageRun
  verse: Verse
  /** The card came up, or went. */
  onOpen: (open: boolean) => void
  /** There is a score to show for it. */
  onScored?: () => void
  /** The microphone heard the speakers, not a singer. */
  onSongHeard?: () => void
  /** Back to the page. */
  onLeave: () => void
}

/** From nothing to `to` in just under a second; at once for less motion. */
function countUp(to: number): Accessor<number> {
  const [shown, setShown] = createSignal(prefersReducedMotion() ? to : 0)
  if (prefersReducedMotion()) return shown
  let started: number | undefined
  const step = (now: number): void => {
    started ??= now
    const part = Math.min(1, (now - started) / COUNT_UP_MS)
    setShown(Math.round(to * (1 - (1 - part) ** 3)))
    if (part < 1) frame = requestAnimationFrame(step)
  }
  let frame = requestAnimationFrame(step)
  onCleanup(() => cancelAnimationFrame(frame))
  return shown
}

function ScoreRing(props: { percent: number }): JSX.Element {
  // One ring is one score: the card draws another for the next.
  // eslint-disable-next-line solid/reactivity
  const shown = countUp(props.percent)
  return (
    <div class={styles.ring} aria-hidden="true">
      <svg viewBox="0 0 120 120">
        <defs>
          <linearGradient id="first-verse-ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#ffd9a0" />
            <stop offset="1" stop-color="#ff9ad5" />
          </linearGradient>
        </defs>
        <circle class={styles.track} cx="60" cy="60" r={RING_RADIUS} />
        <circle
          class={styles.share}
          cx="60"
          cy="60"
          r={RING_RADIUS}
          stroke-dasharray={`${RING_LENGTH}`}
          stroke-dashoffset={RING_LENGTH * (1 - shown() / 100)}
          data-empty={shown() === 0 ? '' : undefined}
        />
      </svg>
      <p class={styles.percent}>
        <b>{shown()}%</b>
        <span>{FIRST_VERSE.inTune}</span>
      </p>
    </div>
  )
}

/** The verse in one sentence, for a reader that cannot see the ring. */
function spoken(score: SungVerse, lastTime: number | null): string {
  const best = score.bestLine
  return [
    `${score.accuracyPct}% ${FIRST_VERSE.inTune}`,
    lastTime === null ? null : FIRST_VERSE.lastTime(lastTime),
    best && `${FIRST_VERSE.bestLine(best.accuracyPct)}: ${best.text}`,
  ]
    .filter((part) => part !== null)
    .join('. ')
}

export function FirstVerseCard(props: FirstVerseCardProps): JSX.Element {
  let card: HTMLDivElement | undefined
  let again: HTMLButtonElement | undefined

  const first = createFirstVerse({
    // Fixed for the card's life: one card is one song on stage.
    // eslint-disable-next-line solid/reactivity
    run: props.run,
    // eslint-disable-next-line solid/reactivity
    verse: props.verse,
    onScored: () => {
      trackKaraokeSessionOnce('karaoke_verse_scored')
      props.onScored?.()
    },
    onSongHeard: () => {
      trackKaraokeSessionOnce('karaoke_verse_song_heard')
      props.onSongHeard?.()
    },
  })
  const isOpen = (): boolean => first.score() !== null

  let wasOpen = false
  createEffect(() => {
    if (isOpen() === wasOpen) return
    wasOpen = isOpen()
    props.onOpen(wasOpen)
  })
  onCleanup(() => {
    if (wasOpen) props.onOpen(false)
  })

  // The recording is being written: its take would be lost under a new one.
  const busy = (): boolean =>
    props.run.recording() === 'processing' || props.run.recording() === 'saving'
  const keepable = (): boolean =>
    ['recording', 'paused', 'ready'].includes(props.run.recording())

  const singAgain = (): void => {
    if (busy()) return
    trackKaraokeSessionOnce('karaoke_verse_again')
    void first.again()
  }
  const keepGoing = (): void => {
    if (busy()) return
    trackKaraokeSessionOnce('karaoke_verse_on')
    first.keepGoing()
  }
  const keep = (): void => {
    trackKaraokeSessionOnce('karaoke_verse_kept')
    props.run.keepRecording()
  }

  useFocusTrap(() => card, {
    isOpen,
    onClose: keepGoing,
    initialFocus: () => again,
    isolateKeyboard: isolateKeys,
  })

  return (
    <Show when={first.score()} keyed>
      {(score) => (
        <Portal>
          <div class={`${ask.layer} ${styles.layer}`}>
            <div
              ref={card}
              class={styles.card}
              role="dialog"
              aria-modal="true"
              aria-labelledby="first-verse-title"
              aria-describedby="first-verse-score"
              tabindex="-1"
              data-testid="first-verse"
            >
              <header class={styles.head}>
                <button
                  type="button"
                  class={styles.leave}
                  aria-label={FIRST_VERSE.leave}
                  title={FIRST_VERSE.leave}
                  onClick={() => props.onLeave()}
                >
                  <ChevronLeft />
                </button>
                <h2 id="first-verse-title" class={styles.title}>
                  {FIRST_VERSE.title}
                </h2>
              </header>

              <p id="first-verse-score" class={ask.srOnly}>
                {spoken(score, first.lastTime())}
              </p>

              <div class={styles.score}>
                <ScoreRing percent={score.accuracyPct} />
                <Show when={first.lastTime()}>
                  {(percent) => (
                    <p class={styles.lastTime} aria-hidden="true">
                      {FIRST_VERSE.lastTime(percent())}
                    </p>
                  )}
                </Show>
              </div>

              <Show when={score.bestLine}>
                {(best) => (
                  <div class={styles.best} aria-hidden="true">
                    <span>{FIRST_VERSE.bestLine(best().accuracyPct)}</span>
                    <p>{best().text}</p>
                  </div>
                )}
              </Show>

              <div class={styles.answers}>
                <button
                  ref={again}
                  type="button"
                  class={ask.yes}
                  disabled={busy()}
                  onClick={singAgain}
                >
                  {FIRST_VERSE.again}
                </button>
                <button
                  type="button"
                  class={ask.listen}
                  disabled={busy()}
                  onClick={keepGoing}
                >
                  {FIRST_VERSE.keepGoing}
                </button>
                <Show
                  when={keepable()}
                  fallback={
                    <p class={styles.kept} aria-live="polite">
                      {busy()
                        ? FIRST_VERSE.keeping
                        : props.run.recording() === 'saved'
                          ? FIRST_VERSE.kept
                          : props.run.recordingNote()}
                    </p>
                  }
                >
                  <button type="button" class={ask.mixer} onClick={keep}>
                    {FIRST_VERSE.keep}
                  </button>
                </Show>
              </div>
            </div>
          </div>
        </Portal>
      )}
    </Show>
  )
}
