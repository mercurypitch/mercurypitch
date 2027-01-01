// ============================================================
// The room as a whole — the four things only a render can answer
// ============================================================
//
// Almost everything in this room is a headless module with its own suite.
// These are the cases that are not: they live in the wiring, and the reviewer
// found four mutations in that wiring that the whole suite stayed green
// against (review F8). Two of them are answered by `run-out-watch.test.ts`;
// the other two are here, with the F4 and F5 fixes beside them.
//
// The canvas is a prop (`renderCanvas`), so what the room decides to draw is
// readable without a canvas: the stub keeps the last options object it was
// handed, and that object IS the decision.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import type { Mock } from 'vitest'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PracticeFrameListener } from '@/features/practice/usePracticeController'
import { backgroundSurfaceController } from '@/lib/backgrounds/background-surface'
import type { MidiSongPicker } from '@/lib/use-midi-song-picker'
import { setCurrentMelody } from '@/stores/melody-store'
import type { NativeShellApi } from '@/stores/native-shell-store'
import { holdRoomArrival, nativeRunControls, registerShellApi, resetRoomArrivalHolds, } from '@/stores/native-shell-store'
import { holdRoomWords, resetRoomWordsHolds } from '@/stores/room-words-store'
import { setVocalRangePreset } from '@/stores/settings-store'
import type { MelodyItem, NoteName } from '@/types'
import styles from './sing-room.module.css'
import { setSingCoachMarkSeen, setSingMicGranted, SING_COACH_MARK, singCoachMarkSeen, } from './sing-room-settings'
import { dispatchSingRoom, resetSingRoom, singRoomContext, } from './sing-room-store'
import type { SingRoomCanvasOptions } from './SingRoomStage'
import { SingRoomStage } from './SingRoomStage'

vi.mock('@/lib/haptics', () => ({
  haptics: { tapLight: vi.fn(), tapMedium: vi.fn(), success: vi.fn() },
}))

/**
 * The room's song chip reads the app's melody store, not the prop, because
 * the app always has a melody loaded and the chip is about the one chosen
 * HERE. A test that wants the chip has to give the store one.
 */
const LOADED = {
  id: 'test-scale',
  name: 'Test Scale',
  items: [] as MelodyItem[],
  bpm: 90,
}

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
    currentMelodyName: () => 'Scale',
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

/** A transport call the room made, countable and inspectable. */
type Call = Mock<() => void>

interface Room {
  transport: {
    onPlay: Call
    onPause: Call
    onResume: Call
    onStop: Call
  }
  setPlaying: (value: boolean) => void
  setPaused: (value: boolean) => void
  /** Every options object `renderCanvas` has been handed. */
  canvas: () => SingRoomCanvasOptions[]
  picker: MidiSongPicker
  /**
   * What the room looked like at each transport call. Order is the whole
   * point in one case, and a call count cannot see it.
   */
  log: string[]
  /** One detection frame into the room, as the app's controller sends it. */
  frame: (atMs: number, freq: number) => void
  /** The mic, taken from the room by something else. */
  loseMic: () => void
}

/** What the phone does with the first tap on the mic. */
interface Phone {
  /** Whether the audio clock runs. */
  readonly audioRunning?: () => boolean
  /** Resolves with the singer's "Allow". */
  readonly asks?: () => Promise<void>
  /** Hears each opening of the mic, and each closing. */
  readonly mic?: (what: 'open' | 'shut') => void
}

function mountRoom(phone: Phone = {}): Room {
  const [isPlaying, setPlaying] = createSignal(false)
  const [isPaused, setPaused] = createSignal(false)
  // A mic that never turns on is a mic the room gives up on: it dispatches
  // `mic-unavailable`, which ends the run out from under the case being made.
  const [micActive, setMicActive] = createSignal(false)
  // Named rather than inline: the room awaits this inside the gesture that
  // asked for it, and an async arrow in a JSX attribute reads to the linter
  // as a tracked scope that cannot be tracked.
  // One let go of while it opens comes to nothing, as the engine's does.
  let wanted = false
  const openStubMic = async (): Promise<boolean> => {
    wanted = true
    await phone.asks?.()
    if (!wanted) return false
    phone.mic?.('open')
    setMicActive(true)
    return true
  }
  const seen: SingRoomCanvasOptions[] = []
  const log: string[] = []
  const listeners = new Set<PracticeFrameListener>()
  const subscribeFrames = (listener: PracticeFrameListener): (() => void) => {
    listeners.add(listener)
    return () => listeners.delete(listener)
  }
  const frame = (atMs: number, freq: number): void => {
    for (const listener of listeners) {
      listener({
        atMs,
        beat: 0,
        micActive: true,
        pitch:
          freq > 0
            ? ({
                frequency: freq,
                clarity: 0.95,
              } as Parameters<PracticeFrameListener>[0]['pitch'])
            : null,
      })
    }
  }
  const transport: Room['transport'] = {
    onPlay: vi.fn(() => {
      setPlaying(true)
      setPaused(false)
    }),
    onPause: vi.fn(() => {
      setPlaying(false)
      setPaused(true)
    }),
    onResume: vi.fn(() => {
      setPlaying(true)
      setPaused(false)
    }),
    onStop: vi.fn(() => {
      log.push(`stop melodyLoaded=${String(singRoomContext().melodyLoaded)}`)
      setPlaying(false)
      setPaused(false)
    }),
  }
  const picker = stubPicker()
  render(() => (
    <SingRoomStage
      picker={picker}
      melody={() => MELODY}
      currentBeat={() => 0}
      totalBeats={() => 2}
      pitchHistory={() => []}
      currentPitch={() => null}
      targetPitch={() => null}
      subscribeFrames={subscribeFrames}
      renderCanvas={(options) => {
        seen.push(options)
        return <div data-testid="canvas" />
      }}
      micActive={micActive}
      startMic={openStubMic}
      stopMic={() => {
        wanted = false
        phone.mic?.('shut')
        setMicActive(false)
      }}
      primeAudio={() => {}}
      audioRunning={() => phone.audioRunning?.() ?? true}
      isPlaying={isPlaying}
      isPaused={isPaused}
      onPlay={transport.onPlay}
      onPause={transport.onPause}
      onResume={transport.onResume}
      onStop={transport.onStop}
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
  return {
    transport,
    setPlaying,
    setPaused,
    canvas: () => seen,
    picker,
    log,
    frame,
    loseMic: () => setMicActive(false),
  }
}

/** Put the room into a melody run the way loading a melody does. */
function startMelodyRun(room: Room): void {
  dispatchSingRoom({ type: 'melody-play' })
  room.transport.onPlay()
}

const dialogs = (): HTMLElement[] =>
  screen.queryAllByRole('dialog', { hidden: true })

beforeEach(() => {
  dispatchSingRoom({ type: 'leave' })
  setCurrentMelody(LOADED as Parameters<typeof setCurrentMelody>[0])
})

afterEach(() => {
  cleanup()
  dispatchSingRoom({ type: 'leave' })
  // A case that throws between a hold and its release leaves no hold behind.
  resetRoomArrivalHolds()
  resetRoomWordsHolds()
})

describe('the room when the melody runs out', () => {
  it('leaves exactly one dialog when a sheet was open', async () => {
    // Review F4: the pill is a button during a run (R4), so "Your takes" can
    // be open when the transport ends. The card opened on top of it — two
    // `aria-modal` panels, two focus traps — and Back then closed the sheet
    // underneath while the card stayed.
    const room = mountRoom()
    startMelodyRun(room)
    fireEvent.click(screen.getByTestId('sing-note-chip'))
    expect(dialogs().length).toBe(1)

    // Not `handleStop`: the transport stopping ON ITS OWN is the whole of
    // the R1 path, and the only one that can produce two dialogs.
    room.transport.onStop()
    await Promise.resolve()
    await Promise.resolve()

    expect(singRoomContext().state).not.toBe('live')
    // The take here is too short to keep, so the card does not open and the
    // count is zero — the sheet is what this is about, and without the fix it
    // is still on screen with the run behind it over.
    expect(screen.queryByRole('dialog', { name: /your takes/iu })).toBeNull()
    expect(dialogs().length).toBe(0)
  })

  it('closes a picker that is two deep', async () => {
    // The song picker with the track modal on top of it — the one pair that
    // really can be open at the same time, which is why the run-out shuts
    // them in a loop rather than one step.
    const room = mountRoom()
    startMelodyRun(room)
    room.picker.setIsModalOpen(true)
    room.picker.setTrackModalSong({
      id: 'song',
      name: 'Song',
    } as Parameters<MidiSongPicker['setTrackModalSong']>[0])

    room.transport.onStop()
    await Promise.resolve()
    await Promise.resolve()

    expect(room.picker.trackModalSong()).toBeNull()
    expect(room.picker.isModalOpen()).toBe(false)
  })
})

describe("the room's name", () => {
  // The header chip, the session pill and the take card all said "Retro
  // Analog Studio" whatever cover was picked. The room is named for the cover
  // it draws now, and the header reads the name live, so a pick renames the
  // room on screen. The pick is the app's one Sing controller, so each case
  // puts the studio back.
  const sing = backgroundSurfaceController('sing')

  afterEach(() => {
    sing.select('sing-retro-analog-studio')
    localStorage.removeItem('pitchperfect_sing_background')
  })

  it('is the cover it draws, and follows a new pick', () => {
    sing.select('sing-retro-analog-studio')
    mountRoom()
    expect(nativeRunControls()?.roomLabel).toBe('Retro Analog Studio')

    // The same registration, read again: a name copied at mount would still
    // say the studio here.
    sing.select('sing-choir-room')
    expect(nativeRunControls()?.roomLabel).toBe('Choir Room')
    sing.select('sing-rehearsal-attic')
    expect(nativeRunControls()?.roomLabel).toBe('Rehearsal Attic')
  })

  it('is the cover on screen, not one still on its way', () => {
    // A supporter cover picked in the room opens behind the one drawn: the
    // controller holds it as requested while its image is fetched, or falls
    // back to the studio when the room's access is gone. Either way the
    // singer sees the drawn cover, and that is the name.
    sing.select('sing-choir-room')
    const requested = vi
      .spyOn(sing, 'requestedId')
      .mockReturnValue('sing-echo-cistern')
    try {
      mountRoom()
      expect(nativeRunControls()?.roomLabel).toBe('Choir Room')
    } finally {
      requested.mockRestore()
    }
  })

  it('captions the take card with the room the take ended in, and keeps it', async () => {
    sing.select('sing-choir-room')
    const room = mountRoom()
    dispatchSingRoom({ type: 'sing-a-note' })
    dispatchSingRoom({ type: 'priming-continue' })
    dispatchSingRoom({ type: 'mic-granted' })
    // Four seconds of A3: over the three of voice a take needs to be kept.
    for (let at = 0; at <= 4000; at += 16) room.frame(at, 220)
    nativeRunControls()?.stop()
    await Promise.resolve()

    const caption = (): string | null | undefined =>
      screen.getByTestId('sing-take-sheet').querySelector('p')?.textContent
    expect(caption()).toMatch(/^Sing · Choir Room · /u)

    // A cover that lands while the card is open, as a supporter cover's
    // image can after a late pick, renames the room from then on, not the
    // take sung before it.
    sing.select('sing-rehearsal-attic')
    await Promise.resolve()
    expect(nativeRunControls()?.roomLabel).toBe('Rehearsal Attic')
    expect(caption()).toMatch(/^Sing · Choir Room · /u)
  })

  it('takes the name the picker lists a cover under', () => {
    // A supporter cover's name in the picker is the server's title, which
    // Studio can change; the chip and the pill read the same list, so a
    // renamed cover is one name everywhere. The build's catalogue answers
    // only for a cover the list does not hold.
    sing.select('sing-choir-room')
    const listed = sing.options()
    const renamed = vi
      .spyOn(sing, 'options')
      .mockReturnValue(
        listed.map((option) =>
          option.id === 'sing-choir-room'
            ? { ...option, label: 'Choir Loft' }
            : option,
        ),
      )
    try {
      mountRoom()
      expect(nativeRunControls()?.roomLabel).toBe('Choir Loft')
    } finally {
      renamed.mockRestore()
    }
  })
})

describe('Stop, then the next melody run', () => {
  it('lets the next run start before its transport reports', async () => {
    // Review N1: `handleStop` cancels the run-out watch, and deleting that
    // line left the whole suite green. This is the sequence it is for. The
    // first run is seen running, so the watch is latched; Stop ends it; the
    // next `melody-play` puts the room in `live` a frame before the app's
    // transport says anything, which is the (live, stopped) pair a finished
    // melody also reads as. With the latch left set, that frame ends the new
    // take the moment it was asked for.
    const room = mountRoom()
    startMelodyRun(room)
    const controls = nativeRunControls()
    if (controls === null) throw new Error('the room registered no controls')
    controls.stop()
    await Promise.resolve()
    await Promise.resolve()
    expect(singRoomContext().state).not.toBe('live')

    // The next run, as the song sheet starts one — minus the transport,
    // which has not reported yet.
    dispatchSingRoom({ type: 'melody-play' })
    await Promise.resolve()
    await Promise.resolve()

    expect(singRoomContext().state).toBe('live')
  })
})

describe('the coach mark', () => {
  // Device round 5: it sat under the key chip with its arrow on it, described
  // the pitch pill, and covered most of that pill upright. It is the pill's
  // now: one anchor holds both, so the arrow points where the words do,
  // wherever the HUD puts the pill.
  it('hangs from the pitch pill it describes', async () => {
    setSingCoachMarkSeen(false)
    const room = mountRoom()
    startMelodyRun(room)
    await Promise.resolve()
    const coach = screen.getByTestId('sing-coach-mark')
    const anchor = coach.closest('[data-testid="sing-note-anchor"]')
    expect(anchor?.contains(screen.getByTestId('sing-note-chip'))).toBe(true)
    expect(coach.textContent).toBe(
      `${SING_COACH_MARK.title}${SING_COACH_MARK.body}`,
    )
  })
})

describe("the free run's view", () => {
  const hz = (midi: number): number => 440 * 2 ** ((midi - 69) / 12)

  /** A free run, live, the way a first tap with the mic granted gets there. */
  function startFreeRun(): Room {
    const room = mountRoom()
    dispatchSingRoom({ type: 'sing-a-note' })
    dispatchSingRoom({ type: 'priming-continue' })
    dispatchSingRoom({ type: 'mic-granted' })
    expect(singRoomContext().state).toBe('live')
    return room
  }

  /** The window the live canvas was last handed. */
  const liveWindow = (room: Room) =>
    room
      .canvas()
      .find((options) => options.melody().length === 0)
      ?.viewWindow?.()

  afterEach(() => {
    setVocalRangePreset('tenor')
  })

  it("opens on the voice type's two octaves, not three whole ones", () => {
    // Owner, landscape on build 451: a low voice's free view ran B1 to B4.
    setVocalRangePreset('baritone')
    const room = startFreeRun()
    expect(liveWindow(room)).toEqual({ minMidi: 43, maxMidi: 67 })
    expect(screen.getByTestId('sing-stage').dataset.windowLow).toBe('43')
  })

  it('follows a voice that settles above it, and ignores a blip', () => {
    setVocalRangePreset('tenor')
    const room = startFreeRun()
    let at = 0
    // An octave blip off a held G3: 100 ms at G4 + 12.
    for (; at < 500; at += 16) room.frame(at, hz(55))
    for (; at < 600; at += 16) room.frame(at, hz(79))
    for (; at < 1000; at += 16) room.frame(at, hz(55))
    expect(liveWindow(room)).toEqual({ minMidi: 48, maxMidi: 72 })
    // Then a held E5 over the top row.
    for (; at < 1500; at += 16) room.frame(at, hz(76))
    const moved = liveWindow(room)!
    expect(moved.maxMidi - moved.minMidi).toBe(24)
    expect(moved.maxMidi).toBeGreaterThan(76)
  })

  it('pins no window over a melody run', () => {
    const room = mountRoom()
    startMelodyRun(room)
    const melodyOptions = room.canvas().filter((options) => options.isPlaying())
    expect(melodyOptions.length).toBeGreaterThan(0)
    for (const options of melodyOptions) {
      expect(options.viewWindow?.() ?? null).toBeNull()
    }
  })
})

describe('the resting preview', () => {
  it('is frozen, always', () => {
    // Review F8's third mutation: `frozen: () => false` on the preview was
    // green against the whole suite. Nothing on a resting canvas moves, and
    // an unfrozen one cleared and repainted a still picture 56 times a second
    // on a phone.
    const room = mountRoom()
    dispatchSingRoom({ type: 'melody-play' })
    dispatchSingRoom({ type: 'stop', hasTake: false })
    const preview = room
      .canvas()
      .filter((options) => options.melody().length > 0 && !options.isPlaying())
    expect(preview.length).toBeGreaterThan(0)
    for (const options of preview) expect(options.frozen()).toBe(true)
  })
})

describe('"Play again"', () => {
  const openSongSheet = (): void => {
    fireEvent.click(screen.getByTestId('sing-song-chip'))
  }

  it('starts a run from rest', () => {
    const room = mountRoom()
    dispatchSingRoom({ type: 'melody-play' })
    dispatchSingRoom({ type: 'stop', hasTake: false })
    room.transport.onPlay.mockClear()
    openSongSheet()
    fireEvent.click(screen.getByRole('button', { name: /play again/iu }))
    expect(room.transport.onPlay).toHaveBeenCalledTimes(1)
    expect(singRoomContext().state).toBe('live')
  })

  it('restarts a run that is already live', () => {
    // Review F5: `melody-play` into a room already `live` is ignored by the
    // machine, so the button did nothing at all.
    const room = mountRoom()
    startMelodyRun(room)
    room.transport.onPlay.mockClear()
    openSongSheet()
    fireEvent.click(screen.getByRole('button', { name: /play again/iu }))
    expect(room.transport.onStop).toHaveBeenCalledTimes(1)
    expect(room.transport.onPlay).toHaveBeenCalledTimes(1)
    expect(singRoomContext().state).toBe('live')
  })

  it('restarts a paused run rather than resuming it', () => {
    // The other half: `melody-play` in `paused` read as a resume, so the
    // melody carried on from where the pause left it.
    const room = mountRoom()
    startMelodyRun(room)
    dispatchSingRoom({ type: 'pause' })
    room.transport.onPause()
    room.transport.onPlay.mockClear()
    openSongSheet()
    fireEvent.click(screen.getByRole('button', { name: /play again/iu }))
    expect(room.transport.onStop).toHaveBeenCalledTimes(1)
    expect(room.transport.onPlay).toHaveBeenCalledTimes(1)
    expect(singRoomContext().state).toBe('live')
  })
})

describe('"Remove" on the song sheet', () => {
  it('ends the run before it puts the melody down', () => {
    // Review F8's fourth mutation: with the two statements swapped the unload
    // lands first, `melodyRun()` and `ctx().melody` are both false by the
    // time the stop is asked for, and the transport is left running against a
    // melody the room has taken off the screen.
    const room = mountRoom()
    startMelodyRun(room)
    fireEvent.click(screen.getByTestId('sing-song-chip'))
    fireEvent.click(screen.getByRole('button', { name: /remove/iu }))
    expect(room.transport.onStop).toHaveBeenCalledTimes(1)
    // The ordering IS the assertion: the stop has to land while the melody
    // is still the thing the run was measured against. Swap the two and the
    // transport is stopped against a target the room has already put down.
    expect(room.log).toEqual(['stop melodyLoaded=true'])
    expect(singRoomContext().melody).toBe(false)
    expect(singRoomContext().melodyLoaded).toBe(false)
    expect(singRoomContext().state).not.toBe('live')
  })
})

describe('arriving through an alley door', () => {
  // `active` is what the arrival sets, and what every automatic start —
  // the remembered grant reaching for the microphone — is gated on.
  it('marks the picture a door waits on before it fades', () => {
    // The native alley's clone waits on `[data-room-background]` and nothing
    // else; a room without it is waited on for the whole deadline.
    mountRoom()
    const marked = document.querySelectorAll('[data-room-background]')
    expect(marked).toHaveLength(1)
    expect((marked[0] as HTMLElement).dataset.testid).toBe('sing-cover')
  })

  it('waits for the shell to release the arrival', async () => {
    const release = holdRoomArrival()
    mountRoom()
    await Promise.resolve()
    expect(singRoomContext().active).toBe(false)

    release()
    await Promise.resolve()
    expect(singRoomContext().active).toBe(true)
  })

  it('takes no tap that would start a take until it has arrived', async () => {
    const release = holdRoomArrival()
    mountRoom()
    await Promise.resolve()
    const capsule = screen.getByTestId('sing-capsule')
    expect(capsule.getAttribute('aria-disabled')).toBe('true')

    fireEvent.click(capsule)
    setSingCoachMarkSeen(false)
    fireEvent.click(screen.getByTestId('sing-state-chip'))
    expect(singRoomContext().state).toBe('resting')
    // The chip did nothing at all: not even the coach mark counts it as use.
    expect(singCoachMarkSeen()).toBe(false)

    release()
    await Promise.resolve()
    expect(capsule.getAttribute('aria-disabled')).toBeNull()
    fireEvent.click(capsule)
    expect(singRoomContext().state).not.toBe('resting')
  })

  it('keeps its words out of sight while the shell holds them, its picture showing', () => {
    // The native onboarding opening over the room: its resting words
    // flashed under the onboarding's first frames.
    const release = holdRoomWords()
    mountRoom()
    const room = screen.getByTestId('sing-room')
    // The class that hides them (visibility: hidden), on the column with
    // every word in it, and not on the picture under it.
    const held = room.querySelector(`.${styles.wordsHeld}`)
    expect(held?.contains(screen.getByTestId('sing-stage'))).toBe(true)
    expect(held?.contains(screen.getByTestId('sing-cover'))).toBe(false)
    expect(room.querySelectorAll(`.${styles.wordsHeld}`)).toHaveLength(1)

    release()
    expect(room.querySelector(`.${styles.wordsHeld}`)).toBeNull()
  })

  it('arrives at once when nothing holds it', async () => {
    mountRoom()
    await Promise.resolve()
    expect(singRoomContext().active).toBe(true)
  })
})

describe('a build without the premium exercises', () => {
  // This suite runs as the store build does: PREMIUM_EXERCISES is false, so
  // the room folds its exercise row, its picker and its options' row away.
  // SingRoomStage.exercises.test.tsx runs the same room with them.
  beforeEach(() => {
    resetSingRoom()
  })

  /** The shell's gear: throws when the room registered no options control,
   *  so the absent case cannot pass on a room that never opened them. */
  const openRoomOptions = (): void => {
    const open = nativeRunControls()?.openOptions
    if (open === undefined) throw new Error('no options control registered')
    open()
  }

  it('draws no way in, even where the shell could open an exercise', async () => {
    const openExercise = vi.fn()
    const unregister = registerShellApi({
      openExercise,
    } as unknown as NativeShellApi)
    try {
      mountRoom()
      await vi.dynamicImportSettled()
      openRoomOptions()
      await Promise.resolve()

      const present = [
        'sing-exercise-row',
        'sing-exercise-pill',
        'sing-exercise-browse',
        'sing-exercise-door',
        'sing-exercise-picker',
        'sing-options-exercises',
      ].filter((id) => screen.queryByTestId(id) !== null)
      expect(
        dialogs().map((dialog) => dialog.getAttribute('aria-label')),
      ).toEqual(['Practice options'])
      expect(present).toEqual([])
      expect(openExercise).not.toHaveBeenCalled()
    } finally {
      unregister()
    }
  })
})

describe("the first tap on the mic, and the phone's question", () => {
  const LEAVINGS: [string, () => void][] = [
    ['another page', () => nativeRunControls()?.park?.()],
    ['Back', () => dispatchSingRoom({ type: 'priming-cancel' })],
  ]

  let allowAgain = (): void => undefined

  const tapAndAllow = async (
    running: () => boolean,
    meanwhile?: () => void,
  ) => {
    const mic: string[] = []
    let allow = (): void => undefined
    // No grant left from the case before: the room asks.
    setSingMicGranted(false)
    resetSingRoom()
    mountRoom({
      audioRunning: running,
      asks: async () =>
        new Promise((resolve) => {
          allow = resolve
          allowAgain = resolve
        }),
      mic: (what) => mic.push(what),
    })
    dispatchSingRoom({ type: 'enter', hasSummary: false })
    dispatchSingRoom({ type: 'sing-a-note' })
    screen.getByTestId('sing-priming-continue').click()
    await vi.advanceTimersByTimeAsync(3000)
    meanwhile?.()
    allow()
    await vi.advanceTimersByTimeAsync(0)
    return mic
  }

  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    setSingMicGranted(false)
  })

  it('goes live with the answer, on the mic that was opened', async () => {
    const mic = await tapAndAllow(() => true)
    expect(singRoomContext().state).toBe('live')
    expect(mic).toEqual(['open'])
  })

  it('goes live where the clock stood for a moment as the mic opened', async () => {
    let runs = false
    const mic = await tapAndAllow(() => runs)
    await vi.advanceTimersByTimeAsync(300)
    runs = true
    await vi.advanceTimersByTimeAsync(100)
    expect(singRoomContext().state).toBe('live')
    expect(mic).toEqual(['open'])
  })

  it.each(LEAVINGS)('opens nothing once left for %s', async (_way, leave) => {
    const mic = await tapAndAllow(() => true, leave)
    await vi.advanceTimersByTimeAsync(3000)
    expect(singRoomContext().state).toBe('resting')
    expect(mic).toEqual(['shut'])
  })

  it.each(LEAVINGS)(
    'shuts the mic once left for %s while the clock stands',
    async (_way, leave) => {
      let runs = false
      const mic = await tapAndAllow(() => runs)
      await vi.advanceTimersByTimeAsync(300)
      leave()
      runs = true
      await vi.advanceTimersByTimeAsync(3000)
      expect(singRoomContext().state).toBe('resting')
      expect(mic).toEqual(['open', 'shut'])
    },
  )

  it('keeps its door where it was closed and opened again while the question stands', async () => {
    const mic = await tapAndAllow(
      () => true,
      () => {
        dispatchSingRoom({ type: 'priming-cancel' })
        dispatchSingRoom({ type: 'sing-a-note' })
      },
    )
    await vi.advanceTimersByTimeAsync(3000)
    expect(singRoomContext().state).toBe('priming')
    expect(mic).toEqual(['shut'])

    // Allowed by now: the same door, and this tap opens it.
    screen.getByTestId('sing-priming-continue').click()
    await vi.advanceTimersByTimeAsync(0)
    allowAgain()
    await vi.advanceTimersByTimeAsync(0)
    expect(singRoomContext().state).toBe('live')
  })

  /** The page, hidden behind something or shown again. */
  const page = (state: DocumentVisibilityState): void => {
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue(state)
    document.dispatchEvent(new Event('visibilitychange'))
  }
  /** A note sung with the mic allowed on an earlier day: no door. */
  const singAgain = async (phone: Phone): Promise<Room> => {
    setSingMicGranted(true)
    resetSingRoom()
    const room = mountRoom(phone)
    dispatchSingRoom({ type: 'enter', hasSummary: false })
    dispatchSingRoom({ type: 'sing-a-note' })
    await vi.advanceTimersByTimeAsync(100)
    return room
  }

  it('asks once, though its question hides the page and shows it again', async () => {
    let allow = (): void => undefined
    const asks = vi.fn(
      async () =>
        new Promise<void>((resolve) => {
          allow = resolve
        }),
    )
    await singAgain({ asks })
    page('hidden')
    page('visible')
    allow()
    await vi.advanceTimersByTimeAsync(100)
    expect(asks).toHaveBeenCalledTimes(1)
    expect(singRoomContext().state).toBe('live')
  })

  it('opens a mic again that was lost while its clock was waited for', async () => {
    const mic: string[] = []
    let runs = false
    const room = await singAgain({
      audioRunning: () => runs,
      mic: (what) => mic.push(what),
    })
    room.loseMic()
    runs = true
    await vi.advanceTimersByTimeAsync(1000)
    expect(mic).toEqual(['open', 'open'])
    expect(singRoomContext().state).toBe('live')
  })

  it('opens a mic given back behind another app once the singer is there', async () => {
    const mic: string[] = []
    const room = await singAgain({ mic: (what) => mic.push(what) })
    expect(mic).toEqual(['open'])

    page('hidden')
    room.loseMic()
    await vi.advanceTimersByTimeAsync(60_000)
    expect(mic).toEqual(['open'])

    page('visible')
    await vi.advanceTimersByTimeAsync(100)
    expect(mic).toEqual(['open', 'open'])
    expect(singRoomContext().state).toBe('live')
  })

  it('gives up the mic on its way when the room itself goes', async () => {
    const mic = await tapAndAllow(() => true, cleanup)
    await vi.advanceTimersByTimeAsync(3000)
    expect(mic).toEqual(['shut'])
  })

  it('rests, with the mic given back, where the clock never comes', async () => {
    const mic = await tapAndAllow(() => false)
    await vi.advanceTimersByTimeAsync(1100)
    expect(singRoomContext().state).toBe('resting')
    expect(mic).toEqual(['open', 'shut'])
  })
})
