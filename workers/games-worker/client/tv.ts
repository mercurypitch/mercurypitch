// ============================================================
// Party Games TV stage controller — QR lobby, themes, ? guide & live play
// ============================================================

import { renderSVG } from 'uqr'
import { byId, formatCode, isPhone, randomHex, setHtml, setText, } from '../../party-shared/client/dom'
import { partyIconSvg } from '../../party-shared/client/icons'
import type { RoomConnection } from '../../party-shared/client/socket'
import { connectRoom } from '../../party-shared/client/socket'
import { applyPartyTheme, bindTapTooltips, currentPartyTheme, initPartyTheme, mountThemeSwitcher, readSavedTheme, } from '../../party-shared/client/themes'
import { checkTypeface, fillScreen, KEY, } from '../../party-shared/client/tv-device'
import type { TvSession } from '../../party-shared/client/tv-saved'
import { createSavedSession } from '../../party-shared/client/tv-saved'
import type { PlayableGameId } from '../games/registry'
import type { GamesLocale } from '../src/i18n'
import { copyForLocale, errorTextForLocale } from '../src/i18n'
import type { GamesClientMessage, GamesServerMessage, PublicRoomState, } from '../src/protocol'
import { hasExplicitGamesPrefs, readGamesPrefs } from './games-runtime'
import type { GamesSettingsHandle } from './games-settings'
import { mountGamesGuideAndSettings } from './games-settings'
import { spawnReactionBurst } from './reactions'
import { setLivePacksUpdateHandler } from './live-packs-store'
import { applyTvStaticLocale } from './static-i18n'
import { debatePhaseDurationMs, debateRingOffset, debateScoreboardSkyImages, EMPTY_CONTROLS, formatRemaining, renderDebateStage, renderScoreboard, tvControlsFor, } from './tv-debate'
import { quizAutoRingOffset, quizScoreboardSkyImages, renderQuizScoreboard, renderQuizStage, tvQuizControlsFor, } from './tv-quiz'
import { syncQuizBannerTimer } from './tv-quiz-tactical'
import { shouldStopVoiceBeforeQuizAction } from './tv-quiz-voice'
import { renderScoreboardSky } from './tv-scoreboard'
import { lobbyHasContent, renderTvLobby } from './tv-lobby'
import { createTvSound } from './tv-sound'
import { bindTvStageFitResize, fitTvGameStage } from './tv-stage-fit'
import { createSwitchPrompt } from './tv-switch'

const savedStore = createSavedSession('mp-games-tv')
const PAGE_ID = randomHex(8)
const HOST_CODE_MS = 30_000
const NOTICE_MS = 7_000

let session: TvSession | null = null
let connection: RoomConnection<GamesClientMessage> | null = null
let room: PublicRoomState | null = null
let online = false
let wasOnline = false
let gone = false
let hasMoved = false
let failedToStart = false
let hostCode = false
let hostCodeTimer = 0
let lastNoticeId = 0
let noticeTimer = 0
let lastPhaseKey = ''
let lastTickSec = -1
let lastQrUrl = ''
let lastAppliedLocale: GamesLocale | null = null
let lastAppliedPack: GamesLocale | null = null

function activeLocale(): GamesLocale {
  return room?.locale ?? readGamesPrefs().locale
}

const sound = createTvSound({
  getRoom: () => (hasMoved || gone || room?.phase === 'ended' ? null : room),
  getCopy: () => copyForLocale(activeLocale()),
  onQuestionRead: () => {
    if (room?.phase === 'playing' && room.quiz?.phase === 'reading') {
      send({
        t: 'quiz',
        action: { kind: 'start_answering', fromPhase: 'reading' },
      })
    }
  },
})

function requestedGame(): PlayableGameId {
  const raw = new URLSearchParams(window.location.search).get('game')
  return raw === 'quiz' ? 'quiz' : 'debate'
}

function send(msg: GamesClientMessage): void {
  connection?.send(msg)
}

function showPhoneGuardIfNeeded(): Promise<void> {
  if (!isPhone()) return Promise.resolve()
  setText('phone-card-address', `${window.location.host}/games`)
  byId('phone-card').hidden = false
  return new Promise((resolve) => {
    byId('phone-card-go').addEventListener('click', () => {
      byId('phone-card').hidden = true
      resolve()
    })
  })
}

async function resumeOrCreateRoom(): Promise<TvSession | null> {
  const saved = savedStore.read()
  if (saved !== null) {
    try {
      const res = await fetch(`/api/games/${saved.code}`)
      if (res.status !== 404) return saved
    } catch {
      return saved
    }
  }
  try {
    const prefs = readGamesPrefs()
    const res = await fetch('/api/games', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        gameId: requestedGame(),
        theme: readSavedTheme(),
        locale: prefs.locale,
        contentPack: prefs.contentPack,
      }),
    })
    if (!res.ok) return null
    const created = (await res.json()) as TvSession
    savedStore.write(created)
    return created
  } catch {
    return null
  }
}

function renderQr(ready: TvSession, forHost: boolean): void {
  const copy = copyForLocale(activeLocale())
  setText('qr-mode-label', forHost ? copy.hostCode : copy.scanToJoin)
  const origin = `${window.location.protocol}//${window.location.host}`
  const target = forHost
    ? `${origin}/GH/${ready.code}/${ready.hostToken}`
    : `${origin}/G/${ready.code}`
  if (lastQrUrl === target) return
  lastQrUrl = target
  setHtml('qr-big', renderSVG(target, { ecc: 'M', border: 2 }))
}

function renderLobby(state: PublicRoomState): void {
  if (session !== null) {
    renderQr(session, hostCode)
    setText('code-big', formatCode(session.code))
    setText('join-host', `${window.location.host}/games/join`)
  }
  renderTvLobby(state)
}

function showView(
  active:
    | 'loading'
    | 'lobby'
    | 'game'
    | 'scoreboard'
    | 'moved'
    | 'ended'
    | 'error',
): void {
  const views = [
    'loading',
    'lobby',
    'game',
    'scoreboard',
    'moved',
    'ended',
    'error',
  ] as const
  for (const name of views) {
    byId(`view-${name}`).hidden = name !== active
  }
  byId('sb-sky').hidden = active !== 'scoreboard'
  document.body.className = `screen-${active}`
}

function handleAudioCues(state: PublicRoomState): void {
  const phaseKey =
    state.phase === 'playing' && state.debate !== null
      ? `debate:${state.debate.matchNumber}:${state.debate.round}:${state.debate.phase}`
      : state.phase === 'playing' && state.quiz !== null
        ? `quiz:${state.quiz.questionIndex}:${state.quiz.phase}`
        : state.phase
  if (phaseKey === lastPhaseKey) return
  lastPhaseKey = phaseKey
  lastTickSec = -1
  if (
    state.phase === 'scoreboard' ||
    state.phase === 'lobby' ||
    state.quiz?.phase === 'topic_spin'
  ) {
    byId('notice-bar').hidden = true
  }
  sound.playPhase(state)
}

function activeControlsFor(state: PublicRoomState | null) {
  if (state !== null && state.phase === 'playing' && state.scoreboardOpen) {
    return {
      primaryLabel: copyForLocale(state.locale).resumeGame,
      primaryMessage: {
        t: 'toggleScoreboard',
        open: false,
      } satisfies GamesClientMessage,
      secondaryLabel: null,
      secondaryMessage: null,
    }
  }
  if (state?.phase === 'lobby' && !lobbyHasContent(state)) {
    return EMPTY_CONTROLS
  }
  if (state !== null && state.gameId === 'quiz') {
    return tvQuizControlsFor(state)
  }
  return tvControlsFor(state)
}

function showNotice(text: string): void {
  const bar = byId('notice-bar')
  bar.textContent = text
  bar.hidden = false
  window.clearTimeout(noticeTimer)
  noticeTimer = window.setTimeout(() => {
    bar.hidden = true
  }, NOTICE_MS)
}

function renderControls(): void {
  const copy = copyForLocale(activeLocale())
  const spec = activeControlsFor(room)
  const primary = byId('btn-primary')
  const secondary = byId('btn-secondary')
  primary.hidden = spec.primaryLabel === null
  if (spec.primaryLabel !== null) {
    setText('btn-primary-label', spec.primaryLabel)
  }
  secondary.hidden = spec.secondaryLabel === null
  if (spec.secondaryLabel !== null) {
    setText('btn-secondary-label', spec.secondaryLabel)
  }
  const scoreBtn = byId('btn-scoreboard')
  const showScoreToggle = room !== null && room.phase === 'playing'
  scoreBtn.hidden = !showScoreToggle
  if (showScoreToggle && room !== null) {
    setHtml('btn-scoreboard-icon', partyIconSvg('podium'))
    setText(
      'btn-scoreboard-label',
      room.scoreboardOpen ? copy.resumeGame : copy.showScoreboard,
    )
  }
  byId('btn-host-qr').hidden = room !== null && room.phase !== 'lobby'
  byId('tv-join').hidden = room !== null && room.phase !== 'lobby'
  setHtml('btn-host-qr-icon', partyIconSvg('qrCode'))
  sound.renderButton()
}

function render(initial = false): void {
  const copy = copyForLocale(activeLocale())
  const top = byId('top')
  top.className = online ? 'top is-online' : 'top is-waiting'
  setText(
    'conn',
    online ? copy.connected : wasOnline ? copy.reconnecting : copy.connecting,
  )

  const chip = byId('room-chip')
  if (session !== null && room !== null && room.phase !== 'lobby') {
    chip.hidden = false
    setText('room-code-top', formatCode(session.code))
  } else {
    chip.hidden = true
  }

  if (failedToStart) {
    sound.stopVoice()
    showView('error')
    return
  }
  if (hasMoved) {
    sound.stopVoice()
    showView('moved')
    return
  }
  if (gone || room?.phase === 'ended') {
    sound.stopVoice()
    showView('ended')
    return
  }
  if (room === null) {
    sound.stopVoice()
    showView('loading')
    return
  }

  if (room.notice !== null && room.notice.id !== lastNoticeId) {
    lastNoticeId = room.notice.id
    showNotice(room.notice.text)
  }

  if (room.phase === 'lobby') {
    showView('lobby')
    renderLobby(room)
  } else if (room.phase === 'playing' && room.scoreboardOpen) {
    showView('scoreboard')
    const gameTitle =
      room.gameId === 'quiz' ? copy.quiz.title : copy.debate.title
    setText('brand-game', `${gameTitle} · ${copy.debate.liveStandingsTitle}`)
    setHtml(
      'sb-sky',
      renderScoreboardSky(
        room.gameId === 'quiz'
          ? quizScoreboardSkyImages(room)
          : debateScoreboardSkyImages(room),
      ),
    )
    setHtml(
      'view-scoreboard',
      room.gameId === 'quiz'
        ? renderQuizScoreboard(room, true)
        : renderScoreboard(room, true),
    )
  } else if (room.phase === 'playing') {
    showView('game')
    setText(
      'brand-game',
      room.gameId === 'quiz' ? copy.quiz.title : copy.debate.title,
    )
    setHtml(
      'view-game',
      room.gameId === 'quiz'
        ? renderQuizStage(room, Date.now(), sound.isSpeaking())
        : renderDebateStage(room, Date.now()),
    )
  } else if (room.phase === 'scoreboard') {
    showView('scoreboard')
    const gameTitle =
      room.gameId === 'quiz' ? copy.quiz.title : copy.debate.title
    setText('brand-game', `${gameTitle} · ${copy.quiz.scoreboardTitle}`)
    setHtml(
      'sb-sky',
      renderScoreboardSky(
        room.gameId === 'quiz'
          ? quizScoreboardSkyImages(room)
          : debateScoreboardSkyImages(room),
      ),
    )
    setHtml(
      'view-scoreboard',
      room.gameId === 'quiz'
        ? renderQuizScoreboard(room, false)
        : renderScoreboard(room, false),
    )
  }
  renderControls()
  if (room.phase === 'playing' && !room.scoreboardOpen) fitTvGameStage()
  sound.follow(initial)
}

function tickClock(): void {
  if (room?.phase !== 'playing') return
  const endsAt =
    room.gameId === 'quiz'
      ? (room.quiz?.phaseEndsAt ?? null)
      : (room.debate?.phaseEndsAt ?? null)
  if (endsAt === null) return
  const now = Date.now()
  const sec = Math.max(0, Math.ceil((endsAt - now) / 1000))
  const el = document.getElementById('tv-timer')
  if (el !== null) {
    el.textContent = formatRemaining(endsAt, now)
    if (el.className.indexOf('quiz-auto-num') === -1) {
      const baseCls =
        el.className.indexOf('d1-timer-chip') !== -1
          ? 'd1-timer-chip'
          : el.className.indexOf('d1-center-timer-num') !== -1
            ? 'd1-center-timer-num'
            : 'timer-pill-tv'
      el.className = sec <= 5 ? `${baseCls} is-urgent` : baseCls
    }
  }
  const ring = document.getElementById('tv-ring-arc')
  if (ring !== null && room.gameId === 'debate') {
    const offset = debateRingOffset(endsAt, debatePhaseDurationMs(room), now)
    ring.style.strokeDashoffset = String(offset)
    ring.setAttribute(
      'class',
      sec <= 5 ? 'd1-ring-arc is-urgent' : 'd1-ring-arc',
    )
  }
  const quizRing = document.getElementById('tv-quiz-ring-arc')
  if (quizRing !== null && room.gameId === 'quiz' && room.quiz !== null) {
    const offset = quizAutoRingOffset(endsAt, room.quiz.phaseDurationMs, now)
    quizRing.style.strokeDashoffset = String(offset)
  }
  syncQuizBannerTimer(now)
  const shouldTick =
    room.gameId === 'quiz'
      ? room.quiz?.phase === 'answering' ||
        room.quiz?.phase === 'stake_select' ||
        room.quiz?.phase === 'final_wager'
      : room.debate?.phase === 'arguing' || room.debate?.phase === 'rebuttal'
  if (sec !== lastTickSec && sec > 0 && sec <= 5 && shouldTick) {
    lastTickSec = sec
    sound.playTick(sec)
  }
}

function stopVoiceBeforeQuizAction(msg: GamesClientMessage | null): void {
  if (shouldStopVoiceBeforeQuizAction(msg)) sound.stopVoice()
}

function triggerPrimary(): void {
  sound.start()
  if (hasMoved && session !== null) {
    hasMoved = false
    connectTo(session)
    return
  }
  const spec = activeControlsFor(room)
  stopVoiceBeforeQuizAction(spec.primaryMessage)
  if (spec.primaryMessage !== null) send(spec.primaryMessage)
}

function triggerSecondary(): void {
  sound.unlock()
  const spec = activeControlsFor(room)
  stopVoiceBeforeQuizAction(spec.secondaryMessage)
  if (spec.secondaryMessage !== null) send(spec.secondaryMessage)
}

function toggleHostQr(): void {
  if (session === null) return
  hostCode = !hostCode
  window.clearTimeout(hostCodeTimer)
  if (hostCode) {
    hostCodeTimer = window.setTimeout(() => {
      hostCode = false
      if (session !== null) renderQr(session, false)
    }, HOST_CODE_MS)
  }
  renderQr(session, hostCode)
}

function startFreshRoom(): void {
  savedStore.write(null)
  window.location.reload()
}

let themeHandle: { isOpen: () => boolean } | null = null
let guideHandle: GamesSettingsHandle | null = null
const switchPrompt = createSwitchPrompt((choice) => {
  if (choice === 'switch') {
    send({ t: 'selectGame', gameId: requestedGame() })
  } else if (choice === 'fresh') {
    startFreshRoom()
  } else if (room !== null) {
    window.history.replaceState(null, '', `/games/tv?game=${room.gameId}`)
  }
})

function handleActionClick(action: string | null): void {
  if ((action === 'ok' || action === 'next') && sound.takeClick()) {
    sound.start()
  } else if (action === 'ok') {
    triggerPrimary()
  } else if (action === 'next') {
    triggerSecondary()
  } else if (action === 'mute') {
    sound.toggle()
  } else if (action === 'scoreboard') {
    send({ t: 'toggleScoreboard' })
  } else if (action === 'host') {
    toggleHostQr()
  } else if (action === 'new') {
    startFreshRoom()
  }
}

function handleTvKey(event: KeyboardEvent, key: number): void {
  if (key === KEY.ok || key === KEY.colorGreen || key === KEY.digit1) {
    event.preventDefault()
    fillScreen()
    triggerPrimary()
  } else if (
    key === KEY.right ||
    key === KEY.colorYellow ||
    key === KEY.digit2
  ) {
    event.preventDefault()
    triggerSecondary()
  } else if (key === KEY.colorBlue || key === KEY.digit3 || key === KEY.info) {
    event.preventDefault()
    if (room?.phase === 'lobby') toggleHostQr()
    else send({ t: 'toggleScoreboard' })
  } else if (key === KEY.down) {
    event.preventDefault()
    toggleHostQr()
  } else if (key === KEY.colorRed || key === KEY.digit0) {
    if (room?.scoreboardOpen === true) {
      event.preventDefault()
      send({ t: 'toggleScoreboard' })
    } else if (hostCode) {
      event.preventDefault()
      toggleHostQr()
    }
  } else if (key === KEY.escape || key === KEY.backTizen) {
    event.preventDefault()
    if (room?.scoreboardOpen === true) {
      send({ t: 'toggleScoreboard' })
    } else {
      window.location.href = '/games'
    }
  }
}

function bindEvents(): void {
  document.addEventListener('click', (event) => {
    const target = event.target
    if (!(target instanceof Element)) return
    const sw = target.closest('[data-switch]')
    if (sw !== null) {
      const choice = sw.getAttribute('data-switch')
      if (choice === 'switch' || choice === 'keep' || choice === 'fresh') {
        switchPrompt.choose(choice)
      }
      return
    }
    const btn = target.closest('[data-action]')
    if (btn !== null) handleActionClick(btn.getAttribute('data-action'))
  })

  sound.listen()
  document.addEventListener(
    'keydown',
    (event) => {
      const key = event.keyCode || event.which
      const isForSound = sound.takeKey(event)
      if (switchPrompt.isOpen()) {
        switchPrompt.handleKey(event, key)
        return
      }
      if (themeHandle?.isOpen() === true || guideHandle?.isOpen() === true)
        return
      if (isForSound) {
        event.preventDefault()
        fillScreen()
        sound.start()
        return
      }
      handleTvKey(event, key)
    },
    true,
  )
}

function syncInitialState(state: PublicRoomState): void {
  if (state.gameId !== requestedGame()) {
    if (state.phase === 'lobby') {
      send({ t: 'selectGame', gameId: requestedGame() })
    } else if (state.phase === 'playing' || state.phase === 'scoreboard') {
      switchPrompt.open(state.gameId, requestedGame(), state.locale)
    }
  }
  if (
    state.phase === 'lobby' &&
    state.players.length === 0 &&
    hasExplicitGamesPrefs()
  ) {
    const prefs = readGamesPrefs()
    if (
      prefs.locale !== state.locale ||
      prefs.contentPack !== state.contentPack
    ) {
      send({
        t: 'setRoomLocale',
        locale: prefs.locale,
        contentPack: prefs.contentPack,
      })
    }
  }
}

function onServerMessage(msg: GamesServerMessage): void {
  if (msg.t === 'welcome') {
    // State frame follows immediately.
  } else if (msg.t === 'state') {
    const first = room === null
    room = msg.s
    if (room.theme !== currentPartyTheme()) {
      applyPartyTheme(room.theme, true)
    }
    if (
      room.locale !== lastAppliedLocale ||
      room.contentPack !== lastAppliedPack
    ) {
      lastAppliedLocale = room.locale
      lastAppliedPack = room.contentPack
      applyTvStaticLocale(room.locale)
      guideHandle?.refresh()
    }
    if (first) syncInitialState(room)
    handleAudioCues(room)
    render(first)
  } else if (msg.t === 'react') {
    spawnReactionBurst(msg.guestId, msg.kind)
    sound.cheer(msg.kind)
  } else if (
    msg.t === 'error' &&
    (msg.error === 'packs_unavailable' || msg.error === 'no_content')
  ) {
    showNotice(errorTextForLocale(activeLocale(), msg.error))
  } else if (msg.t === 'moved') {
    // To this very page: the hello of a connection it gave up came in late.
    if (msg.page === PAGE_ID) sayHello()
    else {
      hasMoved = true
      connection?.close()
      render()
    }
  }
}

function sayHello(): void {
  if (session === null) return
  send({
    t: 'hello',
    role: 'tv',
    tvToken: session.tvToken,
    page: PAGE_ID,
    ready: true,
  })
}

function connectTo(ready: TvSession): void {
  connection?.close()
  connection = connectRoom<GamesClientMessage, GamesServerMessage>(
    `/api/games/${ready.code}/ws`,
    `/api/games/${ready.code}`,
    {
      onOpen: sayHello,
      onMessage: onServerMessage,
      onStatus: (isOnline) => {
        online = isOnline
        if (isOnline) wasOnline = true
        render()
      },
      onGone: () => {
        gone = true
        savedStore.write(null)
        render()
      },
    },
  )
}

async function boot(): Promise<void> {
  initPartyTheme()
  applyTvStaticLocale(activeLocale())
  checkTypeface()
  bindTapTooltips()
  themeHandle = mountThemeSwitcher(byId('btn-theme'), (theme) => {
    send({ t: 'setTheme', theme })
  })
  guideHandle = mountGamesGuideAndSettings(byId('btn-guide'), {
    showCollectionsLink: false,
    getLocale: activeLocale,
    getContentPack: () => room?.contentPack ?? readGamesPrefs().contentPack,
    onChange: (prefs) => {
      applyTvStaticLocale(prefs.locale)
      send({
        t: 'setRoomLocale',
        locale: prefs.locale,
        contentPack: prefs.contentPack,
      })
      render()
    },
  })
  bindEvents()
  setLivePacksUpdateHandler(() => render())
  bindTvStageFitResize(() => room?.phase === 'playing' && !room.scoreboardOpen)
  window.setInterval(tickClock, 250)
  await showPhoneGuardIfNeeded()
  const ready = await resumeOrCreateRoom()
  if (ready === null) {
    failedToStart = true
    render()
    return
  }
  session = ready
  connectTo(ready)
}

void boot()
