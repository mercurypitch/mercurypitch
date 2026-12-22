import type { Accessor } from 'solid-js'
import { createSignal, onCleanup } from 'solid-js'
import { MAX_FRET, OPEN_MIDI } from '@/lib/guitar/constants'

export interface NoteLocatorQuizState {
  targetMidiClass: Accessor<number>
  foundMidis: Accessor<Set<number>>
  handleNotePlayed: (midi: number) => boolean
  startRound: () => void
  stopRound: () => void
  score: Accessor<number>
  timeLeft: Accessor<number>
  roundActive: Accessor<boolean>
}

/** Create quiz state signals for wiring into canvas + inline HUD. */
export function createNoteLocatorQuiz(): NoteLocatorQuizState {
  const ROUND_TIME = 30
  const [targetMidiClass, setTargetMidiClass] = createSignal(0)
  const [foundMidis, setFoundMidis] = createSignal<Set<number>>(new Set())
  const [score, setScore] = createSignal(0)
  const [timeLeft, setTimeLeft] = createSignal(ROUND_TIME)
  const [roundActive, setRoundActive] = createSignal(false)

  let timerInterval: ReturnType<typeof setInterval> | null = null

  const totalPositions = () => {
    const target = targetMidiClass()

    const seen = new Set<number>()
    for (let s = 0; s < 6; s++)
      for (let f = 0; f <= MAX_FRET; f++) {
        const midi = OPEN_MIDI[s] + f
        if (midi % 12 === target) seen.add(midi)
      }
    return seen.size
  }

  const stopRound = () => {
    if (timerInterval !== null) {
      clearInterval(timerInterval)
      timerInterval = null
    }
    setRoundActive(false)
  }

  // The bonus comes before the stop: the Guitar starts the next round as soon
  // as this one is no longer active, and the notes found are that round's then.
  const endRound = () => {
    if (foundMidis().size === totalPositions()) setScore((s) => s + 100)
    stopRound()
  }

  const startRound = () => {
    const target = Math.floor(Math.random() * 12)
    setTargetMidiClass(target)
    setFoundMidis(new Set<number>())
    setTimeLeft(ROUND_TIME)
    setRoundActive(true)

    if (timerInterval !== null) clearInterval(timerInterval)
    timerInterval = setInterval(() => {
      // The time is written before the round ends: the next round sets its own.
      if (setTimeLeft((t) => t - 1) <= 0) endRound()
    }, 1000)
  }

  const handleNotePlayed = (midi: number): boolean => {
    if (!roundActive()) return false
    const target = targetMidiClass()
    if (midi % 12 !== target) return false

    const found = new Set(foundMidis())
    if (found.has(midi)) return false
    found.add(midi)
    setFoundMidis(found)
    setScore((s) => s + 10)

    if (found.size >= totalPositions()) {
      endRound()
    }
    return true
  }

  onCleanup(stopRound)

  return {
    targetMidiClass,
    foundMidis,
    handleNotePlayed,
    startRound,
    stopRound,
    score,
    timeLeft,
    roundActive,
  }
}
