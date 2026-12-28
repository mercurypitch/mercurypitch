// ============================================================
// Party Games phone controller — QR join, name, host setup & live play
// ============================================================

import { byId, escapeHtml, formatCode, randomHex, setText, store, } from '../../party-shared/client/dom'
import { partyIconSvg } from '../../party-shared/client/icons'
import type { RoomConnection } from '../../party-shared/client/socket'
import { connectRoom } from '../../party-shared/client/socket'
import { applyPartyTheme, bindTapTooltips, initPartyTheme, mountGuideOverlay, mountThemeSwitcher, } from '../../party-shared/client/themes'
import type { PartyThemeId } from '../../party-shared/src/themes'
import type { DebatePersonaId, ReactionKind } from '../games/debate/types'
import { FLAVOR_BY_ID } from '../games/quiz/flavors'
import type { QuizFlavorId, QuizPresetId, QuizTeamId, } from '../games/quiz/types'
import { COPY_HR } from '../src/i18n-hr'
import type { GamesClientMessage, GamesErrorCode, GamesServerMessage, PublicPlayer, PublicRoomState, } from '../src/protocol'
import { GAMES_ERROR_TEXT } from '../src/protocol'
import { renderDebatePhone, renderHostSetup, renderScoreboardPhone, } from './guest-debate'
import { renderQuizLobbyPhone, renderQuizPhone, renderQuizScoreboardPhone, } from './guest-quiz'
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
  byId('players-list').innerHTML = state.players
    .map((p) => {
      const canPromote = isHost && !p.isHost
      return `
        <li class="player-row">
          <span class="player-row-left">
            <strong class="player-row-name">${escapeHtml(p.name)}</strong>
            ${p.isHost ? `<span class="me-host-pill">${escapeHtml(COPY_HR.hostBadge)}</span>` : ''}
          </span>
          <span class="player-row-right">
            <strong class="player-row-pts">${escapeHtml(COPY_HR.pointsShort(p.points))}</strong>
            ${canPromote ? `<button type="button" class="host-pass-btn" data-make-host="${escapeHtml(p.id)}" aria-label="${escapeHtml(COPY_HR.makeHost)}" title="${escapeHtml(COPY_HR.makeHost)}">${partyIconSvg('hostCrown', 'mp-ic')}</button>` : ''}
          </span>
        </li>`
    })
    .join('')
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
  if (self !== undefined) {
    const flavorChip =
      room.gameId === 'quiz'
        ? `<img class="me-avatar" src="${escapeHtml(FLAVOR_BY_ID[self.flavorId].image)}" alt="" style="border-color:${FLAVOR_BY_ID[self.flavorId].accent}" />`
        : ''
    byId('player-strip').innerHTML = `
      <div class="me-badge">
        ${flavorChip}
        <span class="me-name">${escapeHtml(self.name)}</span>
        ${isHost ? `<span class="me-host-pill">${escapeHtml(COPY_HR.hostBadge)}</span>` : ''}
      </div>
      <div class="me-points">${escapeHtml(COPY_HR.pointsShort(self.points))}</div>`
  }

  let bodyHtml = ''
  if (room.phase === 'lobby') {
    if (room.gameId === 'quiz') {
      bodyHtml = renderQuizLobbyPhone(room, self, isHost)
    } else if (isHost) {
      bodyHtml = renderHostSetup(room)
    } else {
      bodyHtml = `
        <section class="card">
          <h2 class="card-title">${escapeHtml(COPY_HR.waitingForHost)}</h2>
        </section>`
    }
  } else if (room.phase === 'playing') {
    bodyHtml =
      room.gameId === 'quiz'
        ? renderQuizPhone(room, self, isHost, Date.now())
        : renderDebatePhone(room, isHost, Date.now())
  } else if (room.phase === 'scoreboard') {
    bodyHtml =
      room.gameId === 'quiz'
        ? renderQuizScoreboardPhone(room, isHost, false)
        : renderScoreboardPhone(room, isHost, false)
  }

  const phaseKey =
    room.gameId === 'quiz'
      ? `${room.gameId}:${room.phase}:${room.scoreboardOpen ? 1 : 0}:${room.quiz?.questionIndex ?? -1}:${room.quiz?.phase ?? ''}:${room.quiz?.myQuiz?.locked === true ? 1 : 0}:${room.quiz?.myQuiz?.hintsBought ?? 0}`
      : `${room.gameId}:${room.phase}:${room.scoreboardOpen ? 1 : 0}:${room.debate?.matchNumber ?? -1}:${room.debate?.round ?? -1}:${room.debate?.phase ?? ''}`

  // Avoid clobbering focused inputs while typing, unless the game phase itself advanced.
  const activeEl = document.activeElement
  const activeId = activeEl?.id ?? ''
  const isTyping =
    activeEl?.tagName === 'INPUT' &&
    (activeId.indexOf('custom-') === 0 || activeId.indexOf('quiz-') === 0)
  const phaseChanged = phaseKey !== lastPhaseKey
  if ((phaseChanged || !isTyping) && bodyHtml !== lastBodyHtml) {
    const container = byId('room-body')
    const openFolds: string[] = []
    const existingFolds = container.querySelectorAll('details[data-fold]')
    for (let i = 0; i < existingFolds.length; i += 1) {
      const f = existingFolds[i] as HTMLDetailsElement
      if (f.open) {
        const key = f.getAttribute('data-fold')
        if (key !== null) openFolds.push(key)
      }
    }
    lastPhaseKey = phaseKey
    lastBodyHtml = bodyHtml
    container.innerHTML = bodyHtml
    if (!phaseChanged && openFolds.length > 0) {
      const nextFolds = container.querySelectorAll('details[data-fold]')
      for (let i = 0; i < nextFolds.length; i += 1) {
        const f = nextFolds[i] as HTMLDetailsElement
        const key = f.getAttribute('data-fold')
        if (key !== null && openFolds.indexOf(key) !== -1) f.open = true
      }
    }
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
  fetch(`/api/games/${wanted}`)
    .then((res) => {
      if (res.ok) window.location.href = `/G/${wanted}`
      else err.textContent = COPY_HR.noRoom
    })
    .catch(() => {
      err.textContent = COPY_HR.offlineJoin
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
    } else if (field === 'teamMode') {
      send({ t: 'configQuiz', patch: { teamMode: raw === 'true' } })
    } else if (field === 'preset') {
      send({
        t: 'configQuiz',
        patch: { preset: raw as QuizPresetId, selectedTopicIds: [] },
      })
    }
    return
  }

  const qtoggleBtn = target.closest('[data-qtoggle]')
  if (qtoggleBtn !== null && room !== null) {
    const field = qtoggleBtn.getAttribute('data-qtoggle') as
      | 'waitForRead'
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
      const statement = (
        document.getElementById('custom-statement') as HTMLInputElement | null
      )?.value.trim()
      const stanceA =
        (document.getElementById('custom-stance-a') as HTMLInputElement | null)
          ?.value ?? ''
      const stanceB =
        (document.getElementById('custom-stance-b') as HTMLInputElement | null)
          ?.value ?? ''
      if (statement === undefined || statement.length < 6) {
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
mountGuideOverlay(byId('btn-guide'), {
  title: 'Kako se igra',
  rules: [
    'Skeniraj QR kod mobitelom. TV je pozornica, mobitel je tvoj kontroler.',
    'Prvi igrač je domaćin i bira pravila. Ulogu domaćina možeš prenijeti bilo kome u listi igrača.',
    'Dodirni ikonu ako želiš kratko objašnjenje što radi.',
  ],
  icons: [
    {
      icon: 'leadMic',
      title: '1. Glavni argument',
      desc: 'Govori prvi i otvara rundu u svojoj personi.',
    },
    {
      icon: 'replicaBolt',
      title: '2. Replika',
      desc: 'Kratki protunapad odmah nakon protivnika.',
    },
    {
      icon: 'secretMask',
      title: 'Tajna persona',
      desc: 'Samo govornik vidi ulogu, publika pogađa na kraju.',
    },
    {
      icon: 'stealHeist',
      title: 'Krađa bodova',
      desc: 'Ulog 30 bod. Ako pogodiš a meta promaši, uzimaš 100.',
    },
    {
      icon: 'hintBulb',
      title: 'Hint + 50/50',
      desc: 'Otključava trag i briše dva kriva odgovora.',
    },
    {
      icon: 'hostCrown',
      title: 'Prenesi domaćina',
      desc: 'Prebacuje vođenje igre drugom igraču.',
    },
  ],
})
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
