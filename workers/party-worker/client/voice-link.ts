// ============================================================
// Party voice link — the way a pitch takes from the singer's phone to the TV
// ============================================================
//
// Straight, if there is a way. When none opens within seconds of the TV's
// answer the phone goes on trying, and asks for Cloudflare's relay meanwhile
// (src/song-relay.ts). Once it has that, it begins anew, and the two still take
// the direct way if there is one by then.

import type { IceServer } from '../src/protocol'
import { isRelayed, offerOf, openLink } from './song-link'

/** So long the direct way gets before the relay is asked for. Counted from the
 * TV's answer: only then do both know where to look, and a slow TV may take
 * seconds to give it. */
const DIRECT_MS = 4_000
/** From the offer to an open channel. */
const CONNECT_MS = 12_000
const RETRY_MS = 1_500
/** Goes at a TV that doesn't answer, before giving up on it. */
const TRIES = 3
/** More than this still waiting to go: the connection is stuck. */
const MAX_WAITING_BYTES = 2_000
/** Wait this long after sending a closing word so it leaves before SCTP closes. */
const BYE_FLUSH_MS = 150
/** Retransmits inside BYE_FLUSH_MS because the channel has maxRetransmits: 0. */
const BYE_AT_MS = [0, 50, 100]

/** The number of the last offer. From the clock, or an answer to the page
 * before a reload would pass for one to this page. */
let offers = Date.now()

interface VoiceLinkEvents {
  /** This phone's offer, for the TV. `n` is its number. */
  onSignal(sdp: string, n: number): void
  /** No direct way so far: the relay is wanted (`onRelay`). */
  onNoWay(): void
  /** The TV hears the phone, or has lost it for now. */
  onLink(isOn: boolean): void
  /** What the way that is open now goes over. */
  onWay(isRelayed: boolean): void
  /** The TV can't be reached. */
  onGivenUp(): void
}

export interface VoiceLink {
  /** Connects, or connects afresh to a TV that was away. */
  begin(): void
  onAnswer(sdp: string, n?: number): void
  /** The relay, or null when there is none to be had. */
  onRelay(relay: IceServer[] | null): void
  /** Sends a word if it can go right now. */
  say(word: string): void
  /** Closes the link; when `word` is given on an open channel, sends it first. */
  close(word?: string): void
}

/** The TV reads `name` off the channel. With `needsRelay`, as this phone's last
 * voice did, the relay is asked for at once. */
export function createVoiceLink(
  name: string,
  needsRelay: boolean,
  events: VoiceLinkEvents,
): VoiceLink {
  let link: RTCPeerConnection | null = null
  let channel: RTCDataChannel | null = null
  let takeAnswer: VoiceLink['onAnswer'] = () => undefined
  let failures = 0
  let isRelayNeeded = needsRelay
  let connectTimer = 0
  let askTimer = 0

  function hangUp(word?: string): void {
    window.clearTimeout(connectTimer)
    window.clearTimeout(askTimer)
    const old = link
    const oldChannel = channel
    link = null
    channel = null
    if (old === null) return
    if (oldChannel !== null) oldChannel.onclose = null
    old.onconnectionstatechange = null
    if (word !== undefined && oldChannel?.readyState === 'open') {
      const sendBye = (): void => {
        if (oldChannel.readyState !== 'open') return
        try {
          oldChannel.send(word)
        } catch {
          // Channel already closing.
        }
      }
      for (const delay of BYE_AT_MS) {
        if (delay === 0) sendBye()
        else window.setTimeout(sendBye, delay)
      }
      window.setTimeout(() => old.close(), BYE_FLUSH_MS)
      return
    }
    old.close()
  }

  function connect(relay: IceServer[] | null): void {
    const mine = openLink(relay)
    link = mine
    offers += 1
    const n = offers
    /** The TV has answered, and no way is open yet. */
    let isLooking = false
    const lost = (): void => {
      if (link !== mine) return
      hangUp()
      events.onLink(false)
      if (isLooking) isRelayNeeded = true
      failures += 1
      if (failures >= TRIES) events.onGivenUp()
      else connectTimer = window.setTimeout(() => connect(null), RETRY_MS)
    }
    connectTimer = window.setTimeout(lost, CONNECT_MS)
    if (relay === null && isRelayNeeded)
      askTimer = window.setTimeout(() => events.onNoWay(), 0)
    takeAnswer = (sdp, to = n) => {
      if (link !== mine || to !== n) return
      isLooking = true
      if (relay === null && !isRelayNeeded)
        askTimer = window.setTimeout(() => events.onNoWay(), DIRECT_MS)
      mine.setRemoteDescription({ type: 'answer', sdp }).catch(() => undefined)
    }
    // A pitch that got lost is old by the time it would come again.
    channel = mine.createDataChannel(name, { maxRetransmits: 0 })
    channel.onopen = () => {
      if (link !== mine) return
      window.clearTimeout(connectTimer)
      window.clearTimeout(askTimer)
      isLooking = false
      failures = 0
      events.onLink(true)
      void isRelayed(mine).then((isOver) => {
        isRelayNeeded = isOver
        events.onWay(isOver)
      })
    }
    channel.onclose = lost
    mine.onconnectionstatechange = () => {
      if (mine.connectionState === 'failed') lost()
    }
    offerOf(mine)
      .then((sdp) => {
        if (link === mine) events.onSignal(sdp, n)
      })
      .catch(lost)
  }

  return {
    begin() {
      failures = 0
      hangUp()
      events.onLink(false)
      connect(null)
    },
    onAnswer: (sdp, n) => takeAnswer(sdp, n),
    onRelay(relay) {
      // A direct try that is on goes on without it, or found its way by now.
      if (link === null || relay === null || channel?.readyState === 'open')
        return
      hangUp()
      connect(relay)
    },
    say(word) {
      if (channel?.readyState !== 'open') return
      if (channel.bufferedAmount <= MAX_WAITING_BYTES) channel.send(word)
    },
    close: (word) => hangUp(word),
  }
}
