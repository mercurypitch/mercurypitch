// ============================================================
// SingToFretboardState — sing/hum a note, find it on the fretboard
// ============================================================

import type { Accessor } from 'solid-js'
import { createSignal, onCleanup } from 'solid-js'
import type { AudioEngine } from '@/lib/audio-engine'
import { frequencyToMidi } from '@/lib/frequency-to-note'
import { midiToNoteName } from '@/lib/note-utils'
import { PitchDetector } from '@/lib/pitch-detector'

/** How sure the detector is of a pitch when somebody sings it. */
const SUNG_CLARITY = 0.5
/** How long a voice stays on a note before that is the note to find. */
const HOLD_MS = 130
/** How far a voice may waver from a note it holds, in semitones. */
const WAVER = 0.8
/** How long the note waits to be found once the voice has stopped. */
const QUIET_MS = 3000
/** How long a note found is shown before the next one is listened for. */
const FOUND_MS = 1500

export interface SingToFretboardState {
  targetMidi: Accessor<number | null>
  targetNoteName: Accessor<string>
  clarity: Accessor<number>
  phase: Accessor<'listening' | 'locked' | 'found'>
  matched: Accessor<boolean>
  streak: Accessor<number>
  totalFound: Accessor<number>
  running: Accessor<boolean>
  handleFretNotePlayed: (midi: number) => boolean
  start: () => void
  stop: () => void
}

export function createSingToFretboard(
  audioEngine: AudioEngine,
): SingToFretboardState {
  const [targetMidi, setTargetMidi] = createSignal<number | null>(null)
  const [targetNoteName, setTargetNoteName] = createSignal('')
  const [clarity, setClarity] = createSignal(0)
  const [phase, setPhase] = createSignal<'listening' | 'locked' | 'found'>(
    'listening',
  )
  const [matched, setMatched] = createSignal(false)
  const [streak, setStreak] = createSignal(0)
  const [totalFound, setTotalFound] = createSignal(0)
  const [running, setRunning] = createSignal(false)

  let detector: PitchDetector | null = null
  let detectorRate = 0
  let rafId: number | null = null
  // The note the voice is on, or null in silence, and since when.
  let heldNote: number | null = null
  let heldSince = 0
  let foundTimer: ReturnType<typeof setTimeout> | null = null

  const listenAgain = () => {
    heldNote = null
    heldSince = 0
    setTargetMidi(null)
    setTargetNoteName('')
    setClarity(0)
    setPhase('listening')
    setMatched(false)
  }

  /** What the microphone hears, told at the rate its audio runs at. */
  const hear = (buffer: Float32Array) => {
    const rate = audioEngine.getSampleRate()
    if (detector === null || rate !== detectorRate) {
      detector = new PitchDetector({ sampleRate: rate })
      detectorRate = rate
    }
    return detector.detect(buffer)
  }

  const detectLoop = (now: number) => {
    rafId = requestAnimationFrame(detectLoop)
    // A note found stands as it is until the next one is listened for.
    if (phase() === 'found') return
    const buffer = audioEngine.getTimeData()
    if (buffer.length === 0) return

    const heard = hear(buffer)
    if (heard.clarity <= SUNG_CLARITY || heard.frequency <= 0) {
      if (heldNote !== null) {
        heldNote = null
        heldSince = now
      }
      if (phase() === 'locked' && now - heldSince >= QUIET_MS) listenAgain()
      return
    }

    const sung = frequencyToMidi(heard.frequency, false)
    if (heldNote === null || Math.abs(sung - heldNote) > WAVER) {
      heldNote = Math.round(sung)
      heldSince = now
    }
    if (phase() === 'locked') setClarity(heard.clarity)
    if (now - heldSince < HOLD_MS) return
    setTargetMidi(heldNote)
    setTargetNoteName(midiToNoteName(heldNote))
    setClarity(heard.clarity)
    setPhase('locked')
  }

  const start = () => {
    if (running()) return
    setRunning(true)
    listenAgain()
    rafId = requestAnimationFrame(detectLoop)
  }

  const stop = () => {
    setRunning(false)
    if (rafId !== null) {
      cancelAnimationFrame(rafId)
      rafId = null
    }
    if (foundTimer !== null) {
      clearTimeout(foundTimer)
      foundTimer = null
    }
    listenAgain()
  }

  const handleFretNotePlayed = (midi: number): boolean => {
    if (phase() !== 'locked') return false
    const target = targetMidi()
    if (target === null) return false

    if (midi % 12 === target % 12) {
      setPhase('found')
      setMatched(true)
      setStreak((s) => s + 1)
      setTotalFound((t) => t + 1)

      foundTimer = setTimeout(listenAgain, FOUND_MS)

      return true
    }

    // Wrong note — reset streak
    setStreak(0)
    return false
  }

  onCleanup(() => {
    stop()
  })

  return {
    targetMidi,
    targetNoteName,
    clarity,
    phase,
    matched,
    streak,
    totalFound,
    running,
    handleFretNotePlayed,
    start,
    stop,
  }
}
