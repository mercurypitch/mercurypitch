// ============================================================
// UVR Session Result Component Tests
// ============================================================

import { cleanup, fireEvent, render, screen, waitFor, } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { exampleSessionFrom } from '@/features/karaoke-night/examples-library'
import { saveAllUvrSessions } from '@/stores/app-store'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import type { UvrSession } from '@/types/uvr'
import { UvrSessionResult } from '../UvrSessionResult'

/** The build: the web's, until a case makes it a native one without Cloud. */
const build = vi.hoisted(() => ({ native: false, cloud: false }))

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  get IS_NATIVE_BUILD() {
    return build.native
  },
  get KARAOKE_IMPORT() {
    return build.cloud
  },
}))

/** Whether the device still holds the original of the song on the card. */
const original = vi.hoisted(() => ({ kept: false }))

vi.mock('@/db/services/uvr-service', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  getOriginalFileBlob: () =>
    Promise.resolve(
      original.kept ? new Blob(['audio'], { type: 'audio/mpeg' }) : null,
    ),
}))

// Mock icons
vi.mock('../icons', () => ({
  Music: () => <span data-testid="music-icon">Music</span>,
  CheckCircle: () => <span data-testid="check-icon">CheckCircle</span>,
  XCircle: () => <span data-testid="x-icon">XCircle</span>,
  Loader2: () => <span data-testid="loader-icon">Loader2</span>,
  Calendar: () => <span data-testid="calendar-icon">Calendar</span>,
  Box: () => <span data-testid="box-icon">Box</span>,
  Download: () => <span data-testid="download-icon">Download</span>,
  FileText: () => <span data-testid="filetext-icon">FileText</span>,
  Play: () => <span data-testid="play-icon">Play</span>,
  Trash2: () => <span data-testid="trash-icon">Trash2</span>,
  Voice: () => <span data-testid="voice-icon">Voice</span>,
  Headphones: () => <span data-testid="headphones-icon">Headphones</span>,
  Midi: () => <span data-testid="midi-icon">Midi</span>,
  SlidersHorizontal: () => (
    <span data-testid="sliders-icon">SlidersHorizontal</span>
  ),
  Share: () => <span data-testid="share-icon">Share</span>,
  RotateCcw: () => <span data-testid="rotate-icon">RotateCcw</span>,
  Cpu: () => <span data-testid="cpu-icon">Cpu</span>,
  Server: () => <span data-testid="server-icon">Server</span>,
  Zap: () => <span data-testid="zap-icon">Zap</span>,
  X: () => <span data-testid="x-icon">X</span>,
  ChevronDown: () => <span data-testid="chevron-icon">ChevronDown</span>,
  Plus: () => <span data-testid="plus-icon">Plus</span>,
  Repeat: () => <span data-testid="repeat-icon">Repeat</span>,
}))

// Helper to seed a session into the store so getUvrSession can find it
function seedSession(session: Record<string, unknown>) {
  saveAllUvrSessions([session as unknown as UvrSession])
}

/** Every secondary action lives behind one "..." now. */
function openCardMenu(): void {
  fireEvent.click(
    screen.getByRole('button', { name: 'More actions for this song' }),
  )
}

describe('UvrSessionResult Component', () => {
  const defaultProps = {
    sessionId: 'session-123',
    onView: vi.fn(),
    onExport: vi.fn(),
    onRetry: vi.fn(),
    onClose: vi.fn(),
  }

  beforeEach(() => {
    vi.clearAllMocks()
    saveAllUvrSessions([])
  })

  describe('Rendering', () => {
    it('renders session header with the song title', () => {
      seedSession({
        sessionId: 'session-123',
        status: 'completed',
        progress: 100,
        originalFile: {
          name: 'my-song.mp3',
          size: 1024 * 50000,
          mimeType: 'audio/mpeg',
        },
        createdAt: Date.now() - 3600000,
      })

      render(() => <UvrSessionResult {...defaultProps} />)

      expect(screen.getByText('my-song.mp3')).toBeInTheDocument()
    })

    it('renders session filename', () => {
      seedSession({
        sessionId: 'session-123',
        status: 'completed',
        progress: 100,
        originalFile: {
          name: 'song.mp3',
          size: 1024 * 50000,
          mimeType: 'audio/mpeg',
        },
        createdAt: Date.now() - 3600000,
      })

      render(() => <UvrSessionResult {...defaultProps} />)

      expect(screen.getByText('song.mp3')).toBeInTheDocument()
    })

    it('renders unknown filename when no original file', () => {
      seedSession({
        sessionId: 'session-123',
        status: 'completed',
        progress: 100,
        createdAt: Date.now() - 3600000,
      })

      render(() => <UvrSessionResult {...defaultProps} />)

      expect(screen.getByText('Unknown')).toBeInTheDocument()
    })
  })

  describe('Status Display', () => {
    it('renders completed status with check icon', () => {
      seedSession({
        sessionId: 'session-123',
        status: 'completed',
        progress: 100,
        createdAt: Date.now() - 3600000,
      })

      render(() => <UvrSessionResult {...defaultProps} />)

      expect(screen.getByText('Completed')).toBeInTheDocument()
    })

    it('renders processing status with loader', () => {
      seedSession({
        sessionId: 'session-123',
        status: 'processing',
        progress: 45,
        createdAt: Date.now() - 3600000,
      })

      render(() => <UvrSessionResult {...defaultProps} />)

      expect(screen.getByText(/Processing…/)).toBeInTheDocument()
    })

    it('says it is still working once the last stretch has no finer progress', () => {
      seedSession({
        sessionId: 'session-123',
        status: 'processing',
        progress: 93,
        createdAt: Date.now() - 3600000,
      })

      render(() => <UvrSessionResult {...defaultProps} />)

      expect(document.querySelector('.status-text')?.textContent).toBe(
        'Finishing up… 93%, still working',
      )
    })

    it('renders error status with X icon', () => {
      seedSession({
        sessionId: 'session-123',
        status: 'error',
        progress: 0,
        error: 'Processing failed',
        createdAt: Date.now() - 3600000,
      })

      render(() => <UvrSessionResult {...defaultProps} />)

      expect(screen.getByText('Processing failed')).toBeInTheDocument()
    })

    it('fetches a paid song on the web, and names the price of a new one', () => {
      const failed = {
        sessionId: 'session-123',
        status: 'error',
        progress: 0,
        processingMode: 'server',
        error: 'Storage is full. Free up space and try again.',
        originalFile: { name: 'song.mp3', size: 5, mimeType: 'audio/mpeg' },
        createdAt: Date.now() - 3600000,
      }
      seedSession({ ...failed, apiSessionId: 'rp_gpu_paid' })
      const paid = render(() => (
        <UvrSessionResult {...defaultProps} retryCost={2} />
      ))
      expect(screen.getByText(failed.error)).toBeInTheDocument()
      fireEvent.click(
        screen.getByRole('button', { name: /Fetch my stems \(free\)/ }),
      )
      expect(defaultProps.onRetry).toHaveBeenCalledWith('session-123')
      paid.unmount()

      seedSession(failed)
      render(() => <UvrSessionResult {...defaultProps} retryCost={2} />)
      expect(
        screen.getByRole('button', {
          name: /Separate again \(from 2 credits\)/,
        }),
      ).toBeInTheDocument()
    })

    it('says on the web what was saved with a song that stopped short', () => {
      for (const status of ['error', 'interrupted'] as const) {
        seedSession({
          sessionId: 'session-123',
          status,
          progress: 0,
          error: `Saved with the ${status}.`,
          createdAt: Date.now() - 3600000,
        })

        render(() => <UvrSessionResult {...defaultProps} />)

        expect(document.querySelector('.status-text')?.textContent).toBe(
          `Saved with the ${status}.`,
        )
        cleanup()
      }
    })

    it('does not promise recovery while checking local storage', () => {
      seedSession({
        sessionId: 'session-123',
        status: 'cancelled',
        progress: 0,
        originalFile: {
          name: 'missing-song.mp3',
          size: 1024 * 50000,
          mimeType: 'audio/mpeg',
        },
        createdAt: Date.now() - 3600000,
      })

      render(() => <UvrSessionResult {...defaultProps} />)

      expect(screen.getByText('Checking original upload')).toBeInTheDocument()
      expect(
        screen.queryByRole('button', { name: /Process again/ }),
      ).not.toBeInTheDocument()
      openCardMenu()
      expect(screen.getByTestId('overflow-delete')).toBeEnabled()
    })

    it('shows processing time in status bar', () => {
      seedSession({
        sessionId: 'session-123',
        status: 'completed',
        progress: 100,
        processingTime: 45000,
        createdAt: Date.now() - 3600000,
      })

      render(() => <UvrSessionResult {...defaultProps} />)

      expect(screen.getByText('45s')).toBeInTheDocument()
    })

    it('shows idle status when session is null', () => {
      render(() => <UvrSessionResult {...defaultProps} />)

      expect(screen.getAllByText('Idle').length).toBeGreaterThan(0)
    })

    // A song is 'idle' from the moment it is added until its run starts. The
    // card printed the state's own name, "idle". The web says what the
    // processing page says for it (UvrProcessControl.tsx).
    it('says a song that has not started is waiting to start', () => {
      seedSession({
        sessionId: 'session-123',
        status: 'idle',
        progress: 0,
        createdAt: Date.now() - 3600000,
      })

      render(() => <UvrSessionResult {...defaultProps} />)

      expect(document.querySelector('.status-text')?.textContent).toBe(
        'Waiting to start',
      )
    })

    // In the app a song waits in the Karaoke room's import list until it is
    // sent, and the room's row says so (karaoke-import-queue.ts,
    // importRowLine). The studio's card says it in the same words.
    describe('in a native build', () => {
      beforeEach(() => {
        build.native = true
      })
      afterEach(() => {
        build.native = false
      })

      it('says a song waiting in the import list is waiting to be sent', () => {
        seedSession({
          sessionId: 'session-123',
          status: 'idle',
          progress: 0,
          createdAt: Date.now() - 3600000,
        })

        render(() => <UvrSessionResult {...defaultProps} />)

        expect(document.querySelector('.status-text')?.textContent).toBe(
          'Waiting to be sent',
        )
      })

      for (const [device, noun] of [
        ['a phone', 'phone'],
        ['an iPad', 'iPad'],
      ] as const) {
        it(`asks about the song, not a session, before it is deleted on ${device}`, () => {
          const restore = noun === 'iPad' ? actAsIpad() : () => undefined
          try {
            seedSession({
              sessionId: 'session-123',
              status: 'completed',
              progress: 100,
              createdAt: Date.now() - 3600000,
            })
            render(() => <UvrSessionResult {...defaultProps} />)

            // The app's card has the one action left, so no menu holds it.
            fireEvent.click(
              screen.getByRole('button', { name: 'Delete this song' }),
            )

            const dialog = document.querySelector('.delete-confirm-dialog')
            expect(dialog?.querySelector('h4')?.textContent).toBe(
              'Delete this song?',
            )
            expect(dialog?.querySelector('p')?.textContent).toBe(
              `It leaves this ${noun}, with everything made from it. This cannot be undone.`,
            )
          } finally {
            restore()
          }
        })
      }
    })
  })

  describe('A song left unfinished', () => {
    const seedUnfinished = (status: 'interrupted' | 'error') =>
      seedSession({
        sessionId: 'session-123',
        status,
        progress: 40,
        processingMode: 'server',
        originalFile: {
          name: 'half-done.mp3',
          size: 1024 * 50000,
          mimeType: 'audio/mpeg',
        },
        createdAt: Date.now() - 3600000,
      })
    const retryButton = () =>
      screen.queryByRole('button', {
        name: /Process again|Separate again|Retry/,
      })

    afterEach(() => {
      build.native = false
      build.cloud = false
      original.kept = false
    })

    for (const [where, native, again] of [
      ['on the web', false, /Separate again/],
      ['in a native build with Cloud', true, /Process again/],
    ] as const) {
      it(`offers to process a kept original again ${where}`, async () => {
        build.native = native
        build.cloud = native
        original.kept = true
        seedUnfinished('interrupted')

        render(() => <UvrSessionResult {...defaultProps} />)

        expect(
          await screen.findByText('Original song kept'),
        ).toBeInTheDocument()
        expect(
          screen.getByText(
            'Process it again to finish creating karaoke stems.',
          ),
        ).toBeInTheDocument()
        expect(document.querySelector('.session-recovery')).not.toHaveClass(
          'session-recovery--unavailable',
        )
        fireEvent.click(screen.getByRole('button', { name: again }))
        expect(defaultProps.onRetry).toHaveBeenCalledWith('session-123')
      })
    }

    it('offers only the delete in a native build without Cloud, though the original is kept', async () => {
      // A retry is the server's separation, which is Cloud's, and a phone
      // separates nothing: the card promises no second run.
      build.native = true
      original.kept = true
      seedUnfinished('interrupted')

      render(() => <UvrSessionResult {...defaultProps} />)

      expect(await screen.findByText('Not finished')).toBeInTheDocument()
      expect(screen.getByText('Delete this card.')).toBeInTheDocument()
      const recovery = document.querySelector('.session-recovery')
      expect(recovery).toHaveClass('session-recovery--unavailable')
      expect(recovery?.querySelector('[data-testid="x-icon"]')).not.toBeNull()
      expect(recovery?.querySelector('[data-testid="rotate-icon"]')).toBeNull()
      expect(retryButton()).toBeNull()
      expect(recovery?.textContent).not.toMatch(/kept|again|upload/iu)
      // Its status line asks for no retry either.
      expect(
        screen.getByText('Interrupted before completion'),
      ).toBeInTheDocument()
      expect(screen.queryByText(/retry/iu)).toBeNull()
      // A native card's one action is its delete, a button of its own.
      expect(
        screen.getByRole('button', { name: 'Delete this song' }),
      ).toBeEnabled()
    })

    it('offers Retry on a failed song with its original on the web, and none in a native build without Cloud', () => {
      seedUnfinished('error')
      const web = render(() => <UvrSessionResult {...defaultProps} />)
      fireEvent.click(screen.getByRole('button', { name: /Separate again/ }))
      expect(defaultProps.onRetry).toHaveBeenCalledWith('session-123')
      web.unmount()

      build.native = true
      render(() => <UvrSessionResult {...defaultProps} />)
      expect(retryButton()).toBeNull()
    })
  })

  describe('Info Grid', () => {
    it('renders created date', () => {
      const knownTimestamp = new Date('2026-05-03T12:00:00').getTime()
      seedSession({
        sessionId: 'session-123',
        status: 'completed',
        progress: 100,
        createdAt: knownTimestamp,
      })

      render(() => <UvrSessionResult {...defaultProps} />)

      expect(screen.getByText('Created')).toBeInTheDocument()
      const dateText = screen.getByText(/Created/).nextElementSibling
      expect(dateText).toBeTruthy()
      expect(dateText?.textContent?.length).toBeGreaterThan(0)
    })

    it('says a song the server separated came from the Cloud Server', () => {
      seedSession({
        sessionId: 'session-123',
        status: 'completed',
        progress: 100,
        processingMode: 'server',
        createdAt: Date.now() - 3600000,
      })

      render(() => <UvrSessionResult {...defaultProps} />)

      expect(document.querySelector('.status-provider')?.textContent).toBe(
        'ServerCloud Server',
      )
    })

    // A native build separates nothing on the device and names no server:
    // its card says where the song is from, in the words the match card and
    // the fingerprint inspector use (Example, Your song). The examples are
    // seeded as server-made (examples-library.ts), which on the phone read
    // "Cloud Server" with Cloud, a server no example ever went to.
    for (const [where, cloud] of [
      ['with Cloud', true],
      ['without Cloud', false],
    ] as const) {
      it(`names an example song Example in a native build ${where}, and no server`, () => {
        build.native = true
        build.cloud = cloud
        try {
          const example = exampleSessionFrom(
            {
              slug: 'josephine',
              title: 'Josephine',
              artist: 'Josh Woodward',
              attribution: { text: '', url: '', license: '', licenseUrl: '' },
              stems: {
                vocal: 'https://r2.example/demo/josephine/vocal.m4a',
                instrumental:
                  'https://r2.example/demo/josephine/instrumental.m4a',
              },
            },
            0,
          )
          expect(example.processingMode).toBe('server')
          seedSession({ ...example })

          render(() => (
            <UvrSessionResult {...defaultProps} sessionId={example.sessionId} />
          ))

          expect(document.querySelector('.status-provider')?.textContent).toBe(
            'MusicExample',
          )
          expect(document.body.textContent).not.toMatch(/Cloud|Server/u)
        } finally {
          build.native = false
          build.cloud = false
        }
      })
    }

    it('names a song the singer imported Your song in a native build, whichever machine separated it', () => {
      build.native = true
      build.cloud = true
      try {
        for (const made of [
          { processingMode: 'server' },
          { processingMode: 'local', provider: 'webgpu' },
        ]) {
          seedSession({
            sessionId: 'session-123',
            status: 'completed',
            progress: 100,
            createdAt: Date.now() - 3600000,
            ...made,
          })

          const { unmount } = render(() => (
            <UvrSessionResult {...defaultProps} />
          ))

          expect(document.querySelector('.status-provider')?.textContent).toBe(
            'MusicYour song',
          )
          expect(document.body.textContent).not.toMatch(/Cloud|Server|GPU/u)
          unmount()
        }
      } finally {
        build.native = false
        build.cloud = false
      }
    })

    it('shows no creation date on a shipped example', () => {
      // The seeder files every example on 1 Jan 2020 so it sorts below the
      // visitor's own songs. That is a sort key, not a date to show.
      const example = exampleSessionFrom(
        {
          slug: 'josephine',
          title: 'Josephine',
          artist: 'Josh Woodward',
          attribution: { text: '', url: '', license: '', licenseUrl: '' },
          stems: {
            vocal: 'https://r2.example/demo/josephine/vocal.m4a',
            instrumental: 'https://r2.example/demo/josephine/instrumental.m4a',
          },
        },
        0,
      )
      seedSession({ ...example })

      render(() => (
        <UvrSessionResult {...defaultProps} sessionId={example.sessionId} />
      ))

      expect(screen.getByText('Josh Woodward · Josephine')).toBeInTheDocument()
      expect(screen.queryByText('Created')).toBeNull()
      // Nor the sort key itself, in any date format.
      expect(document.body.textContent).not.toMatch(/2020/)
    })

    it('renders file size when original file exists', () => {
      seedSession({
        sessionId: 'session-123',
        status: 'completed',
        progress: 100,
        originalFile: {
          name: 'song.mp3',
          size: 1024 * 50000,
          mimeType: 'audio/mpeg',
        },
        createdAt: Date.now() - 3600000,
      })

      render(() => <UvrSessionResult {...defaultProps} />)

      expect(screen.getByText(/48.83 MB/)).toBeInTheDocument()
    })

    it('does not show size when no original file', () => {
      seedSession({
        sessionId: 'session-123',
        status: 'completed',
        progress: 100,
        createdAt: Date.now() - 3600000,
      })

      render(() => <UvrSessionResult {...defaultProps} />)

      expect(screen.queryByText(/Size/i)).not.toBeInTheDocument()
    })

    it('formats large files correctly', () => {
      seedSession({
        sessionId: 'session-123',
        status: 'completed',
        progress: 100,
        originalFile: {
          name: 'song.mp3',
          size: 1024 * 1024 * 250,
          mimeType: 'audio/mpeg',
        },
        createdAt: Date.now() - 3600000,
      })

      render(() => <UvrSessionResult {...defaultProps} />)

      expect(screen.getByText(/250 MB/)).toBeInTheDocument()
    })
  })

  describe('Outputs Section', () => {
    it('renders outputs section header', () => {
      seedSession({
        sessionId: 'session-123',
        status: 'completed',
        progress: 100,
        outputs: {
          vocal: '/stems/vocal.wav',
          instrumental: '/stems/instrumental.wav',
          vocalMidi: '/midi/vocal.mid',
        },
        createdAt: Date.now() - 3600000,
      })

      render(() => <UvrSessionResult {...defaultProps} />)

      expect(screen.getByText('Available stems')).toBeInTheDocument()
    })

    it('renders vocal stem pill', () => {
      seedSession({
        sessionId: 'session-123',
        status: 'completed',
        progress: 100,
        outputs: {
          vocal: '/stems/vocal.wav',
          instrumental: '/stems/instrumental.wav',
          vocalMidi: '/midi/vocal.mid',
        },
        createdAt: Date.now() - 3600000,
      })

      render(() => <UvrSessionResult {...defaultProps} />)

      expect(screen.getByText('Vocal')).toBeInTheDocument()
    })

    it('renders instrumental stem pill when available', () => {
      seedSession({
        sessionId: 'session-123',
        status: 'completed',
        progress: 100,
        outputs: {
          vocal: '/stems/vocal.wav',
          instrumental: '/stems/instrumental.wav',
          vocalMidi: '/midi/vocal.mid',
        },
        createdAt: Date.now() - 3600000,
      })

      render(() => <UvrSessionResult {...defaultProps} />)

      expect(screen.getByText('Inst')).toBeInTheDocument()
    })

    it('renders vocal MIDI pill when available', () => {
      seedSession({
        sessionId: 'session-123',
        status: 'completed',
        progress: 100,
        outputs: {
          vocal: '/stems/vocal.wav',
          instrumental: '/stems/instrumental.wav',
          vocalMidi: '/midi/vocal.mid',
        },
        createdAt: Date.now() - 3600000,
      })

      render(() => <UvrSessionResult {...defaultProps} />)

      expect(screen.getByText('MIDI')).toBeInTheDocument()
    })

    it('toggles stem selection on click', () => {
      seedSession({
        sessionId: 'session-123',
        status: 'completed',
        progress: 100,
        outputs: {
          vocal: '/stems/vocal.wav',
          instrumental: '/stems/instrumental.wav',
          vocalMidi: '/midi/vocal.mid',
        },
        createdAt: Date.now() - 3600000,
      })

      render(() => <UvrSessionResult {...defaultProps} />)

      const vocalPill = screen.getByText('Vocal')
      fireEvent.click(vocalPill)
      // Vocal pill should now have the selected class
      const button = vocalPill.closest('button')
      expect(button?.classList.contains('stem-pill-selected')).toBe(true)
    })

    it('renders view results button for completed sessions', () => {
      seedSession({
        sessionId: 'session-123',
        status: 'completed',
        progress: 100,
        outputs: {
          vocal: '/stems/vocal.wav',
        },
        createdAt: Date.now() - 3600000,
      })

      render(() => <UvrSessionResult {...defaultProps} />)

      expect(screen.getByText('View Results')).toBeInTheDocument()
    })

    it('calls onView when view results button clicked', () => {
      seedSession({
        sessionId: 'session-123',
        status: 'completed',
        progress: 100,
        outputs: {
          vocal: '/stems/vocal.wav',
        },
        createdAt: Date.now() - 3600000,
      })

      render(() => <UvrSessionResult {...defaultProps} />)

      const viewButton = screen.getByText('View Results')
      fireEvent.click(viewButton)

      expect(defaultProps.onView).toHaveBeenCalledWith('session-123')
    })

    it('keeps View Progress on the web while a song is separating, and it opens the song', () => {
      seedSession({
        sessionId: 'session-123',
        status: 'processing',
        progress: 45,
        createdAt: Date.now() - 3600000,
      })

      render(() => <UvrSessionResult {...defaultProps} />)
      const view = screen.getByRole('button', { name: /View Progress/u })
      fireEvent.click(view)

      expect(view.textContent).toBe('Loader2 View Progress')
      expect(defaultProps.onView).toHaveBeenCalledWith('session-123')
    })

    // A native build has no song pages. The processing page and the results
    // page (UvrProcessControl.tsx, UvrResultViewer.tsx) show the server's
    // GPU, signing in, a share link and downloads, none of them true on a
    // phone, so its card draws no button to them (UvrPanel.tsx,
    // setCurrentView). The card's own line says how far a song is, and the
    // room plays it.
    describe('in a native build', () => {
      beforeEach(() => {
        build.native = true
      })
      afterEach(() => {
        build.native = false
      })

      it('draws no View results on a finished song: its one action is Sing', () => {
        seedSession({
          sessionId: 'session-123',
          status: 'completed',
          progress: 100,
          outputs: {
            vocal: '/stems/vocal.wav',
            instrumental: '/stems/instrumental.wav',
          },
          createdAt: Date.now() - 3600000,
        })

        render(() => (
          <UvrSessionResult {...defaultProps} onPlayAlong={vi.fn()} />
        ))

        const actions = document.querySelector('.session-result-actions')
        expect(
          [...(actions?.querySelectorAll('button') ?? [])].map(
            (button) => button.textContent,
          ),
        ).toEqual(['Voice Sing in the Karaoke room'])
        expect(
          screen.queryByRole('button', { name: /view results/iu }),
        ).toBeNull()
      })

      it('draws no View progress while a song is separating: the card says how far it is', () => {
        seedSession({
          sessionId: 'session-123',
          status: 'processing',
          progress: 45,
          createdAt: Date.now() - 3600000,
        })

        render(() => <UvrSessionResult {...defaultProps} />)

        expect(document.querySelector('.status-text')?.textContent).toBe(
          'Processing… 45%',
        )
        expect(
          screen.queryByRole('button', { name: /view progress/iu }),
        ).toBeNull()
        // Nor an empty row where the button was.
        expect(document.querySelector('.session-result-actions')).toBeNull()
      })

      it('says the last stretch and the saving on the card too', () => {
        seedSession({
          sessionId: 'session-123',
          status: 'processing',
          progress: 93,
          createdAt: Date.now() - 3600000,
        })
        const { unmount } = render(() => <UvrSessionResult {...defaultProps} />)
        expect(document.querySelector('.status-text')?.textContent).toBe(
          'Finishing up… 93%, still working',
        )
        expect(screen.queryAllByRole('button', { name: /view/iu })).toEqual([])
        unmount()

        seedSession({
          sessionId: 'session-123',
          status: 'finalizing',
          progress: 100,
          createdAt: Date.now() - 3600000,
        })
        render(() => <UvrSessionResult {...defaultProps} />)

        expect(document.querySelector('.status-text')?.textContent).toBe(
          'Saving stems…',
        )
        expect(screen.queryAllByRole('button', { name: /view/iu })).toEqual([])
      })
    })

    it('does not show view results button for non-completed sessions', () => {
      seedSession({
        sessionId: 'session-123',
        status: 'processing',
        progress: 45,
        createdAt: Date.now() - 3600000,
      })

      render(() => <UvrSessionResult {...defaultProps} />)

      expect(screen.queryByText('View Results')).not.toBeInTheDocument()
    })
  })

  describe('Date Formatting', () => {
    it('formats date with time', () => {
      seedSession({
        sessionId: 'session-123',
        status: 'completed',
        progress: 100,
        createdAt: Date.now() - 3600000,
      })

      render(() => <UvrSessionResult {...defaultProps} />)

      expect(screen.getByText(/Created/i)).toBeInTheDocument()
    })

    it('handles older dates', () => {
      seedSession({
        sessionId: 'session-123',
        status: 'completed',
        progress: 100,
        createdAt: Date.now() - 86400000,
      })

      render(() => <UvrSessionResult {...defaultProps} />)

      expect(screen.getByText(/Created/i)).toBeInTheDocument()
    })

    it('handles recent dates', () => {
      seedSession({
        sessionId: 'session-123',
        status: 'completed',
        progress: 100,
        createdAt: Date.now() - 60000,
      })

      render(() => <UvrSessionResult {...defaultProps} />)

      expect(screen.getByText(/Created/i)).toBeInTheDocument()
    })
  })

  describe('Empty State Handling', () => {
    it('handles null session gracefully', () => {
      render(() => <UvrSessionResult {...defaultProps} />)

      expect(screen.getAllByText('Idle').length).toBeGreaterThan(0)
      expect(screen.queryByText('song.mp3')).not.toBeInTheDocument()
    })
  })

  describe('Delete Buttons', () => {
    it('offers Delete from the card menu, at the bottom', () => {
      seedSession({
        sessionId: 'session-123',
        status: 'completed',
        progress: 100,
        createdAt: Date.now() - 3600000,
      })

      render(() => <UvrSessionResult {...defaultProps} />)

      openCardMenu()
      const rows = screen.getAllByRole('menuitem')
      expect(screen.getByTestId('overflow-delete')).toBeInTheDocument()
      // Last, under a divider, away from everything reversible.
      expect(rows[rows.length - 1]).toHaveAttribute(
        'data-testid',
        'overflow-delete',
      )
    })
  })

  describe('Share link', () => {
    it('is offered on the web, beside the export', () => {
      seedSession({
        sessionId: 'session-123',
        status: 'completed',
        progress: 100,
        createdAt: Date.now() - 3600000,
      })

      render(() => <UvrSessionResult {...defaultProps} />)

      openCardMenu()
      expect(
        screen
          .getAllByRole('menuitem')
          .map((row) => row.getAttribute('data-testid')),
      ).toEqual(['overflow-export-zip', 'overflow-share', 'overflow-delete'])
    })
  })

  describe('Status Colors', () => {
    it('uses success color for completed status', () => {
      seedSession({
        sessionId: 'session-123',
        status: 'completed',
        progress: 100,
        createdAt: Date.now() - 3600000,
      })

      render(() => <UvrSessionResult {...defaultProps} />)

      const statusBar = document.querySelector('.status-bar') as HTMLElement
      expect(statusBar).toBeTruthy()
      expect(statusBar.style.getPropertyValue('--status-color')).toBe(
        'var(--success)',
      )
    })

    it('uses accent color for processing status', () => {
      seedSession({
        sessionId: 'session-123',
        status: 'processing',
        progress: 45,
        createdAt: Date.now() - 3600000,
      })

      render(() => <UvrSessionResult {...defaultProps} />)

      const statusBar = document.querySelector('.status-bar') as HTMLElement
      expect(statusBar).toBeTruthy()
      expect(statusBar.style.getPropertyValue('--status-color')).toBe(
        'var(--accent)',
      )
    })

    it('uses error color for error status', () => {
      seedSession({
        sessionId: 'session-123',
        status: 'error',
        progress: 0,
        error: 'Processing failed',
        createdAt: Date.now() - 3600000,
      })

      render(() => <UvrSessionResult {...defaultProps} />)

      const statusBar = document.querySelector('.status-bar') as HTMLElement
      expect(statusBar).toBeTruthy()
      expect(statusBar.style.getPropertyValue('--status-color')).toBe(
        'var(--error)',
      )
    })
  })

  describe('HQ re-run', () => {
    const localCompleted = {
      sessionId: 'session-123',
      status: 'completed',
      progress: 100,
      processingMode: 'local',
      originalFile: {
        name: 'song.mp3',
        size: 1024 * 1000,
        mimeType: 'audio/mpeg',
      },
      createdAt: Date.now() - 3600000,
    }

    it('offers HQ for a completed browser session', () => {
      seedSession(localCompleted)
      render(() => <UvrSessionResult {...defaultProps} onRerunHq={vi.fn()} />)
      openCardMenu()
      expect(screen.getByTestId('overflow-hq-same')).toBeInTheDocument()
    })

    it('hides HQ for server-processed sessions', () => {
      seedSession({ ...localCompleted, processingMode: 'server' })
      render(() => <UvrSessionResult {...defaultProps} onRerunHq={vi.fn()} />)
      openCardMenu()
      expect(screen.queryByTestId('overflow-hq-same')).not.toBeInTheDocument()
    })

    it('hides HQ for manual-stem sessions', () => {
      seedSession({ ...localCompleted, provider: 'manual' })
      render(() => <UvrSessionResult {...defaultProps} onRerunHq={vi.fn()} />)
      openCardMenu()
      expect(screen.queryByTestId('overflow-hq-same')).not.toBeInTheDocument()
    })

    it('hides HQ when no handler is wired', () => {
      seedSession(localCompleted)
      render(() => <UvrSessionResult {...defaultProps} />)
      openCardMenu()
      expect(screen.queryByTestId('overflow-hq-same')).not.toBeInTheDocument()
    })

    it('fires onRerunHq with same/new from the menu options', () => {
      const onRerunHq = vi.fn()
      seedSession(localCompleted)
      render(() => <UvrSessionResult {...defaultProps} onRerunHq={onRerunHq} />)

      openCardMenu()
      fireEvent.click(screen.getByTestId('overflow-hq-same'))
      expect(onRerunHq).toHaveBeenLastCalledWith('session-123', 'same')

      openCardMenu()
      fireEvent.click(screen.getByTestId('overflow-hq-new'))
      expect(onRerunHq).toHaveBeenLastCalledWith('session-123', 'new')
      expect(onRerunHq).toHaveBeenCalledTimes(2)
    })
  })

  describe('Play along', () => {
    it('opens the selected role directly in the mixer', async () => {
      const onPlayAlong = vi.fn()
      seedSession({
        sessionId: 'session-123',
        status: 'completed',
        progress: 100,
        outputs: {
          vocal: '/stems/vocal.wav',
          instrumental: '/stems/instrumental.wav',
        },
        originalFile: {
          name: 'song.mp3',
          size: 1024,
          mimeType: 'audio/mpeg',
        },
        createdAt: Date.now(),
      })
      render(() => (
        <UvrSessionResult {...defaultProps} onPlayAlong={onPlayAlong} />
      ))

      const picker = screen.getByRole('combobox', {
        name: 'Choose what you perform in song.mp3',
      })
      await waitFor(() => expect(picker).toBeEnabled())
      fireEvent.change(picker, { target: { value: 'play' } })

      expect(onPlayAlong).toHaveBeenCalledWith(
        'session-123',
        expect.objectContaining({
          id: 'play',
          mutedStemKeys: ['instrumental'],
        }),
      )
    })

    // In a native build a song chosen here is handed to the Karaoke room,
    // whichever role was picked (UvrPanel.tsx, handToRoom): the room mutes
    // no backing track, so "I play" did not do what it said, and the picker
    // came up showing "I sing", which a tap could then not choose. The card
    // offers the one thing that happens, as a button, in the words the
    // match card uses for it (ShazamResults.tsx).
    describe('in a native build', () => {
      const song = {
        sessionId: 'session-123',
        status: 'completed',
        progress: 100,
        outputs: {
          vocal: '/stems/vocal.wav',
          instrumental: '/stems/instrumental.wav',
        },
        originalFile: { name: 'song.mp3', size: 1024, mimeType: 'audio/mpeg' },
        createdAt: Date.now(),
      }

      beforeEach(() => {
        build.native = true
      })
      afterEach(() => {
        build.native = false
      })

      it('offers Sing in the Karaoke room as a button, which sends the song there to sing', () => {
        const onPlayAlong = vi.fn()
        seedSession(song)
        render(() => (
          <UvrSessionResult {...defaultProps} onPlayAlong={onPlayAlong} />
        ))

        // The icons are stand-ins here that spell their names out.
        const sing = screen.getByRole('button', {
          name: /Sing in the Karaoke room$/u,
        })
        fireEvent.click(sing)

        expect(sing.textContent).toBe('Voice Sing in the Karaoke room')
        // The class the stylesheet fits to a phone's row
        // (styles/uvr.native-card-actions.test.ts).
        expect([...sing.classList]).toEqual([
          'session-result-btn',
          'session-result-btn-mixer',
          'session-result-btn-room',
        ])
        expect(onPlayAlong.mock.calls).toEqual([
          ['session-123', expect.objectContaining({ id: 'sing' })],
        ])
      })

      it('draws no picker, and offers no role the room does not play', () => {
        seedSession(song)
        render(() => (
          <UvrSessionResult {...defaultProps} onPlayAlong={vi.fn()} />
        ))

        expect(screen.queryByRole('combobox')).toBeNull()
        expect(document.body.textContent).not.toMatch(/I play|Play along/u)
      })

      it('offers no way to sing a song that is missing its music, which the room cannot play', () => {
        seedSession({ ...song, outputs: { vocal: '/stems/vocal.wav' } })
        render(() => (
          <UvrSessionResult {...defaultProps} onPlayAlong={vi.fn()} />
        ))

        expect(
          screen.queryByRole('button', { name: /Sing in the Karaoke room$/u }),
        ).toBeNull()
        // Nor a way to the web's results page in its place.
        expect(
          screen.queryByRole('button', { name: /view results/iu }),
        ).toBeNull()
        expect(document.querySelector('.status-text')?.textContent).toBe(
          'Completed',
        )
      })
    })
  })
})
