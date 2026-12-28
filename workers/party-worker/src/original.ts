// ============================================================
// Party original singer — the artist's own voice under the guest's
// ============================================================
//
// Our songs come in two parts, the backing track and the artist's voice. The
// room keeps whether the voice is on and how loud the two are against each
// other, and the next song starts with that.

/** The slider, from the backing's end to the singer's. */
export const ORIGINAL = { least: 10, middle: 50, most: 90, step: 10 } as const

export interface OriginalSinger {
  on: boolean
  /** On the slider: ORIGINAL.least to ORIGINAL.most. */
  level: number
}

export const ORIGINAL_AT_FIRST: OriginalSinger = {
  on: false,
  level: ORIGINAL.middle,
}

/** The nearest step on the slider, or null for what is no number. */
export function originalLevel(value: unknown): number | null {
  if (typeof value !== 'number' || !isFinite(value)) return null
  const { least, most, step } = ORIGINAL
  return Math.min(most, Math.max(least, Math.round(value / step) * step))
}

const ORIGINAL_ID = /^[a-zA-Z0-9]{1,16}$/

/** A TV change id: 1 to 16 ASCII letters and digits, or undefined if invalid. */
export function originalId(value: unknown): string | undefined {
  return typeof value === 'string' && ORIGINAL_ID.test(value)
    ? value
    : undefined
}

/** How loud each part is, 0 to 1. In the middle both are as on the record.
 * Beyond it one gets softer, and neither end silences the other part. */
export function originalMix({ on, level }: OriginalSinger): {
  voice: number
  backing: number
} {
  if (!on) return { voice: 0, backing: 1 }
  return {
    voice: Math.min(1, level / ORIGINAL.middle),
    backing: Math.min(1, (100 - level) / ORIGINAL.middle),
  }
}
