// ============================================================
// Mercury Sing's panel, with no song to listen for
// ============================================================
//
// The voice opens it in every build ("what song is this"). Where songs can
// be separated, it says how one comes to be listened for. A native build
// without Cloud has no way to one, so it says the Karaoke room's own line
// for an empty library (karaoke-room-find.ts), and nothing of separating.
import { cleanup, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { MercurySingPanelProps } from './MercurySingPanel'
import { MercurySingPanel } from './MercurySingPanel'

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

const empty = (): MercurySingPanelProps => ({
  status: 'no-library',
  candidates: [],
  leaderId: null,
  armedFraction: 0,
  elapsedSec: 0,
  trail: [],
  library: [],
  libraryCount: 0,
  fingerprinting: { done: 0, total: 0 },
  frozen: false,
  heard: '',
  onPick: () => undefined,
  onOpenLibrary: () => undefined,
  onClose: () => undefined,
})

afterEach(() => {
  cleanup()
  build.native = false
  build.cloud = false
})

describe('Mercury Sing with no song to listen for', () => {
  it('says how a song comes to be listened for where songs can be separated', () => {
    render(() => <MercurySingPanel {...empty()} />)

    expect(screen.getByTestId('mercury-sing-stage').textContent).toContain(
      'Nothing to match against yet. Separate a song in the Karaoke tab first, then Mercury Sing can find it from your singing.',
    )
  })

  it('says there are none yet, and nothing of separating one, in a native build without Cloud', () => {
    build.native = true
    render(() => <MercurySingPanel {...empty()} />)

    const stage = screen.getByTestId('mercury-sing-stage')
    expect(stage.textContent).toContain('There are no songs to listen for yet.')
    expect(stage.textContent).not.toMatch(/separate/iu)
  })
})

/** Two matches in the wheel, the first of them arming. */
const matched = (): MercurySingPanelProps => ({
  ...empty(),
  status: 'listening',
  libraryCount: 2,
  leaderId: 'a',
  candidates: [
    {
      sessionId: 'a',
      name: 'Josephine',
      confidence: 92,
      matchOffsetSec: 12,
      breakdown: { pitch: 90, interval: 88, chroma: 70, rhythm: 60 },
    },
    {
      sessionId: 'b',
      name: 'Goodbye to Spring',
      confidence: 41,
      matchOffsetSec: null,
      breakdown: { pitch: 40, interval: 44, chroma: 30, rhythm: 20 },
    },
  ],
})

// The copy rules allow no em dash. Each line that had one says the same
// without it: the empty library's, the listening header's, the wait's, a
// song still being read, what was heard, the held ranking, the hint and a
// wedge's name for a screen reader.
describe("Mercury Sing's lines", () => {
  /**
   * Every word a singer can read or hear read: the text, the titles and the
   * names a screen reader says.
   */
  const words = (): string => {
    const stage = screen.getByTestId('mercury-sing-stage')
    const said = [...stage.querySelectorAll('[title], [aria-label]')].flatMap(
      (el) => [
        el.getAttribute('title') ?? '',
        el.getAttribute('aria-label') ?? '',
      ],
    )
    return [stage.textContent ?? '', ...said].join('\n')
  }

  it('waits for a match in plain sentences', () => {
    render(() => (
      <MercurySingPanel
        {...empty()}
        status="listening"
        elapsedSec={65}
        libraryCount={2}
        library={[
          { sessionId: 'a', name: 'Josephine', ready: true },
          { sessionId: 'b', name: 'Goodbye to Spring', ready: false },
        ]}
      />
    ))

    const said = words()
    expect(said).toContain('Listening: 1:05 · 2 songs in the running')
    expect(said).toContain(
      'Keep singing. A verse is usually enough. The closest matches land in the wheel.',
    )
    expect(said).toContain(
      '"Goodbye to Spring" is still being fingerprinted; opens from the top',
    )
    expect(said).toContain(
      'Say "sing number one", or tap a wedge. "cancel" stops; Escape and a click outside work too.',
    )
    expect(said).not.toContain('\u2014')
  })

  it('says what it heard and why the ranking holds in plain sentences', () => {
    render(() => (
      <MercurySingPanel
        {...empty()}
        status="listening"
        libraryCount={1}
        heard="sing number one"
        frozen
      />
    ))

    const said = words()
    expect(said).toContain('commands only: lyrics do not affect the match yet')
    expect(said).toContain(
      'Ranking held while you speak, so the numbers stay put',
    )
    expect(said).not.toContain('\u2014')
  })

  it('names each wedge and how to pick it by voice in plain sentences, in either build', () => {
    for (const native of [false, true]) {
      build.native = native
      render(() => <MercurySingPanel {...matched()} />)

      const said = words()
      // The spoken command's own words: "sing number <n>"
      // (mercury-sing-commands.ts).
      expect(said).toContain('Josephine, 92 percent. Say sing number 1')
      expect(said).toContain('Goodbye to Spring, 41 percent. Say sing number 2')
      expect(said).not.toContain('\u2014')
      cleanup()
    }
  })

  it('says nothing with an em dash with no song to listen for, in either build', () => {
    render(() => <MercurySingPanel {...empty()} />)
    expect(words()).not.toContain('\u2014')
    cleanup()

    // A native build without Cloud says its own line, read here too.
    build.native = true
    render(() => <MercurySingPanel {...empty()} />)
    expect(words()).toContain('There are no songs to listen for yet.')
    expect(words()).not.toContain('\u2014')
  })
})
