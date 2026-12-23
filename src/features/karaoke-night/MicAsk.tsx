// ============================================================
// MicAskCard: Merc asks for the microphone before the song starts
// ============================================================
//
// Karaoke Night's first question, over the stage the song has just been put
// on: turn on your mic, or just play the song. A yes opens the microphone in
// the tap, shows the singer they are heard, and counts them in to the first
// line (mic-ask.ts has the steps). The song loads behind the card meanwhile
// and waits for the answer (StageOpening), so the question costs no time.
//
// - Drawn by KaraokeStageHost, so it arrives with the stage's own chunk and
//   the page's first paint carries none of it. Web only: the app's room has
//   its own way in.
// - Merc is his still, not the live one: the song is being decoded behind him
//   and its notes found, and a phone has no GPU to spare for a few seconds of
//   him. Both his pictures are drawn from the start, so he cheers at once.
// - On a phone the card docks at the foot, over the cookie bar's room; on a
//   wide screen it stands low in the middle, clear of the song's title.
// - A tap beside the card does nothing: Back to the songs is the X, and Escape.
// - It brings its own colours and literal z-index, as the coach's layer does:
//   this document does not load the app's tokens.

import type { JSX } from 'solid-js'
import { createSignal, Match, onMount, Show, Switch, untrack } from 'solid-js'
import { Portal } from 'solid-js/web'
import { Headphones, Mic, X } from '@/components/icons'
import { isolateKeys } from '@/lib/keyboard-isolation'
import { stillFor } from '@/lib/merc/stills'
import type { MicErrorKind } from '@/lib/mic-errors'
import { micLevelFraction } from '@/lib/mic-level'
import { micManager } from '@/lib/mic-manager'
import type { StageOpening } from '@/lib/stage-opening'
import { useFocusTrap } from '@/lib/use-focus-trap'
import { trackKaraokeSessionOnce } from './funnel'
import { createMicAsk } from './mic-ask'
import { MIC_ASK, MIC_TROUBLE, visitorDevice } from './mic-ask-words'
import styles from './MicAsk.module.css'

export interface MicAskCardProps {
  stage: StageOpening
  /** Sang already on this visit: no question, straight to the count. */
  straightIn: boolean
  /** Counted in: play the song from here, with the microphone on. */
  onSing: (fromSec: number) => void
  /** Play the song from its start, with no microphone. */
  onListen: () => void
  /** A wide screen's third way: the whole mixer instead of the lyrics. */
  onMixer?: () => void
  /** Back to the page. */
  onLeave: () => void
}

/** The mixer's level is four times the RMS; the meter draws decibels. */
const meterFill = (level: number): number => micLevelFraction(level / 4)

export function MicAskCard(props: MicAskCardProps): JSX.Element {
  let card: HTMLDivElement | undefined
  let yes: HTMLButtonElement | undefined
  const device = visitorDevice()
  // A singer's next song asks nothing: its microphone opens by itself, and
  // the card goes straight to the meter.
  const [goingAgain, setGoingAgain] = createSignal(
    untrack(() => props.straightIn),
  )

  const ask = createMicAsk({
    // Fixed for the card's life: one card is one song's opening.
    // eslint-disable-next-line solid/reactivity
    stage: props.stage,
    // eslint-disable-next-line solid/reactivity
    straightIn: props.straightIn,
    why: (): MicErrorKind => micManager.getError()?.kind ?? 'unknown',
    onSing: (from) => props.onSing(from),
    onBlocked: (why) =>
      trackKaraokeSessionOnce(
        why === 'permission-denied'
          ? 'karaoke_mic_refused'
          : 'karaoke_mic_failed',
      ),
  })

  onMount(() => {
    if (!props.straightIn) trackKaraokeSessionOnce('karaoke_mic_asked')
  })

  const turnOn = (): void => {
    trackKaraokeSessionOnce('karaoke_mic_yes')
    setGoingAgain(false)
    void ask.turnOn()
  }

  const listen = (): void => {
    trackKaraokeSessionOnce('karaoke_mic_listen')
    // In the tap, so the song can sound when it starts by itself.
    props.stage.wake()
    props.onListen()
  }

  const [open, setOpen] = createSignal(false)
  onMount(() => setOpen(true))
  useFocusTrap(() => card, {
    isOpen: open,
    onClose: () => props.onLeave(),
    initialFocus: () => yes ?? card,
    isolateKeyboard: isolateKeys,
  })

  const listening = (): boolean =>
    ask.phase() === 'hearing' ||
    ask.phase() === 'counting' ||
    (ask.phase() === 'opening' && goingAgain())

  const title = (): string => {
    const trouble = ask.trouble()
    if (trouble !== null) return MIC_TROUBLE[trouble].title
    if (ask.phase() === 'ask') return MIC_ASK.title
    if (ask.phase() === 'opening')
      return goingAgain() ? MIC_ASK.again : MIC_ASK.opening
    if (ask.heard()) return MIC_ASK.hearYou
    return ask.phase() === 'counting' ? MIC_ASK.micOn : MIC_ASK.sayHello
  }

  return (
    <Portal>
      <div
        class={styles.layer}
        data-phase={ask.phase()}
        data-testid="mic-ask-layer"
      >
        <Show when={ask.phase() === 'counting'}>
          <div class={styles.countIn}>
            {/* A number at a time, so each one lands on its own. */}
            <Show when={ask.count()} keyed>
              {(n) => (
                <p class={styles.count} aria-hidden="true" data-testid="count">
                  {n}
                </p>
              )}
            </Show>
            <Show when={props.stage.firstLine()}>
              {(line) => (
                <p class={styles.firstLine}>
                  <span class={styles.srOnly}>{MIC_ASK.firstLine}: </span>
                  {line().text}
                </p>
              )}
            </Show>
          </div>
        </Show>

        <div
          ref={card}
          class={styles.card}
          role="dialog"
          aria-modal="true"
          aria-labelledby="mic-ask-title"
          tabindex="-1"
          data-testid="mic-ask"
        >
          <button
            type="button"
            class={styles.leave}
            aria-label={MIC_ASK.leave}
            title={MIC_ASK.leave}
            onClick={() => props.onLeave()}
          >
            <X />
          </button>

          <div class={styles.top}>
            <span
              class={styles.merc}
              classList={{ [styles.cheering]: listening() && ask.heard() }}
              aria-hidden="true"
            >
              <img src={stillFor('listen')} alt="" draggable={false} />
              <img src={stillFor('celebrate')} alt="" draggable={false} />
            </span>
            <div class={styles.words}>
              <h2 id="mic-ask-title" class={styles.title} aria-live="polite">
                {title()}
              </h2>
              <Switch>
                <Match when={ask.trouble()}>
                  {(why) => <p class={styles.sub}>{MIC_TROUBLE[why()].help}</p>}
                </Match>
                <Match when={listening()}>
                  <div
                    class={styles.meter}
                    role="meter"
                    aria-label={MIC_ASK.level}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(
                      meterFill(props.stage.micLevel()) * 100,
                    )}
                  >
                    <i
                      style={{
                        transform: `scaleX(${meterFill(props.stage.micLevel())})`,
                      }}
                    />
                  </div>
                </Match>
                <Match when={true}>
                  <p class={styles.sub}>{MIC_ASK.stays(device)}</p>
                </Match>
              </Switch>
            </div>
          </div>

          <Show
            when={!listening()}
            fallback={
              <p class={styles.foot}>
                <Show
                  when={props.stage.ready()}
                  fallback={MIC_ASK.loading(props.stage.loadPercent())}
                >
                  <Headphones />
                  {MIC_ASK.headphones}
                </Show>
              </p>
            }
          >
            <div class={styles.answers}>
              <button
                ref={yes}
                type="button"
                class={styles.yes}
                disabled={ask.phase() === 'opening'}
                onClick={turnOn}
              >
                <Mic />
                {ask.phase() === 'blocked' ? MIC_ASK.tryAgain : MIC_ASK.turnOn}
              </button>
              <button type="button" class={styles.listen} onClick={listen}>
                {MIC_ASK.listen}
              </button>
              <Show when={props.onMixer}>
                <button
                  type="button"
                  class={styles.mixer}
                  onClick={() => {
                    trackKaraokeSessionOnce('karaoke_mic_listen')
                    props.stage.wake()
                    props.onMixer?.()
                  }}
                >
                  {MIC_ASK.mixer}
                </button>
              </Show>
            </div>
          </Show>
        </div>
      </div>
    </Portal>
  )
}
