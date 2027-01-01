// ============================================================
// One song: the visitor's own voice, for the Sing step
// ============================================================
//
// By the time anybody is here the microphone has usually been on once (One
// note, the voiceprint), so the line on the lane is theirs. Nothing in here
// ever asks for it: somebody who said no, or was never asked, gets the
// example voice instead. It is on for the Sing step alone, and the page goes
// quiet to the microphone the moment the visitor leaves it.

import { registerMicIndicator } from '@/lib/mic-sentinel'
import { CONF_MIN } from '@/lib/pitch-measurements/f0'
import { freqToMidiFloat } from '@/lib/pitch-pipeline/log-pitch'
import { createVoiceSession } from '@/lib/voice-session'
import { createBleedGate } from './bleed-gate'
import { createSongOrSinger } from './song-or-singer'
import type { VoiceLine } from './sung-line'

const CONSUMER = 'one-song'
const LONGEST_TAKE_SEC = 30

export interface Heard {
  singing: boolean
  /** How loud, 0 to 1, for the ring around the button. */
  level: number
}

export interface VisitorVoice {
  /** Open the microphone; false when it stays shut. */
  open: () => Promise<boolean>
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

export function createVisitorVoice(): VisitorVoice {
  const session = createVoiceSession(CONSUMER)
  // Kept from visit to visit of the Sing step: the phone stays the same.
  const gate = createBleedGate()
  let judge = createSongOrSinger()
  let wanted = false
  let takeFrom = 0
  let forget: (() => void) | null = null

  const close = (): void => {
    wanted = false
    forget?.()
    forget = null
    session.close()
  }

  return {
    isOpen: () => session.isOpen(),
    close,
    wasSung: () => judge.wasSung(),
    startPhrase: () => judge.startPhrase(),
    async open() {
      if (session.isOpen()) return true
      wanted = true
      gate.wakeUp()
      judge = createSongOrSinger()
      const result = await session.open()
      if (!result.ok || !wanted) {
        session.close()
        return false
      }
      session.arm()
      forget = registerMicIndicator(CONSUMER, () => session.isOpen(), close)
      return true
    },
    hear(line, clock, bed) {
      if (!session.isOpen()) return { singing: false, level: 0 }
      const level = session.level()
      const over = gate.isVoice(level, bed)
      // The session keeps every moment of a take; nobody asks for this one.
      if (!over && clock - takeFrom > LONGEST_TAKE_SEC) {
        session.arm()
        takeFrom = clock
      }
      const frame = session.latestSmoothed()
      const pitch =
        over && frame !== null && frame.f0 > 0 && frame.conf >= CONF_MIN
          ? freqToMidiFloat(frame.f0)
          : null
      if (pitch !== null) judge.add(pitch, clock)
      // The song's own piano, back from the speaker: nobody sings.
      const song = bed !== null && judge.isSongNow()
      line.add(clock, song ? null : pitch)
      return { singing: over && !song, level: Math.min(1, level * 8) }
    },
  }
}
