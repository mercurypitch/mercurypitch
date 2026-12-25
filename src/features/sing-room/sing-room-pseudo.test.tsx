// ============================================================
// The Sing room in the pseudo-language: what is left in English
// ============================================================
//
// Every word the Sing room writes itself comes through the language layer
// (sing-room.messages.ts, sing-options.messages.ts), so a room in the
// pseudo-language shows none of it in plain English: the room at rest, the
// screen before the microphone is asked for, the refused microphone with
// its demo line, a run with its coach mark, the chips and their names, the
// melody's sheet, the room's sheet with its photographs and the options
// sheet. What it still shows is named where it is asserted: a melody's title
// and the photographs' names. The key chip names every scale the app ships
// through one select, so a scale added there without its case here is caught
// below.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi, } from 'vitest'
import type { BackgroundSurfaceController, RuntimeBackgroundOption, } from '@/lib/backgrounds/background-surface'
import { definedCopies } from '@/lib/i18n/copy'
import { setAppLocale } from '@/lib/i18n/locale'
import { SCALE_DEFINITIONS } from '@/lib/scale-data'
import type { MidiSongPicker } from '@/lib/use-midi-song-picker'
import { setCurrentMelody } from '@/stores/melody-store'
import { resetRoomArrivalHolds } from '@/stores/native-shell-store'
import { setSessionActive } from '@/stores/practice-session-store'
import { resetRoomWordsHolds } from '@/stores/room-words-store'
import { plainEnglish } from '@/tests/helpers/pseudo-sweep'
import type { MelodyItem, NoteName, PitchResult } from '@/types'
import type { MicChipState } from './hud-signals'
import { keyChipLabel, noteChipSignal } from './hud-signals'
import type { MicChipAction } from './room-machine'
import { SING_GLASS } from './sing-glass'
import type { SingRoomMessages } from './sing-room.messages'
import { setSingCoachMarkSeen } from './sing-room-settings'
import { dispatchSingRoom } from './sing-room-store'
import { SingRoomHud } from './SingRoomHud'
import { SingRoomOptions } from './SingRoomOptions'
import { SingRoomPicker } from './SingRoomPicker'
import { SingRoomStage } from './SingRoomStage'
import { SingSongSheet } from './SingSongSheet'

vi.mock('@/lib/haptics', () => ({
  haptics: { tapLight: vi.fn(), tapMedium: vi.fn(), success: vi.fn() },
}))

/** A message as the pseudo-language serves it: bracketed whole. */
const PSEUDO = /^⟦.*⟧$/su

/** A melody's title, which is the singer's and stays as it is. */
const SONG = 'Test Scale'

const note = (name: NoteName, midi: number, freq: number) => ({
  midi,
  name,
  octave: 4,
  freq,
})

const MELODY: MelodyItem[] = [
  { id: 1, note: note('C', 60, 261.63), duration: 1, startBeat: 0 },
  { id: 2, note: note('D', 62, 293.66), duration: 1, startBeat: 1 },
]

function pitch(cents: number): PitchResult {
  return {
    freq: 220,
    midi: 57,
    note: 'A3',
    noteName: 'A',
    targetMidi: 0,
    targetNote: '',
    cents,
    frequency: 220,
    clarity: 0.9,
    octave: 3,
  }
}

function stubPicker(): MidiSongPicker {
  const [isModalOpen, setIsModalOpen] = createSignal(false)
  const [trackModalSong, setTrackModalSong] = createSignal(null)
  const nothing = (): void => {}
  return {
    selectedId: () => null,
    setSelectedId: nothing,
    importStatus: () => '',
    isModalOpen,
    setIsModalOpen,
    trackModalSong: trackModalSong as MidiSongPicker['trackModalSong'],
    setTrackModalSong:
      setTrackModalSong as unknown as MidiSongPicker['setTrackModalSong'],
    pendingScoreId: () => '',
    setPendingScoreId: nothing,
    pendingBackingIds: () => new Set<string>(),
    setPendingBackingIds: nothing,
    importedSongs: () => [],
    melodies: () => [],
    currentMelodyName: () => SONG,
    loadMelody: nothing,
    loadSavedSong: nothing,
    deleteSong: nothing,
    openTrackModal: nothing,
    applyTrackSelection: nothing,
    selectScoreTrack: nothing,
    importMidi: nothing,
    importMidiFile: async () => {},
  }
}

/** The whole room, its transport a pair of signals the room drives. */
function mountRoom(): void {
  const [isPlaying, setPlaying] = createSignal(false)
  const [isPaused, setPaused] = createSignal(false)
  const [micActive, setMicActive] = createSignal(false)
  const openStubMic = async (): Promise<boolean> => {
    setMicActive(true)
    return true
  }
  render(() => (
    <SingRoomStage
      picker={stubPicker()}
      melody={() => MELODY}
      currentBeat={() => 0}
      totalBeats={() => 2}
      pitchHistory={() => []}
      currentPitch={() => null}
      targetPitch={() => null}
      subscribeFrames={() => () => undefined}
      renderCanvas={() => <div data-testid="canvas" />}
      micActive={micActive}
      startMic={openStubMic}
      stopMic={() => setMicActive(false)}
      primeAudio={() => {}}
      audioRunning={() => true}
      isPlaying={isPlaying}
      isPaused={isPaused}
      onPlay={() => {
        setPlaying(true)
        setPaused(false)
      }}
      onPause={() => {
        setPlaying(false)
        setPaused(true)
      }}
      onResume={() => {
        setPlaying(true)
        setPaused(false)
      }}
      onStop={() => {
        setPlaying(false)
        setPaused(false)
      }}
      isCountingIn={() => false}
      countInBeat={() => 0}
      onSessionSkip={() => {}}
      onSessionEnd={() => {}}
      speed={() => 1}
      onSpeedChange={() => {}}
      volume={() => 1}
      onVolumeChange={() => {}}
      metronomeEnabled={() => false}
      onMetronomeToggle={() => {}}
      onOctaveShift={() => {}}
      onAutoCalibrate={() => {}}
    />
  ))
}

const COVERS: RuntimeBackgroundOption[] = [
  {
    id: 'sing-retro-analog-studio',
    surface: 'sing',
    label: 'Retro Analog Studio',
    description: 'A walnut control room',
    edition: 'core',
    focalPoint: { x: 0.5, y: 0.68 },
    treatment: 'dark',
    access: 'free',
    publicUrl: '/sing/retro-analog-studio.webp',
    premiumAsset: null,
  },
]

function covers(): BackgroundSurfaceController {
  return {
    surface: 'sing',
    requestedId: () => 'sing-retro-analog-studio',
    resolved: () => ({
      id: 'sing-retro-analog-studio',
      url: '/sing/retro-analog-studio.webp',
      focalPoint: { x: 0.5, y: 0.68 },
      treatment: 'dark',
      source: 'public',
      version: null,
      variant: null,
    }),
    resolvedStyle: () => ({
      '--mp-stage-image': 'url("/sing/retro-analog-studio.webp")',
      '--mp-stage-position-x': '50%',
      '--mp-stage-position-y': '68%',
      '--mp-stage-position': '50% 68%',
    }),
    options: () => COVERS,
    loading: () => false,
    error: () => null,
    select: vi.fn(() => true),
    refresh: async () => undefined,
    invalidateAccess: vi.fn(),
    retain: () => vi.fn(),
    dispose: vi.fn(),
  }
}

beforeAll(() => {
  // A frame runs at once, but not one asked for from inside it: a listening
  // mic draws on from each frame to the next (components/mic/MicFace.tsx).
  let inFrame = false
  window.requestAnimationFrame = ((callback: FrameRequestCallback) => {
    if (inFrame) return 1
    inFrame = true
    callback(0)
    inFrame = false
    return 1
  }) as typeof window.requestAnimationFrame
})

beforeEach(() => {
  setAppLocale('en-XA')
  dispatchSingRoom({ type: 'leave' })
  setCurrentMelody({
    id: 'test-scale',
    name: SONG,
    items: [],
    bpm: 90,
  } as unknown as Parameters<typeof setCurrentMelody>[0])
})

afterEach(() => {
  cleanup()
  dispatchSingRoom({ type: 'leave' })
  resetRoomArrivalHolds()
  resetRoomWordsHolds()
  setSessionActive(false)
  setAppLocale('en')
})

describe('the key chip', () => {
  it('has a case for every scale the app ships', () => {
    const english = definedCopies().get('i18n:sing-room')
      ?.english as SingRoomMessages
    expect(Object.keys(english.keyName.cases).sort()).toEqual(
      Object.keys(SCALE_DEFINITIONS).sort(),
    )
  })

  it("names a scale it knows, and one the singer built, in the layer's words", () => {
    expect(keyChipLabel('C', 'major')).toMatch(PSEUDO)
    expect(keyChipLabel('D', 'my-own-scale')).toMatch(PSEUDO)
  })
})

describe('the Sing room in the pseudo-language', () => {
  it("says the room at rest in the layer's words", () => {
    mountRoom()

    expect(screen.getByTestId('sing-capsule').textContent).toMatch(PSEUDO)
    expect(plainEnglish(document.body, { names: [SONG] })).toEqual([])
  })

  it("says the screen before the microphone is asked for in the layer's words", () => {
    mountRoom()
    fireEvent.click(screen.getByTestId('sing-capsule'))

    expect(screen.getByTestId('sing-priming').textContent).toMatch(/⟦/u)
    expect(plainEnglish(document.body, { names: [SONG] })).toEqual([])
  })

  it("says the refused microphone and its demo line in the layer's words", () => {
    mountRoom()
    dispatchSingRoom({ type: 'mic-denied' })

    expect(screen.getByTestId('sing-denied').textContent).toMatch(/⟦/u)
    expect(
      screen.getByTestId('sing-trace-demo').getAttribute('aria-label'),
    ).toMatch(PSEUDO)
    expect(plainEnglish(document.body, { names: [SONG] })).toEqual([])
  })

  it("says a run's chips and its coach mark in the layer's words", () => {
    setSingCoachMarkSeen(false)
    mountRoom()
    dispatchSingRoom({ type: 'melody-play' })

    expect(screen.getByTestId('sing-coach-mark').textContent).toMatch(/⟦/u)
    expect(plainEnglish(document.body, { names: [SONG] })).toEqual([])
  })
})

describe('the melody of the Sing room, in the pseudo-language', () => {
  it("is named as the singer named it, or in the layer's words where the app did", () => {
    setSingCoachMarkSeen(true)
    mountRoom()
    dispatchSingRoom({ type: 'melody-play' })
    expect(plainEnglish(document.body)).toContain(SONG)

    setCurrentMelody({
      id: 'scale-dorian-d4',
      name: 'D Dorian',
      items: [],
      bpm: 90,
    } as unknown as Parameters<typeof setCurrentMelody>[0])
    expect(plainEnglish(document.body)).toEqual([])
  })
})

describe('the chips in the pseudo-language', () => {
  it('say a note heard sharp, its cents too', () => {
    const signal = noteChipSignal(pitch(40))
    render(() => (
      <SingRoomHud
        note={() => signal}
        keyLabel={() => keyChipLabel('Bb', 'mixolydian')}
        micState={() => 'listening'}
        micAction={() => 'mute'}
        songName={() => SONG}
        onOpenKey={vi.fn()}
        onToggleMic={vi.fn()}
        onOpenSong={vi.fn()}
        onOpenTakes={vi.fn()}
      />
    ))

    expect(signal.cents).toMatch(/^⟦\+40\u00a0.+⟧$/u)
    expect(plainEnglish(document.body, { names: [SONG] })).toEqual([])
  })

  it('say each state of the microphone, and what a tap on it does', () => {
    const [state, setState] = createSignal<MicChipState>('listening')
    const [action, setAction] = createSignal<MicChipAction>('mute')
    render(() => (
      <SingRoomHud
        note={() => noteChipSignal(null)}
        keyLabel={() => keyChipLabel('C', 'major')}
        micState={state}
        micAction={action}
        songName={() => null}
        onOpenKey={vi.fn()}
        onToggleMic={vi.fn()}
        onOpenSong={vi.fn()}
        onOpenTakes={vi.fn()}
      />
    ))

    const steps: [MicChipState, MicChipAction][] = [
      ['listening', 'mute'],
      ['muted', 'listen'],
      ['paused', null],
      ['off', 'start'],
    ]
    for (const [next, tap] of steps) {
      setState(next)
      setAction(tap)
      const chip = screen.getByTestId('sing-state-chip')
      expect(chip.textContent).toMatch(PSEUDO)
      expect(plainEnglish(document.body)).toEqual([])
    }
  })
})

describe('the sheets in the pseudo-language', () => {
  it("says the melody's sheet in the layer's words", () => {
    render(() => (
      <SingSongSheet
        isOpen
        close={vi.fn()}
        songName={() => SONG}
        onPlayAgain={vi.fn()}
        onChangeSong={vi.fn()}
        onRemove={vi.fn()}
      />
    ))

    expect(screen.getByTestId('sing-song-remove').textContent).toMatch(PSEUDO)
    expect(plainEnglish(document.body, { names: [SONG] })).toEqual([])
  })

  it("says the room's sheet in the layer's words, its photographs with it", () => {
    render(() => (
      <SingRoomPicker
        isOpen
        close={vi.fn()}
        background={covers()}
        glass={() => SING_GLASS.defaultValue}
        onGlassChange={vi.fn()}
      />
    ))
    fireEvent.click(screen.getByText('Retro Analog Studio').closest('button')!)

    const sheet = screen.getByTestId('sing-room-picker')
    const names = COVERS.map((cover) => cover.label)
    for (const name of names) expect(sheet.textContent).toContain(name)
    expect(plainEnglish(sheet, { names })).toEqual([])
    const glass = screen.getByTestId('sing-room-glass')
    expect(glass.getAttribute('aria-valuetext')).toMatch(PSEUDO)
    expect(screen.getByTestId('sing-room-picker-live').textContent).toMatch(
      PSEUDO,
    )
  })

  it("says the options sheet in the layer's words, a session's rows with them", () => {
    setSessionActive(true)
    const none = (): undefined => undefined
    render(() => (
      <SingRoomOptions
        isOpen
        close={none}
        songName={() => SONG}
        onOpenSong={none}
        onChangeKey={none}
        onChangeScale={none}
        onOctaveShift={none}
        speed={() => 1}
        onSpeedChange={none}
        volume={() => 65}
        onVolumeChange={none}
        metronomeEnabled={() => false}
        onMetronomeToggle={none}
        onAutoCalibrate={none}
        micOnArrival={() => false}
        onMicOnArrivalChange={none}
        perNoteBurn={() => false}
        onPerNoteBurnChange={none}
        onSessionSkip={none}
        onSessionEnd={none}
        onOpenExercises={none}
      />
    ))

    const headings = [...document.querySelectorAll('h3')].map(
      (h) => h.textContent,
    )
    expect(headings.length).toBeGreaterThan(6)
    for (const heading of headings) expect(heading).toMatch(PSEUDO)
    expect(plainEnglish(document.body, { names: [SONG] })).toEqual([])
  })
})
