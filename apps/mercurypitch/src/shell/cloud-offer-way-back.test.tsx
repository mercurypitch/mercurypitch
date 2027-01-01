// ============================================================
// The Cloud offer, the sign-in it needs, and the way back
// ============================================================
//
// The owner's phone, 27 Dec 2026: signed out of an account, Subscribe said the
// store had failed and led nowhere, and signing up closed the offer for good.
// Here the real offer, the real sign-in sheet, Keep and the real subscription
// run over a fake RevenueCat with one store account
// (fake-revenuecat.test-fixtures.ts) and a server that answers for whoever is
// signed in. Only the provider's part is left out: a sign-in lands as the
// sheet and Keep land it, closed, then afterSignIn.

import { fireEvent, screen, waitFor, within } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as AuthService from '@/db/services/auth-service'
import type * as NativeBuild from '@/lib/native-build'

/** This phone: who the session names, and whether it is signed out. */
const phone = vi.hoisted(() => ({
  session: null as { id: string; account: boolean } | null,
  signedOut: false,
  /** Read with the session, so that the app hears of a new one. */
  heard: (): unknown => undefined,
}))
/** The fake server: who holds the songs, and whether it answers. After a call
 *  it did not answer, only a person's own is sent (api-reachability.ts). */
const server = vi.hoisted(() => ({
  entitled: new Set<string>(),
  answers: true,
  outOfReach: false,
}))

vi.mock('@/db/services/auth-service', async (importOriginal) => ({
  ...(await importOriginal<typeof AuthService>()),
  accountHeld: () => {
    phone.heard()
    return phone.session?.account === true
  },
  needsSignIn: () => phone.signedOut,
}))
vi.mock('@/db/services/singer-identity', () => ({
  ensureSingerIdentity: async () => Promise.resolve(phone.session !== null),
}))
vi.mock('@/db/services/billing-service', () => ({
  fetchAppGift: async () => Promise.resolve(null),
  checkStoreSubscription: async () => Promise.resolve(),
  fetchBillingMe: vi.fn(async (_base, _signal, options) => {
    const who = phone.session?.id
    if (server.outOfReach && options?.userAction !== true) {
      return Promise.resolve(null)
    }
    server.outOfReach = !server.answers
    if (!server.answers || who === undefined) return Promise.resolve(null)
    const subscribed = server.entitled.has(who)
    return Promise.resolve({
      creditBalance: 0,
      entitlements: [],
      stripeConfigured: false,
      songs: {
        left: subscribed ? 20 : 0,
        subscribed,
        renewsAt: null,
        perPeriod: 20,
        cap: 50,
      },
    })
  }),
}))
vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<typeof NativeBuild>()),
  KARAOKE_IMPORT: true,
}))
vi.mock('@/db/services/voiceprint-service', () => ({
  adoptDeviceVoiceprints: vi.fn(async () => Promise.resolve(0)),
  listAdoptableVoiceprints: () => [],
  loadLocalVoiceprints: () => [],
  buildVoiceprintHint: () => undefined,
}))
vi.mock('./settings/account-fill', () => ({ markAccountFillDue: vi.fn() }))
vi.mock('./settings/account-state', () => ({
  accountSignedIn: () => phone.session?.account === true,
  refreshAccount: vi.fn(async () => Promise.resolve()),
}))

import { createSignal, Show } from 'solid-js'
import type { AuthResponse } from '@/db/services/auth-service'
import { closeCloudOffer, cloudOffer, cloudOfferHeld, openCloudOffer, resetCloudOfferForTests, } from '@/features/karaoke-room/cloud-offer-store'
import { refreshKaraokeSongs, resetKaraokeSongsForTests, } from '@/features/karaoke-room/karaoke-songs'
import { registerShellApi } from '@/stores/native-shell-store'
import type { FakeRevenueCatOptions } from './fake-revenuecat.test-fixtures'
import { fakeRevenueCat } from './fake-revenuecat.test-fixtures'
import { createKaraokeSubscription } from './karaoke-subscription'
import type { RenderedShell } from './render-for-test'
import { renderShell } from './render-for-test'
import { closeOffer, declineOffer, forgetAccountOffer, offerOpen, } from './settings/account-offer'
import { AccountOfferSheet } from './settings/AccountOffer'
import { CloudGroup } from './settings/CloudGroup'
import { afterSignIn } from './settings/sign-in-landing'
import { closeSignIn, openSignIn, resetSignIn, signInBack, signInOpen, } from './settings/sign-in-state'
import { SignInSheet } from './settings/SignInSheet'
import { resetVoiceprintAsk } from './settings/voiceprint-ask'
import { ShellCloudOffer } from './ShellCloudOffer'

/** An account that already existed. */
const ACCOUNT = '0b0b0b0b-0000-4000-8000-00000000000b'
const DEVICE = '0a0a0a0a-0000-4000-8000-00000000000a'

const OFFER = { name: 'Sing your own songs' }
const FREE_SONG = 'Sign up and confirm your email for 1 free song a month'
const STORE_FAILED = /store could not complete/u
const NO_SERVER =
  'Our servers could not be reached, so nothing was bought. Try again in a moment.'

/** The session changes where the app can see it, as authVersion tells it. */
const [version, setVersion] = createSignal(0)
phone.heard = version

function setSession(next: typeof phone.session): void {
  phone.session = next
  setVersion((n) => n + 1)
}

/** Whether the Settings screen is there, to be left in the middle. */
const [inSettings, setInSettings] = createSignal(true)

let view: RenderedShell | null = null
let unregister: () => void = () => undefined

/** The app on this phone, its store account holding `options.owner`. */
function app(options: FakeRevenueCatOptions = {}) {
  const store = fakeRevenueCat({
    ...options,
    onEvent: (event) => {
      if (event.type === 'INITIAL_PURCHASE')
        server.entitled.add(event.appUserId)
      else {
        server.entitled.delete(event.from)
        server.entitled.add(event.to)
      }
    },
  })
  unregister = registerShellApi({
    pushSettings: vi.fn(),
    karaokeSubscription: createKaraokeSubscription(
      store,
      async () => Promise.resolve(phone.session?.id ?? null),
      {
        phone: {
          accountHeld: () => phone.session?.account === true,
          accountId: () =>
            phone.session?.account === true ? phone.session.id : null,
          anonymousId: () => DEVICE,
          signedOut: () => phone.signedOut,
        },
      },
    ),
  })
  view = renderShell(() => (
    <>
      <Show when={inSettings()}>
        <CloudGroup />
      </Show>
      <AccountOfferSheet />
      <ShellCloudOffer />
      <SignInSheet />
    </>
  ))
  return store
}

/** The offer, up with the store's price. */
async function offer(): Promise<HTMLElement> {
  const sheet = await waitFor(() => screen.getByRole('dialog', OFFER))
  await waitFor(() => {
    expect(within(sheet).getByText('€4.99')).toBeTruthy()
  })
  return sheet
}

const press = (sheet: HTMLElement, name: string): void => {
  fireEvent.click(within(sheet).getByRole('button', { name }))
}

/** A session lands, as the sheet lands it. */
function signedIn(id = ACCOUNT): void {
  phone.signedOut = false
  setSession({ id, account: true })
  closeSignIn()
  closeOffer()
  afterSignIn({
    token: 't',
    userId: id,
    isNew: false,
    user: {},
  } as AuthResponse)
}

/** The sign-in sheet's own X. */
function closeX(): void {
  fireEvent.click(screen.getByTestId('signin-close'))
}

/** Everything that was going to happen by itself has. */
const settled = async (): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, 60)
  })

const bought = (calls: readonly string[]): string[] =>
  calls.filter((call) => call.startsWith('purchase'))

beforeEach(() => {
  localStorage.clear()
  phone.session = null
  phone.signedOut = true
  setInSettings(true)
  server.entitled = new Set()
  server.answers = true
  server.outOfReach = false
  resetKaraokeSongsForTests()
  resetCloudOfferForTests()
  forgetAccountOffer()
  resetSignIn()
  resetVoiceprintAsk()
})

afterEach(() => {
  view?.unmount()
  view = null
  unregister()
  unregister = () => undefined
  resetCloudOfferForTests()
  forgetAccountOffer()
  resetSignIn()
  resetVoiceprintAsk()
})

describe('Subscribe on a phone signed out of an account', () => {
  it('opens the way in, and blames no store', async () => {
    const store = app()
    openCloudOffer('settings')
    press(await offer(), 'Subscribe')

    await waitFor(() => {
      expect(signInOpen()).toBe(true)
    })
    expect(screen.queryByText(STORE_FAILED)).toBeNull()
    expect(bought(store.calls)).toEqual([])
  })

  it('goes on to the store once signed in, and buys for the account', async () => {
    const store = app()
    openCloudOffer('onboarding')
    press(await offer(), 'Subscribe')
    await waitFor(() => {
      expect(signInOpen()).toBe(true)
    })

    signedIn()

    await waitFor(() => {
      expect(
        screen.getByRole('dialog', { name: "You're subscribed" }),
      ).toBeTruthy()
    })
    expect(store.owner()).toBe(ACCOUNT)
    expect(bought(store.calls)).toHaveLength(1)
    // The same offer, where it was: the onboarding's.
    expect(cloudOffer()?.source).toBe('onboarding')
  })

  it('tells an account that is subscribed already, and buys nothing', async () => {
    const store = app()
    server.entitled.add(ACCOUNT)
    openCloudOffer('settings')
    press(await offer(), 'Subscribe')
    await waitFor(() => {
      expect(signInOpen()).toBe(true)
    })

    signedIn()

    await waitFor(() => {
      expect(
        screen.getByRole('dialog', { name: "You're subscribed" }),
      ).toBeTruthy()
    })
    expect(bought(store.calls)).toEqual([])
  })

  it('buys nothing by itself while our server does not say how the account stands', async () => {
    const store = app()
    openCloudOffer('settings')
    press(await offer(), 'Subscribe')
    await waitFor(() => {
      expect(signInOpen()).toBe(true)
    })
    server.answers = false

    signedIn()

    const back = await offer()
    await waitFor(() => {
      expect(
        within(back)
          .getByRole('button', { name: 'Subscribe' })
          .hasAttribute('disabled'),
      ).toBe(false)
    })
    expect(bought(store.calls)).toEqual([])
  })

  it.each([
    ['its X', closeX],
    ['Back', signInBack],
  ])(
    'is back on the offer when the sign-in is closed by %s',
    async (_, close) => {
      const store = app()
      openCloudOffer('settings')
      press(await offer(), 'Subscribe')
      await waitFor(() => {
        expect(signInOpen()).toBe(true)
      })

      close()

      await offer()
      expect(signInOpen()).toBe(false)
      expect(bought(store.calls)).toEqual([])

      // And the tap is spent: a sign-in later buys nothing by itself.
      closeCloudOffer('not-now')
      openSignIn()
      signedIn()
      await settled()
      expect(cloudOffer()).toBeNull()
      expect(bought(store.calls)).toEqual([])
    },
  )

  it('leaves no tap behind for another way in', async () => {
    const store = app()
    openCloudOffer('settings')
    press(await offer(), 'Subscribe')
    await waitFor(() => {
      expect(signInOpen()).toBe(true)
    })

    // An in-app "Sign in" elsewhere, while the first is still waiting.
    openSignIn()
    signedIn()

    await settled()
    expect(cloudOfferHeld()).toBe(false)
    expect(bought(store.calls)).toEqual([])
  })

  it('says why it stopped when our server does not answer after the sign-in', async () => {
    app()
    openCloudOffer('settings')
    press(await offer(), 'Subscribe')
    await waitFor(() => {
      expect(signInOpen()).toBe(true)
    })
    server.answers = false

    signedIn()

    await waitFor(() => {
      expect(screen.getByText(NO_SERVER)).toBeTruthy()
    })
  })

  it('opens no sign-in after Not now, while the store was still starting', async () => {
    const store = app()
    let started: () => void = () => undefined
    store.purchases.initialize = async () =>
      new Promise<void>((resolve) => {
        started = resolve
      })
    openCloudOffer('settings')
    const sheet = await offer()
    press(sheet, 'Subscribe')
    await settled()
    press(sheet, 'Not now')

    started()

    await settled()
    expect(signInOpen()).toBe(false)
  })

  it('asks how the account stands when it lands after its sheet was closed', async () => {
    app()
    server.entitled.add(ACCOUNT)
    openCloudOffer('settings')
    press(await offer(), 'Subscribe')
    await waitFor(() => {
      expect(signInOpen()).toBe(true)
    })
    closeX()
    await offer()

    setSession({ id: ACCOUNT, account: true })

    await waitFor(() => {
      expect(
        screen.getByRole('dialog', { name: "You're subscribed" }),
      ).toBeTruthy()
    })
  })
})

describe('a session that lands while the sign-in sheet is still up', () => {
  it('has the account asked about once the sheet is closed, and buys nothing by itself', async () => {
    const store = app()
    server.entitled.add(ACCOUNT)
    openCloudOffer('settings')
    press(await offer(), 'Subscribe')
    await waitFor(() => {
      expect(signInOpen()).toBe(true)
    })
    // Back from the password pane while the server was answering: the sheet
    // let go of that sign-in, and its session landed all the same.
    setSession({ id: ACCOUNT, account: true })

    closeX()

    await waitFor(() => {
      expect(
        screen.getByRole('dialog', { name: "You're subscribed" }),
      ).toBeTruthy()
    })
    expect(bought(store.calls)).toEqual([])
  })
})

describe('the free song under Subscribe', () => {
  it('has the offer back once signed in', async () => {
    app()
    openCloudOffer('settings')
    press(await offer(), FREE_SONG)
    expect(offerOpen()).toBe(true)

    signedIn()

    const back = await offer()
    // The account is here: no free account to offer, and Subscribe stays.
    expect(within(back).queryByRole('button', { name: FREE_SONG })).toBeNull()
    expect(within(back).getByRole('button', { name: 'Subscribe' })).toBeTruthy()
  })

  it('says so, and no price, when that account is subscribed', async () => {
    app()
    server.entitled.add(ACCOUNT)
    openCloudOffer('settings')
    press(await offer(), FREE_SONG)

    signedIn()

    await waitFor(() => {
      expect(
        screen.getByRole('dialog', { name: "You're subscribed" }),
      ).toBeTruthy()
    })
    expect(screen.queryByText('€4.99')).toBeNull()
  })

  it("has the offer back after Keep's Not now, on a new phone too", async () => {
    phone.session = { id: DEVICE, account: false }
    phone.signedOut = false
    app()
    openCloudOffer('import')
    press(await offer(), FREE_SONG)

    declineOffer()

    await offer()
    expect(cloudOffer()?.source).toBe('import')
  })
})

describe('Sign in, at the foot of the offer', () => {
  const SIGN_IN = { name: 'Sign in' }

  /** The offer's own Sign in, pressed: the sheet is up. */
  async function toSignIn(): Promise<void> {
    press(await offer(), 'Sign in')
    await waitFor(() => {
      expect(signInOpen()).toBe(true)
    })
  }

  const subscribedSheet = async (): Promise<HTMLElement> =>
    waitFor(() => screen.getByRole('dialog', { name: "You're subscribed" }))

  /** A phone that never had an account, or one signed out of its own. */
  const PHONES = [
    ['a new phone', { id: DEVICE, account: false }, false],
    ['a phone signed out of an account', null, true],
  ] as const

  it.each(PHONES)(
    'has the offer back for an account without a plan, on %s',
    async (_, session, signedOut) => {
      phone.session = session
      phone.signedOut = signedOut
      const store = app()
      openCloudOffer('onboarding')
      await toSignIn()

      signedIn()

      const back = await offer()
      expect(within(back).queryByRole('button', SIGN_IN)).toBeNull()
      expect(cloudOffer()?.source).toBe('onboarding')
      await settled()
      expect(bought(store.calls)).toEqual([])
    },
  )

  it.each(PHONES)(
    'tells an account that has the plan, and asks it to buy nothing, on %s',
    async (_, session, signedOut) => {
      phone.session = session
      phone.signedOut = signedOut
      const store = app()
      server.entitled.add(ACCOUNT)
      openCloudOffer('settings')
      await toSignIn()

      signedIn()

      await subscribedSheet()
      expect(screen.queryByText('€4.99')).toBeNull()
      expect(bought(store.calls)).toEqual([])
    },
  )

  it.each([
    ['its X', closeX],
    ['Back', signInBack],
  ])('is there again when the sign-in is closed by %s', async (_, close) => {
    app()
    openCloudOffer('import')
    await toSignIn()

    close()

    expect(within(await offer()).getByRole('button', SIGN_IN)).toBeTruthy()
    expect(cloudOffer()?.source).toBe('import')
  })

  it('says it is offline, and opens nothing', async () => {
    app()
    openCloudOffer('settings')
    const sheet = await offer()
    const online = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
    try {
      press(sheet, 'Sign in')

      expect(within(sheet).getByRole('status').textContent).toBe(
        "You're offline. Connect to the internet, then try again.",
      )
      expect(signInOpen()).toBe(false)
    } finally {
      online.mockRestore()
    }
  })

  describe('while our server does not say how the account stands', () => {
    /** Signed in, and the offer back with no word from our server. */
    async function backUnanswered() {
      const store = app()
      openCloudOffer('settings')
      await toSignIn()
      server.answers = false
      signedIn()
      const back = await offer()
      await waitFor(() => {
        expect(
          within(back)
            .getByRole('button', { name: 'Subscribe' })
            .hasAttribute('disabled'),
        ).toBe(false)
      })
      return { store, back }
    }

    it('says so once the answer comes, late', async () => {
      await backUnanswered()
      server.answers = true
      server.entitled.add(ACCOUNT)

      await refreshKaraokeSongs({ userAction: true })

      await subscribedSheet()
      expect(screen.queryByText('€4.99')).toBeNull()
    })

    it('asks again before Subscribe goes to the store', async () => {
      const { store, back } = await backUnanswered()
      server.answers = true
      server.entitled.add(ACCOUNT)

      press(back, 'Subscribe')

      await subscribedSheet()
      expect(bought(store.calls)).toEqual([])
    })

    it('buys nothing either once the offer was closed and opened again', async () => {
      // The store can't say as the offer comes back, and can after it.
      const hangs = new Error('no answer in time')
      const store = app({ owner: ACCOUNT })
      openCloudOffer('settings')
      await toSignIn()
      server.answers = false
      store.failNext('getCustomer', hangs)
      signedIn()
      press(await offer(), 'Not now')
      openCloudOffer('settings')

      press(await offer(), 'Subscribe')

      await subscribedSheet()
      expect(bought(store.calls)).toEqual([])
    })

    it('buys on that Subscribe when the account has no plan', async () => {
      const { store, back } = await backUnanswered()
      server.answers = true

      press(back, 'Subscribe')

      await subscribedSheet()
      expect(bought(store.calls)).toHaveLength(1)
      expect(store.owner()).toBe(ACCOUNT)
    })

    it('buys nothing on it while there is still no answer, and says why', async () => {
      const { store, back } = await backUnanswered()
      expect(within(back).queryByText(NO_SERVER)).toBeNull()

      press(back, 'Subscribe')

      await waitFor(() => {
        expect(screen.getByText(NO_SERVER)).toBeTruthy()
      })
      press(await offer(), 'Subscribe')
      await settled()
      expect(bought(store.calls)).toEqual([])
    })
  })
})

describe("Keep's Use email, from the free song", () => {
  it('has the offer back when the sign-in sheet is closed by its X', async () => {
    app()
    openCloudOffer('onboarding')
    press(await offer(), FREE_SONG)
    fireEvent.click(await screen.findByTestId('keep-email'))
    await waitFor(() => {
      expect(signInOpen()).toBe(true)
    })

    closeX()

    await offer()
    expect(cloudOffer()?.source).toBe('onboarding')
  })
})

describe('Restore purchase on a phone signed out of an account', () => {
  it('opens no sign-in once Settings has been left', async () => {
    const store = app()
    let started: () => void = () => undefined
    store.purchases.initialize = async () =>
      new Promise<void>((resolve) => {
        started = resolve
      })
    view?.container
      .querySelector<HTMLElement>('[data-settings-row="cloud-restore"]')
      ?.click()
    await settled()
    setInSettings(false)

    started()

    await settled()
    expect(signInOpen()).toBe(false)
  })

  it('opens the way in from the offer, then restores for the account', async () => {
    const store = app({ owner: 'somebody-else' })
    openCloudOffer('settings')
    press(await offer(), 'Restore purchase')
    await waitFor(() => {
      expect(signInOpen()).toBe(true)
    })

    signedIn()

    await waitFor(() => {
      expect(store.owner()).toBe(ACCOUNT)
    })
    expect(bought(store.calls)).toEqual([])
  })

  it('does the same from its row in Settings', async () => {
    const store = app({ owner: 'somebody-else' })
    const row = view?.container.querySelector<HTMLElement>(
      '[data-settings-row="cloud-restore"]',
    )
    row?.click()
    await waitFor(() => {
      expect(signInOpen()).toBe(true)
    })

    signedIn()

    await waitFor(() => {
      expect(store.owner()).toBe(ACCOUNT)
    })
    await waitFor(() => {
      expect(
        screen.getByText('Your Mercury Pitch Cloud subscription is restored.'),
      ).toBeTruthy()
    })
  })
})

describe('a phone our server cannot name', () => {
  it('says our servers could not be reached, not that the store failed', async () => {
    phone.signedOut = false
    const store = app()
    openCloudOffer('settings')
    press(await offer(), 'Subscribe')

    await waitFor(() => {
      expect(screen.getByText(NO_SERVER)).toBeTruthy()
    })
    expect(signInOpen()).toBe(false)
    expect(bought(store.calls)).toEqual([])
  })
})
