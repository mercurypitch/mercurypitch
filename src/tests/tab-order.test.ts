import { describe, expect, it } from 'vitest'
import { TAB_META } from '@/components/AppNavTabs'
import type { ActiveTab } from '@/features/tabs/constants'
import { isTabVisible, MAX_INLINE_GROUP_TABS, MOBILE_BAR_TAB_PRIORITY, mobileBarTabs, PRIMARY_TABS, splitGroupTabs, TAB_ANALYSIS, TAB_CHALLENGES, TAB_COMMUNITY, TAB_COMPOSE, TAB_EAR_LAB, TAB_EXERCISES, TAB_GUITAR, TAB_HOME, TAB_JAM, TAB_KARAOKE, TAB_LEADERBOARD, TAB_PATH, TAB_PIANO, TAB_PROGRESS, TAB_SETTINGS, TAB_SINGING, TAB_STUDIO_NIGHT, TAB_VOICE_HISTORY, tabGroupOf, tabGroups, tabOrder, visibleTabOrder, } from '@/features/tabs/constants'
import { tabFullName } from '@/lib/tab-names'

// These tests pin the single source of truth that drives BOTH the visible tab
// bar (AppNavTabs) and the mobile swipe navigation (App.tsx). If a tab is
// reordered, both follow automatically — and these guard against regressions
// like Guitar/Exercises drifting out of order on swipe.
describe('tab order', () => {
  it('flattens the groups in declared order', () => {
    const fromGroups = tabGroups().flatMap((g) => [...g.tabs])
    expect([...tabOrder()]).toEqual(fromGroups)
  })

  it('has no duplicate tabs across groups', () => {
    expect(new Set(tabOrder()).size).toBe(tabOrder().length)
  })

  it('keeps Piano immediately before Guitar (the instrument selector order)', () => {
    const guitar = tabOrder().indexOf(TAB_GUITAR)
    const piano = tabOrder().indexOf(TAB_PIANO)
    expect(piano).toBeGreaterThanOrEqual(0)
    expect(guitar).toBe(piano + 1)
  })

  it('includes every tab the swipe gesture steps through', () => {
    // Regression: Exercises used to be missing from the hand-maintained swipe
    // array, so swiping skipped it entirely.
    for (const tab of [TAB_PIANO, TAB_GUITAR, TAB_EXERCISES, TAB_CHALLENGES]) {
      expect(tabOrder()).toContain(tab)
    }
  })

  it('keeps Progress immediately after Path', () => {
    const path = tabOrder().indexOf(TAB_PATH)
    const progress = tabOrder().indexOf(TAB_PROGRESS)

    expect(path).toBeGreaterThanOrEqual(0)
    expect(progress).toBe(path + 1)
  })

  it('keeps Hear Yourself immediately after Progress', () => {
    const progress = tabOrder().indexOf(TAB_PROGRESS)
    const voiceHistory = tabOrder().indexOf(TAB_VOICE_HISTORY)

    expect(progress).toBeGreaterThanOrEqual(0)
    expect(voiceHistory).toBe(progress + 1)
  })

  it.each(['all', 'singing', 'guitar', 'piano'] as const)(
    'keeps Progress visible in simple mode for the %s scope',
    (scope) => {
      expect(visibleTabOrder(scope, 'simple')).toContain(TAB_PROGRESS)
    },
  )

  it('pins the Progress navigation identity and accessible label', () => {
    expect(TAB_META[TAB_PROGRESS]).toMatchObject({ id: 'tab-progress' })
    expect(tabFullName(TAB_PROGRESS)).toBe('Practice progress')
  })
})

describe('tab groups', () => {
  it('keeps orientation and personal records together in You', () => {
    const you = tabGroups().find((group) => group.id === 'you')
    expect(you?.tabs).toEqual([
      TAB_HOME,
      TAB_PATH,
      TAB_PROGRESS,
      TAB_VOICE_HISTORY,
    ])
    expect(tabGroupOf(TAB_VOICE_HISTORY)?.id).toBe('you')
  })

  it('keeps the Practice group an instrument selector plus drills', () => {
    const practice = tabGroups().find((g) => g.id === 'practice')
    expect(practice?.tabs).toEqual([
      TAB_SINGING,
      TAB_PIANO,
      TAB_GUITAR,
      TAB_EXERCISES,
      TAB_CHALLENGES,
      TAB_EAR_LAB,
    ])
  })

  it('keeps Play for performing and other people — the drills went to Practice', () => {
    // The vocal challenges lived in Play while they carried the Legend and
    // the trophies. Once both moved out, what remained was scored drills, and
    // a drill beside the exercise library is where a singer looks for one.
    const play = tabGroups().find((g) => g.id === 'play')
    expect(play?.tabs).toEqual([
      TAB_KARAOKE,
      TAB_JAM,
      TAB_COMMUNITY,
      TAB_LEADERBOARD,
    ])
    expect(tabGroupOf(TAB_CHALLENGES)?.id).toBe('practice')
  })

  it('never lets Settings overflow — it is the way back from simple mode', () => {
    const studio = tabGroups().find((g) => g.id === 'studio')
    expect(studio).toBeDefined()
    const { inline } = splitGroupTabs(
      studio?.tabs ?? [],
      TAB_COMPOSE,
      studio?.maxInline,
    )
    expect(inline).toContain(TAB_SETTINGS)
  })

  it('gives every group a label and at least one tab', () => {
    for (const group of tabGroups()) {
      expect(group.label.length).toBeGreaterThan(0)
      expect(group.tabs.length).toBeGreaterThan(0)
    }
  })
})

describe('splitGroupTabs', () => {
  const four: ActiveTab[] = [TAB_SINGING, TAB_GUITAR, TAB_PIANO, TAB_EXERCISES]

  it('leaves a group at or under the cap alone', () => {
    const { inline, overflow } = splitGroupTabs(
      [TAB_HOME, TAB_PATH],
      TAB_HOME,
      MAX_INLINE_GROUP_TABS,
    )
    expect(inline).toEqual([TAB_HOME, TAB_PATH])
    expect(overflow).toEqual([])
  })

  it('folds everything past the cap into the overflow', () => {
    const { inline, overflow } = splitGroupTabs(four, TAB_SINGING)
    expect(inline).toEqual([TAB_SINGING, TAB_GUITAR, TAB_PIANO])
    expect(overflow).toEqual([TAB_EXERCISES])
  })

  it('promotes an overflowed active tab into the last inline slot', () => {
    // The bar must always show where you are; hiding the current tab in a
    // menu is worse than showing one fewer choice.
    const { inline, overflow } = splitGroupTabs(four, TAB_EXERCISES)
    expect(inline).toEqual([TAB_SINGING, TAB_GUITAR, TAB_EXERCISES])
    expect(overflow).toEqual([TAB_PIANO])
  })

  it('keeps declared order in the overflow after a promotion', () => {
    const five: ActiveTab[] = [...four, TAB_ANALYSIS]
    const { inline, overflow } = splitGroupTabs(five, TAB_ANALYSIS)
    expect(inline).toEqual([TAB_SINGING, TAB_GUITAR, TAB_ANALYSIS])
    expect(overflow).toEqual([TAB_PIANO, TAB_EXERCISES])
  })

  it('never drops or duplicates a tab', () => {
    for (const active of four) {
      const { inline, overflow } = splitGroupTabs(four, active)
      const all = [...inline, ...overflow]
      expect(new Set(all).size).toBe(four.length)
      expect([...all].sort()).toEqual([...four].sort())
    }
  })

  it('honours a per-group cap override', () => {
    const { inline, overflow } = splitGroupTabs(four, TAB_SINGING, 4)
    expect(inline).toEqual(four)
    expect(overflow).toEqual([])
  })
})

describe('simple mode after the regrouping', () => {
  // Regression guard: simple mode used to be defined as "the practice group
  // plus Settings". Moving Home and Path into their own group would have
  // silently taken the daily hub away from every simple-mode user.
  it('keeps Home and the Ascent reachable', () => {
    expect(isTabVisible(TAB_HOME, 'all', 'simple')).toBe(true)
    expect(isTabVisible(TAB_PATH, 'all', 'simple')).toBe(true)
  })

  it('keeps Hear Yourself reachable for every replay-owning practice scope', () => {
    expect(isTabVisible(TAB_VOICE_HISTORY, 'singing', 'simple')).toBe(true)
    expect(visibleTabOrder('singing', 'simple')).toContain(TAB_VOICE_HISTORY)
    expect(isTabVisible(TAB_VOICE_HISTORY, 'guitar', 'simple')).toBe(true)
    expect(visibleTabOrder('guitar', 'simple')).toContain(TAB_VOICE_HISTORY)
    expect(isTabVisible(TAB_VOICE_HISTORY, 'piano', 'simple')).toBe(true)
    expect(visibleTabOrder('piano', 'simple')).toContain(TAB_VOICE_HISTORY)
  })

  it('keeps the Play surfaces and MIDI composition in advanced mode', () => {
    expect(isTabVisible(TAB_KARAOKE, 'all', 'simple')).toBe(false)
    expect(isTabVisible(TAB_LEADERBOARD, 'all', 'simple')).toBe(false)
    expect(isTabVisible(TAB_COMPOSE, 'all', 'simple')).toBe(false)
  })

  it('brings the vocal challenges into simple mode with the other drills', () => {
    // They are practice now, so a simple-mode singer gets them the way they
    // get Exercises — and only a singer: the scope stays singing-only.
    expect(isTabVisible(TAB_CHALLENGES, 'singing', 'simple')).toBe(true)
    expect(visibleTabOrder('singing', 'simple')).toContain(TAB_CHALLENGES)
    expect(isTabVisible(TAB_CHALLENGES, 'guitar', 'simple')).toBe(false)
    expect(isTabVisible(TAB_CHALLENGES, 'piano', 'advanced')).toBe(false)
  })

  it('keeps Settings, the way back out of simple mode', () => {
    expect(isTabVisible(TAB_SETTINGS, 'all', 'simple')).toBe(true)
  })

  it('shows nothing simple mode does not already allow', () => {
    const simple = visibleTabOrder('all', 'simple')
    for (const tab of simple) {
      expect([...PRIMARY_TABS, TAB_SETTINGS, TAB_STUDIO_NIGHT]).toContain(tab)
    }
  })
})

describe('primary groups and phone priority', () => {
  it('derives the primary tabs from the You and Practice groups', () => {
    const expected = tabGroups()
      .filter((g) => ['you', 'practice'].includes(g.id))
      .flatMap((g) => [...g.tabs])
    expect([...PRIMARY_TABS]).toEqual(expected)
  })

  it('puts Home first, so the phone bar always opens on the hub', () => {
    expect(MOBILE_BAR_TAB_PRIORITY[0]).toBe(TAB_HOME)
  })

  it.each([
    ['all', TAB_SINGING],
    ['singing', TAB_SINGING],
    ['guitar', TAB_GUITAR],
    ['piano', TAB_PIANO],
  ] as const)(
    'keeps the %s scope instrument in the fourth phone slot',
    (scope, instrument) => {
      expect(mobileBarTabs(scope, 'advanced')).toEqual([
        TAB_HOME,
        TAB_PATH,
        TAB_PROGRESS,
        instrument,
      ])
    },
  )

  it('keeps Hear Yourself in More without hiding it in simple singing mode', () => {
    const bar = mobileBarTabs('singing', 'simple')
    const more = visibleTabOrder('singing', 'simple').filter(
      (tab) => !bar.includes(tab),
    )

    expect(bar).not.toContain(TAB_VOICE_HISTORY)
    expect(more).toContain(TAB_VOICE_HISTORY)
  })
})

// Studio owns local audio projects across all recording instruments.
describe('Studio navigation', () => {
  it.each(['all', 'singing', 'guitar', 'piano'] as const)(
    'is reachable in simple and advanced %s',
    (scope) => {
      expect(isTabVisible(TAB_STUDIO_NIGHT, scope, 'simple')).toBe(true)
      expect(isTabVisible(TAB_STUDIO_NIGHT, scope, 'advanced')).toBe(true)
    },
  )
  it('keeps the persisted Create group identity and leaves Settings visible', () => {
    const group = tabGroupOf(TAB_STUDIO_NIGHT)!
    expect(group.id).toBe('studio')
    expect(group.label).toBe('Create')
    expect(group.tabs[0]).toBe(TAB_STUDIO_NIGHT)
    expect(
      splitGroupTabs(group.tabs, TAB_STUDIO_NIGHT, group.maxInline).inline,
    ).toContain(TAB_SETTINGS)
    expect(TAB_META[TAB_STUDIO_NIGHT]?.id).toBe('tab-studio-night')
  })
})
