// ============================================================
// YouTube IFrame Player API — the few typings the TV page uses
// ============================================================
//
// The API loads at run time from https://www.youtube.com/iframe_api.

declare namespace YT {
  interface PlayerEvent {
    data: number
  }

  interface PlayerOptions {
    width?: string | number
    height?: string | number
    videoId?: string
    playerVars?: Record<string, string | number>
    events?: {
      onReady?: (event: PlayerEvent) => void
      onStateChange?: (event: PlayerEvent) => void
      onError?: (event: PlayerEvent) => void
      onPlaybackQualityChange?: (event: { data: string }) => void
    }
  }

  class Player {
    constructor(element: HTMLElement | string, options: PlayerOptions)
    loadVideoById(videoId: string): void
    playVideo(): void
    pauseVideo(): void
    stopVideo(): void
    destroy?(): void
    getPlayerState(): number
    getCurrentTime(): number
    getDuration(): number
    getVideoLoadedFraction(): number
    getPlaybackQuality(): string
    getVideoData?(): {
      video_id?: string
      title?: string
      author?: string
      /** Not in YouTube's documentation, and there on 1 January 2027. */
      isLive?: boolean
    }
  }
}

interface Window {
  YT?: typeof YT
  onYouTubeIframeAPIReady?: () => void
}
