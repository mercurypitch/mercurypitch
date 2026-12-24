// ============================================================
// The Ear Quiz's sound: a question at a time, on one audio clock
// ============================================================
//
// The page has no audio engine. Notes are the guide tone the microphone
// tasks use (reference-tone.ts), each started as its light comes on. Clicks
// are measured in milliseconds, so they are all handed to the audio clock
// before the first one sounds, and only their lights run on timers.
//
// So the clock has to run. A call, Siri or another app can stop it while the
// page stays in sight: the lights would go on without a sound, and the clicks
// left on it would sound over a later question. A question whose clock stops
// is taken off it, and played from its start once the clock runs again.
//
// After another app has had the sound, iOS can leave a clock that says it is
// running and stands still (docs/plans/mobile-native/ios-audio-handoff.md), and
// a new way out for the sound, AirPlay say, can hold it up for a while. So a
// question looks at its clock all the way through. One that stands is stopped
// and started, by itself once and then on a press of play, and the question
// with it: what sounds after a halt comes late, and late is what the clicks
// ask about. One that is only slow is waited for: a question is over when its
// clock has come to its end.

import { scheduleClick } from '@/features/ear-lab/click-synth'
import { unlockForPlayback } from '@/lib/audio-unlock'
import type { Cue, SoundScore } from '@/lib/ear/quiz-questions'
import type { ReferenceTone } from '@/lib/reference-tone'
import { closeGuideToneBus, createGuideToneBus, startReferenceTone, } from '@/lib/reference-tone'

export interface QuizPlayer {
  /** Makes the clock or wakes it. Call it inside a press of play: iOS lets
   *  no other moment turn the sound on, or take it back from a call. */
  wake: () => void
  /** The clock, once there is one. */
  context: () => AudioContext | null
  /** Plays a question. `onHeld` says that it waits for the clock, and that it
   *  no longer does. The function it returns stops it, sounds and lights. */
  play: (
    score: SoundScore,
    onCue: (cue: Cue) => void,
    onOver: () => void,
    onHeld: (held: boolean) => void,
  ) => () => void
  close: () => void
}

/** The woodblock, under the notes' own level. */
const CLICK = { voice: 'wood', gainLevel: 0.7 } as const
/** A clock the tap has just woken is no news before this. */
const WAKING_MS = 600
/** How often a question looks at its clock. */
const LOOK_EVERY_MS = 100
/** The least stretch the clock is judged over, and the first one of a question
 *  and those after a restart: one just woken can take a while to move
 *  (features/stem-mixer/playback-return-watch.ts). */
const STRETCH_MS = 200
const LONG_STRETCH_MS = 700
/** A clock that went less than this much of a stretch stands. */
const GOES = 0.25
/** This near its end a question is over. The last click sounds before that. */
const SPARE_MS = 100
const NOTHING_LIT: Cue = { at: 0, lit: 0, pass: 1 }

interface Sound {
  context: AudioContext
  bus: GainNode
}

/** Starts a question's sounds and lights. The function it returns takes them
 *  all off, those still to come included. */
function sound(
  { context, bus }: Sound,
  score: SoundScore,
  onCue: (cue: Cue) => void,
  onOver: () => void,
): () => void {
  const from = context.currentTime
  const clicks = score.clicks.map((at) =>
    scheduleClick(context, from + at, CLICK),
  )
  const notes: ReferenceTone[] = []
  const timers = score.cues.map((cue) =>
    setTimeout(() => {
      if (cue.note !== undefined) {
        const { midi, ms } = cue.note
        notes.push(startReferenceTone(context, midi, ms / 1000, bus))
      }
      onCue(cue)
    }, cue.at),
  )
  timers.push(setTimeout(onOver, score.over))
  return () => {
    timers.forEach((timer) => clearTimeout(timer))
    clicks.forEach((click) => click.cancel())
    notes.forEach((note) => note.stop())
  }
}

export function createQuizPlayer(): QuizPlayer {
  let context: AudioContext | null = null
  let bus: GainNode | null = null
  /** Stops and starts a clock that a question waits on because it stands. */
  let restart: (() => void) | null = null
  /** One was started over already, and is given longer from then on. */
  let patient = false

  const clock = (): Sound => {
    if (context === null || context.state === 'closed') {
      context = new AudioContext()
      bus = null
    }
    bus ??= createGuideToneBus(context)
    return { context, bus }
  }

  return {
    wake: () => {
      unlockForPlayback(() => clock().context)
      restart?.()
    },
    context: () => context,
    play: (score, onCue, onOver, onHeld) => {
      const on = clock()
      let silence: (() => void) | null = null
      let waking: ReturnType<typeof setTimeout> | undefined
      let looking: ReturnType<typeof setTimeout> | undefined
      let restarted = false
      const done = (): void => {
        clearTimeout(waking)
        clearTimeout(looking)
        restart = null
        on.context.removeEventListener('statechange', follow)
      }
      /** Takes the question off the clock, and says that it waits. */
      const hold = (): void => {
        clearTimeout(looking)
        silence?.()
        silence = null
        onCue(NOTHING_LIT)
        onHeld(true)
      }
      /** `follow` hears the clock stop and start, and plays the question. One
       *  that a call took meanwhile is the call's until a press of play
       *  (docs/agent/MISTAKES.md). */
      const cycle = (): void => {
        void on.context
          .suspend()
          .then(async () => {
            if (on.context.state === 'suspended') await on.context.resume()
          })
          .catch(() => undefined)
      }
      const startOver = (): void => {
        hold()
        restart = cycle
        if (!restarted) cycle()
        restarted = true
        patient = true
      }
      /** A clock can tell the time in steps as long as the sound's buffer (0.2 s
       *  and more on a phone with a Bluetooth speaker), and seems to stand over
       *  less than two of them. Browsers do not always say how long that is, so
       *  a false alarm is one replay in a quiz, and not one a question. */
      const stretchFromNowOn = (): number =>
        patient
          ? LONG_STRETCH_MS
          : Math.max(STRETCH_MS, (on.context.baseLatency ?? 0) * 2000)
      const start = (): void => {
        clearTimeout(waking)
        restart = null
        onHeld(false)
        const from = on.context.currentTime
        /** The clock when it was last judged, and when that was. */
        let seen = from
        let seenAt = performance.now()
        let stretch = LONG_STRETCH_MS
        /** The clock says that it runs, and has not gone. */
        const stands = (): boolean => {
          const passed = performance.now() - seenAt
          if (passed < stretch) return false
          const went = (on.context.currentTime - seen) * 1000
          seen += went / 1000
          seenAt += passed
          stretch = stretchFromNowOn()
          return went < passed * GOES
        }
        /** The question's time is up, by the page. */
        let due = false
        const endsIf = (): boolean => {
          const played = (on.context.currentTime - from) * 1000
          if (!due || played < score.over - SPARE_MS) return false
          done()
          onOver()
          return true
        }
        const look = (): void => {
          if (endsIf()) return
          if (stands()) startOver()
          else looking = setTimeout(look, LOOK_EVERY_MS)
        }
        silence = sound(on, score, onCue, () => {
          due = true
          endsIf()
        })
        looking = setTimeout(look, LOOK_EVERY_MS)
      }
      const follow = (): void => {
        if (on.context.state === 'running') {
          if (silence === null) start()
        } else if (silence !== null) hold()
      }
      on.context.addEventListener('statechange', follow)
      if (on.context.state === 'running') start()
      else waking = setTimeout(() => onHeld(true), WAKING_MS)
      return () => {
        done()
        silence?.()
      }
    },
    close: () => {
      if (context !== null) closeGuideToneBus(context, bus)
      context = null
      bus = null
    },
  }
}
