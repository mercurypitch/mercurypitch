// ============================================================
// UVR session sync: tell open tabs when a song is deleted
// ============================================================
//
// Each tab caches the IndexedDB song list in memory (uvr-store.ts, and the
// lazy play-along song ports). Deleting a song removes its rows from
// IndexedDB, so another tab kept showing the song until reload. A
// BroadcastChannel tells the other tabs at once, with no localStorage key or
// server traffic; listeners drop the song from their list without
// interrupting playback that is already running.

const CHANNEL_NAME = 'mercurypitch-uvr-sessions'

/**
 * Songs that are gone from the database, by id. Every id is named, also when
 * somebody deletes all songs: a song that another tab stored meanwhile is not
 * among them and stays.
 */
export interface UvrDeleteNotice {
  readonly sessionIds: readonly string[]
  /** The group that was deleted with them. */
  readonly groupId?: string
}

export type UvrDeleteListener = (
  notice: UvrDeleteNotice,
  source: 'same-tab' | 'other-tab',
) => void

let channel: BroadcastChannel | null = null
const listeners = new Set<UvrDeleteListener>()

/** What another tab sent, which may run another version of the app. */
function readNotice(value: unknown): UvrDeleteNotice | null {
  if (typeof value !== 'object' || value === null) return null
  const { sessionIds, groupId } = value as Record<string, unknown>
  if (
    !Array.isArray(sessionIds) ||
    !sessionIds.every((id) => typeof id === 'string') ||
    (groupId !== undefined && typeof groupId !== 'string')
  )
    return null
  return { sessionIds, groupId }
}

/** The channel, or null in a browser without one: there a list stays as it is until the next load. */
function openChannel(): BroadcastChannel | null {
  if (
    typeof window === 'undefined' ||
    typeof BroadcastChannel === 'undefined'
  ) {
    return null
  }
  try {
    const opened = new BroadcastChannel(CHANNEL_NAME)
    // Node keeps a process alive for an open channel; a browser has no unref.
    ;(opened as unknown as { unref?: () => void }).unref?.()
    return opened
  } catch {
    return null
  }
}

function tell(notice: UvrDeleteNotice, source: 'same-tab' | 'other-tab'): void {
  for (const listener of [...listeners]) {
    try {
      listener(notice, source)
    } catch (err) {
      console.warn('[uvr-session-sync] delete listener failed:', err)
    }
  }
}

/**
 * Hear of deleted songs, from this tab and from others. The channel opens
 * with the first listener and closes with the last one. Returns the way out.
 */
export function onUvrDeleteNotice(listener: UvrDeleteListener): () => void {
  listeners.add(listener)
  if (channel === null) {
    channel = openChannel()
    if (channel !== null)
      channel.onmessage = (event: MessageEvent<unknown>) => {
        const notice = readNotice(event.data)
        if (notice !== null) tell(notice, 'other-tab')
      }
  }
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0) {
      channel?.close()
      channel = null
    }
  }
}

/** Say that songs are gone from the database, to this tab and to the others. */
export function broadcastUvrDeleteNotice(notice: UvrDeleteNotice): void {
  const through = channel ?? openChannel()
  try {
    through?.postMessage(notice)
  } catch {
    // A channel that refuses: this tab still hears of it below.
  }
  if (through !== channel) through?.close()
  tell(notice, 'same-tab')
}
