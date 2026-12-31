// ============================================================
// Party Games TV stage controller — QR lobby, themes, ? guide, audio & live play
// ============================================================

import { renderSVG } from 'uqr'
import { createAudioCues } from '../../party-shared/client/audio-cues'
import { byId, formatCode, isPhone, randomHex, setHtml, setText, } from '../../party-shared/client/dom'
import { partyIconSvg } from '../../party-shared/client/icons'
import type { RoomConnection } from '../../party-shared/client/socket'
import { connectRoom } from '../../party-shared/client/socket'
import { applyPartyTheme, bindTapTooltips, currentPartyTheme, initPartyTheme, mountThemeSwitcher, readSavedTheme, } from '../../party-shared/client/themes'
import { checkTypeface, fillScreen, holdScreen, KEY, setKeepAwakeVideo, } from '../../party-shared/client/tv-device'
import type { TvSession } from '../../party-shared/client/tv-saved'
import { createSavedSession } from '../../party-shared/client/tv-saved'
import type { PlayableGameId } from '../games/registry'
import type { GamesLocale } from '../src/i18n'
import { copyForLocale } from '../src/i18n'
import type { GamesClientMessage, GamesServerMessage, PublicRoomState, } from '../src/protocol'
import { hasExplicitGamesPrefs, readGamesPrefs } from './games-runtime'
import type { GamesSettingsHandle } from './games-settings'
import { mountGamesGuideAndSettings } from './games-settings'
import { spawnReactionBurst } from './reactions'
import { applyTvStaticLocale } from './static-i18n'
import { debatePhaseDurationMs, debateRingOffset, debateScoreboardSkyImages, formatRemaining, renderDebateLobbyPills, renderDebateLobbyPreview, renderDebateLobbyRoster, renderDebateStage, renderScoreboard, tvControlsFor, } from './tv-debate'
import { quizAutoRingOffset, quizScoreboardSkyImages, renderQuizLobbyPills, renderQuizLobbyPreview, renderQuizLobbyRoster, renderQuizScoreboard, renderQuizStage, tvQuizControlsFor, } from './tv-quiz'
import { syncQuizBannerTimer } from './tv-quiz-tactical'
import { createQuizVoicePlayer, shouldStopVoiceBeforeQuizAction, shouldUnlockQuizVoiceForAction, shouldUnlockQuizVoiceForKey, } from './tv-quiz-voice'
import { renderScoreboardSky } from './tv-scoreboard'
import { createSwitchPrompt } from './tv-switch'

const savedStore = createSavedSession('mp-games-tv')
const cues = createAudioCues()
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
let keepAwakeWanted = false
let lastAppliedLocale: GamesLocale | null = null
let lastAppliedPack: GamesLocale | null = null

function activeLocale(): GamesLocale {
  return room?.locale ?? readGamesPrefs().locale
}

function shouldKeepAwakeVideo(): boolean {
  return keepAwakeWanted && !quizVoice.needsAudioFocus(room)
}

function syncKeepAwakeVideo(): void {
  if (shouldKeepAwakeVideo()) {
    setKeepAwakeVideo(true, '/games/build/keepawake.mp4')
  } else {
    setKeepAwakeVideo(false)
  }
}

const quizVoice = createQuizVoicePlayer({
  isMuted: () => cues.isMuted(),
  onKeepAwakePause: () => {
    syncKeepAwakeVideo()
  },
  onQuestionReadEnded: () => {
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
  const copy = copyForLocale(state.locale)
  const isQuiz = state.gameId === 'quiz'
  setText('brand-game', isQuiz ? copy.quiz.title : copy.debate.title)
  setText('lobby-title', isQuiz ? copy.quiz.title : copy.debate.title)
  setText('lobby-count', copy.playersJoined(state.players.length))

  if (session !== null) {
    renderQr(session, hostCode)
    setText('code-big', formatCode(session.code))
    setText('join-host', `${window.location.host}/games/join`)
  }

  setHtml(
    'lobby-config-summary',
    isQuiz ? renderQuizLobbyPills(state) : renderDebateLobbyPills(state),
  )

  const rosterEl = byId('lobby-roster')
  rosterEl.hidden = state.players.length === 0
  setHtml(
    'lobby-roster',
    isQuiz ? renderQuizLobbyRoster(state) : renderDebateLobbyRoster(state),
  )

  const previewBox = byId('lobby-quiz-preview')
  previewBox.hidden = state.players.length > 0
  if (state.players.length === 0) {
    setHtml(
      'lobby-quiz-preview',
      isQuiz
        ? renderQuizLobbyPreview(
            state.locale,
            state.quizConfig.tacticalMode === true,
          )
        : renderDebateLobbyPreview(state.locale),
    )
  }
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

function playQuizPhaseCue(quiz: NonNullable<PublicRoomState['quiz']>): void {
  if (
    quiz.phase === 'answering' ||
    quiz.phase === 'stake_select' ||
    quiz.phase === 'final_wager'
  ) {
    cues.startChime()
    return
  }
  if (quiz.phase !== 'reveal') return
  const dramatic =
    quiz.stealOutcomes.some((s) => s.succeeded) ||
    quiz.bluffOutcomes.some((b) => b.succeeded) ||
    quiz.chaosRolls.some((r) => r.multiplier === 3 || r.multiplier === 0) ||
    quiz.isFinalQuestion
  if (dramatic) cues.twistHit()
  else cues.revealFanfare()
}

function playDebatePhaseCue(
  debate: NonNullable<PublicRoomState['debate']>,
): void {
  if (debate.phase === 'twist_reveal') cues.twistHit()
  else if (debate.phase === 'arguing' || debate.phase === 'rebuttal') {
    cues.startChime()
  } else if (debate.phase === 'voting') cues.buzzer()
  else if (debate.phase === 'round_result' || debate.phase === 'match_result') {
    cues.revealFanfare()
  }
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
  if (state.phase === 'scoreboard') {
    cues.revealFanfare()
    return
  }
  if (state.phase !== 'playing') return
  if (state.quiz !== null) playQuizPhaseCue(state.quiz)
  else if (state.debate !== null) playDebatePhaseCue(state.debate)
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
  const muted = cues.isMuted()
  setHtml('btn-mute-icon', partyIconSvg(muted ? 'soundOff' : 'soundOn'))
  byId('btn-mute').setAttribute(
    'aria-label',
    muted ? copy.muteAudio : copy.unmuteAudio,
  )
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
    quizVoice.stop()
    syncKeepAwakeVideo()
    showView('error')
    return
  }
  if (hasMoved) {
    quizVoice.stop()
    syncKeepAwakeVideo()
    showView('moved')
    return
  }
  if (gone || room?.phase === 'ended') {
    quizVoice.stop()
    syncKeepAwakeVideo()
    showView('ended')
    return
  }
  if (room === null) {
    quizVoice.stop()
    syncKeepAwakeVideo()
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
        ? renderQuizStage(room, Date.now(), quizVoice.isSpeaking())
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
  if (quizVoice.needsAudioFocus(room)) setKeepAwakeVideo(false)
  quizVoice.sync(room, { initial })
  syncKeepAwakeVideo()
}

const STAGE_FIT_CLASSES = ['is-fit-1', 'is-fit-2', 'is-fit-3', 'is-fit-4']

function flexBoxOverflows(box: HTMLElement | null): boolean {
  if (box === null) return false
  if (box.scrollHeight > box.clientHeight + 2) return true
  const boxRect = box.getBoundingClientRect()
  const children = box.children
  for (let i = 0; i < children.length; i += 1) {
    const child = children[i]
    if (!(child instanceof HTMLElement)) continue
    const r = child.getBoundingClientRect()
    if (r.top < boxRect.top - 2 || r.bottom > boxRect.bottom + 2) return true
  }
  return false
}

function stageHasOverflow(view: HTMLElement): boolean {
  if (flexBoxOverflows(view)) return true
  if (flexBoxOverflows(view.querySelector<HTMLElement>('.quiz-stage-main'))) {
    return true
  }
  if (flexBoxOverflows(view.querySelector<HTMLElement>('.quiz-body-wrap'))) {
    return true
  }
  return false
}

function fitTvGameStage(): void {
  const view = document.getElementById('view-game')
  if (view === null || view.hidden) return
  for (let i = 0; i < STAGE_FIT_CLASSES.length; i += 1) {
    const cls = STAGE_FIT_CLASSES[i]
    if (cls !== undefined) view.classList.remove(cls)
  }
  if (!stageHasOverflow(view)) return
  for (let i = 0; i < STAGE_FIT_CLASSES.length; i += 1) {
    const cls = STAGE_FIT_CLASSES[i]
    if (cls === undefined) continue
    if (i > 0) {
      const prev = STAGE_FIT_CLASSES[i - 1]
      if (prev !== undefined) view.classList.remove(prev)
    }
    view.classList.add(cls)
    if (!stageHasOverflow(view)) return
  }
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
    if (sec <= 3) cues.urgentTick()
    else cues.tick()
  }
}

function stopVoiceBeforeQuizAction(msg: GamesClientMessage | null): void {
  if (shouldStopVoiceBeforeQuizAction(msg)) {
    quizVoice.stop()
  }
}

function triggerPrimary(): void {
  cues.unlock()
  quizVoice.prime()
  holdScreen()
  keepAwakeWanted = true
  syncKeepAwakeVideo()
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
  cues.unlock()
  quizVoice.prime()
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
  if (action === 'ok') {
    triggerPrimary()
  } else if (action === 'next') {
    triggerSecondary()
  } else if (action === 'mute') {
    if (cues.isMuted() || !cues.isLocked()) cues.setMuted(!cues.isMuted())
    if (cues.isMuted()) {
      quizVoice.sync(room)
    } else {
      cues.unlock()
      quizVoice.prime()
      quizVoice.unlock(room)
      quizVoice.sync(room)
    }
    renderControls()
    syncKeepAwakeVideo()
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

  // Unlock Web Audio on the very first interaction (Chrome 53 / Safari 12 safe:
  // mousedown + touchstart alongside pointerdown); only retry autoplay-blocked
  // reading voiceover on non-advancing taps/keys so Next Question never replays.
  const onPointerUnlock = (event: Event): void => {
    const target = event.target instanceof Element ? event.target : null
    const act =
      target?.closest('[data-action]')?.getAttribute('data-action') ?? null
    // Let the mute button's click handler observe cues.isLocked() on first click
    // so tapping the sound icon unlocks instead of muting on Chrome 53 / Safari 12.
    if (act === 'mute') return
    cues.unlock()
    quizVoice.prime()
    if (shouldUnlockQuizVoiceForAction(act)) quizVoice.unlock(room)
  }
  const onKeyUnlock = (event: KeyboardEvent): void => {
    cues.unlock()
    quizVoice.prime()
    const key = event.keyCode || event.which
    if (shouldUnlockQuizVoiceForKey(key)) quizVoice.unlock(room)
  }
  document.addEventListener('pointerdown', onPointerUnlock, true)
  document.addEventListener('mousedown', onPointerUnlock, true)
  document.addEventListener('touchstart', onPointerUnlock, true)
  document.addEventListener('keydown', onKeyUnlock, true)
  window.addEventListener('pagehide', () => quizVoice.stop())

  document.addEventListener(
    'keydown',
    (event) => {
      const key = event.keyCode || event.which
      if (switchPrompt.isOpen()) {
        switchPrompt.handleKey(event, key)
        return
      }
      if (themeHandle?.isOpen() === true || guideHandle?.isOpen() === true)
        return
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
    cues.cheer(msg.kind)
  } else if (msg.t === 'moved') {
    hasMoved = true
    connection?.close()
    render()
  }
}

function connectTo(ready: TvSession): void {
  connection?.close()
  connection = connectRoom<GamesClientMessage, GamesServerMessage>(
    `/api/games/${ready.code}/ws`,
    `/api/games/${ready.code}`,
    {
      onOpen: () => {
        send({
          t: 'hello',
          role: 'tv',
          tvToken: ready.tvToken,
          page: PAGE_ID,
          ready: true,
        })
      },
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
  window.addEventListener('resize', () => {
    if (room?.phase === 'playing' && !room.scoreboardOpen) fitTvGameStage()
  })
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
