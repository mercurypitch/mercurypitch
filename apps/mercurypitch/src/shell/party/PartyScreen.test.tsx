// ============================================================
// The party's screen: what a host sees, presses and hears back
// ============================================================

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { loadLocale } from '@/lib/i18n/copy'
import { setAppLocale } from '@/lib/i18n/locale'
import { plainIn } from '@/tests/helpers/plain-letters'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import { pushed, pushScreen, resetRunShell } from '../run-shell-store'
import { backFromPushed } from '../shell-navigation'
import { FakeSocket, item, ME, OTHER, settle, state, stubServer, } from './party.test-fixtures'
import { leaveParty, phase } from './party-session'
import { PartyScreen } from './PartyScreen'

vi.mock('@/lib/native-build', async (original) => ({
  ...(await original<Record<string, unknown>>()),
  UVR_ORIGIN: 'https://party.example',
  PARTY_HOST: true,
}))

const take = vi.hoisted(() =>
  vi.fn(
    async (id: string): Promise<unknown> => ({
      ok: true,
      song: { id, title: 'Song x', bytes: 1 },
    }),
  ),
)
vi.mock('../../../../../workers/party-worker/stage/phone-songs', () => ({
  phoneSongs: {
    library: async () => [
      {
        id: 'song-x',
        title: 'Song x',
        duration: 201,
        hasLyrics: true,
        inDrive: false,
      },
    ],
    take,
    songIds: () => ['song-b', 'song-x'],
    prune: () => undefined,
    forget: () => undefined,
    send: () => null,
  },
}))

let view: RenderedShell | null = null

const at = <T extends HTMLElement>(id: string): T | null =>
  document.querySelector<T>(`[data-testid="${id}"]`)
const text = (id: string): string | undefined =>
  at(id)?.textContent ?? undefined

/** A button of the question that stands over the screen. */
const dialogButton = (label: string): HTMLElement | undefined =>
  [
    ...document.querySelectorAll<HTMLElement>(
      '[role="alertdialog"] button, [role="dialog"] button',
    ),
  ].find((button) => button.textContent?.trim() === label)

function type(id: string, value: string): void {
  const input = at<HTMLInputElement>(id)
  if (input === null) throw new Error(`no ${id}`)
  input.value = value
  input.dispatchEvent(new InputEvent('input', { bubbles: true }))
}

async function join(first = state()): Promise<FakeSocket> {
  view = renderShell(() => <PartyScreen />)
  type('party-code', 'abcd-2345')
  type('party-name', 'Ana')
  at('party-join-button')?.click()
  await settle()
  const socket = FakeSocket.last
  socket.open()
  socket.says({ t: 'welcome', role: 'guest', guestId: ME, api: '' })
  socket.says({ t: 'state', s: first })
  return socket
}

beforeEach(() => {
  localStorage.clear()
  take.mockClear()
  stubServer()
})

afterEach(() => {
  view?.unmount()
  view = null
  leaveParty()
  resetRunShell()
  setAppLocale('en')
  vi.unstubAllGlobals()
})

describe("the server's own English", () => {
  const video = { kind: 'youtube', id: 'abcdefghijk' } as const
  const nobodys = (id: string) =>
    item(id, {
      guestId: OTHER,
      guestName: 'Unassigned',
      unassigned: true,
      media: video,
      title: 'YouTube video',
    })

  it('stands nowhere on the screen in another language', async () => {
    await loadLocale('es')
    setAppLocale('es')
    const guests = state().guests.map((guest) =>
      guest.id === OTHER ? { ...guest, name: 'Guest' } : guest,
    )
    await join(
      state({
        guests,
        current: item('a', { guestId: OTHER, guestName: 'Guest' }),
        queue: [nobodys('b')],
      }),
    )
    const shown = view?.container.textContent ?? ''
    expect(shown).not.toMatch(/Guest|Unassigned|YouTube video/u)
    expect(shown.match(/Sin nombre/gu)).toHaveLength(2)
    expect(shown).toContain('Sin asignar')
    expect(shown).toContain('Vídeo de YouTube')
    const spoken = [...(view?.container.querySelectorAll('[aria-label]') ?? [])]
      .map((one) => one.getAttribute('aria-label'))
      .join()
    expect(spoken).toContain('Vídeo de YouTube')
    expect(spoken).not.toMatch(/Guest|Unassigned|YouTube video/u)
    at('party-more')?.click()
    await settle()
    expect(
      document.querySelector('[role="dialog"]')?.getAttribute('aria-label'),
    ).toBe('Vídeo de YouTube')

    FakeSocket.last.says({ t: 'state', s: state({ current: nobodys('c') }) })
    at('party-skip')?.click()
    await settle()
    const question = document.querySelector('[role="alertdialog"]')
    expect(question?.textContent).toContain('Vídeo de YouTube')
    expect(view?.container.textContent).toContain('Vídeo de YouTube')
    expect(view?.container.textContent).not.toContain('YouTube video')
  })
})

describe('before the party', () => {
  it('names the address to open on the TV, and joins once it has a code and a name', () => {
    view = renderShell(() => <PartyScreen />)
    expect(view.container.textContent).toContain('party.example/tv')
    expect(at<HTMLButtonElement>('party-join-button')?.disabled).toBe(true)

    type('party-code', 'abcd-2345')
    type('party-name', 'Ana')
    expect(at<HTMLButtonElement>('party-join-button')?.disabled).toBe(false)
  })

  it("links what a party stores, on the party's own site", () => {
    view = renderShell(() => <PartyScreen />)
    const row = document.querySelector<HTMLAnchorElement>(
      '[data-settings-row="party-privacy"]',
    )

    expect(row?.textContent).toBe('Privacy')
    expect(row?.href).toBe('https://party.example/party/privacy')
    expect(row?.target).toBe('_blank')
  })

  it('says what is wrong with a code', async () => {
    stubServer(404)
    view = renderShell(() => <PartyScreen />)
    type('party-code', 'abcd-2345')
    type('party-name', 'Ana')
    at('party-join-button')?.click()
    await settle()

    expect(text('party-out-reason')).toBe(
      'No party with that code. Check the code on the TV.',
    )
  })
})

describe('the host’s evening', () => {
  it('sets the TV for the song on it, while a host and the TV are there', async () => {
    const song = item('a', { guestId: OTHER, guestName: 'Bo' })
    const controls = (): boolean => at('party-tv-controls') !== null
    const socket = await join(state({ current: song }))
    expect(controls()).toBe(true)

    const says = (over: Parameters<typeof state>[0]): boolean => {
      socket.says({ t: 'state', s: state({ current: song, ...over }) })
      return controls()
    }
    expect(says({ tvOnline: false })).toBe(false)
    expect(says({ tvBehind: true })).toBe(false)
    expect(says({ current: null })).toBe(false)
    const video = { kind: 'youtube', id: 'abcdefghijk' } as const
    expect(says({ current: { ...song, media: video } })).toBe(false)
    const guests = state().guests.map((guest) => ({
      ...guest,
      isHost: guest.id === OTHER,
    }))
    expect(says({ guests })).toBe(false)
    expect(says({})).toBe(true)
  })

  it('pauses, goes on and skips the song on the stage', async () => {
    const socket = await join(
      state({ current: item('a', { guestId: OTHER, guestName: 'Bo' }) }),
    )
    expect(text('party-kicker')).toBe('Now singing')
    at('party-pause')?.click()
    expect(socket.heard('pause')).toEqual([{ t: 'pause', itemId: 'a' }])

    socket.says({
      t: 'state',
      s: state({
        current: item('a', { guestId: OTHER, guestName: 'Bo' }),
        paused: true,
      }),
    })
    expect(text('party-kicker')).toBe('Paused')
    at('party-pause')?.click()
    expect(socket.heard('resume')).toEqual([{ t: 'resume', itemId: 'a' }])
  })

  it('asks before it skips, and drops the question with its song', async () => {
    const socket = await join(state({ current: item('a') }))
    at('party-skip')?.click()
    await settle()
    expect(dialogButton('Skip')).toBeDefined()
    expect(socket.heard('skip')).toEqual([])
    socket.says({ t: 'state', s: state({ current: item('b') }) })
    await settle()
    expect(dialogButton('Skip')).toBeUndefined()

    at('party-skip')?.click()
    await settle()
    dialogButton('Skip')?.click()
    expect(socket.heard('skip')).toEqual([{ t: 'skip', itemId: 'b' }])
  })

  it('tells a TV that is away, or shows something else, from one that waits for OK', async () => {
    const current = item('a')
    const socket = await join(
      state({ current, tvOnline: false, tvReady: false }),
    )
    expect(text('party-head')).toContain('TV offline')
    expect(text('party-kicker')).toBe('Waiting for the TV')
    expect(at('party-mic')).toBeNull()

    socket.says({ t: 'state', s: state({ current, tvBehind: true }) })
    expect(text('party-head')).toContain('The TV is showing something else.')
    expect(text('party-kicker')).toBe('Waiting for the TV')
    expect(at('party-mic')).toBeNull()
    expect(at('party-pause')).toBeNull()

    socket.says({ t: 'state', s: state({ current, tvReady: false }) })
    expect(text('party-head')).toContain('TV connected')
    expect(text('party-kicker')).toBe('Press OK on the TV’s remote')
    expect(at('party-pause')).toBeNull()

    socket.says({ t: 'state', s: state({ current }) })
    expect(at('party-pause')).not.toBeNull()
  })

  it('says under a song why it can’t go to the TV, and tries again', async () => {
    take.mockResolvedValueOnce({ ok: false, problem: 'not_packed' })
    const queue = [item('z', { arrival: 'missing' })]
    const socket = await join(state({ queue }))
    await settle()
    expect(text('party-news')).toBe('That song couldn’t be got ready.')
    expect(socket.heard('have')).toEqual([])

    document.querySelector<HTMLElement>('.mp-party-row__retry')?.click()
    await settle()
    expect(take).toHaveBeenCalledTimes(2)
  })

  it('keeps the buttons of a row through every change of the room', async () => {
    const socket = await join(state({ queue: [item('a'), item('b')] }))
    const more = (): Element[] => [
      ...document.querySelectorAll('[data-testid="party-more"]'),
    ]
    const [, second] = more()
    socket.says({ t: 'state', s: state({ queue: [item('a'), item('b')] }) })
    expect(more()[1]).toBe(second)
    socket.says({ t: 'state', s: state({ queue: [item('b')] }) })
    expect(more()).toEqual([second])
  })

  it('has the mic on its own song alone', async () => {
    const socket = await join(state({ current: item('a') }))
    expect(text('party-kicker')).toBe('You’re on')
    expect(text('party-mic')).toBe('Sing into this phone')

    socket.says({
      t: 'state',
      s: state({ current: item('b', { guestId: OTHER }) }),
    })
    expect(at('party-mic')).toBeNull()
  })

  it('moves and removes a song through its menu', async () => {
    const queue = [item('a'), item('b'), item('c')]
    const socket = await join(state({ queue }))
    const open = (): void => {
      document
        .querySelectorAll<HTMLElement>('[data-testid="party-more"]')[1]
        .click()
    }
    const press = (label: string): void => {
      const line = [
        ...document.querySelectorAll<HTMLElement>(
          '[data-testid="party-song-menu"] button',
        ),
      ].find((button) => button.textContent === label)
      if (line === undefined) throw new Error(`no ${label}`)
      line.click()
    }
    open()
    press('Move up')
    open()
    press('Move down')
    open()
    press('Play next')
    open()
    press('Remove')

    expect(socket.sent.slice(1)).toEqual([
      { t: 'move', itemId: 'b', by: -1 },
      { t: 'move', itemId: 'b', by: 1 },
      { t: 'playNext', itemId: 'b' },
      { t: 'remove', itemId: 'b' },
    ])
    expect(at('party-song-menu')).toBeNull()
  })

  it('adds a song of the phone from the sheet', async () => {
    const socket = await join()
    at('party-add')?.click()
    await settle()
    at('party-pick-song')?.click()
    await settle()

    expect(socket.heard('addPhone')[0].song.id).toBe('song-x')
    expect(at('party-add-sheet')).toBeNull()
  })

  it('asks before it ends the party', async () => {
    const socket = await join()
    at('party-end')?.click()
    await settle()
    expect(socket.heard('end')).toEqual([])
    dialogButton('End party')?.click()

    expect(socket.heard('end')).toHaveLength(1)
  })
})

describe('the Back in the bar', () => {
  it('closes what lies over the party, one at a time, before it leaves', async () => {
    await join(state({ current: item('a'), queue: [item('b')] }))
    pushScreen('party')
    const press = async (): Promise<void> => {
      backFromPushed()
      await settle()
    }
    at('party-more')?.click()
    await settle()
    expect(at('party-song-menu')).not.toBeNull()
    await press()
    expect(at('party-song-menu')).toBeNull()

    at('party-skip')?.click()
    await settle()
    expect(dialogButton('Skip')).toBeDefined()
    await press()
    expect(dialogButton('Skip')).toBeUndefined()

    at('party-end')?.click()
    await settle()
    await press()
    expect(dialogButton('End party')).toBeUndefined()
    expect([pushed(), phase()]).toEqual(['party', 'in'])

    // The party goes on without its screen.
    await press()
    expect([pushed(), phase()]).toEqual([null, 'in'])
  })
})

describe('a guest', () => {
  it('has no say over the others’ songs, and no End party', async () => {
    const theirs = { guestId: OTHER, guestName: 'Bo' }
    await join(
      state({
        guests: [
          { id: OTHER, name: 'Bo', isHost: true, online: true },
          { id: ME, name: 'Ana', isHost: false, online: true },
        ],
        current: item('a', theirs),
        // The third is this phone's to send, and the host's to sing.
        queue: [
          item('b', theirs),
          item('c'),
          item('d', { ...theirs, addedBy: ME }),
        ],
      }),
    )

    expect(at('party-pause')).toBeNull()
    expect(at('party-end')).toBeNull()
    expect(
      document.querySelectorAll('[data-testid="party-more"]'),
    ).toHaveLength(1)
  })
})

describe('the party in the pseudo-language', () => {
  it('says everything in the layer’s words', async () => {
    setAppLocale('en-XA')
    const socket = await join(
      state({
        current: item('a'),
        queue: [item('b', { arrival: 'coming' }), item('c')],
      }),
    )
    const names = [
      'Song a',
      'Song b',
      'Song c',
      'Song x',
      'Ana',
      'Bo',
      'ABCD-2345',
    ]
    expect(plainIn(document.body, names)).toEqual([])

    at('party-add')?.click()
    await settle()
    expect(
      plainIn(at('party-add-sheet') as HTMLElement, [
        ...names,
        'Goodbye to Spring',
        'I’ll Be Right Behind You, Josephine',
        'Nothing in the Dark',
        'Josh Woodward · CC BY 4.0',
      ]),
    ).toEqual([])

    socket.says({ t: 'state', s: state({ status: 'ended' }) })
    expect(plainIn(document.body, ['party.example/tv', 'ABCD-2345'])).toEqual(
      [],
    )
  })
})

describe('a song without vocals', () => {
  const WHY = 'No vocals in this song, so there are no notes to follow.'
  const OTHERS = { guestId: OTHER, guestName: 'Bo' }

  it('says why the TV shows no notes, to a host and to its singer', async () => {
    const socket = await join(
      state({ current: item('a', OTHERS), noVocals: true }),
    )
    expect(text('party-no-vocals')).toBe(WHY)

    const guests = state().guests.map((guest) => ({ ...guest, isHost: false }))
    socket.says({
      t: 'state',
      s: state({ guests, current: item('a', OTHERS), noVocals: true }),
    })
    expect(at('party-no-vocals')).toBeNull()
    socket.says({
      t: 'state',
      s: state({ guests, current: item('a'), noVocals: true }),
    })
    expect(text('party-no-vocals')).toBe(WHY)
  })

  it('says nothing of a song with notes, or while the TV is away', async () => {
    const socket = await join(state({ current: item('a') }))
    expect(at('party-no-vocals')).toBeNull()
    socket.says({
      t: 'state',
      s: state({ current: item('a'), noVocals: true, tvOnline: false }),
    })
    expect(at('party-no-vocals')).toBeNull()
  })
})
