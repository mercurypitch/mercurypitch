// ============================================================
// Own song clock: what the song in work has behind it and before it
// ============================================================
//
// Runs with the page and not with the card, which goes when the panel is
// folded: the pace is measured from the splitter's start, and a card that
// comes back must not begin to measure anew. It also writes the small mark the
// folded panel shows (own-song-mark.ts).

import { createEffect, createMemo, createSignal, on, onCleanup, untrack, } from 'solid-js'
import { isExampleSession } from '@/lib/example-session'
import { formatPercent, withUnit } from '@/lib/i18n/format'
import type { SplitProgress } from '@/lib/split-pace'
import { splitMinutesExpected, splitMinutesLeft } from '@/lib/split-pace'
import { uvrModelLoad } from '@/stores/uvr-model-load'
import { getAllUvrSessionsReactive, uvrModelStatus } from '@/stores/uvr-store'
import { trackKaraoke } from './funnel'
import { OWN_SONG } from './own-song.messages'
import { setOwnSongMark } from './own-song-mark'
import { picked, uploadBusy, uploadSession, workMode } from './own-song-upload'

const TICK_MS = 5_000
const MINUTE_MS = 60_000

/**
 * What the splitter loads once, in megabytes as they travel: its model (67) and
 * its engine. An isolated page gets the full engine (26), any other the plain
 * one (3, splitter-engine.ts).
 */
const firstLoadMb = (): number =>
  globalThis.crossOriginIsolated === true ? 93 : 70
export const firstLoadSize = (): string => withUnit(String(firstLoadMb()), 'MB')

const [now, setNow] = createSignal(Date.now())
/** When the song in work was begun, or null while there is none here. */
const [begunAt, setBegunAt] = createSignal<number | null>(null)
const [pace, setPace] = createSignal<SplitProgress | null>(null)

/** The name of the song in work. */
export const workName = (): string =>
  uploadSession()?.originalFile?.name ?? picked()?.name ?? ''

/** The part of the bar that a download takes, before the song has the rest. */
const LOAD_SHARE = 10
/** Whether this song had to wait for the download. */
const [loaded, setLoaded] = createSignal(false)

/** How far the bar is, 0 to 100. One bar for both, so it never goes back. */
export const workPercent = (): number => {
  const song = uploadSession()?.progress ?? 0
  const load = uvrModelLoad()
  if (song <= 0 && load !== null) return load * LOAD_SHARE
  const before = loaded() ? LOAD_SHARE : 0
  return before + (song * (100 - before)) / 100
}

const workMinutesLeft = (): number | null => {
  const progress = pace()
  return progress === null ? null : splitMinutesLeft(progress, now())
}

/** Whole minutes of work that Cancel would throw away. */
export const minutesAtStake = (): number => {
  const began = begunAt()
  return began === null ? 0 : Math.floor((Date.now() - began) / MINUTE_MS)
}

/** The time it is expected to take, or '' for a song of unknown length. */
export const workExpected = (): string => {
  const range = splitMinutesExpected(picked()?.durationSec ?? null)
  return range === null ? '' : OWN_SONG.expected(range)
}

/** What the page says before a song is chosen: a song of some three minutes. */
const USUAL_SONG_SEC = 190
export const freeHere = (): string =>
  OWN_SONG.freeHere({
    size: firstLoadSize(),
    ...splitMinutesExpected(USUAL_SONG_SEC)!,
  })

/** Under that line: what is being done, and whether the page may go. */
export function workMore(): string {
  const session = uploadSession()
  const percent = session?.progress ?? 0
  const server = workMode() === 'server'
  const stay =
    server && (session?.apiSessionId ?? '') !== ''
      ? OWN_SONG.mayLeave
      : OWN_SONG.keepOpen
  if (session?.status === 'finalizing' || percent >= 100) return stay
  if (server ? percent > 0 : pace() !== null)
    return `${OWN_SONG.working} ${stay}`
  const range = splitMinutesExpected(picked()?.durationSec ?? null)
  return uvrModelLoad() === null || range === null
    ? stay
    : `${OWN_SONG.then(range)} ${stay}`
}

/** Where the song in work stands, in one line. */
export function workState(): string {
  const session = uploadSession()
  const percent = session?.progress ?? 0
  if (session?.status === 'finalizing' || percent >= 100) return OWN_SONG.saving
  if (workMode() === 'server') {
    return session === null || session.phase === 'queued' || percent <= 0
      ? OWN_SONG.starting
      : OWN_SONG.percent({ percent: formatPercent(Math.round(percent) / 100) })
  }
  const left = workMinutesLeft()
  if (left !== null) return OWN_SONG.left(left)
  if (uvrModelLoad() !== null)
    return OWN_SONG.loading({ size: firstLoadSize() })
  return workExpected() === '' ? OWN_SONG.starting : workExpected()
}

/** Called once by the page's runtime. */
export function runOwnSongClock(): void {
  const hasSongHere = createMemo(() =>
    getAllUvrSessionsReactive().some(
      (song) => song.status === 'completed' && !isExampleSession(song),
    ),
  )
  const splittingHere = createMemo(() => uploadBusy() && workMode() === 'local')

  createEffect(
    on(splittingHere, (busy) => {
      setPace(null)
      setLoaded(false)
      setBegunAt(busy ? Date.now() : null)
      if (!busy) return
      const timer = setInterval(() => setNow(Date.now()), TICK_MS)
      onCleanup(() => clearInterval(timer))
    }),
  )
  createEffect(() => {
    if (splittingHere() && uvrModelLoad() !== null) setLoaded(true)
  })
  // The load of the model is no pace: measure from where it is done.
  createEffect(() => {
    if (!splittingHere() || uvrModelStatus() !== 'ready') return
    const at = Date.now()
    setPace((known) => known ?? { startedAt: at, percent: 0, at })
  })
  createEffect(
    on(
      () => uploadSession()?.progress ?? 0,
      (percent) => {
        const at = Date.now()
        setNow(at)
        setPace((known) =>
          known !== null && percent > known.percent
            ? { ...known, percent, at }
            : known,
        )
      },
    ),
  )

  createEffect(() => {
    // Only a first song has the card that the mark leads to.
    if (!uploadBusy() || hasSongHere()) {
      setOwnSongMark(null)
      return
    }
    const left = workMinutesLeft()
    const percent = workPercent()
    setOwnSongMark({
      short:
        left === null
          ? formatPercent(Math.round(percent) / 100)
          : OWN_SONG.markMinutes(left),
      label: OWN_SONG.markLabel({ name: workName(), state: workState() }),
      percent,
    })
  })

  // A page that goes while the song is in work, for whatever reason.
  const left = (): void => {
    if (untrack(uploadBusy)) trackKaraoke('karaoke_upload_left')
  }
  window.addEventListener('pagehide', left)
  onCleanup(() => window.removeEventListener('pagehide', left))

  onCleanup(() => setOwnSongMark(null))
}
