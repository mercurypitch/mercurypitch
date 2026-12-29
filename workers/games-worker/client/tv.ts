// ============================================================
// Party Games TV stage controller — QR lobby, themes, ? guide, audio & live play
// ============================================================

import { renderSVG } from 'uqr'
import { createAudioCues } from '../../party-shared/client/audio-cues'
import { byId, escapeHtml, formatCode, isPhone, randomHex, setHtml, setText, } from '../../party-shared/client/dom'
import { partyIconSvg } from '../../party-shared/client/icons'
import type { RoomConnection } from '../../party-shared/client/socket'
import { connectRoom } from '../../party-shared/client/socket'
import { applyPartyTheme, bindTapTooltips, currentPartyTheme, initPartyTheme, mountGuideOverlay, mountThemeSwitcher, readSavedTheme, } from '../../party-shared/client/themes'
import { checkTypeface, fillScreen, holdScreen, KEY, setKeepAwakeVideo, } from '../../party-shared/client/tv-device'
import type { TvSession } from '../../party-shared/client/tv-saved'
import { createSavedSession } from '../../party-shared/client/tv-saved'
import { PERSONA_BY_ID } from '../games/debate/personas'
import type { DebatePersonaId } from '../games/debate/types'
import { QUIZ_FLAVORS } from '../games/quiz/flavors'
import type { PlayableGameId } from '../games/registry'
import { COPY_HR } from '../src/i18n-hr'
import type { GamesClientMessage, GamesServerMessage, PublicRoomState, } from '../src/protocol'
import { spawnReactionBurst } from './reactions'
import { GAMES_GUIDE_OPTIONS } from './guide-copy'
import { debatePhaseDurationMs, debateRingOffset, debateScoreboardSkyImages, formatRemaining, renderDebateLobbyRoster, renderDebateStage, renderScoreboard, tvControlsFor, } from './tv-debate'
import { quizAutoRingOffset, quizScoreboardSkyImages, renderQuizLobbyPills, renderQuizLobbyRoster, renderQuizScoreboard, renderQuizStage, tvQuizControlsFor, } from './tv-quiz'
import { createQuizVoicePlayer } from './tv-quiz-voice'
import { renderScoreboardSky } from './tv-scoreboard'

const DEBATE_LOBBY_PREVIEW_IDS: readonly DebatePersonaId[] = [
  'tajkun',
  'kratki-fitilj',
  'baka',
  'detektiv',
  'kralj',
  'pirat',
]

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

const quizVoice = createQuizVoicePlayer({
  isMuted: () => cues.isMuted(),
  onKeepAwakePause: (paused) => {
    if (paused) setKeepAwakeVideo(false)
    else if (keepAwakeWanted)
      setKeepAwakeVideo(true, '/games/build/keepawake.mp4')
  },
  onQuestionReadEnded: () => {
    if (room?.phase === 'playing' && room.quiz?.phase === 'reading') {
      send({ t: 'quiz', action: { kind: 'start_answering' } })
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
    const res = await fetch('/api/games', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        gameId: requestedGame(),
        theme: readSavedTheme(),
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
  const origin = `${window.location.protocol}//${window.location.host}`
  const target = forHost
    ? `${origin}/GH/${ready.code}/${ready.hostToken}`
    : `${origin}/G/${ready.code}`
  if (lastQrUrl === target) return
  lastQrUrl = target
  setHtml('qr-big', renderSVG(target, { ecc: 'M', border: 2 }))
  setText('qr-mode-label', forHost ? COPY_HR.hostCode : COPY_HR.scanToJoin)
}

function renderDebateLobbyPills(state: PublicRoomState): string {
  const cfg = state.debateConfig
  const personaModeText =
    cfg.personaMode === 'secret'
      ? COPY_HR.debate.personaSecret
      : cfg.personaMode === 'audience'
        ? COPY_HR.debate.personaAudience
        : COPY_HR.debate.personaPublic
  return [
    `${cfg.speechSec}s govor / ${cfg.rebuttalSec}s replika`,
    `${cfg.roundsPerMatch} runde · ${cfg.matchesCount} dvoboja`,
    `Persone: ${personaModeText}`,
    cfg.rotationMode === 'winner_stays'
      ? COPY_HR.debate.rotationWinnerStays
      : COPY_HR.debate.rotationFresh,
    cfg.twistRound ? 'Preokret uklj.' : '',
  ]
    .filter(Boolean)
    .map((part) => `<span>${escapeHtml(part)}</span>`)
    .join('<span class="spec-sep">·</span>')
}

function renderEmptyLobbyPreview(isQuiz: boolean): string {
  if (isQuiz) {
    const cards = QUIZ_FLAVORS.map(
      (f) => `
          <div class="poster-card" style="border-color:${f.accent}">
            <div class="poster-art">
              <img src="${escapeHtml(f.image)}" alt="${escapeHtml(f.name)}" />
            </div>
            <div class="poster-foot">
              <div class="poster-flavor" style="color:${f.accent}">${escapeHtml(f.name)}</div>
            </div>
          </div>`,
    ).join('')
    return `<div class="lobby-posters is-preview-12">${cards}</div>`
  }
  const cards = DEBATE_LOBBY_PREVIEW_IDS.map((id) => {
    const persona = PERSONA_BY_ID[id]
    return `
          <div class="poster-card is-debate-preview">
            <div class="poster-art">
              <img src="${escapeHtml(persona.image)}" alt="${escapeHtml(persona.name)}" />
            </div>
            <div class="poster-foot">
              <div class="poster-flavor">${escapeHtml(persona.name)}</div>
            </div>
          </div>`
  }).join('')
  return `<div class="lobby-posters is-preview-6">${cards}</div>`
}

function renderLobby(state: PublicRoomState): void {
  const isQuiz = state.gameId === 'quiz'
  setText('brand-game', isQuiz ? COPY_HR.quiz.title : COPY_HR.debate.title)
  setText('lobby-title', isQuiz ? COPY_HR.quiz.title : COPY_HR.debate.title)
  setText('lobby-count', COPY_HR.playersJoined(state.players.length))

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
    setHtml('lobby-quiz-preview', renderEmptyLobbyPreview(isQuiz))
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
  if (state.quiz !== null) {
    if (state.quiz.phase === 'answering') {
      cues.startChime()
    } else if (state.quiz.phase === 'reveal') {
      const anySteal = state.quiz.stealOutcomes.some((s) => s.succeeded)
      if (anySteal) cues.twistHit()
      else cues.revealFanfare()
    }
    return
  }
  if (state.debate === null) return
  switch (state.debate.phase) {
    case 'twist_reveal':
      cues.twistHit()
      break
    case 'arguing':
    case 'rebuttal':
      cues.startChime()
      break
    case 'voting':
      cues.buzzer()
      break
    case 'round_result':
    case 'match_result':
      cues.revealFanfare()
      break
    default:
      break
  }
}

function activeControlsFor(state: PublicRoomState | null) {
  if (state !== null && state.phase === 'playing' && state.scoreboardOpen) {
    return {
      primaryLabel: COPY_HR.resumeGame,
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
      room.scoreboardOpen ? COPY_HR.resumeGame : COPY_HR.showScoreboard,
    )
  }
  byId('btn-host-qr').hidden = room !== null && room.phase !== 'lobby'
  byId('tv-join').hidden = room !== null && room.phase !== 'lobby'
  setHtml('btn-host-qr-icon', partyIconSvg('qrCode'))
  const muted = cues.isMuted()
  setHtml('btn-mute-icon', partyIconSvg(muted ? 'soundOff' : 'soundOn'))
  byId('btn-mute').setAttribute(
    'aria-label',
    muted ? COPY_HR.muteAudio : COPY_HR.unmuteAudio,
  )
}

function render(): void {
  const top = byId('top')
  top.className = online ? 'top is-online' : 'top is-waiting'
  setText(
    'conn',
    online
      ? COPY_HR.connected
      : wasOnline
        ? COPY_HR.reconnecting
        : COPY_HR.connecting,
  )

  const chip = byId('room-chip')
  if (session !== null && room !== null && room.phase !== 'lobby') {
    chip.hidden = false
    setText('room-code-top', formatCode(session.code))
  } else {
    chip.hidden = true
  }

  if (failedToStart) {
    showView('error')
    return
  }
  if (hasMoved) {
    showView('moved')
    return
  }
  if (gone || room?.phase === 'ended') {
    showView('ended')
    return
  }
  if (room === null) {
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
      room.gameId === 'quiz' ? COPY_HR.quiz.title : COPY_HR.debate.title
    setText('brand-game', `${gameTitle} · ${COPY_HR.debate.liveStandingsTitle}`)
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
      room.gameId === 'quiz' ? COPY_HR.quiz.title : COPY_HR.debate.title,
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
      room.gameId === 'quiz' ? COPY_HR.quiz.title : COPY_HR.debate.title
    setText('brand-game', `${gameTitle} · ${COPY_HR.quiz.scoreboardTitle}`)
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
  quizVoice.sync(room)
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
      const isChip = el.className.indexOf('d1-timer-chip') !== -1
      const baseCls = isChip ? 'd1-timer-chip' : 'timer-pill-tv'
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
  const shouldTick =
    room.gameId === 'quiz'
      ? room.quiz?.phase === 'answering'
      : room.debate?.phase === 'arguing' || room.debate?.phase === 'rebuttal'
  if (sec !== lastTickSec && sec > 0 && sec <= 5 && shouldTick) {
    lastTickSec = sec
    if (sec <= 3) cues.urgentTick()
    else cues.tick()
  }
}

function triggerPrimary(): void {
  cues.unlock()
  holdScreen()
  keepAwakeWanted = true
  if (!quizVoice.isSpeaking()) {
    setKeepAwakeVideo(true, '/games/build/keepawake.mp4')
  }
  if (hasMoved && session !== null) {
    hasMoved = false
    connectTo(session)
    return
  }
  const spec = activeControlsFor(room)
  if (spec.primaryMessage !== null) send(spec.primaryMessage)
}

function triggerSecondary(): void {
  cues.unlock()
  const spec = activeControlsFor(room)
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
let guideHandle: { isOpen: () => boolean } | null = null
let switchPromptOpen = false
let switchFocus = 0
const SWITCH_IDS = ['switch-confirm', 'switch-keep', 'switch-fresh'] as const

function gameTitleOf(id: PlayableGameId): string {
  return id === 'quiz' ? COPY_HR.quiz.title : COPY_HR.debate.title
}

function renderSwitchFocus(): void {
  for (let i = 0; i < SWITCH_IDS.length; i += 1) {
    byId(SWITCH_IDS[i]).classList.toggle('is-focused', i === switchFocus)
  }
}

function openSwitchPrompt(
  active: PlayableGameId,
  wanted: PlayableGameId,
): void {
  switchPromptOpen = true
  switchFocus = 0
  setText('switch-title', `U tijeku je ${gameTitleOf(active)}`)
  setText(
    'switch-copy',
    `Ova soba već ima aktivnu igru. Želiš li prebaciti sve igrače na ${gameTitleOf(wanted)} ili nastaviti trenutnu igru?`,
  )
  setText('switch-confirm', `Prebaci na ${gameTitleOf(wanted)}`)
  setText('switch-keep', `Nastavi ${gameTitleOf(active)}`)
  renderSwitchFocus()
  byId('switch-prompt').hidden = false
}

function closeSwitchPrompt(): void {
  switchPromptOpen = false
  byId('switch-prompt').hidden = true
}

function runSwitchChoice(choice: 'switch' | 'keep' | 'fresh'): void {
  closeSwitchPrompt()
  if (choice === 'switch') {
    send({ t: 'selectGame', gameId: requestedGame() })
  } else if (choice === 'fresh') {
    startFreshRoom()
  } else if (room !== null) {
    window.history.replaceState(null, '', `/games/tv?game=${room.gameId}`)
  }
}

function handleActionClick(action: string | null): void {
  if (action === 'ok') {
    triggerPrimary()
  } else if (action === 'next') {
    triggerSecondary()
  } else if (action === 'mute') {
    if (cues.isMuted() || !cues.isLocked()) cues.setMuted(!cues.isMuted())
    if (cues.isMuted()) {
      quizVoice.stop()
    } else {
      cues.unlock()
      quizVoice.unlock(room)
    }
    renderControls()
    quizVoice.sync(room)
  } else if (action === 'scoreboard') {
    send({ t: 'toggleScoreboard' })
  } else if (action === 'host') {
    toggleHostQr()
  } else if (action === 'new') {
    startFreshRoom()
  }
}

function handleSwitchKey(event: KeyboardEvent, key: number): void {
  if (key === KEY.left || key === KEY.up) {
    event.preventDefault()
    switchFocus = (switchFocus + SWITCH_IDS.length - 1) % SWITCH_IDS.length
    renderSwitchFocus()
  } else if (key === KEY.right || key === KEY.down) {
    event.preventDefault()
    switchFocus = (switchFocus + 1) % SWITCH_IDS.length
    renderSwitchFocus()
  } else if (key === KEY.ok || key === KEY.colorGreen || key === KEY.digit1) {
    event.preventDefault()
    const choices = ['switch', 'keep', 'fresh'] as const
    runSwitchChoice(choices[switchFocus] ?? 'switch')
  } else if (
    key === KEY.colorRed ||
    key === KEY.digit0 ||
    key === KEY.escape ||
    key === KEY.backTizen
  ) {
    event.preventDefault()
    runSwitchChoice('keep')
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
        runSwitchChoice(choice)
      }
      return
    }
    const btn = target.closest('[data-action]')
    if (btn !== null) handleActionClick(btn.getAttribute('data-action'))
  })

  // Unlock Web Audio on the very first interaction anywhere on the TV page.
  const unlockOnce = (): void => {
    cues.unlock()
    quizVoice.unlock(room)
    document.removeEventListener('pointerdown', unlockOnce, true)
    document.removeEventListener('keydown', unlockOnce, true)
  }
  document.addEventListener('pointerdown', unlockOnce, true)
  document.addEventListener('keydown', unlockOnce, true)

  document.addEventListener(
    'keydown',
    (event) => {
      const key = event.keyCode || event.which
      if (switchPromptOpen) {
        handleSwitchKey(event, key)
        return
      }
      if (themeHandle?.isOpen() === true || guideHandle?.isOpen() === true)
        return
      handleTvKey(event, key)
    },
    true,
  )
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
    if (first && room.gameId !== requestedGame()) {
      if (room.phase === 'lobby') {
        send({ t: 'selectGame', gameId: requestedGame() })
      } else if (room.phase === 'playing' || room.phase === 'scoreboard') {
        openSwitchPrompt(room.gameId, requestedGame())
      }
    }
    handleAudioCues(room)
    render()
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
  checkTypeface()
  bindTapTooltips()
  themeHandle = mountThemeSwitcher(byId('btn-theme'), (theme) => {
    send({ t: 'setTheme', theme })
  })
  guideHandle = mountGuideOverlay(byId('btn-guide'), GAMES_GUIDE_OPTIONS)
  bindEvents()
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
