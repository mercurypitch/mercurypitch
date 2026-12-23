// ============================================================
// Party TV voice — the singer's pitch, as their own phone hears it
// ============================================================
//
// The phone of whoever is on stage can be the microphone. It works the pitch
// out by itself and sends nothing else, some thirty numbers a second, straight
// to this page (song-link.ts). The stage draws and scores them.

import type { ClientMessage, PublicItem } from '../src/protocol'
import { createPhoneClock } from './phone-clock'
import { answerTo, openLink } from './song-link'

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
  onOffer(itemId: string, sdp: string): void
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

  function hangUp(): void {
    if (link === null) return
    link.close()
    link = null
    events.onLink(false)
  }

  // Without this the phone of a reloaded TV finds out only after seconds.
  window.addEventListener('pagehide', hangUp)

  return {
    onOffer(itemId, sdp) {
      if (itemId !== onStage || typeof RTCPeerConnection !== 'function') return
      // A phone that lost the TV, or a page opened anew, offers again.
      hangUp()
      const mine = openLink()
      link = mine
      const here = createPhoneClock()
      mine.ondatachannel = (event) => {
        events.onNote('the singer’s phone is the microphone')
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
        .then((answer) => events.send({ t: 'voice', itemId, sdp: answer }))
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
      hangUp()
    },
    face: () => face,
  }
}
