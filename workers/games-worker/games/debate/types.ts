// ============================================================
// Bez Filtera (Debate) types — personas, prompts, config, state, and private views
// ============================================================

export type DebatePersonaId =
  | 'tajkun'
  | 'svorc'
  | 'sveznalica'
  | 'kratki-fitilj'
  | 'cudak'
  | 'teoreticar'
  | 'uhljeb'
  | 'influencer'
  | 'drama-kraljica'
  | 'stric'
  | 'pirat'
  | 'vampir'
  | 'detektiv'
  | 'kralj'
  | 'robot'
  | 'hipi'
  | 'kum'
  | 'sportas'
  | 'chef'
  | 'psiholog'
  | 'agent'
  | 'vanzemaljac'
  | 'crypto'
  | 'znanstvenik'
  | 'pjesnik'
  | 'trener'
  | 'turist'
  | 'sudac'
  | 'gamer'
  | 'baka'
  | 'taksist'
  | 'komicar'
  | 'astrolog'
  | 'monah'

export interface DebatePersona {
  id: DebatePersonaId
  name: string
  enName: string
  tagline: string
  speechTips: readonly [string, string]
  accent: string
  image: string
}

export interface DebateTopic {
  id: string
  name: string
  enName: string
}

export interface DebatePrompt {
  id: string
  topicId: string
  statement: string
  stanceA: string
  stanceB: string
  hintsA: readonly string[]
  hintsB: readonly string[]
}

export interface CustomDebatePrompt {
  id: string
  statement: string
  stanceA: string
  stanceB: string
  hintsA?: readonly string[]
  hintsB?: readonly string[]
}

export interface DebateTwist {
  id: string
  title: string
  rule: string
}

export interface DebateContentPack {
  locale: 'hr' | 'en'
  topics: readonly DebateTopic[]
  prompts: readonly DebatePrompt[]
  twists: readonly DebateTwist[]
  forcedWords: readonly string[]
}

export type PersonaMode = 'secret' | 'audience' | 'public'
export type RotationMode = 'fresh' | 'winner_stays'
export type DebateSide = 'a' | 'b'

export interface DebateConfig {
  /** Main argument timer in seconds (20..180). */
  speechSec: number
  /** Rebuttal / replika timer in seconds (10..90). */
  rebuttalSec: number
  /** Rounds per 1v1 match (1, 3, or 5). */
  roundsPerMatch: 1 | 3 | 5
  /** Target number of matches in the session (1..10). */
  matchesCount: number
  /** Whether personas stay hidden from the TV and audience until match end. */
  personaMode: PersonaMode
  /** Fresh pair each match, or match winner stays in the hot seat. */
  rotationMode: RotationMode
  /** Drop a surprise Preokret twist on the final round of a 3+ round match. */
  twistRound: boolean
  /** Let the audience guess secret personas at match end for bonus points. */
  guessBonus: boolean
  /** Selected topic IDs. Empty means all topics enabled. */
  selectedTopicIds: string[]
  /** Host-authored custom prompts mixed into the session. */
  customPrompts: CustomDebatePrompt[]
  /** When true (and customPrompts is non-empty), draw only from custom prompts. */
  customOnly?: boolean
  /** Name of the currently loaded custom collection or official pack, if any. */
  collectionTitle?: string
  /** Set when the loaded collection came from an official published DB pack. */
  officialPackId?: string
  /** Slug of the loaded official DB pack (used to avoid duplicates in Mix mode). */
  officialPackSlug?: string
}

export const DEFAULT_DEBATE_CONFIG: DebateConfig = {
  speechSec: 45,
  rebuttalSec: 20,
  roundsPerMatch: 3,
  matchesCount: 3,
  personaMode: 'secret',
  rotationMode: 'fresh',
  twistRound: true,
  guessBonus: true,
  selectedTopicIds: [],
  customPrompts: [],
  customOnly: false,
  collectionTitle: '',
}

export const DEBATE_SHOP_COSTS = {
  extraHint: 1,
  forceWord: 2,
  swapPersona: 2,
} as const

export const DEBATE_SCORING = {
  starterPoints: 2,
  roundWin: 3,
  roundTie: 1,
  matchWinBonus: 4,
  correctGuess: 1,
  stealthMaskBonus: 1,
} as const

export type DebatePhase =
  | 'match_intro'
  | 'prep'
  | 'twist_reveal'
  | 'arguing'
  | 'rebuttal'
  | 'voting'
  | 'round_result'
  | 'persona_guess'
  | 'match_result'

export type ReactionKind = 'applause' | 'fire' | 'nonsense'

export interface DebatePlayerState {
  guestId: string
  personaId: DebatePersonaId
  stance: string
  swappedPersona: boolean
  /** Number of hints revealed this round (starts at 1 free hint). */
  hintsUnlocked: number
  /** Mandatory word forced onto this debater by the opponent this round. */
  forcedWord: string | null
  /** Whether this debater already sent a forced word this round. */
  sentForcedWord: boolean
}

export interface RoundOutcome {
  round: number
  prompt: string
  votesA: number
  votesB: number
  winner: DebateSide | 'tie'
  /** True when the host decided the round without audience votes (e.g. 2-player match). */
  hostDecided?: boolean
}

export interface GuessSummary {
  guestId: string
  guessedA: DebatePersonaId | null
  guessedB: DebatePersonaId | null
  correctCount: number
}

export interface DebateMatchState {
  matchNumber: number
  round: number
  totalRounds: number
  phase: DebatePhase
  phaseEndsAt: number | null
  topicId: string
  topicName: string
  promptId: string
  statement: string
  hintsA: string[]
  hintsB: string[]
  sideA: DebatePlayerState
  sideB: DebatePlayerState
  /** Who gives the main argument this round ('a' or 'b'); the other gives replika. */
  leadSide: DebateSide
  /** Round 3 twist card if active this round. */
  twist: DebateTwist | null
  /** Votes for the current round, keyed by voter guestId. */
  votes: Record<string, DebateSide>
  /** Rounds won so far in this match. */
  roundsWonA: number
  roundsWonB: number
  roundHistory: RoundOutcome[]
  /** 4 candidate personas per side during secret persona_guess phase. */
  guessChoicesA: DebatePersonaId[]
  guessChoicesB: DebatePersonaId[]
  /** Audience guesses keyed by voter guestId. */
  guesses: Record<string, { a?: DebatePersonaId; b?: DebatePersonaId }>
  /** Populated once match_result is reached. */
  matchWinner: DebateSide | 'tie' | null
  guessResults: GuessSummary[]
  stealthBonusA: boolean
  stealthBonusB: boolean
}

export interface DebateSessionState {
  matchesPlayed: number
  usedPromptIds: string[]
  usedTwistIds: string[]
  usedWordIndices: number[]
  /** How many matches each guestId has debated, for fair fresh pairing. */
  debatedCounts: Record<string, number>
  lastMatchWinnerId: string | null
  /** Published DB pack prompts auto-merged for this session (server-side only). */
  livePrompts?: { prompt: DebatePrompt; topicName: string }[]
  match: DebateMatchState | null
}

/** Public debater info sent to every screen. Persona stays null while secret. */
export interface PublicDebater {
  guestId: string
  stance: string
  personaId: DebatePersonaId | null
  forcedWord: string | null
  roundsWon: number
}

/** Private slice sent ONLY to the matching debater's own phone socket. */
export interface PrivateDebaterView {
  side: DebateSide
  personaId: DebatePersonaId
  stance: string
  hints: string[]
  totalHintsAvailable: number
  canBuyHint: boolean
  canForceWord: boolean
  canSwapPersona: boolean
  forcedWord: string | null
}

/** Redacted view of the live debate match, tailored per recipient socket. */
export interface PublicDebateView {
  matchNumber: number
  totalMatches: number
  round: number
  totalRounds: number
  phase: DebatePhase
  phaseEndsAt: number | null
  personaMode: PersonaMode
  personasRevealed: boolean
  topicName: string
  statement: string
  sideA: PublicDebater
  sideB: PublicDebater
  leadSide: DebateSide
  activeSpeakerSide: DebateSide | null
  twist: DebateTwist | null
  voteCount: number
  eligibleVoterCount: number
  votesA: number | null
  votesB: number | null
  lastRoundOutcome: RoundOutcome | null
  guessChoicesA: DebatePersonaId[]
  guessChoicesB: DebatePersonaId[]
  guessCount: number
  matchWinner: DebateSide | 'tie' | null
  guessResults: GuessSummary[]
  stealthBonusA: boolean
  stealthBonusB: boolean
  /** Only populated for the recipient guest. */
  myVote: DebateSide | null
  myGuessA: DebatePersonaId | null
  myGuessB: DebatePersonaId | null
  myDebater: PrivateDebaterView | null
}
