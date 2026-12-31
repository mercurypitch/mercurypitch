// ============================================================
// Phone host freshness — what is left to play here, and the skip buttons
// ============================================================
//
// Right after a deploy a phone can run this code while its room still runs the
// previous version, which sends neither the count nor the keys used here.

import { escapeHtml } from '../../party-shared/client/dom'
import type { PublicDebateView } from '../games/debate/types'
import type { PublicQuizView } from '../games/quiz/types'
import type { PublicRoomState } from '../src/protocol'
import type { LobbyContent } from './pack-selection'
import { countPlayed } from './pack-selection'

const FRESHNESS_COPY = {
  hr: {
    newHere: 'Novo u sobi',
    reset: 'Resetiraj',
    resetLabel: 'Resetiraj što je soba odigrala',
    skipQuestion: 'Preskoči pitanje',
    newTopic: 'Nova tema',
  },
  en: {
    newHere: 'Fresh in room',
    reset: 'Reset',
    resetLabel: 'Reset what this room has played',
    skipQuestion: 'Skip question',
    newTopic: 'New topic',
  },
} as const

/** Line under the picker's sum; empty until the room has played some of it. */
export function renderFreshnessRow(
  room: PublicRoomState,
  content: LobbyContent,
): string {
  const seen = room.seenBySource ?? null
  if (seen === null || content.unseenPacks > 0) return ''
  const played = countPlayed(content, seen)
  if (played === 0) return ''
  const c = FRESHNESS_COPY[room.locale]
  return `
      <div class="fresh-row">
        <span>${c.newHere}: <strong>${content.total - played} / ${content.total}</strong></span>
        <button type="button" class="pick-retry" data-act="reset-seen" aria-label="${c.resetLabel}">${c.reset}</button>
      </div>`
}

/** Offered until the answers are in, but not while stakes are being placed. */
export function renderSkipQuestionBtn(
  room: PublicRoomState,
  quiz: PublicQuizView,
): string {
  const isOpen =
    quiz.phase === 'topic_spin' ||
    quiz.phase === 'reading' ||
    quiz.phase === 'answering'
  if (!isOpen || quiz.roundKey === undefined) return ''
  return `<div class="skip-row"><button type="button" class="compact-btn" data-quiz="skip_question" data-round-key="${escapeHtml(quiz.roundKey)}">${FRESHNESS_COPY[room.locale].skipQuestion}</button></div>`
}

/** Offered until the first speech starts. */
export function renderNewTopicBtn(
  room: PublicRoomState,
  debate: PublicDebateView,
): string {
  const isOpen =
    debate.phase === 'match_intro' ||
    debate.phase === 'prep' ||
    debate.phase === 'twist_reveal'
  if (!isOpen || debate.promptId === undefined) return ''
  return `<div class="skip-row"><button type="button" class="compact-btn" data-debate="skip_prompt" data-prompt-id="${escapeHtml(debate.promptId)}">${FRESHNESS_COPY[room.locale].newTopic}</button></div>`
}
