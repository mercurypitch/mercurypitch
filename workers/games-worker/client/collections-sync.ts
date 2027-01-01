// ============================================================
// Collection sync — from this device into the account, and back
// ============================================================
//
// Every write names the version it was made from. When the account has moved on
// it answers with the new one; both are merged by question (collections-doc.ts)
// and the write goes out again. Nothing counts as sent before the account says
// so, and whatever fails is tried again: the device has it all meanwhile.
//
// Writing goes one request after the other, and so does reading, but neither
// waits for the other: a long list on a weak network holds no sentence back. An
// answer is news only when nothing else was heard since it was asked for.

import { randomHex } from '../../party-shared/client/dom'
import type { CollectionDoc } from './collections-doc'
import { docFromRow, docKey, rowFromDoc } from './collections-doc'
import type { Merged } from './collections-merge'
import { mergeDocs } from './collections-merge'
import { idFromText, isRecord } from './collections-values'
import type { Kept, Vault } from './collections-vault'
import { hasChanges, heardOf, isUnsent, newKept, withBinned, withOthers, } from './collections-vault'

/** After the last key. */
const PAUSE_MS = 2_000
/** For somebody who types without one. */
const NON_STOP_MS = 12_000
/** How often the open collection is asked about. */
const LOOK_MS = 20_000
const ANSWER_MS = 20_000
/** The whole list may be long. */
const LIST_MS = 60_000
const RETRY_MS = [2_000, 5_000, 15_000, 30_000, 60_000]
/** Browsers finish a request for a closed page up to 64 KB. */
const MAX_LAST_BYTES = 60_000
/** A longer list may be cut off. */
const MAX_ROWS = 1_000
const ROWS = '/api/partyCollections'
/** Sent once, without an answer: the account may have it. */
const PERHAPS = ''

/** `waiting`: the account answers, but can't take anything right now. */
export type SyncState = 'idle' | 'busy' | 'offline' | 'waiting' | 'signin'

export interface SyncNews {
  /**
   * `deleted`: taken away on another device. `revived`: taken away here or
   * there, while somebody went on writing. `renamed`: lives on under `to`.
   */
  kind: 'deleted' | 'revived' | 'renamed'
  id: string
  to?: string
}

export interface SyncHost {
  vault: Vault
  api: string
  /** Empty while this person isn't signed in, whoever else is. */
  token: () => string
  fetch: (url: string, init: RequestInit) => Promise<Response>
  /** A timer, and how to stop it. */
  later: (act: () => void, ms: number) => () => void
  now: () => number
  /** What the account had is in the vault now. */
  changed: (id: string, merged: Merged | null) => void
  news: (news: SyncNews) => void
  /** The state, or what is still unsent, may have changed. */
  moved: () => void
}

export interface Sync {
  state: () => SyncState
  /** Somebody changed this collection here. */
  touched: (id: string) => void
  /** Sends what is unsent without waiting for a pause. */
  flush: () => void
  /** The page may be gone in a moment: sends without waiting for an answer. */
  leave: () => void
  /** Fetches everything, and ends any waiting. False without an answer. */
  wake: () => Promise<boolean>
  /** The collection on the screen, asked about every now and then. */
  watch: (id: string | null) => void
  /** The account doesn't take this collection as it is. */
  isRefused: (id: string) => boolean
  stop: () => void
}

interface Answer {
  status: number
  body: unknown
}

type Trouble = 'offline' | 'waiting'

/** Why there is no answer to work with. */
class NoAnswer extends Error {
  constructor(
    readonly state: Trouble | 'signin',
    readonly waitMs = 0,
    /** The sign-in that is over. */
    readonly token = '',
  ) {
    super(state)
  }
}

type Step = () => Promise<void>

/** One request after the other, and a pause after each that failed. */
interface Lane {
  /** What to do now, if anything. */
  next: () => Step | null
  /** When there will be something to do. */
  dueAt: () => number | null
  isWorking: boolean
  trouble: Trouble | null
  fails: number
  retryAt: number
}

function newLane(next: Lane['next'], dueAt: Lane['dueAt']): Lane {
  return {
    next,
    dueAt,
    isWorking: false,
    trouble: null,
    fails: 0,
    retryAt: 0,
  }
}

function byteLength(text: string): number {
  let bytes = 0
  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i)
    bytes += code < 0x80 ? 1 : code < 0x800 ? 2 : 3
  }
  return bytes
}

/** The version in the account, when this device has ever heard of one. */
function versionOf(kept: Kept | undefined): string | null {
  const at = kept?.at ?? null
  return at === PERHAPS ? null : at
}

export function newCollectionId(): string {
  const hex = randomHex(16)
  const parts = [
    hex.slice(0, 8),
    hex.slice(8, 12),
    `4${hex.slice(13, 16)}`,
    `8${hex.slice(17, 20)}`,
    hex.slice(20),
  ]
  return parts.join('-')
}

export function openSync(host: SyncHost): Sync {
  const { vault, api } = host
  /** When the oldest and the newest unsent change were made. */
  const due: { [id: string]: { first: number; last: number } | undefined } = {}
  /** What is on its way to the account. */
  const underway: { [id: string]: string | undefined } = {}
  /** What the account didn't take. */
  const refused: { [id: string]: string | undefined } = {}
  const writing = newLane(nextWrite, writeDueAt)
  const reading = newLane(nextRead, readDueAt)
  const lanes = [writing, reading]
  let isStopped = false
  let deadToken: string | null = null
  let wantsAll = false
  let waiters: ((heard: boolean) => void)[] = []
  let watched: string | null = null
  let lookAt = 0
  let stopTimer = (): void => {}

  // ── One request ────────────────────────────────────────────

  function send(
    token: string,
    method: string,
    path: string,
    body?: unknown,
    from?: string | null,
  ): Promise<Response> {
    const headers: Record<string, string> = { Authorization: `Bearer ${token}` }
    const init: RequestInit = { method, headers }
    if (from !== undefined && from !== null) headers['If-Match'] = `"${from}"`
    if (body !== undefined) {
      const text = JSON.stringify(body)
      headers['Content-Type'] = 'application/json'
      init.body = text
      init.keepalive = byteLength(text) < MAX_LAST_BYTES
    } else if (method === 'DELETE') {
      init.keepalive = true
    }
    return host.fetch(api + path, init)
  }

  async function read(response: Response, token: string): Promise<Answer> {
    const { status } = response
    if (status === 401) throw new NoAnswer('signin', 0, token)
    if (status === 429 || status >= 500) {
      const seconds = Number(response.headers.get('Retry-After'))
      const isTime = Number.isFinite(seconds) && seconds > 0
      throw new NoAnswer('waiting', isTime ? seconds * 1_000 : 0)
    }
    const text = await response.text()
    try {
      return {
        status,
        body: text === '' ? null : (JSON.parse(text) as unknown),
      }
    } catch {
      // A hotel's sign-in page, or half an answer.
      throw new NoAnswer('waiting')
    }
  }

  async function ask(
    method: string,
    path: string,
    body?: unknown,
    from?: string | null,
  ): Promise<Answer> {
    const token = host.token()
    if (token === '') throw new NoAnswer('signin')
    const ms = path === ROWS && method === 'GET' ? LIST_MS : ANSWER_MS
    let stopWaiting = (): void => {}
    const tooLong = new Promise<never>((_resolve, reject) => {
      stopWaiting = host.later(() => reject(new NoAnswer('offline')), ms)
    })
    try {
      const sent = send(token, method, path, body, from)
      return await Promise.race([sent.then((r) => read(r, token)), tooLong])
    } catch (error) {
      throw error instanceof NoAnswer ? error : new NoAnswer('offline')
    } finally {
      stopWaiting()
    }
  }

  // ── What the account says ──────────────────────────────────

  /** What was taken away on another device can be brought back on this one. */
  function keepTakenAway(mine: Kept, { doc, moved }: Merged): void {
    mine.doc.entries.forEach((entry, at) => {
      const isThere = doc.entries.some((other) => other.id === entry.id)
      if (isThere || moved[entry.id] !== undefined) return
      const after = mine.doc.entries[at - 1]?.id ?? null
      vault.toBin({ col: mine.id, doc: mine.doc, entry, after })
    })
  }

  /**
   * Somebody brought it back on another device, or wrote on there, and only
   * with what was known there. The rest waits in the bin of this one.
   */
  function withWhatWasHere(fresh: Kept, theirs: CollectionDoc): Kept {
    const last = vault
      .bin()
      .filter((line) => line.entry === undefined && line.col === fresh.id)[0]
    if (last === undefined) return fresh
    // A page that writes no changes down has saved over what it knew.
    const later = theirs.traced ? null : 'theirs'
    const merged = mergeDocs(last.doc, theirs, later)
    const whole = withOthers({ ...fresh, doc: merged.doc }, merged, host.now())
    return withBinned(whole, last)
  }

  /** A collection of the account that this device doesn't have. */
  function absorbNew(id: string, at: string, theirs: CollectionDoc): void {
    const fresh = newKept(id, { ...theirs, traced: true }, Date.parse(at))
    const heardNow = heardOf(fresh, at, theirs, host.now())
    const there = vault.put(withWhatWasHere(heardNow, theirs))
    // Thrown away here while its first save, or this answer, was on its way.
    if (!there.gone) host.changed(id, null)
  }

  /**
   * Takes a row of the account in, merged with what is here. `asked` is the
   * version known when it was asked for. With nothing heard since, the row is
   * what the account has, also when it's older: backups are played back.
   */
  function absorb(row: unknown, asked: string | null): void {
    if (!isRecord(row)) return
    const { id, updatedAt: at } = row
    const theirs = docFromRow(row)
    if (typeof id !== 'string' || typeof at !== 'string' || theirs === null) {
      return
    }
    const mine = vault.get(id)
    const now = host.now()
    if (mine === undefined) {
      absorbNew(id, at, theirs)
      return
    }
    const known = versionOf(mine)
    if (known !== null && (at === known || (at < known && known !== asked))) {
      return
    }
    const later = known !== null && at > known ? 'theirs' : null
    const merged = mergeDocs(mine.doc, theirs, later)
    const isNews = docKey(merged.doc) !== docKey(mine.doc)
    keepTakenAway(mine, merged)
    // Sent from here or not: with nothing new in it, a deletion stays one.
    const isRevived = mine.gone && isNews
    const doc = isNews ? merged.doc : mine.doc
    const gone = mine.gone && !isRevived
    const heardNow = heardOf({ ...mine, doc, gone }, at, theirs, now)
    const there = vault.put(withOthers(heardNow, merged, now))
    if (isNews) host.changed(id, merged)
    // It may be one that somebody threw away here knowing all that is in it.
    if (isRevived && !there.gone) host.news({ kind: 'revived', id })
  }

  /** The account took `kept` as it was, so there is nothing in it to merge. */
  function written(kept: Kept, row: unknown): void {
    const now = vault.get(kept.id)
    const at = isRecord(row) ? row.updatedAt : null
    if (now === undefined) absorb(row, null)
    if (now === undefined || typeof at !== 'string') return
    if (at <= (versionOf(now) ?? '')) return
    vault.put(heardOf(now, at, kept.doc, host.now()))
  }

  /** The account hasn't got it, or not any more. */
  function unknownThere(kept: Kept): void {
    vault.put(heardOf(kept, null, null, host.now()))
  }

  /** The account took the deletion. Somebody may want it back by now. */
  function removed(id: string): void {
    const now = vault.get(id)
    if (now === undefined) return
    if (now.gone) vault.drop(id)
    else unknownThere(now)
  }

  /** The account doesn't have it any more. */
  function missing(id: string): void {
    const kept = vault.get(id)
    if (kept === undefined) return
    if (kept.gone) {
      vault.drop(id)
    } else if (hasChanges(kept)) {
      unknownThere(kept)
      host.news({ kind: 'revived', id })
    } else {
      vault.toBin({ col: id, doc: kept.doc, others: kept.others })
      // Another tab is writing in it: it goes out again with that.
      if (!vault.drop(id)) return
      host.changed(id, null)
      host.news({ kind: 'deleted', id })
    }
  }

  async function fetchAll(): Promise<void> {
    const before: { [id: string]: string | null } = {}
    for (const kept of vault.all()) before[kept.id] = versionOf(kept)
    const { status, body } = await ask('GET', ROWS)
    if (status !== 200 || !Array.isArray(body)) throw new NoAnswer('waiting')
    const there: { [id: string]: true } = {}
    for (const row of body as unknown[]) {
      const id = isRecord(row) ? String(row.id) : ''
      there[id] = true
      absorb(row, before[id] ?? null)
    }
    wantsAll = false
    lookAt = host.now() + LOOK_MS
    if (body.length >= MAX_ROWS) return
    for (const id of Object.keys(before)) {
      const version = before[id] ?? null
      // Only what the account had before this was asked, and nothing since.
      if (version === null || there[id] === true) continue
      if (versionOf(vault.get(id)) === version) missing(id)
    }
  }

  async function look(id: string): Promise<void> {
    lookAt = host.now() + LOOK_MS
    const version = versionOf(vault.get(id))
    if (version === null) return
    const where = `${encodeURIComponent('where[id]')}=${id}&${encodeURIComponent('where[updatedAt]')}=${encodeURIComponent(version)}`
    const { body } = await ask('GET', `${ROWS}/count?${where}`)
    if (isRecord(body) && body.count === 1) return
    const answer = await ask('GET', `${ROWS}/${id}`)
    if (answer.status === 200) absorb(answer.body, version)
    if (answer.status === 404 && versionOf(vault.get(id)) === version) {
      missing(id)
    }
  }

  // ── What goes out ──────────────────────────────────────────

  /** Somebody else has this id. Every tab goes on under the same other one. */
  function rename(kept: Kept): void {
    const to = idFromText(`${vault.owner} ${kept.id}`)
    vault.join({ ...newKept(to, kept.doc, kept.touched), others: kept.others })
    vault.drop(kept.id)
    due[to] = due[kept.id]
    delete due[kept.id]
    host.news({ kind: 'renamed', id: kept.id, to })
  }

  async function remove(kept: Kept): Promise<void> {
    const { id } = kept
    const path = `${ROWS}/${id}`
    if (kept.at === null) {
      vault.drop(id)
      return
    }
    if (kept.at === PERHAPS) {
      const there = await ask('GET', path)
      if (there.status === 200) absorb(there.body, null)
      else removed(id)
      return
    }
    const answer = await ask('DELETE', path, undefined, kept.at)
    if (answer.status === 204 || answer.status === 404) removed(id)
    else if (answer.status === 412 && isRecord(answer.body)) {
      absorb(answer.body.current, kept.at)
    } else refused[id] = 'gone'
  }

  /** The account has something else there, or doesn't take this. */
  function notTaken(kept: Kept, { status, body }: Answer): void {
    const { id } = kept
    const from = versionOf(kept)
    const now = vault.get(id)
    if (status === 412 && isRecord(body)) {
      absorb(body.current, from)
    } else if (status === 404 && from !== null) {
      if (versionOf(now) === from) missing(id)
    } else if (status === 409 && from === null) {
      if (now !== undefined) rename(now)
    } else {
      refused[id] = docKey(kept.doc)
    }
  }

  function heard(kept: Kept, answer: Answer, startedAt: number): void {
    const { id } = kept
    const { status, body } = answer
    const from = versionOf(kept)
    if (status === 200 && from === null) {
      // An earlier try had arrived after all. What came since goes out next.
      absorb(body, from)
      delete due[id]
    } else if (status === 200 || status === 201) {
      written(kept, body)
      const change = due[id]
      if (change !== undefined && change.last > startedAt) {
        change.first = Math.max(change.first, startedAt)
      } else delete due[id]
    } else {
      notTaken(kept, answer)
    }
  }

  /** What is to be sent of it: another text whenever something else is. */
  function markOf({ gone, doc }: Kept): string {
    return gone ? 'gone' : docKey(doc)
  }

  async function write(kept: Kept): Promise<void> {
    if (kept.gone) {
      await remove(kept)
      return
    }
    const { id } = kept
    if (vault.threwAway(kept)) {
      // In another tab, and this one couldn't hear of it.
      vault.put(kept)
      return
    }
    const startedAt = host.now()
    const row = rowFromDoc(kept.doc)
    const version = versionOf(kept)
    if (version === null) {
      vault.put(heardOf(kept, PERHAPS, null, startedAt))
      heard(kept, await ask('POST', ROWS, { id, ...row }), startedAt)
    } else {
      const path = `${ROWS}/${id}`
      heard(kept, await ask('PATCH', path, row, version), startedAt)
    }
  }

  async function push(id: string): Promise<void> {
    const kept = vault.get(id)
    if (kept === undefined) return
    const mark = markOf(kept)
    underway[id] = mark
    try {
      await write(kept)
    } finally {
      if (underway[id] === mark) delete underway[id]
    }
    const now = vault.get(id)
    const isStuck =
      now !== undefined &&
      isWaiting(now) &&
      markOf(now) === mark &&
      now.at === kept.at
    // The very same request again would get the very same answer.
    if (isStuck) throw new NoAnswer('waiting')
  }

  function isRefused(kept: Kept): boolean {
    return refused[kept.id] === markOf(kept)
  }

  function isWaiting(kept: Kept): boolean {
    return isUnsent(kept) && !isRefused(kept)
  }

  /** What nobody has sent yet, or not as it is now. */
  function unsent(): Kept[] {
    return vault
      .all()
      .filter((kept) => isWaiting(kept) && underway[kept.id] !== markOf(kept))
  }

  /** When this collection goes out: at once, unless somebody is typing. */
  function dueAt(id: string): number {
    const change = due[id]
    return change === undefined
      ? 0
      : Math.min(change.last + PAUSE_MS, change.first + NON_STOP_MS)
  }

  // ── Turns ──────────────────────────────────────────────────

  function isSignedOut(): boolean {
    const token = host.token()
    return token === '' || token === deadToken
  }

  function nextWrite(): Step | null {
    const now = host.now()
    const ready = unsent().filter((kept) => dueAt(kept.id) <= now)[0]
    return ready === undefined ? null : () => push(ready.id)
  }

  function writeDueAt(): number | null {
    const times = unsent().map((kept) => dueAt(kept.id))
    return times.length === 0 ? null : Math.min(...times)
  }

  function nextRead(): Step | null {
    if (wantsAll) return fetchAll
    const id = watched
    return id !== null && lookAt <= host.now() ? () => look(id) : null
  }

  function readDueAt(): number | null {
    if (wantsAll) return 0
    return watched === null ? null : lookAt
  }

  function tellWaiters(wasHeard: boolean): void {
    const all = waiters
    waiters = []
    for (const waiter of all) waiter(wasHeard)
  }

  function stumble(lane: Lane, { state, waitMs, token }: NoAnswer): void {
    if (state === 'signin') {
      deadToken = token
      return
    }
    lane.trouble = state
    const pause = RETRY_MS[Math.min(lane.fails, RETRY_MS.length - 1)] ?? 60_000
    lane.fails += 1
    lane.retryAt = host.now() + Math.max(pause, waitMs)
  }

  function succeed(lane: Lane): void {
    deadToken = null
    lane.trouble = null
    lane.fails = 0
    for (const other of lanes) {
      // Where one answer comes from, the next one does.
      if (other.trouble === 'offline') other.retryAt = 0
    }
    if (lane === reading && !wantsAll) tellWaiters(true)
  }

  async function work(lane: Lane): Promise<void> {
    lane.isWorking = true
    try {
      for (let step = lane.next(); step !== null; step = lane.next()) {
        host.moved()
        await step()
        // A page that closed meanwhile has no say in what happens next.
        if (isStopped) return
        succeed(lane)
      }
    } catch (error) {
      if (isStopped) return
      const isExpected = error instanceof NoAnswer
      stumble(lane, isExpected ? error : new NoAnswer('waiting'))
      if (lane === reading) tellWaiters(false)
      // A mistake of this page. It shows, and the next try comes all the same.
      if (!isExpected) throw error
    } finally {
      lane.isWorking = false
      plan()
      host.moved()
    }
  }

  const isReady = (lane: Lane): boolean =>
    !lane.isWorking && host.now() >= lane.retryAt && lane.next() !== null

  /** Does what can be done now, and sets the timer for whatever comes next. */
  function goOn(): void {
    if (isStopped) return
    if (isSignedOut()) {
      tellWaiters(false)
      return
    }
    for (const lane of lanes) if (isReady(lane)) void work(lane)
    plan()
  }

  function plan(): void {
    stopTimer()
    if (isStopped || isSignedOut()) return
    const times = lanes
      .filter((lane) => !lane.isWorking)
      .map((lane) => ({ due: lane.dueAt(), from: lane.retryAt }))
      .filter(
        (time): time is { due: number; from: number } => time.due !== null,
      )
      .map(({ due, from }) => Math.max(due, from))
    if (times.length === 0) return
    stopTimer = host.later(goOn, Math.max(0, Math.min(...times) - host.now()))
  }

  // With what only the second copy had, or had thrown away.
  void vault.ready.then(goOn)

  return {
    state() {
      if (isSignedOut()) return 'signin'
      const isBusy = writing.isWorking || Object.keys(underway).length > 0
      return writing.trouble ?? (isBusy ? 'busy' : 'idle')
    },
    touched(id) {
      const now = host.now()
      due[id] = { first: due[id]?.first ?? now, last: now }
      plan()
    },
    flush() {
      for (const id of Object.keys(due)) delete due[id]
      goOn()
    },
    leave() {
      if (isSignedOut()) return
      for (const { id } of unsent()) {
        push(id)
          // The page is going. Should it stay after all, the next turn tries.
          .catch(() => {})
          .then(() => {
            host.moved()
            goOn()
          })
      }
    },
    wake() {
      wantsAll = true
      for (const lane of lanes) {
        lane.retryAt = 0
        lane.fails = 0
      }
      return new Promise((resolve) => {
        if (isStopped) resolve(false)
        else waiters.push(resolve)
        goOn()
      })
    },
    watch(id) {
      if (watched === id) return
      watched = id
      lookAt = host.now() + LOOK_MS
      plan()
    },
    isRefused(id) {
      const kept = vault.get(id)
      return kept !== undefined && isRefused(kept)
    },
    stop() {
      isStopped = true
      stopTimer()
      tellWaiters(false)
    },
  }
}
