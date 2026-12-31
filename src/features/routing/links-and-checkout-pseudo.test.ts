// ============================================================
// What the page says from a link or a checkout, in the pseudo-language
// ============================================================
//
// Each notice of links-and-checkout.fixture.ts, raised with the page in the
// pseudo-language: each comes through the language layer, whole, the name
// somebody gave what they shared aside. The walk is held to both modules.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/stores/billing-store', () => ({
  refreshBalance: () => undefined,
  waitForCreditGrant: async () =>
    (await import('./links-and-checkout.fixture')).credits.arrive,
}))
vi.mock('@/db/services/billing-service', () => ({
  takeExpectedCredits: () => credits.expected,
}))
vi.mock('./billing-return.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:billing-return',
    'BILLING_RETURN',
    original,
  ),
)
vi.mock('./shared-links.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:shared-links',
    'SHARED_LINKS',
    original,
  ),
)

import { withLocale } from '@/lib/i18n/testing'
import { forgetAsked, neverAsked } from '@/tests/helpers/messages-asked'
import { holdsPlain } from '@/tests/helpers/plain-letters'
import type { Happened } from './links-and-checkout.fixture'
import { credits, HAPPENED, NAME } from './links-and-checkout.fixture'

beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => undefined)
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('what is said after a link or a checkout, in the pseudo-language', () => {
  it.each(Object.keys(HAPPENED) as Happened[])(
    'turns what is said of %s',
    async (what) => {
      const said = await withLocale('en-XA', HAPPENED[what])
      expect(said).toHaveLength(1)
      expect(said.filter((line) => holdsPlain(line, [NAME]))).toEqual([])
    },
  )

  it('says every notice but the one no link can raise', async () => {
    forgetAsked()
    for (const happen of Object.values(HAPPENED)) await happen()
    expect(neverAsked('i18n:billing-return')).toEqual([])
    // Its reason is in the fixture.
    expect(neverAsked('i18n:shared-links')).toEqual(['exerciseInvalid'])
  })
})
