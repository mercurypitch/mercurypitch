// ============================================================
// Party song link — how a song crosses from a phone to the TV
// ============================================================
//
// A direct connection between the two (a WebRTC data channel): the room only
// carries one offer and one answer. On the channel, first the header as text,
// then the stage's JSON and the sound back to back, then the TV's GOT_IT.

/** Tells each side its own address. No relay on purpose: a song never passes
 * through a server, so two devices that can't reach each other can't send. */
const ICE_SERVERS = [{ urls: 'stun:stun.cloudflare.com:3478' }]
/** An address found later than this is not worth the wait. */
const GATHER_MS = 2500

export interface SongHeader {
  songId: string
  stageBytes: number
  audioBytes: number
  /** The sound's type, such as audio/mp4. */
  mime: string
}

export const GOT_IT = 'got'

export function openLink(): RTCPeerConnection {
  return new RTCPeerConnection({ iceServers: ICE_SERVERS })
}

/** This side's description, with every address found in time already in it. */
export function localSdp(link: RTCPeerConnection): Promise<string> {
  return new Promise((resolve) => {
    let timer = 0
    const done = (): void => {
      window.clearTimeout(timer)
      link.removeEventListener('icegatheringstatechange', check)
      const local = link.localDescription
      resolve(local === null ? '' : local.sdp)
    }
    const check = (): void => {
      if (link.iceGatheringState === 'complete') done()
    }
    timer = window.setTimeout(done, GATHER_MS)
    link.addEventListener('icegatheringstatechange', check)
    check()
  })
}
