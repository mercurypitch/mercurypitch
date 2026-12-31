// ============================================================
// Kviz na Eks (Pub Quiz) types — 12 flavors, 5 party formats, presets, Steal
// ============================================================

import type { BalancedDrawState } from '../balanced-draw'
import type { ContentSelection } from '../content-sources'

export type QuizFlavorId =
  | 'ljuti-feferon'
  | 'kiseli-krastavac'
  | 'slatki-muljator'
  | 'gorki-genijalac'
  | 'slani-kaos'
  | 'hladni-spricer'
  | 'dimljeni-blefer'
  | 'pjenusavi-hype'
  | 'papreni-osvetnik'
  | 'kremasti-spavalica'
  | 'trpki-skeptik'
  | 'vatreni-takticar'

export type QuizPresetId =
  | 'all'
  | 'party_fun'
  | 'croatia'
  | 'hard'
  | 'world_history'
  | 'estimates'
  | 'voice_demo'

export type QuizAutoAdvanceSec = 0 | 8 | 12 | 15

export type QuizTag =
  | 'party'
  | 'spicy'
  | 'guinness'
  | 'croatia'
  | 'world'
  | 'history'
  | 'hard'

export type QuizTeamId = 't1' | 't2' | 't3' | 't4'

export interface QuizTeamInfo {
  id: QuizTeamId
  name: string
  enName: string
  color: string
}

export const QUIZ_TEAMS: readonly QuizTeamInfo[] = [
  { id: 't1', name: 'Tim Vatreni', enName: 'Team Blaze', color: '#ff6bb0' },
  { id: 't2', name: 'Tim Valovi', enName: 'Team Wave', color: '#63f2dc' },
  { id: 't3', name: 'Tim Limeta', enName: 'Team Lime', color: '#b8f04a' },
  { id: 't4', name: 'Tim Zlatni', enName: 'Team Gold', color: '#ffd9a0' },
]

export type QuizAbilityKind = 'passive' | 'moc'

export interface QuizFlavorAbility {
  kind: QuizAbilityKind
  hrBadge: string
  enBadge: string
  hrRule: string
  enRule: string
}

export interface QuizFlavor {
  id: QuizFlavorId
  name: string
  enName: string
  tagline: string
  enTagline: string
  accent: string
  image: string
  ability: QuizFlavorAbility
}

export type QuizQuestionKind =
  | 'choice'
  | 'two_lies'
  | 'estimate'
  | 'type'
  | 'image'

export interface QuizQuestionBase {
  id: string
  topicId: string
  kind: QuizQuestionKind
  tags?: readonly QuizTag[]
  prompt: string
  hints: readonly [string, string]
  explanation: string
}

export interface QuizChoiceQuestion extends QuizQuestionBase {
  kind: 'choice' | 'two_lies'
  options: readonly string[]
  correctIndex: number
}

export interface QuizEstimateQuestion extends QuizQuestionBase {
  kind: 'estimate'
  answer: number
  unit: string
  min: number
  max: number
}

export interface QuizTypeQuestion extends QuizQuestionBase {
  kind: 'type'
  accepted: readonly string[]
  displayAnswer: string
}

export interface QuizImageOption {
  label: string
  imageUrl?: string
  visualId?: string
}

export interface QuizImageQuestion extends QuizQuestionBase {
  kind: 'image'
  /** Visual clue shown big on TV (built-in SVG visualId or local art URL). */
  visualId?: string
  imageUrl?: string
  options: readonly QuizImageOption[]
  correctIndex: number
}

export type QuizQuestion =
  | QuizChoiceQuestion
  | QuizEstimateQuestion
  | QuizTypeQuestion
  | QuizImageQuestion

export type CustomQuizQuestionKind = 'choice' | 'type' | 'two_lies' | 'estimate'

export interface CustomQuizQuestion {
  id: string
  kind: CustomQuizQuestionKind
  prompt: string
  options?: string[]
  correctIndex?: number
  answerText?: string
  answer?: number
  unit?: string
  min?: number
  max?: number
  hint: string
  explanation?: string
  /** Loaded collection it belongs to; missing for questions typed in the lobby. */
  collectionId?: string
}

export interface QuizTopic {
  id: string
  name: string
  enName: string
}

export interface QuizDeck {
  id: string
  locale: 'hr' | 'en'
  title: string
  topics: readonly QuizTopic[]
  questions: readonly QuizQuestion[]
}

export interface QuizConfig extends ContentSelection {
  /** Answer countdown in seconds (15..600 = 15s to 10 min). */
  answerSec: number
  /** Show the question first and wait for host to start the countdown. */
  waitForRead: boolean
  /** Read bundled Croatian demo questions & reveals aloud on TV (Potjera mode). */
  voiceHost: boolean
  /** Seconds on reveal before auto-advancing to the next question (0 = manual). */
  autoAdvanceSec: QuizAutoAdvanceSec
  /** Number of questions in the show (5..100, at most the size of the pool). */
  questionCount: number
  /** Filter on the built-in questions; packs and own questions ignore it. */
  preset: QuizPresetId
  deckId: string
  /** Solo players vs 4-team mode. */
  teamMode: boolean
  /** Enables the Krađa wager steal mechanic. */
  stealEnabled: boolean
  /** Tactical Mode with pre-question stakes, 12 character abilities, and Final Wager. */
  tacticalMode: boolean
  /** Questions the host typed in the lobby or loaded with collections. */
  customQuestions: CustomQuizQuestion[]
}

export const DEFAULT_QUIZ_CONFIG: QuizConfig = {
  answerSec: 30,
  waitForRead: false,
  voiceHost: false,
  autoAdvanceSec: 0,
  questionCount: 10,
  preset: 'all',
  selectedTopicIds: [],
  deckId: 'hr-starter',
  teamMode: false,
  stealEnabled: true,
  tacticalMode: true,
  customQuestions: [],
  customOnly: false,
  collectionTitle: '',
}

export const QUIZ_SHOP_COSTS = {
  hint1: 25,
  hint2: 50,
  skipShield: 40,
  stealFee: 30,
} as const

export const QUIZ_SCORING = {
  starterPoints: 100,
  baseCorrect: 100,
  maxSpeedBonus: 40,
  streakThreshold: 3,
  streakBonus: 25,
  estimateWinner: 120,
  estimateClose: 60,
  stealAmount: 100,
  stealCooldownRounds: 2,
} as const

export type QuizPhase =
  | 'topic_spin'
  | 'stake_select'
  | 'final_wager'
  | 'reading'
  | 'answering'
  | 'reveal'

export type QuizTacticalStage = 'plain' | 'duplo_only' | 'full' | 'final'

export type QuizCommitKind = 'normal' | 'duplo' | 'moc' | 'shop' | 'wager'

export type QuizWagerTier = 'zero' | 'half' | 'all'

export type QuizChaosMultiplier = 0 | 1 | 2 | 3

export interface QuizBluffState {
  blufferId: string
  claimedAt: number
  endsAt: number
  callerIds: string[]
  expiredBroadcasted?: boolean
}

export interface QuizPlayerPreSettle {
  points: number
  roundsWon: number
  guessesCorrect: number
}

export interface QuizPreSettleSnapshot {
  answeringStartedAt: number
  onlineIds: string[]
  players: Record<string, QuizPlayerPreSettle>
  streaks: Record<string, number>
  lastStealAtIndex: Record<string, number>
}

/** Points and charges as a question opened, to undo what it cost. */
export interface QuizRoundEntry {
  points: Record<string, number>
  lastStealAtIndex: Record<string, number>
  duploCharges: Record<string, number>
  mocCharges: Record<string, number>
  freeHintCharges: Record<string, number>
}

export interface QuizBluffOutcome {
  blufferId: string
  blufferCorrect: boolean
  callerIds: string[]
  blufferDelta: number
  callerDelta: number
  succeeded: boolean
}

export interface QuizChaosRoll {
  guestId: string
  multiplier: QuizChaosMultiplier
  basePoints: number
}

export interface QuizRevealHeadline {
  kind:
    | 'wager'
    | 'duplo'
    | 'bluff'
    | 'steal'
    | 'chaos'
    | 'skeptik'
    | 'hype'
    | 'spavalica'
    | 'muljator'
    | 'generic'
  guestId: string
  delta: number
  textHr: string
  textEn: string
}

export interface PublicCommitNotice {
  guestId: string
  commit: 'duplo' | 'moc' | 'wager'
}

export interface PublicQuizBanner {
  kind: 'bluff' | 'alarm' | 'copy' | 'penultimate' | 'final'
  textHr: string
  textEn: string
  endsAt: number | null
}

export interface QuizSubmission {
  guestId: string
  choiceIndex?: number
  estimateValue?: number
  typedText?: string
  skipped?: boolean
  submittedAt: number
  hintsBought: 0 | 1 | 2
  eliminatedIndices: number[]
  stealTargetId: string | null
  /** Fee actually paid when arming Krađa (0 for Osvetnik, 30 otherwise). */
  stealFeePaid?: number
  /** Single commitment slot per round in Tactical Mode. */
  commit?: QuizCommitKind
  stakeCommitted?: boolean
  duploStake?: number
  wagerTier?: QuizWagerTier
  wagerAmount?: number
  copyTargetId?: string | null
  sleeping?: boolean
  wokeInAlarm?: boolean
  bluffClaimed?: boolean
  /** Populated on reveal (or updated live by Host override on type questions). */
  correct: boolean
  hostApproved?: boolean
  pointsDelta: number
  speedBonus: number
  streakBonus: number
  abilityBonus?: number
  abilityTag?: string
}

export interface StealOutcome {
  stealerId: string
  targetId: string
  succeeded: boolean
  amount: number
  refunded?: boolean
}

export interface QuizRoundState {
  questionIndex: number
  totalQuestions: number
  /** Questions the host skipped at this place in the show. */
  skipCount?: number
  /** Server-only: what a skip gives back. */
  entry?: QuizRoundEntry
  topicId: string
  topicName: string
  question: QuizQuestion
  phase: QuizPhase
  phaseStartedAt: number
  phaseEndsAt: number | null
  tacticalStage?: QuizTacticalStage
  isFinalQuestion?: boolean
  duploOpen?: boolean
  mocOpen?: boolean
  readAloud?: boolean
  answeringStartedAt?: number
  antiStallClamped?: boolean
  spavalicaAlarmAt?: number | null
  spavalicaAlarmEndsAt?: number | null
  bluffs?: QuizBluffState[]
  bluffOutcomes?: QuizBluffOutcome[]
  chaosRolls?: QuizChaosRoll[]
  revealHeadline?: QuizRevealHeadline | null
  finalRevealOrder?: string[]
  submissions: Record<string, QuizSubmission>
  stealOutcomes: StealOutcome[]
  closestEstimateGuestIds: string[]
  /** Server-only snapshot before settlement so host approve_answer can cleanly re-settle. */
  preSettleSnapshot?: QuizPreSettleSnapshot
}

export interface QuizSessionState extends BalancedDrawState {
  usedQuestionIds: string[]
  /** Last questionIndex where each guest triggered Krađa (for cooldown). */
  lastStealAtIndex: Record<string, number>
  /** Consecutive correct answers per guest. */
  streaks: Record<string, number>
  /** Remaining DUPLO charges per guest in Tactical Mode. */
  duploCharges?: Record<string, number>
  /** Remaining active MOĆ charges per guest in Tactical Mode. */
  mocCharges?: Record<string, number>
  /** Free Pomoć charges for Solo-mode social characters and Solo Osvetnik. */
  freeHintCharges?: Record<string, number>
  /** Snapshot of player scores entering the Final Question (tie-break + reveal order). */
  preFinalPoints?: Record<string, number>
  /** Questions of the official packs in play (server-side only). */
  liveQuestions?: QuizQuestion[]
  /** Pack titles keyed by live topicId (server-side only). */
  liveTopicNames?: Record<string, string>
  round: QuizRoundState | null
}

/** Question payload safe to send during answering (correct answer stripped!). */
export interface PublicQuizQuestion {
  id: string
  topicId: string
  kind: QuizQuestionKind
  prompt: string
  options?: readonly QuizImageOption[]
  unit?: string
  min?: number
  max?: number
  visualId?: string
  imageUrl?: string
  /** Populated ONLY once phase === 'reveal'. */
  correctIndex?: number
  correctAnswerDisplay?: string
  explanation?: string
}

export interface PublicQuizAnswerRow {
  guestId: string
  displayValue: string
  correct: boolean
  skipped: boolean
  hostApproved: boolean
  pointsDelta: number
  commit?: QuizCommitKind
  abilityTag?: string
  duploStake?: number
  wagerAmount?: number
  wagerTier?: QuizWagerTier
  chaosMultiplier?: QuizChaosMultiplier
}

/** Private slice sent ONLY to the matching player's phone socket. */
export interface PrivateQuizPlayerView {
  locked: boolean
  skipped: boolean
  choiceIndex: number | null
  estimateValue: number | null
  typedText: string
  hintsUnlocked: string[]
  hintsBought: 0 | 1 | 2
  eliminatedIndices: number[]
  letterMask: string | null
  stealTargetId: string | null
  canBuyHint1: boolean
  canBuyHint2: boolean
  canSkipShield: boolean
  canSteal: boolean
  stealCooldownLeft: number
  myStreak: number
  myCorrect: boolean | null
  myPointsDelta: number | null
  tacticalMode: boolean
  tacticalStage: QuizTacticalStage
  abilityKind: QuizAbilityKind
  duploChargesLeft: number
  mocChargesLeft: number
  freeHintChargesLeft: number
  commit: QuizCommitKind
  stakeCommitted: boolean
  duploStakeAmount: number
  wagerTier: QuizWagerTier | null
  wagerAmounts: { zero: number; half: number; all: number }
  canCommitDuplo: boolean
  canCommitMoc: boolean
  canLateDuplo: boolean
  canUsePomoc: boolean
  pomocNextCost: number
  stealFee: number
  isSleeping: boolean
  alarmActive: boolean
  copyTargetId: string | null
  canCopyRival: boolean
  canCallBluffIds: string[]
  calledBluffIds: string[]
  myBluffActive: boolean
}

export interface TeamStanding {
  teamId: QuizTeamId
  name: string
  color: string
  points: number
  memberIds: string[]
}

export interface PublicQuizView {
  questionIndex: number
  totalQuestions: number
  /** Changes with every opened question, also when the host skips one. */
  roundKey: string
  topicName: string
  phase: QuizPhase
  phaseEndsAt: number | null
  /** Total duration of the current timed phase in ms (for smooth TV countdown rings). */
  phaseDurationMs: number | null
  question: PublicQuizQuestion
  answeredCount: number
  totalPlayersCount: number
  /** Option distribution counts on reveal for choice/two_lies/image. */
  optionCounts: number[]
  answerRows: PublicQuizAnswerRow[]
  stealOutcomes: StealOutcome[]
  closestEstimateGuestIds: string[]
  teamStandings: TeamStanding[]
  tacticalMode: boolean
  tacticalStage: QuizTacticalStage
  isFinalQuestion: boolean
  isPenultimateWarning: boolean
  stakeNotices: PublicCommitNotice[]
  activeBanner: PublicQuizBanner | null
  activeBluffs: Array<{
    blufferId: string
    endsAt: number
    callerCount: number
  }>
  bluffOutcomes: QuizBluffOutcome[]
  chaosRolls: QuizChaosRoll[]
  revealHeadline: QuizRevealHeadline | null
  preFinalPoints: Record<string, number>
  finalRevealOrder: string[]
  myQuiz: PrivateQuizPlayerView | null
}
