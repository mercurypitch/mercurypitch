// ============================================================
// The shell in a build without the Piano and Guitar rooms
// ============================================================
//
// PIANO_GUITAR (store-contents.mjs) turned off: More lists neither room, and
// the second tab is Sing whatever the singer's account says they practice.

import { afterEach, describe, expect, it, vi } from 'vitest'
import { TAB_GUITAR, TAB_PIANO, TAB_SINGING } from '@/features/tabs/constants'

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IS_NATIVE_BUILD: true,
  PIANO_GUITAR: false,
}))

import { MoreSheet } from './MoreSheet'
import type { RenderedShell } from './render-for-test'
import { renderShell } from './render-for-test'
import { railItems, selectedRailItem, stageFor } from './shell-navigation'

let view: RenderedShell | null = null
afterEach(() => {
  view?.unmount()
  view = null
})

describe('the shell without Piano and Guitar', () => {
  it('keeps Karaoke in More, and drops the two rooms', () => {
    view = renderShell(() => (
      <MoreSheet
        open={() => true}
        onClose={vi.fn()}
        onPushSettings={vi.fn()}
        onPushAccount={vi.fn()}
        onPushDeveloper={vi.fn()}
        onPushLeagues={vi.fn()}
        onPushLegend={vi.fn()}
        onPushCommunity={vi.fn()}
      />
    ))
    const rows = [
      ...document.querySelectorAll<HTMLElement>('[data-more-item]'),
    ].map((row) => row.dataset.moreItem)

    expect(rows).toContain('karaoke')
    expect(rows).toContain('settings')
    expect(rows).not.toContain('piano')
    expect(rows).not.toContain('guitar')
    expect(document.querySelector('.mp-more')?.textContent).not.toMatch(
      /piano|guitar/iu,
    )
  })

  it.each(['all', 'singing', 'guitar', 'piano'] as const)(
    'has Sing for its second tab when the account says %s',
    (scope) => {
      const stage = railItems(scope)[1]

      expect(stage).toEqual({ id: 'stage', label: 'Sing', tab: TAB_SINGING })
      expect(stageFor(scope)).toBe('sing')
      expect(selectedRailItem(TAB_SINGING, scope)).toBe('stage')
    },
  )

  it('marks More for an address of either room, before it goes Home', () => {
    expect(selectedRailItem(TAB_PIANO, 'piano')).toBe('more')
    expect(selectedRailItem(TAB_GUITAR, 'guitar')).toBe('more')
  })
})
