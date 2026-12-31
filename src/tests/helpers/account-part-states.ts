// ============================================================
// Every state of the lists in Settings' account, and of its last row
// ============================================================
//
// The devices the account is signed in on, the singers it blocked, and the
// row that deletes it, each by the way a person comes to it.
// account-parts-english.test.tsx holds each one to its words and
// account-parts-pseudo.test.tsx turns the language under it, and both go by
// these lists, so neither can leave out a state the other has.

import { fireEvent, screen } from '@solidjs/testing-library'
import type { Answer, Draw, State } from './account-server'
import { json, noWords, pending, press, routes, seen, signedIn, type, unplugged, until, } from './account-server'
import { ago } from './long-ago'

// ------------------------------------------------------------
// The devices
// ------------------------------------------------------------

/** The device that is signed out. */
export const PHONE = 'Safari on iPhone'

const ROWS = [
  { id: 's-1', label: 'Chrome on Mac', lastSeenAt: ago(0), current: true },
  { id: 's-2', label: PHONE, lastSeenAt: ago(1) },
  { id: 's-3', label: 'Firefox on Windows', lastSeenAt: ago(3) },
  { id: 's-4', label: 'Edge on Windows', lastSeenAt: ago(30) },
  { id: 's-5', label: 'Chrome on Android', lastSeenAt: ago(45) },
  { id: 's-6', label: 'Safari on iPad', lastSeenAt: 'no time' },
].map((row) => ({ current: false, provider: null, ip: null, ...row }))

async function devices(draw: Draw, answer: Answer): Promise<void> {
  signedIn()
  routes.set('GET /api/auth/sessions', answer)
  draw()
  await seen('session-list')
}

/** The first device but this one, asked to be signed out. */
async function signOutOne(draw: Draw, answer: Answer): Promise<void> {
  await devices(draw, json({ sessions: ROWS }))
  routes.set('DELETE /api/auth/sessions/s-2', answer)
  fireEvent.click((await screen.findAllByRole('button'))[0])
}

const waits = (button: HTMLElement): boolean =>
  (button as HTMLButtonElement).disabled

export const DEVICES = {
  'every one': async (draw) => {
    await devices(draw, json({ sessions: ROWS }))
    await screen.findByText(PHONE)
  },
  'a list that would not load': async (draw) => {
    await devices(draw, noWords)
    await seen('session-list-error')
  },
  'a list that reached nobody': async (draw) => {
    await devices(draw, unplugged)
    await seen('session-list-error')
  },
  'one being signed out': async (draw) => {
    await signOutOne(draw, pending)
    await until('the buttons wait', () =>
      screen.getAllByRole('button').every(waits),
    )
  },
  'one that would not sign out': async (draw) => {
    await signOutOne(draw, noWords)
    await seen('session-list-error')
  },
  'one that reached nobody to sign out': async (draw) => {
    await signOutOne(draw, unplugged)
    await seen('session-list-error')
  },
} satisfies Record<string, State>

/** One signed out, up to the word that says so. */
export const phoneSignedOut: State = (draw) =>
  signOutOne(draw, json({ ok: true }))

// ------------------------------------------------------------
// The blocked singers
// ------------------------------------------------------------

/** The singer who is blocked. */
export const SINGER = 'Ada'

const createdAt = new Date(Date.now() - 60_000).toISOString()
const BLOCKS = json({
  blocks: [{ userId: 'ada', displayName: SINGER, createdAt }],
})

async function blocks(draw: Draw, answer: Answer): Promise<void> {
  signedIn()
  routes.set('GET /api/blocks', answer)
  draw()
}

async function unblock(draw: Draw, answer: Answer): Promise<void> {
  await blocks(draw, BLOCKS)
  routes.set('DELETE /api/blocks/ada', answer)
  fireEvent.click(await screen.findByRole('button'))
}

export const BLOCKED = {
  'the list being read': async (draw) => {
    await blocks(draw, pending)
    await seen('blocked-loading')
  },
  nobody: async (draw) => {
    await blocks(draw, json({ blocks: [] }))
    await seen('blocked-empty')
  },
  'a singer': async (draw) => {
    await blocks(draw, BLOCKS)
    await screen.findByRole('button')
  },
  'a singer being unblocked': async (draw) => {
    await unblock(draw, pending)
    await until(
      'the button waits',
      () => screen.getByRole('button').getAttribute('aria-disabled') === 'true',
    )
  },
  'a singer who stays blocked': async (draw) => {
    await unblock(draw, noWords)
    await seen('unblock-failed')
  },
  'a list that would not load': async (draw) => {
    await blocks(draw, noWords)
    await seen('blocked-retry')
  },
  'nobody signed in': async (draw) => {
    draw()
    await seen('blocked-sign-in')
  },
  'a suspended account': async (draw) => {
    const code = 'account_suspended'
    await blocks(draw, json({ error: 'Suspended', code }, 403))
    await seen('blocked-contact')
  },
} satisfies Record<string, State>

// ------------------------------------------------------------
// Deleting the account
// ------------------------------------------------------------

/** The row, for an account to delete. */
export const deleteRow: State = async (draw) => {
  signedIn()
  draw()
  await seen('delete-account')
}

/** The question before it goes. */
export const askToDelete: State = async (draw) => {
  await deleteRow(draw)
  await press('delete-account')
  await seen('confirm-overlay')
}

const DELETION = {
  fails: noWords,
  'reaches nobody': unplugged,
  goes: json({ ok: true }),
}

/** The word typed, the button pressed, and what the server makes of it. */
export async function deleteIt(
  draw: Draw,
  how: keyof typeof DELETION,
): Promise<void> {
  await askToDelete(draw)
  routes.set('DELETE /api/auth/me', DELETION[how])
  await type('confirm-phrase', 'delete')
  await press('confirm-delete')
}
