// ============================================================
// ConsentBanner: the two choices and Cookie settings
// ============================================================
//
// The consent module reads the tag ids at load, so this file mocks a build
// that ships a Google tag and imports everything fresh per test. IS_TEST
// stays true, so no real gtag.js is ever requested.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/defaults', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  GOOGLE_ADS_TAG_ID: 'AW-TEST',
  GA4_MEASUREMENT_ID: 'G-TEST',
  IS_TEST: true,
}))

beforeEach(() => {
  vi.resetModules()
  localStorage.clear()
  const w = window as unknown as { __mpConsentBooted?: boolean }
  delete w.__mpConsentBooted
})

afterEach(() => {
  cleanup()
  vi.doUnmock('@/lib/page-words')
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

async function openBanner() {
  const consent = await import('@/lib/consent')
  const { ConsentBanner } = await import('./ConsentBanner')
  consent.initConsent()
  render(() => <ConsentBanner />)
  return consent
}

describe('ConsentBanner', () => {
  it('gives Accept and Decline the same styling, so neither is the default', async () => {
    // EDPB cookie banner taskforce: a brighter Accept beside a muted Decline
    // steers the choice.
    const consent = await openBanner()
    consent.openConsentSettings()

    const accept = screen.getByTestId('consent-accept')
    const decline = screen.getByTestId('consent-decline')

    expect(accept.className).toBe(decline.className)
  })

  it('shows the current choice when reopened from Cookie settings', async () => {
    const consent = await openBanner()
    consent.acceptConsent()

    consent.openConsentSettings()

    expect(screen.getByTestId('consent-status').textContent).toMatch(
      /^You accepted cookies on \d{1,2} [A-Z][a-z]+ \d{4}\.$/,
    )
  })

  it('writes the day of the choice in full, whatever the month', async () => {
    const consent = await openBanner()
    const days = Array.from({ length: 12 }, (_, month) => {
      localStorage.setItem(
        'mp.consent.v1',
        JSON.stringify({
          status: 'denied',
          at: new Date(2026, month, 9, 21, 30).getTime(),
          implicit: false,
        }),
      )
      consent.openConsentSettings()
      return screen.getByTestId('consent-status').textContent
    })

    expect(days).toEqual([
      'You declined cookies on 9 January 2026.',
      'You declined cookies on 9 February 2026.',
      'You declined cookies on 9 March 2026.',
      'You declined cookies on 9 April 2026.',
      'You declined cookies on 9 May 2026.',
      'You declined cookies on 9 June 2026.',
      'You declined cookies on 9 July 2026.',
      'You declined cookies on 9 August 2026.',
      'You declined cookies on 9 September 2026.',
      'You declined cookies on 9 October 2026.',
      'You declined cookies on 9 November 2026.',
      'You declined cookies on 9 December 2026.',
    ])
  })

  it('closes Cookie settings from its close button without changing the choice', async () => {
    const consent = await openBanner()
    consent.declineConsent()
    consent.openConsentSettings()

    fireEvent.click(
      screen.getByRole('button', { name: 'Close cookie settings' }),
    )

    expect(consent.isConsentBannerOpen()).toBe(false)
    expect(consent.consentStatus()).toBe('denied')
  })

  it('waits with a page for its words in another language', async () => {
    // Arrange: a page that opens in Spanish, its words still on their way.
    const words = Promise.withResolvers<undefined>()
    vi.doMock('@/lib/page-words', () => ({ showPageIn: () => words.promise }))
    vi.stubGlobal('__PAGE_LANGUAGES__', { mirror: ['es'] })
    vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['es-ES'])
    const { inPageLanguage } = await import('@/lib/i18n/page-language')
    const consent = await openBanner()
    consent.openConsentSettings()

    // Act
    inPageLanguage('mirror', () => {})
    const whileItWaits = screen.queryByRole('dialog')
    words.resolve(undefined)

    // Assert
    expect(await screen.findByRole('dialog')).toBeInTheDocument()
    expect(whileItWaits).toBeNull()
  })

  it('publishes the room it takes at the foot of the window while open', async () => {
    // The Voice Mirror pins its shared link's pill to the foot of a phone
    // and stands it on this, so the banner never covers it.
    const space = (): string =>
      document.documentElement.style.getPropertyValue('--consent-banner-space')
    const consent = await openBanner()
    consent.openConsentSettings()

    expect(space()).toMatch(/^\d+px$/)

    consent.acceptConsent()
    expect(consent.isConsentBannerOpen()).toBe(false)
    expect(space()).toBe('')
  })
})
