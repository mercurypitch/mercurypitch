// ============================================================
// Ear Quiz round — the lamps, Merc's question, the instrument and the pads
// ============================================================
//
// It looks as the Ear Lab's rooms do and is built from their instruments, so
// the door at the end of the quiz opens on a place the player knows.
//
// What is heard is what is tapped: each pad stands under its own string,
// rod or orb, which lights while its sound is on. The first two clicks set
// the beat and are never the answer, so there is no pad there.
//
// Pads are never `disabled` while a sound plays, only aria-disabled: the one
// with the keyboard's focus keeps it from question to question.

import type { JSX } from 'solid-js'
import { createComputed, createEffect, ErrorBoundary, For, on, onCleanup, onMount, Show, Suspense, } from 'solid-js'
import { choicesOf, rightChoice } from '@/lib/ear/quiz-questions'
import { QUESTIONS, ROUNDS } from '@/lib/ear/quiz-rounds'
import { EAR_QUIZ } from './ear-quiz.messages'
import styles from './ear-quiz.module.css'
import { IconAgain, IconCheck, IconCross, IconWave } from './icons'
import type { QuizMerc } from './MercSays'
import { MercSays } from './MercSays'
import { QuizStage } from './quiz-stage'
import { missesOf, streakOf } from './quiz-state'
import type { QuizRun as Run } from './useQuizRun'
import type { Verdict } from './verdict-words'
import { verdictWords } from './verdict-words'

export interface QuizRunProps {
  run: Run
}

type PadLook =
  | 'resting'
  | 'waiting'
  | 'picked-right'
  | 'picked-wrong'
  | 'truth'
  | 'unchosen'

/** Right answers in a row worth saying so. */
const STREAK = 3

export function QuizRun(props: QuizRunProps): JSX.Element {
  const run = (): Run => props.run
  const round = () => run().round()
  const beat = () => run().beat()
  const choices = () => choicesOf(run().question())
  const right = (): boolean => run().picked() === rightChoice(run().question())
  /** How many sounds come before the first with a pad. */
  const before = (): number => choices()[0] - 1

  const look = (choice: number): PadLook => {
    if (beat() === 'listen') return 'resting'
    if (beat() === 'answer') return 'waiting'
    if (choice === run().picked())
      return right() ? 'picked-right' : 'picked-wrong'
    return choice === rightChoice(run().question()) ? 'truth' : 'unchosen'
  }

  const padName = (value: number): string => {
    if (round() === 'tones')
      return value === 1 ? EAR_QUIZ.first : EAR_QUIZ.second
    return round() === 'clicks'
      ? EAR_QUIZ.clickPad({ n: value })
      : EAR_QUIZ.notePad({ n: value })
  }

  /** What Merc says while the sound is on: the rule at a round's start, and
   *  the question from then on, so it is there before it is needed. */
  const listening = (): string => {
    if (round() === 'tune' && run().sounding()) {
      return run().pass() === 1 ? EAR_QUIZ.tuneFirst : EAR_QUIZ.tuneSecond
    }
    return run().number() === 1
      ? EAR_QUIZ.ready(round())
      : EAR_QUIZ.ask(round())
  }

  /** The quiz's first question is one piano step wide. A right answer to it
   *  has room to say what that is: a wrong one has the first miss to say. */
  const verdict = (): Verdict | null => {
    if (beat() !== 'reveal' || run().held()) return null
    const tell = right() && run().number() === 1
    return verdictWords(run().question(), right(), tell)
  }

  const says = (): string => {
    if (run().held()) return EAR_QUIZ.held
    return beat() === 'listen'
      ? listening()
      : (verdict()?.answer ?? EAR_QUIZ.ask(round()))
  }

  /** A line under the verdict, when there is something to say. */
  const aside = (): string | null => {
    if (verdict() === null) return null
    if (!right())
      return missesOf(run().quiz()) === 1 ? EAR_QUIZ.firstMiss : null
    const streak = streakOf(run().quiz(), round())
    return streak >= STREAK ? EAR_QUIZ.streak({ n: streak }) : null
  }

  const merc = (): QuizMerc => {
    if (beat() === 'listen') return 'listen'
    if (beat() === 'answer') return 'idle'
    return right() ? 'cheer' : 'point'
  }

  const lamp = (index: number): string => {
    const mark = run().quiz().marks[round()][index]
    if (mark !== undefined) return mark ? 'right' : 'missed'
    return index === run().number() - 1 ? 'now' : 'ahead'
  }

  /** The same to a screen reader, once the sound is over and never on top of
   *  it. After a right answer the next sound is two seconds away, which is as
   *  long as the answer takes to say. */
  const spoken = (): string => {
    if (run().held()) return EAR_QUIZ.held
    if (beat() === 'listen') return ''
    const more = right() ? [] : [verdict()?.by, aside()]
    return [says(), ...more].filter(Boolean).join(' ')
  }

  // A tune after a miss is a note shorter, and its last pad goes: with the
  // keyboard's focus, if that was the pad missed. Whether the focus was here
  // is read before the pads are drawn again (a computed runs ahead of every
  // drawing), and put on the new last one after.
  let pads: HTMLDivElement | undefined
  let focused = false
  createComputed(() => {
    run().question()
    focused = pads?.contains(document.activeElement) ?? false
  })
  createEffect(
    on(
      () => run().question(),
      () => {
        if (!focused || pads === undefined) return
        if (pads.contains(document.activeElement)) return
        pads
          .querySelector<HTMLElement>('button:last-of-type')
          ?.focus({ preventScroll: true })
      },
    ),
  )

  /** A pad's own number answers for it: 1 and 2, 3 to 6, 1 to 9. */
  const onKey = (event: KeyboardEvent): void => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return
    const choice = choices().findIndex((value) => `${value}` === event.key)
    if (choice !== -1) run().answer(choice)
  }
  onMount(() => window.addEventListener('keydown', onKey))
  onCleanup(() => window.removeEventListener('keydown', onKey))

  return (
    <main
      class={`${styles.lit} ${styles.run}`}
      data-round={round()}
      data-beat={beat()}
    >
      <header class={styles.bar}>
        <button
          type="button"
          class={styles.leave}
          aria-label={EAR_QUIZ.leave}
          onClick={() => run().leave()}
        >
          <IconCross size={22} />
        </button>
        <div
          class={styles.lamps}
          role="img"
          aria-label={EAR_QUIZ.questionOf({
            n: run().number(),
            all: QUESTIONS[round()],
          })}
        >
          <For each={Array.from({ length: QUESTIONS[round()] }, (_, i) => i)}>
            {(index) => <span class={styles.lamp} data-mark={lamp(index)} />}
          </For>
        </div>
        <h1 class={styles.roundOf} tabindex="-1" data-screen-title>
          {EAR_QUIZ.roundOf({ n: ROUNDS.indexOf(round()) + 1 })}
        </h1>
      </header>

      <div class={styles.board}>
        <MercSays merc={merc()} size={72} silent>
          <p>{says()}</p>
          <Show when={verdict()}>
            {(so) => <p class={styles.by}>{so().by}</p>}
          </Show>
          <Show when={aside()}>
            {(words) => (
              <p class={styles.aside} data-streak={right() ? '' : undefined}>
                {words()}
              </p>
            )}
          </Show>
        </MercSays>
        <p class={styles.unseen} role="status">
          {spoken()}
        </p>

        <div class={styles.stage}>
          <ErrorBoundary fallback={null}>
            <Suspense>
              <QuizStage
                question={run().question()}
                beat={beat()}
                lit={run().lit()}
                pass={run().pass()}
              />
            </Suspense>
          </ErrorBoundary>
        </div>

        <div
          ref={pads}
          class={styles.pads}
          role="group"
          aria-label={EAR_QUIZ.ask(round())}
          style={{
            '--columns': before() + choices().length,
            '--first': before() + 1,
          }}
        >
          <For each={choices()}>
            {(value, index) => {
              const state = (): PadLook => look(index())
              const caption = (): string => {
                if (state() === 'truth') return EAR_QUIZ.theAnswer
                return state().startsWith('picked') ? EAR_QUIZ.yourPick : ''
              }
              return (
                <button
                  type="button"
                  class={styles.pad}
                  data-look={state()}
                  data-testid={`ear-quiz-pad-${value}`}
                  aria-disabled={beat() !== 'answer'}
                  aria-label={`${padName(value)}${caption() === '' ? '' : `, ${caption()}`}`}
                  onClick={() => run().answer(index())}
                >
                  <span class={styles.padLabel}>
                    {round() === 'tones' ? padName(value) : value}
                  </span>
                  <span class={styles.padMark}>
                    <Show when={state() === 'picked-wrong'}>
                      <IconCross size={18} />
                    </Show>
                    <Show
                      when={state() === 'picked-right' || state() === 'truth'}
                    >
                      <IconCheck size={18} />
                    </Show>
                    {/* The tone's own, until a mark takes its place. */}
                    <Show when={round() === 'tones' && caption() === ''}>
                      <IconWave />
                    </Show>
                  </span>
                </button>
              )
            }}
          </For>
        </div>

        <button
          type="button"
          class={styles.again}
          aria-disabled={!run().canReplay()}
          data-testid="ear-quiz-hear-again"
          onClick={() => run().replay()}
        >
          <IconAgain size={18} />
          {EAR_QUIZ.hearAgain}
        </button>
      </div>
    </main>
  )
}
