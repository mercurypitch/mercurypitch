// ============================================================
// Price places: wherever a price of ours is shown, its dated price is too
// ============================================================
//
// The dated price (referencePriceLine) belongs at the same place as the price
// itself, so a new screen that prints a plan's price has to print both. This
// reads the source for every caller of formatPrice: each one either says the
// dated price as well, or is named below with why it need not.

import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const SRC = join(process.cwd(), 'src')

/** Callers that print no price of something on sale. */
const NOT_ON_SALE: Record<string, string> = {
  'components/billing/PurchaseWithdrawals.tsx':
    'refunds of packs already bought',
}

const callers = readdirSync(SRC, { recursive: true, encoding: 'utf-8' })
  .filter((file) => /\.tsx?$/.test(file) && !/\.(test|spec)\./.test(file))
  .filter((file) => file !== join('db', 'services', 'billing-service.ts'))
  .map((file) => ({ file, code: readFileSync(join(SRC, file), 'utf-8') }))
  .filter(({ code }) => /\bformatPrice\(/.test(code))

describe('the places that show a price', () => {
  it('finds the ones there are', () => {
    expect(callers.map(({ file }) => file).sort()).toEqual([
      'components/billing/DonatePanel.tsx',
      'components/billing/PricingPanel.tsx',
      'components/billing/PurchaseWithdrawals.tsx',
      'components/billing/plan-credits.ts',
    ])
  })

  it('each say the dated price too', () => {
    const without = callers
      .filter(({ code }) => !/\breferencePriceLine\(/.test(code))
      .map(({ file }) => file)
    expect(without).toEqual(Object.keys(NOT_ON_SALE))
  })
})
