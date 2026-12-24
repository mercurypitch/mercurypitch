// ============================================================
// The phone Piano stage, and its doors to Piano Night
// ============================================================
//
// The stage offers Piano Night twice: a chip in the row, and a row in the
// options sheet. Piano Night is a page of its own, and a native build does
// not ship it, so there both doors left the app for a page that is not in
// it. A native build draws neither, and no empty section where the sheet's
// one was; the web keeps both, on the one address.
//
// The sheet also ends on two things made for a phone's browser. A MIDI
// keyboard switch, which connects nothing where the web view has no Web MIDI
// (the iPhone's): a native build draws it, and its Input section, only where
// `navigator.requestMIDIAccess` exists. And a hint that more is "on desktop",
// with a Copy link button that shares the page's own origin: inside the app
// that origin is the web view's, a link that opens nothing for anyone, and
// "on desktop" is not where the app is. A native build draws neither. The
// web keeps all of it as it was.

import { cleanup, fireEvent, render, screen, within, } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { PIANO_NIGHT_PATH } from '@/features/piano-night/route'
import type * as NativeBuild from '@/lib/native-build'
import type { PianoMobileStageProps } from './PianoMobileStage'
import { PianoMobileStage } from './PianoMobileStage'

/** The build: the web's, until a case makes it a native one. */
const build = vi.hoisted(() => ({ native: false }))

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<typeof NativeBuild>()),
  get IS_NATIVE_BUILD() {
    return build.native
  },
}))

/** Counts each time the sheet's switch asks for a MIDI keyboard. */
const midiConnect = vi.fn()

/** A controller at rest: one song loaded, nothing playing, no keyboard. */
const fallingNotes = {
  isMicActive: () => false,
  getInputLevel: () => 0,
  startMic: async () => Promise.resolve(true),
  stopMic: () => undefined,
  zoomPercent: () => 100,
  zoomIn: () => undefined,
  zoomOut: () => undefined,
  showNoteLabels: () => false,
  toggleNoteLabels: () => undefined,
  isCountingIn: () => false,
  countInBeat: () => 0,
  pianoPlayMode: () => 'once',
  setPianoPlayMode: () => undefined,
  pianoCurrentCycle: () => 1,
  setPianoCurrentCycle: () => undefined,
  pianoRepeatCycles: () => 2,
  setPianoRepeatCycles: () => undefined,
  midiConnected: () => false,
  midiConnect: async () => {
    midiConnect()
    return Promise.resolve()
  },
  midiDisconnect: () => undefined,
  midiDevices: () => [],
  selectedMidiInputId: () => null,
  selectMidiInput: () => undefined,
} as unknown as PianoMobileStageProps['fallingNotes']

const runtime = {
  transport: {
    phase: () => 'idle',
    play: async () => Promise.resolve(),
    pause: () => undefined,
    stop: () => undefined,
    speed: () => 1,
    setSpeed: () => undefined,
    setTempoBpm: () => undefined,
    seekToBeat: () => undefined,
    timeline: {
      tempoBpm: () => 96,
      playheadBeat: () => 0,
      totalBeats: () => 16,
    },
  },
} as unknown as PianoMobileStageProps['performance']

const picker = {
  isModalOpen: () => false,
  setIsModalOpen: () => undefined,
  trackModalSong: () => null,
} as unknown as PianoMobileStageProps['picker']

function stage(native: boolean): void {
  build.native = native
  render(() => (
    <PianoMobileStage
      fallingNotes={fallingNotes}
      performance={runtime}
      picker={picker}
      onSeek={() => undefined}
      volume={() => 80}
      onVolumeChange={() => undefined}
      renderCanvas={() => <canvas />}
      renderScoreCard={() => null}
    />
  ))
}

function openOptions(): HTMLElement {
  fireEvent.click(screen.getByRole('button', { name: 'Practice options' }))
  return screen.getByRole('dialog', { name: 'Practice options' })
}

/** The chip row: a plain div with no role, so it is asked for by its hook. */
function chipRow(): Element {
  const row = document.querySelector('[data-tour="piano-mobile-chips"]')
  if (row === null) throw new Error('the stage drew no chip row')
  return row
}

/** The headings of the sheet's sections, in the order they are drawn. */
const sections = (sheet: HTMLElement): string[] =>
  [...sheet.querySelectorAll('section > h3')].map(
    (heading) => heading.textContent ?? '',
  )

/** Every link on the page, sheet included, by where it goes. */
const links = (): string[] =>
  [...document.querySelectorAll('a[href]')].map(
    (link) => link.getAttribute('href') ?? '',
  )

/** A web view with Web MIDI, as Android's has and the iPhone's has not. */
function withWebMidi(): void {
  vi.stubGlobal(
    'navigator',
    Object.create(navigator, {
      requestMIDIAccess: { value: async () => Promise.reject(new Error()) },
    }),
  )
}

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  midiConnect.mockClear()
  build.native = false
})

describe('the phone Piano stage on the web', () => {
  it('sends the chip in the row to Piano Night', () => {
    stage(false)

    const door = screen.getByRole('link', {
      name: 'Open Piano Night performance room',
    })
    expect(chipRow().contains(door)).toBe(true)
    expect(door.textContent).toBe('Piano Room')
    expect(door.getAttribute('href')).toBe(PIANO_NIGHT_PATH)
  })

  it('keeps the same door in the options sheet, under its own heading', () => {
    stage(false)
    const sheet = openOptions()

    expect(sections(sheet)).toEqual([
      'Piano Night',
      'Playback',
      'Display',
      'Input',
    ])
    expect(links()).toEqual([PIANO_NIGHT_PATH, PIANO_NIGHT_PATH])
    expect(sheet.querySelector('a')?.textContent).toContain('Open room')
  })

  it('offers the MIDI keyboard switch in any browser, with or without Web MIDI', () => {
    stage(false)
    const sheet = openOptions()

    fireEvent.click(
      within(sheet).getByRole('switch', { name: 'MIDI keyboard' }),
    )

    expect(midiConnect).toHaveBeenCalledTimes(1)
  })

  it('ends the sheet on the desktop hint and its Copy link button', () => {
    stage(false)
    const sheet = openOptions()

    expect(sheet.textContent).toContain(
      'A-B loops, per-track mixing & more, on desktop.',
    )
    expect(
      within(sheet).getByRole('button', { name: 'Copy link' }),
    ).toBeVisible()
  })
})

describe('the phone Piano stage in a native build', () => {
  it('draws no door to Piano Night in the chip row', () => {
    stage(true)

    // The tempo and the song, and nothing where the door was.
    expect(chipRow().children).toHaveLength(2)
    expect(screen.getByRole('button', { name: 'Choose a song' })).toBeTruthy()
    expect(document.body.textContent).not.toMatch(/Piano (Room|Night)/u)
    expect(links()).toEqual([])
  })

  it('leaves no Piano Night section in the options sheet', () => {
    stage(true)
    const sheet = openOptions()

    // jsdom has no Web MIDI, like the iPhone's web view: no Input section.
    expect(sections(sheet)).toEqual(['Playback', 'Display'])
    expect(sheet.textContent).not.toMatch(/Piano Night|Performance room/u)
    expect(links()).toEqual([])
  })

  it('draws no MIDI keyboard switch where the web view has no Web MIDI', () => {
    stage(true)
    const sheet = openOptions()

    expect(
      within(sheet)
        .getAllByRole('switch')
        .map((control) => control.getAttribute('aria-label')),
    ).toEqual(['Note labels'])
    expect(sheet.textContent).not.toMatch(/MIDI|Input/u)
  })

  it('keeps the switch where the web view has Web MIDI, and it asks for a keyboard', () => {
    withWebMidi()
    stage(true)
    const sheet = openOptions()

    expect(sections(sheet)).toEqual(['Playback', 'Display', 'Input'])
    fireEvent.click(
      within(sheet).getByRole('switch', { name: 'MIDI keyboard' }),
    )

    expect(midiConnect).toHaveBeenCalledTimes(1)
  })

  it('says nothing of a desktop and offers no link to copy', () => {
    withWebMidi()
    stage(true)
    const sheet = openOptions()

    expect(sheet.textContent).not.toMatch(/desktop|computer|link/iu)
    // The sheet's only buttons are the zoom's: no Copy link after them.
    expect(
      within(sheet)
        .getAllByRole('button')
        .map((button) => button.getAttribute('aria-label')),
    ).toEqual(['Zoom out', 'Zoom in'])
  })
})
