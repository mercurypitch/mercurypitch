// ============================================================
// Party guest microphone — this phone as the microphone of its singer
// ============================================================
//
// For our own songs only: they have notes to sing to, and nothing may be laid
// over a YouTube video. It listens from the tap on the stage card until the
// song is over, and never by itself.

import type { IceServer, PublicItem } from '../src/protocol'
import { loadScript } from './common'
import { isMine, phone } from './guest-state'
import type { MicProblem, PhoneMic, PhoneMicModule } from './phone-mic-api'
import type { VoicePrint } from './voice-print'

const PROBLEM_TEXT: Record<MicProblem, string> = {
  not_allowed: 'The microphone is off for this site. Allow it in the browser.',
  busy: 'Another app has the microphone.',
  none: 'No microphone found on this phone.',
  elsewhere: 'MercuryPitch has the microphone in another tab.',
  away: 'The microphone turned off while you were in another app.',
  failed: 'The microphone didn’t start. Try again.',
  no_tv: 'The TV can’t reach this phone. Is it on the TV’s Wi-Fi?',
}

const ICON_MIC =
  '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="9" y="2" width="6" height="12" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v4" /></svg>'

interface WebKitWindow {
  webkitAudioContext?: typeof AudioContext
}
interface WakeLock {
  release(): Promise<void>
}
interface WakeLockNavigator {
  wakeLock?: { request(type: 'screen'): Promise<WakeLock> }
}

let loading: Promise<PhoneMicModule> | null = null
let listening: { itemId: string; mic: PhoneMic; connected: boolean } | null =
  null
/** What went wrong, for the song it went wrong with. */
let problem: { itemId: string; why: MicProblem } | null = null
/** The voice in each song sung into this phone, while the page is open. */
const voices: Record<string, VoicePrint | undefined> = {}
/** Whether this phone's last voice reached the TV only over the relay. */
let needsRelay: boolean | null = null
let awake: WakeLock | null = null
let tvWasOnline = true
let onChange: () => void = () => undefined

const SoundContext =
  typeof AudioContext === 'function'
    ? AudioContext
    : (window as WebKitWindow).webkitAudioContext

/** Browsers hide the microphone from a page that didn't come over HTTPS. */
export function hasMicrophone(): boolean {
  const devices = navigator.mediaDevices as MediaDevices | undefined
  return (
    devices !== undefined &&
    typeof devices.getUserMedia === 'function' &&
    typeof RTCPeerConnection === 'function' &&
    SoundContext !== undefined
  )
}

function canListen(item: PublicItem | null): item is PublicItem {
  return (
    item !== null &&
    isMine(item) &&
    item.media.kind !== 'youtube' &&
    hasMicrophone()
  )
}

function loadMic(): Promise<PhoneMicModule> {
  if (loading === null)
    loading = loadScript('/party/build/phone-mic.js', true)
      .then(() => {
        const module = window.PartyPhoneMic
        if (module === undefined) throw new Error('no microphone script')
        return module
      })
      .catch((error: unknown) => {
        loading = null
        throw error
      })
  return loading
}

// ── On the stage card ────────────────────────────────────────

export function micHtml(item: PublicItem): string {
  if (!canListen(item)) return ''
  if (listening !== null) {
    const label = listening.connected ? 'Mic on' : 'Connecting to the TV'
    return `<button type="button" class="mic is-on" data-act="mic" aria-pressed="true">${ICON_MIC}<span>${label}</span><span class="mic-meter" aria-hidden="true"><i id="mic-level"></i></span></button>`
  }
  const wrong =
    problem !== null && problem.itemId === item.id
      ? `<div class="mic-problem" role="alert">${PROBLEM_TEXT[problem.why]}</div>`
      : ''
  return `<button type="button" class="mic primary" data-act="mic" aria-pressed="false">${ICON_MIC}<span>Sing into this phone</span></button>${wrong}`
}

function showLevel(level: number): void {
  const bar = document.getElementById('mic-level')
  if (bar !== null) bar.style.transform = `scaleX(${level.toFixed(2)})`
}

// ── On and off ───────────────────────────────────────────────

function keepAwake(): void {
  const lock = (navigator as WakeLockNavigator).wakeLock
  if (lock === undefined) return
  lock
    .request('screen')
    .then((held) => {
      if (listening === null) void held.release()
      else awake = held
    })
    .catch(() => undefined)
}

/** What this phone heard of a song of its own, or null. */
export function voiceIn(itemId: string): VoicePrint | null {
  return voices[itemId] ?? null
}

function turnOff(): void {
  if (listening !== null) {
    const { itemId, mic } = listening
    const voice = mic.print()
    // Off and on again in one song: the longer part of it stays.
    const before = voices[itemId]
    if (before === undefined || voice.points.length > before.points.length)
      voices[itemId] = voice
    mic.stop()
  }
  listening = null
  if (awake !== null) void awake.release().catch(() => undefined)
  awake = null
}

function turnOn(item: PublicItem): void {
  if (SoundContext === undefined) return
  const itemId = item.id
  const tappedAt = Date.now()
  problem = null
  // Made in the tap itself: iPhones start no sound later.
  const sound = new SoundContext()
  void sound.resume()
  loadMic()
    .then((module) => {
      const current = phone.party === null ? null : phone.party.current
      if (
        listening !== null ||
        current === null ||
        current.id !== itemId ||
        !isMine(current)
      ) {
        void sound.close()
        return
      }
      const mic = module.listen(
        sound,
        {
          onSignal: (sdp, n) => {
            // For the TV's log: how long the first offer took from the tap.
            const wait = n === 1 ? Date.now() - tappedAt : undefined
            phone.send({ t: 'voice', itemId, n, sdp, wait })
          },
          onNoWay: () => phone.send({ t: 'voiceRelay', itemId }),
          onLink: (connected) => {
            if (listening === null || listening.connected === connected) return
            listening.connected = connected
            onChange()
          },
          onWay: (isRelayed) => {
            needsRelay = isRelayed
          },
          onLevel: showLevel,
          onStopped: (why) => {
            problem = { itemId, why }
            turnOff()
            onChange()
          },
        },
        // Before its first voice, its songs tell.
        needsRelay ?? phone.isApart,
      )
      listening = { itemId, mic, connected: false }
      keepAwake()
      onChange()
    })
    .catch(() => {
      void sound.close()
      problem = { itemId, why: 'failed' }
      onChange()
    })
}

export function onMicTap(): void {
  const current = phone.party === null ? null : phone.party.current
  if (listening !== null) turnOff()
  else if (canListen(current)) turnOn(current)
  onChange()
}

export function onVoiceAnswer(itemId: string, sdp: string, n?: number): void {
  if (listening !== null && listening.itemId === itemId)
    listening.mic.onAnswer(sdp, n)
}

export function onVoiceRelay(itemId: string, relay: IceServer[] | null): void {
  if (listening !== null && listening.itemId === itemId)
    listening.mic.onRelay(relay)
}

/** Closes the microphone once its song has left the stage, and fetches the
 * script while the singer is called up, so the tap finds it there. */
export function followMic(): void {
  const current = phone.party === null ? null : phone.party.current
  if (
    listening !== null &&
    (current === null || current.id !== listening.itemId || !isMine(current))
  )
    turnOff()
  if (canListen(current)) loadMic().catch(() => undefined)
  // A TV that reloaded knows nothing of this phone any more.
  const tvOnline = phone.party !== null && phone.party.tvOnline
  if (tvOnline && !tvWasOnline && listening !== null) listening.mic.reconnect()
  tvWasOnline = tvOnline
}

export function bindMic(changed: () => void): void {
  onChange = changed
  window.addEventListener('pagehide', turnOff)
  document.addEventListener('visibilitychange', () => {
    // The browser drops the lock when the page goes to the background.
    if (document.visibilityState === 'visible' && listening !== null)
      keepAwake()
  })
}
