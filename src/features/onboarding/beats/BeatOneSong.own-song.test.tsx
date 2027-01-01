import { fireEvent, screen, within } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// The last stop: what turns off in the song, which ways there are and what
// they cost, and where each of them leads.

vi.mock('@/db/services/billing-service', async (original) =>
  (await import('./one-song-stand-ins.fixture')).billingStandIn(original),
)
vi.mock('../one-song/song-sound', async () =>
  (await import('./one-song-stand-ins.fixture')).songSoundStandIn(),
)
vi.mock('../one-song/visitor-voice', async () =>
  (await import('./one-song-stand-ins.fixture')).visitorVoiceStandIn(),
)
const account = vi.hoisted(() => ({ credits: null as number | null }))
vi.mock('@/db/services/auth-service', async (original) => ({
  ...(await original<object>()),
  accountHeld: () => account.credits !== null,
}))
const device = vi.hoisted(() => ({ splits: true }))
vi.mock('@/lib/splits-here', () => ({ splitsHere: () => device.splits }))

/** The singer's choice of where a song is split, as the rooms have it. */
const split = vi.hoisted(() => ({
  chosen: null as 'local' | 'server' | null,
  kept: [] as string[],
}))
vi.mock('@/stores/uvr-store', async (original) => ({
  ...(await original<object>()),
  uvrProcessingModeChoice: () => split.chosen,
  setUvrProcessingMode: (mode: string) => split.kept.push(mode),
}))

import * as billing from '@/db/services/billing-service'
import { bandSplitChosen, keepBandSplit } from '@/lib/band-split-choice'
import { begin, clearAway, onBuyPack, onLeave, onOpenPage, onSplitBand, open, settle, } from './one-song.fixture'
import { heard, PRICES, shop } from './one-song-stand-ins.fixture'

beforeEach(() => {
  begin()
  account.credits = null
  device.splits = true
  Object.assign(split, { chosen: null, kept: [] })
  keepBandSplit(false)
})
afterEach(clearAway)

const button = (name: string | RegExp): HTMLElement =>
  screen.getByRole('button', { name })
const radio = (name: RegExp): HTMLElement => screen.getByRole('radio', { name })
const names = (role: string): string[] =>
  screen.queryAllByRole(role).map((one) => one.textContent ?? '')
const mainButton = (): HTMLElement =>
  document.querySelector<HTMLElement>('button[class*="next"]') ?? document.body
const tab = (name: string): HTMLElement =>
  within(screen.getByRole('group', { name: 'Rooms' })).getByRole('button', {
    name,
  })
/** One of the song's parts: the rooms above have some of the same names. */
const part = (name: string): HTMLElement =>
  within(
    screen.getByRole('group', { name: 'The parts of the song' }),
  ).getByRole('button', { name })

/** An account with this many credits; null where the server doesn't say. */
const holds = (creditBalance: number | null): void => {
  account.credits = creditBalance ?? 0
  vi.spyOn(billing, 'fetchBillingMe').mockResolvedValue(
    creditBalance === null
      ? null
      : ({ creditBalance, entitlements: [] } as never),
  )
}

/** To the last stop, past the instrument, as somebody who tapped the tabs. */
const openLast = async (instrument?: string): Promise<void> => {
  await open()
  if (instrument !== undefined) {
    fireEvent.click(button('Piano'))
    await settle()
    fireEvent.click(radio(new RegExp(instrument)))
  }
  fireEvent.click(button('Your song'))
  await settle(500)
}
const sounding = (): string[] =>
  Object.keys(heard.levels)
    .filter((part) => heard.levels[part] > 0)
    .sort()
const ALL = ['band', 'bass', 'crowd', 'guitar', 'piano', 'voice']

describe('the song in its parts', () => {
  it('sounds whole, and each part turns off and on again', async () => {
    await openLast()
    expect(sounding()).toEqual(ALL)
    fireEvent.click(part('Voice'))
    expect(part('Voice').getAttribute('aria-pressed')).toBe('false')
    expect(sounding()).toEqual(ALL.filter((part) => part !== 'voice'))
    fireEvent.click(part('Voice'))
    fireEvent.click(part('Band'))
    expect(sounding()).toEqual(['voice'])
  })

  it('in all six, leaves out the one they played', async () => {
    await openLast('Drum Night')
    fireEvent.click(radio(/Full band/))
    expect(part('Drums').getAttribute('aria-pressed')).toBe('false')
    expect(sounding()).toEqual(ALL.filter((part) => part !== 'band'))
    fireEvent.click(radio(/This device/))
    expect(sounding()).toEqual(ALL)
  })

  it('stays as they left it, when the way is pressed that is picked already', async () => {
    await openLast()
    fireEvent.click(part('Voice'))
    fireEvent.click(radio(/This device/))
    expect(part('Voice').getAttribute('aria-pressed')).toBe('false')
  })

  it('sounds whole where there is no room for its buttons', async () => {
    vi.stubGlobal('innerWidth', 740)
    vi.stubGlobal('innerHeight', 290)
    await openLast('Drum Night')
    fireEvent.click(radio(/Full band/))
    expect(screen.queryByRole('group', { name: /parts/ })).toBeNull()
    expect(sounding()).toEqual(ALL)
  })
})

describe('the ways for a song of their own', () => {
  it('begin with the free one, which leads to Karaoke Night', async () => {
    await openLast()
    expect(names('radio')).toEqual([
      'Free This device',
      '2\u00a0credits Studio quality',
      '7\u00a0credits Full band',
    ])
    expect(radio(/This device/).getAttribute('aria-checked')).toBe('true')
    expect(mainButton().textContent).toBe('Add a song')
    fireEvent.click(mainButton())
    expect(onOpenPage.mock.calls).toEqual([['/karaoke-night']])
    expect(onBuyPack).not.toHaveBeenCalled()
  })

  it('open our example song, for somebody without a file', async () => {
    await openLast()
    fireEvent.click(button(/Sing our example song/))
    expect(onOpenPage.mock.calls).toEqual([['/karaoke-night?sing=1']])
  })

  it('name the packs with their prices, the smallest first, and buy the picked one', async () => {
    await openLast()
    fireEvent.click(radio(/Studio quality/))
    expect(names('radio').slice(3)).toEqual([
      '€2.00 10\u00a0credits',
      '€9.00 70\u00a0credits',
    ])
    expect(screen.getByText('Up to 5 songs. Paid once.')).toBeTruthy()
    fireEvent.click(radio(/€9.00/))
    fireEvent.click(radio(/Full band/))
    expect(screen.getByText('Up to 10 songs. Paid once.')).toBeTruthy()
    expect(mainButton().textContent).toBe('Get 70\u00a0credits for €9.00')
    fireEvent.click(mainButton())
    expect(onBuyPack.mock.calls).toEqual([['large']])
    expect(onOpenPage).not.toHaveBeenCalled()
  })

  it('say the dated price of every pack where the server sends one', async () => {
    shop.prices = {
      ...PRICES,
      packs: PRICES.packs.map((pack) => ({
        ...pack,
        reference: { amount: (pack.amount ?? 0) + 100, date: '2026-09-10' },
      })),
    }
    await openLast()
    fireEvent.click(radio(/Studio quality/))
    expect(
      screen.getByText('Price on 10 September 2026: €3.00, €10.00'),
    ).toBeTruthy()
  })

  it('send nobody to the packs who has the credits', async () => {
    // Exactly what a song costs there.
    holds(2)
    await openLast()
    fireEvent.click(radio(/Studio quality/))
    expect(mainButton().textContent).toBe('Add a song')
    fireEvent.click(radio(/Full band/))
    expect(mainButton().textContent).toBe('Get 10\u00a0credits for €2.00')
  })

  it('sell nothing to an account whose credits are not known, and call nothing its own', async () => {
    holds(null)
    await openLast()
    // Not "Free" either: Karaoke Night may know that they hold some.
    for (const one of screen.getAllByRole('radio'))
      expect(one.getAttribute('aria-checked')).toBe('false')
    expect(screen.getByRole('status').textContent).toBe('')
    expect(mainButton().textContent).toBe('Add a song')
    fireEvent.click(radio(/Studio quality/))
    expect(mainButton().textContent).toBe('Add a song')
    fireEvent.click(mainButton())
    expect(onBuyPack).not.toHaveBeenCalled()
    expect(split.kept).toEqual([])
  })

  it('pick none for an account before both answers are in', async () => {
    let answer = (_me: unknown): void => {}
    account.credits = 5
    vi.spyOn(billing, 'fetchBillingMe').mockReturnValue(
      new Promise((done) => (answer = done)) as never,
    )
    await openLast()
    const studio = radio(/Studio quality/)
    const free = radio(/This device/)
    expect(free.getAttribute('aria-checked')).toBe('false')
    answer({ creditBalance: 5, entitlements: [] })
    await settle()
    expect(studio.getAttribute('aria-checked')).toBe('true')
    expect(free.getAttribute('aria-checked')).toBe('false')
  })

  it('keep no way for credits for somebody who only looks at the packs', async () => {
    await openLast()
    for (const way of [/Studio quality/, /Full band/]) {
      fireEvent.click(radio(way))
      fireEvent.click(mainButton())
    }
    expect(onBuyPack).toHaveBeenCalledTimes(2)
    // Kept, their next song would ask for credits they never bought.
    expect(split.kept).toEqual([])
    expect(bandSplitChosen()).toBe(false)
  })

  it('keep no "This device" for somebody without credits, who may have some one day', async () => {
    await openLast()
    fireEvent.click(radio(/Studio quality/))
    fireEvent.click(radio(/This device/))
    fireEvent.click(mainButton())
    expect(onOpenPage).toHaveBeenCalledWith('/karaoke-night')
    expect(split.kept).toEqual([])
  })

  it('begin with what Karaoke Night does for somebody with credits, and call that not free', async () => {
    holds(5)
    await openLast()
    const studio = radio(/Studio quality/)
    expect(studio.getAttribute('aria-checked')).toBe('true')
    // Theirs to change, and not kept as a choice before they made one.
    fireEvent.click(mainButton())
    expect(split.kept).toEqual([])
    fireEvent.click(radio(/This device/))
    fireEvent.click(mainButton())
    expect(split.kept).toEqual(['local'])
  })

  it.each([
    { who: 'whose credits are too few', credits: 1, chosen: null },
    { who: 'who chose their device before', credits: 5, chosen: 'local' },
  ])(
    'begin with the free one for somebody $who',
    async ({ credits, chosen }) => {
      holds(credits)
      Object.assign(split, { chosen })
      await openLast()
      expect(radio(/This device/).getAttribute('aria-checked')).toBe('true')
    },
  )

  it('split the whole band where the app does that, for somebody with the credits', async () => {
    holds(7)
    await openLast()
    fireEvent.click(radio(/Full band/))
    fireEvent.click(mainButton())
    expect(onSplitBand).toHaveBeenCalledTimes(1)
    expect(onOpenPage).not.toHaveBeenCalled()
    expect(split.kept).toEqual(['server'])
    expect(bandSplitChosen()).toBe(true)
  })

  it.each([
    { where: 'the server does not answer', change: { isDown: true } },
    { where: 'there is no server', change: { prices: null } },
    {
      where: 'no pack is on sale',
      change: {
        prices: {
          ...PRICES,
          packs: PRICES.packs.map((pack) => ({ ...pack, purchasable: false })),
        },
      },
    },
  ])('speak of no credits where $where', async ({ change }) => {
    Object.assign(shop, change)
    await openLast()
    expect(names('radio')).toEqual([])
    expect(document.body.textContent).not.toMatch(/credit/)
    expect(mainButton().textContent).toBe('Add a song')
  })

  it('ask for the prices a room ahead, and once', async () => {
    await open()
    fireEvent.click(button('Piano'))
    await settle()
    expect(shop.asked).toBe(0)
    fireEvent.click(button('Party'))
    await settle()
    expect(shop.asked).toBe(1)
    fireEvent.click(button('Sing'))
    fireEvent.click(button('Your song'))
    await settle()
    expect(shop.asked).toBe(1)
  })
})

describe('on an iPhone, which separates no song itself', () => {
  beforeEach(() => {
    device.splits = false
  })

  it('nothing is free but the example, and nothing that costs is picked for them', async () => {
    await openLast()
    expect(names('radio')).toEqual([
      '2\u00a0credits Studio quality',
      '7\u00a0credits Full band',
    ])
    expect(screen.queryAllByRole('radio', { checked: true })).toHaveLength(0)
    // With Tab to the first of them, and with an arrow onto it.
    const studio = radio(/Studio quality/)
    expect(studio.tabIndex).toBe(0)
    expect(radio(/Full band/).tabIndex).toBe(-1)
    fireEvent.keyDown(studio, { key: 'ArrowLeft' })
    expect(studio.getAttribute('aria-checked')).toBe('true')
  })

  it('adds a song there without a way picked', async () => {
    await openLast()
    expect(screen.getByText(/so our servers do it/)).toBeTruthy()
    fireEvent.click(mainButton())
    expect(onOpenPage.mock.calls).toEqual([['/karaoke-night']])
  })

  it('has the example song beside the packs, too', async () => {
    await openLast()
    fireEvent.click(radio(/Full band/))
    expect(mainButton().textContent).toBe('Get 10\u00a0credits for €2.00')
    expect(button(/Sing our example song/)).toBeTruthy()
  })
})

describe('by key, and on the way out', () => {
  it('goes through the ways with the arrows, and stays in the room', async () => {
    await openLast()
    const free = radio(/This device/)
    fireEvent.keyDown(free, { key: 'ArrowLeft' })
    expect(document.activeElement).toBe(radio(/Full band/))
    fireEvent.keyDown(radio(/Full band/), { key: 'ArrowRight' })
    expect(free.getAttribute('aria-checked')).toBe('true')
    expect(names('heading')).toEqual(['Now your own song.'])
  })

  it('"Not now" there ends it for somebody who came through every room', async () => {
    await open()
    for (const room of ['Karaoke', 'Piano', 'Party', 'Your song'])
      fireEvent.click(tab(room))
    fireEvent.click(button('Not now'))
    expect(onLeave.mock.calls).toEqual([['over', 'yours']])
  })

  it('and leaves the way back for somebody who went straight to it', async () => {
    await openLast()
    fireEvent.click(button('Not now'))
    expect(onLeave.mock.calls).toEqual([['later', 'yours']])
  })

  it('knows the rooms before the one they left it in', async () => {
    await open(false, 'drums')
    for (const room of ['Party', 'Your song']) fireEvent.click(tab(room))
    fireEvent.click(button('Not now'))
    expect(onLeave.mock.calls).toEqual([['over', 'yours']])
  })

  it('a second quick tap on the way there leads nowhere', async () => {
    await open()
    fireEvent.click(button('Party'))
    await settle()
    fireEvent.click(mainButton())
    await settle(200)
    fireEvent.click(mainButton())
    expect(onOpenPage).not.toHaveBeenCalled()
    await settle(300)
    fireEvent.click(mainButton())
    expect(onOpenPage).toHaveBeenCalledTimes(1)
  })
})
