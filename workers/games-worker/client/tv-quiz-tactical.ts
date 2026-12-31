// ============================================================
// TV Quiz Tactical Mode renderer — Stake stage, live banners, Kaos & race track
// ============================================================
//
// Chrome 53 / Safari 12 safe (flexbox + margins only, no ES2019+ builtins).

import { escapeHtml } from '../../party-shared/client/dom'
import { FLAVOR_BY_ID } from '../games/quiz/flavors'
import type { PublicCommitNotice, PublicQuizView, QuizWagerTier, } from '../games/quiz/types'
import type { GamesLocale } from '../src/i18n'
import { copyForLocale } from '../src/i18n'
import type { PublicPlayer, PublicRoomState } from '../src/protocol'
import { formatRemaining } from './tv-debate'

const EN_ABILITY_TAGS: Record<string, string> = {
  ŠPRICER: 'SPRITZ',
  ZAMKA: 'TRAP',
  BLEF: 'BLUFF',
  PREPIS: 'COPY',
  DUPLO: 'DOUBLE',
  SKEPTIK: 'SKEPTIC',
  SVE: 'ALL IN',
  POLA: 'HALF',
}

export function formatAbilityTag(tag: string, locale: GamesLocale): string {
  return locale === 'en' ? (EN_ABILITY_TAGS[tag] ?? tag) : tag
}

export function quizAdvancePrimaryLabel(
  room: PublicRoomState,
  quiz: PublicQuizView,
): string {
  const copy = copyForLocale(room.locale)
  const en = room.locale === 'en'
  if (quiz.phase === 'topic_spin') {
    if (quiz.tacticalMode && quiz.tacticalStage !== 'plain') {
      return en ? 'To stakes' : 'Na ulog'
    }
    if (room.quizConfig.waitForRead) {
      return en ? 'Show question' : 'Prikaži pitanje'
    }
    return copy.quiz.startTimer
  }
  if (quiz.phase === 'stake_select') {
    return en ? 'End staking' : 'Završi ulog'
  }
  if (quiz.phase === 'final_wager') {
    return en ? 'End wagering' : 'Završi ulaganje'
  }
  return copy.quiz.startTimer
}

export function syncQuizBannerTimer(now: number): void {
  const bannerTimer = document.getElementById('tv-banner-timer')
  if (bannerTimer === null) return
  const bEnd = Number(bannerTimer.getAttribute('data-ends') ?? '0')
  if (bEnd <= 0) return
  if (now >= bEnd) {
    const banner = bannerTimer.closest('.qt-tv-banner.is-bluff')
    if (banner instanceof HTMLElement) banner.hidden = true
    return
  }
  bannerTimer.textContent = formatRemaining(bEnd, now)
}

function playerById(
  room: PublicRoomState,
  guestId: string,
): PublicPlayer | undefined {
  return room.players.find((p) => p.id === guestId)
}

function wagerLabel(tier: QuizWagerTier | undefined, en: boolean): string {
  if (tier === 'all') return en ? 'ALL IN' : 'SVE'
  if (tier === 'half') return en ? 'HALF' : 'POLA'
  return en ? 'HOLD' : 'ČUVAM'
}

export function renderQuizTacticalBanner(
  room: PublicRoomState,
  quiz: PublicQuizView,
  nowMs: number,
): string {
  const banner = quiz.activeBanner
  if (banner === null) return ''
  const en = room.locale === 'en'
  const text = en ? banner.textEn : banner.textHr
  if (
    banner.kind === 'bluff' &&
    banner.endsAt !== null &&
    nowMs >= banner.endsAt
  ) {
    return ''
  }
  const showTimer =
    banner.endsAt !== null &&
    (banner.kind === 'bluff' || banner.kind === 'alarm')
  const rem = showTimer ? formatRemaining(banner.endsAt, nowMs) : ''
  const timerChip =
    rem !== ''
      ? `<span id="tv-banner-timer" class="qt-banner-timer" data-ends="${banner.endsAt ?? 0}">${escapeHtml(rem)}</span>`
      : ''
  const callerTotal =
    banner.kind === 'bluff'
      ? quiz.activeBluffs.reduce((sum, b) => sum + b.callerCount, 0)
      : 0
  const callerChip =
    callerTotal > 0
      ? `<span class="qt-banner-meta">${escapeHtml(en ? `${callerTotal} called` : `${callerTotal} prozvalo`)}</span>`
      : ''
  return `
    <div class="qt-tv-banner is-${escapeHtml(banner.kind)}">
      <span class="qt-banner-text">${escapeHtml(text)}</span>
      ${callerChip}
      ${timerChip}
    </div>`
}

function commitChipLabel(
  name: string,
  commit: PublicCommitNotice['commit'],
  en: boolean,
): string {
  if (commit === 'duplo') {
    return en ? `${name} GOES DOUBLE` : `${name} IDE NA DUPLO`
  }
  if (commit === 'moc') {
    return en ? `${name} ARMS POWER` : `${name} AKTIVIRA MOĆ`
  }
  return en ? `${name} · WAGER LOCKED` : `${name} · ULOG ZAKLJUČAN`
}

function renderCommitChip(
  room: PublicRoomState,
  notice: PublicCommitNotice,
): string {
  const p = playerById(room, notice.guestId)
  if (p === undefined) return ''
  const flavor = FLAVOR_BY_ID[p.flavorId]
  const text = commitChipLabel(p.name, notice.commit, room.locale === 'en')
  const border = notice.commit === 'moc' ? `border-color:${flavor.accent}` : ''
  return `
    <div class="qt-commit-chip is-${notice.commit}" style="${border}">
      <img class="qt-commit-avatar" src="${escapeHtml(flavor.image)}" alt="" />
      <span>${escapeHtml(text)}</span>
    </div>`
}

function stakeEmptyHint(quiz: PublicQuizView, en: boolean): string {
  if (quiz.phase === 'final_wager') {
    return en
      ? 'Choose Hold (0), Half, or All in on your phone'
      : 'Odaberi Čuvam (0), Pola ili Sve na mobitelu'
  }
  if (quiz.tacticalStage === 'duplo_only') {
    return en
      ? 'Double unlocked · Play safe or stake up to 100 pts'
      : 'Duplo otključano · Igraj sigurno ili uloži do 100 bod.'
  }
  return en
    ? 'Pick Play safe, Double, or your character Power on phone'
    : 'Odaberi Normalno, Duplo ili Moć svog lika na mobitelu'
}

export function renderQuizStakeStage(
  room: PublicRoomState,
  quiz: PublicQuizView,
  topHtml: string,
  kindLabel: string,
  nowMs: number,
): string {
  const copy = copyForLocale(room.locale)
  const isFinal = quiz.phase === 'final_wager'
  const title = isFinal ? copy.quiz.finalWagerTitle : copy.quiz.stakeTitle
  const sub = isFinal ? copy.quiz.finalWagerSub : copy.quiz.stakeSub
  const bannerHtml = renderQuizTacticalBanner(room, quiz, nowMs)
  const chips = quiz.stakeNotices.map((n) => renderCommitChip(room, n)).join('')
  const emptyHint = stakeEmptyHint(quiz, room.locale === 'en')

  return `
    ${topHtml}
    ${bannerHtml}
    <div class="qt-stake-stage">
      <div class="twist-kicker">${escapeHtml(title)} · ${escapeHtml(kindLabel)}</div>
      <h1 class="qt-stake-topic grad-ink">${escapeHtml(quiz.topicName)}</h1>
      <p class="qt-stake-sub">${escapeHtml(sub)}</p>
      <div class="qt-commit-feed">
        ${chips !== '' ? chips : `<div class="qt-commit-wait">${escapeHtml(emptyHint)}</div>`}
      </div>
    </div>`
}

export function renderQuizRevealHeadline(
  room: PublicRoomState,
  quiz: PublicQuizView,
): string {
  const headline = quiz.revealHeadline
  if (headline === null) return ''
  const text = room.locale === 'en' ? headline.textEn : headline.textHr
  const p = playerById(room, headline.guestId)
  const flavor = p !== undefined ? FLAVOR_BY_ID[p.flavorId] : null
  const avatar =
    flavor !== null
      ? `<img class="qt-headline-avatar" src="${escapeHtml(flavor.image)}" alt="" style="border-color:${flavor.accent}" />`
      : ''
  return `
    <div class="qt-reveal-headline is-${escapeHtml(headline.kind)}">
      ${avatar}
      <span>${escapeHtml(text)}</span>
    </div>`
}

function buildChaosPills(
  room: PublicRoomState,
  quiz: PublicQuizView,
): string[] {
  const en = room.locale === 'en'
  return quiz.chaosRolls.map((roll) => {
    const name =
      playerById(room, roll.guestId)?.name ?? (en ? 'Player' : 'Igrač')
    const cls =
      roll.multiplier >= 2
        ? 'is-hit'
        : roll.multiplier === 0
          ? 'is-bust'
          : 'is-miss'
    const label = en
      ? `Chaos Wheel: ${name} x${roll.multiplier}`
      : `Kaos kotač: ${name} x${roll.multiplier}`
    return `<span class="steal-pill ${cls}">${escapeHtml(label)}</span>`
  })
}

function formatBluffPill(
  room: PublicRoomState,
  b: PublicQuizView['bluffOutcomes'][number],
): string {
  const en = room.locale === 'en'
  const name = playerById(room, b.blufferId)?.name ?? (en ? 'Player' : 'Igrač')
  if (b.succeeded && !b.blufferCorrect) {
    const txt = en
      ? `Bluff landed: ${name} +${b.blufferDelta}`
      : `Blef prošao: ${name} +${b.blufferDelta}`
    return `<span class="steal-pill is-hit">${escapeHtml(txt)}</span>`
  }
  if (b.succeeded && b.blufferCorrect) {
    const txt = en
      ? `Bluff trap: ${name} +${b.blufferDelta}`
      : `Zamka uspjela: ${name} +${b.blufferDelta}`
    return `<span class="steal-pill is-hit">${escapeHtml(txt)}</span>`
  }
  if (!b.blufferCorrect) {
    const txt = en ? `Bluff caught: ${name}` : `Blef provaljen: ${name}`
    return `<span class="steal-pill is-bust">${escapeHtml(txt)}</span>`
  }
  return ''
}

function buildBluffPills(
  room: PublicRoomState,
  quiz: PublicQuizView,
): string[] {
  return quiz.bluffOutcomes.map((b) => formatBluffPill(room, b)).filter(Boolean)
}

export function renderQuizTacticalRevealPills(
  room: PublicRoomState,
  quiz: PublicQuizView,
): string {
  const pills = [...buildChaosPills(room, quiz), ...buildBluffPills(room, quiz)]
  return pills.length > 0
    ? `<div class="quiz-steal-row">${pills.join('')}</div>`
    : ''
}

export function renderFinalWagerReveal(
  room: PublicRoomState,
  quiz: PublicQuizView,
): string {
  if (!quiz.isFinalQuestion || quiz.finalRevealOrder.length === 0) return ''
  const copy = copyForLocale(room.locale)
  const en = room.locale === 'en'
  const isOpenKind =
    quiz.question.kind === 'type' || quiz.question.kind === 'estimate'
  const rowByGuest = new Map(quiz.answerRows.map((r) => [r.guestId, r]))
  const items = quiz.finalRevealOrder
    .map((guestId) => {
      const p = playerById(room, guestId)
      if (p === undefined) return ''
      const row = rowByGuest.get(guestId)
      const flavor = FLAVOR_BY_ID[p.flavorId]
      const pre = quiz.preFinalPoints[guestId] ?? 0
      const delta = p.points - pre
      const deltaStr = delta > 0 ? `+${delta}` : String(delta)
      const tierText = wagerLabel(row?.wagerTier, en)
      const stateCls = row?.correct === true ? 'is-right' : 'is-wrong'
      const isClosest = quiz.closestEstimateGuestIds.indexOf(guestId) !== -1
      const ansVal =
        isOpenKind && row !== undefined && row.displayValue.trim() !== ''
          ? `<div class="quiz-ans-val">${escapeHtml(row.displayValue)}</div>`
          : ''
      return `
        <div class="qt-final-chip ${stateCls}">
          <img class="quiz-ans-avatar" src="${escapeHtml(flavor.image)}" alt="" />
          <div class="quiz-ans-meta">
            <div class="quiz-ans-name">
              <span>${escapeHtml(p.name)}</span>
              <span class="mini-gold-tag">${escapeHtml(tierText)}</span>
              ${isClosest ? `<span class="mini-gold-tag">${escapeHtml(copy.quiz.closestBadge)}</span>` : ''}
              ${row?.hostApproved === true ? `<span class="mini-gold-tag">${escapeHtml(copy.quiz.approvedBadge)}</span>` : ''}
            </div>
            ${ansVal}
            <div class="qt-final-scoreline">${pre} → <strong>${p.points}</strong></div>
          </div>
          <span class="quiz-ans-delta">${escapeHtml(deltaStr)}</span>
        </div>`
    })
    .join('')
  return `<div class="qt-final-grid">${items}</div>`
}

export function renderQuizRaceTrack(
  room: PublicRoomState,
  quiz: PublicQuizView,
): string {
  const pre = quiz.preFinalPoints
  if (room.quizConfig.teamMode && quiz.teamStandings.length > 0) {
    const maxPts = Math.max(1, quiz.teamStandings[0]?.points ?? 1)
    const rows = quiz.teamStandings
      .map((t, i) => {
        const pct = Math.max(8, Math.round((t.points / maxPts) * 100))
        return `
          <div class="qt-race-item">
            <span class="mini-rank">#${i + 1}</span>
            <span class="qt-race-name" style="color:${t.color}">${escapeHtml(t.name)}</span>
            <div class="qt-race-bar"><div class="qt-race-fill" style="width:${pct}%;background:${t.color}"></div></div>
            <span class="mini-pts">${t.points}</span>
          </div>`
      })
      .join('')
    return `<div class="qt-race-track">${rows}</div>`
  }

  const top = [...room.players]
    .sort(
      (a, b) =>
        b.points - a.points ||
        (pre[b.id] ?? 0) - (pre[a.id] ?? 0) ||
        b.roundsWon - a.roundsWon,
    )
    .slice(0, 5)
  const maxPts = Math.max(1, top[0]?.points ?? 1)
  const items = top
    .map((p, i) => {
      const flavor = FLAVOR_BY_ID[p.flavorId]
      const pct = Math.max(8, Math.round((p.points / maxPts) * 100))
      return `
        <div class="qt-race-item">
          <span class="mini-rank">#${i + 1}</span>
          <img class="mini-avatar" src="${escapeHtml(flavor.image)}" alt="" />
          <span class="qt-race-name">${escapeHtml(p.name)}</span>
          <div class="qt-race-bar"><div class="qt-race-fill" style="width:${pct}%;background:${flavor.accent}"></div></div>
          <span class="mini-pts">${p.points}</span>
        </div>`
    })
    .join('')
  return `<div class="qt-race-track">${items}</div>`
}
