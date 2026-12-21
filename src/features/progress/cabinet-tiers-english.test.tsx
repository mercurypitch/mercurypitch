// ============================================================
// A badge's tier as the web's cabinet draws it, pinned before it moves
// ============================================================
//
// The cabinet drew a tier from its id: "gold", beside the badge's name. As
// a message it must read the same, so this draws the cabinet and reads the
// words on each badge's strip. It was written before the words moved into
// their messages module and stays as it is through the move. The phone's
// cabinet has its own, beside its screen.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it } from 'vitest'
import { BADGE_TIERS, cabinetOfEachTier } from './cabinet-tiers.fixture'
import { ProgressCabinet } from './ProgressCabinet'

afterEach(cleanup)

describe("the web cabinet's badges", () => {
  it('draws each tier beside the name of its badge', () => {
    render(() => <ProgressCabinet cabinet={cabinetOfEachTier()} />)
    const strips = BADGE_TIERS.map((tier) => {
      const strip = screen.getByTestId(`cabinet-badge-${tier}`).lastElementChild
      return [...(strip?.children ?? [])].map((word) => word.textContent)
    })
    expect(strips).toEqual([
      ['Mark 1', 'bronze'],
      ['Mark 2', 'silver'],
      ['Mark 3', 'gold'],
      ['Mark 4', 'platinum'],
    ])
  })
})
