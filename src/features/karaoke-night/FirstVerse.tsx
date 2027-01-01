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
// - A microphone that went off under the card opens again with either answer.
//   One that does not says why where the best line was, in the words of the
//   card that asked for it.

import type { Accessor, JSX } from 'solid-js'
import { createEffect, createMemo, createSignal, Match, on, onCleanup, Show, Switch, } from 'solid-js'
import { Portal } from 'solid-js/web'
import { ChevronLeft } from '@/components/icons'
import { prefersReducedMotion } from '@/components/room-kit/reduced-motion'
import { isolateKeys } from '@/lib/keyboard-isolation'
import type { MicErrorKind } from '@/lib/mic-errors'
import { micManager } from '@/lib/mic-manager'
import type { StageRun } from '@/lib/stage-run'
import { useFocusTrap } from '@/lib/use-focus-trap'
import type { SungVerse, Verse } from './first-verse'
import { createFirstVerse } from './first-verse'
import { FIRST_VERSE } from './first-verse-words'
import styles from './FirstVerse.module.css'
import { trackKaraokeSessionOnce } from './funnel'
import { MIC_TROUBLE } from './mic-ask-words'
import ask from './MicAsk.module.css'
import { ScoreArc } from './ScoreArc'

const COUNT_UP_MS = 900

export interface FirstVerseCardProps {
  run: StageRun
  verse: Verse
  /** The card came up, or went. */
  onOpen: (open: boolean) => void
  /** The best of this verse before the one just sung, or null. */
  best?: () => number | null
  /** The song is to play past the verse. */
  playsOn?: () => boolean
  /** There is a score to show for it, in percent. */
  onScored?: (percent: number) => void
  /** The microphone heard the speakers, not a singer. */
  onSongHeard?: () => void
  /** The rest of the song plays without a microphone, which did not open. */
  onWithoutMic?: (why: MicErrorKind) => void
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
    <div class={styles.room} aria-hidden="true">
      <div class={styles.ring}>
        <ScoreArc percent={shown()} />
        <p class={styles.percent}>
          <b>{shown()}%</b>
          <span>{FIRST_VERSE.inTune}</span>
        </p>
      </div>
    </div>
  )
}

/** The verse in one sentence, for a reader that cannot see the ring. */
function spoken(score: SungVerse, before: number | null): string {
  const best = score.bestLine
  return [
    `${score.accuracyPct}% ${FIRST_VERSE.inTune}`,
    before === null ? null : FIRST_VERSE.against(score.accuracyPct, before),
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
    best: () => props.best?.() ?? null,
    playsOn: () => props.playsOn?.() === true,
    onScored: ({ accuracyPct }) => {
      trackKaraokeSessionOnce('karaoke_verse_scored')
      props.onScored?.(accuracyPct)
    },
    onSongHeard: () => {
      trackKaraokeSessionOnce('karaoke_verse_song_heard')
      props.onSongHeard?.()
    },
    why: () => micManager.getError()?.kind ?? 'unknown',
    onWithoutMic: (why) => props.onWithoutMic?.(why),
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
  const writing = (): boolean =>
    props.run.recording() === 'processing' || props.run.recording() === 'saving'
  const busy = (): boolean => writing() || first.opening()
  const keepable = (): boolean =>
    ['recording', 'paused', 'ready'].includes(props.run.recording())
  // A save that ends with the take still there to be kept has failed.
  const notKept = createMemo(
    on(
      () => props.run.recording(),
      (now, was) => was === 'saving' && now === 'ready',
    ),
  )

  const singAgain = (): void => {
    if (busy()) return
    trackKaraokeSessionOnce('karaoke_verse_again')
    void first.again()
  }
  const keepGoing = (): void => {
    if (busy()) return
    trackKaraokeSessionOnce('karaoke_verse_on')
    void first.keepGoing()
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
                {spoken(score, first.before())}
              </p>

              <div class={styles.score}>
                <ScoreRing percent={score.accuracyPct} />
                <Show when={first.before() !== null}>
                  <p class={styles.against} aria-hidden="true">
                    {FIRST_VERSE.against(score.accuracyPct, first.before()!)}
                  </p>
                </Show>
              </div>

              <Switch>
                <Match when={first.trouble()}>
                  {(why) => (
                    <div class={styles.trouble} role="alert">
                      <p>{MIC_TROUBLE[why()].title}</p>
                      <span>{MIC_TROUBLE[why()].help}</span>
                    </div>
                  )}
                </Match>
                <Match when={notKept()}>
                  <div class={styles.trouble} role="alert">
                    <p>{props.run.recordingNote()}</p>
                  </div>
                </Match>
                <Match when={score.bestLine}>
                  {(best) => (
                    <div class={styles.best} aria-hidden="true">
                      <span>{FIRST_VERSE.bestLine(best().accuracyPct)}</span>
                      <p>{best().text}</p>
                    </div>
                  )}
                </Match>
              </Switch>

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
                      {writing()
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
