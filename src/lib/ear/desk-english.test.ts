// The mixing desk's catalogue in English, word for word: its six bands, the
// faults Critique names, and its three drills, each by its id. The English
// diff compares the words a change holds, not where each one is read, so a
// word read under another id would pass it. It would not pass these.
//
// The bank's difficulties and payloads stand beside its names: a bank is what
// a run rates by, whatever its names are read from.

import { describe, expect, it } from 'vitest'
import { CRITIQUE_BANK, DESK_BANDS, DESK_DRILLS, DESK_FAULTS, faultOf, } from './desk'
import { DEFAULT_STAIRCASE } from './staircase'

describe("the desk's catalogue, in English", () => {
  it("names the six bands, and a mixer's word for each", () => {
    expect(DESK_BANDS.map((band) => [band.id, band.label, band.word])).toEqual([
      ['b125', '125 Hz', 'low'],
      ['b250', '250 Hz', 'low-mid'],
      ['b500', '500 Hz', 'mid'],
      ['b1k', '1 kHz', 'upper-mid'],
      ['b2k', '2 kHz', 'presence'],
      ['b4k', '4 kHz', 'air'],
    ])
  })

  it('names the six faults, short and in full', () => {
    expect(
      DESK_FAULTS.map((fault) => [fault.id, fault.label, fault.name]),
    ).toEqual([
      ['mud', 'Mud', 'Mud: a build-up around 250 Hz'],
      ['box', 'Box', 'Box: a hump around 500 Hz'],
      ['harsh', 'Harsh', 'Harsh: a peak around 3 kHz'],
      ['sibilance', 'Sibilance', 'Sibilance: a shelf of air from 8 kHz'],
      ['pumping', 'Pumping', 'Pumping: a compressor breathing on the beat'],
      ['narrow', 'Narrow', 'Narrow: the stereo folded to the middle'],
    ])
  })

  it('names each item of the bank as its fault', () => {
    expect(
      CRITIQUE_BANK.map((item) => [
        item.itemId,
        item.label,
        item.name,
        item.seed,
        item.payload,
      ]),
    ).toEqual([
      ['critique:mud', 'Mud', 'Mud: a build-up around 250 Hz', 1000, [0]],
      ['critique:box', 'Box', 'Box: a hump around 500 Hz', 1150, [1]],
      ['critique:harsh', 'Harsh', 'Harsh: a peak around 3 kHz', 1050, [2]],
      [
        'critique:sibilance',
        'Sibilance',
        'Sibilance: a shelf of air from 8 kHz',
        1100,
        [3],
      ],
      [
        'critique:pumping',
        'Pumping',
        'Pumping: a compressor breathing on the beat',
        1250,
        [4],
      ],
      [
        'critique:narrow',
        'Narrow',
        'Narrow: the stereo folded to the middle',
        1300,
        [5],
      ],
    ])
    expect(CRITIQUE_BANK.map((item) => faultOf(item.itemId)?.name)).toEqual(
      CRITIQUE_BANK.map((item) => item.name),
    )
  })

  it('names the three drills, on the settings each runs on', () => {
    const staircase = {
      ...DEFAULT_STAIRCASE,
      start: 12,
      min: 0.5,
      max: 24,
    }

    // Each spread out, so a field left behind shows here.
    expect(
      [DESK_DRILLS.colour, DESK_DRILLS.weight, DESK_DRILLS.critique].map(
        (drill) => ({ ...drill }),
      ),
    ).toEqual([
      {
        id: 'desk-colour',
        faculty: 'colour',
        name: 'Color',
        unit: 'dB boost',
        unitShort: 'dB',
        staircase,
        scale: { novice: 10, expert: 2, curve: 'log' },
      },
      {
        id: 'desk-weight',
        faculty: 'colour',
        name: 'Weight',
        unit: 'dB shelf',
        unitShort: 'dB',
        staircase: { ...staircase, start: 6, min: 0.25, max: 12 },
        scale: { novice: 6, expert: 1, curve: 'log' },
      },
      {
        id: 'desk-critique',
        faculty: 'colour',
        name: 'Critique',
        choices: 6,
        scale: { novice: 800, expert: 2000, curve: 'linear' },
      },
    ])
  })
})
