// ============================================================
// Practice lists: the runs, readings, Index runs and ratings that follow the account
// ============================================================
//
// Four keys the phone already keeps sync as settings rows, one row a key a
// singer: the exercise history, and with the Ear Lab with Merc its
// threshold readings, its Mercury Index runs and its drill ratings. They are
// progress, not preferences: a pull merges the device's copy with the
// account's (MERGE_ON_PULL, settings-progress.ts) and the account learns the
// result, so a run on one phone is never lost to another phone's newer copy.
//
// A list is a union of its entries by merge key, newest first, cut to the
// cap the store itself keeps. The merge drops nothing the store reads back:
// an entry with a null where a NaN was stored, or one without a merge key,
// stays, and so does a run the phone stored twice. Only the cap cuts, as
// the store's own next write would. A side the store cannot read as a list
// gives way to the other. A side that already holds the union comes back as
// its own string, so nothing is rewritten.
//
// Ratings are a map, not a list: per drill, the rating with more answers
// behind it (`attempts`, which every answer adds one to) stands, and on a
// tie the account's stays, since the singer's other phones already have it.
//
// The stored shapes do not change, and there is no format marker. These
// keys reach the account only from builds that know them, and each list is
// a bare JSON array, as every build has written it. A later format tells
// itself apart by an additive field its own writer adds; a marker written
// now would say nothing an absent one does not. The resolvers below are
// also the parsers a later move to rows per entry can reuse.
//
// Here in lib, with no store imports, because the settings sync (src/db)
// names the merges and the core bundle must not pull the stores in.

/** The completed-run log (`exercise-history-store.ts`). */
export const EXERCISE_HISTORY_KEY = 'mercurypitch_exercise_history'
/** The Ear Lab's threshold readings (`ear-lab-store.ts`). */
export const EAR_READINGS_KEY = 'mercurypitch_ear_readings'
/** The Ear Lab's Mercury Index runs (`ear-lab-store.ts`). */
export const EAR_CALIBRATIONS_KEY = 'mercurypitch_ear_calibrations'
/** The Ear Lab's per-drill ratings (`ear-lab-store.ts`). */
export const EAR_RATINGS_KEY = 'mercurypitch_ear_ratings'

/** How many runs the history keeps: the newest. */
export const EXERCISE_HISTORY_KEPT = 100
/** How many threshold readings the Ear Lab keeps: the newest. */
export const EAR_READINGS_KEPT = 300
/** How many Index runs the Ear Lab keeps: the newest. */
export const EAR_CALIBRATIONS_KEPT = 120

/**
 * The push ceiling for these keys. A whole list travels on every save, so
 * the 8 KiB a preference gets would stop a history after about 33 runs.
 * A full list measures 14 to 36 KB; the worker takes 256 KiB a write.
 */
export const PRACTICE_LIST_CEILING = 64 * 1024

type FieldKind = 'string' | 'number'

/** How one list is kept: its cap, its time field and its merge key. */
export interface PracticeListSpec {
  readonly kept: number
  /** The entry's time in epoch milliseconds: the list is newest first. */
  readonly time: string
  /** The fields that say which entry it is, the merge key. */
  readonly identity: readonly (readonly [field: string, kind: FieldKind])[]
}

/** Runs: by type and finish time. */
export const EXERCISE_HISTORY_LIST: PracticeListSpec = {
  kept: EXERCISE_HISTORY_KEPT,
  time: 'completedAt',
  identity: [
    ['type', 'string'],
    ['completedAt', 'number'],
  ],
}

/** Readings: by drill, source and time. */
export const EAR_READINGS_LIST: PracticeListSpec = {
  kept: EAR_READINGS_KEPT,
  time: 'at',
  identity: [
    ['drillId', 'string'],
    ['source', 'string'],
    ['at', 'number'],
  ],
}

/** Index runs: by time. */
export const EAR_CALIBRATIONS_LIST: PracticeListSpec = {
  kept: EAR_CALIBRATIONS_KEPT,
  time: 'at',
  identity: [['at', 'number']],
}

/** A stored list as the stores read it: any JSON array, else null. */
export function readPracticeList(raw: string | null): unknown[] | null {
  if (raw === null) return null
  try {
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : null
  } catch {
    return null
  }
}

function fieldOf(entry: unknown, field: string): unknown {
  return typeof entry === 'object' && entry !== null
    ? (entry as Record<string, unknown>)[field]
    : undefined
}

function fits(value: unknown, kind: FieldKind): boolean {
  return kind === 'string'
    ? typeof value === 'string'
    : typeof value === 'number' && Number.isFinite(value)
}

/**
 * Which entry this is: its merge key, or its whole text when it has no
 * usable one. Two different entries without a key both stay.
 */
export function practiceEntryKey(
  spec: PracticeListSpec,
  entry: unknown,
): string {
  const parts = spec.identity.map(([field, kind]) => {
    const value = fieldOf(entry, field)
    return fits(value, kind) ? value : undefined
  })
  return parts.every((part) => part !== undefined)
    ? JSON.stringify(parts)
    : `raw:${JSON.stringify(entry)}`
}

function timeOf(spec: PracticeListSpec, entry: unknown): number | null {
  const value = fieldOf(entry, spec.time)
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

function byKey(
  spec: PracticeListSpec,
  entries: unknown[],
): Map<string, unknown[]> {
  const groups = new Map<string, unknown[]>()
  for (const entry of entries) {
    const key = practiceEntryKey(spec, entry)
    const group = groups.get(key)
    if (group === undefined) groups.set(key, [entry])
    else group.push(entry)
  }
  return groups
}

type Side = 'local' | 'cloud' | 'both'

interface Picked {
  key: string
  time: number | null
  entries: unknown[]
  side: Side
}

/**
 * Newest first. An entry without a time goes after the dated ones, so the
 * cap takes it first, as it would take the oldest. Ties by key, so both
 * phones come to the same order.
 */
function newestFirst(a: Picked, b: Picked): number {
  if (a.time !== b.time) {
    if (a.time === null) return 1
    if (b.time === null) return -1
    return b.time - a.time
  }
  return a.key < b.key ? -1 : a.key > b.key ? 1 : 0
}

/**
 * The settings pull's resolver for one list (MERGE_ON_PULL): the device's
 * and the account's raw values in, the one both should hold out. Every
 * entry of either side by merge key, newest first, the newest `kept`.
 * Where both hold an entry, the side holding more copies keeps them, and
 * on a tie the account's stand.
 */
export function mergePracticeLists(
  spec: PracticeListSpec,
  local: string | null,
  cloud: string,
): string {
  const mine = readPracticeList(local)
  const theirs = readPracticeList(cloud)
  if (mine === null || local === null) return cloud
  if (theirs === null) return local
  const kept = pickGroups(spec, byKey(spec, mine), byKey(spec, theirs))
    .sort(newestFirst)
    .flatMap((group) =>
      group.entries.map((entry) => ({ entry, side: group.side })),
    )
    .slice(0, spec.kept)
  const sides = kept.map((one) => one.side)
  if (kept.length === theirs.length && noneOnlyFrom(sides, 'local'))
    return cloud
  if (kept.length === mine.length && noneOnlyFrom(sides, 'cloud')) return local
  return JSON.stringify(kept.map((one) => one.entry))
}

/** Every merge key of either side once, with the copies that stand. */
function pickGroups(
  spec: PracticeListSpec,
  ours: Map<string, unknown[]>,
  account: Map<string, unknown[]>,
): Picked[] {
  const picked: Picked[] = []
  for (const [key, entries] of account) {
    const own = ours.get(key)
    const time = timeOf(spec, entries[0])
    if (own !== undefined && own.length > entries.length) {
      picked.push({ key, time, entries: own, side: 'local' })
    } else {
      const side = sameText(own, entries) ? 'both' : 'cloud'
      picked.push({ key, time, entries, side })
    }
  }
  for (const [key, entries] of ours) {
    if (account.has(key)) continue
    picked.push({ key, time: timeOf(spec, entries[0]), entries, side: 'local' })
  }
  return picked
}

/** True when no part of a merge came only from `side`: the other side
 *  already holds the result, and its own string can stand. */
function noneOnlyFrom(
  sides: readonly Side[],
  side: 'local' | 'cloud',
): boolean {
  return sides.every((one) => one !== side)
}

/** Held on this side, as the same text as the other side's. */
function sameText(own: unknown, theirs: unknown): boolean {
  return own !== undefined && JSON.stringify(own) === JSON.stringify(theirs)
}

/** The run list's resolver: by type and finish time, the newest 100. */
export function mergeExerciseHistoryOnPull(
  local: string | null,
  cloud: string,
): string {
  return mergePracticeLists(EXERCISE_HISTORY_LIST, local, cloud)
}

/** The readings' resolver: by drill, source and time, the newest 300. */
export function mergeEarReadingsOnPull(
  local: string | null,
  cloud: string,
): string {
  return mergePracticeLists(EAR_READINGS_LIST, local, cloud)
}

/** The Index runs' resolver: by time, the newest 120. */
export function mergeEarCalibrationsOnPull(
  local: string | null,
  cloud: string,
): string {
  return mergePracticeLists(EAR_CALIBRATIONS_LIST, local, cloud)
}

/** Stored ratings as the store reads them: a JSON object, else null. */
function readRatings(raw: string | null): Record<string, unknown> | null {
  if (raw === null) return null
  try {
    const parsed: unknown = JSON.parse(raw)
    return typeof parsed === 'object' &&
      parsed !== null &&
      !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null
  } catch {
    return null
  }
}

/** The answers behind a rating; -1 for one that does not count them. */
function answersBehind(rating: unknown): number {
  const attempts = fieldOf(rating, 'attempts')
  return typeof attempts === 'number' && Number.isFinite(attempts)
    ? attempts
    : -1
}

/**
 * The ratings' resolver (MERGE_ON_PULL): per drill, the rating with more
 * answers behind it, the account's on a tie. A drill only one side has
 * stays. A side the store cannot read gives way to the other.
 */
export function mergeEarRatingsOnPull(
  local: string | null,
  cloud: string,
): string {
  const mine = readRatings(local)
  const theirs = readRatings(cloud)
  if (mine === null || local === null) return cloud
  if (theirs === null) return local
  // No prototype, so a drill id is only ever a drill id.
  const merged = Object.create(null) as Record<string, unknown>
  const sides: Side[] = []
  for (const [drill, rating] of Object.entries(theirs)) {
    const own = Object.hasOwn(mine, drill) ? mine[drill] : undefined
    const side = ratingSide(own, rating)
    merged[drill] = side === 'local' ? own : rating
    sides.push(side)
  }
  for (const [drill, rating] of Object.entries(mine)) {
    if (Object.hasOwn(theirs, drill)) continue
    merged[drill] = rating
    sides.push('local')
  }
  if (noneOnlyFrom(sides, 'local')) return cloud
  if (noneOnlyFrom(sides, 'cloud')) return local
  return JSON.stringify(merged)
}

/** Which rating stands for one drill: the one with more answers behind
 *  it, the account's on a tie ('both' when the two are the same). */
function ratingSide(own: unknown, theirs: unknown): Side {
  if (own !== undefined && answersBehind(own) > answersBehind(theirs))
    return 'local'
  return sameText(own, theirs) ? 'both' : 'cloud'
}
