// ============================================================
// GameRoom — one SQLite Durable Object per party game session
// ============================================================
//
// Uses the WebSocket Hibernation API so idle rooms cost zero duration, wakes
// on phase timers via Durable Object alarms, and sends recipient-tailored
// state so secret debate personas never cross the wire to anyone else.

import { DurableObject } from 'cloudflare:workers'
import type { PartyPackQuizItem } from '../../../src/lib/party-game-packs'
import { PARTY_PACK_TEXT_LIMITS } from '../../../src/lib/party-game-packs'
import { WindowLimit } from '../../party-shared/src/limits'
import type { TallyMoment } from '../../party-shared/src/play-tally'
import { sameToken } from '../../party-shared/src/room-codes'
import { countPlay } from '../../party-shared/src/tell-analytics'
import type { PartyThemeId } from '../../party-shared/src/themes'
import { DEFAULT_PARTY_THEME, isPartyThemeId, } from '../../party-shared/src/themes'
import { CONTENT_LIMITS } from '../games/content-sources'
import type { ReactionKind } from '../games/debate/types'
import type { CustomQuizQuestionKind } from '../games/quiz/types'
import type { PlayableGameId } from '../games/registry'
import type { GamesEnv } from './env'
import type { GamesLocale } from './i18n'
import { DEFAULT_GAMES_LOCALE, isGamesLocale } from './i18n'
import { fetchLiveGamePacks, fetchLiveGamePacksResult } from './live-packs'
import { executeLoadOfficialPack, executeStartGame } from './live-packs-room'
import type { GamesClientMessage, GamesErrorCode, GamesServerMessage, } from './protocol'
import type { GameRoomState, RoomActor, RoomOutcome, RoomPresence, } from './room-core'
import { activeRoomAlarmAt, addRoomCustomPrompt, addRoomCustomQuizQuestion, clearRoomCustomDebateCollection, clearRoomCustomQuizCollection, createGameRoomState, endRoom, handleDebateAction, handleQuizAction, handleRoomPresenceChange, isPlayableGame, joinPlayer, loadRoomCustomDebateCollection, loadRoomCustomQuizCollection, makePlayerHost, playAgainRoom, putRoomCustomDebateCollection, putRoomCustomQuizCollection, removeRoomCustomPrompt, removeRoomCustomQuizQuestion, renamePlayer, resetSeenHistory, selectGame, setRoomLocale, setRoomPlayerFlavor, setRoomPlayerTeam, setRoomTheme, startRoomGame, tickRoomTimer, toggleRoomScoreboard, toRecipientState, touchRoom, updateDebateConfig, updateQuizConfig, } from './room-core'
import type { StoredRoom } from './room-freshness'
import { reviveRoom } from './room-freshness'
import { tallyRoom } from './room-tally'

const STATE_KEY = 'game_room'
const IDLE_EXPIRY_MS = 6 * 60 * 60 * 1000
const ENDED_GRACE_MS = 60 * 1000
const MAX_SOCKETS = 80
const MAX_MESSAGE_BYTES = 393_216
const MAX_MESSAGES = 45
const MESSAGE_WINDOW_MS = 10_000
const MAX_REACTIONS = 12
const REACTION_WINDOW_MS = 5_000
/** Fits `live:<slug>:<item id>`, the longest id an item can have. */
const MAX_ITEM_ID_LENGTH = 160

type Attachment =
  | { role: 'pending' }
  | { role: 'tv'; ready: boolean }
  | { role: 'guest'; guestId: string; page: string }

function readAttachment(ws: WebSocket): Attachment {
  const raw = ws.deserializeAttachment() as Partial<Attachment> | null
  if (raw?.role === 'tv') return { role: 'tv', ready: raw.ready === true }
  if (raw?.role === 'guest' && typeof raw.guestId === 'string') {
    return { role: 'guest', guestId: raw.guestId, page: text(raw.page, 32) }
  }
  return { role: 'pending' }
}

function actorOf(att: Attachment): RoomActor | null {
  if (att.role === 'tv') return { kind: 'tv' }
  if (att.role === 'guest') return { kind: 'guest', guestId: att.guestId }
  return null
}

function text(value: unknown, max = 200): string {
  return typeof value === 'string' ? value.slice(0, max) : ''
}

function collectionIdOf(msg: { collectionId?: unknown }): string {
  return text(msg.collectionId, CONTENT_LIMITS.maxSourceIdLength)
}

function isReaction(raw: unknown): raw is ReactionKind {
  return raw === 'applause' || raw === 'fire' || raw === 'nonsense'
}

export class GameRoom extends DurableObject<GamesEnv> {
  private room: GameRoomState | null = null
  private readonly messages = new WindowLimit<WebSocket>(
    MAX_MESSAGES,
    MESSAGE_WINDOW_MS,
  )
  private readonly reactions = new WindowLimit<string>(
    MAX_REACTIONS,
    REACTION_WINDOW_MS,
  )

  constructor(ctx: DurableObjectState, env: GamesEnv) {
    super(ctx, env)
    this.ctx.setWebSocketAutoResponse(
      new WebSocketRequestResponsePair('ping', 'pong'),
    )
    void this.ctx.blockConcurrencyWhile(async () => {
      const stored = await this.ctx.storage.get<StoredRoom>(STATE_KEY)
      this.room = stored === undefined ? null : reviveRoom(stored)
    })
  }

  private async handleCreate(request: Request): Promise<Response> {
    if (this.room !== null) {
      return Response.json({ error: 'exists' }, { status: 409 })
    }
    const body = (await request.json()) as {
      code: string
      hostToken: string
      tvToken: string
      gameId?: PlayableGameId
      theme?: PartyThemeId
      locale?: GamesLocale
      contentPack?: GamesLocale
    }
    const gameId: PlayableGameId = isPlayableGame(body.gameId)
      ? body.gameId
      : 'debate'
    const theme: PartyThemeId = isPartyThemeId(body.theme)
      ? body.theme
      : DEFAULT_PARTY_THEME
    const dev = this.env.GAMES_DEV_FEATURES === '1'
    const locale: GamesLocale =
      dev && isGamesLocale(body.locale) ? body.locale : DEFAULT_GAMES_LOCALE
    const contentPack: GamesLocale =
      dev && isGamesLocale(body.contentPack) ? body.contentPack : locale
    this.room = createGameRoomState(
      body.code,
      body.hostToken,
      body.tvToken,
      gameId,
      Date.now(),
      theme,
      locale,
      contentPack,
    )
    this.count()
    await this.save(this.room, null)
    return Response.json({ ok: true, gameId }, { status: 201 })
  }

  override async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url)
    if (url.pathname === '/create' && request.method === 'POST') {
      return this.handleCreate(request)
    }

    const room = this.room
    if (room === null || room.phase === 'ended') {
      return Response.json({ error: 'no_room' }, { status: 404 })
    }
    if (url.pathname === '/info') {
      return Response.json({
        code: room.code,
        gameId: room.gameId,
        phase: room.phase,
        playerCount: room.players.length,
      })
    }
    if (url.pathname === '/ws') {
      if (request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') {
        return new Response('Expected a WebSocket', { status: 426 })
      }
      if (this.openSockets().length >= MAX_SOCKETS) {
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
    const msg = this.parse(ws, raw)
    if (msg === null) return
    const room = this.room
    if (room === null) {
      ws.close(4404, 'No room')
      return
    }
    if (room.phase === 'ended') {
      this.sendError(ws, 'ended')
      ws.close(4410, 'Room ended')
      return
    }
    if (msg.t === 'hello') {
      await this.hello(ws, room, msg)
      return
    }
    const actor = actorOf(readAttachment(ws))
    if (actor === null) {
      this.sendError(ws, 'not_joined')
      return
    }
    if (msg.t === 'ready') {
      const att = readAttachment(ws)
      if (att.role === 'tv') {
        ws.serializeAttachment({ role: 'tv', ready: true } satisfies Attachment)
        this.broadcast()
      }
      return
    }
    if (msg.t === 'react') {
      this.relayReaction(room, actor, msg.kind)
      return
    }
    const outcome =
      msg.t === 'loadOfficialPack'
        ? await this.handleLoadOfficialPack(actor, msg)
        : msg.t === 'startGame'
          ? await this.handleStartGame(actor)
          : this.apply(room, actor, msg)
    if (!outcome.ok) {
      this.sendError(ws, outcome.error)
      return
    }
    const latestRoom = this.room
    if (latestRoom === null) return
    touchRoom(latestRoom, Date.now())
    if (msg.t === 'startGame') this.count('start')
    await this.commit(outcome.nextAlarmAt)
  }

  private async onSocketGone(ws: WebSocket): Promise<void> {
    const room = this.room
    if (room !== null && room.phase !== 'ended') {
      const now = Date.now()
      const res = handleRoomPresenceChange(room, this.presence(ws).online, now)
      const mustSave = this.count('look', ws)
      if (res.changed || mustSave) {
        try {
          await this.save(room, res.nextAlarmAt)
        } catch (error) {
          console.error(`game room ${room.code} not saved: ${String(error)}`)
        }
      }
    }
    this.broadcast(ws)
  }

  override async webSocketClose(ws: WebSocket, code: number): Promise<void> {
    this.messages.forget(ws)
    const closeCode =
      code === 1000 || (code >= 3000 && code <= 4999) ? code : 1000
    try {
      ws.close(closeCode, 'Bye')
    } catch {
      // Already closed.
    }
    await this.onSocketGone(ws)
  }

  override async webSocketError(ws: WebSocket): Promise<void> {
    this.messages.forget(ws)
    await this.onSocketGone(ws)
  }

  override async alarm(): Promise<void> {
    const room = this.room
    const now = Date.now()
    if (room === null) return

    if (room.phase === 'ended' || now - room.lastActiveAt >= IDLE_EXPIRY_MS) {
      this.count('close')
      for (const ws of this.ctx.getWebSockets()) {
        try {
          ws.close(4410, 'Game over')
        } catch {
          // Closing.
        }
      }
      this.room = null
      await this.ctx.storage.deleteAlarm()
      await this.ctx.storage.deleteAll()
      return
    }

    const presence = this.presence()
    const ticked = tickRoomTimer(room, presence.online, now)
    if (ticked.changed) {
      touchRoom(room, now)
      await this.commit(ticked.nextAlarmAt)
      return
    }
    await this.scheduleAlarm(room, ticked.nextAlarmAt)
  }

  private parse(
    ws: WebSocket,
    raw: string | ArrayBuffer,
  ): GamesClientMessage | null {
    if (typeof raw !== 'string' || raw.length > MAX_MESSAGE_BYTES) {
      this.sendError(ws, 'bad_message')
      return null
    }
    if (this.messages.isOver(ws, Date.now())) {
      this.sendError(ws, 'rate_limited')
      return null
    }
    try {
      const parsed = JSON.parse(raw) as Partial<GamesClientMessage>
      if (
        parsed === null ||
        typeof parsed !== 'object' ||
        typeof parsed.t !== 'string'
      ) {
        this.sendError(ws, 'bad_message')
        return null
      }
      return parsed as GamesClientMessage
    } catch {
      this.sendError(ws, 'bad_message')
      return null
    }
  }

  private async hello(
    ws: WebSocket,
    room: GameRoomState,
    msg: Extract<GamesClientMessage, { t: 'hello' }>,
  ): Promise<void> {
    let att: Attachment
    if (msg.role === 'tv') {
      if (!sameToken(text(msg.tvToken, 64), room.tvToken)) {
        this.sendError(ws, 'bad_token')
        ws.close(4401, 'Bad token')
        return
      }
      att = { role: 'tv', ready: msg.ready === true }
      this.takeOverTv(ws, text(msg.page, 32))
    } else if (msg.role === 'guest') {
      const secret = text(msg.secret, 64)
      if (secret.length < 16) {
        this.sendError(ws, 'bad_message')
        return
      }
      const joined = joinPlayer(
        room,
        secret,
        text(msg.name, 100),
        sameToken(text(msg.hostToken, 64), room.hostToken),
      )
      if (!joined.ok) {
        this.sendError(ws, joined.error)
        ws.close(4403, 'Cannot join')
        return
      }
      const page = text(msg.page, 32)
      att = { role: 'guest', guestId: joined.player.id, page }
      if (page !== '') this.retireOlder(ws, joined.player.id, page)
    } else {
      this.sendError(ws, 'bad_message')
      return
    }
    ws.serializeAttachment(att)
    this.send(ws, {
      t: 'welcome',
      role: att.role,
      guestId: att.role === 'guest' ? att.guestId : null,
      api: this.env.APP_API ?? '',
      devFeatures: this.env.GAMES_DEV_FEATURES === '1',
    })
    const now = Date.now()
    touchRoom(room, now)
    const { online } = this.presence()
    await this.commit(handleRoomPresenceChange(room, online, now).nextAlarmAt)
  }

  private activePhaseEndsAt(room: GameRoomState): number | null {
    return activeRoomAlarmAt(room, Date.now())
  }

  /** A phone that comes back opens a new connection, while its old one can look
   * open from here for minutes. That one speaks for nobody any more. */
  private retireOlder(ws: WebSocket, guestId: string, page: string): void {
    for (const socket of this.ctx.getWebSockets()) {
      const att = readAttachment(socket)
      if (socket === ws || att.role !== 'guest') continue
      if (att.guestId !== guestId || att.page !== page) continue
      socket.serializeAttachment({ role: 'pending' } satisfies Attachment)
      try {
        socket.close(4409, 'Replaced')
      } catch {
        // Already closing.
      }
    }
  }

  /** The runtime also lists the ones this side closed, until the other side
   * answers. A dead phone never does. */
  private openSockets(): WebSocket[] {
    return this.ctx.getWebSockets().filter((ws) => ws.readyState === 1)
  }

  private takeOverTv(ws: WebSocket, page: string): void {
    for (const socket of this.ctx.getWebSockets()) {
      if (socket === ws || readAttachment(socket).role !== 'tv') continue
      socket.serializeAttachment({ role: 'pending' } satisfies Attachment)
      this.send(socket, { t: 'moved', page })
    }
  }

  private relayReaction(
    room: GameRoomState,
    actor: RoomActor,
    kind: ReactionKind,
  ): void {
    if (actor.kind !== 'guest' || !isReaction(kind)) return
    if (this.reactions.isOver(actor.guestId, Date.now())) return
    const player = room.players.find((p) => p.id === actor.guestId)
    if (player === undefined) return
    const payload: GamesServerMessage = {
      t: 'react',
      guestId: player.id,
      guestName: player.name,
      kind,
    }
    for (const socket of this.ctx.getWebSockets()) {
      if (readAttachment(socket).role === 'tv') this.send(socket, payload)
    }
  }

  private guestOnly(
    actor: RoomActor,
    fn: (guestId: string) => RoomOutcome,
  ): RoomOutcome {
    return actor.kind === 'guest'
      ? fn(actor.guestId)
      : { ok: false, error: 'not_allowed' }
  }

  private devOnly(fn: () => RoomOutcome): RoomOutcome {
    return this.env.GAMES_DEV_FEATURES === '1'
      ? fn()
      : { ok: false, error: 'not_allowed' }
  }

  private async handleLoadOfficialPack(
    actor: RoomActor,
    msg: Extract<GamesClientMessage, { t: 'loadOfficialPack' }>,
  ): Promise<RoomOutcome> {
    const api = this.env.APP_API ?? ''
    return executeLoadOfficialPack({
      getRoom: () => this.room,
      actor,
      packId: text(msg.packId, 80),
      customOnly: msg.customOnly === true,
      hasApi: api !== '',
      fetchPacks: (forceRefresh) => fetchLiveGamePacks(api, { forceRefresh }),
      parseQuizItem: (raw: PartyPackQuizItem) => this.parseCustomQuizInput(raw),
    })
  }

  private async handleStartGame(actor: RoomActor): Promise<RoomOutcome> {
    const api = this.env.APP_API ?? ''
    return executeStartGame({
      getRoom: () => this.room,
      actor,
      hasApi: api !== '',
      fetchPacks: async (forceRefresh) => {
        const read = await fetchLiveGamePacksResult(api, { forceRefresh })
        // An outage may still leave usable cached packs, but not a fresh answer.
        if (!read.ok && (forceRefresh || read.packs.length === 0)) {
          throw new Error('official packs unavailable')
        }
        return read.packs
      },
      getOnline: () => this.presence().online,
      now: () => Date.now(),
    })
  }

  private apply(
    room: GameRoomState,
    actor: RoomActor,
    msg: GamesClientMessage,
  ): RoomOutcome {
    const online = this.presence().online
    const now = Date.now()
    switch (msg.t) {
      case 'rename':
        return this.guestOnly(actor, (id) =>
          renamePlayer(room, id, text(msg.name, 100)),
        )
      case 'setFlavor':
        return this.guestOnly(actor, (id) =>
          setRoomPlayerFlavor(room, id, msg.flavorId),
        )
      case 'setTeam':
        return this.guestOnly(actor, (id) =>
          setRoomPlayerTeam(room, id, msg.teamId),
        )
      case 'makeHost':
        return makePlayerHost(room, actor, text(msg.guestId, 32))
      case 'setTheme':
        return setRoomTheme(room, actor, msg.theme)
      case 'setRoomLocale':
        return this.devOnly(() =>
          setRoomLocale(room, actor, msg.locale, msg.contentPack),
        )
      case 'selectGame':
        return isPlayableGame(msg.gameId)
          ? selectGame(room, actor, msg.gameId)
          : { ok: false, error: 'bad_message' }
      case 'configDebate':
        return updateDebateConfig(room, actor, msg.patch ?? {})
      case 'addCustomPrompt':
        return addRoomCustomPrompt(
          room,
          actor,
          text(msg.statement, PARTY_PACK_TEXT_LIMITS.debateStatement),
          text(msg.stanceA, PARTY_PACK_TEXT_LIMITS.debateStance),
          text(msg.stanceB, PARTY_PACK_TEXT_LIMITS.debateStance),
          Array.isArray(msg.hintsA)
            ? msg.hintsA.map((h) => text(h, PARTY_PACK_TEXT_LIMITS.debateHint))
            : undefined,
          Array.isArray(msg.hintsB)
            ? msg.hintsB.map((h) => text(h, PARTY_PACK_TEXT_LIMITS.debateHint))
            : undefined,
        )
      case 'loadCustomDebateCollection':
        return this.devOnly(() => {
          const title = text(msg.title, PARTY_PACK_TEXT_LIMITS.title)
          const prompts = Array.isArray(msg.prompts) ? msg.prompts : []
          return msg.collectionId === undefined
            ? loadRoomCustomDebateCollection(
                room,
                actor,
                title,
                prompts,
                msg.customOnly === true,
              )
            : putRoomCustomDebateCollection(
                room,
                actor,
                { id: collectionIdOf(msg), title },
                prompts,
              )
        })
      case 'clearCustomDebateCollection':
        return clearRoomCustomDebateCollection(
          room,
          actor,
          msg.collectionId === undefined ? undefined : collectionIdOf(msg),
        )
      case 'removeCustomPrompt':
        return removeRoomCustomPrompt(
          room,
          actor,
          text(msg.promptId, MAX_ITEM_ID_LENGTH),
        )
      case 'configQuiz':
        return updateQuizConfig(room, actor, msg.patch ?? {})
      case 'addCustomQuizQuestion':
        return addRoomCustomQuizQuestion(
          room,
          actor,
          this.parseCustomQuizInput(msg),
        )
      case 'loadCustomQuizCollection':
        return this.devOnly(() => {
          const title = text(msg.title, PARTY_PACK_TEXT_LIMITS.title)
          const questions = Array.isArray(msg.questions)
            ? msg.questions.map((q) => this.parseCustomQuizInput(q))
            : []
          return msg.collectionId === undefined
            ? loadRoomCustomQuizCollection(
                room,
                actor,
                title,
                questions,
                msg.customOnly === true,
              )
            : putRoomCustomQuizCollection(
                room,
                actor,
                { id: collectionIdOf(msg), title },
                questions,
              )
        })
      case 'clearCustomQuizCollection':
        return clearRoomCustomQuizCollection(
          room,
          actor,
          msg.collectionId === undefined ? undefined : collectionIdOf(msg),
        )
      case 'removeCustomQuizQuestion':
        return removeRoomCustomQuizQuestion(
          room,
          actor,
          text(msg.questionId, MAX_ITEM_ID_LENGTH),
        )
      case 'startGame':
        return startRoomGame(room, actor, online, Math.random, now)
      case 'debate':
        return handleDebateAction(room, actor, msg.action, online, now)
      case 'quiz':
        return handleQuizAction(room, actor, msg.action, online, now)
      case 'toggleScoreboard':
        return toggleRoomScoreboard(
          room,
          actor,
          typeof msg.open === 'boolean' ? msg.open : undefined,
        )
      case 'reset_seen_history':
        return resetSeenHistory(room, actor)
      case 'playAgain':
        return playAgainRoom(room, actor)
      case 'end':
        return endRoom(room, actor)
      default:
        return { ok: false, error: 'bad_message' }
    }
  }

  private parseCustomQuizInput(raw: {
    kind?: unknown
    prompt?: unknown
    options?: unknown
    correctIndex?: unknown
    answerText?: unknown
    answer?: unknown
    unit?: unknown
    min?: unknown
    max?: unknown
    hint?: unknown
    explanation?: unknown
  }) {
    const kind: CustomQuizQuestionKind =
      raw.kind === 'type' || raw.kind === 'two_lies' || raw.kind === 'estimate'
        ? raw.kind
        : 'choice'
    return {
      kind,
      prompt: text(raw.prompt, PARTY_PACK_TEXT_LIMITS.quizPrompt),
      options: Array.isArray(raw.options)
        ? raw.options.map((o) => text(o, PARTY_PACK_TEXT_LIMITS.quizOption))
        : undefined,
      correctIndex:
        typeof raw.correctIndex === 'number' ? raw.correctIndex : undefined,
      answerText: text(raw.answerText, PARTY_PACK_TEXT_LIMITS.quizAnswerText),
      answer: typeof raw.answer === 'number' ? raw.answer : undefined,
      unit: text(raw.unit, PARTY_PACK_TEXT_LIMITS.quizUnit),
      min: typeof raw.min === 'number' ? raw.min : undefined,
      max: typeof raw.max === 'number' ? raw.max : undefined,
      hint: text(raw.hint, PARTY_PACK_TEXT_LIMITS.quizHint),
      explanation: text(
        raw.explanation,
        PARTY_PACK_TEXT_LIMITS.quizExplanation,
      ),
    }
  }

  /** Counts what is played here, never who plays (room-tally.ts). True when
   * the room has to be saved for it. */
  private count(moment: TallyMoment = 'look', leaving?: WebSocket): boolean {
    const room = this.room
    if (room === null) return false
    return countPlay(this.ctx, this.env.PARTY_ANALYTICS, room, () =>
      tallyRoom(room, this.presence(leaving).online.size, Date.now(), moment),
    )
  }

  private async commit(phaseAlarmAt?: number | null): Promise<void> {
    const room = this.room
    if (room === null) return
    this.count()
    const targetAlarm =
      phaseAlarmAt !== undefined ? phaseAlarmAt : this.activePhaseEndsAt(room)
    try {
      await this.save(room, targetAlarm)
    } catch (error) {
      console.error(`game room ${room.code} not saved: ${String(error)}`)
    }
    this.broadcast()
  }

  private async save(
    room: GameRoomState,
    phaseAlarmAt: number | null,
  ): Promise<void> {
    await this.ctx.storage.put(STATE_KEY, room)
    await this.scheduleAlarm(room, phaseAlarmAt)
  }

  private async scheduleAlarm(
    room: GameRoomState,
    phaseAlarmAt: number | null,
  ): Promise<void> {
    if (room.phase === 'ended') {
      await this.ctx.storage.setAlarm(Date.now() + ENDED_GRACE_MS)
      return
    }
    const idleAt = room.lastActiveAt + IDLE_EXPIRY_MS
    const nextAt =
      phaseAlarmAt !== null ? Math.min(phaseAlarmAt, idleAt) : idleAt
    await this.ctx.storage.setAlarm(nextAt)
  }

  private presence(leaving?: WebSocket): RoomPresence & {
    sockets: WebSocket[]
  } {
    const sockets = this.ctx.getWebSockets().filter((ws) => ws !== leaving)
    const atts = sockets.map(readAttachment)
    const tvs = atts.filter((a) => a.role === 'tv')
    const guests = atts.filter((a) => a.role === 'guest')
    return {
      sockets,
      tvOnline: tvs.length > 0,
      tvReady: tvs.some((tv) => tv.ready),
      online: new Set(guests.map((g) => g.guestId)),
    }
  }

  /** Sends each connected screen its own redacted state view. */
  private broadcast(leaving?: WebSocket): void {
    const room = this.room
    if (room === null) return
    const presence = this.presence(leaving)
    let tvFrame: string | null = null
    for (const ws of presence.sockets) {
      const att = readAttachment(ws)
      if (att.role === 'pending') continue
      try {
        if (att.role === 'tv') {
          if (tvFrame === null) {
            tvFrame = JSON.stringify({
              t: 'state',
              s: toRecipientState(room, presence, null),
            } satisfies GamesServerMessage)
          }
          ws.send(tvFrame)
        } else {
          const msg: GamesServerMessage = {
            t: 'state',
            s: toRecipientState(room, presence, att.guestId),
          }
          ws.send(JSON.stringify(msg))
        }
      } catch {
        // Closing socket.
      }
    }
  }

  private send(ws: WebSocket, message: GamesServerMessage): void {
    try {
      ws.send(JSON.stringify(message))
    } catch {
      // Closing.
    }
  }

  private sendError(ws: WebSocket, error: GamesErrorCode): void {
    this.send(ws, { t: 'error', error })
  }
}
