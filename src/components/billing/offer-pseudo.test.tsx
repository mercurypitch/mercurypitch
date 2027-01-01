// ============================================================
// The launch offer and the supporter's badge, in the pseudo-language
// ============================================================
//
// Every form of the offer's count, the sheet that says it is earned, and the
// badge of somebody who gave: the states that offer-english.test.tsx holds to
// their words, opened in English and turned as they stand. A word read once,
// or one that never left the code, would stay in English and show.
//
// Then the lines about credits that a plan for the day and the end of Karaoke
// Night's tour carry (plan-credits.ts), which are drawn by those two.
//
// The walk is held to every message of the three modules.

import { cleanup, render, screen } from '@solidjs/testing-library'
import type { Component } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { LaunchOffer } from '@/db/services/billing-service'
import { withLocale } from '@/lib/i18n/testing'
import { closeCreditsPage, openCreditsPage, } from '@/tests/helpers/credits-server'
import { STANDS, SUPPORTERS } from '@/tests/helpers/credits-states'
import { leftBehind, NOTHING } from '@/tests/helpers/left-behind'
import { neverAsked } from '@/tests/helpers/messages-asked'
import { holdsPlain } from '@/tests/helpers/plain-letters'
import { LaunchOfferProgress } from './LaunchOfferProgress'
import { LaunchOfferRewardSheet } from './LaunchOfferRewardSheet'
import { planCreditsLine } from './plan-credits'
import { SupporterBadge } from './SupporterBadge'

vi.mock('@/lib/launch-offer.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:launch-offer',
    'LAUNCH_OFFER',
    original,
  ),
)
vi.mock('./supporter-badge.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:supporter-badge',
    'SUPPORTER_BADGE',
    original,
  ),
)
vi.mock('./plan-credits.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:plan-credits',
    'PLAN_CREDITS',
    original,
  ),
)

beforeEach(openCreditsPage)
afterEach(() => {
  cleanup()
  closeCreditsPage()
})

/** What a tier is called, and the days: a page in the pseudo-language writes
 *  those as an English one. */
const GIVEN = [
  'ANTHEM',
  '23 October',
  '23 Jul 2027',
  '24 Dec',
  '10 September 2026',
]

/** What a part leaves behind as the language turns under it. */
const left = (part: string): ReturnType<typeof leftBehind> =>
  leftBehind(screen.getByTestId(part), GIVEN)

describe('the launch offer, turned', () => {
  const onSeePacks = (): void => undefined
  const FORMS: Record<string, Component<{ offer: LaunchOffer }>> = {
    'in a block': (props) => (
      <LaunchOfferProgress offer={props.offer} onSeePacks={onSeePacks} />
    ),
    'in the options sheet': (props) => (
      <LaunchOfferProgress
        offer={props.offer}
        compact
        onSeePacks={onSeePacks}
      />
    ),
    'in a row of the header': (props) => (
      <LaunchOfferProgress offer={props.offer} inline onSeePacks={onSeePacks} />
    ),
    'where the packs are on the page already': (props) => (
      <LaunchOfferProgress offer={props.offer} />
    ),
  }

  describe.each(Object.entries(FORMS))('%s', (_, Form) => {
    it.each(Object.entries(STANDS))('%s', (__, offer) => {
      render(() => <Form offer={offer} />)

      expect(left('launch-offer-progress')).toEqual(NOTHING)
    })
  })

  it('on the sheet that says it is earned', () => {
    render(() => (
      <LaunchOfferRewardSheet offer={STANDS.there} onSeePacks={onSeePacks} />
    ))

    expect(left('launch-offer-reward')).toEqual(NOTHING)
  })
})

describe("the supporter's badge, turned", () => {
  it.each(Object.entries(SUPPORTERS))('%s', (_, [label, expiresAt]) => {
    const who = { planId: 'sup-voice', label, expiresAt }
    render(() => (
      <div data-testid="badges">
        <SupporterBadge {...who} />
        <SupporterBadge {...who} verbose />
      </div>
    ))

    expect(left('badges')).toEqual(NOTHING)
  })
})

describe('what a plan says about credits', () => {
  const singer = {
    canTakePayment: true,
    signedIn: true,
    gift: null,
    balance: 0,
    cheapestPack: null,
  }

  it.each([
    ['one credit', { ...singer, balance: 1 }],
    ['some credits', { ...singer, balance: 12 }],
    [
      'none, and the least a pack costs',
      {
        ...singer,
        cheapestPack: {
          amount: 500,
          currency: 'eur',
          reference: { amount: 450, date: '2026-09-10' },
        },
      },
    ],
  ])('%s', (_, account) => {
    const {
      title,
      sub,
      reference = '',
    } = withLocale('en-XA', () => planCreditsLine(account)!)

    expect(
      [title, sub, reference].filter((line) => holdsPlain(line, GIVEN)),
    ).toEqual([])
  })
})

describe('the walk', () => {
  it.each(['i18n:launch-offer', 'i18n:supporter-badge', 'i18n:plan-credits'])(
    'asked for every message of %s',
    (id) => {
      expect(neverAsked(id)).toEqual([])
    },
  )
})
