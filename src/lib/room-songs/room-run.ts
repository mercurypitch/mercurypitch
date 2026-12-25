// ============================================================
// A finished run, as the phone keeps it
// ============================================================
//
// Enough to say how the next one went against it, and no more: which song,
// which part or hands, from which bar, how fast, and what landed.

export interface RoomRunFacts {
  /** The part or the hands, and the bar it began at: like against like. */
  readonly lane: string
  readonly landed: number
  readonly asked: number
  /** 1 is as written. */
  readonly speed: number
  /** The bar that caught the player, counted from 1, or null. */
  readonly weakestBar: number | null
  /** ISO date and time. */
  readonly endedAt: string
}

const isCount = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0

/** A stored run, or null when the row is damaged. */
export function readRoomRun(stored: unknown): RoomRunFacts | null {
  if (typeof stored !== 'object' || stored === null) return null
  const run = stored as Partial<RoomRunFacts>
  if (
    typeof run.lane !== 'string' ||
    !isCount(run.landed) ||
    !isCount(run.asked) ||
    run.landed > run.asked ||
    typeof run.speed !== 'number' ||
    !(run.speed > 0) ||
    typeof run.endedAt !== 'string' ||
    Number.isNaN(Date.parse(run.endedAt))
  ) {
    return null
  }
  return {
    lane: run.lane,
    landed: run.landed,
    asked: run.asked,
    speed: run.speed,
    weakestBar: isCount(run.weakestBar) ? run.weakestBar : null,
    endedAt: run.endedAt,
  }
}

export interface RunChange {
  /** More notes landed than last time, or fewer. */
  readonly by: number
  readonly since: string
  /** How fast that run was, where it was another speed. */
  readonly thenSpeed: number | null
}

/**
 * How a run went against the last one like it. Runs that asked for another
 * number of notes, one of them stopped halfway, have nothing to say to each
 * other.
 */
export function changeSince(
  run: RoomRunFacts,
  earlier: readonly RoomRunFacts[],
): RunChange | null {
  const last = [...earlier]
    .sort((left, right) => right.endedAt.localeCompare(left.endedAt))
    .find((one) => one.lane === run.lane && one.asked === run.asked)
  if (last === undefined) return null
  return {
    by: run.landed - last.landed,
    since: last.endedAt,
    thenSpeed: last.speed === run.speed ? null : last.speed,
  }
}
