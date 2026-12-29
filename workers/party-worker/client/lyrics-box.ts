// ============================================================
// Party TV video lyrics box — non-overlapping player and panel rectangles
// ============================================================
//
// Computes sibling rectangles for the 16:9 YouTube player and lyrics panel.
// Enforces YouTube's 480x270 minimum and sofa-readable type floors (24 px at
// 720p, 32 px at 1080p), moving words below or hiding them first.

import type { VideoLyricsPlace } from '../src/video-lyrics'

export const MIN_YT_WIDTH = 480
export const MIN_YT_HEIGHT = 270

export type VideoLyricsBox =
  | { readonly fits: false }
  | {
      readonly fits: true
      readonly place: VideoLyricsPlace
      readonly videoW: number
      readonly videoH: number
      readonly lyricsW: number
      readonly lyricsH: number
      readonly gap: number
      readonly floorPx: number
      readonly curPx: number
      readonly subPx: number
      readonly ctxPx: number
      readonly plainPx: number
    }

const clamp = (lo: number, hi: number, v: number): number =>
  Math.round(Math.max(lo, Math.min(hi, v)))

const MIN_SIDE_STAGE_WIDTH = 840

/** Non-overlapping pixel boxes for the 16:9 YouTube player and sibling lyrics. */
export function computeVideoLyricsBox(
  stageWidth: number,
  stageHeight: number,
  place: VideoLyricsPlace,
  screenHeight = 1080,
): VideoLyricsBox {
  const sw = Math.floor(stageWidth)
  const sh = Math.floor(stageHeight)
  if (sw < MIN_YT_WIDTH || sh < MIN_YT_HEIGHT) return { fits: false }
  // Scale sofa type floor proportionally on 960x540 TV browsers and 720p sets
  // with visible browser chrome (500..699 px), while keeping 720p/1080p/2160p
  // floors at 24/32/64 px and rejecting tiny non-TV viewports (< 500 px).
  const minFloor = screenHeight >= 500 && screenHeight < 700 ? 16 : 24
  const floor = Math.round(Math.max(minFloor, (screenHeight / 1080) * 32))
  const base = {
    fits: true as const,
    floorPx: floor,
    ctxPx: floor,
    plainPx: Math.round(floor * 1.25),
  }

  if (place === 'side' && sw >= MIN_SIDE_STAGE_WIDTH) {
    const gap = clamp(16, floor * 0.9, sw * 0.018)
    const videoW = Math.min(
      Math.floor((sw - gap) * 0.63),
      Math.floor(sh * (16 / 9)),
    )
    const videoH = Math.round(videoW * 0.5625)
    const lyricsW = sw - videoW - gap
    if (
      videoW >= MIN_YT_WIDTH &&
      videoH >= MIN_YT_HEIGHT &&
      lyricsW >= Math.round(floor * 15)
    ) {
      const curPx = clamp(floor * 1.38, floor * 1.5, videoH * 0.082)
      return {
        ...base,
        place: 'side',
        videoW,
        videoH,
        lyricsW,
        lyricsH: videoH,
        gap,
        curPx,
        subPx: Math.round(Math.max(floor, curPx * 0.78)),
      }
    }
  }

  const gap = clamp(12, floor * 0.75, sh * 0.024)
  const wantedH = clamp(floor * 7.4, floor * 8.2, sh * 0.34)
  const availForLyrics = sh - MIN_YT_HEIGHT - gap
  const minLyricsH = Math.round(floor * 6.2)
  const lyricsH =
    availForLyrics >= wantedH
      ? wantedH
      : availForLyrics >= minLyricsH
        ? availForLyrics
        : wantedH
  const maxVideoH = sh - lyricsH - gap
  if (maxVideoH < MIN_YT_HEIGHT) return { fits: false }
  const videoW = Math.min(sw, Math.floor(maxVideoH * (16 / 9)))
  const videoH = Math.round(videoW * 0.5625)
  if (videoW < MIN_YT_WIDTH || videoH < MIN_YT_HEIGHT) return { fits: false }
  const curPx = clamp(floor * 1.33, floor * 1.5, lyricsH * 0.2)
  return {
    ...base,
    place: 'below',
    videoW,
    videoH,
    lyricsW: sw,
    lyricsH,
    gap,
    curPx,
    subPx: Math.round(Math.max(floor, curPx * 0.74)),
  }
}
