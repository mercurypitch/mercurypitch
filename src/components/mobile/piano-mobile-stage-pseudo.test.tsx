// ============================================================
// The phone's Piano room in the pseudo-language
// ============================================================
//
// Every word the upright phone's Piano stage writes comes through the
// language layer (piano-room.messages.ts, with instrument-bar.messages.ts
// for the controls the wide screen's bar shares and scrubber.messages.ts for
// the seek bar), so a stage, an options sheet or a track picker that stands
// open while the language changes shows none of it in plain English. What it
// still shows is named: the player's song and tracks, and the names MIDI
// keyboards give themselves. Its notice is written once, as it is sent, and
// in the language of that moment.
//
// The build is a native one: the web's doors to Piano Night, its desktop
// hint and their words stay in English until the web is translated.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MIDI_KEYBOARDS } from '@/components/shared/control-bar/instrument-bar.fixture'
import { setAppLocale } from '@/lib/i18n/locale'
import type * as NativeBuild from '@/lib/native-build'
import { pitched, songOf } from '@/lib/use-midi-song-picker.fixture'
import { setSelectedSongName } from '@/stores/falling-notes-store'
import { notifications, setNotifications } from '@/stores/notifications-store'
import { holdsPlain, plainIn } from '@/tests/helpers/plain-letters'
import { saidIn } from '@/tests/helpers/said-in'
import { fallingNotesAt, performanceIn, pickerAt, } from './piano-mobile-stage.fixture'
import type { PianoMobileStageProps } from './PianoMobileStage'
import { PianoMobileStage } from './PianoMobileStage'

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<typeof NativeBuild>()),
  IS_NATIVE_BUILD: true,
}))

/** The stage in English, at rest and with `over` in place. */
const stage = (over: Partial<PianoMobileStageProps> = {}): Element =>
  render(() => (
    <PianoMobileStage
      fallingNotes={fallingNotesAt()}
      performance={performanceIn()}
      picker={pickerAt()}
      onSeek={() => undefined}
      volume={() => 80}
      onVolumeChange={() => undefined}
      renderCanvas={() => null}
      renderScoreCard={() => null}
      {...over}
    />
  )).container

/** How much a part of the page says, and what of it in plain English. */
const swept = (root: Element, names: readonly string[] = []) => [
  saidIn(root).length,
  plainIn(root, names),
]

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  setSelectedSongName('')
  setNotifications([])
})

describe('the phone Piano stage in the pseudo-language', () => {
  it.each<[string, Partial<PianoMobileStageProps>, number]>([
    ['at rest', {}, 14],
    ['playing', { performance: performanceIn('playing') }, 16],
    ['paused', { performance: performanceIn('paused') }, 16],
    [
      'with the microphone open',
      { fallingNotes: fallingNotesAt({ isMicActive: () => true }) },
      14,
    ],
  ])('says nothing in plain English %s', (_, over, lines) => {
    const root = stage(over)
    setAppLocale('en-XA')

    expect(swept(root)).toEqual([lines, []])
  })

  it("leaves the player's song as it is named", () => {
    setSelectedSongName('Canon in D')
    const root = stage()
    setAppLocale('en-XA')

    expect([plainIn(root), plainIn(root, ['Canon in D'])]).toEqual([
      ['♪ Canon in D'],
      [],
    ])
  })

  it('names a scale the library starts with in the language shown', () => {
    setSelectedSongName('C Major Scale (C4)')
    const root = stage()
    setAppLocale('en-XA')

    expect(swept(root)).toEqual([14, []])
  })

  it('says in the language then shown that the microphone did not open', async () => {
    stage({
      fallingNotes: fallingNotesAt({
        startMic: async () => Promise.resolve(false),
      }),
    })
    const button = screen.getByRole('button', { name: 'Start the mic' })
    setAppLocale('en-XA')

    fireEvent.click(button)

    await vi.waitFor(() => {
      expect(
        notifications().map((notice) => holdsPlain(notice.message)),
      ).toEqual([false])
    })
  })
})

describe("the phone Piano stage's sheets in the pseudo-language", () => {
  /** The options sheet, opened in English before the language changed. */
  const options = (over: Partial<PianoMobileStageProps> = {}): Element => {
    stage(over)
    fireEvent.click(screen.getByRole('button', { name: 'Practice options' }))
    const sheet = screen.getByRole('dialog')
    setAppLocale('en-XA')
    return sheet
  }

  it('says nothing in plain English in its options, playing once', () => {
    expect(swept(options())).toEqual([23, []])
  })

  it('says nothing in plain English on repeat, with two keyboards to choose from', () => {
    vi.stubGlobal(
      'navigator',
      Object.create(navigator, { requestMIDIAccess: { value: () => null } }),
    )
    const sheet = options({
      fallingNotes: fallingNotesAt({
        pianoPlayMode: () => 'repeat',
        midiDevices: () => MIDI_KEYBOARDS,
      }),
    })

    expect(
      swept(
        sheet,
        MIDI_KEYBOARDS.map((keyboard) => keyboard.name),
      ),
    ).toEqual([37, []])
  })

  it('says what the track to score is for in the language shown', () => {
    const song = songOf('Canon in D', [pitched('melody', 'Melody', 240)])
    const root = stage({ picker: pickerAt({ trackModalSong: () => song }) })
    setAppLocale('en-XA')

    expect(swept(root, ['Canon in D', 'Melody', 'Flute'])).toEqual([22, []])
  })
})
