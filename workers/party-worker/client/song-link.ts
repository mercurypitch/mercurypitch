// ============================================================
// Party song link — how a phone and the TV talk straight to each other
// ============================================================
//
// A direct connection between the two (a WebRTC data channel): the room only
// carries the phone's offer and the TV's answer. For a song, first the header
// as text, then the stage's JSON and the sound back to back, then the TV's
// GOT_IT. For a singer's voice, a stream of [time, pitch] (tv-voice.ts).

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
function localSdp(link: RTCPeerConnection): Promise<string> {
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

/** The phone's half: what to send the TV. */
export function offerOf(link: RTCPeerConnection): Promise<string> {
  return link
    .createOffer()
    .then((offer) => link.setLocalDescription(offer))
    .then(() => localSdp(link))
}

/** The TV's half: what to send back. */
export function answerTo(
  link: RTCPeerConnection,
  offer: string,
): Promise<string> {
  return link
    .setRemoteDescription({
      type: 'offer',
      // Engines before Chromium 71 (LG up to 2020) refuse the whole offer
      // over this line, which only concerns sound and video.
      sdp: offer.replace(/a=extmap-allow-mixed\r\n/g, ''),
    })
    .then(() => link.createAnswer())
    .then((answer) => link.setLocalDescription(answer))
    .then(() => localSdp(link))
}
