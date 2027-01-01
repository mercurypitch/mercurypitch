// ============================================================
// Party phone microphone — a singer's phone hears their pitch for the TV
// ============================================================
//
// The app's own microphone (mic-manager.ts) and pitch detector. The sound
// stays in this page: what goes to the TV is the time and the pitch, thirty
// times a second (client/voice-link.ts). The page keeps the same numbers, to
// draw the voice round its own score.

import { levelFromRms } from '@/components/room-kit/voice-level'
import type { MicErrorKind, MicReleaseReason } from '@/lib/mic-manager'
import { micManager } from '@/lib/mic-manager'
import type { F0Stream } from '@/lib/pitch-f0-stream'
import { createF0Stream } from '@/lib/pitch-f0-stream'
import { midiOfFrequency } from '@/lib/tv-stage/feed'
import type { MicEvents, MicProblem, PhoneMic, PhoneMicModule, } from '../client/phone-mic-api'
import type { VoiceLink } from '../client/voice-link'
import { createVoiceLink } from '../client/voice-link'
import type { PrintReading } from '../client/voice-print'
import { printPoints } from '../client/voice-print'
import { legendFaces } from './legend-faces'
import { ownFace } from './own-voiceprint'

const SEND_MS = 33
/** One reading in this many tells how loud it is. */
const LEVEL_EVERY = 3

const PROBLEMS: Record<MicErrorKind, MicProblem> = {
  'permission-denied': 'not_allowed',
  'device-busy': 'busy',
  'no-device': 'none',
  'held-elsewhere': 'elsewhere',
  unknown: 'failed',
}

/** Why it closed by itself. */
const LOSSES: Record<MicReleaseReason | 'taken', MicProblem> = {
  background: 'away',
  'other-tab': 'elsewhere',
  taken: 'busy',
}

/** Counts the times it was turned on, so that one that is closing doesn't take
 * the microphone from the next. */
let runs = 0

/** The pitch now as a MIDI number, 0 for none, or null while nothing new was
 * heard: a page in the background hears nothing. */
function createReader(voice: F0Stream): () => number | null {
  let readAt = -1
  return () => {
    const heard = voice.latestSmoothed()
    if (heard === null || heard.t === readAt) return null
    readAt = heard.t
    if (heard.f0 <= 0 || heard.conf < 0.5) return 0
    return Math.round(midiOfFrequency(heard.f0) * 100) / 100
  }
}

function listen(
  sound: AudioContext,
  events: MicEvents,
  needsRelay: boolean,
): PhoneMic {
  runs += 1
  const holder = `karaoke-party-${runs}`
  let over = false
  let voice: F0Stream | null = null
  let sendTimer = 0
  let stopWatching = (): void => undefined
  const heard: PrintReading[] = []
  const own = ownFace()

  const tearDown = (byHand: boolean): void => {
    if (over) return
    over = true
    window.clearInterval(sendTimer)
    stopWatching()
    link.close(byHand ? 'bye' : undefined)
    voice?.dispose()
    micManager.release(holder)
    void sound.close().catch(() => undefined)
  }
  const stop = (): void => tearDown(true)
  const giveUp = (why: MicProblem): void => {
    if (over) return
    tearDown(false)
    events.onStopped(why)
  }

  // The channel's name tells the TV the singer's own portrait
  // (client/tv-voice.ts).
  const link: VoiceLink = createVoiceLink(own ?? 'voice', needsRelay, {
    ...events,
    onGivenUp: () => giveUp('no_tv'),
  })

  const open = async (): Promise<void> => {
    const stream = await micManager.acquire(holder)
    if (over) {
      micManager.release(holder)
      return
    }
    await sound.resume()
    // Turned off just as the sound came on.
    if (over) return
    voice = createF0Stream(sound, stream)
    voice.startTask()
    stopWatching = micManager.subscribe((state) => {
      if (!state.active) giveUp(LOSSES[state.released ?? 'taken'])
    })
    const read = createReader(voice)
    let ticks = 0
    sendTimer = window.setInterval(() => {
      const midi = read()
      if (midi === null || voice === null) return
      heard.push({ time: performance.now() / 1000, midi, hit: null })
      const rms = voice.latestLevel()
      ticks += 1
      if (ticks % LEVEL_EVERY === 0)
        events.onLevel(Math.min(1, 2 * Math.sqrt(rms)))
      const level = Math.round(levelFromRms(rms) * 1000) / 1000
      link.say(JSON.stringify([Math.round(performance.now()), midi, level]))
    }, SEND_MS)
    // With the microphone allowed, the browser also gives out this phone's own
    // address, so the TV is easier to reach than for a song.
    link.begin()
  }
  open().catch((error: unknown) => {
    const kind = (error as { kind?: MicErrorKind } | null)?.kind
    giveUp(PROBLEMS[kind ?? 'unknown'])
  })

  return {
    onAnswer: link.onAnswer,
    onRelay: link.onRelay,
    reconnect() {
      // Still waiting for the microphone: it connects once that is open.
      if (!over && voice !== null) link.begin()
    },
    print: () => ({
      points: printPoints(heard),
      faces: legendFaces(
        heard.map(({ midi }) => midi).filter((midi) => midi > 0),
        own,
      ),
    }),
    stop,
  }
}

const module: PhoneMicModule = { listen }
window.PartyPhoneMic = module

// For the phone app, which has this in its own bundle.
export { module as phoneMic }
