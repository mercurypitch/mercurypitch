// ============================================================
// Sing room glass — how much of the room shows behind the trace
// ============================================================
//
// The same one-number clarity the Guitar Night and Ear Lab rooms carry, and
// deliberately the same scale (`createRoomGlass`, a `--*-glass`
// custom property, four words for the stops), because a slider that behaved
// differently in one room would be a different control wearing the same face.
//
// WHAT IT DRIVES. One thing: the room's dim scrim, which is the veil between
// the photograph and the trace. Not the top and bottom gradients — those keep
// the room header and the transport legible, and a singer who opened the room
// all the way would be opening the chrome's contrast with it.
//
// THE DEFAULT IS WHERE THE ROOM SHIPPED. 0.5 is the 25% portrait / 35%
// landscape scrim S3 chose (build brief §7), so a first visit sees exactly
// what device round 2 was reviewing; 1 takes the veil off entirely and 0
// doubles it. The stylesheet does that arithmetic — see `.scrimDim`.

import { createRoomGlass } from '@/lib/room-glass'
import { SING_ROOM } from './sing-room.messages'

const glass = createRoomGlass({
  storageKey: 'pitchperfect_sing_room_glass',
  defaultValue: 0.5,
})

export const SING_GLASS = glass.spec

export const loadSingGlass = glass.load

export const persistSingGlass = glass.persist

/** The custom property the room's stylesheet reads. */
export const SING_GLASS_VAR = '--mp-sing-glass'

/** A stop's word, in the language the app speaks (`sing-room.messages.ts`). */
export type SingGlassLabel = string

/** A short, useful description for the visual room-clarity stop. */
export function singGlassLabel(value: number): SingGlassLabel {
  return SING_ROOM.glassStop(glass.stop(value))
}

/** Keeps the otherwise visual slider understandable without seeing the room. */
export function formatSingGlassValue(value: number): string {
  return SING_ROOM.glassValue({
    stop: singGlassLabel(value),
    percent: glass.percent(value),
  })
}
