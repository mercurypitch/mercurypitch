// Shared karaoke-playlist machinery: stem-URL hydration for stored sessions
// and the runner that feeds armed playlist songs into a host's mixer. Used by
// the studio's UvrPanel and the standalone Karaoke Night page — keep it free
// of app-shell (app-store) imports.

import { createEffect } from 'solid-js'
import { KARAOKE_PLAYLISTS } from '@/components/karaoke-playlists.messages'
import { hydrateStemUrls } from '@/db/services/uvr-service'
import { advance, armed, currentSong, phase, } from '@/stores/karaoke-playlist-store'
import { showNotification } from '@/stores/notifications-store'
import type { UvrSession } from '@/stores/uvr-store'
import { getAllUvrSessions, getUvrSession, saveAllUvrSessions, } from '@/stores/uvr-store'

/** Is this object URL still alive? blob: URLs only support GET (a HEAD is a
 *  spec'd network error — an earlier HEAD probe here ALWAYS failed, so every
 *  pick re-read the multi-MB stems from the db). The body is cancelled
 *  immediately; a live probe costs headers only. */
async function blobUrlAlive(url: string): Promise<boolean> {
  try {
    const res = await fetch(url)
    if (res.ok) {
      void res.body?.cancel().catch(() => {})
      return true
    }
    return false
  } catch {
    return false
  }
}

/** Make a completed session's stem URLs playable. Local sessions persist
 *  their stems as db blobs; the object URLs in the cached record die with the
 *  page that minted them, so verify liveness and re-mint from the db when
 *  needed.
 *
 *  Always verifies the record's CURRENT url — an earlier once-per-page cache
 *  went stale whenever the store record was replaced behind it (e.g. a rail
 *  remount reloading persisted sessions), which made re-picking a previously
 *  staged song a silent no-op. After a re-mint the dead URLs are revoked and
 *  the store record is healed, so every later read sees live URLs. */
export async function ensureSessionHydrated(
  session: UvrSession,
): Promise<UvrSession> {
  if (session.status !== 'completed') return session

  const candidate =
    (session.outputs?.vocal ?? '') !== ''
      ? (session.outputs?.vocal ?? '')
      : (session.outputs?.instrumental ?? '')

  if (candidate !== '' && !candidate.startsWith('blob:')) {
    // Remote stems (the demo song's R2 URLs) don't die with the page.
    return session
  }
  if (candidate.startsWith('blob:') && (await blobUrlAlive(candidate))) {
    return session
  }

  const urls = await hydrateStemUrls(session.sessionId)
  if (urls) {
    // The replaced URLs are dead (or about to be orphaned) — revoke them so
    // repeated picks don't accumulate object-URL references.
    for (const old of [session.outputs?.vocal, session.outputs?.instrumental]) {
      if (old !== undefined && old.startsWith('blob:')) {
        try {
          URL.revokeObjectURL(old)
        } catch {
          /* already revoked */
        }
      }
    }
    // Heal the store record so the next read (library pick, playlist tick)
    // starts from live URLs instead of the dead ones.
    saveAllUvrSessions(
      getAllUvrSessions().map((s) =>
        s.sessionId === session.sessionId
          ? { ...s, outputs: { ...s.outputs, ...urls } }
          : s,
      ),
    )
    return { ...session, outputs: { ...session.outputs, ...urls } }
  }
  return session
}

/** The newest armed song that was loaded, whichever page did it. */
let loaded = 0

async function loadPlaylistSong(
  sessionId: string,
  onSongReady: (hydrated: UvrSession) => void,
  outsideLibrary?: (sessionId: string) => UvrSession | undefined,
): Promise<void> {
  const session = getUvrSession(sessionId) ?? outsideLibrary?.(sessionId)
  if (!session) {
    showNotification(KARAOKE_PLAYLISTS.songGone, 'warning')
    advance()
    return
  }
  const hydrated = await ensureSessionHydrated(session)
  // A newer skip may have superseded this (async) load — bail if this song is
  // no longer the current one, so we don't clobber the mixer out of order.
  if (currentSong()?.sessionId !== sessionId) return
  // Persist freshly-hydrated stem URLs back into the session cache. Otherwise
  // revisiting this song (prev/next) re-reads the cached session, whose blob:
  // URLs are dead after a reload, and the stems fail to load — so the song
  // won't play.
  if (hydrated !== session) {
    const all = getAllUvrSessions()
    const idx = all.findIndex((s) => s.sessionId === sessionId)
    if (idx !== -1) {
      all[idx] = {
        ...all[idx],
        outputs: { ...all[idx].outputs, ...hydrated.outputs },
      }
      saveAllUvrSessions(all)
    }
  }
  onSongReady(hydrated)
}

/** Watch the playlist phase machine and hand each armed ('ready') song —
 *  hydrated and cache-persisted — to the host, which mounts it into its
 *  mixer. Call once from the component that owns the mixer view. A host with
 *  songs of its own, in no library, answers for them in `outsideLibrary`. */
export function useKaraokePlaylistRunner(
  onSongReady: (hydrated: UvrSession) => void,
  outsideLibrary?: (sessionId: string) => UvrSession | undefined,
): void {
  createEffect(() => {
    const song = currentSong()
    // Once for each time a song is armed: a new singer's name is no reason to
    // load it again, and somebody who comes back to the same song is.
    if (!song || phase() !== 'ready' || armed() === loaded) return
    loaded = armed()
    void loadPlaylistSong(song.sessionId, onSongReady, outsideLibrary)
  })
}
