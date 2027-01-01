// ============================================================
// The party on a TV: this phone as the microphone of its singer
// ============================================================
//
// The listening is the party's own (workers/party-worker/stage/phone-mic.ts):
// the app's microphone and pitch detector, and a few numbers thirty times a
// second to the TV. The sound stays in the phone. It is on from the tap on
// the mic until the song is over or the screen is left, never by itself.

import { createSignal } from 'solid-js'
import type { MicProblem, PhoneMic, } from '../../../../../workers/party-worker/client/phone-mic-api'
import type { PublicItem, ServerMessage, } from '../../../../../workers/party-worker/src/protocol'
import { needsRelay } from './party-songs'
import { isMine, party, say } from './party-state'

/** 'opening': tapped, not open yet. 'joining': open, the TV doesn't hear it. */
export type MicPhase = 'off' | 'opening' | 'joining' | 'on'

const [micPhase, setMicPhase] = createSignal<MicPhase>('off')
/** What went wrong, for the song it went wrong with. */
const [micTrouble, setMicTrouble] = createSignal<{
  itemId: string
  why: MicProblem
} | null>(null)

export { micPhase, micTrouble }

let listening: { itemId: string; mic: PhoneMic } | null = null
/** Whether this phone's last voice reached the TV only over the relay. */
let voiceRelayed: boolean | null = null
let level = 0
/** Counts the taps, so a start that was called off ends there. */
let taps = 0
let tvWasOnline = true

/** How loud the singer is, 0 to 1, read by the mic's drawing each frame. */
export const micLevel = (): number => level

/** This phone sings the song on stage, and the song has notes to sing to. */
export function canSing(item: PublicItem | null): item is PublicItem {
  return item !== null && isMine(item) && item.media.kind !== 'youtube'
}

export function micOff(): void {
  taps += 1
  listening?.mic.stop()
  listening = null
  level = 0
  setMicPhase('off')
}

/** Call it from the tap itself: an iPhone starts no sound later. */
export function toggleMic(): void {
  if (micPhase() !== 'off') {
    micOff()
    return
  }
  const current = party()?.current ?? null
  if (!canSing(current)) return
  const itemId = current.id
  const from = Date.now()
  taps += 1
  const tap = taps
  setMicTrouble(null)
  setMicPhase('opening')
  const sound = new AudioContext()
  void sound.resume()
  const failed = (why: MicProblem): void => {
    if (tap !== taps) return
    micOff()
    setMicTrouble({ itemId, why })
  }
  import('../../../../../workers/party-worker/stage/phone-mic')
    .then(({ phoneMic }) => {
      const now = party()?.current ?? null
      if (tap !== taps || now?.id !== itemId || !canSing(now)) {
        void sound.close()
        if (tap === taps) micOff()
        return
      }
      setMicPhase('joining')
      listening = {
        itemId,
        mic: phoneMic.listen(
          sound,
          {
            onSignal: (sdp, n) => {
              const wait = n === 1 ? Date.now() - from : undefined
              say({ t: 'voice', itemId, n, sdp, wait })
            },
            onNoWay: () => say({ t: 'voiceRelay', itemId }),
            onLink: (connected) => {
              if (tap === taps) setMicPhase(connected ? 'on' : 'joining')
            },
            onWay: (isRelayed) => {
              voiceRelayed = isRelayed
              console.info(
                `[party] microphone: ${isRelayed ? 'over the relay' : 'straight to the TV'}`,
              )
            },
            onLevel: (now) => {
              level = now
            },
            onStopped: failed,
          },
          voiceRelayed ?? needsRelay(),
        ),
      }
    })
    .catch(() => {
      void sound.close()
      failed('failed')
    })
}

export function onVoice(message: Extract<ServerMessage, { t: 'voice' }>): void {
  if (listening?.itemId === message.itemId) {
    listening.mic.onAnswer(message.sdp, message.n)
  }
}

export function onVoiceRelay(
  message: Extract<ServerMessage, { t: 'voiceRelay' }>,
): void {
  if (listening?.itemId === message.itemId) {
    listening.mic.onRelay(message.servers)
  }
}

/** Closes the microphone once its song has left the stage. */
export function followMic(): void {
  const now = party()
  const current = now?.current ?? null
  if (
    listening !== null &&
    (current?.id !== listening.itemId || !canSing(current))
  ) {
    micOff()
  }
  // A TV that reloaded knows nothing of this phone any more.
  const tvOnline = now?.tvOnline === true
  if (tvOnline && !tvWasOnline) listening?.mic.reconnect()
  tvWasOnline = tvOnline
}

export function forgetMic(): void {
  micOff()
  setMicTrouble(null)
  voiceRelayed = null
}
