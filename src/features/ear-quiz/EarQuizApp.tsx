// ============================================================
// EarQuizApp — the Ear Quiz's one page: start, rounds, result
// ============================================================

import type { JSX } from 'solid-js'
import { createEffect, Match, on, onCleanup, onMount, Switch } from 'solid-js'
import { installAudioUnlock } from '@/lib/audio-unlock'
import { markQuizPlayed } from '@/lib/ear/quiz-offer'
import styles from './ear-quiz.module.css'
import { trackEarQuiz } from './funnel'
import { createQuizPlayer } from './quiz-audio'
import { forgetQuiz, keepQuiz, keptQuiz } from './quiz-keep'
import { theirEar } from './quiz-link'
import { QuizStage } from './quiz-stage'
import { quizEar } from './quiz-state'
import { QuizBetween } from './QuizBetween'
import { QuizLanding } from './QuizLanding'
import { QuizResults } from './QuizResults'
import { QuizRun } from './QuizRun'
import { useQuizRun } from './useQuizRun'

export function EarQuizApp(): JSX.Element {
  const theirs = theirEar(window.location.search)
  const player = createQuizPlayer()
  const run = useQuizRun({
    player,
    onRound: (round) => {
      if (round === 'tones') trackEarQuiz('ear_quiz_tones_done')
      if (round === 'clicks') trackEarQuiz('ear_quiz_clicks_done')
    },
    onResult: (quiz) => {
      keepQuiz(quiz)
      markQuizPlayed()
      trackEarQuiz('ear_quiz_result', { ...quizEar(quiz) })
    },
    finished: keptQuiz(),
  })

  onMount(() => {
    trackEarQuiz('ear_quiz_view')
    if (theirs !== null) trackEarQuiz('ear_quiz_challenge_view')
    // A friend's link has no lens on its start, so the instruments are asked
    // for here: they are there when the first question is.
    void QuizStage.preload()
    onCleanup(installAudioUnlock(() => player.context()))
  })

  // A new screen starts at its top, and says what it is to somebody who
  // cannot see that it changed.
  createEffect(
    on(
      () => [run.screen(), run.round()] as const,
      () => {
        window.scrollTo(0, 0)
        document
          .querySelector<HTMLElement>('[data-screen-title]')
          ?.focus({ preventScroll: true })
      },
      { defer: true },
    ),
  )

  const start = (): void => {
    if (!run.start()) return
    forgetQuiz()
    trackEarQuiz('ear_quiz_start')
  }

  return (
    <div class={styles.page} data-screen={run.screen()}>
      <Switch>
        <Match when={run.screen() === 'landing'}>
          <QuizLanding
            theirs={theirs}
            soundless={run.soundless()}
            onStart={start}
          />
        </Match>
        <Match when={run.screen() === 'round'}>
          <QuizRun run={run} />
        </Match>
        <Match when={run.screen() === 'between'}>
          <QuizBetween run={run} theirs={theirs} />
        </Match>
        <Match when={run.screen() === 'result'}>
          <QuizResults quiz={run.quiz()} theirs={theirs} onAgain={start} />
        </Match>
      </Switch>
    </div>
  )
}
