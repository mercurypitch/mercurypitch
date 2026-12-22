// ============================================================
// The Piano and Guitar control bars in the pseudo-language
// ============================================================
//
// Every name and tip of both bars comes through the language layer
// (instrument-bar.messages.ts, and control-bar.messages.ts for the loop
// buttons and the steppers), so a bar that stands open while the language
// changes says none of them in plain English, in any state that changes one.
// What it still shows is named: the names MIDI keyboards give themselves,
// and the speeds, whose "x" the code writes beside the number. The two bars
// come to every message of the module but one, the notice a room sends.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'

// The bars' first button is the app's microphone button, whose words are
// its own.
vi.mock('@/components', () => ({ MicButton: () => null }))
vi.mock('./instrument-bar.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const { INSTRUMENT_BAR } = await importOriginal<{ INSTRUMENT_BAR: object }>()
  return { INSTRUMENT_BAR: noteAsked('i18n:instrument-bar', INSTRUMENT_BAR) }
})

import { GuitarControlBar } from '@/components/guitar/GuitarControlBar'
import { PianoControlBar } from '@/components/piano/PianoControlBar'
import { setAppLocale } from '@/lib/i18n/locale'
import { neverAsked } from '@/tests/helpers/messages-asked'
import { plainIn } from '@/tests/helpers/plain-letters'
import { saidIn } from '@/tests/helpers/said-in'
import type { GuitarBarProps, PianoBarProps } from './instrument-bar.fixture'
import { guitarBar, MIDI_KEYBOARDS, pianoBar } from './instrument-bar.fixture'

const SPEEDS = ['0.25x', '0.5x', '0.75x', '1.25x', '1.5x', '1x', '2x']
const NAMES = [...SPEEDS, ...MIDI_KEYBOARDS.map((keyboard) => keyboard.name)]

/** The Piano bar in each state that changes a word, and its lines then. */
const PIANO: Record<string, [Partial<PianoBarProps>, number]> = {
  'at rest': [{}, 39],
  playing: [{ isPlaying: () => true }, 39],
  paused: [{ isPaused: () => true }, 39],
  'on repeat, with a keyboard connected and two to choose from': [
    {
      playMode: () => 'repeat',
      midiConnected: () => true,
      midiDevices: () => MIDI_KEYBOARDS,
    },
    47,
  ],
}

/** The Guitar bar's. */
const GUITAR: Record<string, Partial<GuitarBarProps>> = {
  'at rest': {},
  playing: { isPlaying: () => true },
  'paused, with a keyboard connected': {
    isPaused: () => true,
    midiConnected: () => true,
  },
}

/** A bar drawn in English, with its extra controls open or not, as the
 *  language changed under it. */
const piano = (over: Partial<PianoBarProps>, more = false): Element => {
  setAppLocale('en')
  const { container } = render(() => <PianoControlBar {...pianoBar(over)} />)
  if (more) fireEvent.click(screen.getByTestId('piano-more-toggle'))
  setAppLocale('en-XA')
  return container
}
const guitar = (over: Partial<GuitarBarProps>, more = false): Element => {
  setAppLocale('en')
  const { container } = render(() => <GuitarControlBar {...guitarBar(over)} />)
  if (more) fireEvent.click(screen.getByTestId('guitar-more-toggle'))
  setAppLocale('en-XA')
  return container
}

afterEach(cleanup)

describe('the instrument bars in the pseudo-language', () => {
  it.each(Object.entries(PIANO))(
    'the Piano bar says nothing in plain English %s',
    (_, [over, lines]) => {
      const bar = piano(over)

      expect([saidIn(bar).length, plainIn(bar, NAMES)]).toEqual([lines, []])
    },
  )

  it.each(Object.entries(GUITAR))(
    'the Guitar bar says nothing in plain English %s',
    (_, over) => {
      const bar = guitar(over)

      expect([saidIn(bar).length, plainIn(bar)]).toEqual([17, []])
    },
  )

  it('neither does with its extra controls open', () => {
    expect([
      plainIn(piano({}, true), NAMES),
      plainIn(guitar({}, true)),
    ]).toEqual([[], []])
  })

  it('come to every message but the notice', () => {
    for (const [over] of Object.values(PIANO)) piano(over)
    for (const over of Object.values(GUITAR)) guitar(over)
    cleanup()
    piano({}, true)

    expect(neverAsked('i18n:instrument-bar')).toEqual(['micUnavailable'])
  })
})
