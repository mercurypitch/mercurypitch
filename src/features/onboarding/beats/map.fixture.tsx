// ============================================================
// First Light's Map, state by state
// ============================================================
//
// The rooms, the one lit for what the run heard, the lines about the launch
// gift and about the voiceprint to save, and the lessons. The beat takes what
// it shows as props, so this draws it alone. The English pins and the
// pseudo-language walk read the same states.

import { cleanup, render } from '@solidjs/testing-library'
import type { MirrorResult, SteadinessResult } from '@/lib/mirror/metrics'
import { provideRoomTourDoor } from '@/lib/room-tour-door'
import { setPracticeScope, setUiMode } from '@/stores/settings-store'
import type { BeatMapProps } from './BeatMap'
import { BeatMap } from './BeatMap'

/** A voiceprint with these scores and a range of so many semitones. */
const heard = (
  steadiness: number | null,
  accuracy: number | null,
  semitones: number,
): MirrorResult => ({
  range: {
    lowMidi: 45,
    highMidi: 45 + semitones,
    lowNote: 'A2',
    highNote: 'A4',
    semitones,
    qualifyingMidis: [],
    voiceHint: 'Baritone',
  },
  steadiness:
    steadiness === null ? null : ({ score: steadiness } as SteadinessResult),
  accuracy:
    accuracy === null
      ? null
      : { score: accuracy, takes: [], scoopMedianMs: null },
})

const noop = (): void => undefined

/** What using the gift earns: a sentence of the gift's own messages. */
const OFFER =
  'Use all 5 by 14 January and your next credit pack comes with 10 extra credits.'

/** Every room is in the menu and has a tour. Call it before each. */
export function begin(): void {
  localStorage.clear()
  setPracticeScope('all')
  setUiMode('advanced')
  provideRoomTourDoor(noop, () => true)
}

/** Puts back what a state left behind it. Call it after each. */
export function clearAway(): void {
  cleanup()
  provideRoomTourDoor(noop, () => false)
  localStorage.clear()
}

const map = (props: Partial<BeatMapProps>): HTMLElement =>
  render(() => (
    <BeatMap
      voiceprint={null}
      onEnter={noop}
      onTour={noop}
      onDone={noop}
      {...props}
    />
  )).container

/** One part of the Map, by where it stands. */
const part = (root: HTMLElement, selector: string): HTMLElement => {
  const found = root.querySelector<HTMLElement>(selector)
  if (found === null) throw new Error(`the Map draws no ${selector}`)
  return found
}

/** The room that is lit, which always leads the grid. */
const lit = (props: Partial<BeatMapProps>): HTMLElement =>
  part(map(props), '[data-room]')

/** The line under the buttons: a gift, or a voiceprint to save. */
const line = (props: Partial<BeatMapProps>): HTMLElement =>
  part(map(props), '[data-side-doors] ~ p')

/** Each state of the Map, or the part of it that the state is about. */
export const MAPS = {
  'a first run, with nothing measured': () => map({}),
  'the button, when the Map is opened again': () =>
    part(map({ replay: true }), '[data-side-doors] + div'),
  'the room for a note that wavers': () =>
    lit({ voiceprint: heard(50, 80, 24) }),
  'the room for an ear that is close': () =>
    lit({ voiceprint: heard(80, 50, 24) }),
  'the room for a narrow range': () => lit({ voiceprint: heard(80, 80, 8) }),
  'the room for a solid take': () => lit({ voiceprint: heard(80, 80, 24) }),
  'Karaoke, with the gift on it': () =>
    part(
      map({ gift: { kind: 'join', credits: 5, offer: null } }),
      '[data-room="karaoke"]',
    ),
  'a gift to sign up for': () =>
    line({ gift: { kind: 'join', credits: 5, offer: OFFER } }),
  'a gift of one song to sign up for': () =>
    line({ gift: { kind: 'join', credits: 1, offer: null } }),
  'a gift that waits': () =>
    line({ gift: { kind: 'waiting', credits: 5, offer: OFFER } }),
  'a gift of one song that waits': () =>
    line({ gift: { kind: 'waiting', credits: 1, offer: null } }),
  'a voiceprint to save': () => line({ onKeep: noop }),
  'a voiceprint to save, with the gift': () =>
    line({ onKeep: noop, gift: { kind: 'keep', credits: 5, offer: null } }),
} satisfies Record<string, () => HTMLElement>

export type MapState = keyof typeof MAPS
