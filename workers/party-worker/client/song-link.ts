// ============================================================
// Party song link — how a phone and the TV talk straight to each other
// ============================================================
//
// A direct connection between the two (a WebRTC data channel): the room only
// carries the phone's offer and the TV's answer. For a song, first the header
// as text, then the stage's JSON and the sound back to back, then the TV's
// GOT_IT, or FULL. A phone that has the song's original singer too says so in
// the header. Then the TV may answer AND_VOICE and take that over the same
// link, in the background: the song can play (voice-in.ts).
// For a guest's voice, a stream of [time, pitch]
// (voice-link.ts, tv-voice.ts).
//
// Where the two find no direct way, both go over Cloudflare's relay
// (src/song-relay.ts). It passes on what they have encrypted for each other,
// and can't read it.

import type { IceServer } from '../src/protocol'

/** Tells each side its own address. */
const ICE_SERVERS: IceServer[] = [{ urls: 'stun:stun.cloudflare.com:3478' }]
/** An address found later than this is not worth the wait. */
const GATHER_MS = 2500
/** Once a direct way has all it needs, this long without a further address
 * ends the wait: a phone often never says that it has finished looking. */
const QUIET_MS = 500
/** Its address at home, and the one the internet sees. */
const LOCAL = / udp \d+ \S+ \d+ typ host/i
const OUTSIDE = / udp \d+ \S+ \d+ typ srflx/i
/** Links that may take the relay. They wait for its address, as it comes last. */
const relayed = new WeakSet<RTCPeerConnection>()

export interface SongHeader {
  songId: string
  stageBytes: number
  audioBytes: number
  /** The sound's type, such as audio/mp4. */
  mime: string
  /** The phone has the original singer as well. */
  voice?: true
}

/** Goes before the original singer's own bytes. */
export interface VoiceHeader {
  voiceBytes: number
  mime: string
}

export const GOT_IT = 'got'
/** The TV has no room for a song before another one was sung. */
export const FULL = 'full'

/** The TV has the song, and takes the original singer now. */
export const AND_VOICE = 'voice'
/** Meanwhile another song comes in, which goes first. */
export const HOLD = 'hold'
export const GO_ON = 'go'

/** Why a song doesn't get from a phone to the TV. */
export type Trouble =
  /** The other side never answered. A phone in a pocket sleeps. */
  | 'quiet'
  /** The two are on different networks. */
  | 'apart'
  /** They share a network, and it keeps them apart. */
  | 'fenced'
  /** They can't reach each other, and nothing says why. */
  | 'unreached'
  /** They had found each other, and it broke off. */
  | 'broken'

/** With a relay, the two still take the direct way as soon as there is one. */
export function openLink(relay: IceServer[] | null = null): RTCPeerConnection {
  const link = new RTCPeerConnection({ iceServers: relay ?? ICE_SERVERS })
  if (relay !== null) relayed.add(link)
  return link
}

interface LinkStat {
  type?: string
  selectedCandidatePairId?: string
  localCandidateId?: string
  remoteCandidateId?: string
  candidateType?: string
}

/** Whether what the two say goes over the relay. */
export function isRelayed(link: RTCPeerConnection): Promise<boolean> {
  // Asked inside, as Chromium before 58 throws here (Samsung's TVs of 2018).
  return Promise.resolve()
    .then(() => link.getStats())
    .then((report) => {
      const stats: Record<string, LinkStat | undefined> = {}
      let inUse: string | undefined
      report.forEach((stat: LinkStat, id) => {
        stats[id] = stat
        if (stat.type === 'transport') inUse = stat.selectedCandidatePairId
      })
      const pair = stats[inUse ?? '']
      return [pair?.localCandidateId, pair?.remoteCandidateId].some(
        (id) => stats[id ?? '']?.candidateType === 'relay',
      )
    })
    .catch(() => false)
}

/** The addresses the internet sees a device at, from its description. */
function outsideOf(sdp: string): string[] {
  const found: string[] = []
  const line =
    /a=candidate:\S+ \d+ udp \d+ (\d+\.\d+\.\d+\.\d+) \d+ typ srflx/gi
  for (let hit = line.exec(sdp); hit !== null; hit = line.exec(sdp))
    found.push(hit[1])
  return found
}

/** The kinds of addresses in a description, for the TV's log: a `hidden` one is
 * on the device's own network, and the other side has to look it up by name. */
export function waysOf(sdp: string): string {
  const kinds: string[] = []
  const line = /a=candidate:\S+ \d+ \S+ \d+ (\S+) \d+ typ (\S+)/gi
  for (let hit = line.exec(sdp); hit !== null; hit = line.exec(sdp)) {
    const own = /\.local$/i.test(hit[1]) ? 'hidden' : 'local'
    const other = hit[2] === 'relay' ? 'relay' : 'outside'
    const kind = hit[2] === 'host' ? own : other
    if (kinds.indexOf(kind) === -1) kinds.push(kind)
  }
  return kinds.length === 0 ? 'none' : kinds.join('+')
}

/** Why two devices that have each other's description don't connect, for all
 * one can tell: behind one router, the internet sees them at the same address.
 * A VPN on one of them makes two as well. */
export function troubleBetween(mine: string, theirs: string): Trouble {
  const [here, there] = [outsideOf(mine), outsideOf(theirs)]
  if (here.length === 0 || there.length === 0) return 'unreached'
  const isShared = here.some((address) => there.indexOf(address) !== -1)
  return isShared ? 'fenced' : 'apart'
}

/** This side's description, with every address found in time already in it. */
function localSdp(link: RTCPeerConnection): Promise<string> {
  return new Promise((resolve) => {
    let timer = 0
    let quiet = 0
    const done = (): void => {
      window.clearTimeout(timer)
      window.clearTimeout(quiet)
      link.removeEventListener('icegatheringstatechange', check)
      link.removeEventListener('icecandidate', check)
      const local = link.localDescription
      resolve(local === null ? '' : local.sdp)
    }
    const check = (): void => {
      if (link.iceGatheringState === 'complete') {
        done()
        return
      }
      const found = link.localDescription?.sdp ?? ''
      if (relayed.has(link) || !LOCAL.test(found) || !OUTSIDE.test(found))
        return
      window.clearTimeout(quiet)
      quiet = window.setTimeout(done, QUIET_MS)
    }
    timer = window.setTimeout(done, GATHER_MS)
    link.addEventListener('icegatheringstatechange', check)
    link.addEventListener('icecandidate', check)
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
