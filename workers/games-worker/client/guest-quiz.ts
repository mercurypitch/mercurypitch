// ============================================================
// Phone Quiz controller — Flavor picker, Host setup, 5 formats, Shop & Krađa
// ============================================================

import { escapeHtml } from '../../party-shared/client/dom'
import { partyIconSvg } from '../../party-shared/client/icons'
import { FLAVOR_BY_ID, QUIZ_FLAVORS } from '../games/quiz/flavors'
import { QUIZ_PRESETS, QUIZ_TOPICS_HR } from '../games/quiz/topics'
import type { PrivateQuizPlayerView, PublicQuizQuestion, PublicQuizView, QuizConfig, } from '../games/quiz/types'
import { QUIZ_SHOP_COSTS, QUIZ_TEAMS } from '../games/quiz/types'
import { QUIZ_VISUALS } from '../games/quiz/visuals'
import { hasQuizVoice } from '../games/quiz/voice-demo'
import { COPY_HR } from '../src/i18n-hr'
import type { PublicPlayer, PublicRoomState } from '../src/protocol'
import { formatRemaining } from './tv-debate'
import { quizKindLabel } from './tv-quiz'

const LETTERS = ['A', 'B', 'C', 'D']

function playerName(room: PublicRoomState, guestId: string): string {
  return room.players.find((p) => p.id === guestId)?.name ?? 'Igrač'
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

function renderFlavorPicker(self: PublicPlayer | undefined): string {
  const activeId = self?.flavorId ?? 'ljuti-feferon'
  const active = FLAVOR_BY_ID[activeId]
  const cards = QUIZ_FLAVORS.map((f) => {
    const picked = f.id === activeId
    return `
      <button type="button"
              class="flavor-pick-card ${picked ? 'is-picked' : ''}"
              style="${picked ? `border-color:${f.accent}` : ''}"
              data-pick-flavor="${escapeHtml(f.id)}">
        <img src="${escapeHtml(f.image)}" alt="${escapeHtml(f.name)}" />
        <span class="flavor-pick-name" style="color:${f.accent}">${escapeHtml(f.name)}</span>
      </button>`
  }).join('')

  return `
    <section class="card">
      <h2 class="card-title">${escapeHtml(COPY_HR.quiz.chooseFlavor)}</h2>
      <div class="flavor-selected-bar" style="border-color:${active.accent}">
        <img src="${escapeHtml(active.image)}" alt="${escapeHtml(active.name)}" />
        <div class="flavor-selected-meta">
          <strong style="color:${active.accent}">${escapeHtml(active.name)}</strong>
          <span>${escapeHtml(active.tagline)}</span>
        </div>
      </div>
      <div class="flavor-picker-grid">${cards}</div>
    </section>`
}

function renderTeamPicker(
  room: PublicRoomState,
  self: PublicPlayer | undefined,
): string {
  if (!room.quizConfig.teamMode) return ''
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
        <strong style="color:${team.color}">${escapeHtml(team.name)}</strong>
        <span class="team-pick-members">${escapeHtml(members.length > 0 ? members.join(', ') : 'Slobodan tim')}</span>
      </button>`
  }).join('')

  return `
    <section class="card">
      <div class="kicker">${escapeHtml(COPY_HR.quiz.teamMode)}</div>
      <h2 class="card-title">${escapeHtml(COPY_HR.quiz.chooseTeam)}</h2>
      <div class="team-picker-grid">${buttons}</div>
    </section>`
}

function renderQuizHostSetup(room: PublicRoomState): string {
  const cfg: QuizConfig = room.quizConfig
  const canStart = room.players.length >= 1
  const allSelected = cfg.selectedTopicIds.length === 0

  const topicsHtml = QUIZ_TOPICS_HR.map((t) => {
    const on = allSelected || cfg.selectedTopicIds.indexOf(t.id) !== -1
    return `<button type="button" class="topic-chip ${on ? 'is-on' : ''}" data-qtopic="${escapeHtml(t.id)}">${escapeHtml(t.name)}</button>`
  }).join('')

  const customItems = cfg.customQuestions
    .map(
      (q) => `
      <li class="custom-item">
        <span>${escapeHtml(q.prompt)}</span>
        <button type="button" class="custom-del" data-del-qcustom="${escapeHtml(q.id)}">Ukloni</button>
      </li>`,
    )
    .join('')

  const activePreset =
    QUIZ_PRESETS.find((p) => p.id === cfg.preset) ?? QUIZ_PRESETS[0]
  const presetOptions = QUIZ_PRESETS.map((p) => ({
    value: p.id,
    label: p.name,
  }))

  return `
    <section class="card">
      <h2 class="card-title">${escapeHtml(COPY_HR.quiz.setupTitle)}</h2>

      <div class="cfg-row">
        <div class="cfg-label"><span>${escapeHtml(COPY_HR.quiz.presetLabel)}</span></div>
        <div class="preset-row">${presetOptions
          .map(
            (opt) => `
          <button type="button"
                  class="preset-btn ${String(opt.value) === String(cfg.preset) ? 'is-active' : ''}"
                  data-qcfg="preset"
                  data-val="${escapeHtml(String(opt.value))}">
            ${escapeHtml(opt.label)}
          </button>`,
          )
          .join('')}</div>
        <div class="preset-desc">${escapeHtml(activePreset?.description ?? '')}</div>
      </div>

      <div class="cfg-row">
        <div class="cfg-label">
          <span>${escapeHtml(COPY_HR.quiz.answerSecLabel)}</span>
        </div>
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
        <div class="cfg-label"><span>${escapeHtml(COPY_HR.quiz.questionCountLabel)}</span></div>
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
        <div class="cfg-label"><span>Format igre</span></div>
        ${quizSegButtons(
          'teamMode',
          [
            { value: false, label: COPY_HR.quiz.soloMode },
            { value: true, label: COPY_HR.quiz.teamMode },
          ],
          cfg.teamMode,
        )}
      </div>

      <button type="button" class="primary" data-act="start-game" ${canStart ? '' : 'disabled'}>
        ${escapeHtml(COPY_HR.quiz.startGame)}
      </button>

      <details class="fold" data-fold="quiz-more" style="margin-top:0.9rem">
        <summary>${escapeHtml(COPY_HR.quiz.moreSettings)}</summary>
        <div style="margin-top:0.75rem">
          <div class="cfg-row">
            <div class="cfg-label"><span>${escapeHtml(COPY_HR.quiz.autoAdvanceLabel)}</span></div>
            ${quizSegButtons(
              'autoAdvanceSec',
              [
                { value: 0, label: COPY_HR.quiz.autoAdvanceManual },
                { value: 8, label: '8s' },
                { value: 12, label: '12s' },
                { value: 15, label: '15s' },
              ],
              cfg.autoAdvanceSec ?? 0,
            )}
          </div>

          <div class="toggle-row">
            <span>${escapeHtml(COPY_HR.quiz.voiceHostToggle)}</span>
            <button type="button" class="toggle-pill ${cfg.voiceHost ? 'is-on' : ''}" data-qtoggle="voiceHost">
              ${cfg.voiceHost ? 'Uklj.' : 'Isklj.'}
            </button>
          </div>

          <div class="toggle-row">
            <span>${escapeHtml(COPY_HR.quiz.waitForReadToggle)}</span>
            <button type="button" class="toggle-pill ${cfg.waitForRead ? 'is-on' : ''}" data-qtoggle="waitForRead">
              ${cfg.waitForRead ? 'Uklj.' : 'Isklj.'}
            </button>
          </div>

          <div class="toggle-row">
            <span>${escapeHtml(COPY_HR.quiz.stealToggle)}</span>
            <button type="button" class="toggle-pill ${cfg.stealEnabled ? 'is-on' : ''}" data-qtoggle="stealEnabled">
              ${cfg.stealEnabled ? 'Uklj.' : 'Isklj.'}
            </button>
          </div>
        </div>
      </details>

      <details class="fold" data-fold="quiz-topics" style="margin-top:0.75rem">
        <summary>${escapeHtml(COPY_HR.quiz.topicsLabel)}: ${allSelected ? COPY_HR.quiz.allTopics : `${cfg.selectedTopicIds.length} odabrano`}</summary>
        <div style="margin-top:0.6rem">
          <button type="button" class="topic-chip ${allSelected ? 'is-on' : ''}" data-qtopic="ALL">${escapeHtml(COPY_HR.quiz.allTopics)}</button>
          <div class="topic-chips">${topicsHtml}</div>
        </div>
      </details>

      <details class="fold" data-fold="quiz-custom" style="margin-top:0.75rem">
        <summary>${escapeHtml(COPY_HR.quiz.customQuestionTitle)} (${cfg.customQuestions.length})</summary>
        <div style="margin-top:0.6rem">
          <input id="quiz-custom-prompt" type="text" maxlength="200" placeholder="${escapeHtml(COPY_HR.quiz.customPromptPlaceholder)}" />
          <input id="quiz-custom-answer" type="text" maxlength="80" style="margin-top:0.45rem" placeholder="${escapeHtml(COPY_HR.quiz.customAnswerPlaceholder)}" />
          <input id="quiz-custom-wrong" type="text" maxlength="200" style="margin-top:0.45rem" placeholder="Krivi odgovori odvojeni ; (prazno = upiši odgovor)" />
          <input id="quiz-custom-hint" type="text" maxlength="140" style="margin-top:0.45rem" placeholder="${escapeHtml(COPY_HR.quiz.customHintPlaceholder)}" />
          <button type="button" class="secondary" data-act="add-quiz-custom">${escapeHtml(COPY_HR.quiz.addCustomQuestion)}</button>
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
  const picker = renderFlavorPicker(self)
  const teams = renderTeamPicker(room, self)
  const lower = isHost
    ? renderQuizHostSetup(room)
    : `
      <section class="card">
        <h2 class="card-title">${escapeHtml(COPY_HR.waitingForHost)}</h2>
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

function renderReactionsBar(): string {
  return `
    <div style="margin-top:0.9rem">
      <div class="kicker">${escapeHtml(COPY_HR.debate.reactTitle)}</div>
      <div class="react-row">
        <button type="button" class="react-btn" data-react="applause">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l2.4 7.2H22l-6.2 4.5 2.4 7.3L12 16.5 5.8 21l2.4-7.3L2 9.2h7.6z"/></svg>
          ${escapeHtml(COPY_HR.debate.reactApplause)}
        </button>
        <button type="button" class="react-btn" data-react="fire">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2c2 3.5 5 6 5 10.5a5 5 0 0 1-10 0c0-2 .9-3.9 2.2-5.4.2 1.6 1 2.4 2.1 2.4C10.5 7.2 11 4.4 12 2z"/></svg>
          ${escapeHtml(COPY_HR.debate.reactFire)}
        </button>
        <button type="button" class="react-btn" data-react="nonsense">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg>
          ${escapeHtml(COPY_HR.debate.reactNonsense)}
        </button>
      </div>
    </div>`
}

function renderAnswerInputs(
  q: PublicQuizQuestion,
  mine: PrivateQuizPlayerView,
): string {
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
        <p style="font-size:0.88rem;color:var(--ink-2);margin-bottom:0.55rem">${escapeHtml(COPY_HR.quiz.estimatePrompt)} (${min} - ${max} ${escapeHtml(q.unit ?? '')})</p>
        <div class="quiz-est-input-row">
          <input id="quiz-estimate-input" type="number" inputmode="numeric" min="${min}" max="${max}" value="${mid}" />
          ${q.unit !== undefined && q.unit !== '' ? `<span class="quiz-est-unit">${escapeHtml(q.unit)}</span>` : ''}
        </div>
        <input id="quiz-estimate-range" class="quiz-range-slider" type="range" min="${min}" max="${max}" value="${mid}" />
        <button type="button" class="primary" data-quiz-submit="estimate">${escapeHtml(COPY_HR.quiz.submitAnswer)}</button>
      </div>`
  }

  return `
    <div class="quiz-type-wrap">
      ${mine.letterMask !== null ? `<div class="letter-mask-box">${escapeHtml(mine.letterMask)}</div>` : ''}
      <input id="quiz-type-input" type="text" maxlength="80" autocomplete="off" placeholder="${escapeHtml(COPY_HR.quiz.typePlaceholder)}" />
      <button type="button" class="primary" data-quiz-submit="type">${escapeHtml(COPY_HR.quiz.submitAnswer)}</button>
    </div>`
}

function renderQuizShop(
  room: PublicRoomState,
  self: PublicPlayer | undefined,
  mine: PrivateQuizPlayerView,
): string {
  const hintsHtml =
    mine.hintsUnlocked.length > 0
      ? `<ul class="hint-list">${mine.hintsUnlocked
          .map((h) => `<li class="hint-item">${escapeHtml(h)}</li>`)
          .join('')}</ul>`
      : ''

  let stealHtml = ''
  if (room.quizConfig.stealEnabled && self !== undefined) {
    if (mine.stealTargetId !== null) {
      stealHtml = `<div class="steal-armed-box">${escapeHtml(COPY_HR.quiz.stealArmed(playerName(room, mine.stealTargetId)))}</div>`
    } else if (mine.stealCooldownLeft > 0) {
      stealHtml = `<div class="shop-muted">${escapeHtml(COPY_HR.quiz.stealCooldown(mine.stealCooldownLeft))}</div>`
    } else if (!mine.canSteal) {
      stealHtml = `<div class="shop-muted">Za Krađu treba barem ${QUIZ_SHOP_COSTS.stealFee} bod.</div>`
    } else {
      const targets = room.players.filter(
        (p) =>
          p.id !== self.id &&
          (!room.quizConfig.teamMode || p.teamId !== self.teamId),
      )
      if (targets.length > 0) {
        const targetButtons = targets
          .sort((a, b) => b.points - a.points)
          .map(
            (t) => `
            <button type="button" class="steal-target-btn" data-quiz-steal="${escapeHtml(t.id)}" ${mine.canSteal ? '' : 'disabled'}>
              <span class="player-row-name">${escapeHtml(t.name)}</span>
              <strong class="player-row-pts">${escapeHtml(COPY_HR.pointsShort(t.points))}</strong>
            </button>`,
          )
          .join('')
        stealHtml = `
          <details class="fold steal-fold" data-fold="quiz-steal">
            <summary><span class="steal-sum-label">${partyIconSvg('stealHeist', 'mp-ic')}<span>Krađa bodova</span></span><span class="shop-cost">-${QUIZ_SHOP_COSTS.stealFee}</span></summary>
            <p style="font-size:0.84rem;color:var(--ink-2);margin:0.45rem 0">${escapeHtml(COPY_HR.quiz.stealPickTarget)}</p>
            <div class="steal-targets">${targetButtons}</div>
          </details>`
      }
    }
  }

  return `
    <section class="card">
      <div class="kicker">${escapeHtml(COPY_HR.quiz.shopTitle)}</div>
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
        <span class="shop-btn-left">${partyIconSvg('skipShield', 'mp-ic')}<span>Štit preskoka</span></span>
        <span class="shop-cost">-${QUIZ_SHOP_COSTS.skipShield}</span>
      </button>
      ${stealHtml}
    </section>`
}

function renderQuizHostControls(
  room: PublicRoomState,
  quiz: PublicQuizView,
  nowMs: number,
): string {
  let content = ''
  const autoTimer =
    quiz.phase === 'reveal' ? formatRemaining(quiz.phaseEndsAt, nowMs) : ''
  if (quiz.phase === 'topic_spin' || quiz.phase === 'reading') {
    content = `<button type="button" class="primary" data-quiz="start_answering">${escapeHtml(COPY_HR.quiz.startTimer)}</button>`
  } else if (quiz.phase === 'answering') {
    content = `<button type="button" class="secondary" data-quiz="close_question">${escapeHtml(COPY_HR.quiz.closeQuestion)} (${quiz.answeredCount}/${quiz.totalPlayersCount})</button>`
  } else {
    const more = quiz.questionIndex + 1 < quiz.totalQuestions
    let approveHtml = ''
    if (quiz.question.kind === 'type') {
      const pending = quiz.answerRows.filter(
        (r) => !r.correct && !r.skipped && r.displayValue.trim() !== '',
      )
      if (pending.length > 0) {
        const items = pending
          .map(
            (r) => `
            <div class="approve-row">
              <span><strong>${escapeHtml(playerName(room, r.guestId))}:</strong> &ldquo;${escapeHtml(r.displayValue)}&rdquo;</span>
              <button type="button" class="approve-btn" data-quiz-approve="${escapeHtml(r.guestId)}">${escapeHtml(COPY_HR.quiz.approveAnswer)}</button>
            </div>`,
          )
          .join('')
        approveHtml = `<div class="approve-box"><div class="kicker">Ručno priznaj upisani odgovor</div>${items}</div>`
      }
    }
    const holdBtn =
      quiz.phaseEndsAt !== null
        ? `<button type="button" class="secondary" data-quiz="hold_reveal">${escapeHtml(COPY_HR.quiz.holdReveal)} (<span id="guest-timer">${escapeHtml(autoTimer)}</span>)</button>`
        : ''
    content = `
      ${approveHtml}
      <button type="button" class="primary" data-quiz="next_question">${escapeHtml(more ? COPY_HR.quiz.nextQuestion : COPY_HR.quiz.finishGame)}</button>
      ${holdBtn}
      ${more ? `<button type="button" class="secondary" data-quiz="finish_game">${escapeHtml(COPY_HR.quiz.finishGame)}</button>` : ''}`
  }

  return `
    <section class="card">
      <div class="phase-head">
        <span class="kicker">${escapeHtml(COPY_HR.hostBadge)}</span>
        <button type="button" class="mini-link-btn" data-act="toggle-scoreboard">${partyIconSvg('podium', 'mp-ic')}<span>${escapeHtml(COPY_HR.showScoreboard)}</span></button>
      </div>
      ${content}
    </section>`
}

export function renderQuizPhone(
  room: PublicRoomState,
  self: PublicPlayer | undefined,
  isHost: boolean,
  nowMs: number,
): string {
  if (room.scoreboardOpen) {
    return renderQuizScoreboardPhone(room, isHost, true)
  }
  const quiz = room.quiz
  if (quiz === null) return ''
  const q = quiz.question
  const mine = quiz.myQuiz
  const timer = formatRemaining(quiz.phaseEndsAt, nowMs)
  const hostCard = isHost ? renderQuizHostControls(room, quiz, nowMs) : ''

  if (quiz.phase === 'topic_spin') {
    return `
      <section class="card">
        <div class="kicker">${escapeHtml(COPY_HR.quiz.questionLabel(quiz.questionIndex + 1, quiz.totalQuestions))} · ${escapeHtml(quizKindLabel(q.kind))}</div>
        <h2 class="card-title">${escapeHtml(quiz.topicName)}</h2>
        <p style="color:var(--ink-2)">Pitanje kreće za trenutak</p>
      </section>
      ${hostCard}`
  }

  if (quiz.phase === 'reading') {
    const hasVoice = room.quizConfig.voiceHost && hasQuizVoice(q.id)
    return `
      <section class="card">
        <div class="kicker">${escapeHtml(hasVoice ? COPY_HR.quiz.voiceSpeakingBadge : COPY_HR.quiz.readingKicker)} · ${escapeHtml(quiz.topicName)}</div>
        <h2 class="card-title">${escapeHtml(q.prompt)}</h2>
        ${renderPhoneVisual(q)}
        <p style="color:var(--accent);font-weight:650;margin-top:0.5rem">${escapeHtml(hasVoice ? COPY_HR.quiz.voiceReadingSub : COPY_HR.quiz.readingSub)}</p>
      </section>
      ${hostCard}`
  }

  if (quiz.phase === 'answering' && mine !== null) {
    if (mine.locked) {
      return `
        <section class="card">
          <div class="phase-head">
            <span class="kicker">${escapeHtml(COPY_HR.quiz.questionLabel(quiz.questionIndex + 1, quiz.totalQuestions))}</span>
            ${timer !== '' ? `<span id="guest-timer" class="timer-pill">${escapeHtml(timer)}</span>` : ''}
          </div>
          <h2 class="card-title" style="color:var(--ok)">${escapeHtml(mine.skipped ? COPY_HR.quiz.skippedTitle : COPY_HR.quiz.lockedTitle)}</h2>
          <p style="color:var(--ink-2)">${escapeHtml(COPY_HR.quiz.lockedSub)} (${quiz.answeredCount}/${quiz.totalPlayersCount})</p>
          ${mine.stealTargetId !== null ? `<div class="steal-armed-box" style="margin-top:0.7rem">${escapeHtml(COPY_HR.quiz.stealArmed(playerName(room, mine.stealTargetId)))}</div>` : ''}
          ${renderReactionsBar()}
        </section>
        ${hostCard}`
    }

    return `
      <section class="card">
        <div class="phase-head">
          <span class="kicker">${escapeHtml(COPY_HR.quiz.questionLabel(quiz.questionIndex + 1, quiz.totalQuestions))} · ${escapeHtml(quizKindLabel(q.kind))}</span>
          ${timer !== '' ? `<span id="guest-timer" class="timer-pill">${escapeHtml(timer)}</span>` : ''}
        </div>
        <h2 class="card-title">${escapeHtml(q.prompt)}</h2>
        ${renderPhoneVisual(q)}
        ${mine.stealTargetId !== null ? `<div class="steal-armed-box" style="margin-bottom:0.65rem">${escapeHtml(COPY_HR.quiz.stealArmed(playerName(room, mine.stealTargetId)))}</div>` : ''}
        ${renderAnswerInputs(q, mine)}
      </section>
      ${renderQuizShop(room, self, mine)}
      ${hostCard}`
  }

  // Reveal phase
  const delta = mine?.myPointsDelta ?? 0
  const deltaStr = delta > 0 ? `+${delta} bod.` : `${delta} bod.`
  const resultCls =
    mine?.skipped === true
      ? 'is-skip'
      : mine?.myCorrect === true
        ? 'is-right'
        : 'is-wrong'
  const resultTitle =
    mine?.skipped === true
      ? COPY_HR.quiz.skippedTitle
      : mine?.myCorrect === true
        ? `${COPY_HR.quiz.correctBanner} (${deltaStr})`
        : `${COPY_HR.quiz.wrongBanner} (${deltaStr})`

  const stealNotes = quiz.stealOutcomes
    .map((s) => {
      const sn = playerName(room, s.stealerId)
      const tn = playerName(room, s.targetId)
      return s.succeeded
        ? `<div class="steal-armed-box">${escapeHtml(COPY_HR.quiz.stealBanner)}: ${escapeHtml(sn)} uzima ${s.amount} bod. od ${escapeHtml(tn)}</div>`
        : `<div class="shop-muted">Krađa propala: ${escapeHtml(sn)} na ${escapeHtml(tn)}</div>`
    })
    .join('')

  const hasExp = q.explanation !== undefined && q.explanation.trim() !== ''
  return `
    <section class="card quiz-result-card ${resultCls}">
      <div class="kicker">${escapeHtml(COPY_HR.quiz.questionLabel(quiz.questionIndex + 1, quiz.totalQuestions))}</div>
      <h2 class="card-title">${escapeHtml(resultTitle)}</h2>
      ${mine !== null && mine.myStreak >= 2 ? `<div class="streak-pill">${escapeHtml(COPY_HR.quiz.streakBadge(mine.myStreak))}</div>` : ''}
      <div class="stance-line">
        <span class="kicker">${escapeHtml(COPY_HR.quiz.revealCorrectLabel)}</span>
        <strong>${escapeHtml(q.correctAnswerDisplay ?? '')}</strong>
      </div>
      ${hasExp ? `<p style="color:var(--ink-2);margin-top:0.65rem;font-size:0.92rem">${escapeHtml(q.explanation ?? '')}</p>` : ''}
      ${stealNotes}
      ${renderReactionsBar()}
    </section>
    ${hostCard}`
}

export function renderQuizScoreboardPhone(
  room: PublicRoomState,
  isHost: boolean,
  isPeek = false,
): string {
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
        <div class="kicker">${escapeHtml(COPY_HR.quiz.teamStandingsTitle)}</div>
        ${totals
          .map(
            (x, i) => `
          <div class="player-row">
            <span class="player-row-left"><strong class="rank-num">#${i + 1}</strong> <strong style="color:${x.team.color}">${escapeHtml(x.team.name)}</strong></span>
            <strong class="player-row-pts">${escapeHtml(COPY_HR.pointsShort(x.points))}</strong>
          </div>`,
          )
          .join('')}
      </section>`
  }

  const ranked = [...room.players].sort(
    (a, b) => b.points - a.points || b.roundsWon - a.roundsWon,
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
          <strong class="player-row-pts">${escapeHtml(COPY_HR.pointsShort(p.points))}</strong>
        </div>`
    })
    .join('')

  let actions = ''
  if (isHost) {
    if (isPeek) {
      actions = `<button type="button" class="primary" data-act="close-scoreboard">${escapeHtml(COPY_HR.resumeGame)}</button>`
    } else {
      actions = `
        <button type="button" class="primary" data-quiz="continue_quiz">${escapeHtml(COPY_HR.quiz.continueQuiz)}</button>
        <button type="button" class="secondary" data-act="play-again">${escapeHtml(COPY_HR.backToLobby)}</button>`
    }
  }

  return `
    ${teamsHtml}
    <section class="card">
      <div class="kicker">${escapeHtml(isPeek ? COPY_HR.debate.liveStandingsTitle : COPY_HR.quiz.scoreboardTitle)}</div>
      ${rows}
      ${actions}
    </section>`
}
