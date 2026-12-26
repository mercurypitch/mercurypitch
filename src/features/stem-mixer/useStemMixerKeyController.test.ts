// The karaoke key controller: which key a song opens in, where a change is
// remembered, and "find my key".
import type { Setter } from 'solid-js'
import { createRoot, createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { VoiceprintRecord } from '@/db/services/voiceprint-service'
import { formatKeyShift } from '@/lib/key-shift/key-shift'
import type { TimedNote } from '@/lib/key-shift/key-suggest'
import type { QueueEntry } from '@/stores/karaoke-playlist-store'
import { notifications, removeNotificationsByChannel, resetNotifications, showNotification, } from '@/stores/notifications-store'
import type { VocalRangePreset } from '@/stores/settings-store'
import type { FindMyKeyResult } from './useStemMixerKeyController'
import type { PitchAnalysisOutcome } from './useStemMixerPitchAnalysisController'

const fakes = vi.hoisted(() => ({
  takes: [] as VoiceprintRecord[],
  entryWrites: [] as Array<[string, string, number | undefined]>,
  onEntryWrite: null as
    | ((itemId: string, keyShift: number | undefined) => void)
    | null,
}))

vi.mock('@/db/services/voiceprint-service', () => ({
  listVoiceprints: () => Promise.resolve(fakes.takes),
}))

// A stateful stand-in for the playlist store: it records the write and moves
// the running queue entry, which is what the real one does first.
vi.mock('@/stores/karaoke-playlist-store', () => ({
  setItemKeyShift: (
    playlistId: string,
    itemId: string,
    keyShift: number | undefined,
  ) => {
    fakes.entryWrites.push([playlistId, itemId, keyShift])
    fakes.onEntryWrite?.(itemId, keyShift)
    return Promise.resolve()
  },
}))

const {
  createFindMyKeyNotices,
  songMelody,
  useStemMixerKeyController,
  useStemMixerKeyView,
} = await import('./useStemMixerKeyController')
const { setSongKeyShift, songKeyShift } =
  await import('@/stores/karaoke-key-store')

const MELODY: TimedNote[] = [55, 57, 59, 60, 62, 64, 65, 67].map(
  (midi, index) => ({ midi, startTime: index, endTime: index + 1 }),
)

let songCounter = 0
const freshSong = () => `song-${++songCounter}`

function entry(partial: Partial<QueueEntry> & Pick<QueueEntry, 'sessionId'>) {
  return {
    songTitle: 'Song',
    itemId: 'item-1',
    itemKind: 'session',
    ...partial,
  } satisfies QueueEntry
}

interface Harness {
  controller: ReturnType<typeof useStemMixerKeyController>
  setSessionId: Setter<string>
  setMelody: Setter<readonly TimedNote[]>
  dispose: () => void
}

type Notify = (
  message: string,
  type: 'info' | 'success' | 'warning' | 'error',
  options: { channel: string },
) => void

interface MountOptions {
  melody?: readonly TimedNote[]
  /** Runs as Pitch Studio's analysis would; null when it cannot run here. */
  detectMelody?: (
    setMelody: Setter<readonly TimedNote[]>,
  ) => Promise<PitchAnalysisOutcome> | null
  notify?: Notify
  dismiss?: (channel: string) => void
  /** The song is still loading: its melody can be read once it has. */
  melodyLoading?: () => boolean
}

const FOUND: PitchAnalysisOutcome = { ok: true }

const MEASURED_TAKE: VoiceprintRecord = {
  id: 'take',
  takenAt: '2026-09-20',
  twin: null,
  source: 'mirror',
  summary: {
    lowMidi: 45,
    highMidi: 67,
    semitones: 22,
    accuracy: null,
    steadiness: null,
  },
}

/** Lets the stored range's read (voiceprints, then Settings) come back. */
const rangeRead = () =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, 0)
  })

function mount(
  sessionId: string,
  queueEntry: QueueEntry | null = null,
  playlistId: string | null = queueEntry === null ? null : 'pl-1',
  options: MountOptions = {},
): Harness {
  return createRoot((dispose) => {
    const [session, setSessionId] = createSignal(sessionId)
    const [current, setCurrent] = createSignal<QueueEntry | null>(queueEntry)
    const [melody, setMelody] = createSignal<readonly TimedNote[]>(
      options.melody ?? MELODY,
    )
    const detect = options.detectMelody
    fakes.onEntryWrite = (itemId, keyShift) =>
      setCurrent((e) =>
        e !== null && e.itemId === itemId ? { ...e, keyShift } : e,
      )
    const controller = useStemMixerKeyController({
      sessionId: session,
      queueEntry: current,
      playlistId: () => playlistId,
      melody,
      detectMelody: detect === undefined ? undefined : () => detect(setMelody),
      notify: options.notify,
      dismiss: options.dismiss,
      melodyLoading: options.melodyLoading,
    })
    return { controller, setSessionId, setMelody, dispose }
  })
}

let harness: Harness | null = null
const start = (...args: Parameters<typeof mount>) => {
  harness = mount(...args)
  return harness.controller
}

beforeEach(() => {
  localStorage.clear()
  resetNotifications()
  fakes.takes = []
  fakes.entryWrites = []
})

afterEach(() => {
  harness?.dispose()
  harness = null
})

describe('which key a song opens in', () => {
  it('takes the playlist entry’s key over the song’s own', () => {
    const song = freshSong()
    setSongKeyShift(song, -2)

    const controller = start(song, entry({ sessionId: song, keyShift: 3 }))

    expect(controller.keyShift()).toBe(3)
  })

  it('takes the song’s own key when the entry has none', () => {
    const song = freshSong()
    setSongKeyShift(song, -2)

    const controller = start(
      song,
      entry({ sessionId: song, itemKind: 'group' }),
    )

    expect(controller.keyShift()).toBe(-2)
  })

  it('opens in the original key when nothing was remembered', () => {
    expect(start(freshSong()).keyShift()).toBe(0)
  })

  it('follows the next song to its own key', () => {
    const first = freshSong()
    const second = freshSong()
    setSongKeyShift(second, 4)
    const controller = start(first)

    harness?.setSessionId(second)

    expect(controller.keyShift()).toBe(4)
  })
})

describe('where a change is remembered', () => {
  it('writes a single-song entry’s key back to that entry', () => {
    const song = freshSong()
    const controller = start(song, entry({ sessionId: song, itemId: 'turn-7' }))

    controller.setKeyShift(2)

    expect(fakes.entryWrites).toEqual([['pl-1', 'turn-7', 2]])
    expect(controller.keyShift()).toBe(2)
    expect(songKeyShift(song)).toBeUndefined()
  })

  it('writes to the song itself during a group entry with no key of its own', () => {
    const song = freshSong()
    const controller = start(
      song,
      entry({ sessionId: song, itemKind: 'group' }),
    )

    controller.setKeyShift(-3)

    expect(fakes.entryWrites).toEqual([])
    expect(songKeyShift(song)).toBe(-3)
    expect(controller.keyShift()).toBe(-3)
  })

  it('writes to a group entry that already carries a key', () => {
    const song = freshSong()
    const controller = start(
      song,
      entry({ sessionId: song, itemKind: 'group', keyShift: 1 }),
    )

    controller.setKeyShift(2)

    expect(fakes.entryWrites).toEqual([['pl-1', 'item-1', 2]])
    expect(controller.keyShift()).toBe(2)
  })

  it('writes to the song outside a playlist, clamped to ±6', () => {
    const song = freshSong()
    const controller = start(song)

    controller.setKeyShift(9)

    expect(songKeyShift(song)).toBe(6)
    expect(controller.keyShift()).toBe(6)
  })
})

describe('find my key', () => {
  it('asks for a voice type when no range is known, then applies the fit', async () => {
    const controller = start(freshSong())
    await rangeRead()

    expect(controller.rangeKnown()).toBe(false)
    expect(controller.findMyKey()).toBe('needs-range')
    expect(controller.keyShift()).toBe(0)

    controller.applyVoiceType('bass')

    expect(controller.rangeKnown()).toBe(true)
    const suggested = controller.suggestion()?.keyShift
    expect(suggested).toBeLessThan(0)
    expect(controller.keyShift()).toBe(suggested)
  })

  it('applies the fit for a measured range straight away', async () => {
    fakes.takes = [
      {
        id: 'take',
        takenAt: '2026-09-20',
        twin: null,
        source: 'mirror',
        summary: {
          lowMidi: 45,
          highMidi: 67,
          semitones: 22,
          accuracy: null,
          steadiness: null,
        },
      },
    ]
    const controller = start(freshSong())

    await vi.waitFor(() => expect(controller.rangeKnown()).toBe(true))

    expect(controller.findMyKey()).toBe('applied')
    expect(controller.keyShift()).toBe(controller.suggestion()?.keyShift)
    expect(controller.keyShift()).not.toBe(0)
  })

  it('reads a range measured in another tab once this one is shown again', async () => {
    const controller = start(freshSong())
    await rangeRead()
    expect(controller.findMyKey()).toBe('needs-range')

    fakes.takes = [
      {
        id: 'measured-meanwhile',
        takenAt: '2026-09-23',
        twin: null,
        source: 'mirror',
        summary: {
          lowMidi: 45,
          highMidi: 67,
          semitones: 22,
          accuracy: null,
          steadiness: null,
        },
      },
    ]
    const visibility = vi
      .spyOn(document, 'visibilityState', 'get')
      .mockReturnValue('visible')
    document.dispatchEvent(new Event('visibilitychange'))

    await vi.waitFor(() => expect(controller.rangeKnown()).toBe(true))
    expect(controller.findMyKey()).toBe('applied')
    visibility.mockRestore()
  })

  it('opens the voice-type picker for a singer with no range, and closes it on a pick', async () => {
    const controller = start(freshSong())
    await rangeRead()

    expect(controller.findMyKey()).toBe('needs-range')
    expect(controller.voiceTypePickerOpen()).toBe(true)

    expect(controller.applyVoiceType('bass')).toBe('applied')
    expect(controller.voiceTypePickerOpen()).toBe(false)
  })

  it('detects the melody first when there is none, then applies the fit and says so', async () => {
    const notify = vi.fn<Notify>()
    // The analysis lands its notes later, as the real one does.
    const detectMelody = vi.fn((setMelody: Setter<readonly TimedNote[]>) =>
      Promise.resolve().then(() => {
        setMelody(MELODY)
        return FOUND
      }),
    )
    harness = mount(freshSong(), null, null, {
      melody: [],
      detectMelody,
      notify,
    })
    const controller = harness.controller

    expect(controller.applyVoiceType('bass')).toBe('detecting')
    expect(controller.findMyKey()).toBe('detecting')
    expect(detectMelody).toHaveBeenCalledTimes(1)

    await vi.waitFor(() => expect(controller.keyShift()).not.toBe(0))
    expect(controller.keyShift()).toBe(controller.suggestion()?.keyShift)
    expect(notify).toHaveBeenCalledWith(
      `Key ${String(controller.keyShift()).replace('-', '\u2212')} fits your voice.`,
      'success',
      { channel: 'stem-mixer-find-my-key' },
    )
  })

  it('keeps the key when no melody turns up, and says so', async () => {
    const notify = vi.fn<Notify>()
    harness = mount(freshSong(), null, null, {
      melody: [],
      detectMelody: () => Promise.resolve(FOUND),
      notify,
    })
    const controller = harness.controller
    controller.setKeyShift(2)

    expect(controller.applyVoiceType('tenor')).toBe('detecting')

    await vi.waitFor(() => expect(notify).toHaveBeenCalledTimes(1))
    expect(notify.mock.calls[0][1]).toBe('warning')
    expect(controller.keyShift()).toBe(2)
  })

  it('shows only the error the analysis met when it fails', async () => {
    const notify = vi.fn<Notify>()
    harness = mount(freshSong(), null, null, {
      melody: [],
      detectMelody: () =>
        Promise.resolve({
          ok: false,
          message: 'The vocal could not be read',
          shown: false,
        }),
      notify,
    })
    const controller = harness.controller
    controller.setKeyShift(2)

    expect(controller.applyVoiceType('tenor')).toBe('detecting')

    await vi.waitFor(() => expect(notify).toHaveBeenCalled())
    expect(notify.mock.calls).toEqual([
      [
        'The vocal could not be read',
        'error',
        { channel: 'stem-mixer-find-my-key' },
      ],
    ])
    expect(controller.keyShift()).toBe(2)
  })

  it('adds nothing to an error the analysis has shown itself', async () => {
    const notify = vi.fn<Notify>()
    const dismiss = vi.fn<(channel: string) => void>()
    harness = mount(freshSong(), null, null, {
      melody: [],
      detectMelody: () =>
        Promise.resolve({
          ok: false,
          message: 'The vocal could not be read',
          shown: true,
        }),
      notify,
      dismiss,
    })

    harness.controller.applyVoiceType('tenor')

    await vi.waitFor(() => expect(dismiss).toHaveBeenCalled())
    expect(dismiss.mock.calls).toEqual([['stem-mixer-find-my-key']])
    expect(notify).not.toHaveBeenCalled()
  })

  it('offers another voice when the song already sits at the key that fits', () => {
    const controller = start(freshSong())
    expect(controller.applyVoiceType('bass')).toBe('applied')
    const fitted = controller.keyShift()
    expect(controller.voiceTypePickerOpen()).toBe(false)

    expect(controller.findMyKey()).toBe('other-voice')
    expect(controller.keyShift()).toBe(fitted)
    expect(controller.voiceTypePickerOpen()).toBe(true)
    expect(controller.voiceTypePickerFit()).toBe(fitted)
    expect(controller.pickedVoiceType()).toBe('bass')
  })

  it('moves to the fit of another voice picked from there', () => {
    const controller = start(freshSong())
    controller.applyVoiceType('bass')
    const bass = controller.keyShift()
    controller.findMyKey()

    expect(controller.applyVoiceType('soprano')).toBe('applied')
    expect(controller.keyShift()).not.toBe(bass)
    expect(controller.pickedVoiceType()).toBe('soprano')
    expect(controller.voiceTypePickerOpen()).toBe(false)
  })

  it('takes the song back to its own key from there', () => {
    const controller = start(freshSong())
    controller.applyVoiceType('bass')
    controller.findMyKey()

    controller.backToOriginalKey()

    expect(controller.keyShift()).toBe(0)
    expect(controller.voiceTypePickerOpen()).toBe(false)
  })

  it('asks for a first voice with no key that fits yet', async () => {
    const controller = start(freshSong())
    await rangeRead()

    expect(controller.findMyKey()).toBe('needs-range')
    expect(controller.voiceTypePickerOpen()).toBe(true)
    expect(controller.voiceTypePickerFit()).toBeNull()
    expect(controller.pickedVoiceType()).toBeNull()
  })

  it('names no picked voice for a range measured in Voice Mirror', async () => {
    fakes.takes = [MEASURED_TAKE]
    const controller = start(freshSong())
    await rangeRead()

    controller.findMyKey()
    expect(controller.findMyKey()).toBe('other-voice')
    expect(controller.pickedVoiceType()).toBeNull()
  })

  it('waits for the stored range instead of asking for one the singer has', async () => {
    fakes.takes = [MEASURED_TAKE]
    const controller = start(freshSong())

    expect(controller.findMyKey()).toBe('reading-range')
    expect(controller.voiceTypePickerOpen()).toBe(false)

    await vi.waitFor(() => expect(controller.keyShift()).not.toBe(0))
    expect(controller.keyShift()).toBe(controller.suggestion()?.keyShift)
    expect(controller.voiceTypePickerOpen()).toBe(false)
  })

  it('asks for a voice type once the read has found none', async () => {
    const controller = start(freshSong())

    expect(controller.findMyKey()).toBe('reading-range')
    expect(controller.voiceTypePickerOpen()).toBe(false)

    await vi.waitFor(() => expect(controller.voiceTypePickerOpen()).toBe(true))
  })

  it('says what it went on to do once the range is read', async () => {
    fakes.takes = [MEASURED_TAKE]
    const notify = vi.fn<Notify>()
    harness = mount(freshSong(), null, null, {
      melody: [],
      detectMelody: () => null,
      notify,
    })

    expect(harness.controller.findMyKey()).toBe('reading-range')

    await vi.waitFor(() => expect(notify).toHaveBeenCalled())
    expect(notify.mock.calls).toEqual([
      [
        "Find my key needs the song's melody, and it cannot be found on this device. Set the key with − and + instead.",
        'info',
        { channel: 'stem-mixer-find-my-key' },
      ],
    ])
  })

  it('cannot fit where the melody cannot be detected', () => {
    harness = mount(freshSong(), null, null, {
      melody: [],
      detectMelody: () => null,
    })

    expect(harness.controller.applyVoiceType('alto')).toBe('no-melody')
    expect(harness.controller.keyShift()).toBe(0)
  })

  // Pressed while the song loads, the melody is not there yet, though it
  // may well be found once the song has loaded: "cannot be found on this
  // device" was not true.
  it('says the song is still loading, and only once it has loaded that its melody cannot be found', () => {
    const [loading, setLoading] = createSignal(true)
    harness = mount(freshSong(), null, null, {
      melody: [],
      detectMelody: () => null,
      melodyLoading: loading,
    })

    const whileLoading = harness.controller.applyVoiceType('alto')
    setLoading(false)

    expect([whileLoading, harness.controller.findMyKey()]).toEqual([
      'loading',
      'no-melody',
    ])
  })

  it('is finding while the melody is detected, and stops once it lands', async () => {
    let land: (outcome: PitchAnalysisOutcome) => void = () => {}
    harness = mount(freshSong(), null, null, {
      melody: [],
      detectMelody: (setMelody) =>
        new Promise<PitchAnalysisOutcome>((resolve) => {
          land = (outcome) => {
            setMelody(MELODY)
            resolve(outcome)
          }
        }),
    })
    const controller = harness.controller
    expect(controller.finding()).toBe(false)

    expect(controller.applyVoiceType('bass')).toBe('detecting')
    expect(controller.finding()).toBe(true)

    land(FOUND)
    await vi.waitFor(() => expect(controller.finding()).toBe(false))
    expect(controller.keyShift()).toBe(controller.suggestion()?.keyShift)
  })

  /** A song whose melody is found only when the test lands it. */
  function mountDetecting(sessionId = freshSong(), notify?: Notify) {
    let land: () => void = () => {}
    harness = mount(sessionId, null, null, {
      melody: [],
      notify,
      detectMelody: (setMelody) =>
        new Promise<PitchAnalysisOutcome>((resolve) => {
          land = () => {
            setMelody(MELODY)
            resolve(FOUND)
          }
        }),
    })
    return { controller: harness.controller, land: () => land() }
  }

  const KEPT = 'You moved the key meanwhile, so it stays where you put it.'
  const CHANNEL = { channel: 'stem-mixer-find-my-key' }

  // A key the singer moves while Find my key still waits, for the melody or
  // for the stored range, is theirs: the fit lands later and must not undo
  // it. The fit is said instead, and Find my key, pressed again, moves to it.
  it('keeps a key the singer moved while the melody was found, and says the fit', async () => {
    const notify = vi.fn<Notify>()
    const { controller, land } = mountDetecting(freshSong(), notify)

    controller.applyVoiceType('bass')
    controller.setKeyShift(2)
    land()
    await vi.waitFor(() => expect(controller.finding()).toBe(false))
    const fit = controller.suggestion()?.keyShift ?? 0

    expect([fit === 2, controller.keyShift()]).toEqual([false, 2])
    expect(notify).toHaveBeenLastCalledWith(
      `Key ${formatKeyShift(fit)} fits your voice. ${KEPT}`,
      'info',
      CHANNEL,
    )
  })

  it('keeps a key the singer moved while the stored range was read, and says the fit', async () => {
    fakes.takes = [MEASURED_TAKE]
    const notify = vi.fn<Notify>()
    const controller = start(freshSong(), null, null, { notify })

    const asked = controller.findMyKey()
    controller.setKeyShift(2)
    await rangeRead()
    const fit = controller.suggestion()?.keyShift ?? 0

    expect([asked, fit === 2, controller.keyShift()]).toEqual([
      'reading-range',
      false,
      2,
    ])
    expect(notify).toHaveBeenLastCalledWith(
      `Key ${formatKeyShift(fit)} fits your voice. ${KEPT}`,
      'info',
      CHANNEL,
    )
  })

  it("names the song's own key when that is the fit the singer moved away from", async () => {
    const notify = vi.fn<Notify>()
    const { controller, land } = mountDetecting(freshSong(), notify)

    controller.applyVoiceType('tenor')
    controller.setKeyShift(2)
    land()
    await vi.waitFor(() => expect(controller.finding()).toBe(false))

    expect([controller.suggestion()?.keyShift, controller.keyShift()]).toEqual([
      0, 2,
    ])
    expect(notify).toHaveBeenLastCalledWith(
      `The song's own key fits your voice. ${KEPT}`,
      'info',
      CHANNEL,
    )
  })

  it('applies the fit when Find my key is pressed again after the key moved', async () => {
    const { controller, land } = mountDetecting()

    controller.applyVoiceType('bass')
    controller.setKeyShift(2)
    expect(controller.findMyKey()).toBe('detecting')
    land()
    await vi.waitFor(() => expect(controller.finding()).toBe(false))

    expect(controller.keyShift()).toBe(controller.suggestion()?.keyShift)
  })

  // The key a fit is measured against is the one the singer had when they
  // asked, not 0: a song that opened in another key and was left alone still
  // moves to its fit.
  it('applies the fit to a song that opened in another key and was left alone', async () => {
    const song = freshSong()
    setSongKeyShift(song, 1)
    const { controller, land } = mountDetecting(song)

    controller.applyVoiceType('bass')
    land()
    await vi.waitFor(() => expect(controller.finding()).toBe(false))
    const fit = controller.suggestion()?.keyShift

    expect([fit === 1, controller.keyShift() === fit]).toEqual([false, true])
  })

  it('stops finding when the detection fails', async () => {
    let fail: () => void = () => {}
    harness = mount(freshSong(), null, null, {
      melody: [],
      detectMelody: () =>
        new Promise<PitchAnalysisOutcome>((_resolve, reject) => {
          fail = () => reject(new Error('worker died'))
        }),
    })
    const controller = harness.controller

    controller.applyVoiceType('bass')
    expect(controller.finding()).toBe(true)

    fail()
    await vi.waitFor(() => expect(controller.finding()).toBe(false))
  })

  it('is finding while a find waits for the stored range', async () => {
    fakes.takes = [MEASURED_TAKE]
    const controller = start(freshSong())

    expect(controller.findMyKey()).toBe('reading-range')
    expect(controller.finding()).toBe(true)

    await vi.waitFor(() => expect(controller.finding()).toBe(false))
    expect(controller.keyShift()).toBe(controller.suggestion()?.keyShift)
  })

  it('stops finding when a voice type picked meanwhile answers the find', async () => {
    fakes.takes = [MEASURED_TAKE]
    const controller = start(freshSong())
    expect(controller.findMyKey()).toBe('reading-range')

    expect(controller.applyVoiceType('bass')).toBe('applied')

    expect(controller.finding()).toBe(false)
    await rangeRead()
    expect(controller.finding()).toBe(false)
  })

  it('says so when there is no melody to fit yet', () => {
    const controller = start(freshSong())
    controller.applyVoiceType('tenor')
    harness?.setMelody([])
    controller.setKeyShift(1)

    expect(controller.findMyKey()).toBe('no-melody')
    expect(controller.keyShift()).toBe(1)
  })
})

describe('what the mixer shows', () => {
  const NOTES = [{ midi: 60 }, { midi: 64 }]
  const READINGS = [{ frequency: 440, noteName: 'A', octave: 4 }]
  const WORDS = [
    { midi: 64, noteName: 'E4' },
    { midi: null, noteName: null },
  ]

  function mountView() {
    return createRoot((dispose) => {
      const [keyShift, setKey] = createSignal(0)
      const [heard, setHeard] = createSignal(0)
      const [available, setAvailable] = createSignal(true)
      const [editMode, setEditMode] = createSignal(false)
      const [detected, setDetected] = createSignal<{
        keyName: string
        scaleType: string
      } | null>(null)
      const fit = {
        next: 'applied' as FindMyKeyResult,
        picked: [] as VocalRangePreset[],
      }
      const notices: Array<[string, string]> = []
      const view = useStemMixerKeyView({
        key: {
          keyShift,
          setKeyShift: (value) => setKey(value),
          suggestion: () => null,
          findMyKey: () => fit.next,
          finding: () => false,
          applyVoiceType: (preset) => {
            fit.picked.push(preset)
            return fit.next
          },
        },
        heardShift: heard,
        engineAvailable: available,
        editMode,
        detectedKey: detected,
        notify: (message, type, options) => {
          expect(options).toEqual({ channel: 'stem-mixer-find-my-key' })
          notices.push([message, type])
        },
      })
      return {
        view,
        notes: view.createShownNotes(() => NOTES),
        readings: view.createShownReadings(() => READINGS),
        words: view.createShownWords(() => WORDS),
        setHeard,
        setAvailable,
        setEditMode,
        setDetected,
        fit,
        notices,
        dispose,
      }
    })
  }

  let mounted: ReturnType<typeof mountView> | null = null
  const startView = () => (mounted = mountView())
  afterEach(() => {
    mounted?.dispose()
    mounted = null
  })

  it('moves the notes into the key being heard, and back', () => {
    const shown = startView()
    expect(shown.notes()).toBe(NOTES)

    shown.setHeard(2)
    expect(shown.notes().map((note) => note.midi)).toEqual([62, 66])

    shown.setHeard(0)
    expect(shown.notes()).toBe(NOTES)
  })

  it('moves the offline contour and the word glyphs with them', () => {
    const shown = startView()

    shown.setHeard(2)

    const [reading] = shown.readings()
    expect(reading.frequency).toBeCloseTo(493.88, 1)
    expect([reading.noteName, reading.octave]).toEqual(['B', 4])
    expect(shown.words()).toEqual([
      { midi: 66, noteName: 'F#4' },
      { midi: null, noteName: null },
    ])
  })

  it('names the key being heard', () => {
    const shown = startView()
    const { binding } = shown.view
    expect(binding.keyLabel()).toBeUndefined()

    shown.setDetected({ keyName: 'G', scaleType: 'major' })
    binding.onChange(2)
    shown.setHeard(2)
    expect(binding.value()).toBe(2)
    expect(binding.heard()).toBe(2)
    expect(binding.keyLabel()).toBe('A major')

    shown.setDetected({ keyName: 'A', scaleType: 'natural-minor' })
    binding.onChange(-2)
    shown.setHeard(-2)
    expect(binding.keyLabel()).toBe('G minor')
  })

  it('names the song’s own key while Pitch Studio plays it, or there is no engine', () => {
    const shown = startView()
    const { binding } = shown.view
    shown.setDetected({ keyName: 'G', scaleType: 'major' })
    binding.onChange(2)

    // Heard is 0 in both: the stepper keeps the singer’s +2 for later.
    shown.setHeard(0)

    expect(binding.keyLabel()).toBe('G major')
    expect(binding.value()).toBe(2)
    expect(binding.heard()).toBe(0)
  })

  it('spells the key the way it is written, flats and all', () => {
    const shown = startView()
    const { binding } = shown.view

    shown.setDetected({ keyName: 'D', scaleType: 'major' })
    shown.setHeard(-4)
    expect(binding.keyLabel()).toBe('B♭ major')

    shown.setDetected({ keyName: 'E', scaleType: 'natural-minor' })
    shown.setHeard(-1)
    expect(binding.keyLabel()).toBe('E♭ minor')
    shown.setHeard(4)
    expect(binding.keyLabel()).toBe('G# minor')
  })

  it('says why the key cannot change right now', () => {
    const shown = startView()
    const { binding } = shown.view
    expect(binding.disabledReason()).toBeUndefined()

    shown.setEditMode(true)
    expect(binding.disabledReason()).toBe(
      'Pitch Studio plays the song in its own key',
    )

    shown.setAvailable(false)
    expect(binding.disabledReason()).toBe(
      'Changing the key is not available right now',
    )
  })

  it('says so when find my key has to find the melody first, or cannot', () => {
    const shown = startView()
    const results: FindMyKeyResult[] = [
      'detecting',
      'no-melody',
      'loading',
      'applied',
      'needs-range',
      'reading-range',
    ]

    for (const result of results) {
      shown.fit.next = result
      shown.view.binding.onFindKey()
    }

    expect(shown.notices).toEqual([
      ['Finding the melody first. This takes a moment.', 'info'],
      [
        "Find my key needs the song's melody, and it cannot be found on this device. Set the key with − and + instead.",
        'info',
      ],
      [
        'The song is still loading. Press Find my key again once it plays.',
        'info',
      ],
    ])
  })

  it('says so when the song already suits the singer', () => {
    const shown = startView()
    shown.fit.next = 'unchanged'

    shown.view.binding.onFindKey()
    shown.view.binding.onChange(2)
    shown.view.binding.onFindKey()

    expect(shown.notices).toEqual([
      ["The song's own key already fits your voice.", 'info'],
      ['Key +2 already fits your voice.', 'info'],
    ])
  })

  it('leaves the voice picker to say it when it offers another voice', () => {
    const shown = startView()
    shown.fit.next = 'other-voice'

    shown.view.binding.onFindKey()

    expect(shown.notices).toEqual([])
  })

  it('fits a picked voice type the way find my key does', () => {
    const shown = startView()
    shown.fit.next = 'detecting'

    shown.view.pickVoiceType('tenor')

    expect(shown.fit.picked).toEqual(['tenor'])
    expect(shown.notices).toEqual([
      ['Finding the melody first. This takes a moment.', 'info'],
    ])
  })
})

describe('find my key, as the singer sees it', () => {
  it('keeps one notice on screen: the outcome replaces the wait', async () => {
    const shown = createRoot((dispose) => {
      const [melody, setMelody] = createSignal<readonly TimedNote[]>([])
      const controller = useStemMixerKeyController({
        sessionId: () => 'one-notice',
        queueEntry: () => null,
        playlistId: () => null,
        melody,
        detectMelody: () =>
          Promise.resolve().then(() => {
            setMelody(MELODY)
            return FOUND
          }),
        notify: showNotification,
        dismiss: removeNotificationsByChannel,
      })
      const view = useStemMixerKeyView({
        key: controller,
        heardShift: () => 0,
        engineAvailable: () => true,
        editMode: () => false,
        detectedKey: () => null,
        notify: showNotification,
      })
      return { controller, view, dispose }
    })

    shown.view.pickVoiceType('bass')
    expect(notifications().map((note) => note.message)).toEqual([
      'Finding the melody first. This takes a moment.',
    ])

    await vi.waitFor(() => expect(shown.controller.keyShift()).not.toBe(0))
    expect(notifications().map((note) => note.message)).toEqual([
      `Key ${String(shown.controller.keyShift()).replace('-', '\u2212')} fits your voice.`,
    ])
    shown.dispose()
  })
})

describe('find my key, on the phone stage', () => {
  // The phone's key sheet covers the bottom of the screen, where toasts
  // sit on a phone: "Finding the melody" and "Key −4 fits your voice." were
  // toasts over the sheet the singer had just used. While the sheet is
  // open, they are a line inside it.
  function mountRouted() {
    return createRoot((dispose) => {
      const notices = createFindMyKeyNotices({
        show: showNotification,
        remove: removeNotificationsByChannel,
      })
      const [melody, setMelody] = createSignal<readonly TimedNote[]>([])
      const song = freshSong()
      const controller = useStemMixerKeyController({
        sessionId: () => song,
        queueEntry: () => null,
        playlistId: () => null,
        melody,
        detectMelody: () =>
          Promise.resolve().then(() => {
            setMelody(MELODY)
            return FOUND
          }),
        notify: notices.notify,
        dismiss: notices.dismiss,
      })
      const view = useStemMixerKeyView({
        key: controller,
        heardShift: () => 0,
        engineAvailable: () => true,
        editMode: () => false,
        detectedKey: () => null,
        notify: notices.notify,
      })
      return { controller, view, notices, dispose }
    })
  }
  const toasts = () => notifications().map((note) => note.message)
  const fits = (shift: number) =>
    `Key ${String(shift).replace('-', '\u2212')} fits your voice.`

  it('says the wait and the fit in the sheet while it is open, with no toast', async () => {
    const shown = mountRouted()
    shown.notices.hold(true)

    shown.view.pickVoiceType('bass')
    const waiting = [shown.notices.notice()?.message, toasts()]
    await vi.waitFor(() => expect(shown.controller.keyShift()).not.toBe(0))

    expect([waiting, [shown.notices.notice(), toasts()]]).toEqual([
      ['Finding the melody first. This takes a moment.', []],
      [{ message: fits(shown.controller.keyShift()), tone: 'success' }, []],
    ])
    shown.dispose()
  })

  it('goes back to toasts once the sheet shuts, and forgets the line', async () => {
    const shown = mountRouted()
    shown.notices.hold(true)
    shown.view.pickVoiceType('bass')
    await vi.waitFor(() => expect(shown.controller.keyShift()).not.toBe(0))

    shown.notices.hold(false)
    const shut = shown.notices.notice()
    // The same voice again: nothing moves, and it says so.
    shown.view.pickVoiceType('bass')

    expect([shut, toasts()]).toEqual([
      null,
      [
        `Key ${String(shown.controller.keyShift()).replace('-', '\u2212')} already fits your voice.`,
      ],
    ])
    shown.dispose()
  })

  it('forgets the line once the singer moves the key by hand', async () => {
    const shown = mountRouted()
    shown.notices.hold(true)
    shown.view.pickVoiceType('bass')
    await vi.waitFor(() => expect(shown.controller.keyShift()).not.toBe(0))
    // The same voice again, so the line says that this key fits already.
    shown.view.pickVoiceType('bass')
    const fit = shown.controller.keyShift()
    const said = shown.notices.notice()?.message

    shown.view.binding.onChange(fit + 1)

    expect([said, shown.controller.keyShift(), shown.notices.notice()]).toEqual(
      [
        `Key ${String(fit).replace('-', '\u2212')} already fits your voice.`,
        fit + 1,
        null,
      ],
    )
    shown.dispose()
  })

  it('forgets it on the way back to the song’s own key as well', async () => {
    const shown = mountRouted()
    shown.notices.hold(true)
    shown.view.pickVoiceType('bass')
    await vi.waitFor(() => expect(shown.controller.keyShift()).not.toBe(0))
    const said = shown.notices.notice()?.message
    const fit = shown.controller.keyShift()

    shown.controller.backToOriginalKey()

    expect([said, shown.controller.keyShift(), shown.notices.notice()]).toEqual(
      [fits(fit), 0, null],
    )
    shown.dispose()
  })

  it('takes a toast down with the key it was about', async () => {
    const shown = mountRouted()
    shown.view.pickVoiceType('bass')
    await vi.waitFor(() => expect(shown.controller.keyShift()).not.toBe(0))
    const fit = shown.controller.keyShift()
    const before = toasts()

    shown.view.binding.onChange(fit + 1)

    expect([before, toasts()]).toEqual([[fits(fit)], []])
    shown.dispose()
  })

  it('goes on saying that it looks for the melody while the singer moves the key', () => {
    const shown = mountRouted()
    shown.notices.hold(true)
    shown.view.pickVoiceType('bass')

    shown.view.binding.onChange(2)

    expect([
      shown.controller.finding(),
      shown.notices.notice()?.message,
    ]).toEqual([true, 'Finding the melody first. This takes a moment.'])
    shown.dispose()
  })

  it('takes a toast already up off the sheet as it opens', () => {
    const shown = mountRouted()
    shown.notices.notify(
      'Finding the melody first. This takes a moment.',
      'info',
      {
        channel: 'stem-mixer-find-my-key',
      },
    )
    const before = toasts()

    shown.notices.hold(true)

    expect([before, toasts()]).toEqual([
      ['Finding the melody first. This takes a moment.'],
      [],
    ])
    shown.dispose()
  })
})

describe('songMelody', () => {
  const GUIDE = [{ midi: 40, tickOn: 0, tickOff: 480 }]

  it('fits the sung notes when Pitch Studio has them', () => {
    expect(
      songMelody([{ midi: 60, startBeat: 1, endBeat: 1.5 }], GUIDE),
    ).toEqual([{ midi: 60, startTime: 1, endTime: 1.5 }])
  })

  it('falls back to the MIDI guide', () => {
    expect(songMelody([], GUIDE)).toEqual([
      { midi: 40, startTime: 0, endTime: 480 },
    ])
  })
})
