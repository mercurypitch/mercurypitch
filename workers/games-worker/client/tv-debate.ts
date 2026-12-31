// ============================================================
// TV Debate stage renderer — D1 Split Spotlight flowing arena, twist & podium
// ============================================================

import { escapeHtml } from '../../party-shared/client/dom'
import { inkOf } from '../../party-shared/client/guest-light'
import { partyIconSvg } from '../../party-shared/client/icons'
import { localizedDebatePersona } from '../games/debate/content-packs'
import { PERSONA_BY_ID } from '../games/debate/personas'
import type { DebatePersonaId, DebateSide, PublicDebater, PublicDebateView, } from '../games/debate/types'
import type { GamesLocale } from '../src/i18n'
import { copyForLocale } from '../src/i18n'
import type { GamesClientMessage, PublicPlayer, PublicRoomState, } from '../src/protocol'
import type { ScoreboardEntry } from './tv-scoreboard'
import { renderStageScoreboard } from './tv-scoreboard'

const FALLBACK_SKY_PERSONAS: readonly DebatePersonaId[] = [
  'tajkun',
  'kralj',
  'detektiv',
]

const DEBATE_LOBBY_PREVIEW_IDS: readonly DebatePersonaId[] = [
  'tajkun',
  'kratki-fitilj',
  'baka',
  'detektiv',
  'kralj',
  'pirat',
]

export function renderDebateLobbyPreview(locale: GamesLocale): string {
  const cards = DEBATE_LOBBY_PREVIEW_IDS.map((id) => {
    const persona = localizedDebatePersona(id, locale)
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

export const DEBATE_RING_CIRCUMFERENCE = 440

export interface TvControlSpec {
  primaryLabel: string | null
  primaryMessage: GamesClientMessage | null
  secondaryLabel: string | null
  secondaryMessage: GamesClientMessage | null
}

function playerName(room: PublicRoomState, guestId: string): string {
  const found = room.players.find((p) => p.id === guestId)
  return found !== undefined
    ? found.name
    : room.locale === 'en'
      ? 'Player'
      : 'Igrač'
}

const TV_DEBATE_COPY = {
  hr: {
    custom: 'Vlastite',
    speechRebuttal: (s: number, r: number) => `${s}s govor / ${r}s replika`,
    roundsMatches: (r: number, m: number) =>
      `${roundsLabel(r, 'hr')} · ${m} dvoboja`,
    personas: 'Persone',
    twistOn: 'Preokret uklj.',
    leadTip: (name: string, sec: number) =>
      `${name} otvara rundu glavnim argumentom (${sec}s).`,
    replicaTip: (name: string, sec: number) =>
      `${name} daje kratku repliku (${sec}s) odmah nakon protivnika.`,
    dropPrefix: 'Ubaci:',
    modeSecret: 'Tajne persone na mobitelima',
    modeAudience: 'Publika vidi persone na mobitelima',
    modePublic: 'Javne persone',
    prepSub: (name: string) => `Prvi govori ${name} · hintovi su na mobitelima`,
    votedSub: (n: number, t: number) => `Glasalo ${n} / ${t}`,
    hostPicks: 'Domaćin bira pobjednika na mobitelu',
    hostPrefix: 'Odluka domaćina · ',
    pts3: '+3 bod.',
    pts1Each: '+1 bod svakome',
    pts4: '+4 bod.',
    guessSub: (n: number, t: number) => `Poslano ${n} / ${t} pogađanja`,
    guessedPrefix: 'Pogodili:',
    scorePrefix: 'Rezultat:',
  },
  en: {
    custom: 'Custom',
    speechRebuttal: (s: number, r: number) => `${s}s speech / ${r}s rebuttal`,
    roundsMatches: (r: number, m: number) =>
      `${roundsLabel(r, 'en')} · ${m} ${m === 1 ? 'match' : 'matches'}`,
    personas: 'Personas',
    twistOn: 'Twist on',
    leadTip: (name: string, sec: number) =>
      `${name} opens the round with the main argument (${sec}s).`,
    replicaTip: (name: string, sec: number) =>
      `${name} delivers a short rebuttal (${sec}s) right after.`,
    dropPrefix: 'Drop:',
    modeSecret: 'Secret personas on phones',
    modeAudience: 'Audience sees personas on phones',
    modePublic: 'Public personas',
    prepSub: (name: string) => `First up: ${name} · hints are on phones`,
    votedSub: (n: number, t: number) => `Voted ${n} / ${t}`,
    hostPicks: 'Host picks the winner on phone',
    hostPrefix: 'Host decision · ',
    pts3: '+3 pts',
    pts1Each: '+1 pt each',
    pts4: '+4 pts',
    guessSub: (n: number, t: number) => `Submitted ${n} / ${t} guesses`,
    guessedPrefix: 'Guessed:',
    scorePrefix: 'Score:',
  },
} as const

export function renderDebateLobbyPills(state: PublicRoomState): string {
  const cfg = state.debateConfig
  const copy = copyForLocale(state.locale)
  const c = TV_DEBATE_COPY[state.locale]
  const modeMap = {
    secret: copy.debate.personaSecret,
    audience: copy.debate.personaAudience,
    public: copy.debate.personaPublic,
  } as const
  const hasCol = cfg.collectionTitle !== undefined && cfg.collectionTitle !== ''
  const customPill = hasCol
    ? `${cfg.collectionTitle} (${cfg.customPrompts.length})`
    : cfg.customPrompts.length > 0
      ? `${c.custom}: ${cfg.customPrompts.length}`
      : ''
  return [
    c.speechRebuttal(cfg.speechSec, cfg.rebuttalSec),
    c.roundsMatches(cfg.roundsPerMatch, cfg.matchesCount),
    `${c.personas}: ${modeMap[cfg.personaMode]}`,
    cfg.rotationMode === 'winner_stays'
      ? copy.debate.rotationWinnerStays
      : copy.debate.rotationFresh,
    cfg.twistRound ? c.twistOn : '',
    customPill,
  ]
    .filter(Boolean)
    .map((part) => `<span>${escapeHtml(part)}</span>`)
    .join('<span class="spec-sep">·</span>')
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

function renderDebaterTurnBadge(
  room: PublicRoomState,
  debate: PublicDebateView,
  side: DebateSide,
  name: string,
  isSpeaking: boolean,
): string {
  if (debate.phase === 'round_result' || debate.phase === 'match_result') {
    return ''
  }
  const copy = copyForLocale(room.locale)
  const c = TV_DEBATE_COPY[room.locale]
  const isLead = debate.leadSide === side
  const roleIcon = isLead
    ? partyIconSvg('leadMic')
    : partyIconSvg('replicaBolt')
  const roleTitle = isLead
    ? copy.debate.leadPrepBadge
    : copy.debate.replicaPrepBadge
  const roleTip = isLead
    ? c.leadTip(name, room.debateConfig.speechSec)
    : c.replicaTip(name, room.debateConfig.rebuttalSec)
  const badgeCls =
    isSpeaking || (isLead && debate.activeSpeakerSide === null)
      ? 'is-lead'
      : 'is-replica'
  return `<button type="button" class="role-badge ${badgeCls}" data-tip-title="${escapeHtml(roleTitle)}" data-tip-body="${escapeHtml(roleTip)}">${roleIcon}<span>${isLead ? '1.' : '2.'}</span></button>`
}

function isDebaterWinner(debate: PublicDebateView, side: DebateSide): boolean {
  if (debate.phase === 'round_result')
    return debate.lastRoundOutcome?.winner === side
  if (debate.phase === 'match_result') return debate.matchWinner === side
  return false
}

function renderDebaterSpotlight(
  room: PublicRoomState,
  debate: PublicDebateView,
  side: DebateSide,
  debater: PublicDebater,
  nowMs: number,
): string {
  const copy = copyForLocale(room.locale)
  const c = TV_DEBATE_COPY[room.locale]
  const name = playerName(room, debater.guestId)
  const isSpeaking = debate.activeSpeakerSide === side
  const isWinner = isDebaterWinner(debate, side)
  const isWaiting =
    debate.activeSpeakerSide !== null && !isSpeaking && !isWinner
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
    debater.personaId !== null
      ? localizedDebatePersona(debater.personaId, room.locale)
      : null
  const revealClass =
    debate.phase === 'match_result' && debate.personaMode === 'secret'
      ? 'is-revealed'
      : ''
  const portraitInner =
    persona !== null
      ? `<img src="${escapeHtml(persona.image)}" alt="${escapeHtml(persona.name)}" />`
      : `<div class="d1-mystery">${partyIconSvg('secretMask', 'd1-mystery-ic')}<span>${escapeHtml(copy.debate.mysteryPersona)}</span></div>`

  const timerText = isSpeaking ? formatRemaining(debate.phaseEndsAt, nowMs) : ''
  const urgent =
    isSpeaking &&
    debate.phaseEndsAt !== null &&
    debate.phaseEndsAt - nowMs <= 5500
  const dashOffset = isSpeaking
    ? debateRingOffset(debate.phaseEndsAt, debatePhaseDurationMs(room), nowMs)
    : isWinner
      ? 0
      : DEBATE_RING_CIRCUMFERENCE
  const timerChip =
    timerText !== ''
      ? `<div id="tv-timer" class="d1-timer-chip ${urgent ? 'is-urgent' : ''}">${escapeHtml(timerText)}</div>`
      : ''
  const stealthWon = side === 'a' ? debate.stealthBonusA : debate.stealthBonusB
  const stealth =
    debate.phase === 'match_result' && stealthWon
      ? `<span class="stealth-pill">${escapeHtml(copy.debate.stealthBadge)}</span>`
      : ''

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
        ${renderDebaterTurnBadge(room, debate, side, name, isSpeaking)}
        <div class="${isSpeaking || isWinner ? 'd1-name grad-ink' : 'd1-name'}">${escapeHtml(name)}</div>
        ${persona !== null ? `<div class="d1-persona">${escapeHtml(persona.name)}</div>` : ''}
        <div class="d1-stance ${debate.sideA.stance.length > 60 || debate.sideB.stance.length > 60 ? 'is-long' : ''}">${escapeHtml(debater.stance)}</div>
        ${debater.forcedWord !== null ? `<div class="d1-forced">${escapeHtml(c.dropPrefix)} &ldquo;${escapeHtml(debater.forcedWord)}&rdquo;</div>` : ''}
        ${renderPips(debater.roundsWon, debate.totalRounds)}
        ${stealth}
      </div>
    </article>`
}

function votesLabel(n: number, locale: GamesLocale): string {
  if (locale === 'en') return n === 1 ? '1 vote' : `${n} votes`
  if (n % 10 === 1 && n % 100 !== 11) return `${n} glas`
  if (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14)) {
    return `${n} glasa`
  }
  return `${n} glasova`
}

function renderFootStrip(title: string, sub: string): string {
  return `<div class="d1-foot-strip"><span class="d1-foot-title">${escapeHtml(title)}</span><span class="spec-sep">·</span><span class="d1-foot-sub">${escapeHtml(sub)}</span></div>`
}

function renderRoundResultFooter(
  room: PublicRoomState,
  debate: PublicDebateView,
  nameA: string,
  nameB: string,
): string {
  const outcome = debate.lastRoundOutcome
  if (outcome === null) return ''
  const copy = copyForLocale(room.locale)
  const c = TV_DEBATE_COPY[room.locale]
  const { votesA, votesB, winner, hostDecided } = outcome
  const hasVotes = votesA + votesB > 0
  const pctA = hasVotes
    ? Math.round((votesA / (votesA + votesB)) * 100)
    : winner === 'a'
      ? 100
      : winner === 'b'
        ? 0
        : 50
  const prefix = hostDecided === true ? c.hostPrefix : ''
  const title =
    winner === 'a'
      ? `${prefix}${copy.debate.roundWinnerLabel}: ${nameA} (${c.pts3})`
      : winner === 'b'
        ? `${prefix}${copy.debate.roundWinnerLabel}: ${nameB} (${c.pts3})`
        : `${prefix}${copy.debate.roundTieLabel} (${c.pts1Each})`
  const leftLabel = hasVotes
    ? `${nameA}: ${votesLabel(votesA, room.locale)}`
    : `${nameA}: ${roundsLabel(debate.sideA.roundsWon, room.locale)}`
  const rightLabel = hasVotes
    ? `${nameB}: ${votesLabel(votesB, room.locale)}`
    : `${nameB}: ${roundsLabel(debate.sideB.roundsWon, room.locale)}`
  const miniRows = [...room.players]
    .sort((a, b) => b.points - a.points || b.roundsWon - a.roundsWon)
    .slice(0, 6)
    .map(
      (p, i) =>
        `<div class="mini-stand-chip"><span class="mini-rank">#${i + 1}</span><span class="mini-name">${escapeHtml(p.name)}</span><span class="mini-pts">${p.points}</span></div>`,
    )
    .join('')
  return `
    <div class="vote-bar-wrap">
      <div class="vote-bar-head">
        <span class="vote-side-a">${escapeHtml(leftLabel)}</span>
        <span class="vote-title">${escapeHtml(title)}</span>
        <span class="vote-side-b">${escapeHtml(rightLabel)}</span>
      </div>
      <div class="vote-track">
        <div class="vote-fill-a" style="width:${pctA}%"></div>
        <div class="vote-fill-b" style="width:${100 - pctA}%"></div>
      </div>
    </div>
    <div class="quiz-mini-board">${miniRows}</div>`
}

function renderMatchResultFooter(
  room: PublicRoomState,
  debate: PublicDebateView,
  nameA: string,
  nameB: string,
): string {
  const copy = copyForLocale(room.locale)
  const c = TV_DEBATE_COPY[room.locale]
  const winnerText =
    debate.matchWinner === 'a'
      ? `${copy.debate.matchWinnerLabel}: ${nameA} (${c.pts4})`
      : debate.matchWinner === 'b'
        ? `${copy.debate.matchWinnerLabel}: ${nameB} (${c.pts4})`
        : copy.debate.matchTieLabel
  const topGuessers = debate.guessResults
    .filter((g) => g.correctCount > 0)
    .map((g) => `${playerName(room, g.guestId)} (+${g.correctCount})`)
    .join(', ')
  const subText =
    topGuessers !== ''
      ? `${c.guessedPrefix} ${topGuessers}`
      : `${c.scorePrefix} ${debate.sideA.roundsWon} : ${debate.sideB.roundsWon}`
  return renderFootStrip(`${copy.debate.revealTitle} · ${winnerText}`, subText)
}

function renderPhaseFooter(
  room: PublicRoomState,
  debate: PublicDebateView,
): string {
  const copy = copyForLocale(room.locale)
  const c = TV_DEBATE_COPY[room.locale]
  const nameA = playerName(room, debate.sideA.guestId)
  const nameB = playerName(room, debate.sideB.guestId)

  if (debate.phase === 'match_intro') {
    const modes = {
      secret: c.modeSecret,
      audience: c.modeAudience,
      public: c.modePublic,
    } as const
    return renderFootStrip(`${nameA} vs ${nameB}`, modes[debate.personaMode])
  }
  if (debate.phase === 'prep') {
    const leadName = debate.leadSide === 'a' ? nameA : nameB
    return renderFootStrip(copy.debate.prepTitle, c.prepSub(leadName))
  }
  if (debate.phase === 'voting') {
    const sub =
      debate.eligibleVoterCount > 0
        ? c.votedSub(debate.voteCount, debate.eligibleVoterCount)
        : c.hostPicks
    return renderFootStrip(copy.debate.votingTitle, sub)
  }
  if (debate.phase === 'round_result') {
    return renderRoundResultFooter(room, debate, nameA, nameB)
  }
  if (debate.phase === 'persona_guess') {
    return renderFootStrip(
      copy.debate.guessTitle,
      c.guessSub(debate.guessCount, debate.eligibleVoterCount),
    )
  }
  if (debate.phase === 'match_result') {
    return renderMatchResultFooter(room, debate, nameA, nameB)
  }
  return ''
}

function debateModeMeta(
  mode: PublicDebateView['personaMode'],
  locale: GamesLocale,
): {
  icon: string
  label: string
  tip: string
} {
  const copy = copyForLocale(locale)
  const en = locale === 'en'
  if (mode === 'secret') {
    return {
      icon: partyIconSvg('secretMask', 'meta-ic'),
      label: copy.debate.personaSecret,
      tip: en
        ? 'Only speakers see their persona. Audience guesses at the end.'
        : 'Samo govornici vide svoju personu. Publika pogađa na kraju.',
    }
  }
  if (mode === 'audience') {
    return {
      icon: partyIconSvg('audienceEye', 'meta-ic'),
      label: copy.debate.personaAudience,
      tip: en
        ? 'Audience sees personas on phones and judges the acting.'
        : 'Publika vidi persone na mobitelima i ocjenjuje glumu.',
    }
  }
  return {
    icon: partyIconSvg('audienceEye', 'meta-ic'),
    label: copy.debate.personaPublic,
    tip: en
      ? 'Everyone sees personas on the TV screen.'
      : 'Svi vide persone na TV ekranu.',
  }
}

function renderCenterRingTimer(
  room: PublicRoomState,
  debate: PublicDebateView,
  nowMs: number,
): string {
  const timerText = formatRemaining(debate.phaseEndsAt, nowMs)
  if (timerText === '') return ''
  const urgent =
    debate.phaseEndsAt !== null && debate.phaseEndsAt - nowMs <= 5500
  const offset = debateRingOffset(
    debate.phaseEndsAt,
    debatePhaseDurationMs(room),
    nowMs,
  )
  return `
    <div class="d1-center-timer" aria-live="off">
      <svg class="d1-center-ring-svg" viewBox="0 0 160 160" aria-hidden="true" focusable="false">
        <circle class="d1-center-ring-track" cx="80" cy="80" r="70" />
        <circle id="tv-ring-arc" class="d1-ring-arc ${urgent ? 'is-urgent' : ''}" cx="80" cy="80" r="70" style="stroke-dashoffset:${offset}" />
      </svg>
      <span id="tv-timer" class="d1-center-timer-num ${urgent ? 'is-urgent' : ''}">${escapeHtml(timerText)}</span>
    </div>`
}

export function renderDebateStage(
  room: PublicRoomState,
  nowMs: number,
): string {
  const debate = room.debate
  if (debate === null) return ''
  const copy = copyForLocale(room.locale)

  const mode = debateModeMeta(debate.personaMode, room.locale)
  const twistMeta =
    debate.twist !== null
      ? `<span class="spec-sep">·</span><span class="meta-twist">${partyIconSvg('twistVortex', 'meta-ic')}<span>${escapeHtml(debate.twist.title)}</span></span>`
      : ''

  const topHtml = `
    <div class="debate-top">
      <div class="stage-meta-line">
        <span class="meta-strong">${escapeHtml(copy.debate.matchLabel(debate.matchNumber, debate.totalMatches))}</span>
        <span class="spec-sep">·</span>
        <span>${escapeHtml(copy.debate.roundLabel(debate.round, debate.totalRounds))}</span>
        <span class="spec-sep">·</span>
        <button type="button" class="meta-mode-chip" data-tip-title="${escapeHtml(mode.label)}" data-tip-body="${escapeHtml(mode.tip)}">${mode.icon}<span>${escapeHtml(mode.label)}</span></button>
        ${twistMeta}
      </div>
    </div>`

  const centerTimerHtml =
    debate.activeSpeakerSide === null
      ? renderCenterRingTimer(room, debate, nowMs)
      : ''

  if (debate.phase === 'twist_reveal' && debate.twist !== null) {
    return `
      ${topHtml}
      <div class="twist-slam">
        <div class="twist-icon-halo">${partyIconSvg('twistVortex', 'twist-hero-ic')}</div>
        <div class="twist-kicker">${escapeHtml(copy.debate.twistBanner)}</div>
        <h1 class="twist-title grad-ink">${escapeHtml(debate.twist.title)}</h1>
        <p class="twist-rule">${escapeHtml(debate.twist.rule)}</p>
        ${centerTimerHtml}
      </div>`
  }

  const twistStrip =
    debate.twist !== null
      ? `<div class="d1-twist-line">${partyIconSvg('twistVortex', 'meta-ic')}<strong>${escapeHtml(debate.twist.title)}:</strong> <span>${escapeHtml(debate.twist.rule)}</span></div>`
      : ''

  const vsHtml =
    centerTimerHtml !== ''
      ? `<div class="d1-vs has-timer">${centerTimerHtml}<span class="d1-vs-label" aria-hidden="true">VS</span></div>`
      : `<div class="d1-vs" aria-hidden="true"><span class="d1-vs-label">VS</span></div>`

  return `
    ${topHtml}
    <div class="d1-quote-wrap">
      <div class="d1-kicker">${escapeHtml(debate.topicName)}</div>
      <h1 class="d1-quote ${debate.statement.length > 180 ? 'is-long' : ''}">&ldquo;${escapeHtml(debate.statement)}&rdquo;</h1>
      <div class="d1-rule" aria-hidden="true"></div>
      ${twistStrip}
    </div>
    <div class="d1-duel">
      ${renderDebaterSpotlight(room, debate, 'a', debate.sideA, nowMs)}
      ${vsHtml}
      ${renderDebaterSpotlight(room, debate, 'b', debate.sideB, nowMs)}
    </div>
    ${renderPhaseFooter(room, debate)}`
}

function roundsLabel(n: number, locale: GamesLocale = 'hr'): string {
  if (locale === 'en') return n === 1 ? '1 round' : `${n} rounds`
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
  const copy = copyForLocale(room.locale)
  const en = room.locale === 'en'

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
                ${p.isHost ? `<span class="host-tag">${escapeHtml(copy.hostBadge)}</span>` : ''}
              </div>
              <div class="medallion-tag">${p.isHost ? (en ? 'Hosting debate' : 'Vodi debatu') : en ? 'Ready to debate' : 'Spreman za debatu'}</div>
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
            ${p.isHost ? `<span class="host-tag">${escapeHtml(copy.hostBadge)}</span>` : ''}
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
  const copy = copyForLocale(room.locale)
  const en = room.locale === 'en'
  const ranked = rankedDebatePlayers(room)
  const entries: ScoreboardEntry[] = ranked.map((player) => {
    const persona =
      player.lastPersonaId !== null
        ? localizedDebatePersona(player.lastPersonaId, room.locale)
        : null
    const stats = [
      persona !== null ? persona.name : '',
      player.matchesWon > 0
        ? `${player.matchesWon} ${en ? (player.matchesWon === 1 ? 'win' : 'wins') : 'pob.'}`
        : '',
      player.roundsWon > 0 ? roundsLabel(player.roundsWon, room.locale) : '',
      player.guessesCorrect > 0
        ? `${player.guessesCorrect} ${en ? 'guessed' : 'pogod.'}`
        : '',
    ]
      .filter(Boolean)
      .join(' · ')
    return {
      id: player.id,
      name: player.name,
      ink: inkOf(player.id),
      points: player.points,
      pointsLabel: copy.pointsShort(player.points),
      image: persona !== null ? persona.image : null,
      accent: persona !== null ? persona.accent : inkOf(player.id),
      roleLabel: persona !== null ? persona.name : '',
      statsLine: stats,
    }
  })

  return renderStageScoreboard({
    entries,
    skyImages: debateScoreboardSkyImages(room),
    peekTitle: isPeek ? copy.debate.liveStandingsTitle : '',
    locale: room.locale,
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

function debatePhaseControls(
  debate: PublicDebateView,
  locale: GamesLocale,
): TvControlSpec {
  const copy = copyForLocale(locale)
  switch (debate.phase) {
    case 'match_intro':
      return primaryOnly(copy.debate.startRound, {
        t: 'debate',
        action: { kind: 'start_round' },
      })
    case 'twist_reveal':
    case 'prep':
      return primaryOnly(copy.debate.skipPrep, {
        t: 'debate',
        action: { kind: 'skip_prep' },
      })
    case 'arguing':
    case 'rebuttal':
      return primaryOnly(copy.debate.doneSpeaking, {
        t: 'debate',
        action: { kind: 'finish_turn' },
      })
    case 'voting':
      return primaryOnly(copy.debate.closeVote, {
        t: 'debate',
        action: { kind: 'close_vote' },
      })
    case 'round_result':
      return primaryOnly(
        debate.round < debate.totalRounds
          ? copy.debate.nextRound
          : copy.debate.revealTitle,
        { t: 'debate', action: { kind: 'next_step' } },
      )
    case 'persona_guess':
      return primaryOnly(copy.debate.revealTitle, {
        t: 'debate',
        action: { kind: 'close_guess' },
      })
    case 'match_result': {
      const more = debate.matchNumber < debate.totalMatches
      return {
        primaryLabel: more ? copy.debate.nextMatch : copy.debate.finishGame,
        primaryMessage: { t: 'debate', action: { kind: 'next_step' } },
        secondaryLabel: more ? copy.debate.finishGame : null,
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
  const copy = copyForLocale(room.locale)
  if (room.phase === 'lobby') {
    return room.players.length >= 2
      ? primaryOnly(copy.debate.startGame, { t: 'startGame' })
      : EMPTY_CONTROLS
  }
  if (room.phase === 'scoreboard') {
    return {
      primaryLabel: copy.debate.continueMatch,
      primaryMessage: { t: 'debate', action: { kind: 'continue_match' } },
      secondaryLabel: copy.backToLobby,
      secondaryMessage: { t: 'playAgain' },
    }
  }
  if (room.phase !== 'playing' || room.debate === null) return EMPTY_CONTROLS
  return debatePhaseControls(room.debate, room.locale)
}
