// ============================================================
// The Ear Quiz's stage: the room's instruments without the room
// ============================================================
//
// /ear-quiz (src/features/ear-quiz) is a light page of its own and asks
// three of the Ear Lab's questions. It draws them in the room's light, on
// the Grid's own rods, two strings in Hairline's glass and two rows of
// Span's orbs, and this is its one way in: nothing outside this folder may
// import it statically (fold.test.ts), so the page loads this file with
// `import()` and the rest of the room stays behind.
//
// The instruments read the question's beat from the room (room-context.ts).
// There is no room here, so the quiz's beat stands in for it.
//
// Every sound is drawn right over the pad that answers for it. The rods
// write a bracket under themselves, where those pads stand, so that part of
// the drawing is left out.

import type { JSX } from 'solid-js'
import { Match, Switch } from 'solid-js'
import type { RoomBeat } from '@/features/ear-lab/stage-room'
import type { QuizQuestion } from '@/lib/ear/quiz-questions'
import { rightChoice } from '@/lib/ear/quiz-questions'
import { LitPair, PAIR_H } from './lit/LitPair'
import { LitRods } from './lit/LitRods'
import { LitTune, TUNE_H } from './lit/LitTune'
import styles from './quiz-stage.module.css'
import type { RoomState } from './room-context'
import { RoomContext } from './room-context'

export interface QuizStageProps {
  question: QuizQuestion
  beat: RoomBeat
  /** The tone, click or note sounding, from 1. 0: none. */
  lit: number
  /** Which playing of a tune it is in. */
  pass: 1 | 2
  /** Two tones shown apart with no question asked, and what says how far:
   *  the quiz's first screen. */
  apart?: string
}

/** The part of each drawing shown, in its own units. The quiz's board keeps
 *  room for the same heights (ear-quiz.module.css, `--tall`). */
const PART: Readonly<
  Record<QuizQuestion['round'], { from: number; tall: number }>
> = {
  tones: { from: 0, tall: PAIR_H },
  clicks: { from: 40, tall: 272 },
  tune: { from: 0, tall: TUNE_H },
}

/** The room's own slide for the widest slip asked, 120 ms, and less for a
 *  smaller one, by its root: 20 ms at 11 px still shows which way it went. */
function slideOf(shiftMs: number): number {
  return Math.min(29, Math.max(7, 26 * Math.sqrt(Math.abs(shiftMs) / 120)))
}

export function QuizStage(props: QuizStageProps): JSX.Element {
  const revealed = (): boolean => props.beat === 'reveal'
  const room: RoomState = {
    beat: () => props.beat,
    verdict: () => null,
    sounding: () => props.lit > 0,
    running: () => true,
    ritual: () => false,
    askCalibration: () => undefined,
    tapped: () => undefined,
  }

  const tones = () =>
    props.question.round === 'tones' ? props.question : undefined
  const clicks = () =>
    props.question.round === 'clicks' ? props.question : undefined
  const tune = () =>
    props.question.round === 'tune' ? props.question : undefined

  return (
    <RoomContext.Provider value={room}>
      <div
        class={styles.frame}
        style={{
          '--from': PART[props.question.round].from,
          '--tall': PART[props.question.round].tall,
        }}
      >
        <Switch>
          <Match when={tones()}>
            {(question) => (
              <LitPair
                gap={question().cents}
                sounding={props.lit === 1 ? 1 : props.lit === 2 ? 2 : 0}
                higher={
                  !revealed()
                    ? null
                    : rightChoice(question()) === 0
                      ? 'first'
                      : 'second'
                }
                apart={props.apart !== undefined}
                says={props.apart}
              />
            )}
          </Match>
          <Match when={clicks()}>
            {(question) => (
              <LitRods
                lit={props.lit}
                running={props.beat === 'listen' || props.lit > 0}
                slide={slideOf(question().pattern.shiftMs)}
                reveal={
                  revealed()
                    ? {
                        index: question().pattern.displacedIndex,
                        early: question().pattern.shiftMs < 0,
                        ms: Math.abs(question().pattern.shiftMs),
                      }
                    : null
                }
              />
            )}
          </Match>
          <Match when={tune()}>
            {(question) => (
              <LitTune
                first={question().tune.first}
                second={question().tune.second}
                sounding={props.lit}
                pass={props.pass}
                revealed={revealed()}
              />
            )}
          </Match>
        </Switch>
      </div>
    </RoomContext.Provider>
  )
}
