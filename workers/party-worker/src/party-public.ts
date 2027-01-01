// ============================================================
// Public party state — what every TV and phone screen may see
// ============================================================
//
// Projects stored PartyState and live socket Presence into PublicState,
// stripping tokens and phone secrets.

import { DEFAULT_PARTY_THEME, isPartyThemeId, } from '../../party-shared/src/themes'
import { isAutoAdvance, publicAfter } from './after-song'
import { ORIGINAL_AT_FIRST, originalId } from './original'
import type { PartyState, QueueItem } from './party-core'
import { inTurn, isReady } from './party-core'
import type { Arrival, PublicItem, PublicState, ServerMessage, } from './protocol'
import { publicScoreboard, singerCount } from './scoreboard'
import type { Attachment } from './screens'
import { readAttachment } from './screens'
import type { SaidTime } from './song-time'
import { publicTime } from './song-time'
import { readStageLayout, STAGE_LAYOUT_AT_FIRST } from './stage-layout'
import { sanitizeVideoLyrics } from './video-lyrics'

/** What the server's log calls a party. Whoever reads its code there could join
 * it, so this is the start of the room's own id: the same in all its lines. */
export const logNameOf = ({ id }: DurableObjectState): string =>
  id.toString().slice(0, 6)

export interface Presence {
  tvOnline: boolean
  /** A TV has had its OK press, so songs really play. */
  tvReady: boolean
  /** No TV has its page in front. */
  tvBehind: boolean
  tvReceives: boolean
  /** A connected TV declared `hello.after: true`. */
  tvAfter?: boolean
  /** A connected TV declared `hello.scoreboard: true`. */
  tvScoreboard?: boolean
  /** The song on stage that nobody sings in. */
  noVocalsOf?: string
  /** The song on stage whose original singer the TV has. */
  originalOf?: string
  /** What the TVs last said about where their song stands. */
  songTimes?: readonly SaidTime[]
  /** Guests whose phone is connected now, by id. */
  online: ReadonlySet<string>
  /** Guests with at least one connected tab that can offer a microphone. */
  canMic?: ReadonlySet<string>
  /** Phone songs a connected phone can send now, by song id. */
  sendable: ReadonlySet<string>
}

export interface RoomPresence extends Presence {
  sockets: WebSocket[]
  tvs: Extract<Attachment, { role: 'tv' }>[]
}

/** Who is connected right now, read from the open sockets. */
export function readPresence(
  allSockets: WebSocket[],
  leaving?: WebSocket,
): RoomPresence {
  const sockets = allSockets.filter((ws) => ws !== leaving)
  const pages = sockets.map(readAttachment)
  const tvs = pages.filter((page) => page.role === 'tv')
  const guests = pages.filter((page) => page.role === 'guest')
  return {
    sockets,
    tvs,
    tvOnline: tvs.length > 0,
    tvReady: tvs.some((tv) => tv.ready === true),
    tvBehind: tvs.length > 0 && tvs.every((tv) => tv.behind === true),
    tvReceives: tvs.some((tv) => tv.receives === true),
    tvAfter: tvs.some((tv) => tv.after === true),
    tvScoreboard: tvs.some((tv) => tv.scoreboard === true),
    noVocalsOf: tvs.find((tv) => tv.noVocalsOf !== undefined)?.noVocalsOf,
    originalOf: tvs.find((tv) => tv.originalOf !== undefined)?.originalOf,
    songTimes: tvs.flatMap((tv) => tv.time ?? []),
    online: new Set(guests.map((page) => page.guestId)),
    canMic: new Set(
      guests
        .filter((page) => page.canMic !== false)
        .map((page) => page.guestId),
    ),
    sendable: new Set(guests.flatMap((page) => page.songIds ?? [])),
  }
}

/** What every screen may see: no secrets, no tokens. */
export function toPublicState(
  state: PartyState,
  presence: Presence,
  now = Date.now(),
): PublicState {
  const names = new Map(state.guests.map((g) => [g.id, g.name]))
  const arrivalOf = (item: QueueItem): Arrival => {
    if (isReady(state, item)) return 'here'
    if (item.media.kind === 'youtube') return 'refused'
    return presence.sendable.has(item.media.id) ? 'coming' : 'missing'
  }
  const toPublic = (item: QueueItem): PublicItem => ({
    id: item.id,
    media: item.media,
    title: item.title,
    by: item.by,
    guestId: item.guestId,
    guestName:
      item.unassigned === true
        ? 'Unassigned'
        : (item.singerLabel ?? names.get(item.guestId) ?? 'Guest'),
    ...(item.addedBy !== undefined && item.addedBy !== item.guestId
      ? { addedBy: item.addedBy }
      : {}),
    ...(item.unassigned === true ? { unassigned: true } : {}),
    arrival: arrivalOf(item),
    cheers: item.cheers,
  })
  const after = publicAfter(state.after, now)
  return {
    code: state.code,
    status: state.status,
    tvOnline: presence.tvOnline,
    tvReady: presence.tvReady,
    tvBehind: presence.tvBehind,
    tvReceives: presence.tvReceives,
    ...(presence.tvAfter === undefined ? {} : { tvAfter: presence.tvAfter }),
    ...(presence.tvScoreboard === undefined
      ? {}
      : { tvScoreboard: presence.tvScoreboard }),
    guests: state.guests.map((g) => {
      const online = presence.online.has(g.id)
      const noMic =
        online && presence.canMic !== undefined && !presence.canMic.has(g.id)
      return {
        id: g.id,
        name: g.name,
        isHost: g.isHost,
        online,
        ...(noMic ? { canMic: false } : {}),
      }
    }),
    current: state.current === null ? null : toPublic(state.current),
    paused: state.paused,
    songTime: publicTime(presence.songTimes ?? [], state.current?.id, now),
    original: {
      on: (state.original ?? ORIGINAL_AT_FIRST).on,
      level: (state.original ?? ORIGINAL_AT_FIRST).level,
      ...(originalId(state.original?.id) === undefined
        ? {}
        : { id: originalId(state.original?.id) }),
      here: state.current !== null && presence.originalOf === state.current.id,
    },
    ...(state.current !== null && presence.noVocalsOf === state.current.id
      ? { noVocals: true }
      : {}),
    layout:
      state.layout === undefined
        ? { ...STAGE_LAYOUT_AT_FIRST }
        : state.layout.song === undefined
          ? { party: readStageLayout(state.layout.party) }
          : {
              party: readStageLayout(state.layout.party),
              song: readStageLayout(state.layout.song),
            },
    videoLyrics: sanitizeVideoLyrics(state.videoLyrics),
    autoAdvance: isAutoAdvance(state.autoAdvance),
    theme: isPartyThemeId(state.theme) ? state.theme : DEFAULT_PARTY_THEME,
    ...(after === undefined ? {} : { after }),
    queue: inTurn(state).map(toPublic),
    played: state.played,
    history: state.history.map((item) => ({
      ...toPublic(item),
      ended: item.ended,
      score: item.score,
      ...(item.voice === undefined ? {} : { voice: item.voice }),
    })),
    sinceSong:
      state.sungAt === undefined ? undefined : Math.max(0, now - state.sungAt),
    singers: singerCount(state),
    ...(state.board === true && state.current === null
      ? { scoreboard: publicScoreboard(state) }
      : {}),
    notice: state.notice,
  }
}

/** A phone only has to know that the scoreboard stands. The list is long, and
 * would go to every phone again with everything that happens. */
export const phonesView = (state: PublicState): PublicState =>
  state.scoreboard === undefined ? state : { ...state, scoreboard: [] }

/** The party as it goes out to every screen: once for the TV, once for phones. */
export function stateFrames(
  party: PartyState,
  presence: RoomPresence,
): { forTv: string; forPhones: string } {
  const pack = (s: PublicState): string =>
    JSON.stringify({ t: 'state', s } satisfies ServerMessage)
  const state = toPublicState(party, presence)
  const seenByPhones = phonesView(state)
  const forTv = pack(state)
  return {
    forTv,
    forPhones: seenByPhones === state ? forTv : pack(seenByPhones),
  }
}
