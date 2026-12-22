// ============================================================
// A tab picked: where it goes, and what the first Sing tab readies
// ============================================================

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { TAB_EAR_LAB, TAB_HOME, TAB_SINGING } from '@/features/tabs/constants'
import { setActiveTab } from '@/stores/ui-store'
import type * as Layer from '../onboarding/onboarding-layer'
import { pickTab } from './pick-tab'
import { moreOpen, resetRunShell } from './run-shell-store'
import type { RailItem } from './shell-navigation'
import { railItems } from './shell-navigation'

const ready = vi.hoisted(() => ({ asked: [] as unknown[] }))
vi.mock('../onboarding/onboarding-layer', async (importOriginal) => ({
  ...(await importOriginal<typeof Layer>()),
  expectOnboarding: (how: unknown) => ready.asked.push(how),
}))

// The switch is off outside a native build.
vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  NATIVE_ONBOARDING: true,
}))

const item = (tab: string | null): RailItem => {
  const found = railItems('all').find((one) => one.tab === tab)
  if (found === undefined) throw new Error(`no ${String(tab)} on the rail`)
  return found
}

beforeEach(() => {
  ready.asked = []
  resetRunShell()
  setActiveTab(TAB_HOME)
  window.location.hash = ''
})

afterEach(() => {
  resetRunShell()
  setActiveTab(TAB_HOME)
  window.location.hash = ''
})

describe('a tab picked', () => {
  it('opens More, and goes nowhere', () => {
    pickTab(item(null))

    expect(moreOpen()).toBe(true)
    expect(window.location.hash).toBe('')
  })

  it('goes to the tab, with nothing readied for any but Sing', () => {
    pickTab(item(TAB_EAR_LAB))

    expect(window.location.hash).not.toBe('')
    expect(ready.asked).toEqual([])
  })

  it('readies the onboarding on the way to Sing, its clock started in the tap', () => {
    pickTab(item(TAB_SINGING))

    expect(ready.asked).toEqual([{ entering: true }])
    expect(window.location.hash).not.toBe('')
  })

  it('readies nothing on Sing already: no arrival is coming to let it go', () => {
    setActiveTab(TAB_SINGING)

    pickTab(item(TAB_SINGING))

    expect(ready.asked).toEqual([])
  })
})
