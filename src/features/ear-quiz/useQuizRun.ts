// ============================================================
// useQuizRun — the Ear Quiz from Start to the result, and its timing
// ============================================================
//
// A question goes listen, answer, reveal, and the next one comes by itself:
// a quiz that waits for a Next after every answer is 26 taps longer. After a
// round the player taps on, so nobody meets a new task unready.
//
// "Hear it again" has two uses. Before the answer it plays the question once
// more. After a miss it plays it with the answer up, which is when a player
// can hear what got past them, and the quiz waits for it.
//
// A page out of sight must not play on. The sound stops, and the same
// question starts again when the page is back: one that was heard out and
// waits for its answer too, since the ear no longer holds it (as the Ear Lab
// does, use-threshold-run.ts). A verdict that was up stands its time again. A
// sound taken away in sight, by a call, is waited for the same way
// (quiz-audio.ts), and "Hear it again" is the press of play that asks for it
// back.

import type { Accessor } from 'solid-js'
import { batch, createSignal, onCleanup, onMount } from 'solid-js'
import type { QuizQuestion } from '@/lib/ear/quiz-questions'
import { makeQuestion, rightChoice, scoreOfSound, } from '@/lib/ear/quiz-questions'
import type { RoundId } from '@/lib/ear/quiz-rounds'
import { QUESTIONS, ROUNDS } from '@/lib/ear/quiz-rounds'
import type { QuizPlayer } from './quiz-audio'
import type { QuizState } from './quiz-state'
import { answerQuiz, missesOf, nextSize, startQuiz } from './quiz-state'

export type QuizScreen = 'landing' | 'round' | 'between' | 'result'
export type QuizBeat = 'listen' | 'answer' | 'reveal'

export interface QuizRunOptions {
  player: QuizPlayer
  /** A round has had its last answer. */
  onRound?: (round: RoundId) => void
  /** The quiz is over. */
  onResult?: (quiz: QuizState) => void
  /** A quiz already finished, to open on its result (quiz-keep.ts). */
  finished?: QuizState | null
}

export interface QuizRun {
  screen: Accessor<QuizScreen>
  round: Accessor<RoundId>
  /** The question on the stage, counted from 1 in its round. */
  number: Accessor<number>
  question: Accessor<QuizQuestion>
  beat: Accessor<QuizBeat>
  /** The sound is playing: past the wait before it, not yet over. */
  sounding: Accessor<boolean>
  /** The sound was taken away, and the question waits for it. */
  held: Accessor<boolean>
  lit: Accessor<number>
  pass: Accessor<1 | 2>
  /** The choice given, until the next question. */
  picked: Accessor<number | null>
  canReplay: Accessor<boolean>
  quiz: Accessor<QuizState>
  /** This browser has nothing to make a sound with, so there is no quiz. */
  soundless: Accessor<boolean>
  /** Whether it did. */
  start: () => boolean
  answer: (choice: number) => void
  replay: () => void
  nextRound: () => void
  leave: () => void
}

/** Before a round's first sound: time to read what is asked. */
const FIRST_LEAD_MS = 1500
const LEAD_MS = 450

/** How long the answer stands: the instrument's own reveal, and a look. */
const REVEAL_MS: Readonly<Record<RoundId, number>> = {
  tones: 1500,
  clicks: 1900,
  tune: 2600,
}
/** Longer after a miss: there is more to look at, and time to ask for it
 *  again. */
const MISS_MS = 900
/** Longer still after the quiz's first one, which Merc says a line more to. */
const FIRST_MISS_MS = 1200
/** After a missed question has been heard once more. */
const HEARD_MS = 1100

export function useQuizRun(options: QuizRunOptions): QuizRun {
  const { player, finished = null } = options
  const [screen, setScreen] = createSignal<QuizScreen>(
    finished === null ? 'landing' : 'result',
  )
  const [round, setRound] = createSignal<RoundId>(ROUNDS[0])
  const [quiz, setQuiz] = createSignal(finished ?? startQuiz())
  const [soundless, setSoundless] = createSignal(false)
  const [question, setQuestion] = createSignal(
    makeQuestion(ROUNDS[0], nextSize(startQuiz(), ROUNDS[0])),
  )
  const [beat, setBeat] = createSignal<QuizBeat>('listen')
  const [sounding, setSounding] = createSignal(false)
  const [held, setHeld] = createSignal(false)
  const [lit, setLit] = createSignal(0)
  const [pass, setPass] = createSignal<1 | 2>(1)
  const [picked, setPicked] = createSignal<number | null>(null)
  /** "Hear it again" has been used, in this beat of this question. */
  const [replayed, setReplayed] = createSignal(false)

  /** The round's questions so far, for the next one to look back at. */
  let asked: QuizQuestion[] = []
  let stopSound = (): void => undefined
  let timer: ReturnType<typeof setTimeout> | undefined
  /** The page went out of sight in a round. */
  let away = false

  const halt = (): void => {
    clearTimeout(timer)
    stopSound()
    setSounding(false)
    setHeld(false)
    setLit(0)
  }

  const later = (ms: number, then: () => void): void => {
    clearTimeout(timer)
    timer = setTimeout(then, ms)
  }

  const play = (then: () => void): void => {
    stopSound()
    setPass(1)
    setSounding(true)
    stopSound = player.play(
      scoreOfSound(question()),
      (cue) => {
        setPass(cue.pass)
        setLit(cue.lit)
      },
      () => {
        setSounding(false)
        then()
      },
      (waits) => {
        setHeld(waits)
        setSounding(!waits)
      },
    )
  }

  const sound = (): void => {
    setBeat('listen')
    play(() => setBeat('answer'))
  }

  const ask = (lead: number): void => {
    const size = nextSize(quiz(), round())
    const next = makeQuestion(round(), size, Math.random, asked)
    asked.push(next)
    batch(() => {
      setQuestion(next)
      setPicked(null)
      setReplayed(false)
      setBeat('listen')
    })
    later(lead, sound)
  }

  /** One change to the page, so that its title takes the focus once. */
  const open = (next: RoundId): void =>
    batch(() => {
      asked = []
      setRound(next)
      setScreen('round')
      ask(FIRST_LEAD_MS)
    })

  const goOn = (): void => {
    if (quiz().marks[round()].length < QUESTIONS[round()]) {
      ask(LEAD_MS)
      return
    }
    options.onRound?.(round())
    if (round() === ROUNDS[ROUNDS.length - 1]) {
      setScreen('result')
      options.onResult?.(quiz())
    } else {
      setScreen('between')
    }
  }

  /** A missed question has been heard once more: a moment, and on. */
  const afterHearing = (): void => later(HEARD_MS, goOn)

  const missed = (): boolean =>
    beat() === 'reveal' && picked() !== rightChoice(question())
  const canReplay = (): boolean =>
    held() || (!replayed() && (beat() === 'answer' || missed()))

  /** The answer is up: how long it stands, before the quiz goes on. */
  const standThenGoOn = (): void => {
    const first = missesOf(quiz()) === 1 ? FIRST_MISS_MS : 0
    later(REVEAL_MS[round()] + (missed() ? MISS_MS + first : 0), goOn)
  }

  const onVisibility = (): void => {
    if (screen() !== 'round') return
    if (document.visibilityState === 'hidden') {
      away = true
      halt()
    } else if (away) {
      away = false
      if (beat() === 'reveal') {
        setReplayed(false)
        standThenGoOn()
      } else {
        setBeat('listen')
        later(LEAD_MS, sound)
      }
    }
  }

  onMount(() => document.addEventListener('visibilitychange', onVisibility))
  onCleanup(() => {
    document.removeEventListener('visibilitychange', onVisibility)
    halt()
    player.close()
  })

  return {
    screen,
    round,
    number: () => quiz().marks[round()].length + (beat() === 'reveal' ? 0 : 1),
    question,
    beat,
    sounding,
    held,
    lit,
    pass,
    picked,
    canReplay,
    quiz,
    soundless,
    start: () => {
      // No Web Audio at all, or a browser that has it turned off.
      try {
        player.wake()
      } catch {
        setSoundless(true)
        return false
      }
      setSoundless(false)
      setQuiz(startQuiz())
      open(ROUNDS[0])
      return true
    },
    answer: (choice) => {
      if (screen() !== 'round' || beat() !== 'answer') return
      const right = choice === rightChoice(question())
      batch(() => {
        setPicked(choice)
        setQuiz((so) => answerQuiz(so, round(), right))
        setReplayed(false)
        setBeat('reveal')
      })
      standThenGoOn()
    },
    replay: () => {
      if (!canReplay()) return
      player.wake()
      // The question is waiting on the clock, and starts over with it.
      if (held()) return
      setReplayed(true)
      if (beat() === 'answer') {
        sound()
        return
      }
      clearTimeout(timer)
      play(afterHearing)
    },
    nextRound: () => {
      const next = ROUNDS[ROUNDS.indexOf(round()) + 1]
      if (screen() !== 'between' || next === undefined) return
      player.wake()
      open(next)
    },
    leave: () => {
      halt()
      setScreen('landing')
    },
  }
}
