// The two sets of names for the pages: the English one that the voice
// commands and a crash report read (features/tabs/constants.ts), and the one
// the menus draw (tab-names.messages.ts). They are written in two files, so
// this holds them together: a page renamed in one of them is renamed in the
// other.

import { afterEach, describe, expect, it } from 'vitest'
import { TAB_LAB, tabGroups, tabLabel, tabOrder, } from '@/features/tabs/constants'
import { loadExperimentalFeatures, resetExperimentalFeaturesStoreForTests, } from '@/stores/experimental-features-store'
import { tabFullName, tabGroupName, tabName } from './tab-names'

async function switchStudio(enabled: boolean): Promise<void> {
  await loadExperimentalFeatures({
    base: 'https://api.test',
    fetcher: async () => Response.json({ studio: enabled }),
  })
}

afterEach(() => {
  resetExperimentalFeaturesStoreForTests()
})

describe.each([true, false])('the names with Studio %s', (studio) => {
  it('are the English set, for every page in a menu', async () => {
    await switchStudio(studio)

    expect(tabOrder().map(tabName)).toEqual(tabOrder().map(tabLabel))
    expect(tabOrder().length).toBe(studio ? 18 : 17)
  })

  it('are the English set, for every group', async () => {
    await switchStudio(studio)

    expect(tabGroups().map(tabGroupName)).toEqual(
      tabGroups().map((group) => group.label),
    )
    expect(tabGroups().at(-1)?.label).toBe(studio ? 'Create' : 'Studio')
  })
})

describe('what a tab says to a screen reader', () => {
  it('holds the name on the tab, so that who says it aloud finds it', () => {
    for (const tab of tabOrder()) {
      expect(tabFullName(tab).toLowerCase(), tab).toContain(
        tabName(tab).toLowerCase(),
      )
    }
  })

  it('is the name alone where that says enough', () => {
    expect(
      tabOrder().filter((tab) => tabFullName(tab) === tabName(tab)),
    ).toEqual([
      'home',
      'challenges',
      'ear-lab',
      'karaoke',
      'community',
      'leaderboard',
      'settings',
    ])
  })
})

describe('a page of the Lab, which no menu has', () => {
  it('goes by its id, so that one put in a menu without a name is seen above', () => {
    expect(tabName(TAB_LAB)).toBe(TAB_LAB)
    expect(tabFullName(TAB_LAB)).toBe(TAB_LAB)
    expect(tabOrder()).not.toContain(TAB_LAB)
  })
})
