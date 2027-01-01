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

/** How long a skipped video's frame stays in the page, stopped. Taking it out
 * while the video starts or plays, and building the next one in the same
 * moment, stops an old TV for seconds. The next video takes it over. */
export const REST_MS = 1500

/** A player that takes no orders after this long has most likely lost its page
 * on the way. One that is only slow costs nothing: a skip builds the next one. */
export const BUILD_MS = 5000

export interface YouTubePlayer extends StagePlayer {
  /** Fetches YouTube's script; creates the player frame once a video needs it. */
  prepare(item?: PublicItem): void
  /** YouTube never loaded: no internet, or blocked. */
  isMissing(): boolean
  /** The IFrame API loaded, even while the player frame is removed between songs. */
  isApiReady(): boolean
  /** True while a YouTube player frame is prepared, pending, or active. One
   * that was stopped and waits for the next video doesn't count. */
  hasPlayer(): boolean
  /** The same for every video: its player takes orders. */
  isReady(): boolean
  /** Current player time, duration and active video id (for ad detection). */
  playback(): VideoPlayback | null
}

export function createYouTubePlayer(events: PlayerEvents): YouTubePlayer {
  /** Null until it takes orders. */
  let player: YT.Player | null = null
  /** A player being built, until it takes orders or leaves the page. */
  let pending: YT.Player | null = null
  let builtAt = 0
  let apiReady = false
  let wantPlayer = false
  let isAsked = false
  let missing = false
  let giveUpTimer = 0
  /** Runs while a stopped player's frame waits for the next video. */
  let restTimer = 0
  const isResting = (): boolean => restTimer !== 0
  /** The video that was loaded since the player was last stopped. */
  let loadedId: string | null = null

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
          if (player === made && loadedId !== null) onState(event.data)
        },
        onError: (event) => {
          if (player !== made || loadedId === null) return
          events.onNote(`error ${event.data} | ${describe()}`)
          events.onFailed(event.data)
        },
        onPlaybackQualityChange: (event) => {
          if (player === made) events.onNote(`quality ${event.data}`)
        },
      },
    })
    pending = made
    builtAt = Date.now()
  }

  /** Takes the player out of the page, started or not. */
  function remove(): void {
    window.clearTimeout(restTimer)
    restTimer = 0
    const made = player ?? pending
    player = null
    pending = null
    try {
      made?.destroy?.()
    } catch {
      // Already gone.
    }
    clearPlace()
  }

  function onState(state: number): void {
    events.onNote(`${stateName(state)} | ${describe()}`)
    if (state === PLAYING) events.onPlaying()
    else if (state === PAUSED) events.onPaused()
    else if (state === ENDED) events.onEnded()
  }

  function playback(): VideoPlayback | null {
    if (player === null || loadedId === null) return null
    const data =
      typeof player.getVideoData === 'function' ? player.getVideoData() : null
    return {
      time: player.getCurrentTime(),
      duration: player.getDuration(),
      videoId:
        data !== null && typeof data.video_id === 'string' ? data.video_id : '',
    }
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
      if (item !== undefined) {
        wantPlayer = true
        window.clearTimeout(restTimer)
        restTimer = 0
      }
      if (!isAsked || missing) fetchApi()
      else if (wantPlayer && apiReady && player === null && pending === null)
        create()
    },
    isApiReady: () => apiReady || player !== null,
    hasPlayer: () =>
      wantPlayer || (!isResting() && (player !== null || pending !== null)),
    isReady: () => player !== null,
    isMissing: () => missing,
    load: (item) => {
      loadedId = item.media.id
      player?.loadVideoById(loadedId)
    },
    play: () => player?.playVideo(),
    pause: () => player?.pauseVideo(),
    stop() {
      wantPlayer = false
      loadedId = null
      if (isResting() || (player === null && pending === null)) return
      // Over by itself: an end card comes next, and no frame stays behind it.
      const isOver = player?.getPlayerState() === ENDED
      // Nothing plays in a frame whose page doesn't come, and the next video
      // would wait in it as well.
      const isDead = player === null && Date.now() - builtAt > BUILD_MS
      if (isOver || isDead) {
        remove()
        return
      }
      // One that hasn't started yet knows no stopVideo.
      player?.stopVideo()
      restTimer = window.setTimeout(remove, REST_MS)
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
    spot() {
      const now = playback()
      // An ad counts its own time, under its own number.
      if (now === null || (now.videoId !== '' && now.videoId !== loadedId))
        return null
      // What goes on without end is nowhere on its way.
      if (player?.getVideoData?.().isLive === true) return null
      return { at: now.time, of: now.duration }
    },
    playback,
    describe,
  }
}
