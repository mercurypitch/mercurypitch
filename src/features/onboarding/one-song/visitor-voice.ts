// ============================================================
// One song: the visitor's own voice, for the Sing step
// ============================================================
//
// By the time anybody is here the microphone has usually been on once (One
// note, the voiceprint), so the line on the lane is theirs. It is on for the
// Sing step alone, and closed the moment the visitor leaves it.
//
// What is drawn and counted has passed two questions, or the page would take
// its own song, back from the speaker, for a singer: is it louder than the
// song can be (bleed-gate.ts), and is it a person (song-or-singer.ts). The
// second takes a second to answer, so what was sung until then is drawn once
// the answer is yes. Where the answer is the
// song, the gate has been too low (the volume was turned up, the headphones
// came out), and it is told so.

import { registerMicIndicator } from '@/lib/mic-sentinel'
import { CONF_MIN } from '@/lib/pitch-measurements/f0'
import { freqToMidiFloat } from '@/lib/pitch-pipeline/log-pitch'
import type { VoiceSession } from '@/lib/voice-session'
import { createVoiceSession } from '@/lib/voice-session'
import { createBleedGate } from './bleed-gate'
import { createSongOrSinger } from './song-or-singer'
import type { VoiceLine } from './sung-line'

const CONSUMER = 'one-song'
const LONGEST_TAKE_SEC = 30
/** The gate counts moments, sixty to the second, whatever the screen does. */
const MOMENT_SEC = 1 / 66

export interface Heard {
  singing: boolean
  /** How loud, 0 to 1, for the ring around the button. */
  level: number
}

export interface VisitorVoice {
  /**
   * Open the microphone; false when it stays shut. Taps while it opens share
   * one answer. `inTap`: a finger is on it, which an iPhone needs; an attempt
   * that was made without one is given up for it.
   */
  open: (inTap: boolean) => Promise<boolean>
  isOpen: () => boolean
  /** Once a frame: hear what there is, and put it on the line. */
  hear: (line: VoiceLine, clock: number, bed: number | null) => Heard
  /** The phrase so far was sung by a person, for all one can tell. */
  wasSung: () => boolean
  /** A phrase is over, and the next one is judged by itself. */
  startPhrase: () => void
  close: () => void
}

/** Whether the browser already lets this page use the microphone. */
export async function microphoneAllowed(): Promise<boolean> {
  try {
    const status = await navigator.permissions.query({
      name: 'microphone' as PermissionName,
    })
    return status.state === 'granted'
  } catch {
    // Firefox and older Safari do not say. Not asking is the safe answer.
    return false
  }
}

interface Attempt {
  session: VoiceSession
  inTap: boolean
  opened: Promise<boolean>
}

const NOTHING: Heard = { singing: false, level: 0 }

export function createVisitorVoice(): VisitorVoice {
  // Kept from visit to visit of the Sing step: the phone stays the same.
  const gate = createBleedGate()
  const judge = createSongOrSinger()
  let attempts = 0
  let attempt: Attempt | null = null
  let forget: (() => void) | null = null
  let takeFrom = 0
  let lastClock = Number.NEGATIVE_INFINITY
  let lastHeard = NOTHING
  let wasOver = false
  /** Heard, and not yet known to be a person's. */
  let waiting: Array<{ clock: number; midi: number | null }> = []

  const isOpen = (): boolean => attempt?.session.isOpen() === true

  const close = (): void => {
    forget?.()
    forget = null
    attempt?.session.close()
    attempt = null
  }

  const openSession = async (session: VoiceSession): Promise<boolean> => {
    const isCurrent = (): boolean => attempt?.session === session
    const result = await session.open()
    // An iPhone can hand over a microphone that hears nothing at all: the
    // probe finds that, builds it anew once, and says so if it stays dead.
    const heard =
      result.ok && isCurrent() ? await session.probe() : 'no-session'
    if (!isCurrent()) {
      session.close()
      return false
    }
    if (heard === 'silent' || heard === 'no-session') {
      close()
      return false
    }
    session.arm()
    gate.wakeUp()
    judge.startOver()
    wasOver = false
    waiting = []
    forget = registerMicIndicator(CONSUMER, isOpen, close)
    return true
  }

  const open = (inTap: boolean): Promise<boolean> => {
    const isWorthWaiting =
      attempt !== null && (attempt.inTap || !inTap || attempt.session.isOpen())
    if (attempt !== null && isWorthWaiting) return attempt.opened
    close()
    attempts += 1
    // A name of its own for each attempt: one that was given up lets go of
    // the microphone late, and must not let go of the next one's.
    const session = createVoiceSession(`${CONSUMER}-${attempts}`)
    const made: Attempt = { session, inTap, opened: Promise.resolve(false) }
    attempt = made
    made.opened = openSession(session)
    return made.opened
  }

  const draw = (line: VoiceLine, asSung: boolean): void => {
    for (const { clock, midi } of waiting) line.add(clock, asSung ? midi : null)
    waiting = []
  }

  return {
    open,
    isOpen,
    close,
    wasSung: () => judge.wasSung(),
    startPhrase: () => judge.startPhrase(),
    hear(line, clock, bed) {
      const session = attempt?.session
      if (session === undefined || !isOpen()) return NOTHING
      if (clock - lastClock < MOMENT_SEC) return lastHeard
      lastClock = clock
      const level = session.level()
      const over = gate.isVoice(level, bed)
      if (bed !== null) judge.addLoudness(level, bed)
      if (over && !wasOver) judge.comeIn(clock)
      wasOver = over
      // The session keeps every moment of a take; nobody asks for this one.
      if (!over && clock - takeFrom > LONGEST_TAKE_SEC) {
        session.arm()
        takeFrom = clock
      }
      const frame = session.latestSmoothed()
      const midi =
        over && frame !== null && frame.f0 > 0 && frame.conf >= CONF_MIN
          ? freqToMidiFloat(frame.f0)
          : null
      if (midi !== null) judge.add(midi, clock)
      waiting.push({ clock, midi })
      const verdict = over ? judge.lately(bed !== null) : 'nobody'
      if (verdict === 'song') gate.isTheSong()
      if (verdict !== 'unsure') draw(line, verdict === 'person')
      lastHeard = {
        singing: verdict === 'person',
        level: Math.min(1, level * 8),
      }
      return lastHeard
    },
  }
}
