// ============================================================
// Games platform protocol — WebSocket frames between GameRoom, TV, and phones
// ============================================================

import { PARTY_PACK_TEXT_LIMITS } from '../../../src/lib/party-game-packs'
import type { PartyThemeId } from '../../party-shared/src/themes'
import type { DebateConfig, DebatePersonaId, DebateSide, PublicDebateView, ReactionKind, } from '../games/debate/types'
import type { CustomQuizQuestionKind, PublicQuizView, QuizConfig, QuizFlavorId, QuizPhase, QuizTeamId, QuizWagerTier, } from '../games/quiz/types'
import type { PlayableGameId } from '../games/registry'
import type { GamesLocale } from './i18n'

export const GAMES_LIMITS = {
  maxGuests: 20,
  maxNameLength: 24,
  maxCustomPrompts: 50,
  maxPromptLength: PARTY_PACK_TEXT_LIMITS.debateStatement,
  maxStanceLength: PARTY_PACK_TEXT_LIMITS.debateStance,
} as const

export type GamesErrorCode =
  | 'bad_message'
  | 'not_joined'
  | 'room_full'
  | 'not_allowed'
  | 'ended'
  | 'rate_limited'
  | 'bad_token'
  | 'need_players'
  | 'insufficient_points'
  | 'invalid_action'
  /** Nothing is selected in the lobby, so there is nothing to draw. */
  | 'no_content'
  /** The chosen official packs can't be read right now. */
  | 'packs_unavailable'
  /** No room for more own questions or collections. */
  | 'content_full'

export type RoomPhase = 'lobby' | 'playing' | 'scoreboard' | 'ended'

export interface PublicPlayer {
  id: string
  name: string
  isHost: boolean
  online: boolean
  points: number
  matchesWon: number
  roundsWon: number
  guessesCorrect: number
  flavorId: QuizFlavorId
  teamId: QuizTeamId | null
  lastPersonaId: DebatePersonaId | null
}

export interface PublicRoomState {
  code: string
  gameId: PlayableGameId
  theme: PartyThemeId
  locale: GamesLocale
  contentPack: GamesLocale
  phase: RoomPhase
  scoreboardOpen: boolean
  tvOnline: boolean
  tvReady: boolean
  players: PublicPlayer[]
  debateConfig: DebateConfig
  debate: PublicDebateView | null
  quizConfig: QuizConfig
  quiz: PublicQuizView | null
  notice: { id: number; text: string } | null
  /**
   * How many items of each topic, pack and collection the room has played, by
   * topic id. Only for the host's phone, and only in the lobby.
   */
  seenBySource: Record<string, number> | null
}

export type QuizAction =
  | { kind: 'start_answering'; fromPhase?: QuizPhase }
  | {
      kind: 'commit_stake'
      choice: 'normal' | 'duplo' | 'moc'
    }
  | {
      kind: 'commit_wager'
      tier: QuizWagerTier
    }
  | { kind: 'toggle_late_duplo' }
  | { kind: 'copy_rival'; targetId: string }
  | { kind: 'call_bluff'; blufferId: string }
  | {
      kind: 'submit_answer'
      choiceIndex?: number
      estimateValue?: number
      typedText?: string
    }
  | { kind: 'buy_hint1' }
  | { kind: 'buy_hint2' }
  | { kind: 'skip_shield' }
  | { kind: 'set_steal'; targetId: string }
  | { kind: 'close_question' }
  | { kind: 'approve_answer'; guestId: string }
  | { kind: 'hold_reveal' }
  | { kind: 'skip_question'; roundKey?: string }
  | { kind: 'next_question' }
  | { kind: 'continue_quiz'; extraQuestions?: number }
  | { kind: 'finish_game' }

export type DebateAction =
  | { kind: 'start_round' }
  | { kind: 'skip_prep' }
  | { kind: 'skip_prompt'; promptId?: string }
  | { kind: 'finish_turn' }
  | { kind: 'buy_hint' }
  | { kind: 'force_word' }
  | { kind: 'swap_persona' }
  | { kind: 'vote'; side: DebateSide }
  | { kind: 'close_vote'; overrideWinner?: DebateSide | 'tie' }
  | { kind: 'guess'; guessA?: DebatePersonaId; guessB?: DebatePersonaId }
  | { kind: 'close_guess' }
  | { kind: 'next_step' }
  | { kind: 'continue_match' }
  | { kind: 'finish_game' }

export type GamesClientMessage =
  | {
      t: 'hello'
      role: 'tv'
      tvToken: string
      page?: string
      ready?: boolean
    }
  | {
      t: 'hello'
      role: 'guest'
      secret: string
      name: string
      hostToken?: string
      /** One visit to the page: its older connections are dead. */
      page?: string
    }
  | { t: 'ready' }
  | { t: 'rename'; name: string }
  | { t: 'setFlavor'; flavorId: QuizFlavorId }
  | { t: 'setTeam'; teamId: QuizTeamId | null }
  | { t: 'makeHost'; guestId: string }
  | { t: 'setTheme'; theme: PartyThemeId }
  | { t: 'setRoomLocale'; locale: GamesLocale; contentPack?: GamesLocale }
  | { t: 'selectGame'; gameId: PlayableGameId }
  | { t: 'configDebate'; patch: Partial<DebateConfig> }
  | {
      t: 'addCustomPrompt'
      statement: string
      stanceA: string
      stanceB: string
      hintsA?: string[]
      hintsB?: string[]
    }
  | { t: 'removeCustomPrompt'; promptId: string }
  | {
      t: 'loadCustomDebateCollection'
      title: string
      prompts: Array<{
        statement: string
        stanceA: string
        stanceB: string
        hintsA?: string[]
        hintsB?: string[]
      }>
      /** Loads next to what is there; without it the pack replaces everything. */
      collectionId?: string
      customOnly?: boolean
    }
  | { t: 'clearCustomDebateCollection'; collectionId?: string }
  | { t: 'configQuiz'; patch: Partial<QuizConfig> }
  | {
      t: 'addCustomQuizQuestion'
      kind: CustomQuizQuestionKind
      prompt: string
      options?: string[]
      correctIndex?: number
      answerText?: string
      answer?: number
      unit?: string
      min?: number
      max?: number
      hint?: string
      explanation?: string
    }
  | { t: 'removeCustomQuizQuestion'; questionId: string }
  | {
      t: 'loadCustomQuizCollection'
      title: string
      questions: Array<{
        kind: CustomQuizQuestionKind
        prompt: string
        options?: string[]
        correctIndex?: number
        answerText?: string
        answer?: number
        unit?: string
        min?: number
        max?: number
        hint?: string
        explanation?: string
      }>
      /** Loads next to what is there; without it the pack replaces everything. */
      collectionId?: string
      customOnly?: boolean
    }
  | { t: 'clearCustomQuizCollection'; collectionId?: string }
  /** Older phone pages only; the picker sends `selectedOfficialPackIds`. */
  | { t: 'loadOfficialPack'; packId: string; customOnly: boolean }
  | { t: 'startGame' }
  | { t: 'debate'; action: DebateAction }
  | { t: 'quiz'; action: QuizAction }
  | { t: 'toggleScoreboard'; open?: boolean }
  | { t: 'react'; kind: ReactionKind }
  | { t: 'reset_seen_history' }
  | { t: 'playAgain' }
  | { t: 'end' }

export type GamesServerMessage =
  | {
      t: 'welcome'
      role: 'tv' | 'guest'
      guestId: string | null
      api?: string
      devFeatures?: boolean
    }
  | { t: 'state'; s: PublicRoomState }
  | {
      t: 'react'
      guestId: string
      guestName: string
      kind: ReactionKind
    }
  | { t: 'moved'; page: string }
  | { t: 'error'; error: GamesErrorCode }

export const GAMES_ERROR_TEXT: Record<GamesErrorCode, string> = {
  bad_message: 'Nešto je pošlo po zlu. Osvježi stranicu',
  not_joined: 'Još se spajamo. Pokušaj opet za sekundu',
  room_full: 'Ova soba je puna',
  not_allowed: 'Samo domaćin može to napraviti',
  ended: 'Ova igra je završena',
  rate_limited: 'Pričekaj trenutak pa pokušaj opet',
  bad_token: 'Link više ne vrijedi. Skeniraj kod s TV-a',
  need_players: 'Treba barem 2 igrača za početak',
  insufficient_points: 'Nemaš dovoljno bodova za ovu akciju',
  invalid_action: 'Ova akcija trenutno nije dostupna',
  no_content: 'Odaberi barem jedan paket ili temu',
  packs_unavailable: 'Odabrani paketi se ne mogu učitati. Pokušaj opet',
  content_full: 'Nema više mjesta. Prvo ukloni nešto s popisa',
}
