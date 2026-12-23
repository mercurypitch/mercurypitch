// ============================================================
// Party phone microphone — a singer's phone hears their pitch for the TV
// ============================================================
//
// The app's own microphone (mic-manager.ts) and pitch detector. The sound
// stays in this page: what goes to the TV is the time and the pitch, thirty
// times a second, over a direct connection (song-link.ts). The page keeps the
// same numbers, to draw the voice round its own score.

import type { MicErrorKind, MicReleaseReason } from '@/lib/mic-manager'
import { micManager } from '@/lib/mic-manager'
import type { F0Stream } from '@/lib/pitch-f0-stream'
import { createF0Stream } from '@/lib/pitch-f0-stream'
import { midiOfFrequency } from '@/lib/tv-stage/feed'
import type { MicEvents, MicProblem, PhoneMic, PhoneMicModule, } from '../client/phone-mic-api'
import { offerOf, openLink } from '../client/song-link'
import type { PrintReading } from '../client/voice-print'
import { printPoints } from '../client/voice-print'
import { legendFaces } from './legend-faces'
import { ownFace } from './own-voiceprint'

const SEND_MS = 33
/** One reading in this many tells how loud it is. */
const LEVEL_EVERY = 3
/** From the offer to an open channel. */
const CONNECT_MS = 12_000
const RETRY_MS = 1_500
/** Goes at a TV that doesn't answer, before giving up on it. */
const TRIES = 3
/** More than this still waiting to go: the connection is stuck. */
const MAX_WAITING_BYTES = 2_000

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

function listen(sound: AudioContext, events: MicEvents): PhoneMic {
  runs += 1
  const holder = `karaoke-party-${runs}`
  let over = false
  let voice: F0Stream | null = null
  let link: RTCPeerConnection | null = null
  let channel: RTCDataChannel | null = null
  let failures = 0
  let connectTimer = 0
  let sendTimer = 0
  let stopWatching = (): void => undefined
  const heard: PrintReading[] = []
  const own = ownFace()

  const stop = (): void => {
    if (over) return
    over = true
    window.clearTimeout(connectTimer)
    window.clearInterval(sendTimer)
    stopWatching()
    link?.close()
    voice?.dispose()
    micManager.release(holder)
    void sound.close().catch(() => undefined)
  }
  const giveUp = (why: MicProblem): void => {
    if (over) return
    stop()
    events.onStopped(why)
  }

  const drop = (): void => {
    window.clearTimeout(connectTimer)
    const old = link
    link = null
    channel = null
    old?.close()
    events.onLink(false)
  }
  const connect = (): void => {
    if (over) return
    const mine = openLink()
    link = mine
    // Its name tells the TV the singer's own portrait (client/tv-voice.ts). A
    // pitch that got lost is old by the time it would come again.
    channel = mine.createDataChannel(own ?? 'voice', { maxRetransmits: 0 })
    const lost = (): void => {
      if (over || link !== mine) return
      drop()
      failures += 1
      if (failures >= TRIES) giveUp('no_tv')
      else connectTimer = window.setTimeout(connect, RETRY_MS)
    }
    connectTimer = window.setTimeout(lost, CONNECT_MS)
    channel.onopen = () => {
      window.clearTimeout(connectTimer)
      failures = 0
      events.onLink(true)
    }
    channel.onclose = lost
    mine.onconnectionstatechange = () => {
      if (mine.connectionState === 'failed') lost()
    }
    offerOf(mine)
      .then((sdp) => {
        if (!over && link === mine) events.onSignal(sdp)
      })
      .catch(lost)
  }

  const open = async (): Promise<void> => {
    const stream = await micManager.acquire(holder)
    if (over) {
      micManager.release(holder)
      return
    }
    await sound.resume()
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
      ticks += 1
      if (ticks % LEVEL_EVERY === 0)
        events.onLevel(Math.min(1, 2 * Math.sqrt(voice.latestLevel())))
      if (channel?.readyState !== 'open') return
      if (channel.bufferedAmount > MAX_WAITING_BYTES) return
      channel.send(JSON.stringify([Math.round(performance.now()), midi]))
    }, SEND_MS)
    // With the microphone allowed, the browser also gives out this phone's own
    // address, so the TV is easier to reach than for a song.
    connect()
  }
  open().catch((error: unknown) => {
    const kind = (error as { kind?: MicErrorKind } | null)?.kind
    giveUp(PROBLEMS[kind ?? 'unknown'])
  })

  return {
    onAnswer(sdp) {
      link?.setRemoteDescription({ type: 'answer', sdp }).catch(() => undefined)
    },
    reconnect() {
      // Still waiting for the microphone: it connects once that is open.
      if (over || voice === null) return
      failures = 0
      drop()
      connect()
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
