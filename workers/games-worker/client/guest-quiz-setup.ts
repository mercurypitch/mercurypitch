// ============================================================
// Phone host setup for Kviz na Eks — question count, clock, format and rules
// ============================================================

import { QUIZ_LIMITS } from '../games/quiz/quiz-custom'
import { copyForLocale, errorTextForLocale } from '../src/i18n'
import type { PublicRoomState } from '../src/protocol'
import { renderChoiceRow, renderStartBar, renderSwitchRow, } from './guest-setup-ui'
import type { LobbyContent } from './pack-selection'
import { countSelected } from './pack-selection'

const COUNT_STEPS = [6, 10, 15, 20, 30]

/** Question counts for a pool: round steps, the current choice and "all of them". */
export function questionCountChoices(
  total: number,
  current: number,
): { value: number; isAll: boolean }[] {
  const below = [...new Set([...COUNT_STEPS, current])]
    .filter((n) => n < total)
    .sort((a, b) => a - b)
    .map((value) => ({ value, isAll: false }))
  return total <= QUIZ_LIMITS.maxQuestionCount
    ? [...below, { value: total, isAll: true }]
    : below
}

export function renderQuizRules(
  room: PublicRoomState,
  content: LobbyContent,
): string {
  const { quiz } = copyForLocale(room.locale)
  const cfg = room.quizConfig
  const isPoolKnown = content.total > 0 && content.unseenPacks === 0
  const pool = isPoolKnown ? content.total : QUIZ_LIMITS.maxQuestionCount + 1
  const counts = questionCountChoices(pool, cfg.questionCount).map((c) => ({
    value: c.value,
    label: c.isAll
      ? `${room.locale === 'en' ? 'All' : 'Sva'} (${c.value})`
      : String(c.value),
  }))
  const voiceRow =
    room.contentPack === 'en'
      ? ''
      : renderSwitchRow(
          quiz.voiceHostToggle,
          'data-qtoggle',
          'voiceHost',
          cfg.voiceHost,
        )

  return `
    <section class="card">
      <h2 class="card-title">${quiz.setupTitle}</h2>
      ${renderChoiceRow(quiz.questionCountLabel, 'data-qcfg', 'questionCount', counts, Math.min(cfg.questionCount, pool))}
      ${renderChoiceRow(
        quiz.answerSecLabel,
        'data-qcfg',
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
      )}
      ${renderChoiceRow(
        quiz.autoAdvanceLabel,
        'data-qcfg',
        'autoAdvanceSec',
        [
          { value: 0, label: quiz.autoAdvanceManual },
          { value: 8, label: '8s' },
          { value: 12, label: '12s' },
          { value: 15, label: '15s' },
        ],
        cfg.autoAdvanceSec ?? 0,
      )}
      ${renderChoiceRow(
        room.locale === 'en' ? 'Game format' : 'Format igre',
        'data-qcfg',
        'teamMode',
        [
          { value: false, label: quiz.soloMode },
          { value: true, label: quiz.teamMode },
        ],
        cfg.teamMode,
      )}
      <div class="switch-list">
        ${voiceRow}
        ${renderSwitchRow(quiz.waitForReadToggle, 'data-qtoggle', 'waitForRead', cfg.waitForRead)}
        ${renderSwitchRow(quiz.tacticalToggle, 'data-qtoggle', 'tacticalMode', cfg.tacticalMode === true)}
        ${renderSwitchRow(quiz.stealToggle, 'data-qtoggle', 'stealEnabled', cfg.stealEnabled)}
      </div>
    </section>`
}

export function renderQuizStartBar(
  room: PublicRoomState,
  content: LobbyContent,
): string {
  return renderStartBar(
    copyForLocale(room.locale).quiz.startGame,
    countSelected(content) === 0
      ? errorTextForLocale(room.locale, 'no_content')
      : '',
  )
}
