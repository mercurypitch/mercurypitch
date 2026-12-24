import { createFrameRateLimiter } from '@/lib/frame-rate-limiter'
import { MOMENTS_PER_SECOND } from '@/lib/heard-run'

export interface StemMixerFrameDecision {
  /** Presentation follows every browser animation frame for smooth motion. */
  present: boolean
  /** Pitch detection and scoring run at a cadence of their own. */
  analyze: boolean
}

export interface StemMixerFrameScheduler {
  next: (nowSeconds: number) => StemMixerFrameDecision
  reset: () => void
}

/**
 * Keep visual presentation independent from expensive audio analysis.
 *
 * Firefox can drive requestAnimationFrame at 60 Hz or above. Limiting the
 * analysis work protects the main thread, but limiting presentation as well
 * makes the playhead visibly step between frames.
 *
 * That reasoning holds only while the device can actually meet the display's
 * deadline. On a television it cannot: four canvases per frame at 60 Hz starves
 * the thread that also feeds Web Audio, and the audio stutter is far more
 * noticeable than a playhead moving in 33 ms steps. So presentation takes a cap
 * too when one is supplied — `Infinity` (the default) keeps the old behaviour
 * exactly, with no limiter in the path.
 *
 * WHILE A SINGER IS SCORED, analysis keeps to the pace their judge is made for
 * (heard-run.ts), whatever the device and between two pictures if need be: the
 * two caps of a phone with four cores left it 15 moments a second out of 30. It
 * runs on the display's own frames, so a screen whose rate is no multiple of 30
 * gives a few less: 24 at 48 and 72 Hz, 25 at 75.
 */
export function createStemMixerFrameScheduler(
  maxAnalysisFramesPerSecond: number,
  maxPresentationFramesPerSecond: number = Number.POSITIVE_INFINITY,
  scoring: () => boolean = () => false,
): StemMixerFrameScheduler {
  const analysisLimiter = createFrameRateLimiter(maxAnalysisFramesPerSecond)
  const scoringLimiter = createFrameRateLimiter(MOMENTS_PER_SECOND)
  const presentationLimiter = Number.isFinite(maxPresentationFramesPerSecond)
    ? createFrameRateLimiter(maxPresentationFramesPerSecond)
    : null

  return {
    next(nowSeconds: number): StemMixerFrameDecision {
      if (!Number.isFinite(nowSeconds)) {
        return { present: false, analyze: false }
      }
      const present = presentationLimiter?.shouldRun(nowSeconds) ?? true
      return {
        present,
        // With nobody to score, a frame that is not presented needs no
        // reading, and that is the cost this cap exists to avoid.
        analyze: scoring()
          ? scoringLimiter.shouldRun(nowSeconds)
          : present && analysisLimiter.shouldRun(nowSeconds),
      }
    },
    reset(): void {
      analysisLimiter.reset()
      scoringLimiter.reset()
      presentationLimiter?.reset()
    },
  }
}
