// ============================================================
// Phone room-body click handlers — Debate & Quiz config/play dispatchers
// ============================================================

import type { DebatePersonaId, ReactionKind } from '../games/debate/types'
import type { QuizAutoAdvanceSec, QuizFlavorId, QuizPhase, QuizPresetId, QuizTeamId, QuizWagerTier, } from '../games/quiz/types'
import type { GamesLocale } from '../src/i18n'
import type { GamesClientMessage, PublicRoomState } from '../src/protocol'

export interface GuestClickCtx {
  room: PublicRoomState | null
  locale: GamesLocale
  send: (msg: GamesClientMessage) => void
  showToast: (text: string) => void
}

function toggleTopicSelection(
  current: readonly string[],
  id: string,
): string[] {
  if (id === 'ALL') return []
  if (current.length === 0) return [id]
  return current.indexOf(id) !== -1
    ? current.filter((x) => x !== id)
    : [...current, id]
}

export function handleDebateConfigClick(
  target: Element,
  ctx: GuestClickCtx,
): boolean {
  const { room, send } = ctx
  const cfgBtn = target.closest('[data-cfg]')
  if (cfgBtn !== null && room !== null) {
    const field = cfgBtn.getAttribute('data-cfg')
    const raw = cfgBtn.getAttribute('data-val') ?? ''
    if (
      field === 'speechSec' ||
      field === 'rebuttalSec' ||
      field === 'roundsPerMatch' ||
      field === 'matchesCount'
    ) {
      send({ t: 'configDebate', patch: { [field]: Number(raw) } })
    } else if (field === 'personaMode' || field === 'rotationMode') {
      send({ t: 'configDebate', patch: { [field]: raw } })
    }
    return true
  }
  const toggleBtn = target.closest('[data-toggle]')
  if (toggleBtn !== null && room !== null) {
    const field = toggleBtn.getAttribute('data-toggle') as
      | 'twistRound'
      | 'guessBonus'
    send({ t: 'configDebate', patch: { [field]: !room.debateConfig[field] } })
    return true
  }
  const topicBtn = target.closest('[data-topic]')
  if (topicBtn !== null && room !== null) {
    const id = topicBtn.getAttribute('data-topic') ?? ''
    send({
      t: 'configDebate',
      patch: {
        selectedTopicIds: toggleTopicSelection(
          room.debateConfig.selectedTopicIds,
          id,
        ),
      },
    })
    return true
  }
  const delBtn = target.closest('[data-del-prompt]')
  if (delBtn !== null) {
    send({
      t: 'removeCustomPrompt',
      promptId: delBtn.getAttribute('data-del-prompt') ?? '',
    })
    return true
  }
  return false
}

function applyQuizConfigField(
  field: string | null,
  raw: string,
  send: (msg: GamesClientMessage) => void,
): void {
  if (field === 'answerSec' || field === 'questionCount') {
    send({ t: 'configQuiz', patch: { [field]: Number(raw) } })
  } else if (field === 'autoAdvanceSec') {
    send({
      t: 'configQuiz',
      patch: { autoAdvanceSec: Number(raw) as QuizAutoAdvanceSec },
    })
  } else if (field === 'teamMode') {
    send({ t: 'configQuiz', patch: { teamMode: raw === 'true' } })
  } else if (field === 'preset') {
    const preset = raw as QuizPresetId
    const patch =
      preset === 'voice_demo'
        ? {
            preset,
            selectedTopicIds: [] as string[],
            voiceHost: true,
            waitForRead: true,
            questionCount: 12,
          }
        : { preset, selectedTopicIds: [] as string[] }
    send({ t: 'configQuiz', patch })
  }
}

export function handleQuizConfigClick(
  target: Element,
  ctx: GuestClickCtx,
): boolean {
  const { room, send } = ctx
  const flavorBtn = target.closest('[data-pick-flavor]')
  if (flavorBtn !== null) {
    send({
      t: 'setFlavor',
      flavorId: flavorBtn.getAttribute('data-pick-flavor') as QuizFlavorId,
    })
    return true
  }
  const teamBtn = target.closest('[data-pick-team]')
  if (teamBtn !== null) {
    send({
      t: 'setTeam',
      teamId: teamBtn.getAttribute('data-pick-team') as QuizTeamId,
    })
    return true
  }
  const qcfgBtn = target.closest('[data-qcfg]')
  if (qcfgBtn !== null && room !== null) {
    applyQuizConfigField(
      qcfgBtn.getAttribute('data-qcfg'),
      qcfgBtn.getAttribute('data-val') ?? '',
      send,
    )
    return true
  }
  const qtoggleBtn = target.closest('[data-qtoggle]')
  if (qtoggleBtn !== null && room !== null) {
    const field = qtoggleBtn.getAttribute('data-qtoggle') as
      | 'waitForRead'
      | 'voiceHost'
      | 'stealEnabled'
      | 'tacticalMode'
    const currentVal =
      field === 'tacticalMode'
        ? room.quizConfig.tacticalMode === true
        : room.quizConfig[field]
    send({ t: 'configQuiz', patch: { [field]: !currentVal } })
    return true
  }
  const qtopicBtn = target.closest('[data-qtopic]')
  if (qtopicBtn !== null && room !== null) {
    send({
      t: 'configQuiz',
      patch: {
        selectedTopicIds: toggleTopicSelection(
          room.quizConfig.selectedTopicIds,
          qtopicBtn.getAttribute('data-qtopic') ?? '',
        ),
      },
    })
    return true
  }
  const delQBtn = target.closest('[data-del-qcustom]')
  if (delQBtn !== null) {
    send({
      t: 'removeCustomQuizQuestion',
      questionId: delQBtn.getAttribute('data-del-qcustom') ?? '',
    })
    return true
  }
  return false
}

function submitQuizOpenAnswer(mode: string | null, ctx: GuestClickCtx): void {
  const { send, showToast, locale } = ctx
  if (mode === 'estimate') {
    const input = document.getElementById(
      'quiz-estimate-input',
    ) as HTMLInputElement | null
    const val = Number(input?.value ?? '')
    if (Number.isNaN(val)) {
      showToast(
        locale === 'en'
          ? 'Enter a numeric estimate.'
          : 'Upiši brojčanu procjenu.',
      )
      return
    }
    send({ t: 'quiz', action: { kind: 'submit_answer', estimateValue: val } })
    return
  }
  if (mode !== 'type') return
  const input = document.getElementById(
    'quiz-type-input',
  ) as HTMLInputElement | null
  const typed = input?.value.trim() ?? ''
  if (typed === '') {
    showToast(
      locale === 'en'
        ? 'Type an answer before submitting.'
        : 'Upiši odgovor prije slanja.',
    )
    input?.focus()
    return
  }
  send({ t: 'quiz', action: { kind: 'submit_answer', typedText: typed } })
}

export function handleQuizPlayClick(
  target: Element,
  ctx: GuestClickCtx,
): boolean {
  const { send } = ctx
  const stakeBtn = target.closest('[data-quiz-stake]')
  if (stakeBtn !== null) {
    const choice = stakeBtn.getAttribute('data-quiz-stake')
    if (choice === 'normal' || choice === 'duplo' || choice === 'moc') {
      send({ t: 'quiz', action: { kind: 'commit_stake', choice } })
    }
    return true
  }
  const wagerBtn = target.closest('[data-quiz-wager]')
  if (wagerBtn !== null) {
    const tier = wagerBtn.getAttribute('data-quiz-wager')
    if (tier === 'zero' || tier === 'half' || tier === 'all') {
      send({
        t: 'quiz',
        action: { kind: 'commit_wager', tier: tier as QuizWagerTier },
      })
    }
    return true
  }
  const copyBtn = target.closest('[data-quiz-copy]')
  if (copyBtn !== null) {
    send({
      t: 'quiz',
      action: {
        kind: 'copy_rival',
        targetId: copyBtn.getAttribute('data-quiz-copy') ?? '',
      },
    })
    return true
  }
  const bluffBtn = target.closest('[data-quiz-call-bluff]')
  if (bluffBtn !== null) {
    send({
      t: 'quiz',
      action: {
        kind: 'call_bluff',
        blufferId: bluffBtn.getAttribute('data-quiz-call-bluff') ?? '',
      },
    })
    return true
  }
  const quizChoiceBtn = target.closest('[data-quiz-choice]')
  if (quizChoiceBtn !== null) {
    const idx = Number(quizChoiceBtn.getAttribute('data-quiz-choice'))
    if (!Number.isNaN(idx)) {
      send({ t: 'quiz', action: { kind: 'submit_answer', choiceIndex: idx } })
    }
    return true
  }
  const quizSubmitBtn = target.closest('[data-quiz-submit]')
  if (quizSubmitBtn !== null) {
    submitQuizOpenAnswer(quizSubmitBtn.getAttribute('data-quiz-submit'), ctx)
    return true
  }
  const quizStealBtn = target.closest('[data-quiz-steal]')
  if (quizStealBtn !== null) {
    send({
      t: 'quiz',
      action: {
        kind: 'set_steal',
        targetId: quizStealBtn.getAttribute('data-quiz-steal') ?? '',
      },
    })
    return true
  }
  const quizApproveBtn = target.closest('[data-quiz-approve]')
  if (quizApproveBtn !== null) {
    send({
      t: 'quiz',
      action: {
        kind: 'approve_answer',
        guestId: quizApproveBtn.getAttribute('data-quiz-approve') ?? '',
      },
    })
    return true
  }
  const quizBtn = target.closest('[data-quiz]')
  if (quizBtn !== null) {
    const kind = quizBtn.getAttribute('data-quiz') as
      | 'start_answering'
      | 'toggle_late_duplo'
      | 'buy_hint1'
      | 'buy_hint2'
      | 'skip_shield'
      | 'close_question'
      | 'hold_reveal'
      | 'next_question'
      | 'continue_quiz'
      | 'finish_game'
    if (kind === 'start_answering') {
      const rawPhase = quizBtn.getAttribute('data-quiz-phase')
      const fromPhase =
        rawPhase === 'topic_spin' ||
        rawPhase === 'stake_select' ||
        rawPhase === 'final_wager' ||
        rawPhase === 'reading'
          ? (rawPhase as QuizPhase)
          : undefined
      send({ t: 'quiz', action: { kind: 'start_answering', fromPhase } })
    } else {
      send({ t: 'quiz', action: { kind } })
    }
    return true
  }
  return false
}

export function handleDebatePlayClick(
  target: Element,
  ctx: GuestClickCtx,
): boolean {
  const { room, send } = ctx
  const debateBtn = target.closest('[data-debate]')
  if (debateBtn !== null) {
    const kind = debateBtn.getAttribute('data-debate') as
      | 'start_round'
      | 'skip_prep'
      | 'finish_turn'
      | 'buy_hint'
      | 'force_word'
      | 'swap_persona'
      | 'close_vote'
      | 'close_guess'
      | 'next_step'
      | 'continue_match'
      | 'finish_game'
    send({ t: 'debate', action: { kind } })
    return true
  }
  const overrideBtn = target.closest('[data-override]')
  if (overrideBtn !== null) {
    const winner = overrideBtn.getAttribute('data-override') as
      | 'a'
      | 'b'
      | 'tie'
    send({
      t: 'debate',
      action: { kind: 'close_vote', overrideWinner: winner },
    })
    return true
  }
  const reactBtn = target.closest('[data-react]')
  if (reactBtn !== null) {
    send({
      t: 'react',
      kind: reactBtn.getAttribute('data-react') as ReactionKind,
    })
    return true
  }
  const voteBtn = target.closest('[data-vote]')
  if (voteBtn !== null) {
    send({
      t: 'debate',
      action: {
        kind: 'vote',
        side: voteBtn.getAttribute('data-vote') as 'a' | 'b',
      },
    })
    return true
  }
  const selectGameBtn = target.closest('[data-select-game]')
  if (selectGameBtn !== null) {
    const picked = selectGameBtn.getAttribute('data-select-game')
    if (
      (picked === 'debate' || picked === 'quiz') &&
      room !== null &&
      room.gameId !== picked
    ) {
      send({ t: 'selectGame', gameId: picked })
    }
    return true
  }
  const guessBtn = target.closest('[data-guess-side]')
  if (guessBtn !== null) {
    const side = guessBtn.getAttribute('data-guess-side')
    const id = guessBtn.getAttribute('data-guess-id') as DebatePersonaId
    send({
      t: 'debate',
      action:
        side === 'a'
          ? { kind: 'guess', guessA: id }
          : { kind: 'guess', guessB: id },
    })
    return true
  }
  return false
}
