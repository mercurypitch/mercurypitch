// ============================================================
// TV Debate stage renderer — Bez Filtera arena, twist slam, reveal & podium
// ============================================================

import { escapeHtml } from '../../party-shared/client/dom'
import { inkOf } from '../../party-shared/client/guest-light'
import { PERSONA_BY_ID } from '../games/debate/personas'
import type { DebateSide, PublicDebater, PublicDebateView, } from '../games/debate/types'
import { COPY_HR } from '../src/i18n-hr'
import type { GamesClientMessage, PublicPlayer, PublicRoomState, } from '../src/protocol'

export interface TvControlSpec {
  primaryLabel: string | null
  primaryMessage: GamesClientMessage | null
  secondaryLabel: string | null
  secondaryMessage: GamesClientMessage | null
}

function playerName(room: PublicRoomState, guestId: string): string {
  const found = room.players.find((p) => p.id === guestId)
  return found !== undefined ? found.name : 'Igrač'
}

export function formatRemaining(endsAt: number | null, nowMs: number): string {
  if (endsAt === null) return ''
  const sec = Math.max(0, Math.ceil((endsAt - nowMs) / 1000))
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return m > 0 ? `${m}:${s < 10 ? `0${s}` : s}` : `${s}s`
}

function mysterySvg(): string {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.5 9a2.8 2.8 0 0 1 5.3 1c0 2-2.8 2.5-2.8 4.2"/><circle cx="12" cy="18" r="0.8" fill="currentColor"/><circle cx="12" cy="12" r="9.5"/></svg>'
}

function renderPips(won: number, total: number): string {
  const needed = Math.ceil(total / 2)
  let html = '<div class="round-pips">'
  for (let i = 0; i < needed; i += 1) {
    html += `<span class="round-pip ${i < won ? 'is-won' : ''}"></span>`
  }
  html += '</div>'
  return html
}

function renderDebaterCard(
  room: PublicRoomState,
  debate: PublicDebateView,
  side: DebateSide,
  debater: PublicDebater,
): string {
  const name = playerName(room, debater.guestId)
  const color = inkOf(debater.guestId)
  const isSpeaking = debate.activeSpeakerSide === side
  const otherSpeaking =
    debate.activeSpeakerSide !== null && debate.activeSpeakerSide !== side
  const isWinner =
    (debate.phase === 'round_result' &&
      debate.lastRoundOutcome?.winner === side) ||
    (debate.phase === 'match_result' && debate.matchWinner === side)

  const classes = [
    'debater-card',
    side === 'a' ? 'side-a' : 'side-b',
    isSpeaking ? 'is-speaking' : '',
    otherSpeaking ? 'is-dim' : '',
    isWinner ? 'is-winner' : '',
  ]
    .filter(Boolean)
    .join(' ')

  const persona =
    debater.personaId !== null ? PERSONA_BY_ID[debater.personaId] : null
  const revealClass =
    debate.phase === 'match_result' && debate.personaMode === 'secret'
      ? 'is-revealed'
      : ''

  const portraitHtml =
    persona !== null
      ? `<div class="portrait-wrap ${revealClass}">
           <img src="${escapeHtml(persona.image)}" alt="${escapeHtml(persona.name)}" />
         </div>`
      : `<div class="portrait-wrap">
           <div class="mystery-portrait">
             ${mysterySvg()}
             <span class="mystery-label">${escapeHtml(COPY_HR.debate.mysteryPersona)}</span>
           </div>
         </div>`

  let turnBadge = ''
  const isLead = debate.leadSide === side
  if (isSpeaking) {
    const isReb = debate.phase === 'rebuttal'
    turnBadge = `<span class="turn-tag ${isReb ? 'is-rebuttal' : ''}">${escapeHtml(
      isReb ? COPY_HR.debate.rebuttalBadge : COPY_HR.debate.arguingBadge,
    )}</span>`
  } else if (
    debate.phase === 'match_intro' ||
    debate.phase === 'twist_reveal' ||
    debate.phase === 'prep'
  ) {
    turnBadge = `<span class="turn-tag ${isLead ? 'is-lead' : 'is-replica'}">${escapeHtml(
      isLead ? COPY_HR.debate.leadPrepBadge : COPY_HR.debate.replicaPrepBadge,
    )}</span>`
  } else if (debate.phase === 'arguing') {
    turnBadge = `<span class="turn-tag is-replica">${escapeHtml(COPY_HR.debate.nextReplicaBadge)}</span>`
  } else if (debate.phase === 'rebuttal') {
    turnBadge = `<span class="turn-tag is-done">${escapeHtml(COPY_HR.debate.doneArgumentBadge)}</span>`
  }

  const personaLine =
    persona !== null
      ? `<div class="debater-persona">${escapeHtml(persona.name)}</div>`
      : ''

  const forcedHtml =
    debater.forcedWord !== null
      ? `<div class="forced-word-chip">Ubaci riječ: &ldquo;${escapeHtml(debater.forcedWord)}&rdquo;</div>`
      : ''

  const stealth =
    debate.phase === 'match_result' &&
    ((side === 'a' && debate.stealthBonusA) ||
      (side === 'b' && debate.stealthBonusB))
      ? `<span class="stealth-pill">${escapeHtml(COPY_HR.debate.stealthBadge)}</span>`
      : ''

  return `
    <article class="${classes}">
      ${portraitHtml}
      <div class="debater-info">
        ${turnBadge}
        <div class="debater-name" style="color:${color}">${escapeHtml(name)}</div>
        ${personaLine}
        <div class="debater-stance">${escapeHtml(debater.stance)}</div>
        ${forcedHtml}
        ${renderPips(debater.roundsWon, debate.totalRounds)}
        ${stealth}
      </div>
    </article>`
}

function renderPhaseFooter(
  room: PublicRoomState,
  debate: PublicDebateView,
): string {
  const nameA = playerName(room, debate.sideA.guestId)
  const nameB = playerName(room, debate.sideB.guestId)

  if (debate.phase === 'match_intro') {
    const modeSub =
      debate.personaMode === 'secret'
        ? 'Tajne persone na mobitelima'
        : debate.personaMode === 'audience'
          ? 'Publika vidi persone na mobitelima'
          : 'Javne persone'
    return `
      <div class="phase-banner">
        <div class="phase-banner-title">${escapeHtml(nameA)} vs ${escapeHtml(nameB)}</div>
        <div class="phase-banner-sub">${escapeHtml(modeSub)}</div>
      </div>`
  }

  if (debate.phase === 'prep') {
    const leadName = debate.leadSide === 'a' ? nameA : nameB
    return `
      <div class="phase-banner">
        <div class="phase-banner-title">${escapeHtml(COPY_HR.debate.prepTitle)}</div>
        <div class="phase-banner-sub">Prvi govori: ${escapeHtml(leadName)} · hintovi i bodovi su na mobitelima</div>
      </div>`
  }

  if (debate.phase === 'voting') {
    const sub =
      debate.eligibleVoterCount > 0
        ? `Glasalo ${debate.voteCount} / ${debate.eligibleVoterCount}`
        : 'Domaćin bira pobjednika na mobitelu ili OK za izjednačeno'
    return `
      <div class="phase-banner">
        <div class="phase-banner-title">${escapeHtml(COPY_HR.debate.votingTitle)}</div>
        <div class="phase-banner-sub">${escapeHtml(sub)}</div>
      </div>`
  }

  if (debate.phase === 'round_result' && debate.lastRoundOutcome !== null) {
    const { votesA, votesB, winner } = debate.lastRoundOutcome
    const total = Math.max(1, votesA + votesB)
    const pctA = votesA + votesB === 0 ? 50 : Math.round((votesA / total) * 100)
    const pctB = 100 - pctA
    const title =
      winner === 'a'
        ? `${COPY_HR.debate.roundWinnerLabel}: ${nameA} (+3 bod.)`
        : winner === 'b'
          ? `${COPY_HR.debate.roundWinnerLabel}: ${nameB} (+3 bod.)`
          : `${COPY_HR.debate.roundTieLabel} (+1 bod svakome)`
    const miniRows = [...room.players]
      .sort((a, b) => b.points - a.points || b.roundsWon - a.roundsWon)
      .slice(0, 6)
      .map(
        (p, i) => `
        <div class="mini-stand-chip">
          <span class="mini-rank">#${i + 1}</span>
          <span style="color:${inkOf(p.id)};font-weight:600">${escapeHtml(p.name)}</span>
          <span class="mini-pts">${p.points}</span>
        </div>`,
      )
      .join('')
    return `
      <div class="vote-bar-wrap">
        <div class="vote-bar-head">
          <span style="color:${inkOf(debate.sideA.guestId)}">${escapeHtml(nameA)}: ${votesA}</span>
          <span>${escapeHtml(title)}</span>
          <span style="color:${inkOf(debate.sideB.guestId)}">${escapeHtml(nameB)}: ${votesB}</span>
        </div>
        <div class="vote-track">
          <div class="vote-fill-a" style="width:${pctA}%"></div>
          <div class="vote-fill-b" style="width:${pctB}%"></div>
        </div>
      </div>
      <div class="quiz-mini-board">${miniRows}</div>`
  }

  if (debate.phase === 'persona_guess') {
    return `
      <div class="phase-banner">
        <div class="phase-banner-title">${escapeHtml(COPY_HR.debate.guessTitle)}</div>
        <div class="phase-banner-sub">Poslano ${debate.guessCount} / ${debate.eligibleVoterCount} pogađanja</div>
      </div>`
  }

  if (debate.phase === 'match_result') {
    const winnerText =
      debate.matchWinner === 'a'
        ? `${COPY_HR.debate.matchWinnerLabel}: ${nameA} (+4 bod.)`
        : debate.matchWinner === 'b'
          ? `${COPY_HR.debate.matchWinnerLabel}: ${nameB} (+4 bod.)`
          : COPY_HR.debate.matchTieLabel
    const topGuessers = debate.guessResults
      .filter((g) => g.correctCount > 0)
      .map((g) => `${playerName(room, g.guestId)} (+${g.correctCount})`)
      .join(', ')
    return `
      <div class="phase-banner">
        <div class="phase-banner-title">${escapeHtml(COPY_HR.debate.revealTitle)} · ${escapeHtml(winnerText)}</div>
        <div class="phase-banner-sub">${escapeHtml(topGuessers !== '' ? `Pogodili: ${topGuessers}` : `Rezultat: ${debate.sideA.roundsWon} : ${debate.sideB.roundsWon}`)}</div>
      </div>`
  }

  return ''
}

export function renderDebateStage(
  room: PublicRoomState,
  nowMs: number,
): string {
  const debate = room.debate
  if (debate === null) return ''

  const timerText = formatRemaining(debate.phaseEndsAt, nowMs)
  const urgent =
    debate.phaseEndsAt !== null && debate.phaseEndsAt - nowMs <= 5500
  const timerHtml =
    timerText !== ''
      ? `<div id="tv-timer" class="timer-box ${urgent ? 'is-urgent' : ''}">${escapeHtml(timerText)}</div>`
      : ''

  const topHtml = `
    <div class="debate-top">
      <div class="stage-meta-line">
        <span class="meta-strong">${escapeHtml(COPY_HR.debate.matchLabel(debate.matchNumber, debate.totalMatches))}</span>
        <span class="spec-sep">·</span>
        <span>${escapeHtml(COPY_HR.debate.roundLabel(debate.round, debate.totalRounds))}</span>
        ${debate.twist !== null ? `<span class="spec-sep">·</span><span class="meta-twist">${escapeHtml(debate.twist.title)}</span>` : ''}
      </div>
      ${timerHtml}
    </div>`

  if (debate.phase === 'twist_reveal' && debate.twist !== null) {
    return `
      ${topHtml}
      <div class="twist-slam">
        <div class="twist-kicker">${escapeHtml(COPY_HR.debate.twistBanner)}</div>
        <h1 class="twist-title">${escapeHtml(debate.twist.title)}</h1>
        <p class="twist-rule">${escapeHtml(debate.twist.rule)}</p>
      </div>`
  }

  const twistStrip =
    debate.twist !== null
      ? `<div class="twist-strip"><strong>${escapeHtml(debate.twist.title)}:</strong>${escapeHtml(debate.twist.rule)}</div>`
      : ''

  return `
    ${topHtml}
    <div class="prompt-card">
      <div class="prompt-topic">${escapeHtml(debate.topicName)}</div>
      <h1 class="prompt-text">&ldquo;${escapeHtml(debate.statement)}&rdquo;</h1>
      ${twistStrip}
    </div>
    <div class="arena">
      ${renderDebaterCard(room, debate, 'a', debate.sideA)}
      ${renderDebaterCard(room, debate, 'b', debate.sideB)}
    </div>
    ${renderPhaseFooter(room, debate)}`
}

function roundsLabel(n: number): string {
  if (n % 10 === 1 && n % 100 !== 11) return `${n} runda`
  if (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14)) {
    return `${n} runde`
  }
  return `${n} rundi`
}

export function renderScoreboard(
  room: PublicRoomState,
  isPeek = false,
): string {
  const ranked: PublicPlayer[] = [...room.players].sort(
    (a, b) =>
      b.points - a.points ||
      b.matchesWon - a.matchesWon ||
      b.roundsWon - a.roundsWon,
  )
  const rows = ranked
    .map((player, index) => {
      const rank = index + 1
      const stats = [
        player.matchesWon > 0 ? `${player.matchesWon} pob.` : '',
        player.roundsWon > 0 ? roundsLabel(player.roundsWon) : '',
        player.guessesCorrect > 0 ? `${player.guessesCorrect} pogod.` : '',
      ]
        .filter(Boolean)
        .join(' · ')
      return `
        <div class="podium-row ${rank === 1 ? 'rank-1' : ''}">
          <div class="podium-left">
            <span class="podium-rank">#${rank}</span>
            <span style="color:${inkOf(player.id)}">${escapeHtml(player.name)}</span>
            ${stats !== '' ? `<span class="podium-stats">${escapeHtml(stats)}</span>` : ''}
          </div>
          <span class="podium-pts">${escapeHtml(COPY_HR.pointsShort(player.points))}</span>
        </div>`
    })
    .join('')

  return `
    <h1 class="scoreboard-title">${escapeHtml(isPeek ? COPY_HR.debate.liveStandingsTitle : COPY_HR.debate.scoreboardTitle)}</h1>
    <div class="podium-list">${rows}</div>`
}

export function tvControlsFor(room: PublicRoomState | null): TvControlSpec {
  if (room === null) {
    return {
      primaryLabel: null,
      primaryMessage: null,
      secondaryLabel: null,
      secondaryMessage: null,
    }
  }
  if (room.phase === 'lobby') {
    return {
      primaryLabel: room.players.length >= 2 ? COPY_HR.debate.startGame : null,
      primaryMessage: room.players.length >= 2 ? { t: 'startGame' } : null,
      secondaryLabel: null,
      secondaryMessage: null,
    }
  }
  if (room.phase === 'scoreboard') {
    return {
      primaryLabel: COPY_HR.debate.continueMatch,
      primaryMessage: { t: 'debate', action: { kind: 'continue_match' } },
      secondaryLabel: COPY_HR.backToLobby,
      secondaryMessage: { t: 'playAgain' },
    }
  }
  const debate = room.debate
  if (room.phase !== 'playing' || debate === null) {
    return {
      primaryLabel: null,
      primaryMessage: null,
      secondaryLabel: null,
      secondaryMessage: null,
    }
  }
  switch (debate.phase) {
    case 'match_intro':
      return {
        primaryLabel: COPY_HR.debate.startRound,
        primaryMessage: { t: 'debate', action: { kind: 'start_round' } },
        secondaryLabel: null,
        secondaryMessage: null,
      }
    case 'twist_reveal':
    case 'prep':
      return {
        primaryLabel: COPY_HR.debate.skipPrep,
        primaryMessage: { t: 'debate', action: { kind: 'skip_prep' } },
        secondaryLabel: null,
        secondaryMessage: null,
      }
    case 'arguing':
    case 'rebuttal':
      return {
        primaryLabel: COPY_HR.debate.doneSpeaking,
        primaryMessage: { t: 'debate', action: { kind: 'finish_turn' } },
        secondaryLabel: null,
        secondaryMessage: null,
      }
    case 'voting':
      return {
        primaryLabel: COPY_HR.debate.closeVote,
        primaryMessage: { t: 'debate', action: { kind: 'close_vote' } },
        secondaryLabel: null,
        secondaryMessage: null,
      }
    case 'round_result':
      return {
        primaryLabel:
          debate.round < debate.totalRounds
            ? COPY_HR.debate.nextRound
            : COPY_HR.debate.revealTitle,
        primaryMessage: { t: 'debate', action: { kind: 'next_step' } },
        secondaryLabel: null,
        secondaryMessage: null,
      }
    case 'persona_guess':
      return {
        primaryLabel: COPY_HR.debate.revealTitle,
        primaryMessage: { t: 'debate', action: { kind: 'close_guess' } },
        secondaryLabel: null,
        secondaryMessage: null,
      }
    case 'match_result': {
      const more = debate.matchNumber < debate.totalMatches
      return {
        primaryLabel: more
          ? COPY_HR.debate.nextMatch
          : COPY_HR.debate.finishGame,
        primaryMessage: { t: 'debate', action: { kind: 'next_step' } },
        secondaryLabel: more ? COPY_HR.debate.finishGame : null,
        secondaryMessage: more
          ? { t: 'debate', action: { kind: 'finish_game' } }
          : null,
      }
    }
    default:
      return {
        primaryLabel: null,
        primaryMessage: null,
        secondaryLabel: null,
        secondaryMessage: null,
      }
  }
}
