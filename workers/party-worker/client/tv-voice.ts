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

/** From the singer's phone: its offer, or the relay it asked for. */
type PhoneWord = Extract<ServerMessage, { t: 'voice' | 'voiceRelay' }>

interface VoiceEvents {
  send(message: ClientMessage): void
  /** A pitch as a MIDI number, 0 for silence, and when the phone heard it, on
   * this page's clock. */
  onPitch(at: number, midi: number): void
  /** The phone is the microphone now, or no longer. */
  onLink(isOn: boolean): void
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

function readPitch(raw: unknown): [sent: number, midi: number] | null {
  try {
    const [sent, midi] = JSON.parse(String(raw)) as unknown[]
    if (typeof sent !== 'number' || typeof midi !== 'number') return null
    return midi >= 0 && midi <= 127 ? [sent, midi] : null
  } catch {
    return null
  }
}

export function createTvVoice(events: VoiceEvents): TvVoice {
  let link: RTCPeerConnection | null = null
  let onStage: string | null = null
  let face: string | null = null
  /** Set once the phone found no direct way in this song. */
  let relay: IceServer[] | null = null

  function hangUp(): void {
    if (link === null) return
    link.close()
    link = null
    events.onLink(false)
  }

  // Without this the phone of a reloaded TV finds out only after seconds.
  window.addEventListener('pagehide', hangUp)

  return {
    onMessage(message) {
      const { itemId } = message
      if (itemId !== onStage || typeof RTCPeerConnection !== 'function') return
      if (message.t === 'voiceRelay') {
        relay = message.servers
        return
      }
      // A phone that lost the TV, or a page opened anew, offers again.
      hangUp()
      const { n, sdp, wait } = message
      const offeredAt = Date.now()
      let answeredAt = offeredAt
      const mine = openLink(relay)
      link = mine
      const here = createPhoneClock()
      mine.ondatachannel = (event) => {
        const took =
          `offer ${wait ?? '?'} ms, answer ${answeredAt - offeredAt} ms, ` +
          `open ${Date.now() - answeredAt} ms`
        void isRelayed(mine).then((isOver) => {
          const way = isOver ? ', over the relay' : ''
          events.onNote(`the singer’s phone is the microphone${way} (${took})`)
        })
        if (link === mine) {
          face = event.channel.label
          events.onLink(true)
        }
        event.channel.onclose = () => {
          if (link === mine) hangUp()
        }
        event.channel.onmessage = (message) => {
          const heard = readPitch(message.data)
          if (heard === null || link !== mine) return
          events.onPitch(here(heard[0], Date.now()), heard[1])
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
          if (link === mine) hangUp()
        })
    },
    follow(current) {
      const now = current === null ? null : current.id
      if (now === onStage) return
      onStage = now
      face = null
      relay = null
      hangUp()
    },
    face: () => face,
  }
}
