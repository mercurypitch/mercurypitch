// ============================================================
// What the page says from a link or a checkout, in English
// ============================================================
//
// Every notice of shared-links.ts and billing-return.ts, word for word, with
// the name somebody gave their melody in it.
//
// Written before the English moved into messages, and left as it was by the
// move.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/stores/billing-store', () => ({
  refreshBalance: () => undefined,
  waitForCreditGrant: async () =>
    (await import('./links-and-checkout.fixture')).credits.arrive,
}))
vi.mock('@/db/services/billing-service', () => ({
  takeExpectedCredits: () => credits.expected,
}))

import type { Happened } from './links-and-checkout.fixture'
import { credits, HAPPENED } from './links-and-checkout.fixture'

beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => undefined)
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

const SAID: Record<Happened, string> = {
  'a donation that went through':
    'Thank you for supporting Mercury Pitch. Your supporter perks are being applied.',
  'a donation called off': 'Donation cancelled.',
  'a payment whose credits nobody counted':
    'Payment received. Credits are being added to your account.',
  'a payment whose credits came': 'Credits added. You are all set.',
  'a payment whose credits are late':
    'Your payment went through, but the credits are taking longer than usual. They are added automatically. If they have not appeared within a few hours, open Account and use Contact us.',
  'a checkout called off': 'Checkout cancelled.',
  'a melody from a link': 'Loaded shared melody: Late set',
  'a melody of no notes': 'Shared melody is empty or invalid',
  'an exercise from a link': 'Loaded shared exercise: Late set',
  'a routine from a link': 'Loaded shared routine: Late set',
  'a routine over one under way':
    'Loaded shared routine. Your previous progress was replaced.',
  'a routine of no steps': 'Shared routine has no segments',
  'a link of an old version':
    'This shared link may have expired or was created in an older version.',
  'a short link that ran out': 'This shared link has expired or is invalid.',
  'a short link to something broken':
    'Shared content is corrupted or in an older format.',
  'a short link to a melody': 'Loaded shared melody: Late set',
  'a link asked for with no melody open': 'No melody to share',
  'a link copied': 'Share link copied!',
  'a link that would not copy': 'Failed to copy link',
}

describe('what is said after a link or a checkout', () => {
  it.each(Object.keys(HAPPENED) as Happened[])(
    'says it of %s',
    async (what) => {
      expect(await HAPPENED[what]()).toEqual([SAID[what]])
    },
  )
})
