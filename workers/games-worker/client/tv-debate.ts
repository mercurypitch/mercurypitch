// ============================================================
// TV Debate stage renderer — D1 Split Spotlight flowing arena, twist & podium
// ============================================================

import { escapeHtml } from '../../party-shared/client/dom'
import { inkOf } from '../../party-shared/client/guest-light'
import { partyIconSvg } from '../../party-shared/client/icons'
import { PERSONA_BY_ID } from '../games/debate/personas'
import type { DebatePersonaId, DebateSide, PublicDebater, PublicDebateView, } from '../games/debate/types'
import { COPY_HR } from '../src/i18n-hr'
import type { GamesClientMessage, PublicPlayer, PublicRoomState, } from '../src/protocol'
import type { ScoreboardEntry } from './tv-scoreboard'
import { renderStageScoreboard } from './tv-scoreboard'

const FALLBACK_SKY_PERSONAS: readonly DebatePersonaId[] = [
  'tajkun',
  'kralj',
  'detektiv',
]

export const DEBATE_RING_CIRCUMFERENCE = 440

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

export function debatePhaseDurationMs(room: PublicRoomState): number {
  const debate = room.debate
  if (debate === null) return 30_000
  if (debate.phase === 'arguing') return room.debateConfig.speechSec * 1000
  if (debate.phase === 'rebuttal') return room.debateConfig.rebuttalSec * 1000
  if (debate.phase === 'prep') return 15_000
  if (debate.phase === 'voting') return 22_000
  if (debate.phase === 'persona_guess') return 25_000
  if (debate.phase === 'twist_reveal') return 7_000
  return 30_000
}

export function debateRingOffset(
  endsAt: number | null,
  totalMs: number,
  nowMs: number,
): number {
  if (endsAt === null || totalMs <= 0) return 0
  const rem = Math.max(0, endsAt - nowMs)
  const ratio = Math.max(0, Math.min(1, rem / totalMs))
  return Math.round(DEBATE_RING_CIRCUMFERENCE * (1 - ratio))
}

function renderPips(won: number, total: number): string {
  const needed = Math.ceil(total / 2)
  let html = '<div class="d1-pips">'
  for (let i = 0; i < needed; i += 1) {
    html += `<span class="d1-pip ${i < won ? 'is-won' : ''}"></span>`
  }
  html += '</div>'
  return html
}

function renderDebaterSpotlight(
  room: PublicRoomState,
  debate: PublicDebateView,
  side: DebateSide,
  debater: PublicDebater,
  nowMs: number,
): string {
  const name = playerName(room, debater.guestId)
  const isSpeaking = debate.activeSpeakerSide === side
  const otherSpeaking =
    debate.activeSpeakerSide !== null && debate.activeSpeakerSide !== side
  const isWinner =
    (debate.phase === 'round_result' &&
      debate.lastRoundOutcome?.winner === side) ||
    (debate.phase === 'match_result' && debate.matchWinner === side)
  const isWaiting = otherSpeaking && !isWinner

  const classes = [
    'd1-fighter',
    side === 'a' ? 'is-left' : 'is-right',
    isSpeaking ? 'is-speaking' : '',
    isWaiting ? 'is-waiting' : '',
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

  const portraitInner =
    persona !== null
      ? `<img src="${escapeHtml(persona.image)}" alt="${escapeHtml(persona.name)}" />`
      : `<div class="d1-mystery">
           ${partyIconSvg('secretMask', 'd1-mystery-ic')}
           <span>${escapeHtml(COPY_HR.debate.mysteryPersona)}</span>
         </div>`

  const timerText = isSpeaking ? formatRemaining(debate.phaseEndsAt, nowMs) : ''
  const urgent =
    isSpeaking &&
    debate.phaseEndsAt !== null &&
    debate.phaseEndsAt - nowMs <= 5500
  const totalMs = debatePhaseDurationMs(room)
  const dashOffset = isSpeaking
    ? debateRingOffset(debate.phaseEndsAt, totalMs, nowMs)
    : isWinner
      ? 0
      : DEBATE_RING_CIRCUMFERENCE

  const timerChip =
    timerText !== ''
      ? `<div id="tv-timer" class="d1-timer-chip ${urgent ? 'is-urgent' : ''}">${escapeHtml(timerText)}</div>`
      : ''

  const isLead = debate.leadSide === side
  const roleIcon = isLead
    ? partyIconSvg('leadMic')
    : partyIconSvg('replicaBolt')
  const roleNum = isLead ? '1.' : '2.'
  const roleTitle = isLead
    ? COPY_HR.debate.leadPrepBadge
    : COPY_HR.debate.replicaPrepBadge
  const roleTip = isLead
    ? `${name} otvara rundu glavnim argumentom (${room.debateConfig.speechSec}s).`
    : `${name} daje kratku repliku (${room.debateConfig.rebuttalSec}s) odmah nakon protivnika.`
  const badgeCls =
    isSpeaking || (isLead && debate.activeSpeakerSide === null)
      ? 'is-lead'
      : 'is-replica'
  const showRoleBadge =
    debate.phase !== 'round_result' && debate.phase !== 'match_result'
  const turnBadge = showRoleBadge
    ? `<button type="button" class="role-badge ${badgeCls}" data-tip-title="${escapeHtml(roleTitle)}" data-tip-body="${escapeHtml(roleTip)}">${roleIcon}<span>${roleNum}</span></button>`
    : ''

  const personaLine =
    persona !== null
      ? `<div class="d1-persona">${escapeHtml(persona.name)}</div>`
      : ''

  const forcedHtml =
    debater.forcedWord !== null
      ? `<div class="d1-forced">Ubaci: &ldquo;${escapeHtml(debater.forcedWord)}&rdquo;</div>`
      : ''

  const stealth =
    debate.phase === 'match_result' &&
    ((side === 'a' && debate.stealthBonusA) ||
      (side === 'b' && debate.stealthBonusB))
      ? `<span class="stealth-pill">${escapeHtml(COPY_HR.debate.stealthBadge)}</span>`
      : ''

  const nameCls = isSpeaking || isWinner ? 'd1-name grad-ink' : 'd1-name'

  return `
    <article class="${classes}">
      <div class="d1-spot" aria-hidden="true"></div>
      <div class="d1-ring-wrap">
        <svg class="d1-ring-svg" viewBox="0 0 160 160" aria-hidden="true">
          <circle class="d1-ring-track" cx="80" cy="80" r="70" />
          <circle ${isSpeaking ? 'id="tv-ring-arc"' : ''} class="d1-ring-arc ${urgent ? 'is-urgent' : ''}" cx="80" cy="80" r="70" style="stroke-dashoffset:${dashOffset}" />
        </svg>
        <div class="d1-portrait ${revealClass}">${portraitInner}</div>
        ${timerChip}
      </div>
      <div class="d1-info">
        ${turnBadge}
        <div class="${nameCls}">${escapeHtml(name)}</div>
        ${personaLine}
        <div class="d1-stance">${escapeHtml(debater.stance)}</div>
        ${forcedHtml}
        ${renderPips(debater.roundsWon, debate.totalRounds)}
        ${stealth}
      </div>
    </article>`
}

function votesLabel(n: number): string {
  if (n % 10 === 1 && n % 100 !== 11) return `${n} glas`
  if (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14)) {
    return `${n} glasa`
  }
  return `${n} glasova`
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
      <div class="d1-foot-strip">
        <span class="d1-foot-title">${escapeHtml(nameA)} vs ${escapeHtml(nameB)}</span>
        <span class="spec-sep">·</span>
        <span class="d1-foot-sub">${escapeHtml(modeSub)}</span>
      </div>`
  }

  if (debate.phase === 'prep') {
    const leadName = debate.leadSide === 'a' ? nameA : nameB
    return `
      <div class="d1-foot-strip">
        <span class="d1-foot-title">${escapeHtml(COPY_HR.debate.prepTitle)}</span>
        <span class="spec-sep">·</span>
        <span class="d1-foot-sub">Prvi govori ${escapeHtml(leadName)} · hintovi su na mobitelima</span>
      </div>`
  }

  if (debate.phase === 'voting') {
    const sub =
      debate.eligibleVoterCount > 0
        ? `Glasalo ${debate.voteCount} / ${debate.eligibleVoterCount}`
        : 'Domaćin bira pobjednika na mobitelu'
    return `
      <div class="d1-foot-strip">
        <span class="d1-foot-title">${escapeHtml(COPY_HR.debate.votingTitle)}</span>
        <span class="spec-sep">·</span>
        <span class="d1-foot-sub">${escapeHtml(sub)}</span>
      </div>`
  }

  if (debate.phase === 'round_result' && debate.lastRoundOutcome !== null) {
    const { votesA, votesB, winner, hostDecided } = debate.lastRoundOutcome
    const hasVotes = votesA + votesB > 0
    const pctA = hasVotes
      ? Math.round((votesA / (votesA + votesB)) * 100)
      : winner === 'a'
        ? 100
        : winner === 'b'
          ? 0
          : 50
    const pctB = 100 - pctA
    const prefix = hostDecided === true ? 'Odluka domaćina · ' : ''
    const title =
      winner === 'a'
        ? `${prefix}${COPY_HR.debate.roundWinnerLabel}: ${nameA} (+3 bod.)`
        : winner === 'b'
          ? `${prefix}${COPY_HR.debate.roundWinnerLabel}: ${nameB} (+3 bod.)`
          : `${prefix}${COPY_HR.debate.roundTieLabel} (+1 bod svakome)`
    const leftSideLabel = hasVotes
      ? `${nameA}: ${votesLabel(votesA)}`
      : `${nameA}: ${roundsLabel(debate.sideA.roundsWon)}`
    const rightSideLabel = hasVotes
      ? `${nameB}: ${votesLabel(votesB)}`
      : `${nameB}: ${roundsLabel(debate.sideB.roundsWon)}`
    const miniRows = [...room.players]
      .sort((a, b) => b.points - a.points || b.roundsWon - a.roundsWon)
      .slice(0, 6)
      .map(
        (p, i) => `
        <div class="mini-stand-chip">
          <span class="mini-rank">#${i + 1}</span>
          <span class="mini-name">${escapeHtml(p.name)}</span>
          <span class="mini-pts">${p.points}</span>
        </div>`,
      )
      .join('')
    return `
      <div class="vote-bar-wrap">
        <div class="vote-bar-head">
          <span class="vote-side-a">${escapeHtml(leftSideLabel)}</span>
          <span class="vote-title">${escapeHtml(title)}</span>
          <span class="vote-side-b">${escapeHtml(rightSideLabel)}</span>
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
      <div class="d1-foot-strip">
        <span class="d1-foot-title">${escapeHtml(COPY_HR.debate.guessTitle)}</span>
        <span class="spec-sep">·</span>
        <span class="d1-foot-sub">Poslano ${debate.guessCount} / ${debate.eligibleVoterCount} pogađanja</span>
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
      <div class="d1-foot-strip">
        <span class="d1-foot-title">${escapeHtml(COPY_HR.debate.revealTitle)} · ${escapeHtml(winnerText)}</span>
        <span class="spec-sep">·</span>
        <span class="d1-foot-sub">${escapeHtml(topGuessers !== '' ? `Pogodili: ${topGuessers}` : `Rezultat: ${debate.sideA.roundsWon} : ${debate.sideB.roundsWon}`)}</span>
      </div>`
  }

  return ''
}

function debateModeMeta(mode: PublicDebateView['personaMode']): {
  icon: string
  label: string
  tip: string
} {
  if (mode === 'secret') {
    return {
      icon: partyIconSvg('secretMask', 'meta-ic'),
      label: COPY_HR.debate.personaSecret,
      tip: 'Samo govornici vide svoju personu. Publika pogađa na kraju.',
    }
  }
  if (mode === 'audience') {
    return {
      icon: partyIconSvg('audienceEye', 'meta-ic'),
      label: COPY_HR.debate.personaAudience,
      tip: 'Publika vidi persone na mobitelima i ocjenjuje glumu.',
    }
  }
  return {
    icon: partyIconSvg('audienceEye', 'meta-ic'),
    label: COPY_HR.debate.personaPublic,
    tip: 'Svi vide persone na TV ekranu.',
  }
}

function renderTopTimer(debate: PublicDebateView, nowMs: number): string {
  if (debate.activeSpeakerSide !== null) return ''
  const timerText = formatRemaining(debate.phaseEndsAt, nowMs)
  if (timerText === '') return ''
  const urgent =
    debate.phaseEndsAt !== null && debate.phaseEndsAt - nowMs <= 5500
  return `<div id="tv-timer" class="timer-pill-tv ${urgent ? 'is-urgent' : ''}">${escapeHtml(timerText)}</div>`
}

export function renderDebateStage(
  room: PublicRoomState,
  nowMs: number,
): string {
  const debate = room.debate
  if (debate === null) return ''

  const mode = debateModeMeta(debate.personaMode)
  const twistMeta =
    debate.twist !== null
      ? `<span class="spec-sep">·</span><span class="meta-twist">${partyIconSvg('twistVortex', 'meta-ic')}<span>${escapeHtml(debate.twist.title)}</span></span>`
      : ''

  const topHtml = `
    <div class="debate-top">
      <div class="stage-meta-line">
        <span class="meta-strong">${escapeHtml(COPY_HR.debate.matchLabel(debate.matchNumber, debate.totalMatches))}</span>
        <span class="spec-sep">·</span>
        <span>${escapeHtml(COPY_HR.debate.roundLabel(debate.round, debate.totalRounds))}</span>
        <span class="spec-sep">·</span>
        <button type="button" class="meta-mode-chip" data-tip-title="${escapeHtml(mode.label)}" data-tip-body="${escapeHtml(mode.tip)}">${mode.icon}<span>${escapeHtml(mode.label)}</span></button>
        ${twistMeta}
      </div>
      ${renderTopTimer(debate, nowMs)}
    </div>`

  if (debate.phase === 'twist_reveal' && debate.twist !== null) {
    return `
      ${topHtml}
      <div class="twist-slam">
        <div class="twist-icon-halo">${partyIconSvg('twistVortex', 'twist-hero-ic')}</div>
        <div class="twist-kicker">${escapeHtml(COPY_HR.debate.twistBanner)}</div>
        <h1 class="twist-title grad-ink">${escapeHtml(debate.twist.title)}</h1>
        <p class="twist-rule">${escapeHtml(debate.twist.rule)}</p>
      </div>`
  }

  const twistStrip =
    debate.twist !== null
      ? `<div class="d1-twist-line">${partyIconSvg('twistVortex', 'meta-ic')}<strong>${escapeHtml(debate.twist.title)}:</strong> <span>${escapeHtml(debate.twist.rule)}</span></div>`
      : ''

  return `
    ${topHtml}
    <div class="d1-quote-wrap">
      <div class="d1-kicker">${escapeHtml(debate.topicName)}</div>
      <h1 class="d1-quote">&ldquo;${escapeHtml(debate.statement)}&rdquo;</h1>
      <div class="d1-rule" aria-hidden="true"></div>
      ${twistStrip}
    </div>
    <div class="d1-duel">
      ${renderDebaterSpotlight(room, debate, 'a', debate.sideA, nowMs)}
      <div class="d1-vs" aria-hidden="true"><span>VS</span></div>
      ${renderDebaterSpotlight(room, debate, 'b', debate.sideB, nowMs)}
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

function rankedDebatePlayers(room: PublicRoomState): PublicPlayer[] {
  return [...room.players].sort(
    (a, b) =>
      b.points - a.points ||
      b.matchesWon - a.matchesWon ||
      b.roundsWon - a.roundsWon,
  )
}

export function renderDebateLobbyRoster(room: PublicRoomState): string {
  const count = room.players.length
  if (count === 0) return ''

  // 1-4 players: Option B circular initial medallion + extended plaque
  if (count <= 4) {
    const cards = room.players
      .map((p) => {
        const ink = inkOf(p.id)
        const initial =
          p.name.trim() !== '' ? p.name.trim().charAt(0).toUpperCase() : '?'
        return `
          <div class="medallion-card is-debate-card ${p.online ? '' : 'is-offline'}">
            <div class="medallion-disc is-monogram" style="border-color:${ink};color:${ink}">
              <span>${escapeHtml(initial)}</span>
            </div>
            <div class="medallion-plaque">
              <div class="medallion-name">
                <span>${escapeHtml(p.name)}</span>
                ${p.isHost ? `<span class="host-tag">${escapeHtml(COPY_HR.hostBadge)}</span>` : ''}
              </div>
              <div class="medallion-tag">${p.isHost ? 'Vodi debatu' : 'Spreman za debatu'}</div>
            </div>
          </div>`
      })
      .join('')
    return `<div class="lobby-medallions ${count <= 2 ? 'is-duo' : ''}">${cards}</div>`
  }

  // 5+ players: big sofa-legible cards with monogram badges
  const tier = count <= 9 ? 'is-d9' : 'is-d16'
  const cards = room.players
    .map((p) => {
      const ink = inkOf(p.id)
      const initial =
        p.name.trim() !== '' ? p.name.trim().charAt(0).toUpperCase() : '?'
      return `
        <div class="debate-lobby-card ${p.online ? '' : 'is-offline'}">
          <div class="debate-lobby-disc" style="border-color:${ink};color:${ink}">${escapeHtml(initial)}</div>
          <div class="debate-lobby-meta">
            <span class="debate-lobby-name">${escapeHtml(p.name)}</span>
            ${p.isHost ? `<span class="host-tag">${escapeHtml(COPY_HR.hostBadge)}</span>` : ''}
          </div>
        </div>`
    })
    .join('')
  return `<div class="lobby-debate-grid ${tier}">${cards}</div>`
}

export function debateScoreboardSkyImages(room: PublicRoomState): string[] {
  const ranked = rankedDebatePlayers(room)
  const imgs: string[] = []
  for (const p of ranked) {
    if (p.lastPersonaId !== null) {
      const img = PERSONA_BY_ID[p.lastPersonaId]?.image
      if (img !== undefined && imgs.indexOf(img) === -1) imgs.push(img)
    }
    if (imgs.length >= 3) break
  }
  for (const fallbackId of FALLBACK_SKY_PERSONAS) {
    if (imgs.length >= 3) break
    const img = PERSONA_BY_ID[fallbackId].image
    if (imgs.indexOf(img) === -1) imgs.push(img)
  }
  return imgs
}

export function renderScoreboard(
  room: PublicRoomState,
  isPeek = false,
): string {
  const ranked = rankedDebatePlayers(room)
  const entries: ScoreboardEntry[] = ranked.map((player) => {
    const persona =
      player.lastPersonaId !== null ? PERSONA_BY_ID[player.lastPersonaId] : null
    const stats = [
      persona !== null ? persona.name : '',
      player.matchesWon > 0 ? `${player.matchesWon} pob.` : '',
      player.roundsWon > 0 ? roundsLabel(player.roundsWon) : '',
      player.guessesCorrect > 0 ? `${player.guessesCorrect} pogod.` : '',
    ]
      .filter(Boolean)
      .join(' · ')
    return {
      id: player.id,
      name: player.name,
      ink: inkOf(player.id),
      points: player.points,
      pointsLabel: COPY_HR.pointsShort(player.points),
      image: persona !== null ? persona.image : null,
      accent: persona !== null ? persona.accent : inkOf(player.id),
      roleLabel: persona !== null ? persona.name : '',
      statsLine: stats,
    }
  })

  return renderStageScoreboard({
    entries,
    skyImages: debateScoreboardSkyImages(room),
    peekTitle: isPeek ? COPY_HR.debate.liveStandingsTitle : '',
  })
}

const EMPTY_CONTROLS: TvControlSpec = {
  primaryLabel: null,
  primaryMessage: null,
  secondaryLabel: null,
  secondaryMessage: null,
}

function primaryOnly(label: string, msg: GamesClientMessage): TvControlSpec {
  return {
    primaryLabel: label,
    primaryMessage: msg,
    secondaryLabel: null,
    secondaryMessage: null,
  }
}

function debatePhaseControls(debate: PublicDebateView): TvControlSpec {
  switch (debate.phase) {
    case 'match_intro':
      return primaryOnly(COPY_HR.debate.startRound, {
        t: 'debate',
        action: { kind: 'start_round' },
      })
    case 'twist_reveal':
    case 'prep':
      return primaryOnly(COPY_HR.debate.skipPrep, {
        t: 'debate',
        action: { kind: 'skip_prep' },
      })
    case 'arguing':
    case 'rebuttal':
      return primaryOnly(COPY_HR.debate.doneSpeaking, {
        t: 'debate',
        action: { kind: 'finish_turn' },
      })
    case 'voting':
      return primaryOnly(COPY_HR.debate.closeVote, {
        t: 'debate',
        action: { kind: 'close_vote' },
      })
    case 'round_result':
      return primaryOnly(
        debate.round < debate.totalRounds
          ? COPY_HR.debate.nextRound
          : COPY_HR.debate.revealTitle,
        { t: 'debate', action: { kind: 'next_step' } },
      )
    case 'persona_guess':
      return primaryOnly(COPY_HR.debate.revealTitle, {
        t: 'debate',
        action: { kind: 'close_guess' },
      })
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
      return EMPTY_CONTROLS
  }
}

export function tvControlsFor(room: PublicRoomState | null): TvControlSpec {
  if (room === null) return EMPTY_CONTROLS
  if (room.phase === 'lobby') {
    return room.players.length >= 2
      ? primaryOnly(COPY_HR.debate.startGame, { t: 'startGame' })
      : EMPTY_CONTROLS
  }
  if (room.phase === 'scoreboard') {
    return {
      primaryLabel: COPY_HR.debate.continueMatch,
      primaryMessage: { t: 'debate', action: { kind: 'continue_match' } },
      secondaryLabel: COPY_HR.backToLobby,
      secondaryMessage: { t: 'playAgain' },
    }
  }
  if (room.phase !== 'playing' || room.debate === null) return EMPTY_CONTROLS
  return debatePhaseControls(room.debate)
}
