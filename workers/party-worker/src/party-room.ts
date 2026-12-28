// ============================================================
// Party room — one Durable Object per karaoke party
// ============================================================
//
// Holds one party's queue and fans every change out to the TV and the
// phones. It uses the WebSocket Hibernation API like the Jam room, so a
// party between songs bills no duration: the object sleeps, and keep-alive
// pings are answered by the runtime without waking it. It keeps no outgoing
// sockets, which would keep it awake, and a timer only for the two seconds
// after a cheer. Only the party state is stored; no audio or video ever
// passes through.

import { DurableObject } from 'cloudflare:workers'
import { cheerFor } from './cheers'
import type { PartyEnv } from './env'
import { WindowLimit } from './limits'
import { exampleMeta, MAX_SIGNAL_CHARS, parseMessage, phoneMeta, scoreOf, songIdList, text, tryOf, voiceOf, } from './messages'
import type { VideoLookup } from './oembed'
import { lookupVideo } from './oembed'
import { continueAfter, holdAfter, setAutoAdvance, showPlayed, tickAfter, } from './party-after'
import type { Actor, Outcome, PartyState, QueueItem, SongMeta, } from './party-core'
import { addItem, checkCanAdd, createParty, endParty, isHost, joinGuest, makeHost, moveItem, playNext, removeItem, renameGuest, setHeld, setLayout, setOriginal, setPaused, setVideoLyrics, setVideos, singAgain, skip, songEnded, songFailed, touch, } from './party-core'
import type { Presence } from './party-public'
import { toPublicState } from './party-public'
import type { ClientMessage, ErrorCode, LogLine, Media, ServerMessage, } from './protocol'
import type { Attachment } from './screens'
import { readAttachment } from './screens'
import { borrowRelay } from './song-relay'
import { readAlignLine, readRecordId } from './video-lyrics'
import type { VoiceRoom } from './voice'
import { lendVoiceRelay, passVoice } from './voice'
import { parseYouTubeVideoId } from './youtube-id'

type Hello = Extract<ClientMessage, { t: 'hello' }>
type Add = Extract<ClientMessage, { t: 'add' | 'addExample' | 'addPhone' }>
/** What the TV and a singer's phone say to each other through the room. */
type Handoff = Extract<ClientMessage, { t: 'want' | 'signal' | 'retry' }>
type Cheer = Extract<ClientMessage, { t: 'cheer' }>

const STATE_KEY = 'party'
/** A party nobody touched for this long is deleted. */
const IDLE_EXPIRY_MS = 6 * 60 * 60 * 1000
/** After "End party", long enough for every screen to hear it. */
const ENDED_GRACE_MS = 60 * 1000
/** Phone songs one screen can say it has. */
const MAX_SONG_IDS = 40
/** A page's songs travel with its socket, which carries 2 KB at most. */
const MAX_PAGE_SONGS = 12
/** TV log lines kept for a host phone that joins late. */
const TV_LOG_LINES = 120
/** Messages from one screen. */
const MAX_MESSAGES = 40
const MESSAGE_WINDOW_MS = 10 * 1000
/** Titles looked up at YouTube for one guest. A title already known is free. */
const MAX_LOOKUPS = 12
const LOOKUP_WINDOW_MS = 60 * 1000
/** Screens open on one party: every guest with a few tabs, and a TV or two. */
const MAX_SOCKETS = 100
const MAX_CACHED_LOOKUPS = 200
/** A crowd's cheers reach the storage and the phones in batches. */
const CHEERS_SAVED_MS = 2000

function sameToken(given: string, expected: string): boolean {
  if (given.length !== expected.length || expected === '') return false
  let diff = 0
  for (let i = 0; i < given.length; i += 1) {
    diff |= given.charCodeAt(i) ^ expected.charCodeAt(i)
  }
  return diff === 0
}

function actorOf(attachment: Attachment): Actor | null {
  if (attachment.role === 'tv') return { kind: 'tv' }
  if (attachment.role === 'guest') {
    return { kind: 'guest', guestId: attachment.guestId }
  }
  return null
}

/** Whether a page is a phone that has this song. */
function canSend(page: Attachment, songId: string): boolean {
  return page.role === 'guest' && page.songIds?.includes(songId) === true
}

function handoffWord(
  msg: Handoff,
  itemId: string,
  songId: string,
): ServerMessage {
  if (msg.t === 'retry') return { t: 'retry', itemId }
  const n = tryOf(msg)
  if (msg.t === 'want') return { t: 'want', itemId, n, songId }
  return { t: 'signal', itemId, n, sdp: text(msg.sdp, MAX_SIGNAL_CHARS) }
}

export class PartyRoom extends DurableObject<PartyEnv> {
  private party: PartyState | null = null
  private readonly messages = new WindowLimit<WebSocket>(
    MAX_MESSAGES,
    MESSAGE_WINDOW_MS,
  )
  private readonly titleLookups = new WindowLimit<string>(
    MAX_LOOKUPS,
    LOOKUP_WINDOW_MS,
  )
  private cheersUnsaved = false
  private tvLog: LogLine[] = []
  private readonly lookups = new Map<string, VideoLookup>()
  private readonly voiceRoom: VoiceRoom = {
    env: this.env,
    screens: () => this.ctx.getWebSockets(),
    send: (screen, message) => this.send(screen, message),
  }

  constructor(ctx: DurableObjectState, env: PartyEnv) {
    super(ctx, env)
    this.ctx.setWebSocketAutoResponse(
      new WebSocketRequestResponsePair('ping', 'pong'),
    )
    void this.ctx.blockConcurrencyWhile(async () => {
      this.party = (await this.ctx.storage.get<PartyState>(STATE_KEY)) ?? null
    })
  }

  override async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url)
    if (url.pathname === '/create' && request.method === 'POST') {
      if (this.party !== null) {
        return Response.json({ error: 'exists' }, { status: 409 })
      }
      const body = (await request.json()) as {
        code: string
        hostToken: string
        tvToken: string
      }
      this.party = createParty(
        body.code,
        body.hostToken,
        body.tvToken,
        Date.now(),
      )
      await this.save(this.party)
      return Response.json({ ok: true }, { status: 201 })
    }
    const party = this.party
    if (party === null || party.status === 'ended') {
      return Response.json({ error: 'no_party' }, { status: 404 })
    }
    if (url.pathname === '/info') return Response.json({ code: party.code })
    if (url.pathname === '/ws') {
      if (request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') {
        return new Response('Expected a WebSocket', { status: 426 })
      }
      if (this.ctx.getWebSockets().length >= MAX_SOCKETS) {
        return Response.json({ error: 'rate_limited' }, { status: 429 })
      }
      const pair = new WebSocketPair()
      const client = pair[0]
      const server = pair[1]
      this.ctx.acceptWebSocket(server)
      server.serializeAttachment({ role: 'pending' } satisfies Attachment)
      return new Response(null, { status: 101, webSocket: client })
    }
    return new Response('Not found', { status: 404 })
  }

  override async webSocketMessage(
    ws: WebSocket,
    raw: string | ArrayBuffer,
  ): Promise<void> {
    const msg = this.read(ws, raw)
    if (msg === null) return
    const party = this.party
    if (party === null) {
      ws.close(4404, 'No party')
      return
    }
    if (party.status === 'ended') {
      this.sendError(ws, 'ended')
      ws.close(4410, 'Party ended')
      return
    }
    if (msg.t === 'hello') {
      await this.hello(ws, party, msg)
      return
    }
    const actor = actorOf(readAttachment(ws))
    if (actor === null) this.sendError(ws, 'not_joined')
    else await this.answer(ws, party, actor, msg)
  }

  override async webSocketClose(ws: WebSocket, code: number): Promise<void> {
    this.messages.forget(ws)
    const closeCode =
      code === 1000 || (code >= 3000 && code <= 4999) ? code : 1000
    try {
      ws.close(closeCode, 'Bye')
    } catch {
      // Already closed by the runtime.
    }
    this.broadcast(ws)
  }

  override async webSocketError(ws: WebSocket): Promise<void> {
    this.messages.forget(ws)
    this.broadcast(ws)
  }

  override async alarm(): Promise<void> {
    const party = this.party
    const now = Date.now()
    if (party !== null && party.status === 'open') {
      if (tickAfter(party, now)) {
        touch(party, now)
        await this.commit()
        return
      }
      if (now - party.lastActiveAt < IDLE_EXPIRY_MS) {
        await this.scheduleAlarm(party, now)
        return
      }
    }
    for (const ws of this.ctx.getWebSockets()) {
      try {
        ws.close(4410, 'Party over')
      } catch {
        // Already closing.
      }
    }
    this.party = null
    this.lookups.clear()
    await this.ctx.storage.deleteAlarm()
    await this.ctx.storage.deleteAll()
  }

  /** Prints a TV log line to the dev log and passes it to host phones. */
  private relayLog(party: PartyState, line: string): void {
    console.log(`[tv ${party.code}] ${line}`)
    const entry: LogLine = { at: Date.now(), text: line }
    this.tvLog.push(entry)
    if (this.tvLog.length > TV_LOG_LINES)
      this.tvLog.splice(0, this.tvLog.length - TV_LOG_LINES)
    for (const socket of this.ctx.getWebSockets()) {
      const attachment = readAttachment(socket)
      if (attachment.role === 'guest' && isHost(party, attachment.guestId)) {
        this.send(socket, { t: 'log', lines: [entry] })
      }
    }
  }

  /** Notes on a phone's socket which songs it can send. */
  private pageHas(ws: WebSocket, songIds: string[]): void {
    const page = readAttachment(ws)
    if (page.role === 'guest')
      ws.serializeAttachment({ ...page, songIds } satisfies Attachment)
  }

  /** One page that can send this song, its singer's if there is one: a guest
   * with two open would answer twice. */
  private phoneWith({ media, guestId }: QueueItem): WebSocket | undefined {
    const able = this.ctx
      .getWebSockets()
      .filter((socket) => canSend(readAttachment(socket), media.id))
    const isSingers = (socket: WebSocket): boolean => {
      const page = readAttachment(socket)
      return page.role === 'guest' && page.guestId === guestId
    }
    return able.find(isSingers) ?? able[0]
  }

  /** The page a song can come from, as long as this TV waits for it. */
  private phoneFor(
    tv: WebSocket,
    party: PartyState,
    song: QueueItem,
  ): WebSocket | undefined {
    const isItsTv =
      readAttachment(tv).role === 'tv' && this.ctx.getWebSockets().includes(tv)
    const isWanted =
      [party.current, ...party.queue].includes(song) &&
      !party.held.includes(song.media.id)
    return isItsTv && isWanted ? this.phoneWith(song) : undefined
  }

  /** Lends both ends of a song the relay, or tells the TV that there is none. */
  private async lendRelay(
    tv: WebSocket,
    party: PartyState,
    song: QueueItem,
    n: number | undefined,
  ): Promise<void> {
    const hasPhone = this.phoneFor(tv, party, song) !== undefined
    const lent = hasPhone ? await borrowRelay(this.env, party, song) : null
    // The song may be here by now, or gone, and so may the TV's page.
    const phone = this.phoneFor(tv, party, song)
    const servers = phone === undefined ? null : lent
    const itemId = song.id
    this.send(tv, { t: 'relay', itemId, n, servers })
    if (phone !== undefined && servers !== null) {
      const songId = song.media.id
      this.send(phone, { t: 'want', itemId, n, songId, servers })
    }
    if (lent !== null) await this.commit()
  }

  /** Passes a word between the TV and the phone that has a song, so the two
   * can connect. The song itself never comes through here. */
  private async handOff(
    ws: WebSocket,
    party: PartyState,
    msg: Handoff,
  ): Promise<void> {
    const itemId = text(msg.itemId)
    const song = [party.current, ...party.queue].find(
      (item) => item?.id === itemId,
    )
    if (song?.media.kind !== 'phone') return
    const songId = song.media.id
    const word = handoffWord(msg, itemId, songId)
    const from = readAttachment(ws)
    if (from.role === 'tv' && msg.t !== 'retry') {
      if (msg.t === 'want' && msg.relay === true) {
        await this.lendRelay(ws, party, song, tryOf(msg))
        return
      }
      const phone = this.phoneWith(song)
      if (phone !== undefined) this.send(phone, word)
    } else if (canSend(from, songId) && msg.t !== 'want') {
      for (const socket of this.ctx.getWebSockets())
        if (readAttachment(socket).role === 'tv') this.send(socket, word)
    }
  }

  /** A screen's message, or null if it is none or one too many. The screen has
   * been told so then. */
  private read(ws: WebSocket, raw: string | ArrayBuffer): ClientMessage | null {
    if (typeof raw !== 'string' || raw.length > MAX_SIGNAL_CHARS) {
      this.sendError(ws, 'bad_message')
      return null
    }
    if (this.messages.isOver(ws, Date.now())) {
      this.sendError(ws, 'rate_limited')
      return null
    }
    const msg = parseMessage(raw)
    if (msg === null) this.sendError(ws, 'bad_message')
    return msg
  }

  /** Does what a screen of this party asks for. */
  private async answer(
    ws: WebSocket,
    party: PartyState,
    actor: Actor,
    msg: ClientMessage,
  ): Promise<void> {
    switch (msg.t) {
      case 'log':
        if (actor.kind === 'tv') this.relayLog(party, text(msg.text, 400))
        return
      case 'ready':
        this.tvIs(ws, { ready: true })
        return
      case 'behind':
        this.tvIs(ws, { behind: msg.is === true })
        return
      case 'originalHere':
        this.tvIs(ws, { originalOf: text(msg.itemId) })
        return
      case 'want':
      case 'signal':
      case 'retry':
        await this.handOff(ws, party, msg)
        return
      case 'voice':
        passVoice(this.voiceRoom, ws, party, msg)
        return
      case 'voiceRelay':
        if (await lendVoiceRelay(this.voiceRoom, ws, party, msg))
          await this.commit()
        return
      case 'cheer':
        this.cheer(party, actor, msg)
        return
      case 'videoLyrics':
        if (msg.align !== undefined) {
          this.alignVideoLyrics(ws, party, actor, msg)
          return
        }
        break
      case 'add':
      case 'addExample':
      case 'addPhone':
        await this.add(ws, party, actor, msg)
        return
      default:
    }
    if (msg.t === 'have' && actor.kind === 'guest') {
      this.pageHas(ws, songIdList(msg.songIds, MAX_PAGE_SONGS))
      this.broadcast()
      return
    }
    const outcome = this.apply(party, actor, msg, ws)
    if (!outcome.ok) {
      this.sendError(ws, outcome.error)
      return
    }
    touch(party, Date.now())
    await this.commit()
  }

  /** Straight to the TV. The count goes to everybody else a little later. */
  private cheer(party: PartyState, actor: Actor, msg: Cheer): void {
    if (actor.kind !== 'guest') return
    const itemId = text(msg.itemId)
    const { guestId } = actor
    const counted = cheerFor(party, guestId, itemId, msg.n)
    if (counted === null) return
    for (const socket of this.ctx.getWebSockets())
      if (readAttachment(socket).role === 'tv')
        this.send(socket, { t: 'cheer', itemId, guestId, ...counted })
    if (this.cheersUnsaved) return
    this.cheersUnsaved = true
    setTimeout(() => {
      this.cheersUnsaved = false
      touch(party, Date.now())
      void this.commit()
    }, CHEERS_SAVED_MS)
  }

  /** Forwards a host's line-number tap straight to the TV without storing anything. */
  private alignVideoLyrics(
    ws: WebSocket,
    party: PartyState,
    actor: Actor,
    msg: Extract<ClientMessage, { t: 'videoLyrics' }>,
  ): void {
    if (actor.kind !== 'tv' && !isHost(party, actor.guestId)) {
      this.sendError(ws, 'not_allowed')
      return
    }
    const current = party.current
    if (current === null || current.media.kind !== 'youtube') return
    const itemId = text(msg.itemId)
    if (itemId !== '' && current.id !== itemId) return
    const recordId = readRecordId(msg.recordId)
    const align = readAlignLine(msg.align)
    if (recordId === undefined || align === undefined) return
    for (const socket of this.ctx.getWebSockets()) {
      if (readAttachment(socket).role === 'tv') {
        this.send(socket, {
          t: 'videoLyricsAlign',
          itemId: current.id,
          recordId,
          align,
        })
      }
    }
  }

  /** Someone pressed OK on this TV, its page left the front or came back, or
   * it has a song's original singer: what phones may say and offer. */
  private tvIs(
    ws: WebSocket,
    now: { ready: true } | { behind: boolean } | { originalOf: string },
  ): void {
    const tv = readAttachment(ws)
    if (tv.role !== 'tv') return
    ws.serializeAttachment({ ...tv, ...now } satisfies Attachment)
    this.broadcast()
  }

  private apply(
    party: PartyState,
    actor: Actor,
    msg: ClientMessage,
    ws: WebSocket,
  ): Outcome {
    const now = Date.now()
    switch (msg.t) {
      case 'have':
        setHeld(party, songIdList(msg.songIds, MAX_SONG_IDS), now)
        return { ok: true }
      case 'videos':
        return setVideos(party, actor, msg.play === true, text(msg.itemId), now)
      case 'remove':
        return removeItem(party, actor, text(msg.itemId), now)
      case 'playNext':
        return playNext(party, actor, text(msg.itemId))
      case 'move':
        return moveItem(party, actor, text(msg.itemId), Number(msg.by) || 0)
      case 'again':
        return singAgain(party, actor, text(msg.itemId), now)
      case 'skip':
        return skip(party, actor, text(msg.itemId))
      case 'pause':
        return setPaused(party, actor, true, msg.itemId)
      case 'resume':
        return setPaused(party, actor, false, msg.itemId)
      case 'original':
        return setOriginal(party, actor, msg)
      case 'layout':
        return setLayout(party, actor, {
          layout: msg.layout,
          scope: msg.scope,
          itemId: msg.itemId === undefined ? undefined : text(msg.itemId),
        })
      case 'videoLyrics':
        return setVideoLyrics(party, actor, {
          scope: msg.scope,
          itemId: msg.itemId === undefined ? undefined : text(msg.itemId),
          mode: msg.mode,
          recordId: msg.recordId,
          shiftMs: msg.shiftMs,
          shiftBy: msg.shiftBy,
        })
      case 'autoAdvance':
        return setAutoAdvance(party, actor, msg.on, now)
      case 'hold':
        return holdAfter(
          party,
          actor,
          msg.itemId === undefined ? undefined : text(msg.itemId),
        )
      case 'continue':
        return continueAfter(
          party,
          actor,
          msg.itemId === undefined ? undefined : text(msg.itemId),
        )
      case 'showPlayed': {
        if (actor.kind !== 'tv' && !isHost(party, actor.guestId))
          return { ok: false, error: 'not_allowed' }
        const tvs = this.presence().tvs
        if (tvs.length > 0 && !tvs.some((tv) => tv.after === true))
          return { ok: true }
        return showPlayed(party, actor, text(msg.itemId), now)
      }
      case 'ended': {
        const outcome = songEnded(
          party,
          actor,
          text(msg.itemId),
          scoreOf(msg.score),
          now,
          voiceOf(msg.voice),
        )
        // An older TV page doesn't draw or dismiss the room's between-songs
        // screen, so move straight on rather than stranding it on a free stage.
        const page = readAttachment(ws)
        if (
          outcome.ok &&
          page.role === 'tv' &&
          page.after !== true &&
          party.after !== undefined
        ) {
          continueAfter(party, actor)
        }
        return outcome
      }
      case 'failed':
        return songFailed(party, actor, text(msg.itemId), Number(msg.code) || 0)
      case 'rename':
        return actor.kind === 'guest'
          ? renameGuest(party, actor.guestId, text(msg.name, 100))
          : { ok: false, error: 'not_allowed' }
      case 'makeHost':
        return makeHost(party, actor, text(msg.guestId))
      case 'end':
        return endParty(party, actor)
      default:
        return { ok: false, error: 'bad_message' }
    }
  }

  private async hello(
    ws: WebSocket,
    party: PartyState,
    msg: Hello,
  ): Promise<void> {
    let attachment: Attachment
    const noVideos = party.wereRefused
    if (msg.role === 'tv') {
      if (!sameToken(text(msg.tvToken), party.tvToken)) {
        this.sendError(ws, 'bad_token')
        ws.close(4401, 'Bad token')
        return
      }
      attachment = {
        role: 'tv',
        ready: msg.ready === true,
        behind: msg.behind === true,
        receives: msg.receives === true,
        after: msg.after === true,
      }
      this.takeOver(ws, text(msg.page, 32))
      const now = Date.now()
      setHeld(party, songIdList(msg.songIds, MAX_SONG_IDS), now)
      setVideos(party, { kind: 'tv' }, msg.videos !== false, '', now)
      if (attachment.after !== true && party.after !== undefined) {
        continueAfter(party, { kind: 'tv' })
      }
    } else if (msg.role === 'guest') {
      const secret = text(msg.secret, 64)
      if (secret.length < 16) {
        this.sendError(ws, 'bad_message')
        return
      }
      const joined = joinGuest(
        party,
        secret,
        text(msg.name, 100),
        sameToken(text(msg.hostToken), party.hostToken),
      )
      if (!joined.ok) {
        this.sendError(ws, joined.error)
        ws.close(4403, 'Cannot join')
        return
      }
      attachment = {
        role: 'guest',
        guestId: joined.guest.id,
        songIds: songIdList(msg.songIds, MAX_PAGE_SONGS),
        ...(typeof msg.canMic === 'boolean' ? { canMic: msg.canMic } : {}),
      }
    } else {
      this.sendError(ws, 'bad_message')
      return
    }
    ws.serializeAttachment(attachment)
    this.send(ws, {
      t: 'welcome',
      api: this.env.APP_API,
      role: attachment.role,
      guestId: attachment.role === 'guest' ? attachment.guestId : null,
      noVideos: attachment.role === 'tv' && noVideos,
    })
    if (
      attachment.role === 'guest' &&
      isHost(party, attachment.guestId) &&
      this.tvLog.length > 0
    ) {
      this.send(ws, { t: 'log', lines: this.tvLog })
    }
    touch(party, Date.now())
    await this.commit()
  }

  /** One TV page has the party, the one that came last: each holds songs of its
   * own, and two would take them off each other's stage. */
  private takeOver(ws: WebSocket, page: string): void {
    for (const socket of this.ctx.getWebSockets()) {
      if (socket === ws || readAttachment(socket).role !== 'tv') continue
      socket.serializeAttachment({ role: 'pending' } satisfies Attachment)
      this.send(socket, { t: 'moved', page })
    }
  }

  /** Adds a song and answers the phone that asked. */
  private async add(
    ws: WebSocket,
    party: PartyState,
    actor: Actor,
    msg: Add,
  ): Promise<void> {
    const req = Number(msg.req) || 0
    const refuse = (error: ErrorCode): void => {
      this.send(ws, { t: 'result', req, ok: false, error })
    }
    if (actor.kind !== 'guest') {
      refuse('not_allowed')
      return
    }
    const song = await this.findSong(party, actor.guestId, msg)
    // The party may have ended or expired while YouTube answered.
    if (this.party !== party) return
    if (typeof song === 'string') {
      refuse(song)
      return
    }
    const outcome = addItem(party, actor.guestId, song, Date.now())
    if (!outcome.ok) {
      refuse(outcome.error)
      return
    }
    if (song.media.kind === 'phone') {
      const page = readAttachment(ws)
      const before = page.role === 'guest' ? (page.songIds ?? []) : []
      this.pageHas(ws, songIdList([...before, song.media.id], MAX_PAGE_SONGS))
    }
    touch(party, Date.now())
    // The queue first: until a phone has it, the song could be asked for again.
    await this.commit()
    this.send(ws, { t: 'result', req, ok: true, title: song.title })
  }

  private async findSong(
    party: PartyState,
    guestId: string,
    msg: Add,
  ): Promise<SongMeta | ErrorCode> {
    if (msg.t === 'addExample') return exampleMeta(text(msg.songId))
    if (msg.t === 'addPhone') {
      const tvs = this.presence().tvs
      if (tvs.length > 0 && !tvs.some((tv) => tv.receives === true))
        return 'no_receiver'
      return phoneMeta(msg.song)
    }
    return this.youTubeSong(party, guestId, text(msg.text, 600))
  }

  /** The song behind a YouTube link, or why it can't be sung. */
  private async youTubeSong(
    party: PartyState,
    guestId: string,
    link: string,
  ): Promise<SongMeta | ErrorCode> {
    const id = parseYouTubeVideoId(link)
    if (id === null) return 'bad_link'
    const media: Media = { kind: 'youtube', id }
    // Before the lookup, so a song that can't go in costs YouTube nothing.
    const allowed = checkCanAdd(party, guestId, media)
    if (!allowed.ok) return allowed.error
    const known = this.lookups.get(id)
    if (known === undefined && this.titleLookups.isOver(guestId, Date.now()))
      return 'rate_limited'
    const lookup = known ?? (await this.lookup(id))
    if (lookup.ok) return { media, title: lookup.title, by: lookup.channel }
    // If YouTube's lookup is down, the song still goes in; the TV decides.
    return lookup.reason === 'unavailable'
      ? { media, title: 'YouTube video', by: '' }
      : lookup.reason
  }

  private async lookup(videoId: string): Promise<VideoLookup> {
    const result = await lookupVideo(videoId)
    if (result.ok || result.reason !== 'unavailable') {
      if (this.lookups.size >= MAX_CACHED_LOOKUPS) this.lookups.clear()
      this.lookups.set(videoId, result)
    }
    return result
  }

  /** Saves the party and shows it to every screen. When the storage refuses,
   * the evening goes on from memory, until the next change is saved or the room
   * sleeps. A write that was taken and fails later doesn't come back here: the
   * runtime starts the room anew with what it last saved, and every page
   * connects again. */
  private async commit(): Promise<void> {
    const party = this.party
    if (party === null) return
    try {
      await this.save(party)
    } catch (error) {
      console.error(`party ${party.code} not saved: ${String(error)}`)
    }
    this.broadcast()
  }

  private async save(party: PartyState): Promise<void> {
    await this.ctx.storage.put(STATE_KEY, party)
    await this.scheduleAlarm(party, Date.now())
  }

  /** Keeps one Durable Object alarm for both the countdown between two songs
   * and the party's idle expiry. */
  private async scheduleAlarm(party: PartyState, now: number): Promise<void> {
    const current = await this.ctx.storage.getAlarm()
    if (party.status === 'ended') {
      await this.ctx.storage.setAlarm(now + ENDED_GRACE_MS)
      return
    }
    if (party.after?.kind === 'counting' && party.after.endsAt !== undefined) {
      if (current !== party.after.endsAt) {
        await this.ctx.storage.setAlarm(party.after.endsAt)
      }
      return
    }
    const idleAt = party.lastActiveAt + IDLE_EXPIRY_MS
    if (current === null || current < idleAt - 60_000) {
      await this.ctx.storage.setAlarm(idleAt)
    }
  }

  /** Who is connected right now, read from the open sockets. */
  private presence(leaving?: WebSocket): Presence & {
    sockets: WebSocket[]
    tvs: Extract<Attachment, { role: 'tv' }>[]
  } {
    const sockets = this.ctx.getWebSockets().filter((ws) => ws !== leaving)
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
      originalOf: tvs.find((tv) => tv.originalOf !== undefined)?.originalOf,
      online: new Set(guests.map((page) => page.guestId)),
      canMic: new Set(
        guests
          .filter((page) => page.canMic !== false)
          .map((page) => page.guestId),
      ),
      sendable: new Set(guests.flatMap((page) => page.songIds ?? [])),
    }
  }

  /** Sends the public state to every joined screen. */
  private broadcast(leaving?: WebSocket): void {
    const party = this.party
    if (party === null) return
    const presence = this.presence(leaving)
    const { sockets } = presence
    const message: ServerMessage = {
      t: 'state',
      s: toPublicState(party, presence),
    }
    const frame = JSON.stringify(message)
    for (const ws of sockets) {
      if (readAttachment(ws).role === 'pending') continue
      try {
        ws.send(frame)
      } catch {
        // A socket that is closing; its close handler broadcasts again.
      }
    }
  }

  private send(ws: WebSocket, message: ServerMessage): void {
    try {
      ws.send(JSON.stringify(message))
    } catch {
      // Closing.
    }
  }

  private sendError(ws: WebSocket, error: ErrorCode): void {
    this.send(ws, { t: 'error', error })
  }
}
