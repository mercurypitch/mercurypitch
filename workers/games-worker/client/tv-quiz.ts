// ============================================================
// TV Quiz stage renderer — Kviz na Eks lobby, flowing question stage & podium
// ============================================================
//
// Sized in vw/vh for sofa legibility and Chrome 53 / Safari 12 compatibility
// (flexbox + margins only, no ES2019+ builtins).

import { escapeHtml } from '../../party-shared/client/dom'
import { inkOf } from '../../party-shared/client/guest-light'
import { localizedTeamName } from '../games/quiz/content-packs'
import { FLAVOR_BY_ID, flavorCopy, QUIZ_FLAVORS } from '../games/quiz/flavors'
import { presetNameOf } from '../games/quiz/topics'
import type { PublicQuizQuestion, PublicQuizView, QuizQuestionKind, QuizTeamId, } from '../games/quiz/types'
import { QUIZ_TEAMS } from '../games/quiz/types'
import { QUIZ_VISUALS } from '../games/quiz/visuals'
import { hasQuizVoice } from '../games/quiz/voice-demo'
import type { GamesLocale } from '../src/i18n'
import { copyForLocale } from '../src/i18n'
import type { PublicPlayer, PublicRoomState } from '../src/protocol'
import type { TvControlSpec } from './tv-debate'
import { formatRemaining } from './tv-debate'
import { formatAbilityTag, quizAdvancePrimaryLabel, renderFinalWagerReveal, renderQuizRaceTrack, renderQuizRevealHeadline, renderQuizStakeStage, renderQuizTacticalBanner, renderQuizTacticalRevealPills, } from './tv-quiz-tactical'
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

export function quizKindLabel(
  kind: QuizQuestionKind,
  locale: GamesLocale = 'hr',
): string {
  const copy = copyForLocale(locale)
  switch (kind) {
    case 'choice':
      return copy.quiz.kindChoice
    case 'two_lies':
      return copy.quiz.kindTwoLies
    case 'estimate':
      return copy.quiz.kindEstimate
    case 'type':
      return copy.quiz.kindType
    case 'image':
      return copy.quiz.kindImage
  }
}

export function renderQuizLobbyPreview(
  locale: GamesLocale,
  tacticalMode = true,
): string {
  const cards = QUIZ_FLAVORS.map((f) => {
    const fCopy = flavorCopy(f, locale)
    return `
          <div class="poster-card" style="border-color:${f.accent}">
            <div class="poster-art">
              <img src="${escapeHtml(f.image)}" alt="${escapeHtml(fCopy.name)}" />
            </div>
            <div class="poster-foot">
              <div class="poster-flavor" style="color:${f.accent}">${escapeHtml(fCopy.name)}</div>
              ${tacticalMode ? `<div class="poster-ability">${escapeHtml(fCopy.abilityBadge)}</div>` : ''}
            </div>
          </div>`
  }).join('')
  return `<div class="lobby-posters is-preview-12">${cards}</div>`
}

const QUIZ_PILL_COPY = {
  hr: {
    topicsSelected: (n: number) => `${n} odabranih tema`,
    custom: 'Vlastita',
    clock: 'Sat',
    voice: 'Glas voditelja',
    waitRead: 'Čekaj čitanje',
    questions: (n: number) => `${n} pitanja`,
    stealOn: 'Krađa uklj.',
    comingUp: 'Pitanje kreće za trenutak',
  },
  en: {
    topicsSelected: (n: number) => `${n} topics selected`,
    custom: 'Custom',
    clock: 'Clock',
    voice: 'Host voice',
    waitRead: 'Wait for read',
    questions: (n: number) => `${n} questions`,
    stealOn: 'Steal on',
    comingUp: 'Question coming right up',
  },
} as const

function quizTopicPillText(room: PublicRoomState): string {
  const cfg = room.quizConfig
  if (cfg.customOnly === true && cfg.customQuestions.length > 0) return ''
  if (cfg.selectedTopicIds.length > 0) {
    return QUIZ_PILL_COPY[room.locale].topicsSelected(
      cfg.selectedTopicIds.length,
    )
  }
  return cfg.preset !== 'all' ? '' : copyForLocale(room.locale).quiz.allTopics
}

function quizCustomPillText(room: PublicRoomState): string {
  const cfg = room.quizConfig
  if (cfg.collectionTitle !== undefined && cfg.collectionTitle !== '') {
    return `${cfg.collectionTitle} (${cfg.customQuestions.length})`
  }
  if (cfg.customQuestions.length > 0) {
    return `${QUIZ_PILL_COPY[room.locale].custom}: ${cfg.customQuestions.length}`
  }
  return ''
}

export function renderQuizLobbyPills(room: PublicRoomState): string {
  const cfg = room.quizConfig
  const copy = copyForLocale(room.locale)
  const c = QUIZ_PILL_COPY[room.locale]
  const customOnly = cfg.customOnly === true && cfg.customQuestions.length > 0
  const parts = [
    cfg.tacticalMode === true ? copy.quiz.tacticalPill : copy.quiz.classicPill,
    !customOnly && cfg.preset !== 'all'
      ? presetNameOf(cfg.preset, room.locale)
      : '',
    `${c.clock} ${formatTimerConfig(cfg.answerSec)}`,
    cfg.voiceHost && room.contentPack !== 'en' ? c.voice : '',
    cfg.waitForRead ? c.waitRead : '',
    cfg.autoAdvanceSec > 0 ? `Auto ${cfg.autoAdvanceSec}s` : '',
    c.questions(cfg.questionCount),
    quizTopicPillText(room),
    cfg.teamMode ? copy.quiz.teamMode : copy.quiz.soloMode,
    cfg.stealEnabled ? c.stealOn : '',
    quizCustomPillText(room),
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
  const copy = copyForLocale(room.locale)

  // 1-4 players: Option B — large circular portrait medallion + extended plaque
  if (count <= 4) {
    const cards = room.players
      .map((p) => {
        const flavor = FLAVOR_BY_ID[p.flavorId]
        const fCopy = flavorCopy(flavor, room.locale)
        const team = room.quizConfig.teamMode ? teamInfoOf(p.teamId) : null
        return `
          <div class="medallion-card ${p.online ? '' : 'is-offline'}">
            <div class="medallion-disc" style="border-color:${flavor.accent}">
              <img src="${escapeHtml(flavor.image)}" alt="${escapeHtml(fCopy.name)}" />
            </div>
            <div class="medallion-plaque">
              <div class="medallion-name">
                <span>${escapeHtml(p.name)}</span>
                ${p.isHost ? `<span class="host-tag">${escapeHtml(copy.hostBadge)}</span>` : ''}
                ${team !== null ? `<span class="team-tag" style="border-color:${team.color};color:${team.color}">${escapeHtml(localizedTeamName(team.id, room.locale))}</span>` : ''}
              </div>
              <div class="medallion-flavor" style="color:${flavor.accent}">${escapeHtml(fCopy.name)}</div>
              ${room.quizConfig.tacticalMode === true ? `<div class="medallion-ab-row"><span class="medallion-ab-pill">${escapeHtml(fCopy.abilityBadge)}</span></div>` : ''}
              <div class="medallion-tag">${escapeHtml(room.quizConfig.tacticalMode === true ? fCopy.abilityRule : fCopy.tagline)}</div>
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
      const fCopy = flavorCopy(flavor, room.locale)
      const team = room.quizConfig.teamMode ? teamInfoOf(p.teamId) : null
      return `
        <div class="poster-card ${p.online ? '' : 'is-offline'}" style="border-color:${flavor.accent}">
          <div class="poster-art">
            <img src="${escapeHtml(flavor.image)}" alt="${escapeHtml(fCopy.name)}" />
            ${p.isHost ? `<span class="poster-badge">${escapeHtml(copy.hostBadge)}</span>` : ''}
            ${team !== null ? `<span class="poster-team-dot" style="background:${team.color}"></span>` : ''}
          </div>
          <div class="poster-foot">
            <div class="poster-name">${escapeHtml(p.name)}</div>
            <div class="poster-flavor" style="color:${flavor.accent}">${escapeHtml(fCopy.name)}</div>
            ${room.quizConfig.tacticalMode === true ? `<div class="poster-ability">${escapeHtml(fCopy.abilityBadge)}</div>` : ''}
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

  const isLongOpts = q.options.some((opt) => opt.label.length > 120)
  return `<div class="quiz-options ${isThree ? 'is-three' : ''} ${isLongOpts ? 'is-long' : ''}">${cards}</div>`
}

function renderEstimateOrTypeStage(
  room: PublicRoomState,
  quiz: PublicQuizView,
  isReveal: boolean,
): string {
  const copy = copyForLocale(room.locale)
  const en = room.locale === 'en'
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
          <div class="quiz-open-hint">${escapeHtml(en ? 'Send your estimate on phone · closest takes +120 pts' : 'Pošalji procjenu na mobitelu · najbliži nosi +120 bod.')}</div>
        </div>`
    }
    return `
      <div class="quiz-open-box">
        <div class="quiz-open-hint">${escapeHtml(en ? 'Type your answer on phone · accents and minor typos are forgiven' : 'Upiši odgovor na mobitelu · kvačice i sitni tipfeleri se praštaju')}</div>
      </div>`
  }

  if (quiz.answerRows.length === 0) {
    return `<div class="quiz-open-box"><div class="quiz-open-hint">${escapeHtml(en ? 'Nobody answered this round.' : 'Nitko nije poslao odgovor u ovoj rundi.')}</div></div>`
  }

  const rows = quiz.answerRows
    .slice(0, 8)
    .map((row) => {
      const p = playerById(room, row.guestId)
      const name = p?.name ?? (en ? 'Player' : 'Igrač')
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
              ${row.abilityTag ? `<span class="mini-gold-tag">${escapeHtml(formatAbilityTag(row.abilityTag, room.locale))}</span>` : ''}
              ${isClosest ? `<span class="mini-gold-tag">${escapeHtml(copy.quiz.closestBadge)}</span>` : ''}
              ${row.hostApproved ? `<span class="mini-gold-tag">${escapeHtml(copy.quiz.approvedBadge)}</span>` : ''}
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
  const copy = copyForLocale(room.locale)
  const en = room.locale === 'en'
  const lines = quiz.stealOutcomes.map((s) => {
    const stealer =
      playerById(room, s.stealerId)?.name ?? (en ? 'Player' : 'Igrač')
    const target =
      playerById(room, s.targetId)?.name ?? (en ? 'Player' : 'Igrač')
    if (s.succeeded) {
      return `<span class="steal-pill is-hit">${escapeHtml(copy.quiz.stealBanner)}: ${escapeHtml(stealer)} ${en ? `takes ${s.amount} pts from` : `uzima ${s.amount} bod. od`} ${escapeHtml(target)}</span>`
    }
    if (s.refunded) {
      return `<span class="steal-pill is-miss">${en ? 'Steal refunded (Duplo shield):' : 'Krađa vraćena (Duplo štit):'} ${escapeHtml(stealer)}</span>`
    }
    return `<span class="steal-pill is-miss">${en ? 'Steal missed:' : 'Krađa propala:'} ${escapeHtml(stealer)} ${en ? 'vs' : 'na'} ${escapeHtml(target)}</span>`
  })
  return `<div class="quiz-steal-row">${lines.join('')}</div>`
}

function renderQuizVoiceBadge(
  visible: boolean,
  speaking: boolean,
  locale: GamesLocale,
): string {
  const copy = copyForLocale(locale)
  return `
    <div id="tv-voice-pill" class="quiz-voice-pill ${speaking ? 'is-speaking' : ''}" ${visible ? '' : 'hidden'}>
      <span class="voice-bars" aria-hidden="true"><i></i><i></i><i></i></span>
      <span>${escapeHtml(copy.quiz.voiceSpeakingBadge)}</span>
    </div>`
}

function renderQuizTopTimer(
  room: PublicRoomState,
  quiz: PublicQuizView,
  nowMs: number,
): string {
  const copy = copyForLocale(room.locale)
  const en = room.locale === 'en'
  const timerText = formatRemaining(quiz.phaseEndsAt, nowMs)
  if (quiz.phase === 'reveal' && timerText !== '') {
    const offset = quizAutoRingOffset(
      quiz.phaseEndsAt,
      quiz.phaseDurationMs,
      nowMs,
    )
    return `
      <div class="quiz-auto-pill" title="${escapeHtml(en ? 'Auto-advance' : 'Automatski prijelaz')}">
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
    const hasVoice =
      room.contentPack !== 'en' &&
      room.quizConfig.voiceHost &&
      hasQuizVoice(quiz.question.id)
    return hasVoice
      ? ''
      : `<div class="timer-pill-tv is-reading">${escapeHtml(copy.quiz.readingKicker)}</div>`
  }
  return ''
}

function renderQuizRevealHero(
  q: PublicQuizQuestion,
  isOptionKind: boolean,
  revealCorrectLabel: string,
): string {
  const exp = q.explanation?.trim() ?? ''
  const expLong = exp.length > 240 ? ' is-long' : ''
  if (isOptionKind) {
    return exp !== ''
      ? `<div class="quiz-reveal-strip${expLong}">${escapeHtml(exp)}</div>`
      : ''
  }
  const ansDisplay = q.correctAnswerDisplay ?? ''
  const ansLong = ansDisplay.length > 60 ? ' is-long' : ''
  return `
    <div class="quiz-reveal-hero">
      <div class="quiz-reveal-kicker">${escapeHtml(revealCorrectLabel)}</div>
      <div class="quiz-reveal-answer${ansLong}">${escapeHtml(ansDisplay)}</div>
      ${exp !== '' ? `<div class="quiz-reveal-exp${expLong}">${escapeHtml(exp)}</div>` : ''}
    </div>`
}

function renderQuizStageFooter(
  room: PublicRoomState,
  quiz: PublicQuizView,
  hasVoice: boolean,
): string {
  const copy = copyForLocale(room.locale)
  if (quiz.phase === 'reading') {
    const title = hasVoice
      ? copy.quiz.voiceSpeakingBadge
      : copy.quiz.readingKicker
    const sub = hasVoice ? copy.quiz.voiceReadingSub : copy.quiz.readingSub
    return `
      <div class="d1-foot-strip">
        <span class="d1-foot-title">${escapeHtml(title)}</span>
        <span class="spec-sep">·</span>
        <span class="d1-foot-sub">${escapeHtml(sub)}</span>
      </div>`
  }
  if (quiz.phase === 'answering') {
    const pct =
      quiz.totalPlayersCount > 0
        ? Math.min(
            100,
            Math.round((quiz.answeredCount / quiz.totalPlayersCount) * 100),
          )
        : 0
    return `<div class="quiz-progress-bar"><div class="quiz-progress-fill" style="width:${pct}%"></div></div>`
  }
  if (quiz.phase === 'reveal') {
    return `${renderStealStrip(room, quiz)}${renderQuizTacticalRevealPills(room, quiz)}${renderQuizRaceTrack(room, quiz)}`
  }
  return ''
}

function renderQuizStageBody(
  room: PublicRoomState,
  quiz: PublicQuizView,
  isOptionKind: boolean,
  isReveal: boolean,
): string {
  if (isReveal && quiz.isFinalQuestion) {
    const opts = isOptionKind
      ? renderOptionsGrid(quiz.question, quiz, true)
      : ''
    return `${opts}${renderFinalWagerReveal(room, quiz)}`
  }
  return isOptionKind
    ? renderOptionsGrid(quiz.question, quiz, isReveal)
    : renderEstimateOrTypeStage(room, quiz, isReveal)
}

export function renderQuizStage(
  room: PublicRoomState,
  nowMs: number,
  voiceSpeaking = false,
): string {
  const quiz = room.quiz
  if (quiz === null) return ''
  const copy = copyForLocale(room.locale)
  const q = quiz.question
  const hasVoice =
    room.contentPack !== 'en' && room.quizConfig.voiceHost && hasQuizVoice(q.id)
  const timerHtml = renderQuizTopTimer(room, quiz, nowMs)
  const voiceBadgeHtml = hasVoice
    ? renderQuizVoiceBadge(
        voiceSpeaking || quiz.phase === 'reading',
        voiceSpeaking,
        room.locale,
      )
    : ''
  const qLabel = copy.quiz.questionLabel(
    quiz.questionIndex + 1,
    quiz.totalQuestions,
  )
  const ansMeta =
    quiz.phase === 'answering'
      ? `<span class="answered-meta">${escapeHtml(copy.quiz.answeringSub(quiz.answeredCount, quiz.totalPlayersCount))}</span>`
      : ''

  const topHtml = `
    <div class="debate-top">
      <div class="stage-meta-line">
        <span class="meta-strong">${escapeHtml(qLabel)}</span>
        <span class="spec-sep">·</span>
        <span>${escapeHtml(quiz.topicName)}</span>
      </div>
      <div class="quiz-top-right">${voiceBadgeHtml}${ansMeta}${timerHtml}</div>
    </div>`

  if (quiz.phase === 'topic_spin') {
    return `
      ${topHtml}
      <div class="twist-slam quiz-spin-card">
        <div class="twist-kicker">${escapeHtml(qLabel)} · ${escapeHtml(quizKindLabel(q.kind, room.locale))}</div>
        <h1 class="twist-title grad-ink">${escapeHtml(quiz.topicName)}</h1>
        <p class="twist-rule">${escapeHtml(QUIZ_PILL_COPY[room.locale].comingUp)}</p>
      </div>`
  }
  if (quiz.phase === 'stake_select' || quiz.phase === 'final_wager') {
    return renderQuizStakeStage(
      room,
      quiz,
      topHtml,
      quizKindLabel(q.kind, room.locale),
      nowMs,
    )
  }

  const isReveal = quiz.phase === 'reveal'
  const isOptionKind =
    q.kind === 'choice' || q.kind === 'two_lies' || q.kind === 'image'
  const visualHtml = renderVisualBox(q)
  const hasVisual = visualHtml !== ''
  const bannerHtml = isReveal
    ? renderQuizRevealHeadline(room, quiz)
    : renderQuizTacticalBanner(room, quiz, nowMs)
  const revealHero = isReveal
    ? renderQuizRevealHero(q, isOptionKind, copy.quiz.revealCorrectLabel)
    : ''
  const bodyHtml = renderQuizStageBody(room, quiz, isOptionKind, isReveal)

  return `
    ${topHtml}
    ${bannerHtml}
    <div class="quiz-stage-main ${hasVisual ? 'has-visual' : ''}">
      <div class="quiz-prompt-row ${hasVisual ? 'has-visual' : ''}">
        <div class="quiz-prompt-open ${hasVisual ? 'is-left' : ''}">
          <div class="q-kind-kicker">${escapeHtml(quizKindLabel(q.kind, room.locale))}</div>
          <h1 class="quiz-prompt-text grad-ink ${isReveal ? 'is-compact' : ''} ${q.prompt.length > 200 ? 'is-long' : ''}">${escapeHtml(q.prompt)}</h1>
        </div>
        ${visualHtml}
      </div>
      ${revealHero}
      <div class="quiz-body-wrap">${bodyHtml}</div>
    </div>
    ${renderQuizStageFooter(room, quiz, hasVoice)}`
}

function correctCountLabel(n: number, locale: GamesLocale): string {
  if (locale === 'en') return `${n} right`
  if (n === 1) return '1 točan'
  if (n >= 2 && n <= 4) return `${n} točna`
  return `${n} točnih`
}

function rankedQuizPlayers(room: PublicRoomState): PublicPlayer[] {
  const pre = room.quiz?.preFinalPoints ?? {}
  return [...room.players].sort(
    (a, b) =>
      b.points - a.points ||
      (pre[b.id] ?? 0) - (pre[a.id] ?? 0) ||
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
  const copy = copyForLocale(room.locale)
  const en = room.locale === 'en'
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
        name: localizedTeamName(team.id, room.locale),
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
              <span class="sb-team-pts">${escapeHtml(copy.pointsShort(t.points))}</span>
            </div>`
        })
        .join('')
      teamBannerHtml = `<div class="sb-teams-strip">${chips}</div>`
    }
  }

  const entries: ScoreboardEntry[] = ranked.map((p) => {
    const flavor = FLAVOR_BY_ID[p.flavorId]
    const fCopy = flavorCopy(flavor, room.locale)
    const team = room.quizConfig.teamMode ? teamInfoOf(p.teamId) : null
    const stats = [
      fCopy.name,
      p.roundsWon > 0 ? correctCountLabel(p.roundsWon, room.locale) : '',
      p.guessesCorrect > 0
        ? `${p.guessesCorrect} ${en ? (p.guessesCorrect === 1 ? 'steal' : 'steals') : 'krađa'}`
        : '',
    ]
      .filter(Boolean)
      .join(' · ')
    return {
      id: p.id,
      name: p.name,
      ink: inkOf(p.id),
      points: p.points,
      pointsLabel: copy.pointsShort(p.points),
      image: flavor.image,
      accent: flavor.accent,
      roleLabel: fCopy.name,
      statsLine: stats,
      teamBadgeHtml:
        team !== null
          ? `<span class="team-tag" style="border-color:${team.color};color:${team.color}">${escapeHtml(localizedTeamName(team.id, room.locale))}</span>`
          : '',
    }
  })

  return renderStageScoreboard({
    entries,
    skyImages: quizScoreboardSkyImages(room),
    teamBannerHtml,
    peekTitle: isPeek ? copy.debate.liveStandingsTitle : '',
    locale: room.locale,
  })
}

export function tvQuizControlsFor(room: PublicRoomState): TvControlSpec {
  const copy = copyForLocale(room.locale)
  if (room.phase === 'lobby') {
    return {
      primaryLabel: room.players.length >= 1 ? copy.quiz.startGame : null,
      primaryMessage: room.players.length >= 1 ? { t: 'startGame' } : null,
      secondaryLabel: null,
      secondaryMessage: null,
    }
  }
  if (room.phase === 'scoreboard') {
    return {
      primaryLabel: copy.quiz.continueQuiz,
      primaryMessage: { t: 'quiz', action: { kind: 'continue_quiz' } },
      secondaryLabel: copy.backToLobby,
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
  if (
    quiz.phase === 'topic_spin' ||
    quiz.phase === 'stake_select' ||
    quiz.phase === 'final_wager' ||
    quiz.phase === 'reading'
  ) {
    return {
      primaryLabel: quizAdvancePrimaryLabel(room, quiz),
      primaryMessage: {
        t: 'quiz',
        action: { kind: 'start_answering', fromPhase: quiz.phase },
      },
      secondaryLabel: null,
      secondaryMessage: null,
    }
  }
  if (quiz.phase === 'answering') {
    return {
      primaryLabel: copy.quiz.closeQuestion,
      primaryMessage: { t: 'quiz', action: { kind: 'close_question' } },
      secondaryLabel: null,
      secondaryMessage: null,
    }
  }
  const more = quiz.questionIndex + 1 < quiz.totalQuestions
  if (quiz.phaseEndsAt !== null) {
    return {
      primaryLabel: more ? copy.quiz.nextQuestion : copy.quiz.finishGame,
      primaryMessage: { t: 'quiz', action: { kind: 'next_question' } },
      secondaryLabel: copy.quiz.holdReveal,
      secondaryMessage: { t: 'quiz', action: { kind: 'hold_reveal' } },
    }
  }
  return {
    primaryLabel: more ? copy.quiz.nextQuestion : copy.quiz.finishGame,
    primaryMessage: { t: 'quiz', action: { kind: 'next_question' } },
    secondaryLabel: more ? copy.quiz.finishGame : null,
    secondaryMessage: more
      ? { t: 'quiz', action: { kind: 'finish_game' } }
      : null,
  }
}
