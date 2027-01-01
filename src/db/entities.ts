// ============================================================
// Database Entity Definitions
// ============================================================
//
// Each entity extends DbEntity (id, createdAt, updatedAt).
// Entity names match the repository keys used with getRepository().
//
// ── How nullability is spelled here ─────────────────────────────
//
// These types describe rows as they COME BACK, and nothing on the read path
// converts them. `fromSql` (workers/db-worker/src/tables.ts) touches only
// boolCols and jsonCols, and the server adapter hands `res.json()` straight
// through. So a nullable D1 column arrives as a literal `null`, and a type
// that says `?: string` is not being conservative — it is lying, in the one
// way the compiler cannot catch: `x !== undefined` type-checks, passes at
// runtime on `null`, and blows up one line later.
//
// The spelling follows the schema mechanically, and
// `src/tests/entity-nullability.test.ts` fails if it stops matching:
//
//   NOT NULL column                     ->  field: T
//   nullable column                     ->  field?: T | null
//   NOT NULL but outside publicCols     ->  field?: T
//   NOT NULL with a DEFAULT             ->  field?: T
//   in privateCols                      ->  not declared at all
//
// The DEFAULT row is the one exception that is about writes rather than
// reads. D1 fills the column in, so a read always has it — but the write
// may omit it, and in local (Dexie) mode there is no database to supply a
// default at all, so a row written before the field existed genuinely has
// no value. `?: T` is honest for both; `| null` would not be, because the
// column can never hold null.
//
// The `?` on a nullable column is not hedging: `Repository.create` takes
// `Omit<T, 'id'|'createdAt'|'updatedAt'>`, so a required field would force
// every write site to pass an explicit null. `?: T | null` is the honest
// shape for "omittable on write, nullable on read", and readers need exactly
// one check — `!= null` — which covers both spellings at once.

import type { DbEntity } from './types'

// ── User & Profile ──────────────────────────────────────────────

export interface UserProfile extends DbEntity {
  displayName: string
  // Both are inside publicCols, so a stranger's read still returns them —
  // they arrive as null when unset, never absent.
  avatarUrl?: string | null
  bio?: string | null
  joinDate: string // ISO 8601
  lastPracticeDate: string | null // ISO 8601 date-only (YYYY-MM-DD)
  currentStreak: number
  // Streak forgiveness (added 2026-07: freeze + repair). All optional so
  // existing rows and older clients keep working; treated as 0/null when absent.
  longestStreak?: number
  /** Unspent streak freezes; a 1-day gap auto-consumes one instead of resetting. */
  streakFreezes?: number
  lastFreezeUsedDate?: string | null // YYYY-MM-DD
  /**
   * When the accrual clock last ticked — one freeze per thirty days waited,
   * so an idle month still earns one. Distinct from `lastFreezeUsedDate`,
   * which is when one was spent.
   */
  lastFreezeEarnedDate?: string | null // YYYY-MM-DD
  /** Streak value just before the most recent reset — restorable via repair. */
  previousStreak?: number
  /** When the streak last reset to 1 (drives the 72h repair window). */
  streakResetDate?: string | null // YYYY-MM-DD
  lastRepairDate?: string | null // YYYY-MM-DD (repair allowed once per 30 days)
  /**
   * Consent to appear on the public leaderboard. Off unless explicitly set:
   * qualifying on activity is necessary but not sufficient — nobody is
   * published without saying yes.
   */
  leaderboardOptIn?: boolean
  leaderboardOptInAt?: string | null
  /** Shareable friend code (registered accounts only; server-minted). */
  friendCode?: string | null
  /**
   * Which league the singer is currently placed in. `NOT NULL DEFAULT 'l1'`,
   * so it is always set — optional here only because it sits outside
   * publicCols and is therefore stripped from a stranger's profile read.
   * Server-owned like friendCode: the worker lists it in serverCols, so a
   * client write of it is dropped rather than honoured.
   */
  currentLeagueId?: string
}

// ── Sessions & Practice Results ─────────────────────────────────

export interface NoteResultRecord {
  noteIndex: number
  noteName: string
  octave: number
  midi: number
  cents: number
  hit: boolean
  score: number
  avgCents: number
}

export interface PracticeResultRecord {
  score: number
  noteCount: number
  avgCents: number
  itemsCompleted: number
  totalItems?: number
  name: string
  mode: string
  completedAt: number
  noteResult: NoteResultRecord[]
}

/**
 * What kind of attempt produced a SessionRecord. Only fixed tasks are
 * publicly ranked — 'practice' is free singing over a self-chosen melody,
 * which is not comparable between people (see leaderboardConfig).
 */
export type SessionSource = 'practice' | 'challenge' | 'weekly' | 'exercise'

export interface SessionRecord extends DbEntity {
  userId: string
  melodyId?: string | null
  melodyName: string
  startedAt: string
  endedAt: string
  score: number // 0-100
  accuracy: number // 0-100
  notesHit: number
  notesTotal: number
  streak: number
  avgCents?: number | null
  rating?: string | null
  /** Set when this attempt was a weekly "Sing the Legend" challenge take.
      Nullable in D1 since `0001_baseline` — see the note on the evidence
      fields below for why that `| null` has to be in the type. */
  weeklyChallengeId?: string | null
  /** Drives leaderboard eligibility. Older rows predate it — treat as 'practice'. */
  source?: SessionSource
  // The five evidence fields below are `| null` on purpose, and that is not
  // decoration. `0025_sessionRecords_progress.sql` adds them to a table that
  // already had rows, so they are nullable in D1 by design — and the server
  // adapter hands JSON straight through without normalising, so a record read
  // back for any account that practiced before this release carries a literal
  // `null` here, not a missing key. Declaring them `?: string` alone made the
  // type lie: `record.sourceRef !== undefined` type-checked, passed at runtime
  // on `null`, and `.trim()` threw. Keep the `| null` so the compiler makes
  // every reader handle the row shape the database can actually produce.
  /** Instrument that produced the attempt. Missing legacy values mean voice. */
  instrument?: 'voice' | 'piano' | 'guitar' | null
  /** Measured scored/performance duration. Never backfilled from streak credit. */
  durationMs?: number | null
  /** Stable exercise, challenge, song, or passage identity when known. */
  sourceRef?: string | null
  /** Version of the target and scoring semantics behind sourceRef. */
  sourceVersion?: number | null
  /** Persisted only when every task property needed for comparison is known. */
  comparabilityKey?: string | null
  results: PracticeResultRecord[]
}

// ── Zen Singing Takes ───────────────────────────────────────────

/**
 * Local-only snapshot of one completed Zen canvas pass. The pitch contour is
 * stored as compact positional tuples in traceJson; it is never routed through
 * the cloud adapter.
 */
export interface ZenTakeRecord extends DbEntity {
  mode: 'monitor' | 'exercise'
  takeNumber: number
  exerciseId?: string
  exerciseVersion?: number
  rootMidi?: number
  completedAt: number
  durationSec: number
  traceVersion: 1
  traceJson: string
  viewportMinMidi: number
  viewportMaxMidi: number
  scoreTotal?: number
  scorePitch?: number
  scoreCoverage?: number
  scoreSteadiness?: number
  scoreAverageCents?: number
}

// ── Voice History ──────────────────────────────────────────────

/** A local replayable performance explicitly kept by the musician. */
export type VoiceTakeSource =
  | 'glass'
  | 'exercise'
  | 'legend'
  | 'karaoke'
  | 'guitar-night'
  | 'piano-night'
  | 'drum-night'
  | 'freeform'
  | 'guided'

/**
 * Lightweight, list-safe metadata. The audio payload deliberately lives in
 * voiceTakeAudio so rendering history never hydrates every replay.
 */
export interface VoiceTakeRecord extends DbEntity {
  source: VoiceTakeSource
  comparisonKey: string
  contextVersion: number
  capturedAt: string
  durationMs: number
  mimeType: string
  sizeBytes: number
  peaks: number[]
  title: string
  favorite: boolean
  contextJson: string
  metricsJson?: string
  metricsVersion?: number
  /** Present when a separate local contour row can power Voice Atlas. */
  contourVersion?: number
  contourPointCount?: number
  contourBytes?: number
  /** Small subjective replay markers; the heavier contour remains separate. */
  reflectionsJson?: string
  reflectionsVersion?: number
  roomId?: string
}

/** One-to-one local audio payload for a VoiceTakeRecord. */
export interface VoiceTakeAudioRecord extends DbEntity {
  takeId: string
  mimeType: string
  size: number
  data: ArrayBuffer
}

/** One-to-one compact F0/confidence/RMS payload for Voice Atlas rendering. */
export interface VoiceTakeContourRecord extends DbEntity {
  takeId: string
  contourVersion: number
  analysisSource: string
  pointCount: number
  payloadJson: string
}

// ── Voiceprints ─────────────────────────────────────────────────

/** Where a voiceprint was measured. */
export type VoiceprintSource = 'onboarding' | 'mirror'

/**
 * A singer's measured voice at one moment: range, accuracy, steadiness,
 * and the legend their range overlaps with.
 *
 * Derived numbers only — no audio and no pitch frames. `takenAt` is when
 * they actually sang, which may predate `createdAt` for a take made
 * anonymously and uploaded on sign-in.
 */
export interface Voiceprint extends DbEntity {
  userId: string
  /** JSON-encoded MirrorSummary (src/lib/mirror/metrics.ts). */
  summary: {
    lowMidi: number | null
    highMidi: number | null
    semitones: number | null
    accuracy: number | null
    steadiness: number | null
  }
  /** e.g. 'Freddie Mercury'; null when no range was measured. */
  twin?: string | null
  source: VoiceprintSource
  takenAt: string
}

// ── Challenges ──────────────────────────────────────────────────

export type ChallengeCategory =
  | 'basics'
  | 'high-notes'
  | 'low-notes'
  | 'speed'
  | 'perfect'
  | 'scales'
  | 'intervals'
  | 'harmony'
  | 'agility'
  | 'range'
  | 'dynamic'
  | 'call-response'

export interface ChallengeDefinition extends DbEntity {
  category: ChallengeCategory
  title: string
  description: string
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  icon: string // emoji
  targetScore: number
  rewardBadgeId?: string | null
  isActive: boolean
  sortOrder: number
}

export interface ChallengeProgress extends DbEntity {
  userId: string
  challengeId: string
  progress: number // 0-100
  currentScore: number
  bestScore: number
  status: 'locked' | 'active' | 'completed'
  completed: boolean
  completedAt?: string | null
  attempts: number
}

// ── Badges & Achievements ───────────────────────────────────────

export type BadgeTier = 'bronze' | 'silver' | 'gold' | 'platinum'

export interface BadgeDefinition extends DbEntity {
  name: string
  description: string
  icon: string
  tier: BadgeTier
  category: string
  unlockCondition: string
  sortOrder: number
}

export interface UserBadge extends DbEntity {
  userId: string
  badgeId: string
  earnedAt: string
}

/**
 * Which shelf an achievement sits on.
 *
 * - `beginnings` — first-time acts. A new singer clears several in week one.
 * - `building` — the weekly rhythm, for someone already practicing.
 * - `mastery` — the long haul, months rather than weeks.
 *
 * The point of the split is that there is always one within reach while
 * the far ones stay visible.
 */
export type AchievementCategory = 'beginnings' | 'building' | 'mastery'

export interface Achievement extends DbEntity {
  name: string
  description: string
  icon: string
  points: number
  condition: string
  required: number
  sortOrder: number
  /** Older rows predate the column — treat a missing value as 'beginnings'. */
  category?: AchievementCategory
}

export interface UserAchievement extends DbEntity {
  userId: string
  achievementId: string
  progress: number // 0-100
  unlocked: boolean
  unlockedAt?: string | null
}

// ── Leaderboard ─────────────────────────────────────────────────

export type LeaderboardCategory =
  | 'overall'
  | 'best-score'
  | 'accuracy'
  | 'streak'
  | 'sessions'
export type LeaderboardPeriod = 'all-time' | 'weekly' | 'monthly'

/**
 * A row of the `leaderboardEntries` table — seed data only.
 *
 * The live board is derived server-side from sessionRecords, and the table is
 * deliberately not in the worker's allowlist, so nothing reads this shape over
 * the network. What the API returns is `LeaderboardApiEntry`
 * (src/db/services/leaderboard-service.ts), which is a different shape: no
 * DbEntity bookkeeping, no category/period, and a `longestStreak` that exists
 * only in the derived payload. This type used to describe both, and the cast
 * that pretended the API returned it claimed five fields the response has
 * never carried.
 */
export interface LeaderboardEntry extends DbEntity {
  userId: string
  displayName: string
  avatarUrl?: string | null
  category: LeaderboardCategory
  period: LeaderboardPeriod
  rank: number
  score: number
  streak: number
  totalSessions: number
  bestScore: number
  accuracy: number
}

// ── Leagues (weekly promotion ladder) ───────────────────────────
// Foundation data model for the Duolingo-style weekly league (see
// docs — league-system-plan). League config lives in `leagues` rows
// (admin-editable); cohorts/membership/point-events are server-written
// only. Leagues are a REGISTERED-users-only surface (enforced on the
// award/cut request path, not in these types).

/** One of the seven ascending league rungs (l1..l7); l7 is the mystery. */
export interface League extends DbEntity {
  rank: number // 1..7, ascending
  name: string // branded rung name; '???' while a mystery
  /** Hero sculpture for the rung card ('/leagues/lN.webp' or R2 key). */
  trophyAsset: string | null
  /** Flat enamel badge for small sizes; null falls back to trophyAsset. */
  badgeAsset: string | null
  /** True for a locked "coming soon" rung (l7) until it is revealed. */
  isMystery: boolean
  promoteCount: number // top N of a cohort promote up a rung
  relegateCount: number // bottom M relegate down a rung (0 = safe rung)
}

/**
 * A league instance for one ISO week (one global cohort per league/week at
 * launch). Immutable once minted, so it carries `createdAt` but no
 * `updatedAt` — hence it does not extend {@link DbEntity}.
 */
export interface LeagueCohort {
  id: string
  createdAt: string // ISO 8601
  leagueId: string
  weekStart: string // ISO Monday 00:00 UTC
}

/**
 * A user's standing in the current ISO week. Created then mutated in place as
 * points accrue, so it carries `updatedAt` but no `createdAt` — hence it does
 * not extend {@link DbEntity}. `points` resets to 0 each Monday.
 */
export interface LeagueMembership {
  id: string
  updatedAt: string // ISO 8601
  userId: string
  cohortId: string
  weekStart: string // ISO Monday 00:00 UTC
  points: number
}

/**
 * The single-row (id='default') tunable point weights. Mirrors the pure
 * calculator's config in workers/db-worker/src/league-points.ts (which omits
 * these DbEntity bookkeeping fields).
 */
export interface LeaguePointsConfig extends DbEntity {
  exerciseBase: number
  challengeBase: number
  weeklyBase: number
  scoreDivisor: number
  dailyVarietyBonus: number
  goalMetBonus: number
  streakMilestoneBonus: number
  milestoneEvery: number
  /**
   * How many scored sessions in a day still earn points. `NOT NULL DEFAULT 30`
   * since 0005_leagues, and the worker's own copy of this config has always
   * carried it — only the client type was missing it, so the admin editor
   * could not see or change the cap it was writing around.
   */
  dailyScoredSessionCap: number
}

// ── Shared Content ──────────────────────────────────────────────

export interface SharedMelody extends DbEntity {
  userId: string
  melodyId: string
  melodyName: string
  author: string
  tags: string[]
  itemsJson: string // serialized MelodyItem[]
  isPublic: boolean
}

export interface SharedSession extends DbEntity {
  userId: string
  sessionId: string
  sessionName: string
  author: string
  score: number
  accuracy: number
  resultsJson: string // serialized results array
  isPublic: boolean
}

// ── Feature Flags ───────────────────────────────────────────────

export interface FeatureFlag extends DbEntity {
  key: string
  value: boolean
}

// ── User Settings (cloud-synced when signed in) ─────────────────

export interface UserSetting extends DbEntity {
  userId: string
  key: string
  value: string // JSON-serialized
}

// ── Follows (social graph for the Friends leaderboard) ──────────

export interface Follow extends DbEntity {
  userId: string
  followedUserId: string
  /**
   * Whether the other side agreed. Server-written: the only route to
   * 'accepted' is `POST /api/friends/accept` or a redeemed friend code —
   * see workers/db-worker/src/friends.ts. Optional because rows written
   * before the column existed have none, and those were never agreed to.
   */
  status?: 'pending' | 'accepted'
}

// ── Melody Library (entity types ready for future migration) ────

export interface MelodyRecord extends DbEntity {
  name: string
  author?: string
  bpm: number
  key: string
  scaleType: string
  octave: number
  playCount: number
  lastPlayed?: number
  itemsJson: string // serialized MelodyItem[]
  tags?: string
  notes?: string
  isDeleted: boolean
}

export interface SessionTemplate extends DbEntity {
  name: string
  author?: string
  difficulty?: string
  category?: string
  description?: string
  itemsJson: string // serialized SessionItem[]
  deletable: boolean
  lastPlayed?: number
  isDeleted: boolean
}

export interface PlaylistRecord extends DbEntity {
  name: string
  description?: string
  melodyIds: string // JSON array of melody IDs
}

// ── Piano Projects (device-local canonical project library) ────────

/** Indexed wrapper around a structured-cloneable, feature-owned project. */
export interface PianoProjectRecord<TProject = unknown> extends DbEntity {
  sourceKind: string
  sourceHash: string
  project: TProject
}

/** Atomic completion marker for one non-destructive legacy project import. */
export interface PianoProjectMigrationRecord extends DbEntity {
  migrationKey: string
  projectId: string
  sourceHash: string
  completedAt: string
}

// ── Room songs (device-local songs of the phone's Piano and Guitar rooms) ──

/** One song of one room. `sourceKey` says which file it came from. */
export interface RoomSongRecord<TSong = unknown> extends DbEntity {
  room: string
  sourceKey: string
  openedAt: string
  song: TSong
}

/** One song of the Guitar page's old list that a room has taken over. */
export type RoomSongTakenRecord = DbEntity

/** One finished run. `lane` is the part and the hands it was played with. */
export interface RoomRunRecord<TRun = unknown> extends DbEntity {
  songId: string
  lane: string
  endedAt: string
  run: TRun
}

// ── Drum Projects (device-local authored state and take summaries) ────────

/** Indexed wrapper around one validated, portable Drum Night project. */
export interface DrumProjectRecord<TProject = unknown> extends DbEntity {
  sourceKind: string
  sourceRef: string
  project: TProject
}

/** Indexed wrapper around one validated, scalar-only completed take. */
export interface DrumTakeSummaryRecord<TSummary = unknown> extends DbEntity {
  projectId: string
  completedAt: string
  summary: TSummary
}

// ── Song manifests: the library without the audio ────────────────

/** The quality the audio behind a manifest was last shared at. */
export type SongAudioQuality = 'lossless' | 'portable-192' | 'portable-128'

/**
 * One song a person has, small enough to sync.
 *
 * The stems stay on the device that made them -- this is the LIST, so a
 * phone signing in can show the whole library with everything greyed out
 * until its audio arrives. See docs/plans/device-sync.md.
 *
 * Identified by `fileHash` rather than by session id: the hash is the same
 * song everywhere, while a session id is one device's record of having
 * separated it.
 */
export interface SongManifest extends DbEntity {
  userId: string
  /** SHA-256 of the original file. Unique per user (see migration 0025). */
  fileHash: string
  /** What the library shows -- today, the uploaded file's name. */
  title: string
  /** Nullable in D1 (`0025_song_manifests`), so `| null` — a song with no stem
      durations is written absent here and read back as `null`. Comparing the
      two spellings of empty with `===` is what made every such song look
      changed on every load; see `unset` in song-manifest-service. */
  durationSec?: number | null
  /**
   * A song separated on a device is lossless there. Anything that arrived
   * as a portable bundle says so, so the library can mark it a reduced
   * copy instead of letting a singer conclude the separation is broken.
   */
  quality: SongAudioQuality
  /** JSON `Record<string, { bytes?: number }>` -- which stems, how big.
      Nullable in D1 for the same reason as `durationSec`. */
  stemsJson?: string | null
  hasLyrics?: boolean
}

// ── UVR Sessions & Stem Blobs ────────────────────────────────────

export interface UvrSessionRecord extends DbEntity {
  appSessionId: string // matches UvrSession.sessionId from app-store
  userId: string
  /** RunPod job session id (`rp_<tier>_<jobId>`) for server-mode jobs. Kept
   *  so a reload can re-attach to an in-flight job and re-fetch its stems
   *  (RunPod result ~30 min; R2 stems ~24 h) instead of orphaning it and
   *  re-charging a fresh separation. Absent for local (on-device) jobs. */
  apiSessionId?: string
  status: string // 'idle' | 'uploading' | 'processing' | 'completed' | 'error' | 'cancelled' | 'interrupted'
  progress: number
  indeterminate?: boolean
  fileHash?: string // SHA-256 hex digest of the original file
  /** What this device's copy of the audio is: absent or 'lossless' for a
   *  session separated here, a portable tier for one that arrived as a
   *  bundle. The library and the cloud song list both read this. */
  audioQuality?: SongAudioQuality
  originalFileName: string
  originalFileSize: number
  originalFileType: string
  /** The artist and title inside the original file, kept where the file
   *  itself is not (the phone deletes it once the song is separated). */
  originalFileTags?: { artist?: string; title?: string }
  processingMode: string // 'server' | 'local'
  provider?: string
  numChunks?: number
  processingTime?: number
  /** Wall-clock ms of the instrumental-split second pass (drums/bass/…). */
  splitTime?: number
  /** RunPod session id of an IN-FLIGHT instrumental split — persisted
   *  before polling (like apiSessionId for the main separation) so a
   *  reload re-attaches instead of orphaning the paid job. Cleared when
   *  the split settles. */
  splitApiSessionId?: string
  error?: string
  vocalStemId?: string // FK -> uvrStemBlobs.id
  instrumentalStemId?: string
  originalFileBlobId?: string // FK -> uvrStemBlobs.id
  /** JSON-serialized Record<string, { duration?: number; size?: number }> */
  stemMetaJson?: string
  /** Timestamp from the original UvrSession.createdAt (epoch ms) */
  appCreatedAt?: number
  /** Optional group assignment */
  groupId?: string
}

/** Every stem a blob row can hold. 'original' is the uploaded source file;
 *  the part stems (drums/bass/guitar/piano/other) come from splitting the
 *  instrumental. Dexie indexes stemType as a plain index, so widening this
 *  union needs no schema migration. */
export type UvrStemType =
  | 'vocal'
  | 'instrumental'
  | 'original'
  | 'drums'
  | 'bass'
  | 'guitar'
  | 'piano'
  | 'other'

export interface UvrStemBlob extends DbEntity {
  sessionId: string // matches UvrSession.sessionId from app-store
  stemType: UvrStemType
  /** Stem this one was derived from — 'instrumental' for the part stems
   *  produced by splitting it into drums/bass/guitar/other. */
  derivedFrom?: UvrStemType
  /** Server registry model that produced it (e.g. 'demucs-6s'). */
  producedBy?: string
  mimeType: string // 'audio/wav' | 'audio/mpeg'
  /** Binary audio. Rows written before the Blob migration hold an
   *  ArrayBuffer; newer rows hold a Blob (lazy handle — read through
   *  src/db/stem-blob-data.ts, never assume one shape). Not indexed, so the
   *  two shapes coexist without a schema version bump. */
  data: ArrayBuffer | Blob
  size: number // byte size
  fileName: string
}

export interface UvrStemFingerprint extends DbEntity {
  sessionId: string // matches UvrSession.sessionId
  fingerprintJson: string // JSON-serialized MelodyFingerprint
}

export interface SessionGroupRecord extends DbEntity {
  name: string
  sessionIds: string[] // ordered list of UvrSession.sessionId values
}

/** One entry in a karaoke playlist — either a single session or a whole group. */
export interface KaraokePlaylistItem {
  id: string
  kind: 'session' | 'group'
  /** UvrSession.sessionId (kind==='session') | SessionGroupRecord.id (kind==='group') */
  refId: string
  /** "Who will do this song" — shown in the overlay/header/scoreboard. */
  singerName?: string
  /** Shuffle the order of sessions within the group when played. */
  shuffleWithinGroup?: boolean
  /**
   * This singer's preferred vocal-stem level (0–1), pre-applied to every song
   * of this entry before it starts. Unset = the stage's default vocal mix.
   */
  vocalVolume?: number
  /**
   * This singer's key for every song of this entry, in semitones (−6..+6).
   * Unset = each song's own remembered key. Overrides it when set, 0 included.
   */
  keyShift?: number
}

/** A saved, reusable karaoke set list built from sessions and/or groups. */
export interface KaraokePlaylistRecord extends DbEntity {
  name: string
  items: KaraokePlaylistItem[] // ordered
  /** Shuffle the top-level item order on play (in round-robin, re-shuffles the
   *  group turn order each round). */
  shuffleOrder?: boolean
  /**
   * Playback order:
   * - 'sequential' (default): play each group/song fully, in order.
   * - 'roundRobin': take one song per group per round (turn-based), until all
   *   songs are played. Standalone sessions count as a one-song group.
   */
  playMode?: 'sequential' | 'roundRobin'
}

export interface UvrSessionLyrics extends DbEntity {
  sessionId: string // matches UvrSession.sessionId
  text: string
  format: 'txt' | 'lrc'
  filename: string
  /** JSON-serialized WordTimingsMap */
  wordTimingsJson?: string
  originalText?: string
  /** JSON-serialized LyricsBlock[] */
  blocksJson?: string
  /** JSON-serialized BlockInstancesMap */
  blockInstancesJson?: string
  fontSize?: number
  /** JSON-serialized LyricsVersion[] — the named mappings (Original / Edited
   *  / Auto-sync / Tapped). Absent on legacy rows; migrated on load. */
  versionsJson?: string
  /** Active version's kind (LyricsVersionKind). */
  activeVersionKind?: string
  /** The singer said no to timing these lyrics from the song's notes. */
  autoTimeDeclined?: boolean
  /** JSON-serialized LyricsData: the lyrics the song had before these, one tap
   *  away. Non-indexed, so no Dexie schema bump is required. */
  earlierJson?: string
}

export interface OfflinePitchAnalysisRecord extends DbEntity {
  fileHash: string
  analysisResultsJson: string
  lrcLinesJson: string
  segmentedNotesJson: string
  /** JSON-serialized PitchEditLayer (manual note edits). Optional for
   *  backward-compat with rows written before edit mode. Non-indexed payload,
   *  so no Dexie schema bump is required. */
  editLayerJson?: string
  /** JSON-serialized KeyRegion[] — detected per-region keys for the vocal. */
  keyRegionsJson?: string
  /** JSON-serialized SongTempoRecord: the song's estimated and typed tempo.
   *  Non-indexed payload, absent on rows written before it. */
  tempoJson?: string
}

export interface WhisperTranscriptionRecord extends DbEntity {
  sessionId: string
  /** JSON-serialized WhisperSegment[] */
  segmentsJson: string
  /** Number of segments for quick stats */
  segmentCount: number
}

// ── Onboarding Survey ─────────────────────────────────────────

/**
 * One thing a singer DID, appended and never edited.
 *
 * The profile can already describe scores — sessionRecords carries them.
 * It cannot describe an act that leaves no practice session behind:
 * making a playlist, finishing one start to finish, separating stems.
 * That is what this is for, and only that. Anything derivable from
 * sessionRecords stays derived from it, so there is one source of truth
 * per question.
 *
 * Deliberately not mirrorEvents: that table is the growth funnel, keyed
 * by device rather than person and read from the ops console. The two
 * answer different questions and must not be collapsed.
 */
export type UserActivityKind =
  | 'playlist_created'
  | 'playlist_completed'
  | 'song_completed'
  | 'stems_separated'
  | 'melody_created'
  | 'ascent_week_completed'
  /** A karaoke run sung with the mic on and scored (StemMixer). Singing
   *  leaves no sessionRecords row, so without this a karaoke singer's day
   *  counted as inactive. */
  | 'karaoke_scored'

export interface UserActivity extends DbEntity {
  userId: string
  kind: UserActivityKind
  /** What was acted on. Not a foreign key — deleting a playlist does not
   *  un-make the act of having made it. */
  refId?: string | null
  /** Per-kind detail (song count, duration). Never queried structurally. */
  metaJson?: string | null
  /** When it happened, which is not always when it synced. */
  at: string
}

export interface UserSurveyResponse extends DbEntity {
  userId: string
  /** JSON: a SurveyAnswers or a PlanResponseV1, both in src/db/services/survey-service.ts */
  answersJson: string
  submittedAt: string
}
