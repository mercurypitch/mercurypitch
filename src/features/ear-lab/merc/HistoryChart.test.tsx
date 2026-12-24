// Where the report's chart prints its scale: at the end of the lines where no
// reading lies on it. A singer's first readings all stand at the right, and
// the dashed line used to run through "20 ¢".

import { cleanup, render } from '@solidjs/testing-library'
import { afterEach, describe, expect, it } from 'vitest'
import { HistoryChart } from './HistoryChart'

afterEach(cleanup)

const DAY = 86_400_000
const NOW = Date.UTC(2026, 5, 15, 12)

/** The end each of the two values is printed at, for readings of so many
 *  days ago; a threshold, so the largest lies lowest. */
function printedAt(readings: readonly (readonly [number, number])[]) {
  render(() => (
    <HistoryChart
      label="Hairline"
      points={readings.map(([days, value]) => ({
        at: NOW - days * DAY,
        value,
        sealed: false,
      }))}
      from={NOW - 84 * DAY}
      to={NOW}
      format={(value) => `${value} ¢`}
      invert
    />
  ))
  return [...document.querySelectorAll('[data-axis="y"]')].map((value) => [
    value.getAttribute('text-anchor'),
    value.getAttribute('x'),
  ])
}

describe("the scale of the report's chart", () => {
  it("goes to the left in a singer's first weeks", () => {
    const first = printedAt([
      [4, 19],
      [2, 12],
      [0, 9],
    ])
    expect(first).toEqual([
      ['start', '0'],
      ['start', '0'],
    ])
  })

  it.each([
    [
      'the line has climbed away from it',
      [
        [80, 19],
        [40, 12],
        [0, 9],
      ],
    ],
    [
      'both ends lie low',
      [
        [80, 19],
        [40, 9],
        [0, 18.8],
      ],
    ],
  ] as const)('stays at the right where %s', (_, readings) => {
    expect(printedAt(readings).map(([anchor]) => anchor)).toEqual([
      'end',
      'end',
    ])
  })
})
