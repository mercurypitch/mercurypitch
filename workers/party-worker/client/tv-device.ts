// ============================================================
// Party TV device — the remote's keys, the YouTube player's report and the
// video that keeps the screen awake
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
}

// YouTube player states.
export const ENDED = 0
export const PLAYING = 1
export const PAUSED = 2

export function stateName(state: number): string {
  switch (state) {
    case -1:
      return 'unstarted'
    case 0:
      return 'ended'
    case 1:
      return 'playing'
    case 2:
      return 'paused'
    case 3:
      return 'buffering'
    case 5:
      return 'cued'
    default:
      return `state ${state}`
  }
}

/** What the player is doing, as one line of the host's TV log. */
export function describePlayer(player: YT.Player | null): string {
  if (player === null) return 'player not ready'
  const loaded = (player.getVideoLoadedFraction() * 100).toFixed(1)
  const memory = (
    performance as Performance & {
      memory?: { usedJSHeapSize: number; jsHeapSizeLimit: number }
    }
  ).memory
  const heap =
    memory === undefined
      ? ''
      : ` heap=${Math.round(memory.usedJSHeapSize / 1048576)}/${Math.round(memory.jsHeapSizeLimit / 1048576)}MB`
  return `t=${player.getCurrentTime().toFixed(1)}/${Math.round(player.getDuration())}s ${stateName(player.getPlayerState())} loaded=${loaded}% q=${player.getPlaybackQuality()}${heap}`
}

/** Plays or drops the small looping video that keeps some TVs from dimming. */
export function setKeepAwakeVideo(on: boolean): void {
  const video = byId<HTMLVideoElement>('keepawake')
  if (on) {
    if (video.getAttribute('src') === null)
      video.setAttribute('src', '/keepawake.mp4')
    const playing = video.play() as Promise<void> | undefined
    if (playing !== undefined && typeof playing.catch === 'function') {
      playing.catch(() => undefined)
    }
  } else if (video.getAttribute('src') !== null) {
    // TVs have few video decoders; give YouTube all of them.
    video.pause()
    video.removeAttribute('src')
    video.load()
  }
}
