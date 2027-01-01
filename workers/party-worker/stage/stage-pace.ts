// ============================================================
// Party stage pace — what each part of a picture costs on this TV
// ============================================================
//
// Only on a stage that measures (client/tv-measure.ts). The stage says when
// each part of a picture is drawn, and this adds up the time. A canvas only
// notes down what it is told: the browser draws it once the page's turn is
// over, and nothing else on the page runs until it has. That time is the part
// called "browser".
//
// Tests: stage-pace.test.ts.

import type { PartyStage, StagePace } from '../client/stage-api'

/** A TV shows a picture every 16.7 ms, some every 20. After a longer gap than
 * this one it has shown the same picture twice. */
export const LATE_MS = 25

export interface PaceMeter {
  /** A picture begins. */
  begin(): void
  /** All since the last word went into this part of it. */
  drawn(part: string): void
  /** The picture is done. `time` is the display's, in ms. */
  shown(time: number): void
  /** Work between two pictures. */
  between(part: string, work: () => void): void
  /** The same, just done and timed by somebody else. */
  spent(part: string, ms: number): void
  /** Everything since the last reading. */
  read(): Omit<StagePace, 'size'>
}

export function createPaceMeter(
  now: () => number = () => performance.now(),
): PaceMeter {
  let parts: Record<string, number> = {}
  let since = now()
  let pictures = 0
  let slowest = 0
  let late = 0
  let hardest = 0
  /** The work of the picture that is on its way. */
  let work = 0
  let markedAt = 0
  /** The browser still has the last picture. */
  let isOut = false
  let lastTime: number | null = null

  function add(part: string, ms: number): void {
    parts[part] = (parts[part] ?? 0) + ms
    work += ms
  }

  function drawn(part: string): void {
    const at = now()
    add(part, at - markedAt)
    markedAt = at
  }

  function isBack(): void {
    if (!isOut) return
    isOut = false
    drawn('browser')
    hardest = Math.max(hardest, work)
    work = 0
  }

  function spent(part: string, ms: number): void {
    add(part, ms)
    // A timer that came first is no work of the browser's.
    if (isOut) markedAt += ms
  }

  // A message posted from a picture is read right after the browser's part, or
  // on a TV that is behind, after the next picture has begun.
  const turn = new MessageChannel()
  turn.port1.onmessage = isBack

  return {
    begin() {
      isBack()
      markedAt = now()
    },
    drawn,
    shown(time) {
      if (lastTime !== null) {
        const gap = time - lastTime
        slowest = Math.max(slowest, gap)
        if (gap > LATE_MS) late += 1
      }
      lastTime = time
      pictures += 1
      isOut = true
      turn.port2.postMessage(0)
    },
    between(part, run) {
      const at = now()
      run()
      spent(part, now() - at)
    },
    spent,
    read() {
      const at = now()
      const reading = {
        ms: at - since,
        pictures,
        slowest,
        late,
        hardest,
        parts,
      }
      parts = {}
      since = at
      pictures = 0
      slowest = 0
      late = 0
      hardest = 0
      return reading
    },
  }
}

/** The same stage, with what the page tells it between two pictures timed too. */
export function withPace(
  stage: PartyStage,
  meter: PaceMeter,
  canvas: Pick<HTMLCanvasElement, 'width' | 'height'>,
): PartyStage {
  return {
    ...stage,
    frame: (...args) => meter.between('messages', () => stage.frame(...args)),
    hear: (...args) => meter.between('messages', () => stage.hear(...args)),
    pace: () => ({ ...meter.read(), size: `${canvas.width}x${canvas.height}` }),
    spent: meter.spent,
  }
}
