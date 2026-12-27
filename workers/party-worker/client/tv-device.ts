// ============================================================
// Party TV device — the remote's keys, the screen that must stay on, and what
// an older engine gets wrong
// ============================================================

import { byId } from './common'

// keyCode values: browsers on both TV platforms still report them.
export const KEY = {
  ok: 13,
  escape: 27,
  left: 37,
  up: 38,
  right: 39,
  down: 40,
  play: 415,
  pause: 19,
  playPause: 179,
  playPauseTizen: 10252,
  fastForward: 417,
  nextTrack: 176,
  backWebOs: 461,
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
export function setKeepAwakeVideo(on: boolean): void {
  const video = byId<HTMLVideoElement>('keepawake')
  if (on) {
    if (video.getAttribute('src') === null)
      video.setAttribute('src', '/party/keepawake.mp4')
    const playing = video.play() as Promise<void> | undefined
    if (playing !== undefined && typeof playing.catch === 'function') {
      playing.catch(() => undefined)
    }
  } else if (video.getAttribute('src') !== null) {
    // TVs have few video decoders; give the song all of them.
    video.pause()
    video.removeAttribute('src')
    video.load()
  }
}

type WakeLockNavigator = Navigator & {
  wakeLock?: { request(type: 'screen'): Promise<unknown> }
}

/** Asks the browser not to dim the screen. Only HTTPS pages may, and the
 * browser lets go whenever the page is hidden, so the page asks again. */
export function holdScreen(): void {
  const lock = (navigator as WakeLockNavigator).wakeLock
  if (lock !== undefined) lock.request('screen').catch(() => undefined)
}

/** Asks for the whole screen, so the browser's tabs and address bar go. Only
 * works from a key press or a click, and a TV may say no. */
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

/** How wide a line of Inter is per pixel of its size. */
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
 * Chromium 68 (LG's 2020 sets) spaces the variable Inter as if every size
 * were about 33 px: headlines pile up and small text falls apart (measured
 * 23 Dec 2026). A page that sees it uses the TV's own typeface.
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
