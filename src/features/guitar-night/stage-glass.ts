// ============================================================
// Guitar Night room glass — how much of the room you can actually see
// ============================================================
//
// Four rooms ship as photographs (see `backdrops.ts`), and until now almost
// none of them reached the eye: the backdrop veils itself with two dark
// gradients, and fourteen `backdrop-filter` rules sit on top, the stage chrome
// alone contributing six of them at 10–12px over surfaces at 72% opacity. On
// the darker rooms — Velvet Rehearsal especially — the picked room was a
// rumour.
//
// This is the one number that opens it back up. Unlike Karaoke Night's
// `--kn-alpha`, which IS a surface alpha, this is a clarity: **0 is exactly
// the room as it shipped**, 1 is as open as it goes. CSS derives three things
// from it — surface alpha, blur radius and the backdrop's own veil — so one
// slider moves everything that was hiding the photograph, and a value of zero
// can always be read as "nothing here changed".
//
// The default is deliberately not 0. The complaint that prompted this was
// about the *default* being too heavy, so a first visit gets a room already
// partway open; the slider is for taste from there.

import type { RoomGlassStop } from '@/lib/room-glass'
import { createRoomGlass } from '@/lib/room-glass'

const glass = createRoomGlass({
  storageKey: 'pitchperfect_gn_room_glass',
  defaultValue: 0.55,
})

export const GUITAR_NIGHT_GLASS = glass.spec

export const loadGuitarNightGlass = glass.load

export const persistGuitarNightGlass = glass.persist

/** The custom property the whole stylesheet reads. */
export const GUITAR_NIGHT_GLASS_VAR = '--gn-glass'

export type GuitarNightGlassLabel = 'Focused' | 'Soft' | 'Clear' | 'Open'

const LABELS: Record<RoomGlassStop, GuitarNightGlassLabel> = {
  focused: 'Focused',
  soft: 'Soft',
  clear: 'Clear',
  open: 'Open',
}

/** A short, useful description for the visual room-clarity stop. */
export function guitarNightGlassLabel(value: number): GuitarNightGlassLabel {
  return LABELS[glass.stop(value)]
}

/** Keeps the otherwise visual slider understandable without seeing the room. */
export function formatGuitarNightGlassValue(value: number): string {
  return `${guitarNightGlassLabel(value)} · ${glass.percent(value)}% room visibility`
}
