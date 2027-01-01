// ============================================================
// Collections desk — whose collections these are, and how safe the last word is
// ============================================================
//
// Ties what is open (collections-work.ts) to this device (collections-vault.ts)
// and to the account (collections-sync.ts), and hears about everything that
// decides when to save: a pause, a field left, a page hidden, a network that is
// back, somebody who signed in. It knows no HTML, so its tests need none.

import type { PlayableGameId } from '../games/registry'
import { newPageName } from './collections-doc'
import type { Mirror } from './collections-mirror'
import { takeOverOldDrafts } from './collections-old-drafts'
import { THIS_DEVICE } from './collections-shelf'
import type { Sync, SyncHost, SyncNews } from './collections-sync'
import { openSync } from './collections-sync'
import type { Shelf, Vault } from './collections-vault'
import { clearOthers, isUnsent, openVault } from './collections-vault'
import type { Work } from './collections-work'
import { openWork } from './collections-work'

/** Just before the sync would send by itself, so that both go out together. */
const PAUSE_MS = 1_800
const IDLE_MS = 10 * 60_000
const ACCOUNT_WAIT_MS = 1_200
const DEVICE_WAIT_MS = 400
/** The same wait, when the second copy is all that there may be. */
const COPY_WAIT_MS = 4_000

/** How safe the open collection is. */
export type Standing =
  /** Nobody has written in it yet. */
  | 'none'
  | 'saved'
  | 'saving'
  /** On this device, and that is where it belongs. */
  | 'device'
  /** On this device: no network, or an account that can't take it now. */
  | 'offline'
  | 'waiting'
  | 'signin'
  | 'refused'
  /** Nowhere: the browser lets nobody store anything. */
  | 'lost'

export type Notice =
  | { kind: 'deleted'; title: string; bin: string }
  | { kind: 'revived'; title: string }
  /** What was written before signing in is in the account now. */
  | { kind: 'adopted'; count: number }

export type Who = 'lan' | 'out' | 'in' | 'expired'

export interface DeskHost {
  shelf: Shelf
  mirror: Mirror
  /** Empty on a home network without the account. */
  api: string
  token: () => string
  fetch: SyncHost['fetch']
  later: SyncHost['later']
  now: () => number
  /** Where this tab was, across a reload. */
  readPlace: () => unknown
  writePlace: (place: unknown) => void
  /** The game the list shows, or null for all of them. */
  shown: () => PlayableGameId | null
  /** Anything on the screen may look different now. */
  paint: () => void
  tell: (notice: Notice) => void
}

export interface Desk {
  start: () => Promise<void>
  stop: () => void
  work: () => Work
  vault: () => Vault
  who: () => Who
  /** Of the open collection, or of another one. */
  standing: (id?: string) => Standing
  /** Still waiting to hear what was written last. */
  isOpening: () => boolean
  /** Somebody touched the page. */
  used: () => void
  /** A field was left, or something done that is worth no pause. */
  saveNow: () => void
  /** Nobody may see the page again. */
  hide: () => void
  /** Somebody is back, or the network, or another sign-in. */
  wake: () => void
  /** Whether closing the page now would lose a text. */
  isLosing: () => boolean
}

/** Whose sign-in this is. Null for none, and for a device's own account. */
export function signedInAs(token: string): string | null {
  const part = (token.split('.')[1] ?? '').replace(/-/g, '+').replace(/_/g, '/')
  try {
    const raw = JSON.parse(window.atob(part)) as unknown
    const { sub, provider } = raw as { sub?: unknown; provider?: unknown }
    const isPerson = provider !== 'anonymous'
    return isPerson && typeof sub === 'string' && /^[\w-]+$/.test(sub)
      ? sub
      : null
  } catch {
    return null
  }
}

interface Session {
  owner: string
  /** Under which name its changes count. It starts from what storage knows. */
  page: string
  vault: Vault
  work: Work
  sync: Sync | null
}

export function openDesk(host: DeskHost): Desk {
  let isOpening = false
  let isVisible = true
  let isStopped = false
  /** Somebody did something, so the page no longer opens anything by itself. */
  let isTaken = false
  /** The number of the form that the page has opened by itself. */
  let ownForm: number | null = null
  let lastUse = host.now()
  let stopPause = (): void => {}
  let stopIdle = (): void => {}
  let session = openSession()

  function owner(): string {
    const person = host.api === '' ? null : signedInAs(host.token())
    return person ?? THIS_DEVICE
  }

  // ── One person's collections ───────────────────────────────

  function openSession(): Session {
    const id = owner()
    const page = newPageName(host.now())
    const vault = vaultOf(id)
    void clearOthers(host.shelf, host.mirror, id)
    const isHere = (): boolean => session.vault === vault && !isStopped
    const work = openWork({
      vault,
      page,
      now: host.now,
      shown: host.shown,
      changed: (col) => {
        isTaken = true
        used()
        session.sync?.touched(col)
        pause()
        paint()
      },
    })
    vault.onOutside((col, merged) => {
      if (!isHere()) return
      work.apply(col, merged)
      // Thrown away: should the account still have it, this tab says so as well.
      if (vault.get(col)?.gone === true) session.sync?.touched(col)
      paint()
    })
    const sync =
      id === THIS_DEVICE
        ? null
        : openSync({
            vault,
            api: host.api,
            // Somebody else may have signed in a moment ago, in another tab.
            token: () => (owner() === id ? host.token() : ''),
            fetch: host.fetch,
            later: host.later,
            now: host.now,
            changed: (col, merged) => {
              work.apply(col, merged)
              paint()
            },
            news: (news) => hear(vault, work, news),
            moved: () => {
              if (isHere()) paint()
            },
          })
    return { owner: id, page, vault, work, sync }
  }

  /** Each vault hears other tabs only as long as it is the one in use. */
  function vaultOf(id: string): Vault {
    const { mirror, now } = host
    const shelf: Shelf = {
      ...host.shelf,
      onOutside: (heard) =>
        host.shelf.onOutside((key) => {
          if (session.vault === vault && !isStopped) heard(key)
        }),
    }
    const vault = openVault({ owner: id, shelf, mirror, now })
    return vault
  }

  function hear(vault: Vault, work: Work, news: SyncNews): void {
    const { kind, id, to } = news
    if (kind === 'renamed') {
      if (to !== undefined) work.renamed(id, to)
      return
    }
    if (kind === 'deleted') {
      const binned = vault.bin().filter((b) => b.col === id)[0]
      if (binned === undefined) return
      const { title } = binned.doc
      host.tell({ kind, title, bin: binned.id })
      return
    }
    const title = vault.get(id)?.doc.title ?? ''
    host.tell({ kind, title })
  }

  /** Takes along what was written here before anybody signed in. */
  function adopt(from: Vault, into: Vault): number {
    let count = 0
    for (const { id } of from.all()) {
      // There already when the page closed halfway through the last time.
      const wasThere = into.get(id) !== undefined
      let isOver = false
      while (!isOver) {
        const kept = from.get(id)
        // Only the second copy may not have heard that it was thrown away.
        const isPast = kept !== undefined && into.threwAway(kept)
        if (kept !== undefined) into.join(kept)
        // Another tab may have written in it just now: that comes along too.
        isOver = (!isPast && !into.isSafe(id)) || from.drop(id)
      }
      if (!wasThere && into.get(id) !== undefined) count += 1
    }
    for (const { id, ...binned } of from.bin().reverse()) {
      into.toBin(binned)
      from.fromBin(id)
    }
    return count
  }

  /** `open` is the device's vault, when this page has written in it until now. */
  function adoptDevice(open: Vault | null = null): void {
    const { page, vault, sync } = session
    if (sync === null) {
      takeOverOldDrafts(host.shelf, vault, page)
      return
    }
    const device = open ?? vaultOf(THIS_DEVICE)
    takeOverOldDrafts(host.shelf, device, page)
    const take = (): void => {
      const isEmpty = device.all().length + device.bin().length === 0
      if (session.sync !== sync || isEmpty) return
      const count = adopt(device, vault)
      sync.flush()
      if (count > 0) host.tell({ kind: 'adopted', count })
    }
    take()
    // And what only the second copy had.
    void device.ready.then(take)
  }

  // ── When to save ───────────────────────────────────────────

  function saveHere(): void {
    session.work.rest()
    session.vault.flush()
    // Only then is it known whether the browser took it.
    void session.vault.settled().then(() => {
      if (!isStopped) paint()
    })
  }

  function saveNow(): void {
    stopPause()
    saveHere()
    session.sync?.flush()
  }

  function pause(): void {
    stopPause()
    stopPause = host.later(saveNow, PAUSE_MS)
  }

  /** The open collection is worth asking about while somebody uses the page. */
  function watch(): void {
    const isUsed = isVisible && host.now() - lastUse < IDLE_MS
    session.sync?.watch(isUsed ? (session.work.open()?.id ?? null) : null)
  }

  function used(): void {
    // Whoever touches the page has seen what is open, and stays there.
    if (session.work.open() !== null) isTaken = true
    const wasIdle = host.now() - lastUse >= IDLE_MS
    lastUse = host.now()
    stopIdle()
    stopIdle = host.later(watch, IDLE_MS)
    if (wasIdle) wake()
  }

  // ── Opening and coming back ────────────────────────────────

  function paint(): void {
    watch()
    host.writePlace(session.work.place())
    host.paint()
  }

  function openLast(): void {
    const { work } = session
    const id = work.latest(host.shown())
    if (id !== null) work.select(id, true)
    ownForm = work.form()
    paint()
  }

  /** Whether the page may open what was written last. */
  function isFree(): boolean {
    const { work } = session
    // Something open is somebody's own choice, unless the page chose it.
    const isOwn = work.open() === null || work.form() === ownForm
    return isOwn && !isTaken && !isStopped
  }

  function goBack(): boolean {
    const { work } = session
    if (!work.restore(host.readPlace())) return false
    const shown = host.shown()
    return shown === null || work.open()?.doc.gameId === shown
  }

  function atMost(ms: number, answer: Promise<unknown>): Promise<unknown> {
    const tooLong = new Promise<void>((resolve) => {
      host.later(resolve, ms)
    })
    return Promise.race([answer, tooLong])
  }

  async function start(): Promise<void> {
    adoptDevice()
    isTaken = goBack()
    ownForm = session.work.form()
    isOpening = !isTaken
    paint()
    const { vault, work, sync } = session
    const isHeard = sync === null ? vault.ready : sync.wake()
    if (isTaken) return
    const isBare = work.latest(null) === null
    await Promise.all([
      atMost(isBare ? COPY_WAIT_MS : DEVICE_WAIT_MS, vault.ready),
      sync === null ? null : atMost(ACCOUNT_WAIT_MS, isHeard),
    ])
    isOpening = false
    if (isFree()) openLast()
    else paint()
    // A slow answer may still bring what somebody wrote last, here or elsewhere.
    const openAgain = (): void => {
      if (isFree()) openLast()
    }
    await Promise.all([vault.ready.then(openAgain), isHeard.then(openAgain)])
  }

  /** Signed in, signed out, or somebody else. */
  function changeOwner(): void {
    const { vault, work, sync } = session
    const place = work.place()
    saveHere()
    sync?.stop()
    session = openSession()
    adoptDevice(sync === null ? vault : null)
    if (!session.work.restore(place)) openLast()
  }

  function wake(): void {
    isVisible = true
    lastUse = host.now()
    if (owner() !== session.owner) changeOwner()
    void session.sync?.wake()
    paint()
  }

  function standing(id = session.work.open()?.id): Standing {
    const { vault, sync } = session
    const kept = id === undefined ? undefined : vault.get(id)
    if (kept === undefined) return 'none'
    if (sync !== null && !isUnsent(kept)) return 'saved'
    const state = sync?.state() ?? 'idle'
    const isRefused = sync?.isRefused(kept.id) === true
    const isOnItsWay = state === 'idle' || state === 'busy'
    if (sync !== null && isOnItsWay && !isRefused) return 'saving'
    if (vault.hasFailed(kept.id)) return 'lost'
    if (sync === null) return 'device'
    return isRefused || isOnItsWay ? 'refused' : state
  }

  return {
    start,
    stop() {
      isStopped = true
      stopPause()
      stopIdle()
      session.sync?.stop()
    },
    work: () => session.work,
    vault: () => session.vault,
    who() {
      if (host.api === '') return 'lan'
      if (session.sync === null) return 'out'
      return session.sync.state() === 'signin' ? 'expired' : 'in'
    },
    standing,
    isOpening: () => isOpening,
    used,
    saveNow,
    hide() {
      isVisible = false
      stopPause()
      saveHere()
      paint()
      session.sync?.leave()
    },
    wake,
    isLosing() {
      saveHere()
      const { vault, sync } = session
      return vault
        .all()
        .some(
          (kept) => !vault.isSafe(kept.id) && (sync === null || isUnsent(kept)),
        )
    },
  }
}
