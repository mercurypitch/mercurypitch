// Leaving First Light by a link to a page of its own: over for the device at
// once, drawn until that page is here, and closed when Back brings this one
// as it was left.

import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { flowOpen, leaveOnboardingByLink, openBeat, resetOnboarding, } from './onboarding-store'
import { setShowWelcome, showWelcome } from './ui-store'

const shown = (persisted: boolean): void => {
  window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted }))
}

beforeEach(() => {
  resetOnboarding()
  setShowWelcome(true)
  openBeat('questions')
})
afterEach(resetOnboarding)

describe('First Light, left by a link', () => {
  it('is over for the device at once, and stays drawn', () => {
    leaveOnboardingByLink(false)

    expect(showWelcome()).toBe(false)
    expect(localStorage.getItem('pitchperfect_onboarding_done')).toContain('1')
    expect(flowOpen()).toBe(true)
  })

  it('closes when Back brings the page as it was left, and only then', () => {
    leaveOnboardingByLink(false)

    shown(false)
    expect(flowOpen()).toBe(true)
    shown(true)
    expect(flowOpen()).toBe(false)
  })

  it('spends nothing on a replay', () => {
    leaveOnboardingByLink(true)

    expect(showWelcome()).toBe(true)
    shown(true)
    expect(flowOpen()).toBe(false)
  })
})
