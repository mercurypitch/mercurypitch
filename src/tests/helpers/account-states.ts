// ============================================================
// Every state of Settings' account section, for the tests that read them all
// ============================================================
//
// Each by the way a person comes to it: who the server says holds the
// browser, what is typed and what is pressed.
// account-section-english.test.tsx holds each one to its words and
// account-section-pseudo.test.tsx turns the language under it, and both go by
// these lists, so neither can leave out a state the other has.

import { vi } from 'vitest'
import type { Draw, Holder, State } from './account-server'
import { json, pending, press, routes, seen, signedIn, type, unplugged, } from './account-server'

const OWN_PROFILE = '/api/userProfiles/user-1'
const NEWS = 'POST /api/newsletter/preference'

/** The account, drawn for whoever holds the browser. */
const heldBy =
  (user: Holder = {}, profile: object = {}): State =>
  async (draw) => {
    signedIn(user, profile)
    draw()
    await seen('account-email')
  }

/** The name open in its field, with another typed over it. */
async function rename(draw: Draw, name: string): Promise<void> {
  await heldBy()(draw)
  await press('display-name-edit')
  await type('display-name-input', name)
}

/** What the box for the public board comes to. */
async function list(draw: Draw, answer: () => Response): Promise<void> {
  routes.set(`PATCH ${OWN_PROFILE}`, answer)
  await heldBy()(draw)
  await press('leaderboard-optin')
  await seen('auth-error')
}

/** The box for product updates, pressed and not taken. */
async function newsFails(draw: Draw, newsletterOptIn: boolean): Promise<void> {
  routes.set(NEWS, json({ error: 'Internal error' }, 500))
  await heldBy({ newsletterOptIn })(draw)
  await press('newsletter-optin')
  await seen('auth-error')
}

/** The day a test account ends. */
export const ENDS = '2099-01-15T12:00:00Z'

/** Another singer signed in on this device in the meantime. */
export const NEXT = { email: 'next@example.test', name: 'Berta' }

/** The address Apple made up for somebody who keeps their own to themself. */
export const RELAY = 'x7qk2m9vtd@privaterelay.appleid.com'

/** The way to each state of the section. */
export const SECTION = {
  'before it knows who is here': async (draw) => {
    signedIn()
    routes.set('GET /api/auth/me', pending)
    draw()
  },
  'signed out': async (draw) => {
    draw()
    await seen('show-login')
  },
  'a device with no account': async (draw) => {
    signedIn({ authProvider: 'anonymous', email: null })
    draw()
    await seen('show-login')
  },
  'an account with a password': heldBy(),
  'an account with Google': heldBy({ authProvider: 'google' }),
  'an account with Apple, at its private address': heldBy({
    authProvider: 'apple',
    email: RELAY,
  }),
  'an account with no name': heldBy({}, { displayName: '' }),
  'a test account': heldBy({ isTestAccount: true, testAccountExpiresAt: ENDS }),
  'a test account with no end': heldBy({ isTestAccount: true }),
  "a founder's account": async (draw) => {
    routes.set(
      'GET /api/perks/me',
      json({ features: ['admin-console'], perks: [] }),
    )
    await heldBy()(draw)
    await seen('admin-console-link')
  },
  'the name being changed': (draw) => rename(draw, 'Alexa'),
  'the name emptied': (draw) => rename(draw, ''),
  'a name with a word that is not allowed': async (draw) => {
    routes.set(`GET ${OWN_PROFILE}`, json({ id: 'user-1' }))
    routes.set(
      `PATCH ${OWN_PROFILE}`,
      json({ error: 'displayName uses a word that is not allowed' }, 400),
    )
    await rename(draw, 'Rudeword')
    await press('display-name-save')
    await seen('auth-error')
  },
  'a name that reached nobody': async (draw) => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    routes.set(`GET ${OWN_PROFILE}`, unplugged)
    await rename(draw, 'Alexa')
    await press('display-name-save')
    // The read tries again twice before it gives up.
    await vi.advanceTimersByTimeAsync(1000)
    await seen('auth-error')
  },
  'a name for the account that was here before': async (draw) => {
    routes.set(`GET ${OWN_PROFILE}`, () => {
      signedIn({ id: 'user-2', email: NEXT.email }, { displayName: NEXT.name })
      return Response.json({ id: 'user-1' })
    })
    await rename(draw, 'Alexa')
    await press('display-name-save')
    await seen('auth-error')
  },
  'a listing for a session that was renewed': (draw) =>
    list(draw, () => {
      signedIn({ holds: 7200 })
      return Response.json({ error: 'Unauthorized' }, { status: 401 })
    }),
  'a listing that is refused': (draw) =>
    list(draw, () => Response.json({ error: 'Forbidden' }, { status: 403 })),
  'product updates that would not go on': (draw) => newsFails(draw, false),
  'product updates that would not go off': (draw) => newsFails(draw, true),
} satisfies Record<string, State>

/** The question before a sign-out. */
export async function askToSignOut(draw: Draw): Promise<void> {
  await heldBy()(draw)
  await press('logout-button')
  await seen('confirm-overlay')
}

const takesNews = (newsletterOptIn: boolean): State => {
  return async (draw) => {
    routes.set(NEWS, json({ ok: true }))
    await heldBy({ newsletterOptIn })(draw)
    await press('newsletter-optin')
  }
}

const takesListing = (leaderboardOptIn: boolean): State => {
  return async (draw) => {
    routes.set(`PATCH ${OWN_PROFILE}`, json({ id: 'user-1' }))
    await heldBy({}, { leaderboardOptIn })(draw)
    await press('leaderboard-optin')
  }
}

/** What goes as it was asked, up to the word that says so. */
export const DONE = {
  'a new name': async (draw) => {
    routes.set(`GET ${OWN_PROFILE}`, json({ id: 'user-1' }))
    routes.set(`PATCH ${OWN_PROFILE}`, json({ id: 'user-1' }))
    await rename(draw, 'Alexa')
    await press('display-name-save')
  },
  'on the public board': takesListing(false),
  'off the public board': takesListing(true),
  'product updates on': takesNews(false),
  'product updates off': takesNews(true),
  'signed out': async (draw) => {
    await askToSignOut(draw)
    await press('confirm-delete')
  },
} satisfies Record<string, State>
