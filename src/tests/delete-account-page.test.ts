import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

// ── The account deletion page: the app's name, and Mercury Pitch Cloud ──
//
// delete-account.html is the page Google Play links for deleting an account
// without the app, and Google wants it to name the app as the store listing
// does: Mercury Pitch, two words. Deleting an account also cancels no store
// subscription, so the page says to cancel Mercury Pitch Cloud first, with
// each store's way to do it, ahead of both ways to delete.
//
// launch-entry-seo.test.ts checks that the page is a document of its own and
// offers every way to delete; this file checks what it says about the above.

function page(): Document {
  return new DOMParser().parseFromString(
    readFileSync(resolve(process.cwd(), 'delete-account.html'), 'utf8'),
    'text/html',
  )
}

function textOf(node: Element | null | undefined): string {
  return node?.textContent?.replace(/\s+/g, ' ').trim() ?? ''
}

describe('the account deletion page', () => {
  it('names the app Mercury Pitch, and keeps the wordmark and the Drive folder name', () => {
    const document = page()
    const contact = new URL(
      document
        .querySelector('[data-testid="delete-account-contact"]')
        ?.getAttribute('href') ?? '',
    )

    expect(document.title).toBe('Delete your account | Mercury Pitch')
    expect(textOf(document.querySelector('h1'))).toBe(
      'Delete your Mercury Pitch account',
    )
    expect(
      document
        .querySelector('meta[name="description"]')
        ?.getAttribute('content'),
    ).toContain('delete your Mercury Pitch account')
    expect(contact.searchParams.get('message')).toBe(
      'Please delete my Mercury Pitch account. The email address on it is: ',
    )
    // The one-word name is left where it is a logo, or the literal name of a
    // folder the app made in the visitor's Drive.
    expect(textOf(document.querySelector('.delete-account__lockup'))).toBe(
      'MercuryPitch',
    )
    expect(textOf(document.body)).toContain(
      'stay in the MercuryPitch folder there',
    )
    expect(textOf(document.body).split('MercuryPitch')).toHaveLength(3)
  })

  it('says to cancel Mercury Pitch Cloud first, ahead of both ways to delete', () => {
    const document = page()

    expect(
      [...document.querySelectorAll('h2')].slice(0, 3).map(textOf),
    ).toEqual([
      'If you subscribe to Mercury Pitch Cloud',
      'In the app',
      'On the web',
    ])
    expect(textOf(document.querySelector('#subscription'))).toContain(
      'Deleting your account does not cancel it. Apple or Google bills it and keeps billing until you cancel it with them, so cancel it before you delete your account.',
    )
  })

  it("gives Apple's Settings path and links Google Play's subscriptions page", () => {
    const section = page().querySelector('#subscription')
    const play = section?.querySelector('a')

    expect(textOf(section)).toContain(
      'On iPhone: open Settings, tap your name, then Subscriptions. Tap Mercury Pitch, then Cancel Subscription. No Cancel button means it is already canceled.',
    )
    expect(textOf(section)).toContain(
      'On Android: open your subscriptions in Google Play, tap Mercury Pitch, then Cancel subscription.',
    )
    expect(play?.getAttribute('href')).toBe(
      'https://play.google.com/store/account/subscriptions',
    )
    expect(textOf(play)).toBe('your subscriptions in Google Play')
  })

  it('says RevenueCat is asked to delete its record, and the stores keep theirs', () => {
    const document = page()

    expect(textOf(document.querySelector('#removed'))).toContain(
      'If you subscribed in the app, the record RevenueCat keeps of your purchases for us. We ask RevenueCat to delete it.',
    )
    expect(textOf(document.querySelector('#kept'))).toContain(
      'App subscriptions. Apple or Google keeps its own record of a subscription you bought in the app, under its own rules.',
    )
  })
})
