// ============================================================
// Party room — one Durable Object per karaoke party
// ============================================================
//
// Holds one party's queue and fans every change out to the TV and the
// phones. It uses the WebSocket Hibernation API like the Jam room, so a
// party between songs bills no duration: the object sleeps, and keep-alive
// pings are answered by the runtime without waking it. It keeps no timers
// and no outgoing sockets, which would keep it awake. Only the party state
// is stored; no audio or video ever passes through.

import { DurableObject } from 'cloudflare:workers'
import type { PartyEnv } from './env'
import { exampleSong } from './example-songs'
import { WindowLimit } from './limits'
import type { VideoLookup } from './oembed'
import { lookupVideo } from './oembed'
import type { Actor, Outcome, PartyState, SongMeta } from './party-core'
import { addItem, checkCanAdd, createParty, endParty, isHost, joinGuest, makeHost, moveItem, playNext, removeItem, renameGuest, setPaused, singAgain, skip, songEnded, songFailed, toPublicState, touch, } from './party-core'
import type { ClientMessage, ErrorCode, LogLine, Media, ServerMessage, } from './protocol'
import { parseYouTubeVideoId } from './youtube-id'

type Attachment =
  | { role: 'pending' }
  | { role: 'tv'; ready?: boolean }
  | { role: 'guest'; guestId: string }

type Hello = Extract<ClientMessage, { t: 'hello' }>
type Add = Extract<ClientMessage, { t: 'add' | 'addExample' }>

const STATE_KEY = 'party'
/** A party nobody touched for this long is deleted. */
const IDLE_EXPIRY_MS = 6 * 60 * 60 * 1000
/** After "End party", long enough for every screen to hear it. */
const ENDED_GRACE_MS = 60 * 1000
const MAX_FRAME_CHARS = 4096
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

function text(value: unknown, max = 200): string {
  return typeof value === 'string' ? value.slice(0, max) : ''
}

function sameToken(given: string, expected: string): boolean {
  if (given.length !== expected.length || expected === '') return false
  let diff = 0
  for (let i = 0; i < given.length; i += 1) {
    diff |= given.charCodeAt(i) ^ expected.charCodeAt(i)
  }
  return diff === 0
}

function readAttachment(ws: WebSocket): Attachment {
  return (
    (ws.deserializeAttachment() as Attachment | null) ?? { role: 'pending' }
  )
}

function actorOf(attachment: Attachment): Actor | null {
  if (attachment.role === 'tv') return { kind: 'tv' }
  if (attachment.role === 'guest') {
    return { kind: 'guest', guestId: attachment.guestId }
  }
  return null
}

function exampleMeta(songId: string): SongMeta | ErrorCode {
  const song = exampleSong(songId)
  if (song === null) return 'no_song'
  return {
    media: { kind: 'example', id: song.id },
    title: song.title,
    by: `${song.artist} · ${song.license}`,
  }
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
  private tvLog: LogLine[] = []
  private readonly lookups = new Map<string, VideoLookup>()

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
      await this.commit()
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
    if (typeof raw !== 'string' || raw.length > MAX_FRAME_CHARS) {
      this.sendError(ws, 'bad_message')
      return
    }
    if (this.messages.isOver(ws, Date.now())) {
      this.sendError(ws, 'rate_limited')
      return
    }
    let msg: ClientMessage
    try {
      msg = JSON.parse(raw) as ClientMessage
    } catch {
      this.sendError(ws, 'bad_message')
      return
    }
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
    if (actor === null) {
      this.sendError(ws, 'not_joined')
      return
    }
    if (msg.t === 'log') {
      if (actor.kind === 'tv') this.relayLog(party, text(msg.text, 400))
      return
    }
    if (msg.t === 'ready') {
      // OK was pressed on this TV, so phones may say the song is on.
      if (actor.kind === 'tv') {
        ws.serializeAttachment({ role: 'tv', ready: true } satisfies Attachment)
        this.broadcast()
      }
      return
    }
    if (msg.t === 'add' || msg.t === 'addExample') {
      await this.add(ws, party, actor, msg)
      return
    }
    const outcome = this.apply(party, actor, msg)
    if (!outcome.ok) {
      this.sendError(ws, outcome.error)
      return
    }
    touch(party, Date.now())
    await this.commit()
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
    if (
      party !== null &&
      party.status === 'open' &&
      now - party.lastActiveAt < IDLE_EXPIRY_MS
    ) {
      await this.ctx.storage.setAlarm(party.lastActiveAt + IDLE_EXPIRY_MS)
      return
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

  private apply(party: PartyState, actor: Actor, msg: ClientMessage): Outcome {
    switch (msg.t) {
      case 'remove':
        return removeItem(party, actor, text(msg.itemId))
      case 'playNext':
        return playNext(party, actor, text(msg.itemId))
      case 'move':
        return moveItem(party, actor, text(msg.itemId), Number(msg.by) || 0)
      case 'again':
        return singAgain(party, actor, text(msg.itemId), Date.now())
      case 'skip':
        return skip(party, actor, text(msg.itemId))
      case 'pause':
        return setPaused(party, actor, true)
      case 'resume':
        return setPaused(party, actor, false)
      case 'ended':
        return songEnded(party, actor, text(msg.itemId))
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
    if (msg.role === 'tv') {
      if (!sameToken(text(msg.tvToken), party.tvToken)) {
        this.sendError(ws, 'bad_token')
        ws.close(4401, 'Bad token')
        return
      }
      attachment = { role: 'tv', ready: msg.ready === true }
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
      attachment = { role: 'guest', guestId: joined.guest.id }
    } else {
      this.sendError(ws, 'bad_message')
      return
    }
    ws.serializeAttachment(attachment)
    this.send(ws, {
      t: 'welcome',
      role: attachment.role,
      guestId: attachment.role === 'guest' ? attachment.guestId : null,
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
    this.send(ws, { t: 'result', req, ok: true, title: song.title })
    touch(party, Date.now())
    await this.commit()
  }

  private async findSong(
    party: PartyState,
    guestId: string,
    msg: Add,
  ): Promise<SongMeta | ErrorCode> {
    if (msg.t === 'addExample') return exampleMeta(text(msg.songId))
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

  private async commit(): Promise<void> {
    const party = this.party
    if (party === null) return
    await this.ctx.storage.put(STATE_KEY, party)
    if (party.status === 'ended') {
      await this.ctx.storage.setAlarm(Date.now() + ENDED_GRACE_MS)
    } else if ((await this.ctx.storage.getAlarm()) === null) {
      await this.ctx.storage.setAlarm(party.lastActiveAt + IDLE_EXPIRY_MS)
    }
    this.broadcast()
  }

  /** Sends the public state to every joined screen. */
  private broadcast(leaving?: WebSocket): void {
    const party = this.party
    if (party === null) return
    const sockets = this.ctx.getWebSockets().filter((ws) => ws !== leaving)
    let tvOnline = false
    let tvReady = false
    const online = new Set<string>()
    for (const ws of sockets) {
      const attachment = readAttachment(ws)
      if (attachment.role === 'tv') {
        tvOnline = true
        if (attachment.ready === true) tvReady = true
      } else if (attachment.role === 'guest') {
        online.add(attachment.guestId)
      }
    }
    const message: ServerMessage = {
      t: 'state',
      s: toPublicState(party, { tvOnline, tvReady, online }),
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
