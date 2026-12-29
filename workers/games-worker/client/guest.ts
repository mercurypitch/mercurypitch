// ============================================================
// Party Games phone controller — QR join, name, host setup & live play
// ============================================================

import { byId, escapeHtml, formatCode, randomHex, setText, store, } from '../../party-shared/client/dom'
import { canScanQr, openQrScanner } from '../../party-shared/client/qr-scan'
import { resolveRoomJoin } from '../../party-shared/client/room-lookup'
import type { RoomConnection } from '../../party-shared/client/socket'
import { connectRoom } from '../../party-shared/client/socket'
import { applyPartyTheme, bindTapTooltips, initPartyTheme, mountGuideOverlay, mountThemeSwitcher, } from '../../party-shared/client/themes'
import type { PartyThemeId } from '../../party-shared/src/themes'
import type { DebatePersonaId, ReactionKind } from '../games/debate/types'
import type { QuizAutoAdvanceSec, QuizFlavorId, QuizPresetId, QuizTeamId, } from '../games/quiz/types'
import { COPY_HR } from '../src/i18n-hr'
import type { GamesClientMessage, GamesErrorCode, GamesServerMessage, PublicPlayer, PublicRoomState, } from '../src/protocol'
import { GAMES_ERROR_TEXT } from '../src/protocol'
import { GAMES_QR_COPY, renderGameSwitchBarHtml, renderPlayersFoldHtml, renderPlayerStripHtml, renderRoomBodyWithFolds, } from './guest-chrome'
import { renderDebatePhone, renderHostSetup, renderScoreboardPhone, } from './guest-debate'
import { renderQuizLobbyPhone, renderQuizPhone, renderQuizScoreboardPhone, } from './guest-quiz'
import { GAMES_GUIDE_OPTIONS } from './guide-copy'
import { formatRemaining } from './tv-debate'

type Screen = 'join' | 'name' | 'room' | 'gone'

const SECRET_KEY = 'mp-games-secret'
const NAME_KEY = 'mp-games-name'
const CODE_PATTERN = /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/

let code: string | null = null
let hostToken = ''
let connection: RoomConnection<GamesClientMessage> | null = null
let myGuestId: string | null = null
let room: PublicRoomState | null = null
let online = false
let wasOnline = false
let toastTimer = 0
let lastBodyHtml = ''
let lastPhaseKey = ''
let lastRoomTheme: PartyThemeId | null = null
let switchArmedUntil = 0
let switchArmTimer = 0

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

function send(msg: GamesClientMessage): void {
  connection?.send(msg)
}

function showScreen(active: Screen): void {
  const all: Screen[] = ['join', 'name', 'room', 'gone']
  for (const name of all) byId(`screen-${name}`).hidden = name !== active
  byId('conn').hidden = active !== 'room'
  byId('open-tv').hidden = active === 'room'
  if (active !== 'room') byId('top').className = 'top'
}

function showToast(text: string): void {
  const el = byId('toast')
  el.textContent = text
  el.hidden = false
  window.clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => {
    el.hidden = true
  }, 4000)
}

function renderHeader(): void {
  if (online) wasOnline = true
  let cls = 'is-online'
  let label = COPY_HR.connected
  if (!online) {
    cls = 'is-waiting'
    label = wasOnline ? COPY_HR.reconnecting : COPY_HR.connecting
  } else if (room !== null && !room.tvOnline) {
    cls = 'is-off'
    label = COPY_HR.tvOffline
  }
  byId('top').className = `top ${cls}`
  setText('conn-text', label)
  if (room !== null) {
    setText(
      'brand-game',
      room.gameId === 'quiz' ? COPY_HR.quiz.title : COPY_HR.debate.title,
    )
  }
}

function renderPlayersFold(state: PublicRoomState, isHost: boolean): void {
  setText('players-summary', COPY_HR.playersJoined(state.players.length))
  byId('players-list').innerHTML = renderPlayersFoldHtml(state, isHost)
}

function buildRoomBodyHtml(
  state: PublicRoomState,
  self: PublicPlayer | undefined,
  isHost: boolean,
): string {
  if (state.phase === 'lobby') {
    const switcher = isHost ? renderGameSwitchBarHtml(state) : ''
    if (state.gameId === 'quiz') {
      return switcher + renderQuizLobbyPhone(state, self, isHost)
    }
    if (isHost) return switcher + renderHostSetup(state)
    return `<section class="card"><h2 class="card-title">${escapeHtml(COPY_HR.waitingForHost)}</h2></section>`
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
    const hasEnd = q?.phaseEndsAt !== null ? 1 : 0
    return `quiz:${state.phase}:${sb}:${q?.questionIndex ?? -1}:${q?.phase ?? ''}:${hasEnd}:${q?.myQuiz?.locked === true ? 1 : 0}:${q?.myQuiz?.hintsBought ?? 0}`
  }
  const d = state.debate
  return `debate:${state.phase}:${sb}:${d?.matchNumber ?? -1}:${d?.round ?? -1}:${d?.phase ?? ''}`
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

  byId('btn-end').hidden = !isHost
  const switchBtn = byId('btn-switch-game')
  switchBtn.hidden = !isHost || room.phase === 'lobby'
  if (Date.now() >= switchArmedUntil) {
    switchBtn.textContent = 'Promijeni igru'
  }
  if (self !== undefined) {
    byId('player-strip').innerHTML = renderPlayerStripHtml(room, self, isHost)
  }

  const bodyHtml = buildRoomBodyHtml(room, self, isHost)
  const phaseKey = buildPhaseKey(room)
  const activeEl = document.activeElement
  const activeId = activeEl?.id ?? ''
  const isTyping =
    activeEl?.tagName === 'INPUT' &&
    (activeId.indexOf('custom-') === 0 || activeId.indexOf('quiz-') === 0)
  const phaseChanged = phaseKey !== lastPhaseKey
  if ((phaseChanged || !isTyping) && bodyHtml !== lastBodyHtml) {
    lastPhaseKey = phaseKey
    lastBodyHtml = bodyHtml
    renderRoomBodyWithFolds(byId('room-body'), bodyHtml, phaseChanged)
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
        send({
          t: 'hello',
          role: 'guest',
          secret: mySecret(),
          name: myName(),
          hostToken: hostToken !== '' ? hostToken : undefined,
        })
      },
      onMessage: (msg) => {
        if (msg.t === 'welcome') {
          myGuestId = msg.guestId
        } else if (msg.t === 'state') {
          room = msg.s
          if (room.phase === 'ended') {
            showScreen('gone')
            setText('gone-text', 'Domaćin je završio igru.')
            return
          }
          renderRoom()
        } else if (msg.t === 'error') {
          onError(msg.error)
        }
      },
      onStatus: (isOnline) => {
        online = isOnline
        renderHeader()
      },
      onGone: (closeCode) => {
        showScreen('gone')
        setText(
          'gone-text',
          closeCode === 4403
            ? GAMES_ERROR_TEXT.room_full
            : 'Ova igra je završila. Skeniraj novi kod na TV-u.',
        )
      },
    },
  )
}

function onError(error: GamesErrorCode): void {
  if (error === 'room_full' || error === 'ended' || error === 'bad_token') {
    showScreen('gone')
    setText('gone-text', GAMES_ERROR_TEXT[error])
    return
  }
  showToast(GAMES_ERROR_TEXT[error])
}

function joinByTypedCode(): void {
  const input = byId<HTMLInputElement>('join-code')
  const err = byId('join-error')
  const wanted = normalizeCode(input.value)
  if (wanted === null) {
    err.textContent = COPY_HR.badCode
    return
  }
  err.textContent = ''
  void resolveRoomJoin(wanted, 'games').then((result) => {
    if (result.kind === 'found') window.location.href = result.url
    else
      err.textContent =
        result.kind === 'offline' ? COPY_HR.offlineJoin : COPY_HR.noRoom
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
    send({ t: 'rename', name: trimmed })
    showScreen('room')
    renderRoom()
    return
  }
  enterRoom()
}

function handleBodyClick(event: MouseEvent): void {
  const target = event.target
  if (!(target instanceof Element)) return

  const cfgBtn = target.closest('[data-cfg]')
  if (cfgBtn !== null && room !== null) {
    const field = cfgBtn.getAttribute('data-cfg')
    const raw = cfgBtn.getAttribute('data-val') ?? ''
    if (
      field === 'speechSec' ||
      field === 'rebuttalSec' ||
      field === 'roundsPerMatch' ||
      field === 'matchesCount'
    ) {
      send({ t: 'configDebate', patch: { [field]: Number(raw) } })
    } else if (field === 'personaMode' || field === 'rotationMode') {
      send({ t: 'configDebate', patch: { [field]: raw } })
    }
    return
  }

  const toggleBtn = target.closest('[data-toggle]')
  if (toggleBtn !== null && room !== null) {
    const field = toggleBtn.getAttribute('data-toggle') as
      | 'twistRound'
      | 'guessBonus'
    send({
      t: 'configDebate',
      patch: { [field]: !room.debateConfig[field] },
    })
    return
  }

  const topicBtn = target.closest('[data-topic]')
  if (topicBtn !== null && room !== null) {
    const id = topicBtn.getAttribute('data-topic') ?? ''
    if (id === 'ALL') {
      send({ t: 'configDebate', patch: { selectedTopicIds: [] } })
    } else {
      const current = room.debateConfig.selectedTopicIds
      const next =
        current.length === 0
          ? [id]
          : current.indexOf(id) !== -1
            ? current.filter((x) => x !== id)
            : [...current, id]
      send({ t: 'configDebate', patch: { selectedTopicIds: next } })
    }
    return
  }

  const delBtn = target.closest('[data-del-prompt]')
  if (delBtn !== null) {
    const promptId = delBtn.getAttribute('data-del-prompt') ?? ''
    send({ t: 'removeCustomPrompt', promptId })
    return
  }

  const flavorBtn = target.closest('[data-pick-flavor]')
  if (flavorBtn !== null) {
    const flavorId = flavorBtn.getAttribute('data-pick-flavor') as QuizFlavorId
    send({ t: 'setFlavor', flavorId })
    return
  }

  const teamBtn = target.closest('[data-pick-team]')
  if (teamBtn !== null) {
    const teamId = teamBtn.getAttribute('data-pick-team') as QuizTeamId
    send({ t: 'setTeam', teamId })
    return
  }

  const qcfgBtn = target.closest('[data-qcfg]')
  if (qcfgBtn !== null && room !== null) {
    const field = qcfgBtn.getAttribute('data-qcfg')
    const raw = qcfgBtn.getAttribute('data-val') ?? ''
    if (field === 'answerSec' || field === 'questionCount') {
      send({ t: 'configQuiz', patch: { [field]: Number(raw) } })
    } else if (field === 'autoAdvanceSec') {
      send({
        t: 'configQuiz',
        patch: { autoAdvanceSec: Number(raw) as QuizAutoAdvanceSec },
      })
    } else if (field === 'teamMode') {
      send({ t: 'configQuiz', patch: { teamMode: raw === 'true' } })
    } else if (field === 'preset') {
      const preset = raw as QuizPresetId
      send({
        t: 'configQuiz',
        patch:
          preset === 'voice_demo'
            ? {
                preset,
                selectedTopicIds: [],
                voiceHost: true,
                waitForRead: true,
                questionCount: 12,
              }
            : { preset, selectedTopicIds: [] },
      })
    }
    return
  }

  const qtoggleBtn = target.closest('[data-qtoggle]')
  if (qtoggleBtn !== null && room !== null) {
    const field = qtoggleBtn.getAttribute('data-qtoggle') as
      | 'waitForRead'
      | 'voiceHost'
      | 'stealEnabled'
    send({ t: 'configQuiz', patch: { [field]: !room.quizConfig[field] } })
    return
  }

  const qtopicBtn = target.closest('[data-qtopic]')
  if (qtopicBtn !== null && room !== null) {
    const id = qtopicBtn.getAttribute('data-qtopic') ?? ''
    if (id === 'ALL') {
      send({ t: 'configQuiz', patch: { selectedTopicIds: [] } })
    } else {
      const current = room.quizConfig.selectedTopicIds
      const next =
        current.length === 0
          ? [id]
          : current.indexOf(id) !== -1
            ? current.filter((x) => x !== id)
            : [...current, id]
      send({ t: 'configQuiz', patch: { selectedTopicIds: next } })
    }
    return
  }

  const delQBtn = target.closest('[data-del-qcustom]')
  if (delQBtn !== null) {
    const questionId = delQBtn.getAttribute('data-del-qcustom') ?? ''
    send({ t: 'removeCustomQuizQuestion', questionId })
    return
  }

  const quizChoiceBtn = target.closest('[data-quiz-choice]')
  if (quizChoiceBtn !== null) {
    const idx = Number(quizChoiceBtn.getAttribute('data-quiz-choice'))
    if (!Number.isNaN(idx)) {
      send({ t: 'quiz', action: { kind: 'submit_answer', choiceIndex: idx } })
    }
    return
  }

  const quizSubmitBtn = target.closest('[data-quiz-submit]')
  if (quizSubmitBtn !== null) {
    const mode = quizSubmitBtn.getAttribute('data-quiz-submit')
    if (mode === 'estimate') {
      const input = document.getElementById(
        'quiz-estimate-input',
      ) as HTMLInputElement | null
      const val = Number(input?.value ?? '')
      if (Number.isNaN(val)) {
        showToast('Upiši brojčanu procjenu.')
        return
      }
      send({
        t: 'quiz',
        action: { kind: 'submit_answer', estimateValue: val },
      })
    } else if (mode === 'type') {
      const input = document.getElementById(
        'quiz-type-input',
      ) as HTMLInputElement | null
      const typed = input?.value.trim() ?? ''
      if (typed === '') {
        showToast('Upiši odgovor prije slanja.')
        input?.focus()
        return
      }
      send({ t: 'quiz', action: { kind: 'submit_answer', typedText: typed } })
    }
    return
  }

  const quizStealBtn = target.closest('[data-quiz-steal]')
  if (quizStealBtn !== null) {
    const targetId = quizStealBtn.getAttribute('data-quiz-steal') ?? ''
    send({ t: 'quiz', action: { kind: 'set_steal', targetId } })
    return
  }

  const quizApproveBtn = target.closest('[data-quiz-approve]')
  if (quizApproveBtn !== null) {
    const guestId = quizApproveBtn.getAttribute('data-quiz-approve') ?? ''
    send({ t: 'quiz', action: { kind: 'approve_answer', guestId } })
    return
  }

  const quizBtn = target.closest('[data-quiz]')
  if (quizBtn !== null) {
    const kind = quizBtn.getAttribute('data-quiz') as
      | 'start_answering'
      | 'buy_hint1'
      | 'buy_hint2'
      | 'skip_shield'
      | 'close_question'
      | 'hold_reveal'
      | 'next_question'
      | 'continue_quiz'
      | 'finish_game'
    send({ t: 'quiz', action: { kind } })
    return
  }

  const actBtn = target.closest('[data-act]')
  if (actBtn !== null) {
    const act = actBtn.getAttribute('data-act')
    if (act === 'start-game') send({ t: 'startGame' })
    else if (act === 'play-again') send({ t: 'playAgain' })
    else if (act === 'toggle-scoreboard') send({ t: 'toggleScoreboard' })
    else if (act === 'close-scoreboard')
      send({ t: 'toggleScoreboard', open: false })
    else if (act === 'switch-debate')
      send({ t: 'selectGame', gameId: 'debate' })
    else if (act === 'add-quiz-custom') {
      const prompt = (
        document.getElementById('quiz-custom-prompt') as HTMLInputElement | null
      )?.value.trim()
      const answer = (
        document.getElementById('quiz-custom-answer') as HTMLInputElement | null
      )?.value.trim()
      const wrongRaw =
        (
          document.getElementById(
            'quiz-custom-wrong',
          ) as HTMLInputElement | null
        )?.value ?? ''
      const hint =
        (document.getElementById('quiz-custom-hint') as HTMLInputElement | null)
          ?.value ?? ''
      if (prompt === undefined || prompt.length < 6) {
        showToast('Upiši pitanje od barem 6 znakova.')
        return
      }
      if (answer === undefined || answer.length < 1) {
        showToast('Upiši točan odgovor.')
        return
      }
      const wrongs = wrongRaw
        .split(';')
        .map((s) => s.trim())
        .filter((s) => s !== '')
      if (wrongs.length > 0) {
        const opts = [answer, ...wrongs.slice(0, 3)]
        const insertAt = Math.floor(Math.random() * opts.length)
        const swapped = opts[insertAt] as string
        opts[insertAt] = answer
        opts[0] = swapped
        send({
          t: 'addCustomQuizQuestion',
          kind: 'choice',
          prompt,
          options: opts,
          correctIndex: insertAt,
          hint,
        })
      } else {
        send({
          t: 'addCustomQuizQuestion',
          kind: 'type',
          prompt,
          answerText: answer,
          hint,
        })
      }
      lastBodyHtml = ''
    } else if (act === 'add-custom') {
      const readVal = (id: string): string =>
        (document.getElementById(id) as HTMLInputElement | null)?.value ?? ''
      const statement = readVal('custom-statement').trim()
      const stanceA = readVal('custom-stance-a')
      const stanceB = readVal('custom-stance-b')
      if (statement.length < 6) {
        showToast('Upiši tvrdnju od barem 6 znakova.')
        return
      }
      send({ t: 'addCustomPrompt', statement, stanceA, stanceB })
      lastBodyHtml = ''
    }
    return
  }

  const debateBtn = target.closest('[data-debate]')
  if (debateBtn !== null) {
    const kind = debateBtn.getAttribute('data-debate') as
      | 'start_round'
      | 'skip_prep'
      | 'finish_turn'
      | 'buy_hint'
      | 'force_word'
      | 'swap_persona'
      | 'close_vote'
      | 'close_guess'
      | 'next_step'
      | 'continue_match'
      | 'finish_game'
    send({ t: 'debate', action: { kind } })
    return
  }

  const overrideBtn = target.closest('[data-override]')
  if (overrideBtn !== null) {
    const winner = overrideBtn.getAttribute('data-override') as
      | 'a'
      | 'b'
      | 'tie'
    send({
      t: 'debate',
      action: { kind: 'close_vote', overrideWinner: winner },
    })
    return
  }

  const reactBtn = target.closest('[data-react]')
  if (reactBtn !== null) {
    const kind = reactBtn.getAttribute('data-react') as ReactionKind
    send({ t: 'react', kind })
    return
  }

  const voteBtn = target.closest('[data-vote]')
  if (voteBtn !== null) {
    const side = voteBtn.getAttribute('data-vote') as 'a' | 'b'
    send({ t: 'debate', action: { kind: 'vote', side } })
    return
  }

  const selectGameBtn = target.closest('[data-select-game]')
  if (selectGameBtn !== null) {
    const picked = selectGameBtn.getAttribute('data-select-game')
    if (
      (picked === 'debate' || picked === 'quiz') &&
      room !== null &&
      room.gameId !== picked
    ) {
      send({ t: 'selectGame', gameId: picked })
    }
    return
  }

  const guessBtn = target.closest('[data-guess-side]')
  if (guessBtn !== null) {
    const side = guessBtn.getAttribute('data-guess-side')
    const id = guessBtn.getAttribute('data-guess-id') as DebatePersonaId
    send({
      t: 'debate',
      action:
        side === 'a'
          ? { kind: 'guess', guessA: id }
          : { kind: 'guess', guessB: id },
    })
  }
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
      copy: GAMES_QR_COPY,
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
    const now = Date.now()
    const btn = byId('btn-switch-game')
    if (now < switchArmedUntil) {
      switchArmedUntil = 0
      window.clearTimeout(switchArmTimer)
      btn.textContent = 'Promijeni igru'
      const other = room.gameId === 'quiz' ? 'debate' : 'quiz'
      send({ t: 'selectGame', gameId: other })
      return
    }
    switchArmedUntil = now + 3500
    btn.textContent = 'Dodirni opet za prebacivanje'
    window.clearTimeout(switchArmTimer)
    switchArmTimer = window.setTimeout(() => {
      switchArmedUntil = 0
      btn.textContent = 'Promijeni igru'
    }, 3600)
  })
  byId('btn-end').addEventListener('click', () => {
    send({ t: 'end' })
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
bindTapTooltips()
mountThemeSwitcher(byId('btn-theme'), (theme) => {
  if (me()?.isHost === true) {
    lastRoomTheme = theme
    send({ t: 'setTheme', theme })
  }
})
mountGuideOverlay(byId('btn-guide'), GAMES_GUIDE_OPTIONS)
setText('tv-address', `${window.location.host}/games`)
bind()
parseRoute()
if (code === null) {
  showScreen('join')
} else if (myName() === '') {
  showScreen('name')
  byId<HTMLInputElement>('name-input').focus()
} else {
  enterRoom()
}
