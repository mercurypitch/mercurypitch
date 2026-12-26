import { onCleanup } from 'solid-js'
import { isTvDevice } from '@/lib/device-tier'

/**
 * Lets a television's remote out of the stage's lyrics: Down goes to Play, Up to
 * the first button of the stage's head.
 *
 * The TV's browser moves the focus there. Chromium 87 (LG, 2022) goes into the
 * lyrics and stops at each line, twice when it has to scroll: 60 presses of Down
 * didn't reach Play. Today's Chrome goes past them to the time bar, as long as
 * the lyrics have no key listener of their own, which would make them a stop.
 * So this listens on the window.
 */
export function leaveLyricsOnTv(
  lyrics: HTMLElement,
  lines: () => readonly unknown[],
  play: () => HTMLElement | undefined,
): void {
  if (!isTvDevice()) return
  const onKeyDown = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || !(event.target instanceof Node)) return
    if (!lyrics.contains(event.target) || lines().length === 0) return
    const next =
      event.key === 'ArrowDown'
        ? play()
        : event.key === 'ArrowUp'
          ? lyrics.parentElement?.querySelector('button')
          : undefined
    if (!next) return
    event.preventDefault()
    next.focus()
  }
  window.addEventListener('keydown', onKeyDown)
  onCleanup(() => window.removeEventListener('keydown', onKeyDown))
}
