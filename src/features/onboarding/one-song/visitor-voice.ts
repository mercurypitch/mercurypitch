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
// second takes about a second to answer, so what was sung in the last moments
// is drawn once the answer is yes.

import { registerMicIndicator } from '@/lib/mic-sentinel'
import { CONF_MIN } from '@/lib/pitch-measurements/f0'
import { freqToMidiFloat } from '@/lib/pitch-pipeline/log-pitch'
import type { VoiceSession } from '@/lib/voice-session'
import { createVoiceSession } from '@/lib/voice-session'
import { micBlockedBy, setMicBlockedBy } from '@/stores/mic-store'
import { createBleedGate } from './bleed-gate'
import { createSongOrSinger } from './song-or-singer'
import type { VoiceLine } from './sung-line'

const CONSUMER = 'one-song'
const LONGEST_TAKE_SEC = 30
/** The gate counts moments, sixty to the second, whatever the screen does. */
const MOMENT_SEC = 1 / 66
/** What waits for the answer: the last second and a half. Older than that, it
 *  was as likely the song as a person. */
const WAITS = 90

export interface Heard {
  singing: boolean
  /** How loud, 0 to 1, for the ring around the button. */
  level: number
}

/** Why it stays off: the answer was no, another tab of ours has it, or it is
 *  on and hears nothing at all (muted, or another app has it). */
export type Trouble = 'refused' | 'taken' | 'silent'
/** What came of opening it. `gone`: nobody waits for it any more. */
export type Opened = 'open' | Trouble | 'gone'

export interface VisitorVoice {
  /**
   * Open the microphone. Taps while it opens share one answer. `inTap`: a
   * finger is on it, which an iPhone needs; an attempt that was made without
   * one is given up for it.
   */
  open: (inTap: boolean) => Promise<Opened>
  isOpen: () => boolean
  /** Once a frame: hear what there is, and put it on the line. */
  hear: (line: VoiceLine, clock: number, bed: number | null) => Heard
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
  opened: Promise<Opened>
}

const NOTHING: Heard = { singing: false, level: 0 }

/** Another tab was why. Said here, so the app's own question about it, which
 *  waits while One song is open, has nothing left to ask afterwards. */
const wasTaken = (): boolean => {
  const taken = micBlockedBy() !== null
  if (taken) setMicBlockedBy(null)
  return taken
}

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
  let wasLoud = false
  /** Heard, and not yet known to be a person's. */
  let waiting: Array<{ clock: number; midi: number | null }> = []

  const isOpen = (): boolean => attempt?.session.isOpen() === true

  const close = (): void => {
    forget?.()
    forget = null
    attempt?.session.close()
    attempt = null
  }

  const openSession = async (session: VoiceSession): Promise<Opened> => {
    const isCurrent = (): boolean => attempt?.session === session
    const result = await session.open()
    // An iPhone can hand over a microphone that hears nothing at all: the
    // probe finds that, builds it anew once, and says so if it stays dead.
    const heard =
      result.ok && isCurrent() ? await session.probe() : 'no-session'
    const taken = !result.ok && wasTaken()
    if (!isCurrent()) {
      session.close()
      return 'gone'
    }
    if (heard === 'silent' || heard === 'no-session') {
      close()
      if (heard === 'silent') return 'silent'
      return taken ? 'taken' : 'refused'
    }
    session.arm()
    gate.wakeUp()
    judge.startOver()
    wasLoud = false
    waiting = []
    forget = registerMicIndicator(CONSUMER, isOpen, close)
    return 'open'
  }

  const open = (inTap: boolean): Promise<Opened> => {
    const isWorthWaiting =
      attempt !== null && (attempt.inTap || !inTap || attempt.session.isOpen())
    if (attempt !== null && isWorthWaiting) return attempt.opened
    close()
    attempts += 1
    // A name of its own for each attempt: one that was given up lets go of
    // the microphone late, and must not let go of the next one's.
    const session = createVoiceSession(`${CONSUMER}-${attempts}`)
    const made: Attempt = { session, inTap, opened: Promise.resolve('refused') }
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
    hear(line, clock, bed) {
      const session = attempt?.session
      if (session === undefined || !isOpen()) return NOTHING
      if (clock - lastClock < MOMENT_SEC) return lastHeard
      lastClock = clock
      const level = session.level()
      const loudness = gate.look(level, bed)
      const over = loudness !== 'quiet'
      if (bed !== null) judge.addLoudness(level, bed)
      if (loudness === 'voice' && !wasLoud) judge.comeIn(clock)
      wasLoud = loudness === 'voice'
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
      if (over) judge.add(midi, clock)
      waiting.push({ clock, midi })
      const tooOld = waiting.length > WAITS ? waiting.shift() : undefined
      if (tooOld !== undefined) line.add(tooOld.clock, null)
      const verdict = over ? judge.lately(bed !== null) : 'nobody'
      if (verdict !== 'unsure') draw(line, verdict === 'person')
      lastHeard = {
        singing: verdict === 'person',
        level: Math.min(1, level * 8),
      }
      return lastHeard
    },
  }
}
