// ============================================================
// TV Quiz stage renderer — Kviz na Eks lobby, flowing question stage & podium
// ============================================================
//
// Sized in vw/vh for sofa legibility and Chrome 53 / Safari 12 compatibility
// (flexbox + margins only, no ES2019+ builtins).

import { escapeHtml } from '../../party-shared/client/dom'
import { inkOf } from '../../party-shared/client/guest-light'
import { FLAVOR_BY_ID } from '../games/quiz/flavors'
import { presetNameOf } from '../games/quiz/topics'
import type { PublicQuizQuestion, PublicQuizView, QuizQuestionKind, QuizTeamId, } from '../games/quiz/types'
import { QUIZ_TEAMS } from '../games/quiz/types'
import { QUIZ_VISUALS } from '../games/quiz/visuals'
import { hasQuizVoice } from '../games/quiz/voice-demo'
import { COPY_HR } from '../src/i18n-hr'
import type { PublicPlayer, PublicRoomState } from '../src/protocol'
import type { TvControlSpec } from './tv-debate'
import { formatRemaining } from './tv-debate'
import type { ScoreboardEntry } from './tv-scoreboard'
import { medalSvg, renderStageScoreboard } from './tv-scoreboard'

const LETTERS = ['A', 'B', 'C', 'D']
export const QUIZ_AUTO_RING_CIRCUMFERENCE = 94

export function quizAutoRingOffset(
  endsAt: number | null,
  totalMs: number | null,
  nowMs: number,
): number {
  if (endsAt === null || totalMs === null || totalMs <= 0) return 0
  const rem = Math.max(0, endsAt - nowMs)
  const ratio = Math.max(0, Math.min(1, rem / totalMs))
  return Math.round(QUIZ_AUTO_RING_CIRCUMFERENCE * (1 - ratio))
}

function playerById(
  room: PublicRoomState,
  guestId: string,
): PublicPlayer | undefined {
  return room.players.find((p) => p.id === guestId)
}

function teamInfoOf(teamId: QuizTeamId | null) {
  if (teamId === null) return null
  return QUIZ_TEAMS.find((t) => t.id === teamId) ?? null
}

function formatTimerConfig(sec: number): string {
  if (sec < 60) return `${sec}s`
  const m = Math.floor(sec / 60)
  const rem = sec % 60
  return rem === 0 ? `${m} min` : `${m}m ${rem}s`
}

export function quizKindLabel(kind: QuizQuestionKind): string {
  switch (kind) {
    case 'choice':
      return COPY_HR.quiz.kindChoice
    case 'two_lies':
      return COPY_HR.quiz.kindTwoLies
    case 'estimate':
      return COPY_HR.quiz.kindEstimate
    case 'type':
      return COPY_HR.quiz.kindType
    case 'image':
      return COPY_HR.quiz.kindImage
  }
}

export function renderQuizLobbyPills(room: PublicRoomState): string {
  const cfg = room.quizConfig
  const hasPreset = cfg.preset !== 'all'
  const topicText =
    cfg.selectedTopicIds.length > 0
      ? `${cfg.selectedTopicIds.length} odabranih tema`
      : hasPreset
        ? ''
        : COPY_HR.quiz.allTopics
  const parts = [
    hasPreset ? presetNameOf(cfg.preset) : '',
    `Sat ${formatTimerConfig(cfg.answerSec)}`,
    cfg.voiceHost ? 'Glas voditelja' : '',
    cfg.waitForRead ? 'Čekaj čitanje' : '',
    cfg.autoAdvanceSec > 0 ? `Auto ${cfg.autoAdvanceSec}s` : '',
    `${cfg.questionCount} pitanja`,
    topicText,
    cfg.teamMode ? COPY_HR.quiz.teamMode : COPY_HR.quiz.soloMode,
    cfg.stealEnabled ? 'Krađa uklj.' : '',
    cfg.customQuestions.length > 0
      ? `Vlastita: ${cfg.customQuestions.length}`
      : '',
  ].filter(Boolean)
  return parts
    .map((p) => `<span>${escapeHtml(p)}</span>`)
    .join('<span class="spec-sep">·</span>')
}

export function renderQuizLobbyRoster(room: PublicRoomState): string {
  const count = room.players.length
  if (count === 0) {
    return ''
  }

  // 1-4 players: Option B — large circular portrait medallion + extended plaque
  if (count <= 4) {
    const cards = room.players
      .map((p) => {
        const flavor = FLAVOR_BY_ID[p.flavorId]
        const team = room.quizConfig.teamMode ? teamInfoOf(p.teamId) : null
        return `
          <div class="medallion-card ${p.online ? '' : 'is-offline'}">
            <div class="medallion-disc" style="border-color:${flavor.accent}">
              <img src="${escapeHtml(flavor.image)}" alt="${escapeHtml(flavor.name)}" />
            </div>
            <div class="medallion-plaque">
              <div class="medallion-name">
                <span>${escapeHtml(p.name)}</span>
                ${p.isHost ? `<span class="host-tag">${escapeHtml(COPY_HR.hostBadge)}</span>` : ''}
                ${team !== null ? `<span class="team-tag" style="border-color:${team.color};color:${team.color}">${escapeHtml(team.name)}</span>` : ''}
              </div>
              <div class="medallion-flavor" style="color:${flavor.accent}">${escapeHtml(flavor.name)}</div>
              <div class="medallion-tag">${escapeHtml(flavor.tagline)}</div>
            </div>
          </div>`
      })
      .join('')
    return `<div class="lobby-medallions ${count <= 2 ? 'is-duo' : ''}">${cards}</div>`
  }

  // 5+ players: Option C — full-bleed character poster cards, auto-scaled by group size
  const tier =
    count <= 8
      ? 'is-p8'
      : count <= 10
        ? 'is-p10'
        : count <= 12
          ? 'is-p12'
          : 'is-p20'
  const posters = room.players
    .map((p) => {
      const flavor = FLAVOR_BY_ID[p.flavorId]
      const team = room.quizConfig.teamMode ? teamInfoOf(p.teamId) : null
      return `
        <div class="poster-card ${p.online ? '' : 'is-offline'}" style="border-color:${flavor.accent}">
          <div class="poster-art">
            <img src="${escapeHtml(flavor.image)}" alt="${escapeHtml(flavor.name)}" />
            ${p.isHost ? `<span class="poster-badge">${escapeHtml(COPY_HR.hostBadge)}</span>` : ''}
            ${team !== null ? `<span class="poster-team-dot" style="background:${team.color}"></span>` : ''}
          </div>
          <div class="poster-foot">
            <div class="poster-name">${escapeHtml(p.name)}</div>
            <div class="poster-flavor" style="color:${flavor.accent}">${escapeHtml(flavor.name)}</div>
          </div>
        </div>`
    })
    .join('')
  return `<div class="lobby-posters ${tier}">${posters}</div>`
}

function renderVisualBox(q: PublicQuizQuestion): string {
  if (q.kind !== 'image') return ''
  const src =
    q.visualId !== undefined && QUIZ_VISUALS[q.visualId] !== undefined
      ? QUIZ_VISUALS[q.visualId]
      : q.imageUrl
  if (src !== undefined) {
    return `<div class="quiz-visual-box"><img src="${escapeHtml(src)}" alt="" /></div>`
  }
  return ''
}

function renderOptionsGrid(
  q: PublicQuizQuestion,
  quiz: PublicQuizView,
  isReveal: boolean,
): string {
  if (q.options === undefined || q.options.length === 0) return ''
  const isThree = q.options.length === 3
  const totalVotes = quiz.optionCounts.reduce((sum, n) => sum + n, 0)

  const cards = q.options
    .map((opt, idx) => {
      const isCorrect = isReveal && q.correctIndex === idx
      const isDim = isReveal && q.correctIndex !== idx
      const count = isReveal ? (quiz.optionCounts[idx] ?? 0) : 0
      const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0
      const cls = [
        'quiz-opt',
        isThree ? 'is-wide' : '',
        opt.imageUrl !== undefined ? 'has-img' : '',
        isCorrect ? 'is-correct' : '',
        isDim ? 'is-dim' : '',
      ]
        .filter(Boolean)
        .join(' ')

      const imgHtml =
        opt.imageUrl !== undefined
          ? `<img class="quiz-opt-img" src="${escapeHtml(opt.imageUrl)}" alt="${escapeHtml(opt.label)}" />`
          : ''

      const voteMeta = isReveal
        ? `<div class="quiz-opt-votes">
             <div class="quiz-opt-bar"><div class="quiz-opt-fill" style="width:${pct}%"></div></div>
             <span>${count}</span>
           </div>`
        : ''

      return `
        <div class="${cls}">
          <span class="quiz-opt-letter">${LETTERS[idx] ?? String(idx + 1)}</span>
          ${imgHtml}
          <div class="quiz-opt-body">
            <div class="quiz-opt-label">${escapeHtml(opt.label)}</div>
            ${voteMeta}
          </div>
        </div>`
    })
    .join('')

  return `<div class="quiz-options ${isThree ? 'is-three' : ''}">${cards}</div>`
}

function renderEstimateOrTypeStage(
  room: PublicRoomState,
  quiz: PublicQuizView,
  isReveal: boolean,
): string {
  const q = quiz.question
  if (!isReveal) {
    if (q.kind === 'estimate') {
      return `
        <div class="quiz-open-box">
          <div class="quiz-range-labels">
            <span>${escapeHtml(String(q.min ?? 0))} ${escapeHtml(q.unit ?? '')}</span>
            <span class="quiz-range-q">?</span>
            <span>${escapeHtml(String(q.max ?? 100))} ${escapeHtml(q.unit ?? '')}</span>
          </div>
          <div class="quiz-open-hint">Pošalji procjenu na mobitelu · najbliži nosi +120 bod.</div>
        </div>`
    }
    return `
      <div class="quiz-open-box">
        <div class="quiz-open-hint">Upiši odgovor na mobitelu · kvačice i sitni tipfeleri se praštaju</div>
      </div>`
  }

  if (quiz.answerRows.length === 0) {
    return `<div class="quiz-open-box"><div class="quiz-open-hint">Nitko nije poslao odgovor u ovoj rundi.</div></div>`
  }

  const rows = quiz.answerRows
    .slice(0, 8)
    .map((row) => {
      const p = playerById(room, row.guestId)
      const name = p?.name ?? 'Igrač'
      const flavor = p !== undefined ? FLAVOR_BY_ID[p.flavorId] : null
      const isClosest = quiz.closestEstimateGuestIds.indexOf(row.guestId) !== -1
      const deltaStr =
        row.pointsDelta > 0
          ? `+${row.pointsDelta}`
          : row.pointsDelta < 0
            ? String(row.pointsDelta)
            : '0'
      const stateCls = row.skipped
        ? 'is-skip'
        : row.correct
          ? 'is-right'
          : 'is-wrong'
      return `
        <div class="quiz-ans-chip ${stateCls}">
          ${flavor !== null ? `<img class="quiz-ans-avatar" src="${escapeHtml(flavor.image)}" alt="" />` : ''}
          <div class="quiz-ans-meta">
            <div class="quiz-ans-name">
              <span>${escapeHtml(name)}</span>
              ${isClosest ? `<span class="mini-gold-tag">${escapeHtml(COPY_HR.quiz.closestBadge)}</span>` : ''}
              ${row.hostApproved ? `<span class="mini-gold-tag">${escapeHtml(COPY_HR.quiz.approvedBadge)}</span>` : ''}
            </div>
            <div class="quiz-ans-val">${escapeHtml(row.displayValue)}</div>
          </div>
          <span class="quiz-ans-delta">${escapeHtml(deltaStr)}</span>
        </div>`
    })
    .join('')

  return `<div class="quiz-ans-grid">${rows}</div>`
}

function renderStealStrip(room: PublicRoomState, quiz: PublicQuizView): string {
  if (quiz.stealOutcomes.length === 0) return ''
  const lines = quiz.stealOutcomes.map((s) => {
    const stealer = playerById(room, s.stealerId)?.name ?? 'Igrač'
    const target = playerById(room, s.targetId)?.name ?? 'Igrač'
    if (s.succeeded) {
      return `<span class="steal-pill is-hit">${escapeHtml(COPY_HR.quiz.stealBanner)}: ${escapeHtml(stealer)} uzima ${s.amount} bod. od ${escapeHtml(target)}</span>`
    }
    return `<span class="steal-pill is-miss">Krađa propala: ${escapeHtml(stealer)} na ${escapeHtml(target)}</span>`
  })
  return `<div class="quiz-steal-row">${lines.join('')}</div>`
}

function renderMiniStandings(
  room: PublicRoomState,
  quiz: PublicQuizView,
): string {
  if (room.quizConfig.teamMode && quiz.teamStandings.length > 0) {
    const items = quiz.teamStandings
      .map(
        (t, i) => `
        <div class="mini-stand-chip">
          <span class="mini-rank">#${i + 1}</span>
          <span style="color:${t.color};font-weight:700">${escapeHtml(t.name)}</span>
          <span class="mini-pts">${t.points}</span>
        </div>`,
      )
      .join('')
    return `<div class="quiz-mini-board">${items}</div>`
  }

  const top = [...room.players]
    .sort((a, b) => b.points - a.points || b.roundsWon - a.roundsWon)
    .slice(0, 5)
  const items = top
    .map((p, i) => {
      const flavor = FLAVOR_BY_ID[p.flavorId]
      return `
        <div class="mini-stand-chip">
          <span class="mini-rank">#${i + 1}</span>
          <img class="mini-avatar" src="${escapeHtml(flavor.image)}" alt="" />
          <span class="mini-name">${escapeHtml(p.name)}</span>
          <span class="mini-pts">${p.points}</span>
        </div>`
    })
    .join('')
  return `<div class="quiz-mini-board">${items}</div>`
}

function renderQuizVoiceBadge(visible: boolean, speaking: boolean): string {
  return `
    <div id="tv-voice-pill" class="quiz-voice-pill ${speaking ? 'is-speaking' : ''}" ${visible ? '' : 'hidden'}>
      <span class="voice-bars" aria-hidden="true"><i></i><i></i><i></i></span>
      <span>${escapeHtml(COPY_HR.quiz.voiceSpeakingBadge)}</span>
    </div>`
}

function renderQuizTopTimer(
  room: PublicRoomState,
  quiz: PublicQuizView,
  nowMs: number,
): string {
  const timerText = formatRemaining(quiz.phaseEndsAt, nowMs)
  if (quiz.phase === 'reveal' && timerText !== '') {
    const offset = quizAutoRingOffset(
      quiz.phaseEndsAt,
      quiz.phaseDurationMs,
      nowMs,
    )
    return `
      <div class="quiz-auto-pill" title="Automatski prijelaz">
        <svg class="quiz-auto-svg" viewBox="0 0 36 36" aria-hidden="true" focusable="false">
          <circle class="quiz-auto-track" cx="18" cy="18" r="15" />
          <circle id="tv-quiz-ring-arc" class="quiz-auto-arc" cx="18" cy="18" r="15"
            stroke-dasharray="${QUIZ_AUTO_RING_CIRCUMFERENCE}"
            stroke-dashoffset="${offset}" />
        </svg>
        <span id="tv-timer" class="quiz-auto-num">${escapeHtml(timerText)}</span>
      </div>`
  }
  if (timerText !== '') {
    const urgent =
      quiz.phase === 'answering' &&
      quiz.phaseEndsAt !== null &&
      quiz.phaseEndsAt - nowMs <= 5500
    return `<div id="tv-timer" class="timer-pill-tv ${urgent ? 'is-urgent' : ''}">${escapeHtml(timerText)}</div>`
  }
  if (quiz.phase === 'reading') {
    const hasVoice = room.quizConfig.voiceHost && hasQuizVoice(quiz.question.id)
    return hasVoice
      ? ''
      : `<div class="timer-pill-tv is-reading">${escapeHtml(COPY_HR.quiz.readingKicker)}</div>`
  }
  return ''
}

export function renderQuizStage(
  room: PublicRoomState,
  nowMs: number,
  voiceSpeaking = false,
): string {
  const quiz = room.quiz
  if (quiz === null) return ''
  const q = quiz.question
  const hasVoice = room.quizConfig.voiceHost && hasQuizVoice(q.id)
  const timerHtml = renderQuizTopTimer(room, quiz, nowMs)
  const voiceVisible = hasVoice && (voiceSpeaking || quiz.phase === 'reading')
  const voiceBadgeHtml = hasVoice
    ? renderQuizVoiceBadge(voiceVisible, voiceSpeaking)
    : ''

  const topHtml = `
    <div class="debate-top">
      <div class="stage-meta-line">
        <span class="meta-strong">${escapeHtml(COPY_HR.quiz.questionLabel(quiz.questionIndex + 1, quiz.totalQuestions))}</span>
        <span class="spec-sep">·</span>
        <span>${escapeHtml(quiz.topicName)}</span>
      </div>
      <div class="quiz-top-right">
        ${voiceBadgeHtml}
        ${quiz.phase === 'answering' ? `<span class="answered-meta">${escapeHtml(COPY_HR.quiz.answeringSub(quiz.answeredCount, quiz.totalPlayersCount))}</span>` : ''}
        ${timerHtml}
      </div>
    </div>`

  if (quiz.phase === 'topic_spin') {
    return `
      ${topHtml}
      <div class="twist-slam quiz-spin-card">
        <div class="twist-kicker">${escapeHtml(COPY_HR.quiz.questionLabel(quiz.questionIndex + 1, quiz.totalQuestions))} · ${escapeHtml(quizKindLabel(q.kind))}</div>
        <h1 class="twist-title grad-ink">${escapeHtml(quiz.topicName)}</h1>
        <p class="twist-rule">Pitanje kreće za trenutak</p>
      </div>`
  }

  const isReveal = quiz.phase === 'reveal'
  const isOptionKind =
    q.kind === 'choice' || q.kind === 'two_lies' || q.kind === 'image'
  const visualHtml = renderVisualBox(q)
  const hasVisual = visualHtml !== ''

  const hasExp = q.explanation !== undefined && q.explanation.trim() !== ''
  const revealHero = !isReveal
    ? ''
    : isOptionKind
      ? hasExp
        ? `<div class="quiz-reveal-strip">${escapeHtml(q.explanation ?? '')}</div>`
        : ''
      : `
        <div class="quiz-reveal-hero">
          <div class="quiz-reveal-kicker">${escapeHtml(COPY_HR.quiz.revealCorrectLabel)}</div>
          <div class="quiz-reveal-answer">${escapeHtml(q.correctAnswerDisplay ?? '')}</div>
          ${hasExp ? `<div class="quiz-reveal-exp">${escapeHtml(q.explanation ?? '')}</div>` : ''}
        </div>`

  const bodyHtml = isOptionKind
    ? renderOptionsGrid(q, quiz, isReveal)
    : renderEstimateOrTypeStage(room, quiz, isReveal)

  let footerHtml = ''
  if (quiz.phase === 'reading') {
    footerHtml = `
      <div class="d1-foot-strip">
        <span class="d1-foot-title">${escapeHtml(hasVoice ? COPY_HR.quiz.voiceSpeakingBadge : COPY_HR.quiz.readingKicker)}</span>
        <span class="spec-sep">·</span>
        <span class="d1-foot-sub">${escapeHtml(hasVoice ? COPY_HR.quiz.voiceReadingSub : COPY_HR.quiz.readingSub)}</span>
      </div>`
  } else if (quiz.phase === 'answering') {
    const pct =
      quiz.totalPlayersCount > 0
        ? Math.min(
            100,
            Math.round((quiz.answeredCount / quiz.totalPlayersCount) * 100),
          )
        : 0
    footerHtml = `
      <div class="quiz-progress-bar">
        <div class="quiz-progress-fill" style="width:${pct}%"></div>
      </div>`
  } else if (isReveal) {
    footerHtml = `${renderStealStrip(room, quiz)}${renderMiniStandings(room, quiz)}`
  }

  return `
    ${topHtml}
    <div class="quiz-stage-main ${hasVisual ? 'has-visual' : ''}">
      <div class="quiz-prompt-row ${hasVisual ? 'has-visual' : ''}">
        <div class="quiz-prompt-open ${hasVisual ? 'is-left' : ''}">
          <div class="q-kind-kicker">${escapeHtml(quizKindLabel(q.kind))}</div>
          <h1 class="quiz-prompt-text grad-ink ${isReveal ? 'is-compact' : ''}">${escapeHtml(q.prompt)}</h1>
        </div>
        ${visualHtml}
      </div>
      ${revealHero}
      <div class="quiz-body-wrap">${bodyHtml}</div>
    </div>
    ${footerHtml}`
}

function correctCountLabel(n: number): string {
  if (n === 1) return '1 točan'
  if (n >= 2 && n <= 4) return `${n} točna`
  return `${n} točnih`
}

function rankedQuizPlayers(room: PublicRoomState): PublicPlayer[] {
  return [...room.players].sort(
    (a, b) =>
      b.points - a.points ||
      b.roundsWon - a.roundsWon ||
      b.guessesCorrect - a.guessesCorrect,
  )
}

export function quizScoreboardSkyImages(room: PublicRoomState): string[] {
  const ranked = rankedQuizPlayers(room)
  return ranked.slice(0, 3).map((p) => FLAVOR_BY_ID[p.flavorId].image)
}

export function renderQuizScoreboard(
  room: PublicRoomState,
  isPeek = false,
): string {
  const ranked = rankedQuizPlayers(room)

  let teamBannerHtml = ''
  if (room.quizConfig.teamMode) {
    const teamTotals: {
      teamId: QuizTeamId
      name: string
      color: string
      points: number
    }[] = []
    for (const team of QUIZ_TEAMS) {
      const members = room.players.filter((p) => p.teamId === team.id)
      if (members.length === 0) continue
      const pts = members.reduce((sum, m) => sum + m.points, 0)
      teamTotals.push({
        teamId: team.id,
        name: team.name,
        color: team.color,
        points: pts,
      })
    }
    teamTotals.sort((a, b) => b.points - a.points)
    if (teamTotals.length > 0) {
      const chips = teamTotals
        .map((t, idx) => {
          const badge =
            idx < 3
              ? medalSvg((idx + 1) as 1 | 2 | 3)
              : `<span class="sb-team-rank">#${idx + 1}</span>`
          return `
            <div class="sb-team-chip ${idx === 0 ? 'is-first' : ''}" style="border-color:${t.color}">
              ${badge}
              <span class="sb-team-name" style="color:${t.color}">${escapeHtml(t.name)}</span>
              <span class="sb-team-pts">${escapeHtml(COPY_HR.pointsShort(t.points))}</span>
            </div>`
        })
        .join('')
      teamBannerHtml = `<div class="sb-teams-strip">${chips}</div>`
    }
  }

  const entries: ScoreboardEntry[] = ranked.map((p) => {
    const flavor = FLAVOR_BY_ID[p.flavorId]
    const team = room.quizConfig.teamMode ? teamInfoOf(p.teamId) : null
    const stats = [
      flavor.name,
      p.roundsWon > 0 ? correctCountLabel(p.roundsWon) : '',
      p.guessesCorrect > 0 ? `${p.guessesCorrect} krađa` : '',
    ]
      .filter(Boolean)
      .join(' · ')
    return {
      id: p.id,
      name: p.name,
      ink: inkOf(p.id),
      points: p.points,
      pointsLabel: COPY_HR.pointsShort(p.points),
      image: flavor.image,
      accent: flavor.accent,
      roleLabel: flavor.name,
      statsLine: stats,
      teamBadgeHtml:
        team !== null
          ? `<span class="team-tag" style="border-color:${team.color};color:${team.color}">${escapeHtml(team.name)}</span>`
          : '',
    }
  })

  return renderStageScoreboard({
    entries,
    skyImages: quizScoreboardSkyImages(room),
    teamBannerHtml,
    peekTitle: isPeek ? COPY_HR.debate.liveStandingsTitle : '',
  })
}

export function tvQuizControlsFor(room: PublicRoomState): TvControlSpec {
  if (room.phase === 'lobby') {
    return {
      primaryLabel: room.players.length >= 1 ? COPY_HR.quiz.startGame : null,
      primaryMessage: room.players.length >= 1 ? { t: 'startGame' } : null,
      secondaryLabel: null,
      secondaryMessage: null,
    }
  }
  if (room.phase === 'scoreboard') {
    return {
      primaryLabel: COPY_HR.quiz.continueQuiz,
      primaryMessage: { t: 'quiz', action: { kind: 'continue_quiz' } },
      secondaryLabel: COPY_HR.backToLobby,
      secondaryMessage: { t: 'playAgain' },
    }
  }
  const quiz = room.quiz
  if (room.phase !== 'playing' || quiz === null) {
    return {
      primaryLabel: null,
      primaryMessage: null,
      secondaryLabel: null,
      secondaryMessage: null,
    }
  }
  if (quiz.phase === 'topic_spin' || quiz.phase === 'reading') {
    return {
      primaryLabel: COPY_HR.quiz.startTimer,
      primaryMessage: { t: 'quiz', action: { kind: 'start_answering' } },
      secondaryLabel: null,
      secondaryMessage: null,
    }
  }
  if (quiz.phase === 'answering') {
    return {
      primaryLabel: COPY_HR.quiz.closeQuestion,
      primaryMessage: { t: 'quiz', action: { kind: 'close_question' } },
      secondaryLabel: null,
      secondaryMessage: null,
    }
  }
  const more = quiz.questionIndex + 1 < quiz.totalQuestions
  if (quiz.phaseEndsAt !== null) {
    return {
      primaryLabel: more ? COPY_HR.quiz.nextQuestion : COPY_HR.quiz.finishGame,
      primaryMessage: { t: 'quiz', action: { kind: 'next_question' } },
      secondaryLabel: COPY_HR.quiz.holdReveal,
      secondaryMessage: { t: 'quiz', action: { kind: 'hold_reveal' } },
    }
  }
  return {
    primaryLabel: more ? COPY_HR.quiz.nextQuestion : COPY_HR.quiz.finishGame,
    primaryMessage: { t: 'quiz', action: { kind: 'next_question' } },
    secondaryLabel: more ? COPY_HR.quiz.finishGame : null,
    secondaryMessage: more
      ? { t: 'quiz', action: { kind: 'finish_game' } }
      : null,
  }
}
