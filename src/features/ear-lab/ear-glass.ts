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

import { formatHundredths } from '@/lib/i18n/format'
import { createRoomGlass } from '@/lib/room-glass'
import { EAR_ROOM } from './ear-room.messages'

const glass = createRoomGlass({
  storageKey: 'pitchperfect_ear_room_glass',
  defaultValue: 0.55,
})

export const EAR_GLASS = glass.spec

export const loadEarGlass = glass.load

export const persistEarGlass = glass.persist

/** The custom property the whole stylesheet reads. */
export const EAR_GLASS_VAR = '--ear-glass'

/** A short, useful description for the visual room-clarity stop. */
export function earGlassLabel(value: number): string {
  return EAR_ROOM.glass(glass.stop(value))
}

/** Keeps the otherwise visual slider understandable without seeing the room. */
export function formatEarGlassValue(value: number): string {
  return EAR_ROOM.glassValue({
    stop: earGlassLabel(value),
    percent: formatHundredths(glass.percent(value)),
  })
}
