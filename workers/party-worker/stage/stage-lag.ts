// ============================================================
// Party stage lag — smooth visual alignment for a delayed phone mic
// ============================================================
//
// On a TV with a phone as the microphone, the singer's pitch arrives `lag`
// seconds behind audio.currentTime (TV speaker/soundbar output delay plus
// phone mic capture, pitch smoothing and WebRTC transit). Drawing the lane at
// `position - lane` puts the singer's live pitch dot on the vertical now
// marker while keeping notes and pitch aligned on the exact same song time.
//
// `lane` eases toward the voice judge's measured lag with a bounded upward
// slew rate (< 1 s/s) so scrolling notes never stall or reverse mid-song.
// `lyrics` trails by the speaker-side portion (`lane - MIC_RETURN_SEC`) so
// words stay synced with the room audio slightly ahead of the marker.

/** Maximum lag compensation applied to the visual stage, in seconds. */
export const MAX_STAGE_LAG_SEC = 1.0
/** Typical phone-mic + pitch-smoothing + LAN return latency, in seconds. */
export const MIC_RETURN_SEC = 0.14
/** Upward slew rate (< 1 s/s so `position - lane` always moves forward). */
const UP_SLEW_PER_SEC = 0.6
/** Downward slew rate when measured lag drops. */
const DOWN_SLEW_PER_SEC = 0.8
/** Largest frame step applied at once, guarding against tab stalls. */
const MAX_DT_SEC = 0.1

export interface StageLagValues {
  readonly lane: number
  readonly lyrics: number
}

export interface StageLag {
  /** Advances smooth lag toward `targetLag` while playing and returns current offsets. */
  step(
    nowMs: number,
    playing: boolean,
    active: boolean,
    targetLag: number,
  ): StageLagValues
  /** Current offsets without advancing the clock. */
  read(): StageLagValues
  /** Resets offsets for a new song. */
  reset(): void
}

function clampLag(lag: number): number {
  if (!Number.isFinite(lag) || lag <= 0) return 0
  return Math.min(MAX_STAGE_LAG_SEC, lag)
}

function valuesFor(lane: number): StageLagValues {
  return {
    lane,
    lyrics: Math.max(0, lane - MIC_RETURN_SEC),
  }
}

export function createStageLag(): StageLag {
  let lane = 0
  let engaged = false
  let lastMs: number | null = null

  return {
    step(nowMs, playing, active, targetLag) {
      if (active) engaged = true
      if (!engaged) {
        lastMs = nowMs
        return valuesFor(0)
      }
      const target = clampLag(targetLag)
      if (!playing || lastMs === null) {
        lastMs = nowMs
        return valuesFor(lane)
      }
      const dt = Math.min(MAX_DT_SEC, Math.max(0, (nowMs - lastMs) / 1000))
      lastMs = nowMs
      const delta = target - lane
      if (delta > 0) {
        lane = Math.min(target, lane + UP_SLEW_PER_SEC * dt)
      } else if (delta < 0) {
        lane = Math.max(target, lane - DOWN_SLEW_PER_SEC * dt)
      }
      return valuesFor(lane)
    },
    read: () => valuesFor(lane),
    reset() {
      lane = 0
      engaged = false
      lastMs = null
    },
  }
}
