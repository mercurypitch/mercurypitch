// ============================================================
// What the room tells the console parts it draws for the drills: where
// the question is and how it was judged.
// ============================================================

import { createContext, useContext } from 'solid-js'
import type { RoomBeat } from '@/features/ear-lab/stage-room'
import { DRILL_ROOM } from './drill-room.messages'

export interface RoomState {
  beat: () => RoomBeat
  /** The verdict while it is on the stage. */
  verdict: () => 'right' | 'wrong' | null
  sounding: () => boolean
  /** The run is on: the pinned row is the lamp and Next. */
  running: () => boolean
  /** The sealed protocol's own room (Calibration from the bench). */
  ritual: () => boolean
  /** A calibration asked for from a lead pad: "before you start" first. */
  askCalibration: (begin: () => void) => void
  /** A tap on a rhythm drill's pad. */
  tapped: () => void
}

const fallback: RoomState = {
  beat: () => 'idle',
  verdict: () => null,
  sounding: () => false,
  running: () => false,
  ritual: () => false,
  askCalibration: (begin) => begin(),
  tapped: () => undefined,
}

export const RoomContext = createContext<RoomState>(fallback)

export function useRoom(): RoomState {
  return useContext(RoomContext)
}

/** A pad's name as it is said: "Minor second", "flat 3, Me". The ordinals
 *  spelled out are the English names' own ("Minor 2nd"): another language
 *  writes its names as they are said. */
export function spokenLabel(label: string, sub?: string): string {
  const spell = (text: string): string =>
    text
      .replace(/\b2nd\b/gu, 'second')
      .replace(/\b3rd\b/gu, 'third')
      .replace(/\b4th\b/gu, 'fourth')
      .replace(/\b5th\b/gu, 'fifth')
      .replace(/\b6th\b/gu, 'sixth')
      .replace(/\b7th\b/gu, 'seventh')
      .replace(/♭([^\s♭♯]*)/gu, (_, degree: string) =>
        DRILL_ROOM.flat({ degree }),
      )
      .replace(/♯([^\s♭♯]*)/gu, (_, degree: string) =>
        DRILL_ROOM.sharp({ degree }),
      )
      .trim()
  if (sub === undefined || sub === '') return spell(label)
  // A short mark over its name in words ("m2" over "Minor 2nd", "7"
  // over "Dominant 7th") is said by the name alone.
  if (sub.length > label.length + 2 && /\p{L}{4,}/u.test(sub)) {
    return spell(sub)
  }
  return `${spell(label)}, ${spell(sub)}`
}
