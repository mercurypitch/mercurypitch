// ============================================================
// Ear Quiz start — the question, one button, and the instrument
// ============================================================
//
// The first round's lens stands beside the words and closes its two tones in,
// once, from a piano step apart to 1/33 of one: what the quiz is about to do
// with the player's ear. Somebody's link opens on their ear instead, drawn on
// the same tracks the result is.

import type { JSX } from 'solid-js'
import { createSignal, ErrorBoundary, For, onCleanup, onMount, Show, Suspense, } from 'solid-js'
import { EntryFaq } from '@/components/EntryFaq'
import { LegalLinks } from '@/components/LegalLinks'
import { prefersReducedMotion } from '@/components/room-kit/reduced-motion'
import type { RoundId } from '@/lib/ear/quiz-rounds'
import { ROUNDS } from '@/lib/ear/quiz-rounds'
import { Brand } from './Brand'
import { EAR_QUIZ } from './ear-quiz.messages'
import styles from './ear-quiz.module.css'
import { EarGauge } from './EarGauge'
import { IconClicks, IconTones, IconTune } from './icons'
import type { EarReadings } from './quiz-ear'
import { nameEar, pianoStepOf } from './quiz-ear'
import { QuizStage } from './quiz-stage'
import { likeWords, readingWords } from './reading-words'

export interface QuizLandingProps {
  /** The ear of whoever sent the link. */
  theirs: EarReadings | null
  /** Start was tapped, and this browser has no sound to give the quiz. */
  soundless: boolean
  onStart: () => void
}

/** The gap, in cents, as the lens closes it. */
const CLOSING = [100, 50, 25, 12, 6, 3] as const
const CLOSE_EVERY_MS = 1100
/** Where it stands for somebody who asked for less motion. */
const STILL_GAP = 12

const ICON: Readonly<
  Record<RoundId, (props: { size?: number }) => JSX.Element>
> = { tones: IconTones, clicks: IconClicks, tune: IconTune }

/** The lens's own ring, where the lens will stand: there while it is on its
 *  way, and all there is of it if it never comes. */
function EmptyLens(): JSX.Element {
  return (
    <svg viewBox="0 0 390 272" width="100%">
      <circle class={styles.ringLight} cx="195" cy="136" r="112" />
      <circle class={styles.ringEdge} cx="195" cy="136" r="112" />
    </svg>
  )
}

function ClosingLens(): JSX.Element {
  const still = prefersReducedMotion()
  const [step, setStep] = createSignal(0)
  const gap = (): number => (still ? STILL_GAP : CLOSING[step()])
  const apart = (): string => {
    const step = pianoStepOf(gap())
    if (typeof step === 'number') return EAR_QUIZ.apartBy(step)
    return EAR_QUIZ.apart(step === 'half' ? 'half' : 'whole')
  }

  onMount(() => {
    if (still) return
    const timer = setInterval(() => {
      if (step() === CLOSING.length - 1) clearInterval(timer)
      else setStep((at) => at + 1)
    }, CLOSE_EVERY_MS)
    onCleanup(() => clearInterval(timer))
  })

  return (
    <div class={styles.lens} aria-hidden="true">
      <ErrorBoundary fallback={<EmptyLens />}>
        <Suspense fallback={<EmptyLens />}>
          <QuizStage
            question={{ round: 'tones', cents: gap(), midis: [69, 69] }}
            beat="idle"
            lit={0}
            pass={1}
            apart={apart()}
          />
        </Suspense>
      </ErrorBoundary>
    </div>
  )
}

function TheirEar(props: { ear: EarReadings }): JSX.Element {
  return (
    <section class={styles.theirEar} data-testid="ear-quiz-challenge">
      <h2 class={styles.roundsTitle}>
        {EAR_QUIZ.cardName(nameEar(props.ear))}
      </h2>
      <ul>
        <For each={ROUNDS}>
          {(round) => (
            <li class={styles.reading} data-round={round}>
              <span class={styles.readingName}>
                {EAR_QUIZ.readingName(round)}
              </span>
              <span class={styles.readingLike}>
                {likeWords(props.ear, round, 'theirs')}
              </span>
              <EarGauge
                round={round}
                ear={props.ear}
                says={readingWords(props.ear, round)}
              />
            </li>
          )}
        </For>
      </ul>
    </section>
  )
}

export function QuizLanding(props: QuizLandingProps): JSX.Element {
  return (
    <>
      <div class={styles.lit} data-round="tones">
        <Brand />
        <main class={styles.landing}>
          <div class={styles.pitch}>
            <h1 class={styles.title} tabindex="-1" data-screen-title>
              {props.theirs === null ? EAR_QUIZ.title : EAR_QUIZ.challengeTitle}
            </h1>
            <p class={styles.lede}>
              {props.theirs === null ? EAR_QUIZ.lede : EAR_QUIZ.challengeLede}
            </p>
            <button
              type="button"
              class={styles.primary}
              data-testid="ear-quiz-start"
              onClick={() => props.onStart()}
            >
              {props.theirs === null ? EAR_QUIZ.start : EAR_QUIZ.challengeStart}
            </button>
            {/* A status from the start, so that what it turns into is read
                out. */}
            <p
              class={styles.practical}
              role="status"
              data-tone={props.soundless ? 'bad' : undefined}
              data-testid="ear-quiz-practical"
            >
              {props.soundless ? EAR_QUIZ.soundless : EAR_QUIZ.practical}
            </p>
          </div>
          <div class={styles.show}>
            <Show when={props.theirs} fallback={<ClosingLens />}>
              {(theirs) => <TheirEar ear={theirs()} />}
            </Show>
            {/* His still: a page that has not been started yet does not load
                the live Merc's renderer. */}
            <div class={styles.host}>
              <img
                src="/onboarding/coach/merc-listen.webp"
                width="72"
                height="72"
                alt=""
                draggable={false}
              />
              <p class={styles.bubble}>{EAR_QUIZ.getsHarder}</p>
            </div>
          </div>
          <section class={styles.rounds}>
            <h2 class={styles.roundsTitle}>{EAR_QUIZ.roundsTitle}</h2>
            <ol class={styles.roundList}>
              <For each={ROUNDS}>
                {(round) => {
                  const Icon = ICON[round]
                  return (
                    <li class={styles.roundItem} data-round={round}>
                      <span class={styles.roundIcon}>
                        <Icon size={26} />
                      </span>
                      <span>
                        <strong>{EAR_QUIZ.roundName(round)}</strong>
                        <br />
                        {EAR_QUIZ.roundAsks(round)}
                      </span>
                    </li>
                  )
                }}
              </For>
            </ol>
          </section>
        </main>
      </div>
      <EntryFaq />
      <LegalLinks class={styles.legal} />
    </>
  )
}
