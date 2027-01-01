// Audio choice integration tests exercise real admission and adapters with fake billing and preparation ports.
import { cleanup, fireEvent, render, screen, waitFor, } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setUvrProcessingMode } from '@/stores/uvr-store'
import { actAsIphone } from '@/tests/helpers/iphone-navigator'
import { nightAudioActions } from './night-audio-actions'
import { readNightAudioPreferences } from './night-audio-preferences'
import { NightMusicImport } from './NightMusicImport'
import styles from './NightMusicImport.module.css'
import type { NightMusicImportController } from './useNightMusicImport'
import { useNightMusicImport } from './useNightMusicImport'

const port = vi.hoisted(() => ({
  /** Whether the store's account default has been read (uvrProcessingModeKnown). */
  setKnown: (_known: boolean) => {},
  signedIn: false,
  accountId: 'one',
  balance: 10 as number | null,
  prices: { roformer: 2, 'demucs-6s': 4 } as Record<string, number> | null,
  parts: [] as string[],
  sessionId: null as string | null,
  /** What the saved record says of that song, and what this tab knows of it. */
  saved: 'completed',
  known: undefined as string | undefined,
  seconds: 180,
  /** False in Safari's private window. */
  keepsFiles: true,
  prepare: vi.fn(),
  openSong: vi.fn(),
  separateBand: vi.fn(),
  resolveAccess: vi.fn(),
  inspect: vi.fn(),
  bumpAuth: () => {},
  /** Per billing read, in order: whether it went as the singer's press. */
  asked: [] as boolean[],
}))
vi.mock('@/db/services/auth-service', () => ({
  accountHeld: () => port.signedIn,
  currentAccountId: () => (port.signedIn ? port.accountId : null),
}))
vi.mock('@/db/services/user-service', async () => {
  const { createSignal } = await import('solid-js')
  const [version, setVersion] = createSignal(0)
  port.bumpAuth = () => setVersion((value) => value + 1)
  return { authVersion: version }
})
vi.mock('@/db/services/billing-service', () => ({
  fetchBillingMe: async (
    _base?: string,
    _signal?: AbortSignal,
    options?: { userAction?: boolean },
  ) => {
    port.asked.push(options?.userAction === true)
    return port.balance === null ? null : { creditBalance: port.balance }
  },
  fetchPricing: async (
    _base?: string,
    _signal?: AbortSignal,
    options?: { userAction?: boolean },
  ) => {
    port.asked.push(options?.userAction === true)
    return port.prices === null ? null : { uvrModelCredits: port.prices }
  },
}))
vi.mock('@/db/services/uvr-service', () => ({
  findSessionByFileHash: async () => {
    await port.inspect()
    return port.sessionId === null
      ? null
      : { sessionId: port.sessionId, status: port.saved }
  },
}))
vi.mock('@/db/services/uvr-read-service', () => ({
  readUvrStemManifest: async () => port.parts,
}))
vi.mock('@/lib/file-hash', () => ({ computeFileHash: async () => 'hash' }))
vi.mock('@/lib/audio-duration', () => ({
  audioDurationSecs: async () => port.seconds,
}))
vi.mock('@/db/keeps-files', () => ({
  browserKeepsFiles: async () => port.keepsFiles,
}))
vi.mock('@/lib/audio-memory-budget', () => ({
  encodedAudioBudgetBytes: () => 256 * 1024 * 1024,
}))
vi.mock('@/stores/billing-store', () => ({ balanceVersion: () => 0 }))
vi.mock('@/stores/uvr-store', async () => {
  const { createSignal } = await import('solid-js')
  const [mode, setMode] = createSignal<'local' | 'server'>('local')
  const [known, setKnown] = createSignal(true)
  port.setKnown = setKnown
  return {
    uvrProcessingMode: mode,
    uvrProcessingModeKnown: known,
    setUvrProcessingMode: setMode,
    refreshUvrSessionFromDb: async () => true,
    collectableJob: () => null,
    getUvrSession: () => ({
      status: port.known,
      stemMeta: { instrumental: { duration: 180 } },
    }),
  }
})

function setup(options: { blockedReason?: () => string | null } = {}) {
  let controller!: NightMusicImportController
  render(() => {
    controller = useNightMusicImport({
      room: 'guitar',
      currentTitle: () => 'Old song',
      sourceKey: () => 'old',
      blockedReason: options.blockedReason,
      onResolveAccess: port.resolveAccess,
      actions: (file) =>
        file
          ? nightAudioActions(file, {
              target: 'guitar',
              loadPreparationPort: async () => ({ prepare: port.prepare }),
              openSong: port.openSong,
              separateBand: port.separateBand,
            })
          : [],
    })
    return <NightMusicImport controller={controller} />
  })
  const receive = () =>
    controller.receive([new File(['wav'], 'idea.wav', { type: 'audio/wav' })])
  receive()
  return { controller, receive }
}
const vocals = () => screen.getByRole('button', { name: /^Prepare vocals/ })
const band = () => screen.getByRole('button', { name: /^Separate guitar/ })
const cloud = () => screen.getByRole('button', { name: /^Cloud/ })
/** What is drawn filled: the one press that leads on from here. */
const filled = () =>
  [...screen.getByRole('dialog').querySelectorAll(`.${styles.main}`)].map(
    (button) => button.textContent,
  )

beforeEach(() => {
  localStorage.clear()
  vi.clearAllMocks()
  Object.assign(port, {
    signedIn: false,
    accountId: 'one',
    balance: 10,
    prices: { roformer: 2, 'demucs-6s': 4 },
    parts: [],
    sessionId: null,
    saved: 'completed',
    known: undefined,
    seconds: 180,
    keepsFiles: true,
    asked: [],
  })
  port.inspect.mockResolvedValue(undefined)
  port.prepare.mockResolvedValue({ status: 'completed', sessionId: 'new' })
  port.openSong.mockResolvedValue(undefined)
  port.separateBand.mockResolvedValue(undefined)
  setUvrProcessingMode('local')
  port.setKnown(true)
})
afterEach(cleanup)

describe('Night audio choices on an iPhone', () => {
  const SLOW = { timeout: 5_000 }
  let leave: () => void
  // The store sends every song to our servers there (splits-here.test.ts).
  beforeEach(() => {
    leave = actAsIphone()
    setUvrProcessingMode('server')
  })
  afterEach(() => leave())

  it('says why and how to go on, in place of the choices', async () => {
    const { controller } = setup()
    await screen.findByText(
      /more memory than an iPhone gives a web page/u,
      {},
      SLOW,
    )
    await screen.findByText(/do it for 2 credits\./u, {}, SLOW)
    expect(
      screen.queryByRole('group', { name: 'Processing method' }),
    ).toBeNull()
    expect(screen.queryByRole('button', { name: /^Prepare vocals/ })).toBeNull()
    expect(screen.queryByText(/Local/u)).toBeNull()
    expect(filled()).toEqual(['Sign in'])

    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(port.resolveAccess).toHaveBeenCalledWith('account')
    expect(controller.file()?.name).toBe('idea.wav')
    port.signedIn = true
    port.bumpAuth()
    controller.open()
    await waitFor(() => expect(vocals()).toBeEnabled())
    expect(screen.queryByTestId('song-needs-server')).toBeNull()
    expect(port.prepare).not.toHaveBeenCalled()
  })

  it('spends nothing for a tick that was made while it was free', async () => {
    Object.assign(port, { signedIn: true, balance: 10 })
    const key = 'pitchperfect_night_audio_guitar'
    const ticked = { auto: true, output: 'vocals' }
    localStorage.setItem(key, JSON.stringify(ticked))
    setup()
    await waitFor(() => expect(vocals()).toBeEnabled())
    const tick = screen.getByRole('checkbox')
    expect(tick).not.toBeChecked()
    expect(port.prepare).not.toHaveBeenCalled()

    fireEvent.click(tick)
    expect(tick).toBeChecked()
    expect(readNightAudioPreferences('guitar')).toEqual({
      ...ticked,
      cloud: true,
    })
    cleanup()
    setup()
    await waitFor(() => expect(port.prepare).toHaveBeenCalledTimes(1))
  })

  it('leads an account without credits to them', async () => {
    port.signedIn = true
    port.balance = 0
    setup()
    fireEvent.click(
      await screen.findByRole('button', { name: 'Get credits' }, SLOW),
    )
    expect(port.resolveAccess).toHaveBeenCalledWith('credits')
  })
})

describe('Night audio choices', () => {
  it('fills the first choice that can run, or else the press that opens the way to one', async () => {
    setup()
    await waitFor(() => expect(vocals()).toBeEnabled())
    expect(filled()).toEqual(['Prepare vocals + backing'])
    fireEvent.click(cloud())
    expect(filled()).toEqual(['Sign in'])
    port.signedIn = true
    port.bumpAuth()
    await waitFor(() => expect(vocals()).toBeEnabled())
    expect(filled()).toEqual(['Prepare vocals + backing'])
  })
  it('leaves Choose a file the filled one while no file is picked', async () => {
    port.parts = ['instrumental']
    let controller!: NightMusicImportController
    render(() => {
      controller = useNightMusicImport({
        room: 'guitar',
        currentTitle: () => 'Old song',
        sourceKey: () => 'old',
        actions: () => [
          {
            id: 'separate-current',
            audio: { source: 'on-stage', target: 'guitar' },
            label: 'Separate guitar from this song',
            detail: '',
            run: async () => undefined,
          },
        ],
      })
      return <NightMusicImport controller={controller} />
    })
    controller.open()
    await screen.findByRole('button', { name: 'Use Cloud' })
    expect(filled()).toEqual(['Choose a file'])
  })
  it('queues first, explains the local/cloud boundary and offers sign-in before any work', async () => {
    const { controller } = setup()
    await waitFor(() => expect(vocals()).toBeEnabled())
    expect(band()).toBeDisabled()
    expect(port.prepare).not.toHaveBeenCalled()
    expect(screen.getByRole('checkbox')).not.toBeChecked()
    fireEvent.click(cloud())
    expect(vocals()).toBeDisabled()
    expect(band()).toBeDisabled()
    expect(screen.getAllByRole('button', { name: 'Sign in' })).toHaveLength(1)
    expect(screen.getAllByText(/Cloud requires sign-in/)).toHaveLength(1)
    fireEvent.click(screen.getAllByRole('button', { name: 'Sign in' })[0]!)
    expect(port.resolveAccess).toHaveBeenCalledWith('account')
    expect(controller.file()?.name).toBe('idea.wav')
    expect(screen.queryByRole('dialog')).toBeNull()
    port.signedIn = true
    port.bumpAuth()
    controller.open()
    await waitFor(() => expect(band()).toBeEnabled())
    expect(port.prepare).not.toHaveBeenCalled()
  })
  it('checks the total before enabling band and does not start the local first stage when unaffordable', async () => {
    port.signedIn = true
    port.balance = 5
    setUvrProcessingMode('server')
    setup()
    await waitFor(() => expect(vocals()).toBeEnabled())
    expect(band()).toBeDisabled()
    expect(screen.getByText(/This needs 6 credits/)).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Get credits' }),
    ).toBeInTheDocument()
    expect(port.prepare).not.toHaveBeenCalled()
  })
  it('says before the button that a private window could not open the parts of a long song', async () => {
    Object.assign(port, { signedIn: true, seconds: 300, keepsFiles: false })
    setUvrProcessingMode('server')
    setup()

    expect(
      await screen.findByText(/private window can't open a song this long/),
    ).toBeInTheDocument()
    expect(band()).toBeDisabled()
    // Two parts of it still fit.
    expect(vocals()).toBeEnabled()
  })
  it('offers the same long song wherever files are kept', async () => {
    Object.assign(port, { signedIn: true, seconds: 300 })
    setUvrProcessingMode('server')
    setup()

    await waitFor(() => expect(band()).toBeEnabled())
    expect(screen.queryByText(/private window/)).toBeNull()
  })
  it('rechecks admission at click time and rejects a balance that changed after the quote', async () => {
    port.signedIn = true
    setUvrProcessingMode('server')
    setup()
    await waitFor(() => expect(band()).toBeEnabled())
    port.balance = 1
    fireEvent.click(band())
    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent(
        'This needs 6 credits',
      ),
    )
    expect(port.prepare).not.toHaveBeenCalled()
    expect(port.separateBand).not.toHaveBeenCalled()
  })
  it('passes Cloud through the preparation port and then runs the band stage exactly once', async () => {
    port.signedIn = true
    setUvrProcessingMode('server')
    setup()
    await waitFor(() => expect(band()).toBeEnabled())
    fireEvent.click(band())
    await waitFor(() => expect(port.separateBand).toHaveBeenCalledOnce())
    expect(port.prepare).toHaveBeenCalledWith(
      expect.any(File),
      expect.objectContaining({ mode: 'server' }),
    )
    expect(port.openSong).not.toHaveBeenCalled()
  })
  it('reuses a complete saved band while signed out', async () => {
    port.sessionId = 'saved'
    port.parts = [
      'vocal',
      'instrumental',
      'guitar',
      'bass',
      'drums',
      'piano',
      'other',
    ]
    setUvrProcessingMode('server')
    setup()
    await waitFor(() => expect(band()).toBeEnabled())
    expect(screen.getAllByText(/No separation or credits needed/)).toHaveLength(
      1,
    )
  })
  it('offers Retry for an unknown balance and updates after recovery without automatically running', async () => {
    port.signedIn = true
    port.balance = null
    setUvrProcessingMode('server')
    setup()
    await screen.findAllByRole('button', { name: 'Retry check' })
    expect(band()).toBeDisabled()
    port.balance = 10
    fireEvent.click(screen.getAllByRole('button', { name: 'Retry check' })[0]!)
    await waitFor(() => expect(band()).toBeEnabled())
    expect(port.prepare).not.toHaveBeenCalled()
  })

  // While the API is out of reach a check the screen makes by itself is
  // refused at once (api-reachability.ts). Retry check is the singer
  // asking, so both of its reads go.
  it('checks again as the singer on Retry check, and first as the screen', async () => {
    port.signedIn = true
    port.balance = null
    setUvrProcessingMode('server')
    setup()
    await screen.findAllByRole('button', { name: 'Retry check' })
    const byItself = [...port.asked]
    port.asked.length = 0

    fireEvent.click(screen.getAllByRole('button', { name: 'Retry check' })[0]!)

    await waitFor(() => expect(port.asked).toHaveLength(2))
    expect(byItself.length).toBeGreaterThan(0)
    expect(byItself).not.toContain(true)
    expect(port.asked).toEqual([true, true])
  })
  it('remembers the opt-in, but applying it to the current song still needs an explicit choice', async () => {
    const { controller, receive } = setup()
    await waitFor(() => expect(vocals()).toBeEnabled())
    fireEvent.click(screen.getByRole('checkbox'))
    expect(readNightAudioPreferences('guitar').auto).toBe(true)
    expect(port.prepare).not.toHaveBeenCalled()
    fireEvent.click(vocals())
    await waitFor(() => expect(controller.running()).toBe(false))
    expect(port.prepare).toHaveBeenCalledOnce()
    receive()
    await waitFor(() => expect(port.prepare).toHaveBeenCalledTimes(2))
    expect(port.prepare).toHaveBeenLastCalledWith(
      expect.any(File),
      expect.objectContaining({ mode: 'local' }),
    )
  })
  it('says that a song is being prepared, but not of one that has just been cancelled', async () => {
    Object.assign(port, { sessionId: 'one', saved: 'processing' })
    port.known = 'processing'
    const { controller } = setup()
    expect(await screen.findByText(/already being prepared/)).toBeVisible()
    expect(vocals()).toBeDisabled()
    // Cancelled in this tab: the saved record says so only a moment later.
    controller.close()
    port.known = 'cancelled'
    controller.open()
    await waitFor(() => expect(vocals()).toBeEnabled())
    expect(screen.queryByText(/already being prepared/)).toBeNull()
  })
  it('says in the tick itself that new songs then go to the cloud', async () => {
    setup()
    await waitFor(() => expect(vocals()).toBeEnabled())
    const tick = screen.getByRole('checkbox')
    expect(tick).toHaveAccessibleName('Automatically separate new songs')
    fireEvent.click(cloud())
    expect(tick).toHaveAccessibleName(
      'Automatically separate new songs in the cloud',
    )
  })
  it('leaves an unavailable automatic preference queued, including after sign-in and reopening', async () => {
    localStorage.setItem(
      'pitchperfect_night_audio_guitar',
      JSON.stringify({ auto: true, output: 'band' }),
    )
    setUvrProcessingMode('server')
    const { controller } = setup()
    await screen.findByText(/Auto-separation unavailable/)
    port.signedIn = true
    port.bumpAuth()
    await waitFor(() => expect(band()).toBeEnabled())
    controller.close()
    controller.open()
    await waitFor(() => expect(band()).toBeEnabled())
    expect(port.prepare).not.toHaveBeenCalled()
  })
  it('does not defer an automatic run until a capture blocker disappears', async () => {
    localStorage.setItem(
      'pitchperfect_night_audio_guitar',
      JSON.stringify({ auto: true, output: 'vocals' }),
    )
    const [blocked, setBlocked] = createSignal<string | null>(
      'Stop the recorder first.',
    )
    setup({ blockedReason: blocked })
    await screen.findByText(/Auto-separation unavailable/)
    setBlocked(null)
    await waitFor(() => expect(vocals()).toBeEnabled())
    expect(port.prepare).not.toHaveBeenCalled()
  })
  it('ignores a late inspection after closing and cannot auto-run when reopened', async () => {
    localStorage.setItem(
      'pitchperfect_night_audio_guitar',
      JSON.stringify({ auto: true, output: 'vocals' }),
    )
    let finish!: () => void
    port.inspect.mockReturnValueOnce(
      new Promise<void>((resolve) => {
        finish = resolve
      }),
    )
    const { controller } = setup()
    await waitFor(() => expect(port.inspect).toHaveBeenCalledOnce())
    controller.close()
    finish()
    await Promise.resolve()
    controller.open()
    await waitFor(() => expect(vocals()).toBeEnabled())
    expect(port.prepare).not.toHaveBeenCalled()
  })
  it('waits for the account default before an automatic run, then runs in it', async () => {
    localStorage.setItem(
      'pitchperfect_night_audio_guitar',
      JSON.stringify({ auto: true, output: 'vocals' }),
    )
    port.signedIn = true
    port.setKnown(false)
    setup()
    await waitFor(() => expect(vocals()).toBeEnabled())
    expect(port.prepare).not.toHaveBeenCalled()

    // The balance arrives: credits, so the default is the cloud.
    setUvrProcessingMode('server')
    port.setKnown(true)

    await waitFor(() => expect(port.prepare).toHaveBeenCalledOnce())
    expect(port.prepare).toHaveBeenCalledWith(
      expect.any(File),
      expect.objectContaining({ mode: 'server' }),
    )
  })
  it('does not auto-start after an account changes while the first inspection is pending', async () => {
    localStorage.setItem(
      'pitchperfect_night_audio_guitar',
      JSON.stringify({ auto: true, output: 'band' }),
    )
    setUvrProcessingMode('server')
    let finish!: () => void
    port.inspect.mockReturnValueOnce(
      new Promise<void>((resolve) => {
        finish = resolve
      }),
    )
    setup()
    await waitFor(() => expect(port.inspect).toHaveBeenCalledOnce())
    port.signedIn = true
    port.bumpAuth()
    finish()
    await waitFor(() => expect(band()).toBeEnabled())
    expect(port.prepare).not.toHaveBeenCalled()
  })
  it('keeps the pending song when preparation fails and never retries it on reopening', async () => {
    port.prepare.mockResolvedValue({
      status: 'error',
      message: 'The separator could not run.',
    })
    const { controller } = setup()
    await waitFor(() => expect(vocals()).toBeEnabled())
    fireEvent.click(vocals())
    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent(
        'separator could not run',
      ),
    )
    expect(controller.file()?.name).toBe('idea.wav')
    expect(port.openSong).not.toHaveBeenCalled()
    controller.close()
    controller.open()
    await waitFor(() => expect(vocals()).toBeEnabled())
    expect(port.prepare).toHaveBeenCalledOnce()
  })
})
