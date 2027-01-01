// ============================================================
// A song picked on an iPhone: why, and the ways on
// ============================================================

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import { actAsIphone } from '@/tests/helpers/iphone-navigator'

const [signedIn, setSignedIn] = createSignal(false)
const [credits, setCredits] = createSignal<number | null>(null)
const account = vi.hoisted(() => ({
  ensureAccountKnown: vi.fn(async () => {}),
  refreshAccount: vi.fn(async () => {}),
  refreshCredits: vi.fn(async () => {}),
}))
vi.mock('@/lib/standalone-account', () => ({
  ...account,
  accountReady: () => true,
  credits: () => credits(),
  signedIn: () => signedIn(),
}))
const price = vi.hoisted(() => ({ credits: 1 as number | null, from: false }))
vi.mock('@/lib/song-credits', () => ({
  creditsForSong: async () =>
    Promise.resolve(
      price.credits === null
        ? null
        : { credits: price.credits, from: price.from },
    ),
}))
const library = vi.hoisted(() => ({ has: false }))
vi.mock('@/lib/uvr-song-preparation', () => ({
  songIsHere: async () => Promise.resolve(library.has),
}))
const trackKaraoke = vi.hoisted(() => vi.fn())
vi.mock('./funnel', () => ({ trackKaraoke }))

import { KaraokePickedSong, keptForServer as kept } from './KaraokePickedSong'
import { pickedSong } from './picked-song'
import { answerSignUpAsk, formAsked } from './sign-up-ask'

const song = new File(['x'], 'Night Tram.mp3')
const keptForServer = async (
  file: File,
  signal = new AbortController().signal,
) => kept(file, signal)
const button = (name: string) => screen.getByRole('button', { name })
let leave: () => void = () => {}

beforeEach(() => {
  setSignedIn(false)
  setCredits(null)
  price.credits = 1
  price.from = false
  library.has = false
  leave = actAsIphone()
  vi.clearAllMocks()
})
afterEach(async () => {
  cleanup()
  leave()
  answerSignUpAsk()
  await keptForServer(song) // on a computer: nothing stays picked
  vi.unstubAllGlobals()
})

describe('on an iPhone', () => {
  it('keeps the song and says why, what it costs and how to go on', async () => {
    render(() => <KaraokePickedSong onSeparate={vi.fn()} onExample={vi.fn()} />)
    expect(await keptForServer(song)).toBe(true)
    expect(trackKaraoke).toHaveBeenCalledWith('karaoke_song_needs_server')
    expect(screen.getByText('Night Tram.mp3')).toBeTruthy()
    expect(
      screen.getByText(
        'Taking the voice out of a song needs more memory than an iPhone gives a web page.',
      ),
    ).toBeTruthy()
    expect(await screen.findByText(/do it for 1 credit\./u)).toBeTruthy()
    button('Sign in')
    button('Send the link')
    button('Sing an example song')
  })

  it('opens the form to sign in, and has the song after that', async () => {
    const onSeparate = vi.fn()
    render(() => <KaraokePickedSong onSeparate={onSeparate} />)
    await keptForServer(song)
    fireEvent.click(button('Sign in'))
    expect(formAsked()).toBe('login')

    setSignedIn(true)
    setCredits(3)
    const separate = button('Separate it')
    fireEvent.click(separate)
    fireEvent.click(separate) // a second tap starts nothing more
    expect(onSeparate).toHaveBeenCalledExactlyOnceWith(song)
    expect(pickedSong()).toBeNull()
  })

  it('takes no credits before the price stands there', async () => {
    price.credits = null
    const onSeparate = vi.fn()
    render(() => <KaraokePickedSong onSeparate={onSeparate} />)
    await keptForServer(song)
    setSignedIn(true)
    setCredits(3)
    expect(button('Separate it')).toBeDisabled()
    expect(screen.getByText(/^Our servers can do it\./u)).toBeTruthy()
    price.credits = 2
    window.dispatchEvent(new Event('online'))
    await screen.findByText(/do it for 2 credits\./u)
    expect(button('Separate it')).toBeEnabled()
  })

  it('starts a long song only for an account that can pay for all of it', async () => {
    price.credits = 2
    setSignedIn(true)
    setCredits(1)
    expect(await keptForServer(song)).toBe(true)
    setCredits(2)
    expect(await keptForServer(song)).toBe(false)
  })

  it('says "from" where the length of the song can\'t be read', async () => {
    price.from = true
    render(() => <KaraokePickedSong onSeparate={vi.fn()} />)
    await keptForServer(song)
    await screen.findByText(/^Our servers do it from 1 credit\./u)
    expect(button('Sign in')).toBeEnabled()
  })

  it('asks nobody to sign in for a file our servers refuse', async () => {
    const large = new File(['x'], 'Night Tram.wav')
    Object.defineProperty(large, 'size', { value: 60 * 1024 * 1024 })
    expect(await keptForServer(large)).toBe(false)
    expect(await keptForServer(new File(['x'], 'Night Tram.pdf'))).toBe(false)
  })

  it('asks nobody to sign in for a song that is here already', async () => {
    library.has = true
    expect(await keptForServer(song)).toBe(false)
    expect(trackKaraoke).not.toHaveBeenCalled()
  })

  it('takes no answer for no answer, not for signed out', async () => {
    account.ensureAccountKnown.mockRejectedValueOnce(new Error('No answer.'))
    await expect(keptForServer(song)).rejects.toThrow('No answer.')
    expect(pickedSong()).toBeNull()
  })

  it('asks nothing once the song was called off', async () => {
    expect(await keptForServer(song, AbortSignal.abort())).toBe(true)
    expect(pickedSong()).toBeNull()
  })

  it('leads to credits in a tab of its own, and looks again after that', async () => {
    const open = vi.fn()
    vi.stubGlobal('open', open)
    setSignedIn(true)
    setCredits(0)
    render(() => <KaraokePickedSong onSeparate={vi.fn()} />)
    await keptForServer(song)
    fireEvent.click(button('Get credits'))
    expect(open).toHaveBeenCalledWith(
      '/#/settings/credits',
      '_blank',
      'noopener,noreferrer',
    )
    document.dispatchEvent(new Event('visibilitychange'))
    expect(account.refreshCredits).toHaveBeenCalled()
    expect(pickedSong()).toBe(song)
  })

  it('asks for more credits when a long song costs more than there are', async () => {
    price.credits = 2
    setSignedIn(true)
    setCredits(0)
    render(() => <KaraokePickedSong onSeparate={vi.fn()} />)
    await keptForServer(song)
    await screen.findByText(/do it for 2 credits\./u)
    setCredits(1)
    expect(button('Get credits')).toBeEnabled()
    setCredits(2)
    expect(button('Separate it')).toBeEnabled()
  })

  it('copies the address where the browser has nothing to share it with', async () => {
    const writeText = vi.fn(async () => {})
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    })
    render(() => <KaraokePickedSong onSeparate={vi.fn()} />)
    await keptForServer(song)
    fireEvent.click(button('Send the link'))
    await screen.findByRole('button', { name: 'Link copied' })
    expect(writeText).toHaveBeenCalledWith(
      `${window.location.origin}${window.location.pathname}`,
    )
    Reflect.deleteProperty(navigator, 'clipboard')
  })

  it('has no example button while the page has no example', async () => {
    render(() => <KaraokePickedSong onSeparate={vi.fn()} />)
    await keptForServer(song)
    expect(screen.queryByRole('button', { name: /example/u })).toBeNull()
  })

  it('puts the song away with its cross', async () => {
    render(() => <KaraokePickedSong onSeparate={vi.fn()} />)
    await keptForServer(song)
    fireEvent.click(button('Remove Night Tram.mp3'))
    expect(screen.queryByTestId('song-needs-server')).toBeNull()
  })

  it('starts at once for an account with credits', async () => {
    setSignedIn(true)
    setCredits(2)
    expect(await keptForServer(song)).toBe(false)
    expect(trackKaraoke).not.toHaveBeenCalled()
  })
})

it('calls an iPad an iPad', async () => {
  leave()
  leave = actAsIpad()
  render(() => <KaraokePickedSong onSeparate={vi.fn()} />)
  await keptForServer(song)
  expect(screen.getByTestId('song-needs-server')).toHaveTextContent(
    'more memory than an iPad gives a web page',
  )
})

it('keeps nothing on a computer', async () => {
  leave()
  expect(await keptForServer(song)).toBe(false)
  expect(pickedSong()).toBeNull()
})
