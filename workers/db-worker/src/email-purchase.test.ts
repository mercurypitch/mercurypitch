import { describe, expect, it } from 'vitest'
import { ABOUT_URL, REPO_URL } from './email'
import type { MailOrigins } from './email-layout'
import { MAIL_ART, WORDMARK_PATH } from './email-layout'
import type { PurchaseEmailVars } from './email-purchase'
import { renderPurchaseEmail } from './email-purchase'

// Links and pictures on different hosts, so a test can tell which one a URL
// was built from.
const APP = 'https://app.test'
const PICTURES = 'https://pictures.test'
const ORIGINS: MailOrigins = {
  appOrigin: APP,
  assetOrigin: PICTURES,
  sender: undefined,
}

// Made up: the real values are the owner's TRADER_* vars.
const TRADER = {
  name: 'Sample Trader',
  address: '1 Sample Street, 00000 Sampletown',
  email: 'sales@example.test',
  vatId: 'XX000000000',
}

const STARTER: PurchaseEmailVars = {
  ...ORIGINS,
  packLabel: 'Starter',
  credits: 20,
  balance: 23,
  amountMinor: 500,
  currency: 'eur',
  orderDateIso: '2026-10-08T12:00:00.000Z',
  terms: 'refund_unused',
  trader: TRADER,
}

const purchase = (vars: Partial<PurchaseEmailVars> = {}) =>
  renderPurchaseEmail({ ...STARTER, ...vars })

const hrefs = (html: string): string[] =>
  [...html.matchAll(/href="([^"]*)"/g)].map((m) => m[1].replace(/&amp;/g, '&'))

/** What a reader sees: tags dropped, entities decoded, spaces collapsed. */
function visibleText(html: string): string {
  return html
    .replace(/<head>[\s\S]*?<\/head>/, '')
    .replace(/<\/?(?:a|span|strong)\b[^>]*>/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&middot;/g, '·')
    .replace(/&rsaquo;/g, '›')
    .replace(/&copy;/g, '©')
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
}

describe('the purchase mail', () => {
  it('says how many credits are ready', () => {
    expect(purchase().subject).toBe('Your 20 credits are ready')
    expect(purchase({ credits: 1 }).subject).toBe('Your 1 credit is ready')
    expect(purchase({ credits: 1000 }).subject).toBe(
      'Your 1,000 credits are ready',
    )
  })

  it('shows the pack, what landed, the new balance and the payment', () => {
    const text = visibleText(purchase().html)
    expect(text).toContain('Starter pack')
    expect(text).toContain('Thank you. Your credits are in.')
    expect(text).toContain('+20 credits')
    expect(text).toContain('New balance: 23 credits')
    expect(text).toContain('€5.00 · 8 October 2026')
  })

  it('says under the payment that the receipt is another mail', () => {
    for (const terms of ['refund_unused', 'waiver', 'no_consent'] as const) {
      for (const bonusCredits of [undefined, 30]) {
        const { html, text } = purchase({ terms, bonusCredits })
        for (const copy of [visibleText(html), text.replace(/\s+/g, ' ')]) {
          expect(copy).toContain(
            "€5.00 · 8 October 2026 OVO NIJE FISKALIZIRANI RAČUN This email isn't your receipt. Your receipt follows in a separate email, as a PDF.",
          )
          expect(copy.match(/your receipt/gi)).toHaveLength(2)
          expect(copy).not.toContain('Stripe')
        }
      }
    }
  })

  it('marks the Croatian line as Croatian for a screen reader', () => {
    expect(purchase().html).toMatch(
      /<div lang="hr"[^>]*>OVO NIJE FISKALIZIRANI RAČUN<\/div>/,
    )
  })

  it('gives both receipt lines a font and a color of their own', () => {
    const { html } = purchase()
    const lines: ReadonlyArray<[string, RegExp]> = [
      [
        'Croatian line',
        /<div\b[^>]*\sstyle="([^"]*)"[^>]*>OVO NIJE FISKALIZIRANI RAČUN<\/div>/,
      ],
      [
        'English line',
        /<div\b[^>]*\sstyle="([^"]*)"[^>]*>This email isn&#39;t your receipt\. Your receipt follows in a separate email, as a PDF\.<\/div>/,
      ],
    ]
    for (const [name, tag] of lines) {
      const style = html.match(tag)?.[1]
      expect(style, name).toBeDefined()
      expect(style, name).toMatch(/(?:^|;)\s*font\s*:/)
      expect(style, name).toMatch(/(?:^|;)\s*color\s*:\s*#[0-9a-f]{3,6}\b/i)
    }
  })

  it('puts the credits picture on top and opens Karaoke Night from it', () => {
    const { html } = purchase()
    expect(html).toContain(`src="${PICTURES}${MAIL_ART.credits.path}"`)
    expect(html).toContain(`src="${PICTURES}${WORDMARK_PATH}"`)
    expect(html).toMatch(
      new RegExp(
        `<a href="${APP}/karaoke" aria-label="Open Karaoke Night"[^>]*><img src="${PICTURES}${MAIL_ART.credits.path}"`,
      ),
    )
  })

  it('leaves what a song costs to Settings, which has the live prices', () => {
    const { html, text } = purchase()
    for (const copy of [visibleText(html), text]) {
      expect(copy).not.toMatch(
        /per song|about one song|1 credit|one credit|server|GPU/i,
      )
      expect(
        copy.replaceAll('Settings > Credits', 'Settings › Credits'),
      ).toContain(
        'See your balance and what each song costs in Settings › Credits',
      )
    }
  })

  it('invites the singer to try it in Karaoke Night', () => {
    const { html } = purchase()
    expect(visibleText(html)).toContain('Try it in Karaoke Night')
    expect(visibleText(html)).not.toMatch(/Use Credits/i)
    expect(hrefs(html)).toContain(`${APP}/karaoke`)
    expect(hrefs(html)).toContain(`${APP}/#/settings/credits`)
  })

  it('links only to the app it was given and the project pages', () => {
    const elsewhere = hrefs(purchase().html).filter(
      (href) =>
        href !== APP &&
        !href.startsWith(APP + '/') &&
        !href.startsWith(ABOUT_URL) &&
        href !== REPO_URL &&
        href !== 'https://mercurypitch.com' &&
        !href.startsWith('https://fonts.googleapis.com/'),
    )
    expect(elsewhere).toEqual([])
  })

  it('carries every app link in the text part', () => {
    const { html, text } = purchase()
    for (const href of hrefs(html).filter((h) => h.startsWith(APP + '/'))) {
      expect(text).toContain(href)
    }
  })

  it('keeps the house style', () => {
    const { subject, html, text } = purchase()
    for (const copy of [subject, html, text]) {
      expect(copy).not.toMatch(/—|&mdash;|&#8212;/)
      expect(copy).not.toMatch(/practise/i)
    }
    // The name is one word, as docs/branding/BRAND.md types it: in the copy,
    // the labels, the alt text and the copyright line.
    for (const copy of [subject, html, text]) {
      expect(copy).not.toContain('Mercury Pitch')
    }
    expect(visibleText(html)).toContain(
      "You're receiving this because you bought credits on mercurypitch.com.",
    )
    expect(visibleText(html)).toContain(
      '© 2026 MercuryPitch · AGPL-3.0-or-later',
    )
    expect(new TextEncoder().encode(html).length).toBeLessThan(102 * 1024)
  })

  it('escapes whatever it prints', () => {
    const { html } = purchase({
      packLabel: '<b>Pro</b> & "Co"',
      currency: 'x<y',
    })
    expect(html).not.toContain('<b>Pro</b>')
    expect(html).toContain('&lt;b&gt;Pro&lt;/b&gt; &amp; &quot;Co&quot; pack')
    expect(html).not.toContain('X<Y')
  })
})

describe('the right to cancel in the purchase mail', () => {
  const SELLER =
    'Sold by Sample Trader, 1 Sample Street, 00000 Sampletown. Email sales@example.test. VAT ID XX000000000.'

  it('gives the last day to cancel and what a refund covers', () => {
    const { html, text } = purchase()
    for (const copy of [visibleText(html), text]) {
      expect(copy).toContain('Your right to cancel')
      expect(copy).toContain(
        "You can still cancel this purchase until 22 October 2026 and get back the price of the credits you haven't used.",
      )
      expect(copy).toContain(
        "Credits you've used aren't refunded, and once you've used all 20, you can no longer cancel.",
      )
    }
  })

  it('counts the 14 days from the day the credits landed, in Croatia', () => {
    // 23:30 UTC on 8 October is already 9 October in Zagreb.
    const late = purchase({ orderDateIso: '2026-10-08T23:30:00.000Z' })
    expect(late.text).toContain('until 23 October 2026')
  })

  it('sends the buyer to the withdrawal function in Settings', () => {
    const { html, text } = purchase()
    expect(visibleText(html)).toContain(
      'To cancel, open Settings › Credits and choose Withdraw from contract here, or reply to this email.',
    )
    expect(
      hrefs(html).filter((href) => href === `${APP}/#/settings/credits`),
    ).toHaveLength(2)
    expect(text).toContain(
      `To cancel, open Settings > Credits (${APP}/#/settings/credits) and choose Withdraw from contract here, or reply to this email.`,
    )
  })

  it('names the seller and links the terms with the cancellation form', () => {
    const { html, text } = purchase()
    expect(visibleText(html)).toContain(SELLER)
    expect(hrefs(html)).toContain(
      'https://about.mercurypitch.com/terms/#withdrawal',
    )
    expect(text).toContain(SELLER)
    expect(text).toContain(
      'Our terms, with the cancellation form: https://about.mercurypitch.com/terms/#withdrawal',
    )
  })

  it('says the right to cancel ended when the checkout took the waiver', () => {
    const { html, text } = purchase({ terms: 'waiver' })
    for (const copy of [visibleText(html), text]) {
      expect(copy).toContain(
        "You asked us to add these credits straight away and confirmed that you lose your right to cancel once they're added.",
      )
      expect(copy).not.toContain('Withdraw from contract here')
      expect(copy).not.toMatch(/until \d+ \w+ 2026/)
    }
    expect(visibleText(html)).toContain(SELLER)
  })

  it('moves a 14th day that falls on a Saturday to the Monday', () => {
    // Bought Saturday 10 October 2026: the 14th day is Saturday 24 October.
    const weekend = purchase({ orderDateIso: '2026-10-10T09:00:00.000Z' })
    expect(weekend.text).toContain('until 26 October 2026')
  })

  it('claims no consent for a purchase with no ticked box on record', () => {
    const { html, text } = purchase({ terms: 'no_consent' })
    for (const copy of [visibleText(html), text]) {
      expect(copy).toContain(
        'You can cancel this purchase until 22 October 2026 and get back what you paid.',
      )
      expect(copy).not.toContain('straight away')
      expect(copy).not.toContain("haven't used")
    }
    expect(visibleText(html)).toContain(
      'To cancel, open Settings › Credits and choose Withdraw from contract here, or reply to this email.',
    )
  })

  it('leaves the VAT sentence out for a seller with no VAT ID', () => {
    const { text } = purchase({ trader: { ...TRADER, vatId: '' } })
    expect(text).toContain(
      'Sold by Sample Trader, 1 Sample Street, 00000 Sampletown. Email sales@example.test.\n',
    )
    expect(text).not.toContain('VAT ID')
  })

  it('says "it" for a pack of one credit', () => {
    expect(purchase({ credits: 1 }).text).toContain(
      "once you've used it, you can no longer cancel.",
    )
  })

  it('escapes the seller details', () => {
    const { html } = purchase({
      trader: { ...TRADER, name: '<i>Sample</i> & Co' },
    })
    expect(html).not.toContain('<i>Sample</i>')
    expect(html).toContain('Sold by &lt;i&gt;Sample&lt;/i&gt; &amp; Co,')
  })
})
