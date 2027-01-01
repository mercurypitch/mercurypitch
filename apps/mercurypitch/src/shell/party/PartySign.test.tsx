// ============================================================
// The running party's strip: what it says, and where it leads
// ============================================================

import { createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import './PartyScreen'
import { TAB_HOME, TAB_SINGING } from '@/features/tabs/constants'
import { loadLocale } from '@/lib/i18n/copy'
import { setAppLocale } from '@/lib/i18n/locale'
import { registerRunControls, setExerciseFocus, } from '@/stores/native-shell-store'
import { setActiveTab } from '@/stores/ui-store'
import type { PublicState } from '../../../../../workers/party-worker/src/protocol'
import { isPartyOn, partySign } from '../party-sign'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import { locked, popScreen, pushed, pushScreen, railVisible, resetRunShell, toggleLock, transportVisible, } from '../run-shell-store'
import { performBack } from '../shell-navigation'
import { FakeSocket, item, ME, OTHER, settle, state, stubServer, } from './party.test-fixtures'
import { joinParty, leaveParty } from './party-session'

vi.mock('@/lib/native-build', async (original) => ({
  ...(await original<Record<string, unknown>>()),
  UVR_ORIGIN: 'https://party.example',
  PARTY_HOST: true,
}))

let view: RenderedShell | null = null

const strip = (): HTMLButtonElement => {
  const found = document.querySelector<HTMLButtonElement>(
    '[data-testid="party-sign"]',
  )
  if (found === null) throw new Error('no strip')
  return found
}
const says = (): string => strip().textContent ?? ''
const look = (): string | undefined => strip().dataset.look

/** In a party, with the strip the party handed to the shell on screen. */
async function inParty(first: PublicState): Promise<FakeSocket> {
  const joined = joinParty('ABCD-2345', 'Ana')
  await settle()
  await joined
  const socket = FakeSocket.last
  socket.open()
  socket.says({ t: 'welcome', guestId: ME } as never)
  socket.says({ t: 'state', s: first } as never)
  const Sign = partySign()
  if (Sign === null) throw new Error('the party brought no strip')
  view = renderShell(() => <Sign />)
  return socket
}

beforeEach(() => {
  localStorage.clear()
  resetRunShell()
  stubServer()
})

afterEach(() => {
  setAppLocale('en')
  view?.unmount()
  view = null
  leaveParty()
  vi.unstubAllGlobals()
})

describe('a running party, in sight', () => {
  it('is there from the room’s first word until the phone is out', async () => {
    expect(isPartyOn()).toBe(false)
    const socket = await inParty(state())
    expect(isPartyOn()).toBe(true)
    socket.says({ t: 'state', s: state({ status: 'ended' }) } as never)
    expect(isPartyOn()).toBe(false)
  })

  it('names the song on the TV and who sings it', async () => {
    const song = item('a', { guestId: OTHER, guestName: 'Bo' })
    const socket = await inParty(state({ current: song }))
    expect(says()).toBe('PartyOn TV: Song a · Bo')
    expect(look()).toBe('on')

    socket.says({ t: 'state', s: state({ current: item('b') }) } as never)
    expect(says()).toBe('PartyOn TV: Song b · You’re on')

    socket.says({
      t: 'state',
      s: state({ current: song, paused: true }),
    } as never)
    expect(says()).toBe('PartyOn TV: Song a · Paused')
    expect(look()).toBe('still')

    socket.says({ t: 'state', s: state() } as never)
    expect(says()).toBe('PartyThe stage is free')
  })

  it("says the server's own English in the app's language", async () => {
    await loadLocale('es')
    setAppLocale('es')
    const current = item('a', {
      guestId: OTHER,
      guestName: 'Unassigned',
      unassigned: true,
      media: { kind: 'youtube', id: 'abcdefghijk' },
      title: 'YouTube video',
    })
    const socket = await inParty(state({ current }))
    expect(says()).toContain('Vídeo de YouTube · Sin asignar')

    const nameless = item('b', { guestId: OTHER, guestName: 'Guest' })
    socket.says({ t: 'state', s: state({ current: nameless }) } as never)
    expect(says()).toContain('Song b · Sin nombre')
  })

  it('says when the TV waits for its remote, or is gone', async () => {
    const current = item('a')
    const socket = await inParty(state({ current, tvReady: false }))
    expect(says()).toBe('PartyPress OK on the TV’s remote')
    socket.says({
      t: 'state',
      s: state({ current, tvOnline: false }),
    } as never)
    expect(says()).toBe('PartyTV offline')
    expect(look()).toBe('lost')

    // On, with something else in front of the party.
    socket.says({
      t: 'state',
      s: state({ current, tvBehind: true }),
    } as never)
    expect(says()).toBe('PartyWaiting for the TV')
    expect(look()).toBe('lost')
  })

  it('leaves the line that asks for a press the whole width', async () => {
    const current = item('a')
    const socket = await inParty(state({ current, tvReady: false }))
    const word = (): string | undefined =>
      strip().querySelector('strong')?.className
    expect(word()).toBe('mp-sr-only')
    expect(strip().dataset.asks).toBe('true')
    socket.says({ t: 'state', s: state({ current }) } as never)
    expect(word()).toBe('')
    expect(strip().dataset.asks).toBeUndefined()
  })

  it('says when the line to the party is down', async () => {
    const socket = await inParty(state({ current: item('a') }))
    socket.drop(1006)
    expect(says()).toBe('PartyReconnecting…')
    expect(look()).toBe('lost')
  })

  it('leads back with one tap, and lies under the party’s own screen', async () => {
    const root = document.documentElement
    await inParty(state())
    expect(root.getAttribute('data-party-on')).toBe('top')
    pushScreen('settings')
    strip().click()
    expect(pushed()).toBe('party')
    expect(root.getAttribute('data-party-on')).toBe('under')
    expect(strip().inert).toBe(true)

    // Back leads to where the tap came from.
    popScreen()
    expect(pushed()).toBe('settings')
    expect(root.getAttribute('data-party-on')).toBe('top')

    view?.unmount()
    view = null
    expect(root.hasAttribute('data-party-on')).toBe(false)
  })

  /** A run in the Sing room, as the room tells the shell about it. */
  function runInSing(): {
    playing: () => boolean
    unregister: () => void
  } {
    setActiveTab(TAB_SINGING)
    const [playing, setPlaying] = createSignal(true)
    const unregister = registerRunControls({
      tab: TAB_SINGING,
      roomLabel: 'Sing',
      isPlaying: playing,
      isPaused: () => !playing(),
      pause: vi.fn(),
      resume: vi.fn(),
      stop: vi.fn(),
      park: () => setPlaying(false),
    })
    return { playing, unregister }
  }

  it('leaves a run alone that is locked against stray taps', async () => {
    const { playing, unregister } = runInSing()
    await inParty(state())
    toggleLock()
    expect(strip().getAttribute('aria-disabled')).toBe('true')
    strip().click()
    expect(playing()).toBe(true)
    expect(pushed()).toBe(null)

    toggleLock()
    strip().click()
    expect(playing()).toBe(false)
    expect(pushed()).toBe('party')
    unregister()
  })

  it('opens from another tab after a locked run was left', async () => {
    const { unregister } = runInSing()
    await inParty(state())
    toggleLock()
    performBack({
      canGoBack: true,
      back: () => {
        setActiveTab(TAB_HOME)
        unregister()
      },
      minimize: vi.fn(),
    })
    await settle()
    // The lock stays with the run, and its button is off the screen.
    expect(locked()).toBe(true)
    expect(transportVisible()).toBe(false)
    expect(strip().getAttribute('aria-disabled')).toBe('false')
    strip().click()
    expect(pushed()).toBe('party')
  })

  it('brings the tabs along over an exercise that holds them back', async () => {
    await inParty(state())
    setExerciseFocus(true)
    expect(railVisible()).toBe(false)
    strip().click()
    expect(railVisible()).toBe(true)
    popScreen()
    expect(railVisible()).toBe(false)
    setExerciseFocus(false)
  })

  it('stops a run on the screen it covers, whose place the tabs take', async () => {
    const { playing, unregister } = runInSing()
    await inParty(state())
    expect(transportVisible()).toBe(true)

    strip().click()
    expect(playing()).toBe(false)
    expect(transportVisible()).toBe(false)
    expect(railVisible()).toBe(true)

    popScreen()
    expect(transportVisible()).toBe(true)
    unregister()
  })
})
