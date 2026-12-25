// ============================================================
// Room glass: how much of a room's picture you can see
// ============================================================
//
// Every room that stands in a photograph has the same slider: one number,
// where 0 is the room as it shipped and 1 is as open as it goes, and four
// words for the stretches between. The scale is here. What a room keeps for
// itself is where its choice is stored, where a first visit starts, which
// custom property its stylesheet reads, and its words.

import type { ClampedPreference } from './clamped-preference'
import { createClampedPreference } from './clamped-preference'

/** The four stops, from the most veiled to the most open. */
export type RoomGlassStop = 'focused' | 'soft' | 'clear' | 'open'

export interface RoomGlass extends ClampedPreference {
  /** The stop a value stands in. */
  readonly stop: (value: number) => RoomGlassStop
  /** The value in whole percent. */
  readonly percent: (value: number) => number
}

export interface RoomGlassOptions {
  /** Where the choice survives a reload. One key to a room. */
  readonly storageKey: string
  /** What a first visit gets. */
  readonly defaultValue: number
}

export function createRoomGlass(options: RoomGlassOptions): RoomGlass {
  const preference = createClampedPreference({
    ...options,
    min: 0,
    max: 1,
    step: 0.025,
  })
  const { defaultValue, min, max } = preference.spec

  const clamp = (value: number): number =>
    Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : defaultValue

  const stop = (value: number): RoomGlassStop => {
    const clamped = clamp(value)
    if (clamped <= 0.2) return 'focused'
    if (clamped <= 0.45) return 'soft'
    if (clamped <= 0.7) return 'clear'
    return 'open'
  }

  const percent = (value: number): number => Math.round(clamp(value) * 100)

  return { ...preference, stop, percent }
}
