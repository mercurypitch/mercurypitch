// The Ear Lab's catalogue in English, word for word: each faculty's name,
// and each drill's name and units, by id. The English diff compares the
// words a change holds, not where each one is read, so a name read under
// another drill's id would pass it. It would not pass these.

import { describe, expect, it } from 'vitest'
import { FACULTY_LABEL, IDENTIFICATION_DRILLS, THRESHOLD_DRILLS, } from './drills'

describe("the Ear Lab's catalogue, in English", () => {
  it('names the six faculties', () => {
    expect(Object.entries(FACULTY_LABEL)).toEqual([
      ['resolution', 'Resolution'],
      ['function', 'Function'],
      ['shape', 'Shape'],
      ['colour', 'Color'],
      ['time', 'Time'],
      ['wild', 'In The Wild'],
    ])
  })

  it('names each threshold drill, its unit and its short unit', () => {
    expect(
      THRESHOLD_DRILLS.map((drill) => [
        drill.id,
        drill.name,
        drill.unit,
        drill.unitShort,
      ]),
    ).toEqual([
      ['hairline', 'Hairline', 'cents', '¢'],
      ['beat-hunt', 'Beat Hunt', 'cents detune', '¢'],
      ['the-grid', 'The Grid', 'milliseconds', 'ms'],
      ['drift', 'Drift', '% tempo', '%'],
      ['colour', 'Color', 'dB boost', 'dB'],
      ['span', 'Span', 'notes held', 'notes'],
    ])
  })

  it('names each identification drill', () => {
    expect(
      IDENTIFICATION_DRILLS.map((drill) => [drill.id, drill.name]),
    ).toEqual([
      ['home', 'Home'],
      ['gravity', 'Gravity'],
      ['the-pull', 'The Pull'],
      ['echo', 'Echo'],
      ['contour', 'Contour'],
      ['leap', 'Leap'],
      ['stack', 'Stack'],
      ['cadence', 'Cadence'],
      ['bassline', 'Bassline'],
      ['pulse', 'Pulse'],
      ['chart', 'The Chart'],
      ['subdivide', 'Subdivide'],
    ])
  })
})
