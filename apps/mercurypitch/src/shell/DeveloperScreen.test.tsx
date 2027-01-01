// ============================================================
// The Developer screen's Replay the onboarding
// ============================================================
//
// A test build replays the native onboarding from here, as on a new
// install. With Cloud it brings beat 9's offer back too, and says so; a
// build without Cloud has no offer to bring back, and says nothing of one.
import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { TAB_HOME } from '@/features/tabs/constants'

/** A build with the native onboarding, and with Cloud until a case says. */
const build = vi.hoisted(() => ({ cloud: true }))

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  NATIVE_ONBOARDING: true,
  get KARAOKE_IMPORT() {
    return build.cloud
  },
}))

const calls = vi.hoisted(() => ({
  offerReplayed: 0,
  offersForgotten: 0,
  tabs: [] as string[],
}))

vi.mock('../onboarding/onboarding-offer', () => ({
  replayOnboardingOffer: () => {
    calls.offerReplayed += 1
  },
}))
vi.mock('@/features/karaoke-room/cloud-offer-store', () => ({
  forgetUnaskedOffers: () => {
    calls.offersForgotten += 1
  },
}))
vi.mock('./shell-navigation', () => ({
  goToTab: (tab: string) => {
    calls.tabs.push(tab)
  },
}))

const session = vi.hoisted(() => ({
  signedOut: false,
  held: false,
  subscribed: false,
  plan: false,
  phone: false,
}))
vi.mock('@/features/karaoke-room/phone-plan', () => ({
  planOnPhone: () => session.phone,
}))
vi.mock('@/features/karaoke-room/plan-note', () => ({
  planSignedOut: () => session.plan,
}))
const started = vi.hoisted(() => ({ times: 0 }))
vi.mock('./new-person', () => ({
  startAsNewPerson: () => {
    started.times += 1
  },
}))
vi.mock('@/features/karaoke-room/karaoke-songs', () => ({
  karaokeSongs: () => ({ subscribed: session.subscribed }),
}))
vi.mock('@/db/services/auth-service', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  needsSignIn: () => session.signedOut,
  accountHeld: () => session.held,
}))

import { DeveloperScreen } from './DeveloperScreen'

beforeEach(() => {
  build.cloud = true
  calls.offerReplayed = 0
  calls.offersForgotten = 0
  calls.tabs = []
  session.signedOut = false
  session.held = false
  session.subscribed = false
  session.plan = false
  session.phone = false
  started.times = 0
})

afterEach(cleanup)

/** The row, its line, and what a tap on it did. */
function replay(): {
  said: string
  offered: number
  forgot: number
  tabs: string[]
} {
  render(() => <DeveloperScreen />)
  const row = screen.getByTestId('dev-replay-onboarding')
  const said = row.querySelector('.mp-dev__row-sub')?.textContent ?? ''
  fireEvent.click(row)
  return {
    said,
    offered: calls.offerReplayed,
    forgot: calls.offersForgotten,
    tabs: calls.tabs,
  }
}

describe('Replay the onboarding', () => {
  it('brings its Cloud offer back with it in a build with Cloud, and says so', () => {
    const { said, offered, forgot, tabs } = replay()

    expect(said).toMatch(
      /opens the onboarding, with its Cloud offer after the sung line\.$/u,
    )
    expect([offered, forgot]).toEqual([1, 1])
    expect(tabs).toEqual([TAB_HOME])
  })

  it('brings no offer back in a build without Cloud, and says nothing of one', () => {
    build.cloud = false
    const { said, offered, forgot, tabs } = replay()

    expect(said).toMatch(/opens the onboarding\.$/u)
    expect(said).not.toMatch(/Cloud|offer/u)
    expect([offered, forgot]).toEqual([0, 0])
    expect(tabs).toEqual([TAB_HOME])
  })
})

// The owner's phone, 27 Dec 2026: the row promised a new install, on a phone
// signed out of an account, where Subscribe cannot go as it does for a new
// person.
describe('where a replay parts from a new install', () => {
  it('promises no offer where the account signed out of has the plan', () => {
    session.signedOut = true
    session.plan = true

    expect(replay().said).toContain('the offer stays away')
  })

  it('promises no offer where the phone’s own Apple account is subscribed', () => {
    session.phone = true

    expect(replay().said).toContain(
      "this one's Apple account is subscribed, so the account page says so and the offer stays away",
    )
  })

  it('says so on a phone signed out of an account', () => {
    session.signedOut = true

    expect(replay().said).toContain(
      'Not as on a new install: this phone is signed out of an account',
    )
  })

  it('promises a subscriber no offer', () => {
    session.held = true
    session.subscribed = true

    expect(replay().said).toContain(
      'this phone is subscribed, so the offer stays away',
    )
  })

  it('says so on a phone signed in', () => {
    session.held = true

    expect(replay().said).toContain(
      'Not as on a new install: this phone is signed in',
    )
  })

  it('says nothing of it on a phone that never had an account', () => {
    expect(replay().said).not.toContain('Not as on')
  })
})

// The pseudo-language, and a language still being translated, are reached
// from here and from nowhere else in a test build: the Developer screen is
// only in a build with the portable console (NativeShell.tsx), and so is the
// pseudo-language (store-contents.mjs shippedLocales).
describe('the Language preview', () => {
  it('is a section of its own, under Welcome', () => {
    render(() => <DeveloperScreen />)

    const sections = [
      ...document.querySelectorAll('[data-developer-section]'),
    ].map((node) => node.getAttribute('data-developer-section'))
    const preview = screen.getByRole('radiogroup', { name: 'Language preview' })

    expect(sections.slice(0, 2)).toEqual(['welcome', 'language'])
    expect(preview.textContent).toContain('Match this phone (English)')
  })
})

describe('Start as a new person', () => {
  it('says what comes of a subscription, and nothing of one in a build without Cloud', () => {
    const says = (): string =>
      screen.getByTestId('dev-new-person').textContent ?? ''
    render(() => <DeveloperScreen />)
    expect(says()).toContain('A subscription stays with the phone')
    cleanup()

    build.cloud = false
    render(() => <DeveloperScreen />)
    expect(says()).toContain('Songs and settings stay.')
    expect(says()).not.toMatch(/subscri/iu)
  })

  it('is on the screen of a build with the onboarding, and starts at a tap', () => {
    render(() => <DeveloperScreen />)

    fireEvent.click(screen.getByTestId('dev-new-person'))

    expect(started.times).toBe(1)
  })
})
