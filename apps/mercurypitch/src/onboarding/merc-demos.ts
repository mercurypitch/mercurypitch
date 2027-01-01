// ============================================================
// Merc's demos in the first run: the Example's hum, and the range's two slides
// ============================================================
//
// Guided demos are audible, by the owner's rule: the singer hears what to
// sing before singing it. A tap on the first note's Example has Merc hum its
// note, and each of the range's slides opens with Merc sliding it first. All
// of them are his recorded "ooh" (the synth "ooh" while it loads, or for a
// note it does not reach): the hum as he sings the line later in the first
// run (merc-sampler.ts MERC_CALL), a slide drawn as one line through its
// notes (merc-glide.ts MERC_GLIDE). They go through the room kit's singer
// (merc-singer.ts), so his face sings each note as the speaker plays it, and
// out through the room's output on the clock the capture unlocked inside the
// tap, as every room's demo does, so the phone's silent switch and volume
// treat them as they treat those.
//
// THE MIC NEVER HEARS A DEMO AS THE SINGER. The mic is raw, so whatever the
// phone plays reaches it. Nothing is read while a demo sounds: the take's
// window opens only once the speaker is quiet, RESPONSE_GATE_SECONDS after
// the demo's tail has left it (as the line's turn waits on Merc's call,
// useLine.ts), and opening a window drops whatever the mic heard before it.
// A demo stopped early dies away on its release, and the gate follows that.
//
// The same goes for his words (merc-words.ts). A demo can open with a line
// that says what it is about to show: the notes are put down after it on the
// same clock, a stop takes both, and the gate counts whichever of them was on
// the speaker last, a line hushed by the tap that opened the mic too.
//
// A slide is given as its semitones, evenly spaced: his face and his height
// on the ladder go by them, and the voice makes one slide of them.

import type { MercMoves } from '@/components/room-kit/merc-moves'
import type { MercSinger, Sung } from '@/components/room-kit/merc-singer'
import { createMercSinger } from '@/components/room-kit/merc-singer'
import { SILENT_VOICE } from '@/components/room-kit/room-constants'
import { outputLatency } from '@/components/room-kit/round-voice'
import type { CallVoice } from '@/features/echo/merc-call'
import { GLIDE_HIGHEST, GLIDE_LOWEST } from '@/features/echo/merc-glide'
import type { MercState } from '@/lib/merc/constants'
import type { MercVoice } from '@/lib/merc/sim'
import type { PhraseNote } from '@/lib/sequence/sequence-engine'
import { RESPONSE_GATE_SECONDS } from '@/lib/sequence/sequence-engine'
import type { SpokenId } from './merc-spoken'
import type { MercWords } from './merc-words'

/** A demo is scheduled this far ahead of the tap, s. */
export const DEMO_LEAD_SEC = 0.1
/** His voice's release through the speaker, past his last note, s. */
export const DEMO_TAIL_SEC = 0.18
/** A demo stopped early: its release, the voice's stop slack, then the gate, s. */
export const STOPPED_QUIET_SEC = DEMO_TAIL_SEC + 0.06 + RESPONSE_GATE_SECONDS

/** The Example's hum: its note held this long, within one sample's hold, s. */
export const HUM_SEC = 1.2

/** A slide: this many semitones from where it starts. */
export const SLIDE_SEMITONES = 9
/** Its first note, the "ooo" settling before it moves, s. */
export const SLIDE_FIRST_SEC = 0.4
/** Each semitone on the way, s. */
export const SLIDE_STEP_SEC = 0.11
/** Its last note, held where it ends, s. */
export const SLIDE_LAST_SEC = 0.45

/** Which way a slide goes. */
export type SlideWay = 'down' | 'up'

/** The Example's note, hummed once. */
export function humNotes(midi: number): PhraseNote[] {
  return [{ midi, at: 0, seconds: HUM_SEC }]
}

/**
 * One "ooo" sliding `way` from `from`, each semitone joined to the next. A
 * note too near the end of his voice starts further in, so the slide is
 * always as long.
 */
export function slideNotes(from: number, way: SlideWay): PhraseNote[] {
  const sign = way === 'down' ? -1 : 1
  const lowest = GLIDE_LOWEST + (way === 'down' ? SLIDE_SEMITONES : 0)
  const highest = GLIDE_HIGHEST - (way === 'up' ? SLIDE_SEMITONES : 0)
  const start = Math.min(highest, Math.max(lowest, Math.round(from)))
  const notes: PhraseNote[] = [{ midi: start, at: 0, seconds: SLIDE_FIRST_SEC }]
  for (let step = 1; step <= SLIDE_SEMITONES; step++) {
    const at = SLIDE_FIRST_SEC + (step - 1) * SLIDE_STEP_SEC
    const last = step === SLIDE_SEMITONES
    notes.push({
      midi: start + sign * step,
      at,
      seconds: last ? SLIDE_LAST_SEC : SLIDE_STEP_SEC,
    })
  }
  return notes
}

/** How long a demo of `notes` lasts. */
function lengthOf(notes: readonly PhraseNote[]): number {
  return notes.reduce((end, note) => Math.max(end, note.at + note.seconds), 0)
}

/** Seconds as whole timer ms, never below none. */
const msOf = (seconds: number): number =>
  Math.max(0, Math.round(seconds * 1000))

/** From the tap to the window after a whole hum, on a clock with no latency, ms. */
export const HUM_QUIET_MS = msOf(
  DEMO_LEAD_SEC + HUM_SEC + DEMO_TAIL_SEC + RESPONSE_GATE_SECONDS,
)
/** From a slide's start to the window after it, likewise, ms. */
export const SLIDE_QUIET_MS = msOf(
  DEMO_LEAD_SEC +
    lengthOf(slideNotes(GLIDE_LOWEST, 'up')) +
    DEMO_TAIL_SEC +
    RESPONSE_GATE_SECONDS,
)
/** From a stop to the window, likewise, ms. */
export const HUM_STOPPED_QUIET_MS = msOf(STOPPED_QUIET_SEC)

export interface MercDemoDeps {
  readonly voice: CallVoice
  /** A timer that belongs to the screen (room-kit room-life.ts). */
  later: (ms: number, fn: () => void) => void
  /** His face's voice now: a note he sings, or silence. */
  face: (voice: MercVoice) => void
  readonly merc: Pick<MercMoves, 'set' | 'stopCheering'>
  /** Where he stands once he has sung it all. */
  after: () => MercState
  /** What he says aloud, so that no demo and no take is over his words. */
  readonly words?: Pick<MercWords, 'before' | 'hush' | 'clearIn'>
}

export interface MercDemo {
  /**
   * Merc sings `notes` on `ctx`, his face with them, once he has said `line`,
   * if it is his to say (merc-words.ts); what still sounds stops first.
   */
  play: (
    ctx: AudioContext,
    notes: readonly PhraseNote[],
    line?: SpokenId,
  ) => void
  /** Stops his words and a demo still sounding, at once; his face goes quiet. */
  stop: () => void
  /**
   * `then` once the speaker is quiet and the gate after it is over: at once
   * when nothing has sounded. A later call, or `cancel`, drops it.
   */
  whenQuiet: (then: () => void) => void
  /** How long `whenQuiet` would wait now, ms. */
  quietIn: () => number
  /** Drops a `then` still waiting. */
  cancel: () => void
}

export function createMercDemo(deps: MercDemoDeps): MercDemo {
  const singer: MercSinger = createMercSinger({
    voice: deps.voice,
    lead: DEMO_LEAD_SEC,
    tail: DEMO_TAIL_SEC,
    later: deps.later,
    face: deps.face,
    merc: deps.merc,
    after: deps.after,
  })
  let clock: AudioContext | null = null
  let sung: Sung | null = null
  /** When the speaker is quiet and the gate over, audio clock s. */
  let quietAt = 0
  /** The demo his face follows; a stop or a new one moves it on. */
  let demo = 0
  /** The `then` waiting on the quiet. */
  let waiting = 0

  const stop = (): void => {
    deps.words?.hush()
    if (sung === null || clock === null) return
    sung.stop()
    sung = null
    demo += 1
    deps.face(SILENT_VOICE)
    const now = clock.currentTime + outputLatency(clock)
    quietAt = Math.min(quietAt, now + STOPPED_QUIET_SEC)
  }

  /** He says what he is about to show, facing the singer: how long, s. */
  const said = (line: SpokenId, ctx: AudioContext): number => {
    const seconds = deps.words?.before(line, ctx) ?? 0
    if (seconds > 0) {
      deps.merc.stopCheering()
      deps.merc.set('idle')
    }
    return seconds
  }

  const quietIn = (): number =>
    Math.max(
      clock === null ? 0 : msOf(quietAt - clock.currentTime),
      msOf(deps.words?.clearIn(RESPONSE_GATE_SECONDS) ?? 0),
    )

  return {
    play: (ctx, notes, line) => {
      stop()
      clock = ctx
      const mine = ++demo
      const after = line === undefined ? 0 : said(line, ctx)
      sung = singer.sing(ctx, notes, () => demo === mine, undefined, after)
      quietAt = sung.endAt + outputLatency(ctx) + RESPONSE_GATE_SECONDS
    },
    stop,
    whenQuiet: (then) => {
      const mine = ++waiting
      const ms = quietIn()
      if (ms === 0) {
        then()
        return
      }
      deps.later(ms, () => {
        if (waiting === mine) then()
      })
    },
    quietIn,
    cancel: () => {
      waiting += 1
    },
  }
}
