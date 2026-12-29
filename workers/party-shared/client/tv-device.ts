// ============================================================
// Party TV device — remote key codes, wake lock, and Chromium 68 font guard
// ============================================================

import { byId } from './dom'

// keyCode values: browsers on both LG webOS and Samsung Tizen still report them.
export const KEY = {
  ok: 13,
  escape: 27,
  left: 37,
  up: 38,
  right: 39,
  down: 40,
  play: 415,
  pause: 19,
  stop: 413,
  rewind: 412,
  playPause: 179,
  playPauseTizen: 10252,
  fastForward: 417,
  nextTrack: 176,
  nextTrackTizen: 10233,
  colorRed: 403,
  colorGreen: 404,
  colorYellow: 405,
  colorBlue: 406,
  info: 457,
  digit0: 48,
  digit1: 49,
  digit2: 50,
  digit3: 51,
  backTizen: 10009,
}

/** The page's memory, where the engine tells, for the TV log. */
export function heapLine(): string {
  const memory = (
    performance as Performance & {
      memory?: { usedJSHeapSize: number; jsHeapSizeLimit: number }
    }
  ).memory
  if (memory === undefined) return ''
  const mb = (bytes: number): number => Math.round(bytes / 1048576)
  return ` heap=${mb(memory.usedJSHeapSize)}/${mb(memory.jsHeapSizeLimit)}MB`
}

/** Plays or drops the small looping video that keeps some TVs from dimming. */
export function setKeepAwakeVideo(
  on: boolean,
  src = '/party/keepawake.mp4',
): void {
  const video = byId<HTMLVideoElement>('keepawake')
  if (on) {
    const alreadySet = video.getAttribute('src') === src
    if (!alreadySet) video.setAttribute('src', src)
    if (alreadySet && !video.paused) return
    const playing = video.play() as Promise<void> | undefined
    if (playing !== undefined && typeof playing.catch === 'function') {
      playing.catch(() => undefined)
    }
  } else if (video.getAttribute('src') !== null) {
    // TVs have few video decoders; free it when not needed.
    video.pause()
    video.removeAttribute('src')
    video.load()
  }
}

export interface TvMediaSessionHandlers {
  onPlay?: () => void
  onPause?: () => void
  onNext?: () => void
}

/** Hooks OS-level remote Play/Pause/Next buttons (Samsung One Remote) via MediaSession. */
export function bindTvMediaSession(handlers: TvMediaSessionHandlers): void {
  const ms = (
    navigator as Navigator & {
      mediaSession?: {
        setActionHandler?: (
          action: string,
          handler: (() => void) | null,
        ) => void
      }
    }
  ).mediaSession
  if (ms === undefined || typeof ms.setActionHandler !== 'function') return
  const bind = (action: string, fn: (() => void) | undefined): void => {
    if (fn === undefined) return
    try {
      ms.setActionHandler?.(action, fn)
    } catch {
      // Unsupported media session action on this browser.
    }
  }
  bind('play', handlers.onPlay)
  bind('pause', handlers.onPause)
  bind('nexttrack', handlers.onNext)
}

type WakeLockNavigator = Navigator & {
  wakeLock?: { request(type: 'screen'): Promise<unknown> }
}

/** Asks the browser not to dim the screen. Only HTTPS pages may. */
export function holdScreen(): void {
  const lock = (navigator as WakeLockNavigator).wakeLock
  if (lock !== undefined) lock.request('screen').catch(() => undefined)
}

/** Asks for the whole screen, so the browser's tabs and address bar go. */
export function fillScreen(): void {
  const page = document.documentElement as HTMLElement & {
    webkitRequestFullscreen?: () => void
  }
  try {
    if (typeof page.requestFullscreen === 'function') {
      const asked = page.requestFullscreen() as Promise<void> | undefined
      if (asked !== undefined) asked.catch(() => undefined)
    } else if (typeof page.webkitRequestFullscreen === 'function') {
      page.webkitRequestFullscreen()
    }
  } catch {
    // The page works in the window it has.
  }
}

function widthPerPixel(size: number): number {
  const probe = document.createElement('span')
  probe.style.cssText = `position:absolute;visibility:hidden;white-space:nowrap;font:700 ${size}px Inter`
  probe.textContent = 'Scan to add songs'
  document.body.appendChild(probe)
  const width = probe.getBoundingClientRect().width
  document.body.removeChild(probe)
  return width / size
}

/**
 * Chromium 68 (LG's 2020 sets) spaces variable Inter as if every size were
 * ~33 px: headlines pile up and small text falls apart. Fall back to the TV's
 * own typeface when detected.
 */
export function checkTypeface(): void {
  const fonts = (document as { fonts?: FontFaceSet }).fonts
  if (fonts === undefined) return
  fonts
    .load('700 40px Inter')
    .then(() => {
      const ratio = widthPerPixel(20) / widthPerPixel(80)
      if (ratio > 1.15 || ratio < 0.85)
        document.documentElement.className = 'no-inter'
    })
    .catch(() => undefined)
}
