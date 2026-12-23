// ============================================================
// latency-route-copy — what the latency wizard says on a TV or Bluetooth
// ============================================================
//
// The wizard's words for a run on a route with a delay of its own
// (REQ-TV-096), where the phone's own advice is wrong. More volume does not
// help a TV whose automatic volume plays every click after the first one
// quieter (the 0.8.41 test, at TV volume 100), and a round trip too late to
// keep usually means the sound alone goes to the TV, which AirPlay buffers
// for about two seconds, rather than the mirrored screen with it.
//
// The words are `mic-latency.messages.ts`'s, read when a run fails.
//
// Tests: src/features/mic-feedback/latency-route-copy.test.ts.

import { formatFixed } from '@/lib/i18n/format'
import type { RouteLatencyResult } from '@/lib/mic-latency-route'
import type { LatencyRoute } from '@/stores/mic-latency-store'
import { MIC_LATENCY, MIC_LATENCY_ENGLISH } from './mic-latency.messages'

/**
 * Said before a run on a TV: where to hold the phone, and what hides clicks.
 * The English, which the wizard's tests look for: the wizard draws
 * `MIC_LATENCY.tvNote`, in the app language.
 */
export const TV_RUN_NOTE: string = MIC_LATENCY_ENGLISH.tvNote

/** Whether the sound comes from a TV on this route, rather than a speaker. */
export function isTvRoute(route: LatencyRoute | null): boolean {
  return route === 'airplay' || route === 'hdmi'
}

/** A round trip too late to keep, in words, with what to try by route. */
function tooLateCopy(heardMs: number, route: LatencyRoute): string {
  const from = isTvRoute(route) ? MIC_LATENCY.theTv : MIC_LATENCY.theSpeaker
  // Tenths of a second, rounded in whole numbers: 2050 ms says 2.1, where
  // `(2.05).toFixed(1)` would say 2.0.
  const seconds = formatFixed(Math.round(heardMs / 100) / 10, 1)
  return MIC_LATENCY.tooLate(route, { from, seconds })
}

/**
 * A failed run on `route` in words, or null where the phone's own words
 * fit (a median at or below zero says the same thing anywhere).
 */
export function routeFailureCopy(
  result: RouteLatencyResult,
  route: LatencyRoute,
): string | null {
  const tv = isTvRoute(route)
  switch (result.failure) {
    case 'too-late':
      return tooLateCopy(result.heardMs ?? 0, route)
    case 'too-few-hits':
      return tv ? MIC_LATENCY.tooFewHitsTv : MIC_LATENCY.tooFewHitsSpeaker
    case 'not-heard':
      return tv ? MIC_LATENCY.notHeardTv : MIC_LATENCY.notHeardSpeaker
    default:
      return null
  }
}
