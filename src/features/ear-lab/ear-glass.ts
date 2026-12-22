// ============================================================
// Ear Lab room glass — how much of the room shows behind the bench
// ============================================================
//
// The same one-number clarity the Guitar Night rooms carry: 0 is the room
// as the bench ships it (a heavy scrim so every reading is legible), 1 is
// as open as it goes. The stylesheet derives the scrim, the vignette and
// the plate veil from it, so one slider moves everything that hides the
// photograph and nothing else. The floor is deliberate: even at 1 the
// Regulator and the dials keep enough contrast to be read.

import { createClampedPreference } from '@/lib/clamped-preference'
import { EAR_ROOM } from './ear-room.messages'

const preference = createClampedPreference({
  storageKey: 'pitchperfect_ear_room_glass',
  defaultValue: 0.55,
  min: 0,
  max: 1,
  step: 0.025,
})

export const EAR_GLASS = preference.spec

export const loadEarGlass = preference.load

export const persistEarGlass = preference.persist

/** The custom property the whole stylesheet reads. */
export const EAR_GLASS_VAR = '--ear-glass'

/** The room-clarity stops, from the most hidden to the most open. */
type EarGlassStop = 'focused' | 'soft' | 'clear' | 'open'

function clampEarGlass(value: number): number {
  if (!Number.isFinite(value)) return EAR_GLASS.defaultValue
  return Math.min(EAR_GLASS.max, Math.max(EAR_GLASS.min, value))
}

function earGlassStop(value: number): EarGlassStop {
  const clamped = clampEarGlass(value)
  if (clamped <= 0.2) return 'focused'
  if (clamped <= 0.45) return 'soft'
  if (clamped <= 0.7) return 'clear'
  return 'open'
}

/** A short, useful description for the visual room-clarity stop. */
export function earGlassLabel(value: number): string {
  return EAR_ROOM.glass(earGlassStop(value))
}

/** Keeps the otherwise visual slider understandable without seeing the room.
 *  The share is written by code, as a number is until the app formats them
 *  for its language. */
export function formatEarGlassValue(value: number): string {
  const clamped = clampEarGlass(value)
  return EAR_ROOM.glassValue({
    stop: earGlassLabel(clamped),
    percent: `${Math.round(clamped * 100)}%`,
  })
}
