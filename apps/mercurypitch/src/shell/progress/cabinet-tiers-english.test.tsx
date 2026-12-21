// ============================================================
// A badge's tier as the phone's cabinet draws it, pinned before it moves
// ============================================================
//
// The phone's cabinet sheet drew a tier from its id: "gold", under the
// badge's name. As a message it must read the same, so this opens the sheet
// and reads the words under each badge. It was written before the words
// moved into their messages module (src/features/progress) and stays as it
// is through the move.

import { afterEach, describe, expect, it } from 'vitest'
import { BADGE_TIERS, cabinetOfEachTier, } from '@/features/progress/cabinet-tiers.fixture'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import { MilestonesCard } from './ProgressMarks'

let view: RenderedShell | null = null

afterEach(() => {
  view?.unmount()
  view = null
  document.body.innerHTML = ''
})

describe("the phone cabinet's badges", () => {
  it('draws each tier under the name of its badge', () => {
    view = renderShell(() => (
      <MilestonesCard milestones={[]} cabinet={cabinetOfEachTier()} />
    ))
    view.container
      .querySelector<HTMLButtonElement>('[data-testid="progress-cabinet"]')
      ?.click()
    const words = BADGE_TIERS.map((tier) => {
      const badge = document.querySelector(
        `[data-testid="progress-cabinet-sheet"] [data-badge="${tier}"]`,
      )
      return ['.mp-prog-cabinet-badge__name', '.mp-prog-meta'].map(
        (part) => badge?.querySelector(part)?.textContent,
      )
    })
    expect(words).toEqual([
      ['Mark 1', 'bronze'],
      ['Mark 2', 'silver'],
      ['Mark 3', 'gold'],
      ['Mark 4', 'platinum'],
    ])
  })
})
