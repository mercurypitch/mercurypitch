// ============================================================
// Party TV YouTube player — YouTube's embedded player as a stage player
// ============================================================
//
// Nothing is ever drawn over it, no part of it is hidden, and it stops when
// the page is (docs/plans/karaoke-party.md has YouTube's rules).

import type { PlayerEvents, StagePlayer } from './tv-player'

// YouTube's player states.
const ENDED = 0
const PLAYING = 1
const PAUSED = 2
const STATE_NAMES: Record<string, string> = {
  '-1': 'unstarted',
  '0': 'ended',
  '1': 'playing',
  '2': 'paused',
  '3': 'buffering',
  '5': 'cued',
}

function stateName(state: number): string {
  return STATE_NAMES[String(state)] ?? `state ${state}`
}

export interface YouTubePlayer extends StagePlayer {
  /** YouTube's script never loaded: no internet, or blocked. */
  isMissing(): boolean
}

export function createYouTubePlayer(events: PlayerEvents): YouTubePlayer {
  let player: YT.Player | null = null
  let ready = false
  let missing = false

  function create(): void {
    const api = window.YT
    if (api === undefined) return
    player = new api.Player('player', {
      width: '100%',
      height: '100%',
      playerVars: {
        autoplay: 1,
        controls: 1,
        rel: 0,
        playsinline: 1,
        iv_load_policy: 3,
        fs: 0,
        enablejsapi: 1,
        origin: `${window.location.protocol}//${window.location.host}`,
      },
      events: {
        onReady: () => {
          ready = true
          events.onReady()
        },
        onStateChange: (event) => onState(event.data),
        onError: (event) => {
          events.onNote(`error ${event.data} | ${describe()}`)
          events.onFailed(event.data)
        },
        onPlaybackQualityChange: (event) =>
          events.onNote(`quality ${event.data}`),
      },
    })
  }

  function onState(state: number): void {
    events.onNote(`${stateName(state)} | ${describe()}`)
    if (state === PLAYING) events.onPlaying()
    else if (state === PAUSED) events.onPaused()
    else if (state === ENDED) events.onEnded()
  }

  function describe(): string {
    if (player === null || !ready) return 'player not ready'
    const loaded = (player.getVideoLoadedFraction() * 100).toFixed(1)
    return `t=${player.getCurrentTime().toFixed(1)}/${Math.round(player.getDuration())}s ${stateName(player.getPlayerState())} loaded=${loaded}% q=${player.getPlaybackQuality()}`
  }

  window.onYouTubeIframeAPIReady = create
  const script = document.createElement('script')
  script.src = 'https://www.youtube.com/iframe_api'
  script.onerror = () => {
    missing = true
    events.onReady()
  }
  document.head.appendChild(script)

  return {
    prepare: () => undefined,
    isReady: () => ready,
    isMissing: () => missing,
    load: (item) => player?.loadVideoById(item.media.id),
    play: () => player?.playVideo(),
    pause: () => player?.pauseVideo(),
    stop: () => player?.stopVideo(),
    score: () => null,
    print: () => null,
    isPaused: () => player !== null && player.getPlayerState() === PAUSED,
    // Unstarted or cued long after it was loaded: autoplay was refused.
    isStuck: () => {
      const state = player === null ? null : player.getPlayerState()
      return state === -1 || state === 5
    },
    describe,
  }
}
