// ============================================================
// Party TV voice — the singer's pitch, as their own phone hears it
// ============================================================
//
// The phone of whoever is on stage can be the microphone. It works the pitch
// out by itself and sends nothing else, some thirty numbers a second, to this
// page alone (voice-link.ts). The stage draws and scores them.

import type { ClientMessage, IceServer, PublicItem, ServerMessage, } from '../src/protocol'
import { createPhoneClock } from './phone-clock'
import { answerTo, isRelayed, openLink } from './song-link'

/** State of the singer's phone microphone as seen by the TV. */
export type VoiceState = 'off' | 'connecting' | 'listening' | 'lost'

/** From the singer's phone: its offer, or the relay it asked for. */
type PhoneWord = Extract<ServerMessage, { t: 'voice' | 'voiceRelay' }>

/** Silence this long on an open channel marks the mic lost until the next pitch. */
const STALE_MS = 3500
/** An unanswered or stuck handshake times out after this long. */
const CONNECT_MS = 15_000
/** Fallback voice level when talking to an older phone sending 2-item frames. */
const LEGACY_VOICE_LEVEL = 0.65

interface VoiceEvents {
  send(message: ClientMessage): void
  /** A pitch as a MIDI number, 0 for silence, when the phone heard it on this
   * page's clock, and the mic loudness 0..1 (levelFromRms). */
  onPitch(at: number, midi: number, level: number): void
  /** The phone is the microphone now, or no longer. */
  onLink(isOn: boolean): void
  /** Detailed microphone link state for the TV sign. */
  onState?(state: VoiceState): void
  onNote(line: string): void
}

export interface TvVoice {
  onMessage(message: PhoneWord): void
  /** Hangs up once another song is on stage. */
  follow(current: PublicItem | null): void
  /** The singer's own portrait, as their phone named it, or null. The stage
   * takes only names it knows (stage/legend-faces.ts). */
  face(): string | null
}

function readPitch(
  raw: unknown,
): { sent: number; midi: number; level: number; hasLevel: boolean } | null {
  try {
    const parsed = JSON.parse(String(raw)) as unknown[]
    if (!Array.isArray(parsed)) return null
    const [sent, midi, rawLevel] = parsed
    if (typeof sent !== 'number' || typeof midi !== 'number') return null
    if (midi < 0 || midi > 127) return null
    const hasLevel =
      typeof rawLevel === 'number' &&
      isFinite(rawLevel) &&
      rawLevel >= 0 &&
      rawLevel <= 1
    const level = hasLevel ? rawLevel : midi > 0 ? LEGACY_VOICE_LEVEL : 0
    return { sent, midi, level, hasLevel }
  } catch {
    return null
  }
}

export function createTvVoice(events: VoiceEvents): TvVoice {
  let link: RTCPeerConnection | null = null
  let onStage: string | null = null
  let onStageKey: string | null = null
  let face: string | null = null
  /** Set once the phone found no direct way in this song. */
  let relay: IceServer[] | null = null
  let state: VoiceState = 'off'
  let wasOpen = false
  let isActive = false
  let sawFrame = false
  let hasLevel = false
  let staleTimer = 0
  let connectTimer = 0

  function emitState(next: VoiceState): void {
    if (state === next) return
    state = next
    events.onState?.(next)
  }

  function clearTimers(): void {
    window.clearTimeout(staleTimer)
    window.clearTimeout(connectTimer)
    staleTimer = 0
    connectTimer = 0
  }

  function closeLink(): void {
    clearTimers()
    const old = link
    if (old === null) return
    link = null
    old.onconnectionstatechange = null
    old.close()
  }

  function hangUp(next: VoiceState): void {
    const hadActive = isActive
    wasOpen = false
    isActive = false
    sawFrame = false
    hasLevel = false
    closeLink()
    if (hadActive) events.onLink(false)
    emitState(next)
  }

  function armStale(mine: RTCPeerConnection): void {
    window.clearTimeout(staleTimer)
    staleTimer = window.setTimeout(() => {
      if (link !== mine || !wasOpen) return
      staleTimer = 0
      if (isActive) {
        isActive = false
        events.onLink(false)
      }
      emitState('lost')
    }, STALE_MS)
  }

  // Without this the phone of a reloaded TV finds out only after seconds.
  window.addEventListener('pagehide', () => hangUp('off'))

  return {
    onMessage(message) {
      const { itemId } = message
      if (itemId !== onStage || typeof RTCPeerConnection !== 'function') return
      if (message.t === 'voiceRelay') {
        relay = message.servers
        return
      }
      // A phone that lost the TV, asked for relay, or re-opened offers again.
      const hadOpen = wasOpen
      const hadActive = isActive
      wasOpen = false
      isActive = false
      sawFrame = false
      hasLevel = false
      closeLink()
      if (hadActive) events.onLink(false)
      emitState('connecting')
      const { n, sdp, wait } = message
      const offeredAt = Date.now()
      let answeredAt = offeredAt
      const mine = openLink(relay)
      link = mine
      connectTimer = window.setTimeout(() => {
        if (link === mine && !wasOpen) hangUp(hadOpen ? 'lost' : 'off')
      }, CONNECT_MS)
      const here = createPhoneClock()
      mine.onconnectionstatechange = () => {
        if (link !== mine) return
        if (mine.connectionState === 'failed')
          hangUp(wasOpen || hadOpen ? 'lost' : 'off')
      }
      mine.ondatachannel = (event) => {
        const took =
          `offer ${wait ?? '?'} ms, answer ${answeredAt - offeredAt} ms, ` +
          `open ${Date.now() - answeredAt} ms`
        void isRelayed(mine).then((isOver) => {
          const way = isOver ? ', over the relay' : ''
          events.onNote(`the singer’s phone is the microphone${way} (${took})`)
        })
        if (link === mine) {
          window.clearTimeout(connectTimer)
          connectTimer = 0
          wasOpen = true
          isActive = true
          sawFrame = false
          hasLevel = false
          face = event.channel.label
          events.onLink(true)
          emitState('listening')
          armStale(mine)
        }
        event.channel.onclose = () => {
          if (link !== mine) return
          // Older phones send 2-field frames and no 'bye': treat close as off.
          hangUp(sawFrame && !hasLevel ? 'off' : 'lost')
        }
        event.channel.onmessage = (msg) => {
          if (link !== mine) return
          if (String(msg.data) === 'bye') {
            hangUp('off')
            return
          }
          const heard = readPitch(msg.data)
          if (heard === null) return
          sawFrame = true
          if (heard.hasLevel) hasLevel = true
          if (!isActive) {
            isActive = true
            events.onLink(true)
            emitState('listening')
          }
          armStale(mine)
          events.onPitch(here(heard.sent, Date.now()), heard.midi, heard.level)
        }
      }
      answerTo(mine, sdp)
        .then((answer) => {
          if (link !== mine) return
          answeredAt = Date.now()
          events.send({ t: 'voice', itemId, n, sdp: answer })
        })
        .catch((error: unknown) => {
          events.onNote(`no microphone: ${String(error)}`)
          if (link === mine) hangUp(hadOpen ? 'lost' : 'off')
        })
    },
    follow(current) {
      const now = current === null ? null : current.id
      const key = current === null ? null : `${current.id}:${current.guestId}`
      if (key === onStageKey) return
      onStage = now
      onStageKey = key
      face = null
      relay = null
      hangUp('off')
    },
    face: () => face,
  }
}
