// ============================================================
// Party TV YouTube player — YouTube's embedded player as a stage player
// ============================================================
//
// Nothing is ever drawn over it, no part of it is hidden, and it stops when
// the page is (docs/plans/karaoke-party.md has YouTube's rules).

import type { PublicItem } from '../src/protocol'
import { byId } from './common'
import type { PlayerEvents, StagePlayer } from './tv-player'
import type { VideoPlayback } from './video-lyrics-api'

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

/** So long the slowest TV may take to fetch YouTube's script and start it. */
const GIVE_UP_MS = 20000

export interface YouTubePlayer extends StagePlayer {
  /** Fetches YouTube's script; creates the player frame once a video needs it. */
  prepare(item?: PublicItem): void
  /** YouTube never loaded: no internet, or blocked. */
  isMissing(): boolean
  /** The IFrame API loaded, even while the player frame is removed between songs. */
  isApiReady(): boolean
  /** True while a YouTube player frame is prepared, pending, or active. */
  hasPlayer(): boolean
  /** The same for every video: its player takes orders. */
  isReady(): boolean
  /** Current player time, duration and active video id (for ad detection). */
  playback(): VideoPlayback | null
}

export function createYouTubePlayer(events: PlayerEvents): YouTubePlayer {
  /** Null until it takes orders. */
  let player: YT.Player | null = null
  /** A player being built; cleared if stop() runs before onReady. */
  let pending: YT.Player | null = null
  let apiReady = false
  let wantPlayer = false
  let isAsked = false
  let missing = false
  let giveUpTimer = 0

  /** Fetches YouTube's script. It does nothing a second time as long as it finds
   * what the first one left. */
  function fetchApi(): void {
    const page: Window = window
    page.YT = undefined
    apiReady = false
    isAsked = true
    missing = false
    window.clearTimeout(giveUpTimer)
    giveUpTimer = window.setTimeout(giveUp, GIVE_UP_MS)
    const script = document.createElement('script')
    script.src = 'https://www.youtube.com/iframe_api'
    script.onerror = giveUp
    document.head.appendChild(script)
  }

  function giveUp(): void {
    window.clearTimeout(giveUpTimer)
    if (player !== null || apiReady) return
    missing = true
    events.onReady()
  }

  /** The API puts its frame in the element's place. One that never came to life
   * or finished makes room for the next, leaving no iframe in the page. */
  function clearPlace(): void {
    const old = byId('player')
    const place = document.createElement('div')
    place.id = old.id
    old.parentNode?.replaceChild(place, old)
  }

  function create(): void {
    const api = window.YT
    if (api === undefined || player !== null || pending !== null) return
    apiReady = true
    clearPlace()
    const made = new api.Player('player', {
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
          window.clearTimeout(giveUpTimer)
          if (pending !== made) {
            try {
              made.destroy?.()
            } catch {
              // Already removed.
            }
            return
          }
          pending = null
          player = made
          missing = false
          events.onReady()
        },
        onStateChange: (event) => {
          if (player === made) onState(event.data)
        },
        onError: (event) => {
          if (player !== made) return
          events.onNote(`error ${event.data} | ${describe()}`)
          events.onFailed(event.data)
        },
        onPlaybackQualityChange: (event) => {
          if (player === made) events.onNote(`quality ${event.data}`)
        },
      },
    })
    pending = made
  }

  function onState(state: number): void {
    events.onNote(`${stateName(state)} | ${describe()}`)
    if (state === PLAYING) events.onPlaying()
    else if (state === PAUSED) events.onPaused()
    else if (state === ENDED) events.onEnded()
  }

  function describe(): string {
    if (player === null) return 'player not ready'
    const loaded = (player.getVideoLoadedFraction() * 100).toFixed(1)
    return `t=${player.getCurrentTime().toFixed(1)}/${Math.round(player.getDuration())}s ${stateName(player.getPlayerState())} loaded=${loaded}% q=${player.getPlaybackQuality()}`
  }

  window.onYouTubeIframeAPIReady = () => {
    window.clearTimeout(giveUpTimer)
    apiReady = true
    missing = false
    if (wantPlayer) create()
    else events.onReady()
  }

  return {
    prepare(item) {
      if (item !== undefined) wantPlayer = true
      if (!isAsked || missing) fetchApi()
      else if (wantPlayer && apiReady && player === null && pending === null)
        create()
    },
    isApiReady: () => apiReady || player !== null,
    hasPlayer: () => player !== null || pending !== null || wantPlayer,
    isReady: () => player !== null,
    isMissing: () => missing,
    load: (item) => player?.loadVideoById(item.media.id),
    play: () => player?.playVideo(),
    pause: () => player?.pauseVideo(),
    stop() {
      wantPlayer = false
      const target = player ?? pending
      player = null
      pending = null
      if (target !== null) {
        try {
          target.stopVideo()
          target.destroy?.()
        } catch {
          // Already gone.
        }
      }
      clearPlace()
    },
    score: () => null,
    finish: () => null,
    print: () => null,
    isPaused: () => player !== null && player.getPlayerState() === PAUSED,
    // Unstarted or cued long after it was loaded: autoplay was refused.
    isStuck: () => {
      const state = player === null ? null : player.getPlayerState()
      return state === -1 || state === 5
    },
    playback: () => {
      if (player === null) return null
      const data =
        typeof player.getVideoData === 'function' ? player.getVideoData() : null
      return {
        time: player.getCurrentTime(),
        duration: player.getDuration(),
        videoId:
          data !== null && typeof data.video_id === 'string'
            ? data.video_id
            : '',
      }
    },
    describe,
  }
}
