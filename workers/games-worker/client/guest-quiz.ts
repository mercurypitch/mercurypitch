// ============================================================
// Phone Quiz controller — Flavor picker, Host setup, 5 formats, Shop & Krađa
// ============================================================

import { PARTY_PACK_TEXT_LIMITS } from '../../../src/lib/party-game-packs'
import { escapeHtml } from '../../party-shared/client/dom'
import { partyIconSvg } from '../../party-shared/client/icons'
import { localizedTeamName, quizTopicsForPack, } from '../games/quiz/content-packs'
import { FLAVOR_BY_ID } from '../games/quiz/flavors'
import { presetsForPack } from '../games/quiz/topics'
import type { PrivateQuizPlayerView, PublicQuizQuestion, PublicQuizView, QuizConfig, } from '../games/quiz/types'
import { QUIZ_SHOP_COSTS, QUIZ_TEAMS } from '../games/quiz/types'
import { QUIZ_VISUALS } from '../games/quiz/visuals'
import { hasQuizVoice } from '../games/quiz/voice-demo'
import type { GamesLocale } from '../src/i18n'
import { copyForLocale } from '../src/i18n'
import type { PublicPlayer, PublicRoomState } from '../src/protocol'
import { renderHostCollectionsFold } from './guest-collections'
import { renderOfficialPacksFold } from './guest-live-packs'
import { renderActiveCommitStrip, renderBluffCallCard, renderFlavorPicker, renderMuljatorCopyPicker, renderStakePhone, renderTacticalRevealNotes, renderTacticalShopCard, } from './guest-quiz-tactical'
import { formatRemaining } from './tv-debate'
import { quizKindLabel } from './tv-quiz'
import { quizAdvancePrimaryLabel } from './tv-quiz-tactical'

const LETTERS = ['A', 'B', 'C', 'D']

function playerName(room: PublicRoomState, guestId: string): string {
  return (
    room.players.find((p) => p.id === guestId)?.name ??
    (room.locale === 'en' ? 'Player' : 'Igrač')
  )
}

function quizSegButtons(
  field: string,
  options: readonly { value: string | number | boolean; label: string }[],
  active: string | number | boolean,
  compact = false,
): string {
  return `<div class="seg-row ${compact ? 'is-compact' : ''}">${options
    .map(
      (opt) => `
      <button type="button"
              class="seg-btn ${String(opt.value) === String(active) ? 'is-active' : ''}"
              data-qcfg="${escapeHtml(field)}"
              data-val="${escapeHtml(String(opt.value))}">
        ${escapeHtml(opt.label)}
      </button>`,
    )
    .join('')}</div>`
}

function renderTeamPicker(
  room: PublicRoomState,
  self: PublicPlayer | undefined,
): string {
  if (!room.quizConfig.teamMode) return ''
  const copy = copyForLocale(room.locale)
  const en = room.locale === 'en'
  const myTeam = self?.teamId ?? null
  const buttons = QUIZ_TEAMS.map((team) => {
    const members = room.players
      .filter((p) => p.teamId === team.id)
      .map((p) => p.name)
    const picked = myTeam === team.id
    return `
      <button type="button"
              class="team-pick-btn ${picked ? 'is-picked' : ''}"
              style="${picked ? `border-color:${team.color}` : ''}"
              data-pick-team="${escapeHtml(team.id)}">
        <strong style="color:${team.color}">${escapeHtml(localizedTeamName(team.id, room.locale))}</strong>
        <span class="team-pick-members">${escapeHtml(members.length > 0 ? members.join(', ') : en ? 'Open team' : 'Slobodan tim')}</span>
      </button>`
  }).join('')

  return `
    <section class="card">
      <div class="kicker">${escapeHtml(copy.quiz.teamMode)}</div>
      <h2 class="card-title">${escapeHtml(copy.quiz.chooseTeam)}</h2>
      <div class="team-picker-grid">${buttons}</div>
    </section>`
}

const GUEST_QUIZ_COPY = {
  hr: {
    remove: 'Ukloni',
    on: 'Uklj.',
    off: 'Isklj.',
    gameFormat: 'Format igre',
    selected: 'odabrano',
    wrongPh: 'Krivi odgovori odvojeni ; (prazno = upiši odgovor)',
    needSteal: (fee: number) => `Za Krađu treba barem ${fee} bod.`,
    skipShield: 'Štit preskoka',
    manualApprove: 'Ručno priznaj upisani odgovor',
    comingUp: 'Pitanje kreće za trenutak',
    ptsUnit: 'bod.',
    stealHit: (banner: string, s: string, amt: number, t: string) =>
      `${banner}: ${s} uzima ${amt} bod. od ${t}`,
    stealMiss: (s: string, t: string) => `Krađa propala: ${s} na ${t}`,
  },
  en: {
    remove: 'Remove',
    on: 'On',
    off: 'Off',
    gameFormat: 'Game format',
    selected: 'selected',
    wrongPh: 'Wrong options separated by ; (blank = typed answer)',
    needSteal: (fee: number) => `Need at least ${fee} pts to arm a Steal.`,
    skipShield: 'Skip shield',
    manualApprove: 'Approve typed answers manually',
    comingUp: 'Question coming right up',
    ptsUnit: 'pts',
    stealHit: (banner: string, s: string, amt: number, t: string) =>
      `${banner}: ${s} takes ${amt} pts from ${t}`,
    stealMiss: (s: string, t: string) => `Steal missed: ${s} vs ${t}`,
  },
} as const

function renderQuizHostSetup(room: PublicRoomState): string {
  const copy = copyForLocale(room.locale)
  const c = GUEST_QUIZ_COPY[room.locale]
  const en = room.locale === 'en'
  const cfg: QuizConfig = room.quizConfig
  const canStart = room.players.length >= 1
  const allSelected = cfg.selectedTopicIds.length === 0
  const topics = quizTopicsForPack(room.contentPack)

  const topicsHtml = topics
    .map((t) => {
      const on = allSelected || cfg.selectedTopicIds.indexOf(t.id) !== -1
      return `<button type="button" class="topic-chip ${on ? 'is-on' : ''}" data-qtopic="${escapeHtml(t.id)}">${escapeHtml(en ? t.enName : t.name)}</button>`
    })
    .join('')

  const customItems = cfg.customQuestions
    .map(
      (q) =>
        `<li class="custom-item"><span>${escapeHtml(q.prompt)}</span><button type="button" class="custom-del" data-del-qcustom="${escapeHtml(q.id)}">${escapeHtml(c.remove)}</button></li>`,
    )
    .join('')

  const presets = presetsForPack(room.contentPack)
  const activePreset = presets.find((p) => p.id === cfg.preset) ?? presets[0]
  const activeDesc =
    activePreset !== undefined
      ? en
        ? activePreset.enDescription
        : activePreset.description
      : ''
  const presetHtml = presets
    .map(
      (p) =>
        `<button type="button" class="preset-btn ${p.id === cfg.preset ? 'is-active' : ''}" data-qcfg="preset" data-val="${escapeHtml(p.id)}">${escapeHtml(en ? p.enName : p.name)}</button>`,
    )
    .join('')
  const voiceToggleHtml =
    room.contentPack === 'en'
      ? ''
      : `<div class="toggle-row"><span>${escapeHtml(copy.quiz.voiceHostToggle)}</span><button type="button" class="toggle-pill ${cfg.voiceHost ? 'is-on' : ''}" data-qtoggle="voiceHost">${cfg.voiceHost ? c.on : c.off}</button></div>`
  const topicSummary = allSelected
    ? copy.quiz.allTopics
    : `${cfg.selectedTopicIds.length} ${c.selected}`

  return `
    <section class="card">
      <h2 class="card-title">${escapeHtml(copy.quiz.setupTitle)}</h2>

      <div class="cfg-row">
        <div class="cfg-label"><span>${escapeHtml(copy.quiz.presetLabel)}</span></div>
        <div class="preset-row">${presetHtml}</div>
        <div class="preset-desc">${escapeHtml(activeDesc)}</div>
      </div>

      <div class="cfg-row">
        <div class="cfg-label"><span>${escapeHtml(copy.quiz.answerSecLabel)}</span></div>
        ${quizSegButtons(
          'answerSec',
          [
            { value: 15, label: '15s' },
            { value: 30, label: '30s' },
            { value: 45, label: '45s' },
            { value: 60, label: '60s' },
            { value: 180, label: '3m' },
            { value: 600, label: '10m' },
          ],
          cfg.answerSec,
          true,
        )}
      </div>

      <div class="cfg-row">
        <div class="cfg-label"><span>${escapeHtml(copy.quiz.questionCountLabel)}</span></div>
        ${quizSegButtons(
          'questionCount',
          [
            { value: 6, label: '6' },
            { value: 10, label: '10' },
            { value: 12, label: '12' },
            { value: 15, label: '15' },
            { value: 20, label: '20' },
          ],
          cfg.questionCount,
        )}
      </div>

      <div class="cfg-row">
        <div class="cfg-label"><span>${escapeHtml(c.gameFormat)}</span></div>
        ${quizSegButtons(
          'teamMode',
          [
            { value: false, label: copy.quiz.soloMode },
            { value: true, label: copy.quiz.teamMode },
          ],
          cfg.teamMode,
        )}
      </div>

      <button type="button" class="primary" data-act="start-game" ${canStart ? '' : 'disabled'}>
        ${escapeHtml(copy.quiz.startGame)}
      </button>

      <details class="fold" data-fold="quiz-more" style="margin-top:0.9rem">
        <summary>${escapeHtml(copy.quiz.moreSettings)}</summary>
        <div style="margin-top:0.75rem">
          <div class="cfg-row">
            <div class="cfg-label"><span>${escapeHtml(copy.quiz.autoAdvanceLabel)}</span></div>
            ${quizSegButtons(
              'autoAdvanceSec',
              [
                { value: 0, label: copy.quiz.autoAdvanceManual },
                { value: 8, label: '8s' },
                { value: 12, label: '12s' },
                { value: 15, label: '15s' },
              ],
              cfg.autoAdvanceSec ?? 0,
            )}
          </div>
          ${voiceToggleHtml}
          <div class="toggle-row">
            <span>${escapeHtml(copy.quiz.waitForReadToggle)}</span>
            <button type="button" class="toggle-pill ${cfg.waitForRead ? 'is-on' : ''}" data-qtoggle="waitForRead">${cfg.waitForRead ? c.on : c.off}</button>
          </div>
          <div class="toggle-row">
            <span>${escapeHtml(copy.quiz.tacticalToggle)}</span>
            <button type="button" class="toggle-pill ${cfg.tacticalMode === true ? 'is-on' : ''}" data-qtoggle="tacticalMode">${cfg.tacticalMode === true ? c.on : c.off}</button>
          </div>
          <div class="toggle-row">
            <span>${escapeHtml(copy.quiz.stealToggle)}</span>
            <button type="button" class="toggle-pill ${cfg.stealEnabled ? 'is-on' : ''}" data-qtoggle="stealEnabled">${cfg.stealEnabled ? c.on : c.off}</button>
          </div>
        </div>
      </details>

      <details class="fold" data-fold="quiz-topics" style="margin-top:0.75rem">
        <summary>${escapeHtml(copy.quiz.topicsLabel)}: ${escapeHtml(topicSummary)}</summary>
        <div style="margin-top:0.6rem">
          <button type="button" class="topic-chip ${allSelected ? 'is-on' : ''}" data-qtopic="ALL">${escapeHtml(copy.quiz.allTopics)}</button>
          <div class="topic-chips">${topicsHtml}</div>
        </div>
      </details>

      ${renderOfficialPacksFold('quiz', room.locale, room.contentPack, cfg.collectionTitle, cfg.customQuestions.length, cfg.customOnly === true, cfg.officialPackId)}

      ${renderHostCollectionsFold('quiz', room.locale, cfg.officialPackId ? undefined : cfg.collectionTitle, cfg.customQuestions.length, cfg.customOnly === true)}

      <details class="fold" data-fold="quiz-custom" style="margin-top:0.75rem">
        <summary>${escapeHtml(copy.quiz.customQuestionTitle)} (${cfg.customQuestions.length})</summary>
        <div style="margin-top:0.6rem">
          <input id="quiz-custom-prompt" type="text" maxlength="${PARTY_PACK_TEXT_LIMITS.quizPrompt}" placeholder="${escapeHtml(copy.quiz.customPromptPlaceholder)}" />
          <input id="quiz-custom-answer" type="text" maxlength="${PARTY_PACK_TEXT_LIMITS.quizAnswerText}" style="margin-top:0.45rem" placeholder="${escapeHtml(copy.quiz.customAnswerPlaceholder)}" />
          <input id="quiz-custom-wrong" type="text" maxlength="${PARTY_PACK_TEXT_LIMITS.quizOption * 3}" style="margin-top:0.45rem" placeholder="${escapeHtml(c.wrongPh)}" />
          <input id="quiz-custom-hint" type="text" maxlength="${PARTY_PACK_TEXT_LIMITS.quizHint}" style="margin-top:0.45rem" placeholder="${escapeHtml(copy.quiz.customHintPlaceholder)}" />
          <button type="button" class="secondary" data-act="add-quiz-custom">${escapeHtml(copy.quiz.addCustomQuestion)}</button>
          ${customItems !== '' ? `<ul class="custom-list">${customItems}</ul>` : ''}
        </div>
      </details>
    </section>`
}

export function renderQuizLobbyPhone(
  room: PublicRoomState,
  self: PublicPlayer | undefined,
  isHost: boolean,
): string {
  const copy = copyForLocale(room.locale)
  const picker = renderFlavorPicker(
    self,
    room.locale,
    room.quizConfig.tacticalMode === true,
  )
  const teams = renderTeamPicker(room, self)
  const lower = isHost
    ? renderQuizHostSetup(room)
    : `
      <section class="card">
        <h2 class="card-title">${escapeHtml(copy.waitingForHost)}</h2>
      </section>`
  return `${picker}${teams}${lower}`
}

function renderPhoneVisual(q: PublicQuizQuestion): string {
  if (q.kind !== 'image') return ''
  const src =
    q.visualId !== undefined && QUIZ_VISUALS[q.visualId] !== undefined
      ? QUIZ_VISUALS[q.visualId]
      : q.imageUrl
  if (src !== undefined) {
    return `<div class="phone-visual-box"><img src="${escapeHtml(src)}" alt="" /></div>`
  }
  return ''
}

function renderReactionsBar(locale: GamesLocale): string {
  const copy = copyForLocale(locale)
  return `
    <div style="margin-top:0.9rem">
      <div class="kicker">${escapeHtml(copy.debate.reactTitle)}</div>
      <div class="react-row">
        <button type="button" class="react-btn" data-react="applause">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l2.4 7.2H22l-6.2 4.5 2.4 7.3L12 16.5 5.8 21l2.4-7.3L2 9.2h7.6z"/></svg>
          ${escapeHtml(copy.debate.reactApplause)}
        </button>
        <button type="button" class="react-btn" data-react="fire">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2c2 3.5 5 6 5 10.5a5 5 0 0 1-10 0c0-2 .9-3.9 2.2-5.4.2 1.6 1 2.4 2.1 2.4C10.5 7.2 11 4.4 12 2z"/></svg>
          ${escapeHtml(copy.debate.reactFire)}
        </button>
        <button type="button" class="react-btn" data-react="nonsense">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg>
          ${escapeHtml(copy.debate.reactNonsense)}
        </button>
      </div>
    </div>`
}

function renderAnswerInputs(
  q: PublicQuizQuestion,
  mine: PrivateQuizPlayerView,
  locale: GamesLocale,
): string {
  const copy = copyForLocale(locale)
  if (
    (q.kind === 'choice' || q.kind === 'two_lies' || q.kind === 'image') &&
    q.options !== undefined
  ) {
    const hasImages = q.options.some((o) => o.imageUrl !== undefined)
    const buttons = q.options
      .map((opt, idx) => {
        const eliminated = mine.eliminatedIndices.indexOf(idx) !== -1
        const cls = [
          hasImages ? 'quiz-img-opt-btn' : 'quiz-choice-btn',
          eliminated ? 'is-eliminated' : '',
        ]
          .filter(Boolean)
          .join(' ')
        if (hasImages) {
          return `
            <button type="button" class="${cls}" data-quiz-choice="${idx}" ${eliminated ? 'disabled' : ''}>
              ${opt.imageUrl !== undefined ? `<img src="${escapeHtml(opt.imageUrl)}" alt="${escapeHtml(opt.label)}" />` : ''}
              <span><strong>${LETTERS[idx] ?? String(idx + 1)}.</strong> ${escapeHtml(opt.label)}</span>
            </button>`
        }
        return `
          <button type="button" class="${cls}" data-quiz-choice="${idx}" ${eliminated ? 'disabled' : ''}>
            <span class="quiz-choice-letter">${LETTERS[idx] ?? String(idx + 1)}</span>
            <span class="quiz-choice-text">${escapeHtml(opt.label)}</span>
          </button>`
      })
      .join('')
    return hasImages
      ? `<div class="quiz-img-grid">${buttons}</div>`
      : `<div class="quiz-choice-list">${buttons}</div>`
  }

  if (q.kind === 'estimate') {
    const min = q.min ?? 0
    const max = q.max ?? 100
    const mid = Math.round((min + max) / 2)
    return `
      <div class="quiz-est-wrap">
        <p style="font-size:0.88rem;color:var(--ink-2);margin-bottom:0.55rem">${escapeHtml(copy.quiz.estimatePrompt)} (${min} - ${max} ${escapeHtml(q.unit ?? '')})</p>
        <div class="quiz-est-input-row">
          <input id="quiz-estimate-input" type="number" inputmode="numeric" min="${min}" max="${max}" value="${mid}" />
          ${q.unit !== undefined && q.unit !== '' ? `<span class="quiz-est-unit">${escapeHtml(q.unit)}</span>` : ''}
        </div>
        <input id="quiz-estimate-range" class="quiz-range-slider" type="range" min="${min}" max="${max}" value="${mid}" />
        <button type="button" class="primary" data-quiz-submit="estimate">${escapeHtml(copy.quiz.submitAnswer)}</button>
      </div>`
  }

  return `
    <div class="quiz-type-wrap">
      ${mine.letterMask !== null ? `<div class="letter-mask-box">${escapeHtml(mine.letterMask)}</div>` : ''}
      <input id="quiz-type-input" type="text" maxlength="${PARTY_PACK_TEXT_LIMITS.quizTypedAnswer}" autocomplete="off" placeholder="${escapeHtml(copy.quiz.typePlaceholder)}" />
      <button type="button" class="primary" data-quiz-submit="type">${escapeHtml(copy.quiz.submitAnswer)}</button>
    </div>`
}

function renderStealShopBlock(
  room: PublicRoomState,
  self: PublicPlayer | undefined,
  mine: PrivateQuizPlayerView,
): string {
  if (!room.quizConfig.stealEnabled || self === undefined) return ''
  const copy = copyForLocale(room.locale)
  const c = GUEST_QUIZ_COPY[room.locale]
  if (mine.stealTargetId !== null) {
    return `<div class="steal-armed-box">${escapeHtml(copy.quiz.stealArmed(playerName(room, mine.stealTargetId)))}</div>`
  }
  if (mine.stealCooldownLeft > 0) {
    return `<div class="shop-muted">${escapeHtml(copy.quiz.stealCooldown(mine.stealCooldownLeft))}</div>`
  }
  if (!mine.canSteal) {
    if (room.quiz?.isFinalQuestion && self.flavorId !== 'papreni-osvetnik') {
      return ''
    }
    return mine.stealFee > 0
      ? `<div class="shop-muted">${escapeHtml(c.needSteal(mine.stealFee))}</div>`
      : ''
  }
  const targets = room.players.filter(
    (p) =>
      p.id !== self.id &&
      (!room.quizConfig.teamMode || p.teamId !== self.teamId),
  )
  if (targets.length === 0) return ''
  const targetButtons = targets
    .sort((a, b) => b.points - a.points)
    .map(
      (t) =>
        `<button type="button" class="steal-target-btn" data-quiz-steal="${escapeHtml(t.id)}"><span class="player-row-name">${escapeHtml(t.name)}</span><strong class="player-row-pts">${escapeHtml(copy.pointsShort(t.points))}</strong></button>`,
    )
    .join('')
  const costText =
    mine.stealFee === 0 ? copy.quiz.pomocFree : `-${mine.stealFee}`
  return `
    <details class="fold steal-fold" data-fold="quiz-steal">
      <summary><span class="steal-sum-label">${partyIconSvg('stealHeist', 'mp-ic')}<span>${escapeHtml(copy.quiz.stealBanner)}</span></span><span class="shop-cost">${escapeHtml(costText)}</span></summary>
      <p style="font-size:0.84rem;color:var(--ink-2);margin:0.45rem 0">${escapeHtml(copy.quiz.stealPickTarget)}</p>
      <div class="steal-targets">${targetButtons}</div>
    </details>`
}

function renderQuizShop(
  room: PublicRoomState,
  self: PublicPlayer | undefined,
  mine: PrivateQuizPlayerView,
): string {
  const stealBlockHtml = renderStealShopBlock(room, self, mine)
  if (mine.tacticalMode) {
    return renderTacticalShopCard(room, self, mine, stealBlockHtml)
  }
  const copy = copyForLocale(room.locale)
  const c = GUEST_QUIZ_COPY[room.locale]
  const hintsHtml =
    mine.hintsUnlocked.length > 0
      ? `<ul class="hint-list">${mine.hintsUnlocked.map((h) => `<li class="hint-item">${escapeHtml(h)}</li>`).join('')}</ul>`
      : ''

  return `
    <section class="card">
      <div class="kicker">${escapeHtml(copy.quiz.shopTitle)}</div>
      ${hintsHtml}
      <button type="button" class="shop-btn" data-quiz="buy_hint1" ${mine.canBuyHint1 ? '' : 'disabled'}>
        <span class="shop-btn-left">${partyIconSvg('hintBulb', 'mp-ic')}<span>Hint 1 + 50/50</span></span>
        <span class="shop-cost">-${QUIZ_SHOP_COSTS.hint1}</span>
      </button>
      <button type="button" class="shop-btn" data-quiz="buy_hint2" ${mine.canBuyHint2 ? '' : 'disabled'}>
        <span class="shop-btn-left">${partyIconSvg('hintBulb', 'mp-ic')}<span>Hint 2</span></span>
        <span class="shop-cost">-${QUIZ_SHOP_COSTS.hint2}</span>
      </button>
      <button type="button" class="shop-btn" data-quiz="skip_shield" ${mine.canSkipShield ? '' : 'disabled'}>
        <span class="shop-btn-left">${partyIconSvg('skipShield', 'mp-ic')}<span>${escapeHtml(c.skipShield)}</span></span>
        <span class="shop-cost">-${QUIZ_SHOP_COSTS.skipShield}</span>
      </button>
      ${stealBlockHtml}
    </section>`
}

function renderManualApproveHtml(
  room: PublicRoomState,
  quiz: PublicQuizView,
): string {
  if (quiz.question.kind !== 'type') return ''
  const pending = quiz.answerRows.filter(
    (r) => !r.correct && !r.skipped && r.displayValue.trim() !== '',
  )
  if (pending.length === 0) return ''
  const copy = copyForLocale(room.locale)
  const c = GUEST_QUIZ_COPY[room.locale]
  const items = pending
    .map(
      (r) =>
        `<div class="approve-row"><span><strong>${escapeHtml(playerName(room, r.guestId))}:</strong> &ldquo;${escapeHtml(r.displayValue)}&rdquo;</span><button type="button" class="approve-btn" data-quiz-approve="${escapeHtml(r.guestId)}">${escapeHtml(copy.quiz.approveAnswer)}</button></div>`,
    )
    .join('')
  return `<div class="approve-box"><div class="kicker">${escapeHtml(c.manualApprove)}</div>${items}</div>`
}

function renderQuizHostControls(
  room: PublicRoomState,
  quiz: PublicQuizView,
  nowMs: number,
): string {
  const copy = copyForLocale(room.locale)
  let content = ''
  if (
    quiz.phase === 'topic_spin' ||
    quiz.phase === 'stake_select' ||
    quiz.phase === 'final_wager' ||
    quiz.phase === 'reading'
  ) {
    content = `<button type="button" class="primary" data-quiz="start_answering" data-quiz-phase="${escapeHtml(quiz.phase)}">${escapeHtml(quizAdvancePrimaryLabel(room, quiz))}</button>`
  } else if (quiz.phase === 'answering') {
    content = `<button type="button" class="secondary" data-quiz="close_question">${escapeHtml(copy.quiz.closeQuestion)} (${quiz.answeredCount}/${quiz.totalPlayersCount})</button>`
  } else {
    const more = quiz.questionIndex + 1 < quiz.totalQuestions
    const autoTimer = formatRemaining(quiz.phaseEndsAt, nowMs)
    const holdBtn =
      quiz.phaseEndsAt !== null
        ? `<button type="button" class="secondary" data-quiz="hold_reveal">${escapeHtml(copy.quiz.holdReveal)} (<span id="guest-timer">${escapeHtml(autoTimer)}</span>)</button>`
        : ''
    content = `
      ${renderManualApproveHtml(room, quiz)}
      <button type="button" class="primary" data-quiz="next_question">${escapeHtml(more ? copy.quiz.nextQuestion : copy.quiz.finishGame)}</button>
      ${holdBtn}
      ${more ? `<button type="button" class="secondary" data-quiz="finish_game">${escapeHtml(copy.quiz.finishGame)}</button>` : ''}`
  }

  return `
    <section class="card">
      <div class="phase-head">
        <span class="kicker">${escapeHtml(copy.hostBadge)}</span>
        <button type="button" class="mini-link-btn" data-act="toggle-scoreboard">${partyIconSvg('podium', 'mp-ic')}<span>${escapeHtml(copy.showScoreboard)}</span></button>
      </div>
      ${content}
    </section>`
}

function renderQuizRevealPhone(
  room: PublicRoomState,
  quiz: PublicQuizView,
  mine: PrivateQuizPlayerView | null,
): string {
  const copy = copyForLocale(room.locale)
  const c = GUEST_QUIZ_COPY[room.locale]
  const q = quiz.question
  const delta = mine?.myPointsDelta ?? 0
  const deltaStr = `${delta > 0 ? `+${delta}` : String(delta)} ${c.ptsUnit}`
  const skipped = mine?.skipped === true
  const right = mine?.myCorrect === true
  const resultCls = skipped ? 'is-skip' : right ? 'is-right' : 'is-wrong'
  const resultTitle = skipped
    ? copy.quiz.skippedTitle
    : right
      ? `${copy.quiz.correctBanner} (${deltaStr})`
      : `${copy.quiz.wrongBanner} (${deltaStr})`
  const stealNotes = quiz.stealOutcomes
    .map((s) => {
      const sn = playerName(room, s.stealerId)
      const tn = playerName(room, s.targetId)
      return s.succeeded
        ? `<div class="steal-armed-box">${escapeHtml(c.stealHit(copy.quiz.stealBanner, sn, s.amount, tn))}</div>`
        : `<div class="shop-muted">${escapeHtml(c.stealMiss(sn, tn))}</div>`
    })
    .join('')
  const exp = q.explanation?.trim() ?? ''
  return `
    <section class="card quiz-result-card ${resultCls}">
      <div class="kicker">${escapeHtml(copy.quiz.questionLabel(quiz.questionIndex + 1, quiz.totalQuestions))}</div>
      <h2 class="card-title">${escapeHtml(resultTitle)}</h2>
      ${mine !== null && mine.myStreak >= 2 ? `<div class="streak-pill">${escapeHtml(copy.quiz.streakBadge(mine.myStreak))}</div>` : ''}
      <div class="stance-line">
        <span class="kicker">${escapeHtml(copy.quiz.revealCorrectLabel)}</span>
        <strong>${escapeHtml(q.correctAnswerDisplay ?? '')}</strong>
      </div>
      ${exp !== '' ? `<p style="color:var(--ink-2);margin-top:0.65rem;font-size:0.92rem">${escapeHtml(exp)}</p>` : ''}
      ${stealNotes}
      ${renderTacticalRevealNotes(room, quiz)}
      ${renderReactionsBar(room.locale)}
    </section>`
}

function renderQuizAnsweringPhone(
  room: PublicRoomState,
  quiz: PublicQuizView,
  self: PublicPlayer | undefined,
  mine: PrivateQuizPlayerView,
  timer: string,
): string {
  const copy = copyForLocale(room.locale)
  const q = quiz.question
  const qLabel = copy.quiz.questionLabel(
    quiz.questionIndex + 1,
    quiz.totalQuestions,
  )
  const timerHtml =
    timer !== ''
      ? `<span id="guest-timer" class="timer-pill">${escapeHtml(timer)}</span>`
      : ''
  const stealBox =
    mine.stealTargetId !== null
      ? `<div class="steal-armed-box" style="margin:0.55rem 0">${escapeHtml(copy.quiz.stealArmed(playerName(room, mine.stealTargetId)))}</div>`
      : ''
  const bluffCard = renderBluffCallCard(room, mine)
  if (mine.isSleeping) {
    return `
      ${bluffCard}
      <section class="card qt-sleep-card">
        <div class="phase-head"><span class="kicker">${escapeHtml(qLabel)}</span>${timerHtml}</div>
        <h2 class="card-title">${escapeHtml(copy.quiz.sleepingTitle)}</h2>
        <p style="color:var(--ink-2)">${escapeHtml(copy.quiz.sleepingSub)}</p>
        <p class="qt-sleep-count">${escapeHtml(copy.quiz.answeringSub(quiz.answeredCount, quiz.totalPlayersCount))}</p>
      </section>`
  }
  if (mine.locked) {
    const lockedHeading = mine.skipped
      ? copy.quiz.skippedTitle
      : mine.copyTargetId !== null
        ? `${copy.quiz.copyLockedTitle}: ${playerName(room, mine.copyTargetId)}`
        : copy.quiz.lockedTitle
    return `
      ${bluffCard}
      <section class="card">
        <div class="phase-head"><span class="kicker">${escapeHtml(qLabel)}</span>${timerHtml}</div>
        <h2 class="card-title" style="color:var(--ok)">${escapeHtml(lockedHeading)}</h2>
        <p style="color:var(--ink-2)">${escapeHtml(copy.quiz.lockedSub)} (${quiz.answeredCount}/${quiz.totalPlayersCount})</p>
        ${stealBox}
        ${renderReactionsBar(room.locale)}
      </section>`
  }
  return `
    ${bluffCard}
    <section class="card">
      <div class="phase-head"><span class="kicker">${escapeHtml(qLabel)} · ${escapeHtml(quizKindLabel(q.kind, room.locale))}</span>${timerHtml}</div>
      ${renderActiveCommitStrip(room, self, mine)}
      <h2 class="card-title">${escapeHtml(q.prompt)}</h2>
      ${renderPhoneVisual(q)}
      ${stealBox}
      ${renderMuljatorCopyPicker(room, self, mine)}
      ${renderAnswerInputs(q, mine, room.locale)}
    </section>
    ${renderQuizShop(room, self, mine)}`
}

export function renderQuizPhone(
  room: PublicRoomState,
  self: PublicPlayer | undefined,
  isHost: boolean,
  nowMs: number,
): string {
  if (room.scoreboardOpen) return renderQuizScoreboardPhone(room, isHost, true)
  const quiz = room.quiz
  if (quiz === null) return ''
  const copy = copyForLocale(room.locale)
  const c = GUEST_QUIZ_COPY[room.locale]
  const q = quiz.question
  const mine = quiz.myQuiz
  const hostCard = isHost ? renderQuizHostControls(room, quiz, nowMs) : ''

  if (quiz.phase === 'topic_spin') {
    return `
      <section class="card">
        <div class="kicker">${escapeHtml(copy.quiz.questionLabel(quiz.questionIndex + 1, quiz.totalQuestions))} · ${escapeHtml(quizKindLabel(q.kind, room.locale))}</div>
        <h2 class="card-title">${escapeHtml(quiz.topicName)}</h2>
        <p style="color:var(--ink-2)">${escapeHtml(c.comingUp)}</p>
      </section>
      ${hostCard}`
  }

  if (
    (quiz.phase === 'stake_select' || quiz.phase === 'final_wager') &&
    mine !== null
  ) {
    const timer = formatRemaining(quiz.phaseEndsAt, nowMs)
    return `${renderStakePhone(room, quiz, self, mine, timer)}${hostCard}`
  }

  if (quiz.phase === 'reading') {
    const hasVoice =
      room.contentPack !== 'en' &&
      room.quizConfig.voiceHost &&
      hasQuizVoice(q.id)
    const kicker = hasVoice
      ? copy.quiz.voiceSpeakingBadge
      : copy.quiz.readingKicker
    const sub = hasVoice ? copy.quiz.voiceReadingSub : copy.quiz.readingSub
    return `
      <section class="card">
        <div class="kicker">${escapeHtml(kicker)} · ${escapeHtml(quiz.topicName)}</div>
        <h2 class="card-title">${escapeHtml(q.prompt)}</h2>
        ${renderPhoneVisual(q)}
        <p style="color:var(--accent);font-weight:650;margin-top:0.5rem">${escapeHtml(sub)}</p>
      </section>
      ${hostCard}`
  }

  if (quiz.phase === 'answering' && mine !== null) {
    const timer = formatRemaining(quiz.phaseEndsAt, nowMs)
    return `${renderQuizAnsweringPhone(room, quiz, self, mine, timer)}${hostCard}`
  }

  return `${renderQuizRevealPhone(room, quiz, mine)}${hostCard}`
}

export function renderQuizScoreboardPhone(
  room: PublicRoomState,
  isHost: boolean,
  isPeek = false,
): string {
  const copy = copyForLocale(room.locale)
  let teamsHtml = ''
  if (room.quizConfig.teamMode) {
    const totals = QUIZ_TEAMS.map((t) => {
      const members = room.players.filter((p) => p.teamId === t.id)
      return {
        team: t,
        count: members.length,
        points: members.reduce((sum, m) => sum + m.points, 0),
      }
    })
      .filter((x) => x.count > 0)
      .sort((a, b) => b.points - a.points)

    teamsHtml = `
      <section class="card">
        <div class="kicker">${escapeHtml(copy.quiz.teamStandingsTitle)}</div>
        ${totals
          .map(
            (x, i) => `
          <div class="player-row">
            <span class="player-row-left"><strong class="rank-num">#${i + 1}</strong> <strong style="color:${x.team.color}">${escapeHtml(localizedTeamName(x.team.id, room.locale))}</strong></span>
            <strong class="player-row-pts">${escapeHtml(copy.pointsShort(x.points))}</strong>
          </div>`,
          )
          .join('')}
      </section>`
  }

  const pre = room.quiz?.preFinalPoints ?? {}
  const ranked = [...room.players].sort(
    (a, b) =>
      b.points - a.points ||
      (pre[b.id] ?? 0) - (pre[a.id] ?? 0) ||
      b.roundsWon - a.roundsWon,
  )
  const rows = ranked
    .map((p, i) => {
      const flavor = FLAVOR_BY_ID[p.flavorId]
      return `
        <div class="player-row">
          <span class="phone-rank-left">
            <strong class="rank-num">#${i + 1}</strong>
            <img class="phone-mini-avatar" src="${escapeHtml(flavor.image)}" alt="" style="border-color:${flavor.accent}" />
            <span class="player-row-name">${escapeHtml(p.name)}</span>
          </span>
          <strong class="player-row-pts">${escapeHtml(copy.pointsShort(p.points))}</strong>
        </div>`
    })
    .join('')

  let actions = ''
  if (isHost) {
    if (isPeek) {
      actions = `<button type="button" class="primary" data-act="close-scoreboard">${escapeHtml(copy.resumeGame)}</button>`
    } else {
      actions = `
        <button type="button" class="primary" data-quiz="continue_quiz">${escapeHtml(copy.quiz.continueQuiz)}</button>
        <button type="button" class="secondary" data-act="play-again">${escapeHtml(copy.backToLobby)}</button>`
    }
  }

  return `
    ${teamsHtml}
    <section class="card">
      <div class="kicker">${escapeHtml(isPeek ? copy.debate.liveStandingsTitle : copy.quiz.scoreboardTitle)}</div>
      ${rows}
      ${actions}
    </section>`
}
