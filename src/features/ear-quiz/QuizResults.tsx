// ============================================================
// Ear Quiz result — the ear's name, its card, its readings, and where to next
// ============================================================
//
// The name comes first and the card stands right under it, since people pass
// on what speaks well of them (docs/plans/ear-quiz.md § 2). Then the round
// with the most room left, with the Ear Lab's drill for it, and the three
// readings in the order they were made.

import type { JSX } from 'solid-js'
import { createSignal, For, onCleanup, onMount, Show } from 'solid-js'
import { EntryFaq } from '@/components/EntryFaq'
import { LegalLinks } from '@/components/LegalLinks'
import type { RoundId } from '@/lib/ear/quiz-rounds'
import { ROUNDS } from '@/lib/ear/quiz-rounds'
import { Brand } from './Brand'
import { EAR_QUIZ } from './ear-quiz.messages'
import styles from './ear-quiz.module.css'
import { EarReading } from './EarReading'
import { trackEarQuiz } from './funnel'
import { IconAgain, IconLink, IconShare } from './icons'
import { DRILL_ADDRESS, EAR_LAB } from './lab-door'
import { MercSays } from './MercSays'
import type { EarReadings } from './quiz-ear'
import { bestRound, matchEars, nameEar, weakestRound } from './quiz-ear'
import { quizLink } from './quiz-link'
import type { QuizState } from './quiz-state'
import { quizEar } from './quiz-state'

export interface QuizResultsProps {
  quiz: QuizState
  /** The ear this was a match against, if it was one. */
  theirs: EarReadings | null
  onAgain: () => void
}

interface Said {
  text: string
  tone: 'ok' | 'bad'
  /** The link, for somebody to copy by hand. */
  link?: string
}

export function QuizResults(props: QuizResultsProps): JSX.Element {
  const ear = (): EarReadings => quizEar(props.quiz)
  const [card, setCard] = createSignal<{ blob: Blob; url: string } | null>(null)
  const [noCard, setNoCard] = createSignal(false)
  const [said, setSaid] = createSignal<Said | null>(null)

  // Ready before it is asked for: see share-card.ts.
  const kit = import('./share-card')
  let gone = false
  onMount(() => {
    const [mine, theirs] = [ear(), props.theirs]
    void kit
      .then((share) => share.drawEarCard(mine, theirs))
      .then((blob) => {
        if (!gone) setCard({ blob, url: URL.createObjectURL(blob) })
      })
      .catch(() => setNoCard(true))
  })
  onCleanup(() => {
    gone = true
    const drawn = card()
    if (drawn !== null) URL.revokeObjectURL(drawn.url)
  })

  // One sheet at a time: a second tap is refused while the first is open, and
  // the refusal reads as a share that did not work, so it saves the picture.
  let sharing = false
  const share = async (): Promise<void> => {
    const ready = card()
    if (ready === null || sharing) return
    sharing = true
    const mine = ear()
    const outcome = await kit
      .then((made) => made.shareEar(ready.blob, mine))
      .finally(() => (sharing = false))
    if (outcome === null) return
    trackEarQuiz('ear_quiz_card_shared')
    setSaid(outcome)
  }

  /** Asked for in the tap itself, before anything is waited for: Safari and
   *  Firefox refuse a copy that comes later. */
  const copy = async (): Promise<void> => {
    const link = quizLink(ear())
    try {
      await navigator.clipboard.writeText(link)
      trackEarQuiz('ear_quiz_link_copied')
      setSaid({ text: EAR_QUIZ.linkCopied, tone: 'ok' })
    } catch {
      setSaid({ text: EAR_QUIZ.linkFailed, tone: 'bad', link })
    }
  }

  const again = (): void => {
    trackEarQuiz('ear_quiz_again')
    props.onAgain()
  }

  const match = () => {
    if (props.theirs === null) return null
    const { you, them, close } = matchEars(ear(), props.theirs)
    const how = you > them ? 'win' : you < them ? 'lose' : 'draw'
    return { how, close, words: EAR_QUIZ.match(how, { you, them }) }
  }

  /** The round with the most room left. */
  const room = (): RoundId => weakestRound(ear())
  /** Three rounds that came out level, or were all hard, have no hardest. */
  const level = (): boolean => ['bandleader', 'cat'].includes(nameEar(ear()))

  return (
    <>
      <div class={styles.lit} data-round={bestRound(ear())}>
        <Brand />
        <main class={styles.result}>
          <div class={styles.named}>
            <div class={styles.nameLine}>
              <h1 class={styles.title} tabindex="-1" data-screen-title>
                {EAR_QUIZ.earName(nameEar(ear()))}
              </h1>
              {/* Beside the name when no match has given him something to say. */}
              <Show when={props.theirs === null}>
                <MercSays merc="celebrate" size={96} />
              </Show>
            </div>
            <Show when={match()}>
              {(result) => (
                <MercSays
                  merc={result().how === 'lose' ? 'idle' : 'celebrate'}
                  size={96}
                >
                  <p class={styles.match} data-testid="ear-quiz-match">
                    {result().words}
                  </p>
                  <Show when={result().close}>
                    <p class={styles.by}>{EAR_QUIZ.rematch}</p>
                  </Show>
                </MercSays>
              )}
            </Show>
            <p class={styles.lede}>{EAR_QUIZ.earWhy(nameEar(ear()))}</p>
          </div>

          <div class={styles.pass} data-card={noCard() ? 'none' : undefined}>
            <Show when={!noCard()}>
              <div class={styles.card}>
                <Show when={card()}>
                  {(drawn) => (
                    <img
                      src={drawn().url}
                      width="1080"
                      height="1350"
                      alt={EAR_QUIZ.cardAlt}
                      data-testid="ear-quiz-card"
                    />
                  )}
                </Show>
              </div>
            </Show>
            <div class={styles.actions}>
              <Show when={!noCard()}>
                <button
                  type="button"
                  class={styles.primary}
                  disabled={card() === null}
                  data-testid="ear-quiz-share"
                  onClick={() => void share()}
                >
                  <IconShare />
                  {EAR_QUIZ.share}
                </button>
              </Show>
              <button
                type="button"
                class={styles.secondary}
                data-testid="ear-quiz-copy"
                onClick={() => void copy()}
              >
                <IconLink />
                {EAR_QUIZ.copyLink}
              </button>
              <p class={styles.said} role="status" data-tone={said()?.tone}>
                {said()?.text ?? EAR_QUIZ.linkDoes}
              </p>
              <Show when={said()?.link}>
                {(link) => (
                  <p class={styles.byHand} data-testid="ear-quiz-link">
                    {link()}
                  </p>
                )}
              </Show>
            </div>
          </div>

          <div class={styles.readings}>
            <section class={styles.lab} data-testid="ear-quiz-way-on">
              <h2>
                {level()
                  ? EAR_QUIZ.labStart(room())
                  : EAR_QUIZ.labTitle(room())}
              </h2>
              <p>{EAR_QUIZ.labBody(room())}</p>
              <a
                class={styles.secondary}
                href={DRILL_ADDRESS[room()]}
                data-testid="ear-quiz-drill"
                onClick={() => trackEarQuiz('ear_quiz_drill_click')}
              >
                {EAR_QUIZ.openDrill(room())}
              </a>
              <a
                class={styles.textLink}
                href={EAR_LAB}
                data-testid="ear-quiz-lab"
                onClick={() => trackEarQuiz('ear_quiz_lab_click')}
              >
                {EAR_QUIZ.openLab}
              </a>
            </section>
            <For each={ROUNDS}>
              {(round) => (
                <EarReading
                  round={round}
                  quiz={props.quiz}
                  theirs={props.theirs}
                />
              )}
            </For>
            <button
              type="button"
              class={styles.secondary}
              data-testid="ear-quiz-again"
              onClick={again}
            >
              <IconAgain />
              {EAR_QUIZ.playAgain}
            </button>
          </div>
        </main>
      </div>
      <EntryFaq />
      <LegalLinks class={styles.legal} />
    </>
  )
}
