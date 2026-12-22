// ============================================================
// desk — the mixing desk's bands, faults and drills.
//
// Three drills on one source — the user's separated song when there
// is one, the house loop otherwise — each trial rendered offline
// through the fault under test. Colour asks which octave band was
// boosted, with the boost shrinking on the catalogue's staircase;
// Weight asks which of two renders carries the heavier low end;
// Critique asks the name of a fault from a bank at frozen strength.
//
// The desk reads on its own plate. Its drills take Colour's settings
// from the catalogue but record under desk ids, so the Column's
// estimate — which reads every catalogue drill — never sees them.
// ============================================================

import type { EarBankItem } from './banks'
import type { EarDeskMessages } from './desk.messages'
import { EAR_DESK } from './desk.messages'
import type { IdentificationDrill, ThresholdDrill } from './drills'
import { findIdentificationDrill, findThresholdDrill } from './drills'

/** A band and a fault are known by the ids their messages have. */
type BandId = keyof EarDeskMessages['bandWord']['cases']
type FaultId = keyof EarDeskMessages['fault']['cases']

export interface DeskBand {
  id: BandId
  hz: number
  /** Its frequency, a figure with its unit: the same in every language. */
  label: string
  /** The word a mixer would use. */
  readonly word: string
}

function band(id: BandId, hz: number, label: string): DeskBand {
  return {
    id,
    hz,
    label,
    get word(): string {
      return EAR_DESK.bandWord(id)
    },
  }
}

/** Six octave bands, low to air. */
export const DESK_BANDS: readonly DeskBand[] = [
  band('b125', 125, '125 Hz'),
  band('b250', 250, '250 Hz'),
  band('b500', 500, '500 Hz'),
  band('b1k', 1000, '1 kHz'),
  band('b2k', 2000, '2 kHz'),
  band('b4k', 4000, '4 kHz'),
]

export type FaultSpec =
  | { kind: 'peak'; hz: number; q: number; db: number }
  | { kind: 'shelf'; hz: number; db: number }
  | { kind: 'pump' }
  | { kind: 'narrow' }

/** A boost on one octave band at the staircase's level. */
export function bandBoost(band: DeskBand, db: number): FaultSpec {
  return { kind: 'peak', hz: band.hz, q: 1.1, db }
}

/** The low shelf Weight adds below 120 Hz. */
export function lowShelf(db: number): FaultSpec {
  return { kind: 'shelf', hz: 120, db }
}

export function pickBand(random: () => number = Math.random): DeskBand {
  return DESK_BANDS[
    Math.min(DESK_BANDS.length - 1, Math.floor(random() * DESK_BANDS.length))
  ]
}

export interface DeskFault {
  id: FaultId
  readonly label: string
  /** Reveal copy. */
  readonly name: string
  spec: FaultSpec
  seed: number
}

function fault(id: FaultId, spec: FaultSpec, seed: number): DeskFault {
  return {
    id,
    get label(): string {
      return EAR_DESK.fault(id)
    },
    get name(): string {
      return EAR_DESK.faultTold(id)
    },
    spec,
    seed,
  }
}

/** The faults Critique names, at frozen strengths. */
export const DESK_FAULTS: readonly DeskFault[] = [
  fault('mud', { kind: 'peak', hz: 250, q: 1, db: 7 }, 1000),
  fault('box', { kind: 'peak', hz: 500, q: 1.2, db: 7 }, 1150),
  fault('harsh', { kind: 'peak', hz: 3000, q: 1.2, db: 7 }, 1050),
  fault('sibilance', { kind: 'peak', hz: 8000, q: 0.9, db: 8 }, 1100),
  fault('pumping', { kind: 'pump' }, 1250),
  fault('narrow', { kind: 'narrow' }, 1300),
]

export const CRITIQUE_BANK: EarBankItem[] = DESK_FAULTS.map((entry, i) => ({
  itemId: `critique:${entry.id}`,
  get label(): string {
    return entry.label
  },
  get name(): string {
    return entry.name
  },
  seed: entry.seed,
  payload: [i],
}))

export function faultOf(itemId: string): DeskFault | undefined {
  return DESK_FAULTS.find((entry) => `critique:${entry.id}` === itemId)
}

// ── The desk's drills ─────────────────────────────────────────

export type DeskTrack = 'desk-colour' | 'desk-weight' | 'desk-critique'

function colourBase(): ThresholdDrill {
  const base = findThresholdDrill('colour')
  if (base === undefined) throw new Error('colour missing from catalogue')
  return base
}

function eloScale(): IdentificationDrill['scale'] {
  const base = findIdentificationDrill('stack')
  if (base === undefined) throw new Error('stack missing from catalogue')
  return base.scale
}

const COLOUR = colourBase()

/** Colour is the catalogue's drill under the desk's id; Weight and
 *  Critique are the desk's own, on the same faculty. Each is built field by
 *  field and not by a spread of the catalogue's, whose name and units are read
 *  in the app's language: a spread would read them here, once, as the app
 *  loads. */
export const DESK_DRILLS: {
  colour: ThresholdDrill
  weight: ThresholdDrill
  critique: IdentificationDrill
} = {
  colour: {
    id: 'desk-colour',
    faculty: COLOUR.faculty,
    get name(): string {
      return COLOUR.name
    },
    get unit(): string {
      return COLOUR.unit
    },
    get unitShort(): string {
      return COLOUR.unitShort
    },
    staircase: COLOUR.staircase,
    scale: COLOUR.scale,
  },
  weight: {
    id: 'desk-weight',
    faculty: COLOUR.faculty,
    get name(): string {
      return EAR_DESK.weight
    },
    get unit(): string {
      return EAR_DESK.unitShelf
    },
    get unitShort(): string {
      return COLOUR.unitShort
    },
    staircase: { ...COLOUR.staircase, start: 6, min: 0.25, max: 12 },
    scale: { novice: 6, expert: 1, curve: 'log' },
  },
  critique: {
    id: 'desk-critique',
    faculty: 'colour',
    get name(): string {
      return EAR_DESK.critique
    },
    choices: DESK_FAULTS.length,
    scale: eloScale(),
  },
}

export const DESK_TRACKS: readonly DeskTrack[] = [
  'desk-colour',
  'desk-weight',
  'desk-critique',
]
