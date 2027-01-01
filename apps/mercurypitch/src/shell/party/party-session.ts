// ============================================================
// The party on a TV: in, out, and the line between
// ============================================================
//
// The app joins as any phone does, by the code on the TV, and the first
// phone in runs the party. The line is the party's own socket
// (workers/party-shared/client/socket.ts), which finds its way back after a
// while in the background; the server remembers this phone by its secret.

import { batch, createSignal } from 'solid-js'
import { fetchWithDeadline } from '@/db/api-fetch'
import { randomHex, store, } from '../../../../../workers/party-shared/client/dom'
import type { RoomConnection } from '../../../../../workers/party-shared/client/socket'
import { connectRoom } from '../../../../../workers/party-shared/client/socket'
import type { ClientMessage, ServerMessage, } from '../../../../../workers/party-worker/src/protocol'
import { PARTY_SERVER, partyCode } from './party-address'
import { followMic, forgetMic, onVoice, onVoiceRelay } from './party-mic'
import { addLost, checkAdd, followQueue, forgetSongs, onAnswer, onRefused, onResult, onWant, refreshLibrary, sendableIds, sendAgain, } from './party-songs'
import { party, setGuestId, setLine, setOnline, setParty } from './party-state'

/** Why this phone isn't in a party, in the words of the screen. */
export type OutReason =
  | 'bad_code'
  | 'no_party'
  | 'unreachable'
  | 'party_full'
  | 'over'

const SECRET_KEY = 'mp-party-secret'
const NAME_KEY = 'mp-party-name'
const CODE_KEY = 'mp-party-code'

const [phase, setPhase] = createSignal<'out' | 'joining' | 'in'>('out')
const [outReason, setOutReason] = createSignal<OutReason | null>(null)

export { outReason, phase }

let connection: RoomConnection<ClientMessage> | null = null
/** Let in just now, and hasn't seen the queue yet. */
let justIn = false
/** Counts the joins, so the answer to one that was called off is dropped. */
let joins = 0
/** From the tap on Join to the room's first word. The line tries for ever by
 *  itself, which is right for a party one is in, not for the door. */
const LET_IN_MS = 15_000
let letInTimer: ReturnType<typeof setTimeout> | undefined

export const lastCode = (): string => store.get(CODE_KEY) ?? ''
export const lastName = (): string => store.get(NAME_KEY) ?? ''

function mySecret(): string {
  const kept = store.get(SECRET_KEY)
  if (kept !== null && kept.length >= 16) return kept
  const made = randomHex(16)
  store.set(SECRET_KEY, made)
  return made
}

/** Out of the party on this side: the line, the songs and the mic go. */
function getOut(reason: OutReason | null): void {
  joins += 1
  clearTimeout(letInTimer)
  connection?.close()
  connection = null
  setLine(null)
  justIn = false
  document.removeEventListener('visibilitychange', onFront)
  batch(() => {
    forgetMic()
    forgetSongs()
    setParty(null)
    setGuestId(null)
    setOnline(false)
    setOutReason(reason)
    setPhase('out')
  })
}

/** Back in front of the singer: a page behind another app sends nothing. */
function onFront(): void {
  if (document.visibilityState === 'visible' && phase() === 'in') sendAgain()
}

function onMessage(message: ServerMessage): void {
  switch (message.t) {
    case 'welcome':
      setGuestId(message.guestId)
      justIn = true
      return
    case 'state':
      if (message.s.status === 'ended') {
        store.remove(CODE_KEY)
        getOut('over')
        return
      }
      clearTimeout(letInTimer)
      batch(() => {
        setParty(message.s)
        setPhase('in')
      })
      followMic()
      if (justIn) {
        checkAdd()
        sendAgain()
      }
      justIn = false
      followQueue()
      return
    case 'result':
      onResult(message)
      return
    case 'want':
      onWant(message)
      return
    case 'signal':
      onAnswer(message)
      return
    case 'voice':
      onVoice(message)
      return
    case 'voiceRelay':
      onVoiceRelay(message)
      return
    case 'error':
      if (message.error === 'party_full') getOut('party_full')
      else if (message.error === 'ended' || message.error === 'bad_token') {
        getOut('over')
      } else onRefused(message.error)
      return
    default:
  }
}

/** Joins by the code on the TV. */
export async function joinParty(typed: string, name: string): Promise<void> {
  if (phase() !== 'out') return
  const code = partyCode(typed)
  if (code === null) {
    setOutReason('bad_code')
    return
  }
  joins += 1
  const join = joins
  setOutReason(null)
  setPhase('joining')
  letInTimer = setTimeout(() => getOut('unreachable'), LET_IN_MS)
  // A refused socket reads as a plain drop, so the code is asked for first.
  // Not the API: a deadline, without the API's gate and notices.
  const found = await fetchWithDeadline(
    `${PARTY_SERVER}/api/party/${code}`,
    undefined,
    { siteWorker: true, deadlineMs: LET_IN_MS },
  ).then(
    (answer) =>
      answer.ok ? null : answer.status === 404 ? 'no_party' : 'unreachable',
    () => 'unreachable' as const,
  )
  if (join !== joins) return
  if (found !== null) {
    clearTimeout(letInTimer)
    batch(() => {
      setOutReason(found)
      setPhase('out')
    })
    return
  }
  store.set(CODE_KEY, code)
  store.set(NAME_KEY, name)
  const room = connectRoom<ClientMessage, ServerMessage>(
    `/api/party/${code}/ws`,
    `/api/party/${code}`,
    {
      onOpen: () => {
        room.send({
          t: 'hello',
          role: 'guest',
          secret: mySecret(),
          name,
          songIds: sendableIds(),
          canMic: true,
        })
      },
      onMessage,
      onStatus: (up) => {
        setOnline(up)
        if (!up) addLost()
      },
      onGone: (closeCode) => {
        getOut(closeCode === 4403 ? 'party_full' : 'over')
      },
    },
    PARTY_SERVER,
  )
  connection = room
  setLine((message) => room.send(message))
  document.addEventListener('visibilitychange', onFront)
  // Read before the sheet opens, so no row moves under a finger.
  void refreshLibrary()
}

/** Leaves, or calls off a join. The party goes on without this phone. */
export function leaveParty(): void {
  getOut(null)
}

/** The host ends it for everybody; the server's last state takes us out. */
export function endParty(): void {
  if (party() === null) return
  connection?.send({ t: 'end' })
}
