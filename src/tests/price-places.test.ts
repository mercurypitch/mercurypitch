// ============================================================
// Price places: wherever a price of ours is shown, its dated price is too
// ============================================================
//
// The dated price (referencePriceLine) belongs at the same place as the price
// itself, so a new screen that prints a plan's price has to print both. This
// reads the source for every caller of formatPrice: each one either says the
// dated price as well, or is named below with why it need not.
//
// Two amounts come from elsewhere and carry no dated price: the phone app's
// Cloud subscription, which the app store sells and prices itself
// (CloudOffer.tsx prints the store's own text), and the amounts in old release
// notes (CHANGELOG.md), which say what a release brought.

import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const SRC = join(process.cwd(), 'src')

/** Callers that print no price of something on sale. */
const NOT_ON_SALE: Record<string, string> = {
  'components/billing/PurchaseWithdrawals.tsx':
    'refunds of packs already bought',
  'components/billing/tier-price.ts':
    'separation tiers (formatTierPrice), which cost credits, not money',
}

const callers = readdirSync(SRC, { recursive: true, encoding: 'utf-8' })
  .filter((file) => /\.tsx?$/.test(file) && !/\.(test|spec)\./.test(file))
  .filter((file) => file !== join('lib', 'price-format.ts'))
  .map((file) => ({ file, code: readFileSync(join(SRC, file), 'utf-8') }))
  .filter(({ code }) => /\bformatPrice\(/.test(code))

describe('the places that show a price', () => {
  it('finds the ones there are', () => {
    expect(callers.map(({ file }) => file).sort()).toEqual([
      'components/billing/DonatePanel.tsx',
      'components/billing/PricingPanel.tsx',
      'components/billing/PurchaseWithdrawals.tsx',
      'components/billing/plan-credits.ts',
      'components/billing/tier-price.ts',
      'features/onboarding/one-song/OwnSong.tsx',
    ])
  })

  it('each say the dated price too', () => {
    const without = callers
      .filter(({ code }) => !/\breferencePriceLines?\(/.test(code))
      .map(({ file }) => file)
    expect(without.sort()).toEqual(Object.keys(NOT_ON_SALE).sort())
  })
})
