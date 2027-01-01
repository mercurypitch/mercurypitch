// ============================================================
// Delete account where Mercury Pitch Cloud is sold: cancel it first
// ============================================================
//
// Deleting an account cancels no store subscription, so a build with Cloud
// says so above the button, in the words the web's delete-account page uses
// (src/tests/delete-account-page.test.ts pins the page's), to everyone who
// opens the screen. Manage subscription is the row Settings' Cloud group has
// (CloudGroup.test.tsx): for a subscriber, where the store has a page, and
// through the shell. A build without Cloud says none of it; that one is
// pinned in DeleteAccountScreen.test.tsx.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { KaraokeSongs } from '@/features/karaoke-room/karaoke-songs'
import { resetKaraokeSongsForTests } from '@/features/karaoke-room/karaoke-songs'
import type * as NativeBuild from '@/lib/native-build'
import type { KaraokeSubscriptionApi } from '@/stores/native-shell-store'
import { registerShellApi } from '@/stores/native-shell-store'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import { DeleteAccountScreen } from './DeleteAccountScreen'

const stand = vi.hoisted(() => ({ signedIn: true }))

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<typeof NativeBuild>()),
  IS_NATIVE_BUILD: true,
  KARAOKE_IMPORT: true,
}))
vi.mock('./account-state', () => ({
  accountCard: () => ({
    id: 'user-1',
    name: 'Alex',
    email: 'singer@example.test',
    provider: 'google',
    newsletter: false,
  }),
  accountSignedIn: () => stand.signedIn,
}))

const TITLE = 'If you subscribe to Mercury Pitch Cloud'
const LABEL = 'Deleting your account does not cancel it'
const SUB =
  'Apple or Google bills it and keeps billing until you cancel it with them, so cancel it before you delete your account.'

const subscriber: KaraokeSongs = {
  left: 18,
  subscribed: true,
  renewsAt: '2026-10-27T10:00:00.000Z',
  perPeriod: 20,
}

const noSubscription: KaraokeSongs = {
  left: 0,
  subscribed: false,
  renewsAt: null,
  perPeriod: 20,
}

let view: RenderedShell | null = null
let unregister: () => void = () => undefined

beforeEach(() => {
  stand.signedIn = true
  resetKaraokeSongsForTests(subscriber)
})

afterEach(() => {
  view?.unmount()
  view = null
  unregister()
  unregister = () => undefined
  resetKaraokeSongsForTests()
})

/** The shell's store, with a subscription page where `manage` is given. */
function withStore(manage?: KaraokeSubscriptionApi['manage']): void {
  unregister = registerShellApi({
    pushSettings: vi.fn(),
    karaokeSubscription: {
      subscribe: async () => Promise.resolve('cancelled'),
      restore: async () => Promise.resolve('nothing'),
      ...(manage === undefined ? {} : { manage }),
    },
  })
}

async function settle(): Promise<void> {
  for (let i = 0; i < 4; i += 1) {
    await new Promise((resolve) => {
      setTimeout(resolve, 0)
    })
  }
}

function open(): HTMLElement {
  view = renderShell(() => <DeleteAccountScreen />)
  return view.container
}

const group = (root: HTMLElement): HTMLElement | null =>
  root.querySelector<HTMLElement>('[data-settings-group="delete-cloud"]')

const row = (root: HTMLElement, id: string): HTMLElement | null =>
  root.querySelector<HTMLElement>(`[data-settings-row="${id}"]`)

const said = (root: HTMLElement): string | null =>
  root.querySelector('[role="status"]')?.textContent ?? null

describe('Delete account, in a build with Mercury Pitch Cloud', () => {
  it("says deleting does not cancel the subscription, in the web page's words", () => {
    const root = open()

    expect(group(root)?.getAttribute('aria-label')).toBe(TITLE)
    expect(group(root)?.querySelector('h2')?.textContent).toBe(TITLE)
    expect(row(root, 'delete-cloud-billing')?.textContent).toBe(LABEL + SUB)
  })

  it('says it to everyone: with no subscription, and to a guest', () => {
    resetKaraokeSongsForTests(noSubscription)
    const signedIn = open()
    expect(row(signedIn, 'delete-cloud-billing')?.textContent).toBe(LABEL + SUB)
    view?.unmount()

    stand.signedIn = false
    const guest = open()
    expect(group(guest)?.getAttribute('aria-label')).toBe(TITLE)
    expect(row(guest, 'delete-cloud-billing')?.textContent).toBe(LABEL + SUB)
  })

  it('says it before the Delete account button', () => {
    const root = open()
    const button = root.querySelector('[data-testid="delete-account-start"]')

    expect(button).not.toBeNull()
    expect(
      (group(root)?.compareDocumentPosition(button as Node) ?? 0) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
  })
})

describe('Manage subscription on the Delete account screen', () => {
  it('opens the store page for a subscriber, where the store has one', async () => {
    const manage = vi.fn(async () => Promise.resolve('opened' as const))
    withStore(manage)
    const root = open()

    expect(row(root, 'delete-cloud-manage')?.textContent).toBe(
      'Manage subscription',
    )
    row(root, 'delete-cloud-manage')?.click()
    await settle()

    expect(manage).toHaveBeenCalledTimes(1)
    expect(said(root)).toBeNull()
  })

  it("says the way by hand once the store's own page was asked for", async () => {
    withStore(async () => Promise.resolve('store-page' as const))
    const root = open()

    row(root, 'delete-cloud-manage')?.click()
    await settle()

    expect(said(root)).toBe(
      "If Google Play didn't open: your picture there, Payments & subscriptions.",
    )
  })

  it('is not offered with no subscription, or no store page', () => {
    withStore(vi.fn(async () => Promise.resolve('opened' as const)))
    resetKaraokeSongsForTests(noSubscription)
    const unsubscribed = open()
    expect(row(unsubscribed, 'delete-cloud-manage')).toBeNull()
    expect(row(unsubscribed, 'delete-cloud-billing')).not.toBeNull()
    view?.unmount()
    unregister()

    withStore()
    resetKaraokeSongsForTests(subscriber)
    const noPage = open()
    expect(row(noPage, 'delete-cloud-manage')).toBeNull()
    expect(row(noPage, 'delete-cloud-billing')).not.toBeNull()
  })
})
