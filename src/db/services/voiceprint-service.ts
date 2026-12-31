// ============================================================
// Voiceprint Service — the thing an account keeps
// ============================================================
//
// A voiceprint is a singer's measured voice at one moment: range,
// accuracy, steadiness, and the legend their range overlaps with.
//
// Anonymous visitors get theirs in localStorage, capped — which means
// it dies with the browser, the device, or a cache clear. That is the
// honest default, and it is exactly what signing in fixes: the cloud
// copy is uncapped, follows them across devices, and turns a one-off
// novelty into a timeline they can watch move.
//
// Derived numbers only. No audio, and no pitch frames — the trace
// belongs to the take that drew it, and storing it here would turn a
// small row into an unbounded one.
//
// Every path degrades to local-only: no API configured, signed out, or
// a failed request all still keep the voiceprint on the device.

import type { Voiceprint, VoiceprintSource } from '@/db/entities'
import { hasUpgradedAccount, hasValidToken, takeGoogleAccountCreated, } from '@/db/services/auth-service'
import type { VoiceprintHint } from '@/db/services/signup-context'
import { getDeviceId, getUserId } from '@/db/services/user-service'
import type { DatabaseAdapter } from '@/db/types'
import { API_BASE_URL } from '@/lib/defaults'
import type { MirrorSummary } from '@/lib/mirror/metrics'

/**
 * The database comes with the first call that needs it. Only an account's copy
 * of a voiceprint lives there, while Voice Mirror imports this file: a static
 * import put Dexie and the adapters, 30% of the page, in front of visitors who
 * have no account. Every caller is inside a `try`, so a fetch that fails is
 * one more failed upload or read, and the device keeps the voiceprint.
 */
const getDb = async (): Promise<DatabaseAdapter> =>
  (await import('@/db')).getDb()

const STORAGE_KEY = 'mercurypitch.voiceprints.v1'

/**
 * Local history is capped; the cloud copy is not. Twelve matches the
 * Voice Mirror's take cap and fits comfortably in the storage budget.
 */
export const LOCAL_CAP = 12

export interface VoiceprintRecord {
  /** Stable id so a local take can be de-duplicated after it syncs. */
  id: string
  summary: MirrorSummary
  twin: string | null
  source: VoiceprintSource
  takenAt: string
  /**
   * Who made this take on this device: the signed-in user's id, or
   * `'anonymous'` when nobody was signed in. Absent on records from
   * before tagging existed — treated as `'anonymous'`. Device-side
   * only; never sent to the cloud (cloud rows are keyed by userId).
   *
   * This is what keeps a shared PC honest: one singer's takes never
   * silently upload into the next singer's account (owner decision D2,
   * 2026-08-01 — see docs/specs/voiceprints.ears.md §4).
   */
  madeBy?: string
}

/** Tag value for takes made with nobody signed in. */
export const MADE_ANONYMOUSLY = 'anonymous'

/** The identity a record was made under, with legacy records anonymous. */
export function recordMadeBy(record: VoiceprintRecord): string {
  return record.madeBy ?? MADE_ANONYMOUSLY
}

// ── Local ────────────────────────────────────────────────────────

export function loadLocalVoiceprints(): VoiceprintRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw === null) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(isVoiceprintRecord)
  } catch {
    return []
  }
}

function isVoiceprintRecord(value: unknown): value is VoiceprintRecord {
  if (typeof value !== 'object' || value === null) return false
  const record = value as Partial<VoiceprintRecord>
  return (
    typeof record.id === 'string' &&
    typeof record.takenAt === 'string' &&
    typeof record.summary === 'object' &&
    record.summary !== null
  )
}

function writeLocal(records: readonly VoiceprintRecord[]): void {
  try {
    // Newest first, capped. Oldest fall off — the cloud copy is where
    // the full history lives.
    const capped = [...records]
      .sort((a, b) => b.takenAt.localeCompare(a.takenAt))
      .slice(0, LOCAL_CAP)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(capped))
  } catch {
    // Storage full or blocked (private mode). The take is still shown
    // for this session; it just won't survive a reload.
  }
}

/**
 * Empty this device's own voiceprint list, and nothing else: the account's
 * copies are the account's, and a device clear never reaches them. Returns
 * how many went. For the native Storage screen's Clear.
 */
export function clearLocalVoiceprints(): number {
  const count = loadLocalVoiceprints().length
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Blocked storage holds nothing to clear.
  }
  return count
}

// ── Save ─────────────────────────────────────────────────────────

/**
 * Record a voiceprint. Always writes locally; additionally writes to
 * the account when one is signed in.
 */
export async function saveVoiceprint(input: {
  summary: MirrorSummary
  twin: string | null
  source: VoiceprintSource
  takenAt?: string
}): Promise<VoiceprintRecord> {
  const accountOwnerId = realAccountHeld() ? getUserId() : null
  const cloudOwnerId = cloudAvailable() ? getUserId() : null
  const record: VoiceprintRecord = {
    id: globalThis.crypto.randomUUID(),
    summary: input.summary,
    twin: input.twin,
    source: input.source,
    takenAt: input.takenAt ?? new Date().toISOString(),
    // A REAL account decides the tag, not merely a held token. Lazily
    // provisioned anonymous identities hold valid tokens too (see
    // auth-service's hasUpgradedAccount), and tagging with one stranded
    // the take: it matched neither MADE_ANONYMOUSLY, so it was never
    // offered for adoption, nor any account's id, so it never showed up
    // again after signing in. Not the device id either — that survives
    // sign-in/out and would make every signed-out take look like it
    // belonged to whoever signs in next.
    madeBy: accountOwnerId ?? MADE_ANONYMOUSLY,
  }

  writeLocal([record, ...loadLocalVoiceprints()])
  if (cloudOwnerId !== null) await pushToCloud([record], cloudOwnerId)
  return record
}

/** hasUpgradedAccount, guarded like cloudAvailable — a throw must never lose a save. */
function realAccountHeld(): boolean {
  try {
    return hasUpgradedAccount()
  } catch {
    return false
  }
}

function cloudAvailable(): boolean {
  // Guarded because this is called OUTSIDE the try blocks below, so a
  // throw here would escape and break a read that is supposed to fall
  // back to the local copy. "Degrades to local-only" has to be true on
  // every path, including this one.
  try {
    return API_BASE_URL != null && API_BASE_URL !== '' && hasValidToken()
  } catch {
    return false
  }
}

async function pushToCloud(
  records: readonly VoiceprintRecord[],
  expectedUserId: string,
): Promise<number> {
  if (getUserId() !== expectedUserId) return 0
  let uploaded = 0
  try {
    const db = await getDb()
    if (getUserId() !== expectedUserId) return 0
    const repo = db.getRepository<Voiceprint>('voiceprints')
    for (const record of records) {
      if (getUserId() !== expectedUserId) return uploaded
      await repo.create({
        userId: expectedUserId,
        summary: record.summary,
        twin: record.twin ?? undefined,
        source: record.source,
        takenAt: record.takenAt,
      })
      if (getUserId() !== expectedUserId) return uploaded
      uploaded += 1
    }
  } catch (err) {
    // The local copy already succeeded — a failed upload must never
    // lose the take or surface as an error at the moment of delight.
    // But stay audible: this swallow once hid a routing bug (voiceprints
    // missing from CLOUD_ENTITIES) for weeks, because a wiring failure
    // and a flaky network look identical from in here.
    console.warn('[voiceprints] upload failed; kept on this device', err)
  }
  return uploaded
}

// ── Read ─────────────────────────────────────────────────────────

/**
 * The device takes a viewer may see (REQ-VPR-007). Without a real account
 * (signed out, or holding only a lazy anonymous identity) that is every take
 * on the device, whoever made it: device data. A real account sees only the
 * takes it made; the rest wait for the adoption notice (decision D2).
 */
function visibleDeviceTakes(
  local: readonly VoiceprintRecord[],
  accountOwnerId: string | null,
): VoiceprintRecord[] {
  return accountOwnerId === null
    ? [...local]
    : local.filter((record) => recordMadeBy(record) === accountOwnerId)
}

/**
 * Every voiceprint we know about, newest first. Signed out: whatever is
 * on this device, whoever made it — device data. Signed in: the account
 * history (uncapped) merged with the device takes **made by this
 * account**; takes made anonymously or under another account stay off
 * the signed-in list until the adoption notice resolves them (owner
 * decision D2 — shared-PC accounts must not see each other's takes).
 *
 * `options.userAction`: the singer pressed Try again, so the account read
 * goes even while the API is out of reach (api-reachability.ts).
 */
export async function listVoiceprints(
  options: { userAction?: boolean } = {},
): Promise<VoiceprintRecord[]> {
  const local = loadLocalVoiceprints()
  const ownerId = getUserId()
  const onDevice = visibleDeviceTakes(local, realAccountHeld() ? ownerId : null)
  if (!cloudAvailable()) return sortNewestFirst(onDevice)

  try {
    const db = await getDb()
    if (getUserId() !== ownerId) return []
    const repo = db.getRepository<Voiceprint>('voiceprints')
    const rows = await repo.findAll({
      where: { userId: ownerId },
      userAction: options.userAction === true,
    })
    if (getUserId() !== ownerId) return []
    const remote: VoiceprintRecord[] = rows.map((row) => ({
      id: row.id,
      summary: row.summary,
      twin: row.twin ?? null,
      source: row.source,
      takenAt: row.takenAt,
    }))
    // Merge rather than replace: a take made moments ago may not have
    // reached the server yet, and it should still show.
    return sortNewestFirst(dedupeByTakenAt([...remote, ...onDevice]))
  } catch {
    return getUserId() === ownerId ? sortNewestFirst(onDevice) : []
  }
}

export interface ProgressVoiceprintRecords {
  records: VoiceprintRecord[]
  available: boolean
  complete: boolean
  totalAvailable: number | null
  /** False for anonymous/legacy device history that may span several people. */
  comparable: boolean
}

/**
 * The takes listVoiceprints shows, bounded, with explicit completeness for
 * Progress. Without a real account they are device data that may span
 * several people, so they are never compared as one singer's growth.
 */
export async function loadProgressVoiceprints(
  options: {
    pageSize?: number
    maxRecords?: number
    userAction?: boolean
  } = {},
): Promise<ProgressVoiceprintRecords> {
  const ownerId = getUserId()
  const accountOwnerId = realAccountHeld() ? ownerId : null
  const comparable = accountOwnerId !== null
  const local = loadLocalVoiceprints()
  const onDevice = visibleDeviceTakes(local, accountOwnerId)
  if (!cloudAvailable()) {
    const records = sortNewestFirst(onDevice)
    const localHistoryIsComplete = local.length < LOCAL_CAP
    return {
      records,
      available: true,
      complete: localHistoryIsComplete,
      totalAvailable: localHistoryIsComplete ? records.length : null,
      comparable,
    }
  }

  const pageSize = Math.min(1000, Math.max(1, options.pageSize ?? 500))
  const maxRecords = Math.max(pageSize, options.maxRecords ?? 5000)
  const userAction = options.userAction === true
  try {
    const db = await getDb()
    if (getUserId() !== ownerId) throw new Error('identity changed')
    const repo = db.getRepository<Voiceprint>('voiceprints')
    const where = { userId: ownerId }
    const initialTotal = await repo.count({
      where,
      throwOnError: true,
      userAction,
    })
    const target = Math.min(initialTotal, maxRecords)
    const remote: VoiceprintRecord[] = []
    const seen = new Set<string>()
    let offset = 0

    while (offset < target) {
      const requested = Math.min(pageSize, target - offset)
      const page = await repo.findAll({
        where,
        orderBy: 'takenAt',
        orderDir: 'desc',
        limit: requested,
        offset,
        throwOnError: true,
        userAction,
      })
      if (getUserId() !== ownerId) throw new Error('identity changed')
      if (page.length === 0) break
      offset += page.length
      for (const row of page) {
        if (seen.has(row.id)) continue
        seen.add(row.id)
        remote.push({
          id: row.id,
          summary: row.summary,
          twin: row.twin ?? null,
          source: row.source,
          takenAt: row.takenAt,
        })
      }
      if (page.length < requested) break
    }

    const finalTotal = await repo.count({
      where,
      throwOnError: true,
      userAction,
    })
    if (getUserId() !== ownerId) throw new Error('identity changed')
    const complete =
      initialTotal === finalTotal &&
      initialTotal <= maxRecords &&
      remote.length === initialTotal
    const records = sortNewestFirst(dedupeByTakenAt([...remote, ...onDevice]))
    const totalAvailable =
      finalTotal >= remote.length
        ? complete
          ? records.length
          : finalTotal
        : null
    return {
      records,
      available: true,
      complete,
      totalAvailable,
      comparable,
    }
  } catch {
    return {
      records: sortNewestFirst(onDevice),
      // Local account-tagged takes remain useful evidence, but a failed
      // audited cloud read cannot prove that this is the account's history.
      available: false,
      complete: false,
      totalAvailable: null,
      comparable,
    }
  }
}

/** The most recent voiceprint, or null. */
export async function latestVoiceprint(): Promise<VoiceprintRecord | null> {
  return (await listVoiceprints())[0] ?? null
}

function sortNewestFirst(records: VoiceprintRecord[]): VoiceprintRecord[] {
  return [...records].sort((a, b) => b.takenAt.localeCompare(a.takenAt))
}

/**
 * `takenAt` is the identity across the local/cloud boundary: a synced
 * take has a different row id server-side, so keying on id would show
 * the same performance twice.
 */
function dedupeByTakenAt(records: VoiceprintRecord[]): VoiceprintRecord[] {
  const seen = new Set<string>()
  const out: VoiceprintRecord[] = []
  for (const record of records) {
    if (seen.has(record.takenAt)) continue
    seen.add(record.takenAt)
    out.push(record)
  }
  return out
}

// ── Sync ─────────────────────────────────────────────────────────

/**
 * Guards against two overlapping syncs. The auth signal can bump twice
 * in quick succession (token set, then profile fetched), and two runs
 * that both read "the server has none of these" would both upload —
 * duplicating every take the account was meant to rescue.
 */
const syncingByOwner = new Map<string, Promise<number>>()

/**
 * Upload local takes the account does not have yet. Called after
 * sign-in, so nothing a visitor made anonymously is lost by the act of
 * creating the account that was supposed to keep it.
 *
 * Returns how many were uploaded.
 */
export function syncLocalVoiceprints(): Promise<number> {
  if (!cloudAvailable()) return Promise.resolve(0)
  const ownerId = getUserId()
  const current = syncingByOwner.get(ownerId)
  if (current !== undefined) return current
  const next = runSync(ownerId).finally(() => {
    if (syncingByOwner.get(ownerId) === next) syncingByOwner.delete(ownerId)
  })
  syncingByOwner.set(ownerId, next)
  return next
}

async function runSync(ownerId: string): Promise<number> {
  if (!cloudAvailable() || getUserId() !== ownerId) return 0
  // Only takes made under THIS identity upload by themselves. Anything
  // anonymous (or from before tagging) waits for the adoption notice —
  // uploading it here is exactly the shared-PC leak D2 closes.
  const local = loadLocalVoiceprints().filter(
    (record) => recordMadeBy(record) === ownerId,
  )
  if (local.length === 0) return 0

  try {
    const db = await getDb()
    if (getUserId() !== ownerId) return 0
    const repo = db.getRepository<Voiceprint>('voiceprints')
    const rows = await repo.findAll({
      where: { userId: ownerId },
      throwOnError: true,
    })
    if (getUserId() !== ownerId) return 0
    const known = new Set(rows.map((row) => row.takenAt))
    const missing = local.filter((record) => !known.has(record.takenAt))
    if (missing.length === 0) return 0
    return await pushToCloud(missing, ownerId)
  } catch {
    return 0
  }
}

// ── Adoption (owner decision D2, 2026-08-01) ─────────────────────
//
// A signed-in account is offered the device's unclaimed takes once,
// explicitly. Accepting retags them to this account and uploads them;
// declining hides the notice for this account until a NEWER unclaimed
// take appears. Takes tagged to a different account are never offered —
// their owner sees them by signing in, and everyone sees them signed out.

const ADOPT_DECLINE_KEY = 'mercurypitch.voiceprints.adoptDecline.v1'

/**
 * Device takes the signed-in account could adopt: made signed-out, or made
 * under this device's own anonymous identity.
 *
 * The second case is the repair. Until 2026-08-02 a take made while an
 * anonymous token was held got tagged with that identity's id — which is
 * the device id — so it belonged to nobody reachable and vanished the
 * moment a real account signed in. Offering it is safe: the device id is
 * per-browser, never another person's account, and adoption stays
 * prompt-gated exactly like a signed-out take (decision D2).
 *
 * When the account was an in-place upgrade of this device its id IS the
 * device id, so those takes are already the account's own — excluded here
 * rather than offered back to their owner.
 */
export function listAdoptableVoiceprints(): VoiceprintRecord[] {
  if (!cloudAvailable()) return []
  const me = getUserId()
  const device = getDeviceId()
  return sortNewestFirst(
    loadLocalVoiceprints().filter((record) => {
      const madeBy = recordMadeBy(record)
      if (madeBy === MADE_ANONYMOUSLY) return true
      return device !== '' && madeBy === device && madeBy !== me
    }),
  )
}

/**
 * The hint a sign-up sends so the new account's first mail can name its twin
 * (VoiceprintHint in signup-context.ts): the newest take that creating the
 * account will adopt, which listAdoptableVoiceprints describes, with a twin
 * and a measured range. Undefined when a real account is already held,
 * because then nothing is adopted, or when no such take exists. Signed out,
 * this device's own anonymous identity is the one the sign-up upgrades.
 */
export function buildVoiceprintHint(): VoiceprintHint | undefined {
  if (realAccountHeld()) return undefined
  const device = getDeviceId()
  const take = sortNewestFirst(loadLocalVoiceprints()).find((record) => {
    const madeBy = recordMadeBy(record)
    const adoptable =
      madeBy === MADE_ANONYMOUSLY || (device !== '' && madeBy === device)
    return (
      adoptable &&
      record.twin !== null &&
      record.summary.lowMidi !== null &&
      record.summary.highMidi !== null
    )
  })
  if (take === undefined || take.twin === null) return undefined
  const { lowMidi, highMidi, accuracy, steadiness } = take.summary
  if (lowMidi === null || highMidi === null) return undefined
  return {
    twin: take.twin,
    lowMidi,
    highMidi,
    ...(accuracy === null ? {} : { accuracy }),
    ...(steadiness === null ? {} : { steadiness }),
  }
}

function readDeclines(): Record<string, string> {
  try {
    const raw = localStorage.getItem(ADOPT_DECLINE_KEY)
    if (raw === null) return {}
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null) return {}
    return parsed as Record<string, string>
  } catch {
    return {}
  }
}

/**
 * Should the "keep these on this account?" notice show right now?
 * True while adoptable takes exist that are newer than this account's
 * last "Not now".
 */
export function adoptionNoticeDue(): boolean {
  const adoptable = listAdoptableVoiceprints()
  if (adoptable.length === 0) return false
  const declinedUpTo = readDeclines()[getUserId()]
  if (declinedUpTo === undefined) return true
  return adoptable.some((record) => record.takenAt > declinedUpTo)
}

/** "Not now": quiet for this account until a newer unclaimed take exists. */
export function declineAdoption(): void {
  const newest = listAdoptableVoiceprints()[0]
  if (newest === undefined) return
  try {
    localStorage.setItem(
      ADOPT_DECLINE_KEY,
      JSON.stringify({ ...readDeclines(), [getUserId()]: newest.takenAt }),
    )
  } catch {
    // Blocked storage: the notice may reappear next visit — acceptable.
  }
}

/**
 * Adopt the device's unclaimed takes into the signed-in account: retag
 * locally, then upload. Returns how many were adopted.
 */
export async function adoptDeviceVoiceprints(): Promise<number> {
  if (!cloudAvailable()) return 0
  const me = getUserId()
  // Don't interleave with an in-flight auto-sync: both read the cloud
  // list before pushing, and an overlap could upload a take twice.
  const syncing = syncingByOwner.get(me)
  if (syncing !== undefined) await syncing
  if (getUserId() !== me) return 0
  const adoptable = listAdoptableVoiceprints()
  if (adoptable.length === 0) return 0
  const adopting = new Set(adoptable.map((record) => record.id))
  // Retag FIRST: even if the upload below fails, the takes are now
  // own-tagged and the next ordinary sync carries them up.
  writeLocal(
    loadLocalVoiceprints().map((record) =>
      adopting.has(record.id) ? { ...record, madeBy: me } : record,
    ),
  )
  try {
    const db = await getDb()
    if (getUserId() !== me) return 0
    const repo = db.getRepository<Voiceprint>('voiceprints')
    const rows = await repo.findAll({
      where: { userId: me },
      throwOnError: true,
    })
    if (getUserId() !== me) return 0
    const known = new Set(rows.map((row) => row.takenAt))
    await pushToCloud(
      adoptable.filter((r) => !known.has(r.takenAt)),
      me,
    )
  } catch {
    // Covered by the retag-first note above.
  }
  return adoptable.length
}

/**
 * Adopt this device's unclaimed takes when the Google redirect that just
 * landed CREATED the account — the Google half of REQ-VPR-014.
 *
 * The password path adopts inline in AuthModal, because `registerWithPassword`
 * resolving IS the proof an account was made. Google cannot do that: one
 * button both registers and signs in, and which one happened is only known
 * server-side. So the proof arrives as `gauth_new=1` on the return fragment
 * and is read here.
 *
 * Consent is account CREATION, exactly as on the password path — not being
 * inside the onboarding flow. A visitor who measured a voiceprint in the
 * Voice Mirror and then made their first account from Settings has given the
 * same consent as one who did it at the keep beat, and the shipped password
 * branch has always treated those alike. Signing in to an account that
 * already existed still adopts nothing: `isNew` is false for a returning
 * Google user and for the verified-email auto-link, so both stay behind the
 * Settings notice.
 *
 * Never rejects — every path inside `adoptDeviceVoiceprints` already swallows
 * its own failures, and a floating promise at app boot must not become an
 * unhandled rejection.
 */
export async function adoptAfterGoogleSignup(): Promise<number> {
  if (!takeGoogleAccountCreated()) return 0
  try {
    return await adoptDeviceVoiceprints()
  } catch {
    // Retag-first means a failure here still leaves the takes own-tagged
    // for the next ordinary sync.
    return 0
  }
}
