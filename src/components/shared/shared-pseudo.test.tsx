// ============================================================
// The shared control bar, rails and song pickers in the pseudo-language
// ============================================================
//
// The control bar's buttons, the seek and loop rails, the MIDI song list,
// its track picker and the song bar's track dock, the library's empty line
// and the security check's notes say their words through the language
// layer (control-bar.messages.ts, loop-rail.messages.ts,
// midi-picker.messages.ts, melody-library.messages.ts,
// turnstile.messages.ts), so a page in the pseudo-language shows none of
// them in plain English. What it still shows, each named where it is
// asserted: the names of the songs, melodies and tracks the singer
// imported, which are theirs, and the words a room hands the track picker
// for its Score line, which are that room's. A count with its tempo is a
// message holding messages, so the sweep is the one that reads a message
// within a message (src/tests/helpers/pseudo-sweep.ts).

import { render, waitFor } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setAppLocale } from '@/lib/i18n/locale'
import type { MidiSongTrack } from '@/lib/midi-song'
import type { MidiSongPicker } from '@/lib/use-midi-song-picker'
import type { SavedMidiSong } from '@/stores/saved-midi-songs-store'
import { plainIn } from '@/tests/helpers/plain-letters'
import { plainEnglish } from '@/tests/helpers/pseudo-sweep'
import type { MelodyData } from '@/types'
import { ControlOverlay } from './control-bar/ControlOverlay'
import { LoopControls } from './control-bar/LoopControls'
import { NumberStepper } from './control-bar/NumberStepper'
import { LoopRangeRail } from './LoopRangeRail'
import { LoopSeekRail } from './LoopSeekRail'
import { MelodyLibraryList } from './MelodyLibraryList'
import { MidiSongSelectModal } from './MidiSongSelectModal'
import { MidiTrackPickerModal } from './MidiTrackPickerModal'
import { MidiSongStatusBar } from './status-bar/MidiSongStatusBar'

/** A message as the pseudo-language serves it: bracketed whole. */
const PSEUDO = /^⟦.*⟧$/su

const track = (
  id: string,
  name: string,
  noteCount: number,
  kind: 'pitched' | 'percussion' = 'pitched',
): MidiSongTrack =>
  ({
    id,
    name,
    kind,
    instrumentName: kind === 'percussion' ? 'Standard Kit' : 'Flute',
    noteCount,
  }) as unknown as MidiSongTrack

const song = (
  id: string,
  name: string,
  bpm: number,
  tracks: MidiSongTrack[],
): SavedMidiSong => ({
  id,
  name,
  bpm,
  tracks,
  scoreTrackId: tracks[0]?.id ?? null,
  backingTrackIds: [],
  importedAt: 0,
})

const melody = (id: string, name: string, notes: number, key: string) =>
  ({
    id,
    name,
    bpm: 100,
    key,
    scaleType: 'major',
    items: Array.from({ length: notes }, () => ({})),
  }) as unknown as MelodyData

/** The singer's own songs, melodies and tracks: names, kept as written. */
const NAMES = [
  'Canon in D',
  'Canon',
  'Solo',
  'Morning Scale',
  'Lullaby',
  'Melody',
  'Strings',
  'Kit',
  'Lead',
]

let cleanup: (() => void) | null = null

beforeEach(() => {
  setAppLocale('en-XA')
})

afterEach(() => {
  cleanup?.()
  cleanup = null
})

describe('the control bar in the pseudo-language', () => {
  it.each([true, false])(
    "names the loop buttons in the layer's words, with the loop on: %s",
    (loopOn) => {
      const view = render(() => (
        <LoopControls
          loopEnabled={() => loopOn}
          loopA={() => 2}
          loopB={() => 6}
          onSetLoopA={() => {}}
          onSetLoopB={() => {}}
          onToggleLoop={() => {}}
          onClearLoop={() => {}}
        />
      ))
      cleanup = view.unmount

      const names = [...view.container.querySelectorAll('button')].map(
        (button) => button.getAttribute('aria-label') ?? '',
      )
      expect(names).toHaveLength(4)
      for (const name of names) expect(name).toMatch(PSEUDO)
      // The markers' letters, A and B, read as note names do.
      expect(plainEnglish(view.container)).toEqual([])
    },
  )

  it("names the bar's grip, its hide button and a stepper's arrows in the layer's words", () => {
    const [value, setValue] = createSignal(4)
    const view = render(() => (
      <ControlOverlay idPrefix="pseudo">
        <NumberStepper value={value} min={1} max={9} onChange={setValue} />
      </ControlOverlay>
    ))
    cleanup = view.unmount

    const buttons = [...view.container.querySelectorAll('button')]
    expect(buttons.length).toBeGreaterThanOrEqual(3)
    for (const button of buttons) {
      expect(button.getAttribute('aria-label') ?? '').toMatch(PSEUDO)
    }
    expect(plainEnglish(view.container)).toEqual([])
  })
})

describe('the rails in the pseudo-language', () => {
  it("names the seek rail and its loop markers in the layer's words", () => {
    const view = render(() => (
      <LoopSeekRail
        playheadBeat={() => 0}
        totalBeats={() => 16}
        onSeek={() => undefined}
        loopA={() => 1}
        loopB={() => 6.5}
        onMoveLoopA={() => undefined}
        onMoveLoopB={() => undefined}
        testIdPrefix="pseudo"
      />
    ))
    cleanup = view.unmount

    expect(
      view.container
        .querySelector('[data-testid="loop-marker-a"]')
        ?.getAttribute('aria-valuetext'),
    ).toMatch(PSEUDO)
    expect(plainEnglish(view.container)).toEqual([])
    // Where each marker sits is said as the slider's value.
    expect(plainIn(view.container)).toEqual([])
  })

  it("names the loop rail, its markers, its focus button and its lens in the layer's words", () => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
      () =>
        ({
          x: 100,
          y: 0,
          top: 0,
          right: 500,
          bottom: 44,
          left: 100,
          width: 400,
          height: 44,
          toJSON: () => ({}),
        }) as DOMRect,
    )
    try {
      const view = render(() => (
        <LoopRangeRail
          axisDomain={() => ({ start: 0, end: 120 })}
          axisValue={() => 90}
          markDomain={() => ({ start: 0, end: 16 })}
          markA={() => 0}
          markB={() => 4}
          toAxis={(beat) => beat * 3}
          fromAxis={(seconds) => seconds / 3}
          formatAxisValue={String}
          formatMarkValue={String}
          onSeek={vi.fn()}
          onMoveMarkA={vi.fn()}
          onMoveMarkB={vi.fn()}
          testIdPrefix="pseudo"
        />
      ))
      cleanup = view.unmount
      const focus = view.container.querySelector<HTMLButtonElement>(
        'button[aria-pressed]',
      )
      expect(focus?.getAttribute('aria-label')).toMatch(PSEUDO)
      expect(plainEnglish(view.container)).toEqual([])

      focus?.click()

      expect(
        view.container.querySelector(
          '[data-testid="pseudo-loop-precision-lens"]',
        ),
      ).not.toBeNull()
      expect(plainEnglish(view.container)).toEqual([])
    } finally {
      vi.restoreAllMocks()
    }
  })
})

describe('the song pickers in the pseudo-language', () => {
  it("says the song list's heading and each song's facts in the layer's words", () => {
    const view = render(() => (
      <MidiSongSelectModal
        prefix="fn"
        melodies={() => [
          melody('m1', 'Morning Scale', 12, 'C'),
          melody('m2', 'Lullaby', 1, 'F#'),
        ]}
        savedSongs={() => [
          song('a', 'Canon', 96, [
            track('a1', 'Melody', 100),
            track('a2', 'Strings', 12_400),
          ]),
          song('b', 'Solo', 120, [track('b1', 'Lead', 1)]),
        ]}
        selectedId={() => null}
        onClose={() => {}}
        onPickMelody={() => {}}
        onPickSaved={() => {}}
        onOpenTracks={() => {}}
        onDeleteSaved={() => {}}
      />
    ))
    cleanup = view.unmount

    const facts = [...view.container.querySelectorAll('.fn-item-meta')]
    expect(facts).toHaveLength(4)
    for (const line of facts) expect(line.textContent).toMatch(PSEUDO)
    // The songs' and melodies' names are the singer's.
    expect(plainEnglish(view.container)).toEqual([
      'Canon',
      'Solo',
      'Morning Scale',
      'Lullaby',
    ])
    expect(plainEnglish(view.container, { names: NAMES })).toEqual([])
  })

  const picker = (scoreHint?: string) =>
    render(() => (
      <MidiTrackPickerModal
        song={() =>
          song('a', 'Canon in D', 96, [
            track('a1', 'Melody', 1),
            track('a2', 'Strings', 12_400),
            track('a3', 'Kit', 10_064, 'percussion'),
          ])
        }
        prefix="gp"
        radioName="score-track"
        pendingScoreId={() => 'a1'}
        setPendingScoreId={() => undefined}
        pendingBackingIds={() => new Set<string>()}
        setPendingBackingIds={() => undefined}
        onApply={() => undefined}
        onClose={() => undefined}
        scoreHint={scoreHint}
      />
    ))

  it("says the track picker's heading, legend, choices and counts in the layer's words", () => {
    const view = picker()
    cleanup = view.unmount

    expect(view.container.querySelector('h3')?.textContent).toMatch(PSEUDO)
    // The tracks' names are the song's own, as its file named them.
    expect(plainEnglish(view.container, { names: NAMES })).toEqual([])
  })

  it("leaves the Score line a room hands it in that room's words", () => {
    const view = picker('the line the Piano lights up')
    cleanup = view.unmount

    expect(plainEnglish(view.container, { names: NAMES })).toEqual([
      'the line the Piano lights up',
    ])
  })

  /** The bar of a song with three tracks, that says it is called `name`. */
  const songBar = (name: string) => {
    const [modalOpen, setModalOpen] = createSignal(false)
    const [trackSong, setTrackSong] = createSignal<SavedMidiSong | null>(null)
    const fake = {
      selectedId: () => null,
      setSelectedId: vi.fn(),
      importStatus: () => '',
      isModalOpen: modalOpen,
      setIsModalOpen: setModalOpen,
      trackModalSong: trackSong,
      setTrackModalSong: setTrackSong,
      currentMelodyName: () => 'Canon',
      importMidi: vi.fn(),
      selectScoreTrack: vi.fn(),
      melodies: () => [],
      loadMelody: vi.fn(),
      loadSavedSong: vi.fn(),
      openTrackModal: vi.fn(),
      deleteSong: vi.fn(),
      pendingScoreId: () => '',
      setPendingScoreId: vi.fn(),
      pendingBackingIds: () => new Set<string>(),
      setPendingBackingIds: vi.fn(),
      applyTrackSelection: vi.fn(),
    } as unknown as MidiSongPicker
    const current = song('a', 'Canon', 96, [
      track('a1', 'Melody', 100),
      track('a2', 'Strings', 200),
      track('a3', 'Kit', 64, 'percussion'),
    ])
    return render(() => (
      <MidiSongStatusBar
        picker={fake}
        prefix="fn"
        currentSong={() => current}
        mutedTrackIds={() => new Set(['a2'])}
        onToggleMute={() => {}}
        visibleTrackIds={() => new Set(['a1'])}
        onToggleVisibility={() => {}}
        playheadBeat={() => 0}
        totalBeats={() => 16}
        songBpm={() => 96}
        onSeek={() => {}}
        songName={() => name}
        isPlaying={() => false}
      />
    ))
  }

  it("names a scale the library starts with in the layer's words, in the list and in the bar", () => {
    const scale = 'A Minor Scale'
    const list = render(() => (
      <MidiSongSelectModal
        prefix="fn"
        melodies={() => [melody('scale', scale, 8, 'A')]}
        savedSongs={() => []}
        selectedId={() => null}
        onClose={() => {}}
        onPickMelody={() => {}}
        onPickSaved={() => {}}
        onOpenTracks={() => {}}
        onDeleteSaved={() => {}}
      />
    ))
    expect(plainEnglish(list.container)).toEqual([])
    list.unmount()

    const bar = songBar(scale)
    cleanup = bar.unmount
    expect(plainEnglish(bar.container)).toEqual([])
  })

  it("names the song bar's buttons and the track dock's tips in the layer's words", () => {
    const view = songBar('Canon')
    cleanup = view.unmount
    view.container
      .querySelector<HTMLButtonElement>('[data-testid="fn-tracks-toggle"]')
      ?.click()

    const tips = [
      ...view.container.querySelectorAll(
        '[data-testid="fn-track-dock"] button[title]',
      ),
    ]
    expect(tips).toHaveLength(9)
    for (const tip of tips) expect(tip.getAttribute('title')).toMatch(PSEUDO)
    expect(plainEnglish(view.container, { names: NAMES })).toEqual([])
  })
})

describe("the library's empty line in the pseudo-language", () => {
  it("says there is nothing in the layer's words", () => {
    const view = render(() => <MelodyLibraryList entries={[]} />)
    cleanup = view.unmount

    expect(view.container.textContent).toMatch(PSEUDO)
    expect(plainEnglish(view.container)).toEqual([])
  })
})

describe("the security check's notes in the pseudo-language", () => {
  // The site key is read at module load, as Turnstile.test.tsx says: each
  // case imports a fresh copy of the check, and of the language layer with
  // it, so the language is set on the copy the check reads.
  let appended: HTMLScriptElement[] = []

  beforeEach(() => {
    vi.resetModules()
    appended = []
    vi.spyOn(document.head, 'appendChild').mockImplementation((node) => {
      appended.push(node as HTMLScriptElement)
      return node
    })
  })

  afterEach(() => {
    vi.doUnmock('@/lib/defaults')
    vi.restoreAllMocks()
    delete window.turnstile
  })

  /** The check with a site key, fresh, in the pseudo-language. */
  async function securityCheck() {
    vi.doMock('@/lib/defaults', async (importOriginal) => ({
      ...(await importOriginal<Record<string, unknown>>()),
      TURNSTILE_SITE_KEY: '0xTESTSITEKEY',
    }))
    const locale = await import('@/lib/i18n/locale')
    locale.setAppLocale('en-XA')
    return (await import('./Turnstile')).default
  }

  it("says the check could not load in the layer's words", async () => {
    const Turnstile = await securityCheck()
    const view = render(() => <Turnstile onToken={vi.fn()} />)
    cleanup = view.unmount

    appended[0]?.onerror?.(new Event('error'))

    const note = await view.findByRole('status')
    expect(note.textContent).toMatch(PSEUDO)
    expect(plainEnglish(view.container)).toEqual([])
  })

  it.each(['error-callback', 'unsupported-callback'])(
    "says why a hidden check stopped in the layer's words: %s",
    async (callback) => {
      const api = {
        render: vi.fn(
          (_el: HTMLElement, _opts: Record<string, unknown>) => 'widget-1',
        ),
        remove: vi.fn((_id: string) => undefined),
        reset: vi.fn((_id?: string) => undefined),
      }
      window.turnstile = api
      const Turnstile = await securityCheck()
      const view = render(() => (
        <Turnstile onToken={vi.fn()} appearance="interaction-only" />
      ))
      cleanup = view.unmount
      appended[0]?.onload?.(new Event('load'))
      await waitFor(() => expect(api.render).toHaveBeenCalledTimes(1))
      const opts = api.render.mock.calls[0][1] as unknown as Record<
        string,
        (arg?: string) => void
      >

      opts[callback]('600010')

      const note = await view.findByRole('status')
      expect(note.textContent).toMatch(PSEUDO)
      expect(plainEnglish(view.container)).toEqual([])
    },
  )
})
