// Shared night import tests cover explicit intent, file rejection, cancellation and modal ownership.
import { cleanup, fireEvent, render, screen, waitFor, } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { afterEach, describe, expect, it, onTestFinished, vi } from 'vitest'
import { activeVoiceCommands, registerVoiceCommands, } from '@/features/voice-control/voice-command-registry'
import { PAGE_INCOMPLETE_MESSAGE } from '@/lib/page-age'
import { NightMusicImportButton } from './DeferredNightMusicImport'
import type { NightMusicAction, NightMusicRoom } from './night-music-import'
import { NightMusicActionError, performanceTakeImportBlocker, validateNightMusicFiles, } from './night-music-import'
import { NightMusicImport } from './NightMusicImport'
import styles from './NightMusicImport.module.css'
import { SONG_REFERENCE_FILE_ACCEPT } from './song-import'
import type { NightMusicImportController } from './useNightMusicImport'
import { useNightMusicImport } from './useNightMusicImport'

const midi = () => new File(['midi'], 'melody.mid')
const audio = () => new File(['audio'], 'song.wav')
const gp = () => new File(['score'], 'song.gp')
const deferred = () => {
  let resolve!: () => void
  const promise = new Promise<void>((done) => {
    resolve = done
  })
  return { promise, resolve }
}

function harness(
  options: {
    room?: NightMusicRoom
    run?: NightMusicAction['run']
    blocked?: () => string | null
    key?: () => string
    /** The room can do something with the song on stage as well. */
    onStage?: boolean
  } = {},
) {
  let controller!: NightMusicImportController
  const run = options.run ?? vi.fn(async () => undefined)
  const view = render(() => {
    controller = useNightMusicImport({
      room: options.room ?? 'guitar',
      sourceKey: options.key ?? (() => 'old-song'),
      currentTitle: () => 'The existing song',
      blockedReason: options.blocked,
      actions: (file) =>
        file || options.onStage === true
          ? [
              {
                id: 'load',
                label: 'Load this score',
                detail: 'Replace the score, not its saved source.',
                run,
              },
            ]
          : [],
    })
    return (
      <>
        <NightMusicImportButton class="room-button" onClick={controller.open} />
        <NightMusicImport controller={controller} />
      </>
    )
  })
  return { controller, run, ...view }
}

/** What is drawn filled: the one press that leads on from here. */
const filled = () =>
  [...screen.getByRole('dialog').querySelectorAll(`.${styles.main}`)].map(
    (button) => button.textContent,
  )

afterEach(cleanup)

describe('night music file contract', () => {
  it('says what to do when a file of the page itself is gone', async () => {
    const view = harness({
      run: async () =>
        Promise.reject(new TypeError('Importing a module script failed.')),
    })
    view.controller.open()
    view.controller.receive([midi()])
    fireEvent.click(await screen.findByText('Load this score'))
    await vi.waitFor(() =>
      expect(view.controller.error()).toBe(PAGE_INCOMPLETE_MESSAGE),
    )
    expect(screen.getByText(PAGE_INCOMPLETE_MESSAGE)).toBeVisible()
    expect(view.controller.running()).toBe(false)
  })

  it.each(['guitar', 'drums'] as const)(
    '%s accepts all existing song formats',
    (room) => {
      for (const [name, kind] of [
        ['song.mp3', 'audio'],
        ['song.wav', 'audio'],
        ['song.flac', 'audio'],
        ['song.mid', 'midi'],
        ['song.midi', 'midi'],
        ['song.gp3', 'guitar-pro'],
        ['song.gp4', 'guitar-pro'],
        ['song.gp5', 'guitar-pro'],
        ['song.gpx', 'guitar-pro'],
        ['song.gp', 'guitar-pro'],
      ] as const) {
        const file = new File(['music'], name)
        expect(validateNightMusicFiles(room, [file])).toEqual({
          ok: true,
          file,
          kind,
        })
      }
    },
  )
  it('only offers Piano and Karaoke the formats their players support', () => {
    expect(validateNightMusicFiles('piano', [audio()]).ok).toBe(false)
    expect(validateNightMusicFiles('piano', [gp()]).ok).toBe(false)
    expect(validateNightMusicFiles('piano', [midi()]).ok).toBe(true)
    expect(validateNightMusicFiles('karaoke', [gp()]).ok).toBe(false)
    expect(validateNightMusicFiles('karaoke', [audio()]).ok).toBe(true)
  })
  it('rejects a whole multi-file drop, empty files and unknown files', () => {
    for (const files of [
      [],
      [midi(), gp()],
      [new File([], 'empty.mid')],
      [new File(['x'], 'notes.txt')],
    ])
      expect(validateNightMusicFiles('guitar', files).ok).toBe(false)
  })
  it('rejects oversized audio before a parser or upload', () => {
    const file = audio()
    Object.defineProperty(file, 'size', { value: 101 * 1024 * 1024 })
    expect(validateNightMusicFiles('karaoke', [file])).toMatchObject({
      ok: false,
      message: expect.stringContaining('100 MB'),
    })
  })
  it.each(['capturing', 'processing', 'saving', 'ready'])(
    'protects temporary %s takes',
    (state) => expect(performanceTakeImportBlocker(state)).not.toBeNull(),
  )
  it.each(['idle', 'saved', 'unsupported'])(
    'allows replacing after %s',
    (state) => expect(performanceTakeImportBlocker(state)).toBeNull(),
  )
})

describe('NightMusicImport', () => {
  it('fills one button in each step, and none while it works', async () => {
    const pending = deferred()
    const { controller } = harness({
      run: async (task) => {
        await pending.promise
        task.warn?.('Kept on this device only.')
      },
    })
    controller.open()
    expect(filled()).toEqual(['Choose a file'])
    controller.receive([midi()])
    expect(filled()).toEqual(['Load this score'])
    fireEvent.click(screen.getByRole('button', { name: 'Load this score' }))
    expect(filled()).toEqual([])
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeEnabled()
    pending.resolve()
    await waitFor(() => expect(filled()).toEqual(['Done']))
  })
  it('fills what clears the way after a refusal, not the button that was refused', async () => {
    const { controller } = harness({
      run: async () => {
        throw new NightMusicActionError('Sign in first.', {
          label: 'Sign in',
          run: () => undefined,
        })
      },
    })
    controller.receive([midi()])
    fireEvent.click(screen.getByRole('button', { name: 'Load this score' }))
    await waitFor(() => expect(filled()).toEqual(['Sign in']))
    expect(
      screen.getByRole('button', { name: 'Load this score' }),
    ).toBeEnabled()
  })
  it('fills what clears the way for the song on stage, and not Choose a file beside it', async () => {
    const { controller } = harness({
      onStage: true,
      run: async () => {
        throw new NightMusicActionError('No credits left.', {
          label: 'Get credits',
          run: () => undefined,
        })
      },
    })
    controller.open()
    expect(filled()).toEqual(['Choose a file'])
    fireEvent.click(screen.getByRole('button', { name: 'Load this score' }))
    await waitFor(() => expect(filled()).toEqual(['Get credits']))
    expect(screen.getByRole('button', { name: /Choose a file/ })).toBeEnabled()
  })
  it('neither cancels nor closes at the second of two quick presses', async () => {
    const pending = deferred()
    const { controller } = harness({ run: () => pending.promise })
    controller.receive([midi()])
    const press = (element: Element, clientX: number) => {
      document.elementFromPoint = () => element
      fireEvent.click(element, { detail: 1, clientX, clientY: 480 })
    }
    onTestFinished(() => {
      Reflect.deleteProperty(document, 'elementFromPoint')
    })
    press(screen.getByRole('button', { name: 'Load this score' }), 300)
    const cancel = screen.getByRole('button', { name: 'Cancel' })
    press(cancel, 310)
    press(screen.getByRole('dialog').parentElement!, 305)
    expect(controller.running()).toBe(true)
    expect(controller.isOpen()).toBe(true)
    press(cancel, 420)
    expect(controller.running()).toBe(false)
    expect(controller.isOpen()).toBe(true)
  })
  it('has a bar for a screen reader before there is a number to show', async () => {
    const pending = deferred()
    let report!: (message: string, value?: number) => void
    const { controller } = harness({
      run: (task) => {
        report = task.report
        return pending.promise
      },
    })
    controller.receive([midi()])
    fireEvent.click(screen.getByRole('button', { name: 'Load this score' }))
    const bar = () =>
      screen.getByRole('progressbar', { name: 'Music preparation' })
    expect(bar()).not.toHaveAttribute('value')
    await waitFor(() => expect(report).toBeDefined())
    report('Separating vocals…', 0.34)
    expect(bar()).toHaveValue(0.34)
    expect(screen.getByText('34%')).toBeInTheDocument()
  })
  it('has the whole name of a file that is cut short', () => {
    const { controller } = harness()
    controller.receive([midi()])
    expect(screen.getByText('melody.mid')).toHaveAttribute(
      'title',
      'melody.mid',
    )
  })
  it('says under a button what its press replaces, and not in its name', () => {
    const { controller } = harness()
    controller.receive([midi()])
    expect(
      screen.getByRole('button', { name: 'Load this score' }),
    ).toHaveAccessibleDescription('Replace the score, not its saved source.')
  })
  it('comes out of the button pressed for it, not one that merely has the focus', () => {
    const { controller } = harness()
    const add = screen.getByRole('button', { name: 'Add music' })
    fireEvent.click(add)
    expect(controller.openedBy()?.target).toBe(add)
    controller.close()
    controller.receive([midi()])
    expect(controller.openedBy()).toBeUndefined()
  })
  it('drops automatic intent when closed before lazy audio controls can claim it', () => {
    const { controller } = harness()
    controller.receive([audio()])
    controller.close()
    controller.open()
    expect(controller.claimAutoImport()).toBe(false)
    expect(controller.file()?.name).toBe('song.wav')
    controller.receive([audio()])
    expect(controller.claimAutoImport()).toBe(true)
    expect(controller.claimAutoImport()).toBe(false)
  })
  it('offers account recovery after a blocked action, closes its own modal and retains the file', async () => {
    const recover = vi.fn(() => {
      expect(screen.queryByRole('dialog')).toBeNull()
    })
    const run = vi.fn(async () => {
      throw new NightMusicActionError('Sign in to separate the band.', {
        label: 'Sign in',
        run: recover,
      })
    })
    const { controller } = harness({ run })
    controller.receive([audio()])
    fireEvent.click(screen.getByRole('button', { name: /Load this score/ }))
    fireEvent.click(await screen.findByRole('button', { name: 'Sign in' }))
    expect(recover).toHaveBeenCalledOnce()
    expect(controller.file()?.name).toBe('song.wav')
    controller.open()
    expect(run).toHaveBeenCalledOnce()
    expect(screen.queryByRole('alert')).toBeNull()
    expect(screen.queryByRole('button', { name: 'Sign in' })).toBeNull()
  })
  it('says that storage runs low while there is time to free some', async () => {
    const pending = deferred()
    const { controller } = harness({
      run: async (task) => {
        task.warn?.('Storage is running low.')
        task.report('Separating vocals…', 0.1)
        await pending.promise
      },
    })
    controller.receive([audio()])
    fireEvent.click(screen.getByRole('button', { name: /Load this score/ }))
    expect(await screen.findByText('Storage is running low.')).toHaveAttribute(
      'role',
      'status',
    )
    expect(controller.running()).toBe(true)
    expect(screen.getByText('Separating vocals…')).toBeInTheDocument()
  })
  it('retains storage warnings after success until the player returns', async () => {
    const { controller } = harness({
      run: async (task) => {
        task.warn?.(
          'Cloud backup is unavailable; this song is saved on this device.',
        )
        task.report('Ready', 1)
      },
    })
    controller.receive([audio()])
    fireEvent.click(screen.getByRole('button', { name: /Load this score/ }))
    await waitFor(() => expect(controller.running()).toBe(false))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByText(/Cloud backup is unavailable/)).toBeInTheDocument()
    expect(controller.file()).toBeNull()
    // The song is in: what is left to do is to read that and go.
    expect(screen.queryByRole('button', { name: /Choose a file/ })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Done' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    controller.open()
    expect(screen.queryByText(/Cloud backup is unavailable/)).toBeNull()
    expect(
      screen.getByRole('button', { name: /Choose a file/ }),
    ).toBeInTheDocument()
  })
  it('choosing a file opens options without running them; explicit action is required', async () => {
    const { controller, run } = harness()
    controller.receive([midi()])
    expect(screen.getByRole('dialog')).toHaveAccessibleName('Add music')
    expect(screen.getByText('The existing song')).toBeInTheDocument()
    expect(screen.getAllByText('melody.mid')).toHaveLength(1)
    expect(
      screen.queryByText(/Nothing starts playing automatically/),
    ).toBeNull()
    expect(screen.queryByText(/Saved music stays in your library/)).toBeNull()
    expect(run).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: /Load this score/ }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(run).toHaveBeenCalledOnce()
  })
  it('shows supported types for invalid drops and can choose the same file again', () => {
    const { controller } = harness({ room: 'piano' })
    controller.receive([gp()])
    expect(screen.getByRole('alert')).toHaveTextContent('MIDI')
    fireEvent.change(screen.getByTestId('night-music-file'), {
      target: { files: [midi()] },
    })
    expect(screen.queryByRole('alert')).toBeNull()
    expect(screen.getByTestId('night-music-file')).toHaveValue('')
  })
  it.each(['guitar', 'drums'] as const)(
    '%s lists every accepted score extension explicitly after an invalid drop',
    (room) => {
      const { controller, run } = harness({ room })
      controller.receive([new File(['unsupported'], 'score.gp8')])
      const message = screen.getByRole('alert').textContent ?? ''
      expect(message).toContain('MP3, WAV, FLAC')
      expect(message).toContain('MIDI (.mid, .midi)')
      expect(message).toContain('Guitar Pro (.gp3, .gp4, .gp5, .gpx, .gp)')
      expect(message.match(/\.[a-z0-9]+/g)?.sort()).toEqual(
        SONG_REFERENCE_FILE_ACCEPT.split(',').sort(),
      )
      expect(controller.file()).toBeNull()
      expect(run).not.toHaveBeenCalled()
    },
  )
  it('does not carry an unsupported-file warning into a fresh empty dialog', () => {
    const { controller } = harness({ room: 'piano' })
    controller.receive([gp()])
    expect(screen.getByRole('alert')).toHaveTextContent('MIDI')
    controller.close()
    controller.open()
    expect(controller.file()).toBeNull()
    expect(screen.queryByRole('alert')).toBeNull()
    controller.receive([audio()])
    controller.receive([midi()])
    expect(screen.queryByRole('alert')).toBeNull()
  })
  it('keeps a file pending while the player returns to finish a take', () => {
    const [blocked, setBlocked] = createSignal<string | null>(
      'Stop recording first.',
    )
    const { controller } = harness({ blocked })
    controller.receive([midi()])
    expect(
      screen.getByRole('button', { name: /Load this score/ }),
    ).toBeDisabled()
    controller.close()
    setBlocked(null)
    controller.open()
    expect(
      screen.getByRole('button', { name: /Load this score/ }),
    ).toBeEnabled()
    expect(controller.file()?.name).toBe('melody.mid')
  })
  it('cancels real work and rejects a late result without closing a newer dialog', async () => {
    const pending = deferred()
    const committed = vi.fn()
    let signal!: AbortSignal
    const { controller } = harness({
      run: async (task) => {
        signal = task.signal
        await pending.promise
        task.assertCurrent()
        committed()
      },
    })
    controller.receive([midi()])
    fireEvent.click(screen.getByRole('button', { name: /Load this score/ }))
    await waitFor(() => expect(signal).toBeDefined())
    controller.close()
    expect(signal.aborted).toBe(true)
    controller.receive([gp()])
    pending.resolve()
    await Promise.resolve()
    await Promise.resolve()
    expect(committed).not.toHaveBeenCalled()
    expect(controller.file()?.name).toBe('song.gp')
    expect(controller.isOpen()).toBe(true)
  })
  it('rejects a result when the source changed during preparation', async () => {
    const pending = deferred()
    let source = 'first'
    const committed = vi.fn()
    const { controller } = harness({
      key: () => source,
      run: async (task) => {
        await pending.promise
        task.assertCurrent()
        committed()
      },
    })
    controller.receive([midi()])
    fireEvent.click(screen.getByRole('button', { name: /Load this score/ }))
    source = 'second'
    pending.resolve()
    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent(
        'music on stage changed',
      ),
    )
    expect(committed).not.toHaveBeenCalled()
  })
  it('rejects a result if capture started while preparation was pending', async () => {
    const pending = deferred()
    let recording = false
    const committed = vi.fn()
    const { controller } = harness({
      blocked: () => (recording ? 'Stop your take first.' : null),
      run: async (task) => {
        await pending.promise
        task.assertCurrent()
        committed()
      },
    })
    controller.receive([midi()])
    fireEvent.click(screen.getByRole('button', { name: /Load this score/ }))
    recording = true
    pending.resolve()
    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Stop your take first.',
      ),
    )
    expect(committed).not.toHaveBeenCalled()
  })
  it('owns only external file drags, prevents browser navigation and clears nested hover', () => {
    const { controller } = harness()
    const internal = new Event('dragenter', { bubbles: true, cancelable: true })
    Object.defineProperty(internal, 'dataTransfer', {
      value: { types: ['text/plain'], files: [] },
    })
    window.dispatchEvent(internal)
    expect(internal.defaultPrevented).toBe(false)
    expect(controller.dragging()).toBe(false)
    const dataTransfer = { types: ['Files'], files: [midi()] }
    fireEvent.dragEnter(document.body, { dataTransfer })
    fireEvent.dragEnter(document.body, { dataTransfer })
    fireEvent.dragLeave(document.body, { dataTransfer })
    expect(controller.dragging()).toBe(true)
    fireEvent.drop(document.body, { dataTransfer })
    expect(controller.dragging()).toBe(false)
    expect(controller.isOpen()).toBe(true)
  })
  it('suppresses voice actions only while open, restores focus and disposes listeners', async () => {
    const release = registerVoiceCommands(() => [
      {
        id: 'test-play',
        label: 'Play',
        phrases: ['play'],
        run: () => undefined,
      },
    ])
    const { controller, unmount } = harness()
    const trigger = screen.getByRole('button', { name: 'Add music' })
    trigger.focus()
    fireEvent.click(trigger)
    await waitFor(() =>
      expect(screen.getByRole('dialog')).toContainElement(
        document.activeElement as HTMLElement,
      ),
    )
    expect(activeVoiceCommands()).toEqual([])
    fireEvent.keyDown(document.activeElement!, { key: 'Escape' })
    await waitFor(() => expect(trigger).toHaveFocus())
    expect(activeVoiceCommands()).toHaveLength(1)
    unmount()
    fireEvent.dragEnter(document.body, {
      dataTransfer: { types: ['Files'], files: [midi()] },
    })
    expect(controller.dragging()).toBe(false)
    release()
  })
})
