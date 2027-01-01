// ============================================================
// UVR Store — stem separation: settings, job status, and session records
// ============================================================
//
// Covers both processing modes: `local` (ONNX in-browser, WebGPU when
// available) and `server` (RunPod GPU, billed in credits). A server run is
// resumable -- the apiSessionId is persisted so a page reload re-attaches to
// the in-flight job instead of paying for it twice.
//
// Separated stems and their session/group records live in IndexedDB via
// @/db/services/uvr-service; this store holds the reactive view plus the
// delete cascades. Deleting a session must also clear its lyrics and
// transcription rows, which is why those services are imported here.

import { batch, createEffect, createRoot, createSignal, untrack, } from 'solid-js'
import type { SessionGroupRecord, UvrSessionRecord } from '@/db'
import { getDb } from '@/db'
import { durableWrite } from '@/db/durable-write'
import type { SongAudioQuality } from '@/db/entities'
import { getUserId } from '@/db/seed'
import { accountHeld, currentAccountId } from '@/db/services/auth-service'
import { fetchBillingMe } from '@/db/services/billing-service'
import { deleteAllLyricsFromDb } from '@/db/services/lyrics-db-service'
import { songIsGone } from '@/db/services/split-parts-service'
import { recordActivity } from '@/db/services/user-activity-service'
import { deleteAllUvrSessionsFromDb, deleteImportedUvrSessionDataStrict, deleteSessionGroupFromDb, sessionHasPlayableStems, sessionStemPresence, } from '@/db/services/uvr-service'
import { deleteAllTranscriptionsFromDb } from '@/db/services/whisper-transcription-db-service'
import { IS_DEV } from '@/lib/defaults'
import { isExampleSession } from '@/lib/example-session'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import type { AudioTags } from '@/lib/song-name/audio-tags'
import { splitsHere } from '@/lib/splits-here'
import type { UvrDeleteNotice } from '@/lib/uvr-session-sync'
import { broadcastUvrDeleteNotice, onUvrDeleteNotice, } from '@/lib/uvr-session-sync'
import { balanceVersion } from '@/stores/billing-store'
import { showNotification } from '@/stores/notifications-store'

// ── UVR (Vocal Separation) ─────────────────────────────────────
//
// The separation-mode/intensity/smoothing settings block that used to live
// here is gone: its only reader was app-store's applyUvrSettings, which
// nothing ever called, and the panel that wrote it (UvrSettings.tsx) exposed
// four controls that therefore did nothing. The real, honoured preferences
// live in karaoke-settings-store.ts and the processing mode below.

export type UvrProcessingMode = 'server' | 'local'

// Processing mode (server vs local/browser)
//
// A mode the singer picked (Settings, the Local and Cloud buttons, a tier in
// Credits) is saved, synced between devices by Settings sync, and always
// wins. Without one, the mode follows the account: Cloud while a signed-in
// account holds credits, the sign-up gift included, and Local for everyone
// else. Before this, Local was preselected for everyone.
const PROCESSING_MODE_KEY = 'pitchperfect_uvr-processing-mode'

/** The mode the singer saved, read from storage; null when they never chose. */
function readSavedMode(): UvrProcessingMode | null {
  try {
    const saved = localStorage.getItem(PROCESSING_MODE_KEY)
    return saved === 'local' || saved === 'server' ? saved : null
  } catch {
    return null
  }
}

const [savedMode, setSavedMode] = createSignal(readSavedMode())
// Local until the balance is read: it needs no account and costs nothing.
const [defaultMode, setDefaultMode] = createSignal<UvrProcessingMode>('local')
const [defaultKnown, setDefaultKnown] = createSignal(false)
let defaultWatched = false

/** The default and its being known change together, so no reader sees one alone. */
function settleDefault(mode: UvrProcessingMode): void {
  batch(() => {
    setDefaultMode(mode)
    setDefaultKnown(true)
  })
}
let balanceCheck = 0

/**
 * Keep the default current: on sign-in, sign-out, an account switch and
 * every balance change (a finished job, a checkout return). Started by the
 * first read of the mode, so every surface that shows it gets it, and kept
 * for the page's lifetime.
 */
function watchDefaultMode(): void {
  if (defaultWatched || IS_NATIVE_BUILD) return
  defaultWatched = true
  createRoot(() => {
    createEffect(() => {
      balanceVersion()
      const check = ++balanceCheck
      if (!accountHeld()) {
        settleDefault('local')
        return
      }
      const accountId = currentAccountId()
      setDefaultKnown(false)
      // fetchBillingMe answers null instead of rejecting; null reads as no
      // credits, so an unreachable API leaves the free mode.
      void fetchBillingMe().then((me) => {
        if (check !== balanceCheck || currentAccountId() !== accountId) return
        settleDefault(me !== null && me.creditBalance > 0 ? 'server' : 'local')
      })
    })
  })
}

/** Where a song is separated: the saved choice, else the account's default. */
export function uvrProcessingMode(): UvrProcessingMode {
  // The native app separates on the server only (plan S8 §6, no Browser
  // mode). The preference is synced between devices, so a phone can hold
  // the web's "local"; it is never acted on there.
  if (IS_NATIVE_BUILD) return 'server'
  // Nor on an iPhone's browser, whatever was saved on another device.
  if (!splitsHere()) return 'server'
  watchDefaultMode()
  return savedMode() ?? defaultMode()
}

/**
 * uvrProcessingMode for code outside a reactive scope. Re-reads the saved
 * choice, which a Settings pull may have written since the page loaded.
 */
export function getUvrProcessingMode(): UvrProcessingMode {
  if (IS_NATIVE_BUILD || !splitsHere()) return 'server'
  watchDefaultMode()
  return readSavedMode() ?? untrack(defaultMode)
}

/** The singer's saved choice, or null while the mode follows the account. */
export function uvrProcessingModeChoice(): UvrProcessingMode | null {
  if (IS_NATIVE_BUILD) return 'server'
  return savedMode()
}

/**
 * Whether uvrProcessingMode is settled: a saved choice, or a default from a
 * balance that has been read. Work that belongs to one mode, such as loading
 * the on-device model, waits for it.
 */
export function uvrProcessingModeKnown(): boolean {
  if (IS_NATIVE_BUILD || !splitsHere()) return true
  watchDefaultMode()
  return savedMode() !== null || defaultKnown()
}

export function setUvrProcessingMode(mode: UvrProcessingMode): void {
  if (mode !== 'server' && (IS_NATIVE_BUILD || !splitsHere())) return
  localStorage.setItem(PROCESSING_MODE_KEY, mode)
  setSavedMode(mode)
}

/** Forget the saved choice, so the mode follows the account's credits again. */
export function clearUvrProcessingMode(): void {
  if (IS_NATIVE_BUILD) return
  try {
    localStorage.removeItem(PROCESSING_MODE_KEY)
  } catch {
    // Storage refused: this visit follows the account, the next load reads
    // the old choice again.
  }
  setSavedMode(null)
}

// Server-side separation runs a single quality — BS-RoFormer, the
// pipeline's default model. Measured 2026-07-06: better, faster AND
// cheaper than the MDX alternative on the GPU, so the Basic/HQ selector
// was removed and the per-song price collapsed to the tier base
// (1 credit). The `model` option on runUvrPipeline remains for future
// tiers (karaoke, ensemble).

// Force WebGPU override for local (browser) processing mode
function getDefaultUvrWebGpu(): boolean {
  if (typeof navigator === 'undefined') return true
  const isLinuxFirefox =
    /Firefox/i.test(navigator.userAgent) &&
    /Linux/i.test(navigator.platform || navigator.userAgent)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const uaData = (navigator as any).userAgentData
  const isMobile =
    /Android|webOS|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (/Macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1) ||
    uaData?.mobile === true
  return !(isLinuxFirefox || isMobile)
}

export function getUvrForceWebGpu(): boolean {
  const stored = localStorage.getItem('pitchperfect_uvr-force-webgpu')
  if (stored !== null) return stored === 'true'
  return getDefaultUvrWebGpu()
}

export function setUvrForceWebGpu(force: boolean): void {
  localStorage.setItem(
    'pitchperfect_uvr-force-webgpu',
    force ? 'true' : 'false',
  )
  _setUvrForceWebGpu(force)
}

export const [uvrForceWebGpu, _setUvrForceWebGpu] =
  createSignal<boolean>(getUvrForceWebGpu())

// UVR Model status (persists across tab navigation)
export type UvrModelStatus = 'unloaded' | 'loading' | 'ready' | 'error'
export const [uvrModelStatus, setUvrModelStatus] =
  createSignal<UvrModelStatus>('unloaded')
export const [uvrModelError, setUvrModelError] = createSignal('')

/** Tells the user the local separator changed course, such as leaving a
 *  graphics card that stopped answering for the CPU. */
export function showUvrModelNotice(message: string): void {
  showNotification(message, 'warning')
}

// ── UVR Session Management (Full Workflow) ─────────────────────────

/** UVR processing status */
export type UvrStatus =
  | 'idle'
  | 'uploading'
  | 'processing'
  // Stems are separated but still being written to IndexedDB. The session is
  // NOT safe to reload until this reaches 'completed' — the pipeline awaits the
  // saves before flipping it, and a beforeunload guard warns during this window.
  | 'finalizing'
  | 'completed'
  | 'error'
  | 'cancelled'
  // An in-progress job whose client polling was lost to a reload. Set by
  // reconcileInterruptedSessions() on the next load; retryable.
  | 'interrupted'

/** UVR session interface */
export interface UvrSession {
  sessionId: string
  /** Account/device userId that created or imported this song locally. */
  userId?: string
  apiSessionId?: string
  status: UvrStatus
  progress: number
  indeterminate?: boolean
  /** Server-job phase while processing: queued = waiting for a GPU worker
   *  (cold start / image pull), processing = actually separating. */
  phase?: 'queued' | 'processing'
  processingTime?: number
  /** Wall-clock ms of the instrumental-split second pass — shown next to
   *  processingTime on the results header. */
  splitTime?: number
  /** RunPod session id of an in-flight split (mirror of apiSessionId for
   *  the second pass) — set before polling, cleared when it settles, so a
   *  reload can re-attach via attachToStemSplitJob. */
  splitApiSessionId?: string
  error?: string
  fileHash?: string
  /** Provenance of the stored audio -- see UvrSessionRecord.audioQuality. */
  audioQuality?: SongAudioQuality
  originalFile?: {
    name: string
    size: number
    mimeType: string
    /** What the file says inside: see UvrSessionRecord.originalFileTags. */
    tags?: AudioTags
  }
  outputs?: {
    vocal?: string
    instrumental?: string
    vocalMidi?: string
    instrumentalMidi?: string
  }
  stemMeta?: Record<string, { duration?: number; size?: number }>
  processingMode?: UvrProcessingMode
  provider?: string
  numChunks?: number
  /** Server uploads only: after vocal/instrumental separation completes,
   *  automatically chain a second pass that splits the instrumental into
   *  drums/bass/guitar/other (the "Full band" upload choice). */
  bandSplit?: boolean
  createdAt: number
  groupId?: string
}

/** Current UVR session state */
export const [currentUvrSession, setCurrentUvrSession] =
  createSignal<UvrSession | null>(null)

/**
 * The session-group filter for the Karaoke library. Shared, not
 * panel-local: the sidebar's Song-groups rail panel and UvrPanel's
 * session list both read and write the same selection.
 */
export const [karaokeActiveGroupId, setKaraokeActiveGroupId] = createSignal<
  string | null
>(null)

// ── In-memory signal cache (source of truth for synchronous reads) ──

const [_sessionsCache, _setSessionsCache] = createSignal<UvrSession[]>([])

// Tombstones prevent already-queued background writes from recreating records
// after a user has durably deleted their group or sessions.
const deletedGroupIds = new Set<string>()
const deletedSessionIds = new Set<string>()

/** Reactive version counter -- bumped on every session mutation */
const [sessionsVersion, setSessionsVersion] = createSignal(0)

function bumpSessions() {
  setSessionsVersion((v) => v + 1)
}

// ── Group state ─────────────────────────────────────────────────────

const [_groupsCache, _setGroupsCache] = createSignal<SessionGroupRecord[]>([])

const [groupsVersion, setGroupsVersion] = createSignal(0)

function bumpGroups() {
  setGroupsVersion((v) => v + 1)
}

function sameIds(left: string[], right: string[]): boolean {
  return (
    left.length === right.length &&
    left.every((value, index) => value === right[index])
  )
}

/**
 * Persist one session's canonical group assignment and the denormalized group
 * indexes as a single store operation.
 *
 * A session belongs to at most one group. Keeping this invariant here prevents
 * callers (ZIP import, result cards, playlist editing) from updating only one
 * side and leaving counts/filtering out of sync.
 */
async function persistSessionGroupMembership(
  sessionId: string,
  groupId: string | undefined,
): Promise<void> {
  const session = getUvrSession(sessionId)
  if (!session) return

  const groups = _groupsCache()
  if (
    groupId !== undefined &&
    !groups.some((candidate) => candidate.id === groupId)
  ) {
    throw new Error('Session group no longer exists')
  }

  const nextGroups = groups.map((group) => {
    const withoutSession = group.sessionIds.filter((id) => id !== sessionId)
    const sessionIds =
      group.id === groupId ? [...withoutSession, sessionId] : withoutSession
    return sameIds(group.sessionIds, sessionIds)
      ? group
      : { ...group, sessionIds }
  })
  const changedGroups = nextGroups.filter(
    (group, index) => group !== groups[index],
  )
  const nextSession =
    session.groupId === groupId ? session : { ...session, groupId }

  if (nextSession === session && changedGroups.length === 0) return

  // The session's groupId is canonical. Persist it first; if a later group
  // index write is interrupted, startup reconciliation rebuilds the index from
  // the session records instead of losing the assignment.
  if (nextSession !== session && !(await persistSessionDurable(nextSession))) {
    throw new Error('Could not save the session group')
  }

  const persistedGroups = new Map<string, SessionGroupRecord>()
  if (changedGroups.length > 0) {
    const db = await getDb()
    const repo = db.getRepository<SessionGroupRecord>('sessionGroups')
    for (const group of changedGroups) {
      const write = await durableWrite(
        `persist session group ${group.id}`,
        () =>
          repo.update(group.id, {
            sessionIds: group.sessionIds,
          } as Partial<SessionGroupRecord>),
      )
      if (!write.ok || write.value === undefined) {
        throw new Error('Could not save the session group')
      }
      persistedGroups.set(group.id, write.value)
    }
  }

  if (nextSession !== session) {
    updateSessionCache(nextSession)
    setCurrentSessionIfActive(nextSession)
  }
  if (changedGroups.length > 0) {
    _setGroupsCache(
      nextGroups.map((group) => persistedGroups.get(group.id) ?? group),
    )
    bumpGroups()
  }
}

let groupMutationWriteChain: Promise<void> = Promise.resolve()

/**
 * Group membership indexes are shared records, so mutations for different
 * sessions must also be serialized. A per-session chain still allowed two
 * simultaneous assignments to overwrite each other's group index.
 */
async function serializeGroupMutation<T>(
  mutation: () => Promise<T>,
): Promise<T> {
  const previous = groupMutationWriteChain
  const next = previous.then(mutation, mutation)
  groupMutationWriteChain = next.then(
    () => undefined,
    () => undefined,
  )
  return next
}

/** Serialize the complete two-sided write across the shared group index. */
async function setSessionGroupMembership(
  sessionId: string,
  groupId: string | undefined,
): Promise<void> {
  await serializeGroupMutation(() =>
    untrack(() => persistSessionGroupMembership(sessionId, groupId)),
  )
}

/** Create a new session group. Returns the persisted record (async -- DB generates the ID). */
export async function createGroup(name: string): Promise<SessionGroupRecord> {
  const db = await getDb()
  const repo = db.getRepository<SessionGroupRecord>('sessionGroups')
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const group = await repo.create({ name, sessionIds: [] } as any)
  _setGroupsCache((prev) => [...prev, group])
  bumpGroups()
  return group
}

/** Delete a group. Sessions that belonged to it become ungrouped. */
export async function deleteGroup(groupId: string): Promise<void> {
  await serializeGroupMutation(async () => {
    const sessionsToUngroup = untrack(() =>
      getAllUvrSessions().filter((session) => session.groupId === groupId),
    )
    deletedGroupIds.add(groupId)
    await waitForSessionWrites(
      sessionsToUngroup.map((session) => session.sessionId),
    )

    const deleted = await deleteSessionGroupFromDb(
      groupId,
      sessionsToUngroup.map((session) => session.sessionId),
      false,
    )
    if (deleted === null) {
      deletedGroupIds.delete(groupId)
      throw new Error('Could not delete the session group')
    }

    for (const session of sessionsToUngroup) {
      const updated = { ...session, groupId: undefined }
      updateSessionCache(updated)
      setCurrentSessionIfActive(updated)
    }
    _setGroupsCache((prev) => prev.filter((group) => group.id !== groupId))
    bumpGroups()
  })
}

/** Delete a group and all sessions within it. */
export async function deleteGroupWithSessions(groupId: string): Promise<void> {
  await serializeGroupMutation(async () => {
    // The session's groupId is canonical. A stale denormalized group index
    // must never cause an unrelated session to be deleted.
    const sessionsToDelete = untrack(() =>
      getAllUvrSessions().filter((session) => session.groupId === groupId),
    )
    const sessionIds = sessionsToDelete.map((session) => session.sessionId)

    deletedGroupIds.add(groupId)
    for (const sessionId of sessionIds) deletedSessionIds.add(sessionId)
    await waitForSessionWrites(sessionIds)

    const deleted = await deleteSessionGroupFromDb(groupId, sessionIds, true)
    if (deleted === null) {
      deletedGroupIds.delete(groupId)
      for (const sessionId of sessionIds) deletedSessionIds.delete(sessionId)
      throw new Error('Could not delete the session group and its songs')
    }

    const deletedIds = new Set(sessionIds)
    _setSessionsCache((prev) =>
      prev.filter((session) => !deletedIds.has(session.sessionId)),
    )
    _setGroupsCache((prev) => prev.filter((group) => group.id !== groupId))
    const current = untrack(currentUvrSession)
    if (current !== null && deletedIds.has(current.sessionId)) {
      setCurrentUvrSession(null)
    }
    bumpSessions()
    bumpGroups()
    broadcastUvrDeleteNotice({ sessionIds: deleted, groupId })
  })
}

/** Rename a group. */
export async function renameGroup(
  groupId: string,
  name: string,
): Promise<void> {
  const db = await getDb()
  const repo = db.getRepository<SessionGroupRecord>('sessionGroups')
  const updated = await repo.update(groupId, {
    name,
  } as Partial<SessionGroupRecord>)
  _setGroupsCache((prev) => prev.map((g) => (g.id === groupId ? updated : g)))
  bumpGroups()
}

/** Add a session to a group. Updates both the group and the session's groupId. */
export async function addSessionToGroup(
  sessionId: string,
  groupId: string,
): Promise<void> {
  await setSessionGroupMembership(sessionId, groupId)
}

/** Remove a session from whichever group it belongs to. */
export async function removeSessionFromGroup(sessionId: string): Promise<void> {
  await setSessionGroupMembership(sessionId, undefined)
}

/** Remove a soon-to-be-deleted session from group indexes without writing the
 * session itself back to storage. */
function removeDeletedSessionFromGroupIndexes(sessionId: string): void {
  const groups = _groupsCache()
  const nextGroups = groups.map((group) => {
    const sessionIds = group.sessionIds.filter((id) => id !== sessionId)
    return sameIds(group.sessionIds, sessionIds)
      ? group
      : { ...group, sessionIds }
  })
  const changedGroups = nextGroups.filter(
    (group, index) => group !== groups[index],
  )
  if (changedGroups.length === 0) return

  _setGroupsCache(nextGroups)
  bumpGroups()
  void (async () => {
    const db = await getDb()
    const repo = db.getRepository<SessionGroupRecord>('sessionGroups')
    for (const group of changedGroups) {
      await durableWrite(`remove deleted session from group ${group.id}`, () =>
        repo.update(group.id, {
          sessionIds: group.sessionIds,
        } as Partial<SessionGroupRecord>),
      )
    }
  })()
}

/** Get all groups (non-reactive). */
export function getGroups(): SessionGroupRecord[] {
  return _groupsCache()
}

/** Get all groups reactively (tracks groupsVersion). */
export function getGroupsReactive(): SessionGroupRecord[] {
  groupsVersion()
  return _groupsCache()
}

let _groupStoreReady = false
let groupMembershipReconcilePromise: Promise<void> | null = null

/**
 * Repair legacy/partial group writes once both caches are hydrated.
 *
 * session.groupId is canonical when it references an existing group. For old
 * records that only have a group.sessionIds entry, preserve that assignment
 * and backfill groupId. Then rebuild every group's ordered member index.
 */
async function reconcileGroupMembershipIfReady(): Promise<void> {
  if (!_groupStoreReady || !_sessionStoreReady) return
  if (groupMembershipReconcilePromise !== null) {
    await groupMembershipReconcilePromise
    return
  }

  const reconcile = async () => {
    const groups = _groupsCache()
    const sessions = getAllUvrSessions()
    const validGroupIds = new Set(groups.map((group) => group.id))
    const listedGroupBySession = new Map<string, string>()
    for (const group of groups) {
      for (const sessionId of group.sessionIds) {
        if (!listedGroupBySession.has(sessionId)) {
          listedGroupBySession.set(sessionId, group.id)
        }
      }
    }

    const repairedSessions = sessions.map((session) => {
      const canonical =
        session.groupId !== undefined && validGroupIds.has(session.groupId)
          ? session.groupId
          : listedGroupBySession.get(session.sessionId)
      return canonical === session.groupId
        ? session
        : { ...session, groupId: canonical }
    })
    const repairedById = new Map(
      repairedSessions.map((session) => [session.sessionId, session]),
    )
    const repairedGroups = groups.map((group) => {
      const assigned = repairedSessions
        .filter((session) => session.groupId === group.id)
        .map((session) => session.sessionId)
      const assignedSet = new Set(assigned)
      const retainedOrder = group.sessionIds.filter(
        (sessionId) =>
          assignedSet.has(sessionId) && repairedById.has(sessionId),
      )
      const retainedSet = new Set(retainedOrder)
      const sessionIds = [
        ...retainedOrder,
        ...assigned.filter((sessionId) => !retainedSet.has(sessionId)),
      ]
      return sameIds(group.sessionIds, sessionIds)
        ? group
        : { ...group, sessionIds }
    })

    for (let index = 0; index < sessions.length; index++) {
      const repaired = repairedSessions[index]
      if (
        repaired !== sessions[index] &&
        !(await persistSessionDurable(repaired))
      ) {
        console.error(
          `[SessionStore] failed to repair group for ${repaired.sessionId}`,
        )
      }
    }

    const db = await getDb()
    const repo = db.getRepository<SessionGroupRecord>('sessionGroups')
    const persistedGroups = new Map<string, SessionGroupRecord>()
    for (let index = 0; index < groups.length; index++) {
      const repaired = repairedGroups[index]
      if (repaired === groups[index]) continue
      const write = await durableWrite(
        `repair session group ${repaired.id}`,
        () =>
          repo.update(repaired.id, {
            sessionIds: repaired.sessionIds,
          } as Partial<SessionGroupRecord>),
      )
      if (write.ok && write.value !== undefined) {
        persistedGroups.set(repaired.id, write.value)
      }
    }

    const sessionChanged = repairedSessions.some(
      (session, index) => session !== sessions[index],
    )
    if (sessionChanged) {
      _setSessionsCache(repairedSessions)
      bumpSessions()
      const current = currentUvrSession()
      if (current !== null) {
        setCurrentUvrSession(repairedById.get(current.sessionId) ?? current)
      }
    }

    const groupsChanged = repairedGroups.some(
      (group, index) => group !== groups[index],
    )
    if (groupsChanged) {
      _setGroupsCache(
        repairedGroups.map((group) => persistedGroups.get(group.id) ?? group),
      )
      bumpGroups()
    }
  }

  groupMembershipReconcilePromise = reconcile()
  try {
    await groupMembershipReconcilePromise
  } finally {
    groupMembershipReconcilePromise = null
  }
}

/** Load groups from IndexedDB into the in-memory cache. Call once at startup. */
export async function initGroupStore(): Promise<void> {
  ensureCrossTabDeleteSync()
  if (_groupStoreReady) return
  try {
    const db = await getDb()
    const repo = db.getRepository<SessionGroupRecord>('sessionGroups')
    const all = await repo.findAll({ throwOnError: true })
    _setGroupsCache(all)
    _groupStoreReady = true
    await reconcileGroupMembershipIfReady()
  } catch (err) {
    console.error('[SessionStore] initGroupStore failed:', err)
  }
}

// ── DB helpers ──────────────────────────────────────────────────────

/** Convert a UvrSession (in-memory) to a DB record shape for persistence. */
function sessionToDbRecord(
  session: UvrSession,
): Omit<UvrSessionRecord, 'id' | 'createdAt' | 'updatedAt'> {
  return {
    appSessionId: session.sessionId,
    userId:
      session.userId !== undefined && session.userId !== ''
        ? session.userId
        : getUserId(),
    apiSessionId: session.apiSessionId,
    status: session.status,
    progress: session.progress,
    indeterminate: session.indeterminate,
    fileHash: session.fileHash,
    audioQuality: session.audioQuality,
    originalFileName: session.originalFile?.name ?? '',
    originalFileSize: session.originalFile?.size ?? 0,
    originalFileType: session.originalFile?.mimeType ?? '',
    ...(session.originalFile?.tags === undefined
      ? {}
      : { originalFileTags: session.originalFile.tags }),
    processingMode: session.processingMode ?? 'local',
    provider: session.provider,
    numChunks: session.numChunks,
    processingTime: session.processingTime,
    splitTime: session.splitTime,
    splitApiSessionId: session.splitApiSessionId,
    error: session.error,
    stemMetaJson:
      session.stemMeta !== undefined
        ? JSON.stringify(session.stemMeta)
        : undefined,
    appCreatedAt: session.createdAt,
    groupId: session.groupId,
  }
}

/** Convert a DB record back to a UvrSession (in-memory). */
function dbRecordToSession(rec: UvrSessionRecord): UvrSession {
  let stemMeta: UvrSession['stemMeta']
  if (rec.stemMetaJson !== undefined) {
    try {
      stemMeta = JSON.parse(rec.stemMetaJson)
    } catch (err) {
      if (IS_DEV) console.warn('[SessionStore] corrupt stemMetaJson:', err)
    }
  }
  return {
    sessionId: rec.appSessionId,
    userId: rec.userId,
    apiSessionId: rec.apiSessionId,
    status: rec.status as UvrStatus,
    progress: rec.progress,
    indeterminate: rec.indeterminate,
    fileHash: rec.fileHash,
    audioQuality: rec.audioQuality,
    originalFile: {
      name: rec.originalFileName,
      size: rec.originalFileSize,
      mimeType: rec.originalFileType,
      ...(rec.originalFileTags === undefined
        ? {}
        : { tags: rec.originalFileTags }),
    },
    stemMeta,
    processingMode: (rec.processingMode as UvrProcessingMode) ?? 'local',
    provider: rec.provider,
    numChunks: rec.numChunks,
    processingTime: rec.processingTime,
    splitTime: rec.splitTime,
    splitApiSessionId: rec.splitApiSessionId,
    error: rec.error,
    createdAt: rec.appCreatedAt ?? Date.parse(rec.createdAt),
    groupId: rec.groupId,
  }
}

// Ordinary writes are ordered per session. Whole-list replacements and wipes
// also affect IDs absent from their input, so they form an exclusive barrier.
// Register every operation synchronously before awaiting any database work.
const sessionWriteChains = new Map<string, Promise<void>>()
let sessionListWriteBarrier: Promise<void> = Promise.resolve()

function enqueueSessionWrite<T>(
  sessionId: string,
  write: () => Promise<T>,
): Promise<T> {
  const next = Promise.all([
    sessionListWriteBarrier,
    sessionWriteChains.get(sessionId),
  ]).then(write)
  const settled = next.then(
    () => undefined,
    () => undefined,
  )
  sessionWriteChains.set(sessionId, settled)
  void settled.then(() => {
    if (sessionWriteChains.get(sessionId) === settled) {
      sessionWriteChains.delete(sessionId)
    }
  })
  return next
}

function enqueueSessionListWrite(write: () => Promise<void>): Promise<void> {
  const next = Promise.all([
    sessionListWriteBarrier,
    ...sessionWriteChains.values(),
  ]).then(write)
  sessionListWriteBarrier = next.then(
    () => undefined,
    () => undefined,
  )
  return next
}

async function waitForSessionWrites(sessionIds: string[]): Promise<void> {
  await Promise.all([
    sessionListWriteBarrier,
    ...sessionIds.map((sessionId) => sessionWriteChains.get(sessionId)),
  ])
}

/** Raw write, called only inside a session queue or whole-list barrier. */
async function upsertSessionRecord(
  record: ReturnType<typeof sessionToDbRecord>,
  bulkExisting?: UvrSessionRecord[],
): Promise<void> {
  if (deletedSessionIds.has(record.appSessionId)) return
  const db = await getDb()
  const repo = db.getRepository<UvrSessionRecord>('uvrSessions')
  const existing =
    bulkExisting ??
    (await repo.findAll({
      where: { appSessionId: record.appSessionId },
      // A failed existence check must not be mistaken for a missing record.
      throwOnError: true,
    }))
  const durableRecord =
    record.groupId !== undefined && deletedGroupIds.has(record.groupId)
      ? { ...record, groupId: undefined }
      : record
  // Deleted while the rows were read, here or in another tab.
  if (deletedSessionIds.has(record.appSessionId)) return
  if (existing.length === 0) {
    await repo.create(durableRecord)
  } else {
    try {
      await repo.update(existing[0].id, durableRecord)
    } catch (error) {
      // Import/prune cascades can delete rows outside the store queue. A bulk
      // snapshot must leave such a row deleted and continue its remaining work.
      if (
        bulkExisting !== undefined &&
        (await repo.findById(existing[0].id)) === null
      )
        return
      throw error
    }
    // Repair old duplicates only after the authoritative update succeeds.
    for (const duplicate of existing.slice(1)) {
      await repo.delete(duplicate.id)
    }
  }
}

/** Best-effort persist for frequent updates, using an immutable DB snapshot. */
function persistSessionToDb(session: UvrSession): void {
  void (async () => {
    const record = sessionToDbRecord(session)
    await enqueueSessionWrite(session.sessionId, () =>
      upsertSessionRecord(record),
    )
  })().catch((err) => {
    if (IS_DEV) console.warn('[SessionStore] persistSessionToDb failed:', err)
  })
}

/**
 * Await persistence and its bounded retry before allowing a newer write.
 * `unless` is asked when this write's turn has come: asked before, the wait
 * for its answer would let a newer write go first and be overwritten.
 */
export async function persistSessionDurable(
  session: UvrSession,
  unless?: (sessionId: string) => Promise<boolean>,
): Promise<boolean> {
  try {
    const record = sessionToDbRecord(session)
    return await enqueueSessionWrite(session.sessionId, async () => {
      if ((await unless?.(session.sessionId)) === true) return true
      const res = await durableWrite('persist session record', () =>
        upsertSessionRecord(record),
      )
      return res.ok
    })
  } catch (error) {
    console.error('[SessionStore] could not snapshot session record:', error)
    return false
  }
}

/** Persist the given sessions list to DB without deleting rows owned by other tabs. */
function persistAllSessionsToDb(sessions: UvrSession[]): void {
  void (async () => {
    const records = sessions.map(sessionToDbRecord)
    if (records.length === 0) return
    await enqueueSessionListWrite(async () => {
      const db = await getDb()
      const repo = db.getRepository<UvrSessionRecord>('uvrSessions')
      const existing = await repo.findAll({ throwOnError: true })
      const existingByAppId = new Map<string, UvrSessionRecord[]>()
      for (const record of existing) {
        const rows = existingByAppId.get(record.appSessionId) ?? []
        rows.push(record)
        existingByAppId.set(record.appSessionId, rows)
      }
      for (const record of records) {
        await upsertSessionRecord(
          record,
          existingByAppId.get(record.appSessionId),
        )
      }
    })
  })().catch((err) => {
    if (typeof window !== 'undefined') {
      console.error('[SessionStore] persistAllSessionsToDb failed:', err)
    }
  })
}

// ── Update the cache + persist ──────────────────────────────────────

function updateCacheAndPersist(sessions: UvrSession[]): void {
  _setSessionsCache(sessions)
  bumpSessions()
  persistAllSessionsToDb(sessions)
}

/** Update just the in-memory cache + reactive signal (no DB write). */
function updateSessionCache(session: UvrSession): void {
  ensureCrossTabDeleteSync()
  _setSessionsCache((prev) => {
    const idx = prev.findIndex((s) => s.sessionId === session.sessionId)
    if (idx >= 0) {
      const next = [...prev]
      next[idx] = session
      return next
    }
    return [...prev, session]
  })
  bumpSessions()
}

function upsertSessionInCache(session: UvrSession): void {
  updateSessionCache(session)
  persistSessionToDb(session)
}

/** Remove a session from the in-memory cache after its DB rows were deleted.
 *  Pass `{ clearCurrent: false }` when another tab deleted the song so a view
 *  currently playing it in this tab is not cut off. */
export function removeUvrSessionFromCache(
  sessionId: string,
  options: { clearCurrent?: boolean } = {},
): void {
  _setSessionsCache((prev) => prev.filter((s) => s.sessionId !== sessionId))
  bumpSessions()
  const groups = _groupsCache()
  const nextGroups = groups.map((group) => {
    const sessionIds = group.sessionIds.filter((id) => id !== sessionId)
    return sameIds(group.sessionIds, sessionIds)
      ? group
      : { ...group, sessionIds }
  })
  if (nextGroups.some((group, index) => group !== groups[index])) {
    _setGroupsCache(nextGroups)
    bumpGroups()
  }
  if (
    options.clearCurrent !== false &&
    currentUvrSession()?.sessionId === sessionId
  ) {
    setCurrentUvrSession(null)
  }
}

let crossTabDeleteSyncInstalled = false

/**
 * Drop songs deleted in another tab from this tab's lists without writing to
 * IndexedDB. A finished song stays `currentUvrSession`, so one that plays here
 * keeps playing. One still being separated is let go: its run ends without a
 * word, and the page would wait for it forever. The tombstones keep this tab's queued background writes from
 * putting a deleted row back on disk.
 */
function applyCrossTabDelete({ sessionIds, groupId }: UvrDeleteNotice): void {
  batch(() => {
    for (const sessionId of sessionIds) {
      deletedSessionIds.add(sessionId)
      removeUvrSessionFromCache(sessionId, {
        clearCurrent: currentUvrSession()?.status !== 'completed',
      })
    }
    if (groupId === undefined) return
    deletedGroupIds.add(groupId)
    _setGroupsCache((prev) => prev.filter((group) => group.id !== groupId))
    bumpGroups()
  })
}

function ensureCrossTabDeleteSync(): void {
  if (crossTabDeleteSyncInstalled) return
  crossTabDeleteSyncInstalled = true
  onUvrDeleteNotice((notice, source) => {
    if (source === 'other-tab') applyCrossTabDelete(notice)
  })
}

const [sessionStoreReady, setSessionStoreReady] = createSignal(false)
export const isSessionStoreReady = sessionStoreReady

/** The songs were read. Ready is also said after a read that failed, so that
 *  nobody waits for it: then this stays false, and no song means nothing. */
const [sessionStoreRead, setSessionStoreRead] = createSignal(false)
export const isSessionStoreRead = sessionStoreRead

// ── Initialization (must be called at app boot) ─────────────────────

let _sessionStoreReady = false
let sessionStoreInitialization: Promise<void> | null = null

let resolveSessionStoreReady: (() => void) | null = null
const sessionStoreReadyPromise = new Promise<void>((resolve) => {
  resolveSessionStoreReady = resolve
})

/**
 * Resolves once the sessions have been read from IndexedDB — including
 * the failure path, which leaves an empty cache rather than never
 * answering. For code that runs off a boot-time trigger (the Drive scan
 * fires on the way back from the OAuth redirect) and would otherwise
 * read an empty library that is merely still loading.
 */
export function whenSessionStoreReady(): Promise<void> {
  return sessionStoreReadyPromise
}

/**
 * Initialize the session store: load from IndexedDB and populate the
 * in-memory cache.
 *
 * Must be called once at app startup (e.g. in the root component or
 * before any UVR panel renders).
 */
export function initSessionStore(): Promise<void> {
  ensureCrossTabDeleteSync()
  // App boot and song preparation can ask together. Sharing the pending read
  // prevents a late empty snapshot from erasing songs added by a ready caller.
  sessionStoreInitialization ??= loadSessionStore()
  return sessionStoreInitialization
}

async function loadSessionStore(): Promise<void> {
  let loaded = false
  try {
    const db = await getDb()
    const repo = db.getRepository<UvrSessionRecord>('uvrSessions')

    // Propagate storage errors so a transient IndexedDB lock is never mistaken
    // for an empty library.
    const allRecords = await repo.findAll({ throwOnError: true })

    // Deduplicate records by appSessionId (keep latest by id if duplicates exist)
    const dedupedMap = new Map<string, UvrSessionRecord>()
    for (const rec of allRecords) {
      if (deletedSessionIds.has(rec.appSessionId)) continue
      const existing = dedupedMap.get(rec.appSessionId)
      if (!existing || rec.id > existing.id) {
        dedupedMap.set(rec.appSessionId, rec)
      }
    }

    const fromDb = Array.from(dedupedMap.values()).map(dbRecordToSession)
    _setSessionsCache((inMemory) => {
      if (inMemory.length === 0) return fromDb
      const byId = new Map(fromDb.map((s) => [s.sessionId, s]))
      for (const live of inMemory) {
        if (!deletedSessionIds.has(live.sessionId)) {
          byId.set(live.sessionId, live)
        }
      }
      return Array.from(byId.values())
    })
    bumpSessions()
    loaded = true
  } catch (err) {
    console.error('[SessionStore] initSessionStore failed:', err)
    // Allow a later initSessionStore() call to retry once storage recovers.
    sessionStoreInitialization = null
  }

  _sessionStoreReady = loaded
  setSessionStoreRead(loaded)
  setSessionStoreReady(true)
  resolveSessionStoreReady?.()
  if (!loaded) return

  await reconcileGroupMembershipIfReady()

  // Run stale-session cleanup on the loaded cache
  cleanupStaleUvrSessions()

  // Repair sessions the previous run left in a wrong state, and prune ones whose
  // paid stems were lost before the durable-write fix. Async so init isn't
  // blocked, but every write inside is durable.
  void reconcileInterruptedSessions()
  void pruneOrphanedCompletedSessions()
}

/**
 * Repair sessions left non-terminal by an interrupted job or a completion
 * persist that failed. Runs once on load:
 *  - in-progress (processing/uploading/finalizing) WITH stems on disk → the job
 *    actually finished but its completion write was lost → mark 'completed'.
 *  - in-progress WITHOUT stems → client polling died on a reload → 'interrupted'
 *    (retryable). A server job whose `apiSessionId` we persisted is RECOVERABLE:
 *    the auto-resume (see resumableServerSessions) re-attaches to the RunPod job
 *    and re-fetches its stems for free, so its message invites a fetch rather
 *    than a re-run. Local jobs (no apiSessionId) are simply gone.
 */
export async function reconcileInterruptedSessions(): Promise<void> {
  const inFlight = getAllUvrSessions().filter(
    (s) =>
      s.status === 'processing' ||
      s.status === 'uploading' ||
      s.status === 'finalizing',
  )
  for (const s of inFlight) {
    const hasStems = await sessionHasPlayableStems(s.sessionId)
    const recoverable =
      s.processingMode === 'server' &&
      s.apiSessionId !== undefined &&
      s.apiSessionId !== ''
    let fixed: UvrSession
    if (hasStems) {
      // The job finished but its completion write was lost — promote it.
      fixed = { ...s, status: 'completed', progress: 100 }
    } else if (recoverable) {
      // A server job whose RunPod id we persisted: leave it in-flight (reset to
      // a clean indeterminate "reconnecting" bar) so the UI's auto-resume
      // re-attaches and re-fetches its stems for free — no orphaning, no
      // re-charge. Owned by resumableServerSessions from here.
      fixed = {
        ...s,
        status: 'processing',
        indeterminate: true,
        phase: 'queued',
        error: undefined,
      }
    } else {
      // Local job (or a server job with no id we can recover) — it's gone.
      fixed = {
        ...s,
        status: 'interrupted',
        error: 'Interrupted: the app was reloaded while this was processing.',
      }
    }
    updateSessionCache(fixed)
    await persistSessionDurable(fixed)
  }
}

/**
 * Server sessions that can be re-attached to their RunPod job on this load:
 * an `apiSessionId` we persisted, no playable stems yet, and a non-terminal or
 * interrupted status. The UI resumes polling these (re-fetching stems for free,
 * within RunPod's ~30 min result / R2's ~24 h window) instead of orphaning them
 * and re-charging a fresh separation.
 */
export async function resumableServerSessions(): Promise<UvrSession[]> {
  const candidates = getAllUvrSessions().filter(
    (s) =>
      s.processingMode === 'server' &&
      s.apiSessionId !== undefined &&
      s.apiSessionId !== '' &&
      (s.status === 'interrupted' ||
        s.status === 'processing' ||
        s.status === 'uploading' ||
        s.status === 'finalizing'),
  )
  const out: UvrSession[] = []
  for (const s of candidates) {
    if (!(await sessionHasPlayableStems(s.sessionId))) out.push(s)
  }
  return out
}

/**
 * Remove 'completed' sessions whose playable stems are missing — the pre-fix
 * data loss. They can never open, so pruning them clears the confusing
 * "processed but can't open / retry" entries. Returns how many were pruned.
 *
 * A shipped example is never a candidate. Its stems stream from R2 and are
 * never written to uvrStemBlobs, so "absent" is how it was made, not a loss.
 * Counted as an orphan, it was deleted by every load that found it and
 * seeded again by the next, so it came and went on alternate reloads.
 */
export async function pruneOrphanedCompletedSessions(): Promise<number> {
  const completed = getAllUvrSessions().filter(
    (s) => s.status === 'completed' && !isExampleSession(s),
  )
  let pruned = 0
  let skipped = 0
  for (const s of completed) {
    // Only 'absent' authorises a delete. A failed read reports 'unknown', and
    // deleting on that would erase the user's whole paid library the first time
    // IndexedDB is briefly unavailable at startup — which is exactly when this
    // runs. Leaving an orphan in place costs a confusing row; deleting a real
    // session costs a separation the user paid for and cannot get back.
    const presence = await sessionStemPresence(s.sessionId)
    if (presence === 'unknown') {
      skipped++
      continue
    }
    if (presence === 'absent') {
      // The same strict cascade the UI delete and the import use: a
      // pruned ghost must not leave its lyrics, transcriptions and pitch
      // rows behind as permanent orphans keyed to a session that no
      // longer exists.
      // deleteUvrSession, not the raw cascade: it tombstones the id and
      // drains that session's write chain first. Deleting underneath a
      // whole-list persist that snapshotted the row leaves it updating an
      // id that no longer exists, and a queued per-session write landing
      // after the cascade would resurrect the ghost this prune just cleared.
      if (await deleteUvrSession(s.sessionId)) {
        removeUvrSessionFromCache(s.sessionId)
        pruned++
      }
    }
  }
  if (pruned > 0) {
    console.info(`[SessionStore] pruned ${pruned} orphaned session(s)`)
  }
  if (skipped > 0) {
    console.warn(
      `[SessionStore] skipped ${skipped} session(s) whose stem storage could not be read`,
    )
  }
  return pruned
}

// ── Public API (synchronous reads, fire-and-forget DB writes) ──────

/**
 * A session this tab is separating or saving that leaving the page would
 * lose: a local job (gone on reload, see reconcileInterruptedSessions), an
 * upload, or stems still being written. A server job whose id was kept is
 * not: the next load re-attaches to it.
 */
export function sessionLostOnLeave(
  session: Pick<UvrSession, 'status' | 'processingMode' | 'apiSessionId'>,
): boolean {
  if (session.status === 'finalizing') return true
  const recoverableServer =
    session.processingMode === 'server' &&
    session.apiSessionId !== undefined &&
    session.apiSessionId !== ''
  return (
    (session.status === 'processing' || session.status === 'uploading') &&
    !recoverableServer
  )
}

/** Get all sessions (reactive -- reads sessionsVersion to track dependency) */
export function getAllUvrSessionsReactive(): UvrSession[] {
  sessionsVersion() // track signal dependency
  return getAllUvrSessions()
}

/** Get session by ID */
export function getUvrSession(sessionId: string): UvrSession | undefined {
  const sessions = getAllUvrSessions()
  return sessions.find((s) => s.sessionId === sessionId)
}

/** Refresh one session from IndexedDB without rewriting the durable record.
 * Standalone entries use this when another tab created a recoverable server
 * job after their app-lifetime cache was initialized. */
export async function refreshUvrSessionFromDb(
  sessionId: string,
): Promise<boolean> {
  try {
    const db = await getDb()
    const repo = db.getRepository<UvrSessionRecord>('uvrSessions')
    const records = await repo.findAll({ where: { appSessionId: sessionId } })
    const record = [...records].sort((left, right) =>
      right.updatedAt.localeCompare(left.updatedAt),
    )[0]
    if (record === undefined) return false
    const session = dbRecordToSession(record)
    updateSessionCache(session)
    setCurrentSessionIfActive(session)
    return true
  } catch (error) {
    if (IS_DEV) {
      console.warn('[SessionStore] refreshUvrSessionFromDb failed:', error)
    }
    return false
  }
}

/** Find a completed session by file hash */
export function getUvrSessionByHash(fileHash: string): UvrSession | undefined {
  const sessions = getAllUvrSessions()
  return sessions.find(
    (s) => s.fileHash === fileHash && s.status === 'completed',
  )
}

/** Get all sessions (synchronous read from in-memory cache) */
export function getAllUvrSessions(): UvrSession[] {
  return _sessionsCache()
}

/** Save all sessions (replaces the entire list) */
export function saveAllUvrSessions(sessions: UvrSession[]): void {
  updateCacheAndPersist(sessions)
}

let lastMintedSessionMillis = 0

/** Start a new UVR session */
export function startUvrSession(
  fileName: string,
  fileSize: number,
  mimeType: string,
  // Historical positional slot from the removed settings block — unused, kept
  // so the existing (fileName, size, mime, mode, processingMode) call shape
  // does not ripple through every caller.
  _mode: string = 'separate',
  processingMode?: UvrProcessingMode,
  fileHash?: string,
  focus = true,
  bandSplit = false,
  tags?: AudioTags,
): string {
  // Monotonic, not just Date.now(): two sessions minted inside the same
  // millisecond (a multi-file upload loop) collided on one id and the second
  // upsert silently swallowed the first file's session.
  //
  // The counter alone only holds for the life of the page, though — a batch
  // burns ids ahead of the wall clock, and a reload inside that window (or a
  // second tab, whose counter is its own zero) mints straight back into the
  // range already spent. Upserts are by session id and stem blobs are keyed
  // by it, so such a collision hands one song another's audio. The random
  // tail is what actually makes the id unique; the timestamp is kept only
  // because it sorts and reads well in a debug log.
  const now = Date.now()
  lastMintedSessionMillis =
    now > lastMintedSessionMillis ? now : lastMintedSessionMillis + 1
  const sessionId = `uvr-session-${lastMintedSessionMillis}-${globalThis.crypto.randomUUID().slice(0, 8)}`

  let safeUserId: string | undefined
  try {
    safeUserId = getUserId()
  } catch {
    safeUserId = undefined
  }

  const newSession: UvrSession = {
    sessionId,
    ...(safeUserId !== undefined && safeUserId !== ''
      ? { userId: safeUserId }
      : {}),
    status: 'idle',
    progress: 0,
    fileHash,
    originalFile: {
      name: fileName,
      size: fileSize,
      mimeType,
      ...(tags === undefined ? {} : { tags }),
    },
    processingMode: processingMode ?? getUvrProcessingMode(),
    ...(bandSplit ? { bandSplit: true } : {}),
    createdAt: now,
  }

  upsertSessionInCache(newSession)
  if (focus) setCurrentUvrSession(newSession)
  return sessionId
}

/** Update the live `currentUvrSession` signal ONLY when this session is the one
 *  the user is viewing. A background auto-resume (see resumableServerSessions)
 *  polls sessions the user may not be looking at; its progress/terminal updates
 *  must refresh the session's card (via the cache) without yanking the current
 *  view onto it. Foreground flows set `current` to the session before polling,
 *  so this stays a no-op there. */
function setCurrentSessionIfActive(updated: UvrSession): void {
  if (currentUvrSession()?.sessionId === updated.sessionId) {
    setCurrentUvrSession(updated)
  }
}

/** Update UVR session progress */
export function updateUvrSessionProgress(
  sessionId: string,
  progress: number,
  processingTime?: number,
  indeterminate?: boolean,
  phase?: 'queued' | 'processing',
): void {
  const session = getUvrSession(sessionId)
  if (session) {
    const updated: UvrSession = {
      ...session,
      progress,
      indeterminate: indeterminate ?? false,
      phase: phase ?? session.phase,
      processingTime:
        processingTime !== undefined ? processingTime : session.processingTime,
    }
    upsertSessionInCache(updated)
    setCurrentSessionIfActive(updated)
  }
}

/** Drop a session's persisted RunPod job id. Called when a job reaches a
 *  server-confirmed terminal state (failed / expired), so the recovery
 *  affordances that key off `apiSessionId` (the "Fetch my stems" button, the
 *  re-attach on re-upload) disappear and the user is steered to "Separate
 *  again". NOT called on a transient/network error or a local-save failure —
 *  those may still be recoverable, so the id is kept. */
export function clearUvrSessionApiId(sessionId: string): void {
  const session = getUvrSession(sessionId)
  if (session && session.apiSessionId !== undefined) {
    const updated: UvrSession = { ...session, apiSessionId: undefined }
    upsertSessionInCache(updated)
    setCurrentSessionIfActive(updated)
    persistSessionToDb(updated)
  }
}

/** Set the API session ID on a local session */
export function setUvrSessionApiId(
  sessionId: string,
  apiSessionId: string,
): void {
  const session = getUvrSession(sessionId)
  if (session) {
    const updated = { ...session, apiSessionId }
    upsertSessionInCache(updated)
    setCurrentUvrSession(updated)
  }
}

/** Like {@link setUvrSessionApiId} but AWAITS a durable write of the RunPod job
 *  id before resolving. Called right after job submit so a full-page teardown
 *  (reload, or navigating to the standalone /karaoke entry) in the narrow
 *  window before the first progress tick can still re-attach to — and re-fetch,
 *  never re-charge — the job, instead of stranding it and forcing a fresh,
 *  re-billed separation. Returns whether the id reached IndexedDB. */
export async function setUvrSessionApiIdDurable(
  sessionId: string,
  apiSessionId: string,
): Promise<boolean> {
  const session = getUvrSession(sessionId)
  if (!session) return false
  const updated = { ...session, apiSessionId }
  upsertSessionInCache(updated)
  setCurrentUvrSession(updated)
  return persistSessionDurable(updated)
}

/** Set the provider (WebGPU/WASM) on a local session */
export function setUvrSessionProvider(
  sessionId: string,
  provider: string,
): void {
  const session = getUvrSession(sessionId)
  if (session) {
    const updated = { ...session, provider }
    upsertSessionInCache(updated)
    setCurrentUvrSession(updated)
  }
}

/**
 * Give a song its identity after the fact (song-identity-service.ts), durably.
 * Never replaces one already set: other devices may hold the song under it.
 */
export async function setUvrSessionFileHash(
  sessionId: string,
  fileHash: string,
): Promise<boolean> {
  const session = getUvrSession(sessionId)
  if (session === undefined || deletedSessionIds.has(sessionId)) return false
  if (session.fileHash !== undefined && session.fileHash !== '') {
    return session.fileHash === fileHash
  }
  const updated: UvrSession = { ...session, fileHash }
  updateSessionCache(updated)
  setCurrentSessionIfActive(updated)
  return persistSessionDurable(updated)
}

/**
 * Record how many chunks a local separation runs in, for the processing view.
 *
 * A new object, and only this session's row, as every setter here does. The
 * pipeline used to set the count on the cached object in place and save the
 * whole library, which changed a snapshot others held under them, and deleted
 * the row of any session this page had not loaded (another tab's song).
 */
export function setUvrSessionChunkCount(
  sessionId: string,
  numChunks: number,
): void {
  const session = getUvrSession(sessionId)
  if (session) {
    const updated = { ...session, numChunks }
    upsertSessionInCache(updated)
    setCurrentSessionIfActive(updated)
  }
}

/** Flip a server session back into the processing state when re-attaching to
 *  an in-flight RunPod job on load / foreground. No new job is submitted and no
 *  credit is charged — the existing apiSessionId is re-polled. Starts
 *  indeterminate/queued so the bar reads "reconnecting" until the first poll
 *  returns real progress. */
export function setUvrSessionResuming(sessionId: string): void {
  const session = getUvrSession(sessionId)
  if (session) {
    const updated: UvrSession = {
      ...session,
      status: 'processing',
      indeterminate: true,
      phase: 'queued',
      error: undefined,
    }
    updateSessionCache(updated)
    setCurrentSessionIfActive(updated)
    persistSessionToDb(updated)
  }
}

/** Mark a session as finalizing — stems separated, now being written to disk.
 *  Shown to the user as "Saving…"; the flow must not report success until the
 *  writes land (see completeUvrSession). */
export function setFinalizingUvrSession(sessionId: string): void {
  const session = getUvrSession(sessionId)
  if (session) {
    const updated: UvrSession = {
      ...session,
      status: 'finalizing',
      progress: 100,
    }
    updateSessionCache(updated)
    setCurrentSessionIfActive(updated)
    persistSessionToDb(updated) // best-effort; the durable write is on complete
  }
}

/**
 * Complete a UVR session and DURABLY persist the record before resolving.
 * Returns whether the record reached IndexedDB — callers keep the session in
 * 'finalizing'/'error' (not 'completed') until this resolves true, so a
 * "completed" session always has a durable record on the next load.
 */
export async function completeUvrSession(
  sessionId: string,
  outputs: UvrSession['outputs'],
  stemMeta?: UvrSession['stemMeta'],
): Promise<boolean> {
  const session = getUvrSession(sessionId)
  if (!session) return false
  const updated: UvrSession = {
    ...session,
    status: 'completed',
    outputs,
    stemMeta,
    progress: 100,
    // Prefer the elapsed time tracked during polling
    // (updateUvrSessionProgress). Recomputing from createdAt inflates it when
    // a session is reused by file hash (stale createdAt) — e.g. a sub-minute
    // job reporting ~3272 s.
    processingTime: session.processingTime ?? Date.now() - session.createdAt,
  }
  updateSessionCache(updated)
  setCurrentSessionIfActive(updated)
  // Bringing a song in and splitting it is one of the two acts a karaoke
  // singer performs that leave no practice session behind (singing one is
  // the other). Fire-and-forget: the separation is what matters here, and a
  // lost metric must never fail it.
  void recordActivity('stems_separated', {
    refId: sessionId,
    meta: {
      mode: session.processingMode,
      bandSplit: session.bandSplit === true,
    },
  })
  return persistSessionDurable(updated)
}

/**
 * Record how long the instrumental-split second pass took. Durable like
 * completeUvrSession — the timing survives reloads with the session. Also
 * clears the in-flight split job marker: a recorded time means it settled.
 */
export async function recordUvrSplitTime(
  sessionId: string,
  splitTimeMs: number,
): Promise<boolean> {
  const session = getUvrSession(sessionId)
  if (!session || deletedSessionIds.has(sessionId)) return false
  const updated: UvrSession = {
    ...session,
    splitTime: splitTimeMs,
    splitApiSessionId: undefined,
  }
  updateSessionCache(updated)
  setCurrentSessionIfActive(updated)
  // Another tab may have deleted the song meanwhile; storing its row would
  // bring it back without its audio.
  return persistSessionDurable(updated, songIsGone)
}

/** Persist the RunPod session id of a just-started split so a teardown
 *  during the poll can re-attach on the next load (autoResumeStemSplits). */
export async function recordUvrSplitJobStarted(
  sessionId: string,
  splitApiSessionId: string,
): Promise<boolean> {
  const session = getUvrSession(sessionId)
  if (!session || deletedSessionIds.has(sessionId)) return false
  const updated: UvrSession = { ...session, splitApiSessionId }
  updateSessionCache(updated)
  setCurrentSessionIfActive(updated)
  // Another tab may have deleted the song between upload and job-id save.
  return persistSessionDurable(updated, songIsGone)
}

/** Forget an in-flight split marker (the job failed or is unrecoverable —
 *  a failed job auto-refunds server-side, so dropping it costs nothing). */
export async function clearUvrSplitJob(sessionId: string): Promise<boolean> {
  const session = getUvrSession(sessionId)
  if (!session || session.splitApiSessionId === undefined) return true
  const updated: UvrSession = { ...session, splitApiSessionId: undefined }
  updateSessionCache(updated)
  setCurrentSessionIfActive(updated)
  // Another tab may have deleted the song meanwhile, and storing its session
  // here would bring it back, without its audio.
  return persistSessionDurable(updated, songIsGone)
}

/**
 * Park a still-recoverable server job as `interrupted` rather than `error`.
 *
 * The distinction is money. `resumableServerSessions` deliberately excludes
 * `error`, so a session parked there is never re-attached by any later
 * trigger — reload, foreground, back online — and the only visible button
 * starts a fresh BILLED run. A single transient first poll (a 15s timeout on
 * a flaky radio, one 502 during a worker deploy) used to be enough to land
 * there, stranding a job whose stems were sitting in R2 the whole time.
 * Mirrors the stem-split rule: only a definitive verdict burns the marker.
 */
export function setInterruptedUvrSession(sessionId: string): void {
  const session = getUvrSession(sessionId)
  if (session) {
    const updated: UvrSession = {
      ...session,
      status: 'interrupted',
      error: undefined,
    }
    upsertSessionInCache(updated)
    setCurrentSessionIfActive(updated)
  }
}

/**
 * MONEY. The paid job that a song which did not arrive can still be collected
 * from, or null. Its id is the claim ticket: one that failed for good or has
 * expired has lost it (clearUvrSessionApiId). Every way to try again asks here
 * first, before it starts a job that costs another credit.
 */
export function collectableJob(
  // One of the list, or a row of the database, whose status is plain text.
  session:
    | { status: string; processingMode?: string; apiSessionId?: string }
    | undefined,
): string | null {
  if (session?.processingMode !== 'server') return null
  if (session.status !== 'error' && session.status !== 'interrupted')
    return null
  const job = session.apiSessionId ?? ''
  return job === '' ? null : job
}

/** Set UVR session error */
export function setErrorUvrSession(sessionId: string, error: string): void {
  const session = getUvrSession(sessionId)
  if (session) {
    const updated: UvrSession = { ...session, status: 'error', error }
    upsertSessionInCache(updated)
    setCurrentSessionIfActive(updated)
  }
}

/** Cancel UVR session */
export function cancelUvrSession(sessionId: string, focus = true): void {
  const session = getUvrSession(sessionId)
  if (session) {
    const updated: UvrSession = { ...session, status: 'cancelled' }
    upsertSessionInCache(updated)
    if (focus) setCurrentUvrSession(updated)
  }
}

/** Reset a failed/cancelled session for retry */
export function retryUvrSession(sessionId: string): void {
  const session = getUvrSession(sessionId)
  if (!session) return
  const updated: UvrSession = {
    ...session,
    status: 'processing',
    progress: 0,
    error: undefined,
    processingTime: 0,
    indeterminate: true,
    apiSessionId: undefined,
  }
  upsertSessionInCache(updated)
  setCurrentUvrSession(updated)
}

/** Delete UVR session everywhere. Resolves false when the durable
 *  cascade failed and the song may resurface after a reload. */
export function deleteUvrSession(sessionId: string): Promise<boolean> {
  removeDeletedSessionFromGroupIndexes(sessionId)
  removeUvrSessionFromCache(sessionId)
  if (currentUvrSession()?.sessionId === sessionId) {
    setCurrentUvrSession(null)
  }
  // The durable cascade must delete what the row owns, not just the row:
  // the old fire-and-forget re-persist let a reload resurrect the song,
  // whose hash then convinced the Drive scan nothing needed restoring.
  // The strict helper removes blobs before the record, so an interrupted
  // delete leaves a stemless row the scan and import can see through
  // (REQ-DRV-020), never a playable ghost. False means the cascade did
  // not land — the caller owes the person a warning, because the song
  // they watched disappear can walk back in on the next reload.
  return (async () => {
    // Tombstone before the cascade and drain the per-session write chain,
    // the same defense deleteGroupWithSessions uses: a queued write that
    // lands after the cascade would otherwise re-create the row. Fresh
    // imports mint new UUIDs, so a lasting tombstone can block nothing.
    deletedSessionIds.add(sessionId)
    await waitForSessionWrites([sessionId])
    try {
      await deleteImportedUvrSessionDataStrict(sessionId)
      broadcastUvrDeleteNotice({ sessionIds: [sessionId] })
      return true
    } catch (error) {
      console.error('[SessionStore] durable session delete failed:', error)
      // The row survives in IndexedDB, so lift the tombstone: after the
      // reload the warning asks for, the session must persist normally
      // again. Until that reload the cache and the database disagree —
      // a Drive restore run in this window would import a duplicate of
      // the still-intact song, which the next scan-and-prune reconciles.
      deletedSessionIds.delete(sessionId)
      return false
    }
  })()
}

/**
 * Delete all UVR sessions and their dependent data (cache + DB).
 *
 * Removes the session records AND everything keyed off them (stem audio
 * blobs, stem fingerprints, notes, lyrics, and whisper transcriptions), so no
 * orphaned rows are left behind in IndexedDB. Session *groups* are kept but
 * emptied (use deleteAllSessionGroups to remove the groups themselves).
 */
export function deleteAllUvrSessions(): void {
  _setSessionsCache([])
  bumpSessions()
  setCurrentUvrSession(null)
  // Empty every group in the cache (the records stay; their members are gone).
  const clearedGroups = _groupsCache().map((g) => ({
    ...g,
    sessionIds: [] as string[],
  }))
  _setGroupsCache(clearedGroups)
  bumpGroups()
  // Fire-and-forget: wipe all session-scoped data from IndexedDB.
  // deleteAllUvrSessionsFromDb also empties each group's sessionIds in the DB.
  lastSessionWipe = enqueueSessionListWrite(async () => {
    const sessionIds = await deleteAllUvrSessionsFromDb()
    if (sessionIds.length > 0) broadcastUvrDeleteNotice({ sessionIds })
    await deleteAllLyricsFromDb()
    await deleteAllTranscriptionsFromDb()
  })
  void lastSessionWipe
}

let lastSessionWipe: Promise<void> = Promise.resolve()

/**
 * Settles when the most recent deleteAllUvrSessions background wipe is done.
 * Anything that writes session-scoped rows right after a wipe (tests seeding
 * a fresh song, an import following a reset) must await this, or the
 * fire-and-forget delete can land after the new write and eat it.
 */
export function uvrSessionsWipeSettled(): Promise<void> {
  return lastSessionWipe
}

/** Delete every session group itself (cache + DB). Used by the karaoke reset. */
export async function deleteAllSessionGroups(): Promise<void> {
  const groups = _groupsCache()
  _setGroupsCache([])
  bumpGroups()
  try {
    const db = await getDb()
    const repo = db.getRepository<SessionGroupRecord>('sessionGroups')
    for (const g of groups) {
      await repo.delete(g.id)
    }
  } catch (err) {
    if (IS_DEV)
      console.warn('[SessionStore] deleteAllSessionGroups failed:', err)
  }
}

/** Get UVR session stats */
export function getUvrSessionStats(): {
  totalSessions: number
  completedSessions: number
  failedSessions: number
  totalProcessingTime: number
} {
  const sessions = getAllUvrSessions()
  return {
    totalSessions: sessions.length,
    completedSessions: sessions.filter((s) => s.status === 'completed').length,
    failedSessions: sessions.filter((s) => s.status === 'error').length,
    totalProcessingTime: sessions
      .filter((s) => s.processingTime !== undefined)
      .reduce((sum, s) => sum + (s.processingTime ?? 0), 0),
  }
}

// Auto-cleanup stale sessions
export function cleanupStaleUvrSessions(): void {
  if (typeof window === 'undefined') return
  const sessions = getAllUvrSessions()
  let changed = false
  const updated = sessions.map((session) => {
    // A server job whose RunPod id we persisted is RECOVERABLE — leave it for
    // reconcileInterruptedSessions() + the UI auto-resume to re-attach and
    // re-fetch (no re-charge). Erroring it here (before those run) is what made
    // a reload look "interrupted" and unrecoverable. Only local jobs, or a
    // server job with no id to recover, are errored.
    const recoverable =
      session.processingMode === 'server' &&
      session.apiSessionId !== undefined &&
      session.apiSessionId !== ''
    if (
      (session.status === 'processing' || session.status === 'uploading') &&
      !recoverable
    ) {
      changed = true
      return {
        ...session,
        status: 'error' as UvrStatus,
        error: 'Session interrupted by page reload or closure.',
      }
    }
    return session
  })
  if (changed) {
    updateCacheAndPersist(updated)
  }
}

// Note: cleanupStaleUvrSessions() is now called inside initSessionStore()
// after the cache is loaded from DB. It is NOT run at module load anymore.
/** Import an existing session (e.g. from ZIP) */
export function importUvrSession(session: UvrSession): void {
  const currentSessions = getAllUvrSessions()
  // Ensure we don't accidentally duplicate
  const exists = currentSessions.some((s) => s.sessionId === session.sessionId)
  if (!exists) {
    // Persist only the imported session through the per-session write chain.
    // A group assignment may immediately follow; serializing both writes keeps
    // the later groupId from being overwritten by a whole-library save racing
    // in the background.
    upsertSessionInCache(session)
  }
}

/** Import a session and wait until its canonical row is durable. Archive
 * restore uses this path so a failed IndexedDB write cannot be reported as a
 * successful import or leave an in-memory-only ghost. */
export async function importUvrSessionDurable(
  session: UvrSession,
): Promise<boolean> {
  const exists = getAllUvrSessions().some(
    (candidate) => candidate.sessionId === session.sessionId,
  )
  if (exists) return false

  updateSessionCache(session)
  if (await persistSessionDurable(session)) return true
  removeUvrSessionFromCache(session.sessionId)
  return false
}

// Intentionally NO cancel-on-unload for in-flight server jobs. Cancelling a
// RUNNING job on reload/close wastes GPU time the user already paid for (the
// debit is taken at submit and is only refunded for a never-started IN_QUEUE
// job), and — worse — it destroyed the job the next load now re-attaches to,
// forcing a re-run and a second charge. Keeping the job alive lets the app
// re-attach on the next load / foreground and re-fetch the stems for free
// (RunPod ~30 min result, R2 ~24 h). Explicit user cancel still goes through
// the Cancel button (cancelUvrPipeline).

/** Refresh session output files from API data */
export function updateUvrSessionOutputs(
  sessionId: string,
  files: { stem: string; path: string; duration?: number; size?: number }[],
): void {
  const session = getUvrSession(sessionId)
  if (!session) return

  const outputs: UvrSession['outputs'] = {
    vocal: session.outputs?.vocal ?? '',
    instrumental: session.outputs?.instrumental ?? '',
    vocalMidi: session.outputs?.vocalMidi ?? '',
    instrumentalMidi: session.outputs?.instrumentalMidi ?? '',
  }
  const meta: Record<string, { duration?: number; size?: number }> = {}

  for (const f of files) {
    if (f.stem === 'vocal') {
      if (outputs.vocal?.startsWith('blob:') !== true) outputs.vocal = f.path
      meta.vocal = { duration: f.duration, size: f.size }
    } else if (f.stem === 'instrumental') {
      if (outputs.instrumental?.startsWith('blob:') !== true) {
        outputs.instrumental = f.path
      }
      meta.instrumental = { duration: f.duration, size: f.size }
    }
  }

  const updated: UvrSession = { ...session, outputs, stemMeta: meta }
  upsertSessionInCache(updated)
  if (currentUvrSession()?.sessionId === sessionId) {
    setCurrentUvrSession(updated)
  }
}

/** Rename a row (its file name) while it is still called `from`, in the
 * cache and on disk. A name changed in the meantime wins: nothing is written. */
export function renameUvrSessionFile(
  sessionId: string,
  from: string,
  to: string,
): boolean {
  const current = getUvrSession(sessionId)
  if (
    current?.originalFile === undefined ||
    current.originalFile.name !== from ||
    deletedSessionIds.has(sessionId)
  )
    return false
  const renamed: UvrSession = {
    ...current,
    originalFile: { ...current.originalFile, name: to },
  }
  upsertSessionInCache(renamed)
  setCurrentSessionIfActive(renamed)
  return true
}

/** Restore runtime URLs without rewriting durable metadata. A pending read
 * must not resurrect a deleted row or replace stems edited while it waited. */
export function restoreUvrSessionOutputs(
  snapshot: UvrSession,
  outputs: NonNullable<UvrSession['outputs']>,
): boolean {
  const current = getUvrSession(snapshot.sessionId)
  if (
    current === undefined ||
    deletedSessionIds.has(snapshot.sessionId) ||
    current.status !== snapshot.status ||
    current.outputs !== snapshot.outputs
  )
    return false

  const restored = {
    ...current,
    outputs: { ...current.outputs, ...outputs },
  }
  updateSessionCache(restored)
  setCurrentSessionIfActive(restored)
  return true
}
