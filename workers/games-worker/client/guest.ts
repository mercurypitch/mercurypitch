// ============================================================
// Party Games phone controller — QR join, name, host setup & live play
// ============================================================

import { byId, escapeHtml, formatCode, randomHex, setText, store, } from '../../party-shared/client/dom'
import { canScanQr, openQrScanner } from '../../party-shared/client/qr-scan'
import type { LiveRecentRoom } from '../../party-shared/client/recent-rooms'
import { forgetRecentRoom, probeLiveRecentRooms, rememberRecentRoom, renderRecentRoomsHtml, } from '../../party-shared/client/recent-rooms'
import { resolveRoomJoin } from '../../party-shared/client/room-lookup'
import type { RoomConnection } from '../../party-shared/client/socket'
import { connectRoom } from '../../party-shared/client/socket'
import { applyPartyTheme, bindTapTooltips, initPartyTheme, mountThemeSwitcher, } from '../../party-shared/client/themes'
import type { PartyThemeId } from '../../party-shared/src/themes'
import type { GamesLocale } from '../src/i18n'
import { copyForLocale, errorTextForLocale } from '../src/i18n'
import type { GamesClientMessage, GamesErrorCode, GamesServerMessage, PublicPlayer, PublicRoomState, } from '../src/protocol'
import { readGamesPrefs } from './games-runtime'
import type { GamesSettingsHandle } from './games-settings'
import { mountGamesGuideAndSettings } from './games-settings'
import { handleDebateConfigClick, handleDebatePlayClick, handleQuizConfigClick, handleQuizPlayClick, } from './guest-actions'
import { qrCopyForLocale, renderGameSwitchBarHtml, renderPlayersFoldHtml, renderPlayerStripHtml, renderRoomBodyWithFolds, } from './guest-chrome'
import { refreshHostCollections, setCollectionsUpdateHandler, } from './guest-collections'
import { renderDebatePhone, renderScoreboardPhone } from './guest-debate'
import { renderDebateHostLobby } from './guest-debate-setup'
import { dropPendingSelection, handlePackPickerChange, handlePackPickerClick, hostContentOf, settlePendingSelection, withPendingSelection, } from './guest-pack-picker'
import { bindPackSheet, endPendingAdd, updatePackSheet, } from './guest-pack-sheet'
import { renderQuizLobbyPhone, renderQuizPhone, renderQuizScoreboardPhone, } from './guest-quiz'
import { lookUpLivePacks, refreshLivePacks, setLivePacksUpdateHandler, } from './live-packs-store'
import { selectionOf } from './pack-selection'
import { applyGuestStaticLocale } from './static-i18n'
import { formatRemaining } from './tv-debate'

type Screen = 'join' | 'name' | 'room' | 'gone'

const SECRET_KEY = 'mp-games-secret'
const NAME_KEY = 'mp-games-name'
const CODE_PATTERN = /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/
const PAGE_ID = randomHex(8)

let code: string | null = null
let hostToken = ''
let connection: RoomConnection<GamesClientMessage> | null = null
let myGuestId: string | null = null
let room: PublicRoomState | null = null
let online = false
/** Nothing has come from the room since this connection opened. */
let awaitsState = true
/** The page is back, and its old connection hasn't answered yet. */
let isInDoubt = false
let toastTimer = 0
/** The toast says that the phone is still connecting. */
let isWaitToast = false
let lastBodyHtml = ''
let lastPhaseKey = ''
let lastPromptKey = ''
let lastRoomTheme: PartyThemeId | null = null
let lastAppliedLocale: GamesLocale | null = null
let lastAppliedPack: GamesLocale | null = null
let lastHostState: boolean | null = null
let guideHandle: GamesSettingsHandle | null = null
let switchArmedUntil = 0
let switchArmTimer = 0
let liveRecentRooms: LiveRecentRoom[] = []
let lastRememberedGameId: 'debate' | 'quiz' | null = null

function renderRecentRooms(): void {
  const el = document.getElementById('recent-rooms')
  if (el === null) return
  const html = renderRecentRoomsHtml(liveRecentRooms, activeLocale())
  el.hidden = html === ''
  el.innerHTML = html
}

function refreshRecentRooms(): void {
  void probeLiveRecentRooms().then((found) => {
    liveRecentRooms = found
    renderRecentRooms()
  })
}

function activeLocale(): GamesLocale {
  return room?.locale ?? readGamesPrefs().locale
}

function hostStorageKey(roomCode: string): string {
  return `mp-games-host-${roomCode}`
}

function normalizeCode(raw: string): string | null {
  const cleaned = raw.toUpperCase().replace(/[^A-Z0-9]/g, '')
  return CODE_PATTERN.test(cleaned) ? cleaned : null
}

function mySecret(): string {
  let secret = store.get(SECRET_KEY)
  if (secret === null || secret.length < 16) {
    secret = randomHex(16)
    store.set(SECRET_KEY, secret)
  }
  return secret
}

function myName(): string {
  return (store.get(NAME_KEY) ?? '').trim()
}

function me(): PublicPlayer | undefined {
  if (room === null || myGuestId === null) return undefined
  return room.players.find((p) => p.id === myGuestId)
}

/** The screen may show a round that is over by now. */
function isStale(): boolean {
  return !online || awaitsState || isInDoubt
}

/** A tap on an old screen would be lost, or land in the wrong round. */
function refusesTap(): boolean {
  if (!isStale()) return false
  showToast(errorTextForLocale(activeLocale(), 'not_joined'))
  isWaitToast = true
  return true
}

function send(msg: GamesClientMessage): void {
  if (!refusesTap()) {
    connection?.send(msg)
    return
  }
  // Nothing went out, so the lobby must not wait for the room to answer it.
  dropPendingSelection()
  endPendingAdd()
}

/** The room while this phone sets it up, otherwise null. */
function hostLobbyRoom(): PublicRoomState | null {
  return room?.phase === 'lobby' && me()?.isHost === true ? room : null
}

function redrawBody(): void {
  lastBodyHtml = ''
  renderRoom()
}

function showScreen(active: Screen): void {
  const all: Screen[] = ['join', 'name', 'room', 'gone']
  for (const name of all) byId(`screen-${name}`).hidden = name !== active
  byId('conn').hidden = active !== 'room'
  byId('open-tv').hidden = active === 'room'
  if (active !== 'room') byId('top').className = 'top'
}

function showToast(text: string, isOk = false): void {
  const el = byId('toast')
  el.textContent = text
  el.className = isOk ? 'toast is-ok' : 'toast'
  el.hidden = false
  isWaitToast = false
  window.clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => {
    el.hidden = true
  }, 4000)
}

function renderHeader(): void {
  const copy = copyForLocale(activeLocale())
  const stale = isStale()
  if (!stale && isWaitToast) {
    isWaitToast = false
    byId('toast').hidden = true
  }
  let cls = 'is-online'
  let label = copy.connected
  if (stale) {
    cls = 'is-waiting'
    label = room !== null ? copy.reconnecting : copy.connecting
  } else if (room !== null && !room.tvOnline) {
    cls = 'is-off'
    label = copy.tvOffline
  }
  byId('top').className = `top ${cls}`
  byId('room-body').classList.toggle('is-stale', stale)
  setText('conn-text', label)
  if (room !== null) {
    setText(
      'brand-game',
      room.gameId === 'quiz' ? copy.quiz.title : copy.debate.title,
    )
  }
}

function renderPlayersFold(state: PublicRoomState, isHost: boolean): void {
  const copy = copyForLocale(state.locale)
  setText('players-summary', copy.playersJoined(state.players.length))
  byId('players-list').innerHTML = renderPlayersFoldHtml(state, isHost)
}

function buildRoomBodyHtml(
  state: PublicRoomState,
  self: PublicPlayer | undefined,
  isHost: boolean,
): string {
  const copy = copyForLocale(state.locale)
  if (state.phase === 'lobby') {
    const shown = isHost ? withPendingSelection(state) : state
    const switcher = isHost ? renderGameSwitchBarHtml(state) : ''
    if (state.gameId === 'quiz') {
      return switcher + renderQuizLobbyPhone(shown, self, isHost)
    }
    if (isHost) {
      return switcher + renderDebateHostLobby(shown, hostContentOf(shown))
    }
    return `<section class="card"><h2 class="card-title">${escapeHtml(copy.waitingForHost)}</h2></section>`
  }
  if (state.phase === 'playing') {
    return state.gameId === 'quiz'
      ? renderQuizPhone(state, self, isHost, Date.now())
      : renderDebatePhone(state, isHost, Date.now())
  }
  if (state.phase === 'scoreboard') {
    return state.gameId === 'quiz'
      ? renderQuizScoreboardPhone(state, isHost, false)
      : renderScoreboardPhone(state, isHost, false)
  }
  return ''
}

function buildPhaseKey(state: PublicRoomState): string {
  const sb = state.scoreboardOpen ? 1 : 0
  if (state.gameId === 'quiz') {
    const q = state.quiz
    const m = q?.myQuiz
    const hasEnd = q?.phaseEndsAt !== null ? 1 : 0
    return `quiz:${state.phase}:${sb}:${q?.roundKey ?? ''}:${q?.phase ?? ''}:${hasEnd}:${m?.locked === true ? 1 : 0}:${m?.hintsBought ?? 0}:${m?.stakeCommitted === true ? 1 : 0}:${m?.commit ?? ''}:${m?.isSleeping === true ? 1 : 0}:${m?.alarmActive === true ? 1 : 0}:${m?.canCallBluffIds.length ?? 0}:${m?.calledBluffIds.length ?? 0}`
  }
  const d = state.debate
  return `debate:${state.phase}:${sb}:${d?.matchNumber ?? -1}:${d?.round ?? -1}:${d?.phase ?? ''}`
}

function buildPromptKey(state: PublicRoomState): string {
  if (state.gameId !== 'quiz' || state.phase !== 'playing') return ''
  const q = state.quiz
  if (q === null || q.phase !== 'answering') return ''
  return `${q.roundKey}:answering`
}

function renderRoom(): void {
  renderHeader()
  if (room === null) return
  if (room.theme !== lastRoomTheme) {
    lastRoomTheme = room.theme
    applyPartyTheme(room.theme, true)
  }
  const self = me()
  const isHost = self?.isHost === true
  if (
    room.locale !== lastAppliedLocale ||
    room.contentPack !== lastAppliedPack ||
    isHost !== lastHostState
  ) {
    lastAppliedLocale = room.locale
    lastAppliedPack = room.contentPack
    lastHostState = isHost
    applyGuestStaticLocale(room.locale)
    guideHandle?.refresh()
  }
  if (hostLobbyRoom() !== null) {
    refreshLivePacks()
    refreshHostCollections()
    lookUpLivePacks(selectionOf(room).selectedOfficialPackIds ?? [])
  }
  const copy = copyForLocale(room.locale)

  byId('btn-end').hidden = !isHost
  const switchBtn = byId('btn-switch-game')
  switchBtn.hidden = !isHost || room.phase === 'lobby'
  if (Date.now() >= switchArmedUntil) {
    switchBtn.textContent = copy.switchGame
  }
  if (self !== undefined) {
    byId('player-strip').innerHTML = renderPlayerStripHtml(room, self, isHost)
  }

  const bodyHtml = buildRoomBodyHtml(room, self, isHost)
  const phaseKey = buildPhaseKey(room)
  const promptKey = buildPromptKey(room)
  const activeEl = document.activeElement
  const activeId = activeEl?.id ?? ''
  const isTyping =
    (activeEl?.tagName === 'INPUT' || activeEl?.tagName === 'SELECT') &&
    activeId.indexOf('quiz-') === 0
  const phaseChanged = phaseKey !== lastPhaseKey
  const preserveDraft = promptKey !== '' && promptKey === lastPromptKey
  if ((phaseChanged || !isTyping) && bodyHtml !== lastBodyHtml) {
    lastPhaseKey = phaseKey
    lastPromptKey = promptKey
    lastBodyHtml = bodyHtml
    renderRoomBodyWithFolds(
      byId('room-body'),
      bodyHtml,
      phaseChanged,
      preserveDraft,
    )
  }
  byId('players-fold').hidden = false
  renderPlayersFold(room, isHost)
}

function tickGuestTimer(): void {
  if (room?.phase !== 'playing') return
  const endsAt =
    room.gameId === 'quiz'
      ? (room.quiz?.phaseEndsAt ?? null)
      : (room.debate?.phaseEndsAt ?? null)
  if (endsAt === null) return
  const el = document.getElementById('guest-timer')
  if (el !== null) {
    el.textContent = formatRemaining(endsAt, Date.now())
  }
}

function enterRoom(): void {
  if (code === null) return
  showScreen('room')
  setText('room-code', formatCode(code))
  connection = connectRoom<GamesClientMessage, GamesServerMessage>(
    `/api/games/${code}/ws`,
    `/api/games/${code}`,
    {
      onOpen: () => {
        connection?.send({
          t: 'hello',
          role: 'guest',
          secret: mySecret(),
          name: myName(),
          hostToken: hostToken !== '' ? hostToken : undefined,
          page: PAGE_ID,
        })
      },
      onMessage: (msg) => {
        if (msg.t === 'welcome') {
          myGuestId = msg.guestId
          if (code !== null) {
            rememberRecentRoom({
              kind: 'games',
              code,
              ...(lastRememberedGameId !== null
                ? { gameId: lastRememberedGameId }
                : {}),
            })
          }
        } else if (msg.t === 'state') {
          awaitsState = false
          room = msg.s
          if (room.phase === 'ended') {
            if (code !== null) forgetRecentRoom(code)
            showScreen('gone')
            setText(
              'gone-text',
              room.locale === 'en'
                ? 'The host ended the game.'
                : 'Domaćin je završio igru.',
            )
            return
          }
          if (code !== null && room.gameId !== lastRememberedGameId) {
            lastRememberedGameId = room.gameId
            rememberRecentRoom({ kind: 'games', code, gameId: room.gameId })
          }
          settlePendingSelection(room)
          renderRoom()
          updatePackSheet()
        } else if (msg.t === 'error') {
          onError(msg.error)
        }
      },
      onStatus: (isOnline) => {
        online = isOnline
        awaitsState = true
        renderHeader()
      },
      onDoubt: (inDoubt) => {
        isInDoubt = inDoubt
        renderHeader()
      },
      onGone: (closeCode) => {
        if (code !== null && closeCode !== 4403) forgetRecentRoom(code)
        const loc = activeLocale()
        showScreen('gone')
        setText(
          'gone-text',
          closeCode === 4403
            ? errorTextForLocale(loc, 'room_full')
            : loc === 'en'
              ? 'This game has ended. Scan the new code on the TV.'
              : 'Ova igra je završila. Skeniraj novi kod na TV-u.',
        )
      },
    },
  )
}

function onError(error: GamesErrorCode): void {
  const msg = errorTextForLocale(activeLocale(), error)
  if (error === 'ended' && code !== null) forgetRecentRoom(code)
  if (error === 'room_full' || error === 'ended' || error === 'bad_token') {
    showScreen('gone')
    setText('gone-text', msg)
    return
  }
  dropPendingSelection()
  endPendingAdd()
  renderRoom()
  showToast(msg)
}

function joinByTypedCode(): void {
  const copy = copyForLocale(activeLocale())
  const input = byId<HTMLInputElement>('join-code')
  const err = byId('join-error')
  const wanted = normalizeCode(input.value)
  if (wanted === null) {
    err.textContent = copy.badCode
    return
  }
  err.textContent = ''
  void resolveRoomJoin(wanted, 'games').then((result) => {
    if (result.kind === 'found') window.location.href = result.url
    else
      err.textContent =
        result.kind === 'offline' ? copy.offlineJoin : copy.noRoom
  })
}

function saveNameAndJoin(): void {
  const input = byId<HTMLInputElement>('name-input')
  const trimmed = input.value.trim()
  if (trimmed === '') {
    input.focus()
    return
  }
  store.set(NAME_KEY, trimmed)
  if (connection !== null) {
    // Offline, the next hello brings the name.
    connection.send({ t: 'rename', name: trimmed })
    showScreen('room')
    renderRoom()
    return
  }
  enterRoom()
}

function handleActAction(act: string | null): void {
  if (act === 'start-game') send({ t: 'startGame' })
  else if (act === 'play-again') send({ t: 'playAgain' })
  else if (act === 'reset-seen') send({ t: 'reset_seen_history' })
  else if (act === 'toggle-scoreboard') send({ t: 'toggleScoreboard' })
  else if (act === 'close-scoreboard')
    send({ t: 'toggleScoreboard', open: false })
  else if (act === 'switch-debate') send({ t: 'selectGame', gameId: 'debate' })
}

function handleBodyClick(event: MouseEvent): void {
  const target = event.target
  if (!(target instanceof Element)) return
  if (target.closest('button') !== null && refusesTap()) return

  if (handlePackPickerClick(target, { room, send, rerender: redrawBody })) {
    return
  }

  const locale = activeLocale()
  const ctx = { room, locale, send, showToast }
  if (
    handleDebateConfigClick(target, ctx) ||
    handleQuizConfigClick(target, ctx) ||
    handleQuizPlayClick(target, ctx)
  ) {
    return
  }

  const actBtn = target.closest('[data-act]')
  if (actBtn !== null) {
    handleActAction(actBtn.getAttribute('data-act'))
    return
  }

  handleDebatePlayClick(target, ctx)
}

function bind(): void {
  byId('join-form').addEventListener('submit', (e) => {
    e.preventDefault()
    joinByTypedCode()
  })
  const scanBtn = byId('scan-qr')
  scanBtn.hidden = !canScanQr()
  scanBtn.addEventListener('click', () => {
    openQrScanner({
      decoderUrl: '/games/build/qr-decoder.js',
      copy: qrCopyForLocale(activeLocale()),
      onResult: (target) => {
        if (target.kind === 'url') {
          window.location.href = target.url
        } else {
          byId<HTMLInputElement>('join-code').value = formatCode(target.code)
          joinByTypedCode()
        }
      },
    })
  })
  byId('name-form').addEventListener('submit', (e) => {
    e.preventDefault()
    saveNameAndJoin()
  })
  byId('room-body').addEventListener('click', handleBodyClick)
  byId('room-body').addEventListener('change', (e) => {
    handlePackPickerChange(e.target, { room, send, rerender: redrawBody })
  })
  // An open question filter holds back redraws; catch up once it closes and the
  // tap that closed it is through.
  byId('room-body').addEventListener('focusout', (e) => {
    if (e.target instanceof HTMLSelectElement) {
      window.setTimeout(renderRoom, 300)
    }
  })
  byId('room-body').addEventListener('input', (e) => {
    const target = e.target
    if (!(target instanceof HTMLInputElement)) return
    if (target.id === 'quiz-estimate-range') {
      const num = document.getElementById(
        'quiz-estimate-input',
      ) as HTMLInputElement | null
      if (num !== null) num.value = target.value
    } else if (target.id === 'quiz-estimate-input') {
      const rng = document.getElementById(
        'quiz-estimate-range',
      ) as HTMLInputElement | null
      if (rng !== null && target.value !== '') rng.value = target.value
    }
  })
  byId('room-body').addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return
    const target = e.target
    if (!(target instanceof HTMLInputElement)) return
    if (target.id === 'quiz-type-input') {
      e.preventDefault()
      const typed = target.value.trim()
      if (typed !== '') {
        send({ t: 'quiz', action: { kind: 'submit_answer', typedText: typed } })
      }
    } else if (target.id === 'quiz-estimate-input') {
      e.preventDefault()
      const val = Number(target.value)
      if (!Number.isNaN(val)) {
        send({
          t: 'quiz',
          action: { kind: 'submit_answer', estimateValue: val },
        })
      }
    }
  })
  byId('players-list').addEventListener('click', (e) => {
    const target = e.target
    if (!(target instanceof Element)) return
    const btn = target.closest('[data-make-host]')
    if (btn === null) return
    send({ t: 'makeHost', guestId: btn.getAttribute('data-make-host') ?? '' })
  })
  byId('btn-rename').addEventListener('click', () => {
    byId<HTMLInputElement>('name-input').value = myName()
    showScreen('name')
    byId<HTMLInputElement>('name-input').focus()
  })
  byId('btn-switch-game').addEventListener('click', () => {
    if (room === null || me()?.isHost !== true) return
    const loc = activeLocale()
    const copy = copyForLocale(loc)
    const now = Date.now()
    const btn = byId('btn-switch-game')
    if (now < switchArmedUntil) {
      switchArmedUntil = 0
      window.clearTimeout(switchArmTimer)
      btn.textContent = copy.switchGame
      const other = room.gameId === 'quiz' ? 'debate' : 'quiz'
      send({ t: 'selectGame', gameId: other })
      return
    }
    switchArmedUntil = now + 3500
    btn.textContent =
      loc === 'en' ? 'Tap again to switch' : 'Dodirni opet za prebacivanje'
    window.clearTimeout(switchArmTimer)
    switchArmTimer = window.setTimeout(() => {
      switchArmedUntil = 0
      btn.textContent = copyForLocale(activeLocale()).switchGame
    }, 3600)
  })
  byId('btn-end').addEventListener('click', () => {
    send({ t: 'end' })
  })
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && hostLobbyRoom() !== null) {
      refreshLivePacks(true)
      refreshHostCollections(true)
    }
  })
  window.setInterval(tickGuestTimer, 250)
}

function parseRoute(): void {
  const path = window.location.pathname
  const hostMatch = /^\/GH\/([^/]+)\/([^/]+)/.exec(path)
  if (hostMatch !== null) {
    code = normalizeCode(hostMatch[1] ?? '')
    hostToken = hostMatch[2] ?? ''
    if (code !== null) {
      store.set(hostStorageKey(code), hostToken)
      window.history.replaceState(null, '', `/G/${code}`)
    }
    return
  }
  const guestMatch = /^\/G\/([^/]+)/.exec(path)
  if (guestMatch !== null) {
    code = normalizeCode(guestMatch[1] ?? '')
    if (code !== null) hostToken = store.get(hostStorageKey(code)) ?? ''
  }
}

initPartyTheme()
applyGuestStaticLocale(activeLocale())
bindTapTooltips()
setCollectionsUpdateHandler(updatePackSheet)
setLivePacksUpdateHandler(renderRoom)
bindPackSheet({ room: hostLobbyRoom, send, showToast })
mountThemeSwitcher(byId('btn-theme'), (theme) => {
  if (me()?.isHost === true) {
    lastRoomTheme = theme
    send({ t: 'setTheme', theme })
  }
})
guideHandle = mountGamesGuideAndSettings(byId('btn-guide'), {
  showCollectionsLink: true,
  getLocale: activeLocale,
  getContentPack: () => room?.contentPack ?? readGamesPrefs().contentPack,
  canEdit: () => room === null || me()?.isHost === true,
  onChange: (prefs) => {
    applyGuestStaticLocale(prefs.locale)
    if (room !== null && me()?.isHost === true) {
      send({
        t: 'setRoomLocale',
        locale: prefs.locale,
        contentPack: prefs.contentPack,
      })
    }
    renderHeader()
    renderRecentRooms()
    if (room !== null) redrawBody()
  },
})
setText('tv-address', `${window.location.host}/games`)
bind()
parseRoute()
if (code === null) {
  showScreen('join')
  refreshRecentRooms()
} else if (myName() === '') {
  showScreen('name')
  byId<HTMLInputElement>('name-input').focus()
} else {
  enterRoom()
}
