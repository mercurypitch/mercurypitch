// ============================================================
// Party voice in — a song's original singer, from the phone to the TV
// ============================================================
//
// The song itself is here and may play already. Its phone sends the artist's
// voice over the link the song came by, in the background: while another
// song's bytes come in, it waits. A phone that leaves takes nothing with it
// but this voice.

import { PARTY_LIMITS } from '../src/protocol'
import type { VoiceHeader } from './song-link'
import { AND_VOICE, GO_ON, GOT_IT, HOLD } from './song-link'

/** A phone may have to pack it first, and may wait for other songs. */
const LONGEST_MS = 15 * 60 * 1000
/** So long the phone has to read the last word before the link goes. */
const GOODBYE_MS = 3000

interface VoiceInEvents {
  /** Whether the TV has room for so much. */
  fits(bytes: number): boolean
  onHere(voice: Blob): void
  onNote(line: string): void
  /** It came, or never will. */
  onOver(): void
}

export interface VoiceIn {
  /** Another song comes in, or no longer. */
  hold(isHeld: boolean): void
  /** How much of the TV's memory it is going to take. */
  bytes(): number
  /** Nobody needs it any more. */
  stop(): void
}

function readHeader(raw: unknown): VoiceHeader | null {
  if (typeof raw !== 'string') return null
  try {
    const header = JSON.parse(raw) as VoiceHeader
    const fits =
      header.voiceBytes > 0 &&
      header.voiceBytes <= PARTY_LIMITS.maxVoiceBytes &&
      /^audio\/[\w.+-]+$/.test(header.mime)
    return fits ? header : null
  } catch {
    return null
  }
}

export function takeVoice(
  link: RTCPeerConnection,
  channel: RTCDataChannel,
  events: VoiceInEvents,
): VoiceIn {
  let header: VoiceHeader | null = null
  let parts: ArrayBuffer[] = []
  let received = 0
  let isHeld = false
  let over = false
  let bytes = 0

  function say(word: string): void {
    if (channel.readyState === 'open') channel.send(word)
  }

  function finish(why: string): void {
    if (over) return
    over = true
    window.clearTimeout(timer)
    parts = []
    // The phone hangs up when it has read it.
    say(GOT_IT)
    window.setTimeout(() => link.close(), GOODBYE_MS)
    events.onNote(why)
    events.onOver()
  }

  const timer = window.setTimeout(
    () => finish('no original singer: it took too long'),
    LONGEST_MS,
  )
  channel.onclose = () => finish('no original singer: the phone hung up')
  channel.onmessage = ({ data }: MessageEvent) => {
    if (over) return
    if (header === null) {
      header = readHeader(data)
      if (header === null) finish('no original singer: not a sound')
      else if (!events.fits(header.voiceBytes))
        finish(`no room for an original singer: ${header.voiceBytes} bytes`)
      else bytes = header.voiceBytes
      return
    }
    if (!(data instanceof ArrayBuffer)) return
    parts.push(data)
    received += data.byteLength
    if (received < header.voiceBytes) return
    if (received > header.voiceBytes) {
      finish('no original singer: too long')
      return
    }
    bytes = 0
    events.onHere(new Blob(parts, { type: header.mime }))
    finish(`original singer here: ${received} bytes`)
  }
  say(AND_VOICE)

  return {
    hold(now) {
      if (over || now === isHeld) return
      isHeld = now
      say(now ? HOLD : GO_ON)
    },
    bytes: () => (over ? 0 : bytes),
    stop: () => finish('no original singer: not needed any more'),
  }
}
