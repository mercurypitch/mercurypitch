// ============================================================
// Stem mixer key controller — the karaoke key, remembered
// ============================================================
//
// Owns the singer's key for the song on stage.
//
// Which key a song opens in: the current playlist entry's key, else the key
// the song itself was last moved to, else the original key.
//
// Where a change goes: back to whichever of those is in effect — the entry
// when it already carries a key or is a single-song entry, otherwise the
// song. So one singer's key for a whole group entry stays with that entry,
// and a song moved outside any entry keeps its own key.
//
// "Find my key" fits the melody to the singer's range (see singer-range.ts).
// A suggestion is only ever applied when asked for. With no range yet it
// opens the voice-type picker; with no melody yet it runs Pitch Studio's
// detection once and fits when that is done. Asked again with the song
// already at the fit, it opens the picker too, saying so: the singer who
// asks twice wants another answer, and the picker offers the other voices
// and the song's own key rather than "already fits" and nothing to do. Asked before the stored range
// has been read, it waits for the read rather than asking the singer for a
// range they have. The range is read again whenever the tab is shown, so one
// measured in Voice Mirror's own tab counts as soon as the singer comes back.
//
// What it says goes on one channel, so each notice replaces the last: "finding
// the melody first" gives way to the outcome, and the singer is left with one
// message. A failed detection says only what went wrong. Once the singer moves
// the key by hand the outcome goes too: it was about the key they had. "Finding
// the melody first" stays, since that goes on.
//
// useStemMixerKeyView is what the mixer shows of it. The notes, the MIDI
// track, the offline contour and the word glyphs move with the key being
// heard, which is 0 in Pitch Studio (it edits the song's own notes) and 0
// without the engine. The live reference contour needs none of this: it is
// detected from the audio, which has already moved.

import type { Accessor } from 'solid-js'
import { createMemo, createSignal, onCleanup, untrack } from 'solid-js'
import { KEY_SHIFT } from '@/components/key-shift/key-shift.messages'
import type { KeyShiftBinding, KeyShiftNotice, } from '@/components/key-shift/KeyShiftControl'
import { clampKeyShift, formatKeyShift, transposeKeyName, transposeNamedNotes, transposeNotes, transposePitchReadings, } from '@/lib/key-shift/key-shift'
import type { KeySuggestion, TimedNote } from '@/lib/key-shift/key-suggest'
import { suggestKeyShift } from '@/lib/key-shift/key-suggest'
import { setSongKeyShift, songKeyShift } from '@/stores/karaoke-key-store'
import type { QueueEntry } from '@/stores/karaoke-playlist-store'
import { setItemKeyShift } from '@/stores/karaoke-playlist-store'
import type { VocalRangePreset } from '@/stores/settings-store'
import { setVocalRangePreset, vocalRangePreset } from '@/stores/settings-store'
import type { ResolvedSingerRange } from './singer-range'
import { resolveSingerRange, voiceTypeRange } from './singer-range'
import type { PitchAnalysisOutcome } from './useStemMixerPitchAnalysisController'

/**
 * 'unchanged': the song is in the key that fits already, so nothing moved
 *   (a voice picked in the picker; a find asked again says 'other-voice').
 * 'other-voice': the song already sat at the fit, so the picker opened to
 *   try another voice, or go back to the song's own key.
 * 'reading-range': the stored range is still being read; the find follows.
 * 'detecting': the melody is being found first; the fit follows on its own.
 * 'no-melody': there is none and it cannot be detected here.
 * 'loading': there is none yet, and the song is still loading; it may be
 * found once the song has loaded.
 */
export type FindMyKeyResult =
  | 'applied'
  | 'unchanged'
  | 'other-voice'
  | 'needs-range'
  | 'reading-range'
  | 'detecting'
  | 'no-melody'
  | 'loading'

/** Every "find my key" notice goes here, so each one replaces the last. */
export const FIND_MY_KEY_CHANNEL = 'stem-mixer-find-my-key'

type NoticeType = 'info' | 'success' | 'warning' | 'error'

type Notify = (
  message: string,
  type: NoticeType,
  options: { channel: string },
) => void

/**
 * Where "find my key" speaks. A toast, except while a sheet holds its
 * notices: the phone stage's key sheet covers the bottom of the screen,
 * where a phone's toasts sit, so the wait and the fit landed on top of the
 * sheet the singer had just used. Held, they are a line inside it, and a
 * toast already up is taken down. Shut, the line is forgotten.
 */
export function createFindMyKeyNotices(toast: {
  show: Notify
  remove: (channel: string) => void
}) {
  const [notice, setNotice] = createSignal<KeyShiftNotice | null>(null)
  let held = false
  const notify: Notify = (message, type, options) => {
    if (held && options.channel === FIND_MY_KEY_CHANNEL) {
      setNotice({ message, tone: type })
      return
    }
    toast.show(message, type, options)
  }
  const dismiss = (channel: string): void => {
    if (channel === FIND_MY_KEY_CHANNEL) setNotice(null)
    toast.remove(channel)
  }
  const hold = (next: boolean): void => {
    held = next
    setNotice(null)
    if (next) toast.remove(FIND_MY_KEY_CHANNEL)
  }
  return {
    notify,
    dismiss,
    hold,
    notice: notice as Accessor<KeyShiftNotice | null>,
  }
}

/** What "find my key" says once it has fitted the key. */
function fitMessage(result: 'applied' | 'unchanged', keyShift: number): string {
  const key = formatKeyShift(keyShift)
  if (result === 'applied') return KEY_SHIFT.moved({ key })
  return keyShift === 0 ? KEY_SHIFT.alreadyOwn : KEY_SHIFT.already({ key })
}

/** What "find my key" says when the singer moved the key while it worked. */
function keptMessage(fit: number, keyShift: number): string {
  if (fit === keyShift) return fitMessage('unchanged', keyShift)
  return fit === 0
    ? KEY_SHIFT.keptOwn
    : KEY_SHIFT.kept({ key: formatKeyShift(fit) })
}

/**
 * The notice a result needs; null where the screen says it already: an
 * applied fit moves the stepper, and the picker asks for a range itself.
 */
function findNotice(result: FindMyKeyResult, keyShift: number): string | null {
  if (result === 'detecting') return KEY_SHIFT.finding
  if (result === 'no-melody') return KEY_SHIFT.noMelodyHere
  if (result === 'loading') return KEY_SHIFT.stillLoading
  if (result === 'unchanged') return fitMessage('unchanged', keyShift)
  return null
}

export interface StemMixerKeyController {
  keyShift: Accessor<number>
  /**
   * The singer's own move: clamps to ±6, writes back to the entry or the
   * song, as above, and takes down what "find my key" said of the last key.
   */
  setKeyShift: (keyShift: number) => void
  suggestion: Accessor<KeySuggestion | null>
  rangeKnown: Accessor<boolean>
  findMyKey: () => FindMyKeyResult
  /**
   * A find is under way: the melody is being detected, or the stored range
   * read. The key controls show it, so a second press is not needed.
   */
  finding: Accessor<boolean>
  /** Picks the voice type (Settings' own), then fits as `findMyKey` does. */
  applyVoiceType: (preset: VocalRangePreset) => FindMyKeyResult
  voiceTypePickerOpen: Accessor<boolean>
  /**
   * The key the song already sat at when the picker opened to try another
   * voice; null when it opened to ask for a first one.
   */
  voiceTypePickerFit: Accessor<number | null>
  /** The voice type the range came from; null for a measured range. */
  pickedVoiceType: Accessor<VocalRangePreset | null>
  /** The picker's way out: the song's own key, and the picker shut. */
  backToOriginalKey: () => void
  closeVoiceTypePicker: () => void
}

export interface StemMixerKeyDeps {
  sessionId: () => string
  /** Null outside a playlist. */
  queueEntry: () => QueueEntry | null
  playlistId: () => string | null
  melody: () => readonly TimedNote[]
  /**
   * Finds the melody, saying nothing itself; null when that cannot run here
   * (a streamed vocal).
   */
  detectMelody?: () => Promise<PitchAnalysisOutcome> | null
  /** For the outcome of a detection, which nobody is waiting on. */
  notify?: (
    message: string,
    type: NoticeType,
    options: { channel: string },
  ) => void
  /** Clears a channel: the wait, when the analysis has said why it failed. */
  dismiss?: (channel: string) => void
  /**
   * The song is still loading: no melody can be detected yet, though one
   * may be once it has.
   */
  melodyLoading?: () => boolean
}

export function useStemMixerKeyController(
  deps: StemMixerKeyDeps,
): StemMixerKeyController {
  const [range, setRange] = createSignal<ResolvedSingerRange | null>(null)
  const [pickerOpen, setPickerOpen] = createSignal(false)
  const [pickerFit, setPickerFit] = createSignal<number | null>(null)
  const openPicker = (fit: number | null) => {
    setPickerFit(fit)
    setPickerOpen(true)
  }
  let detecting = false
  // The key as the singer had it when they last asked for a fit. One they
  // move while Find my key still waits, for the stored range or for the
  // melody, is theirs: the fit lands later and must not undo it.
  let keyAtFind = 0
  let disposed = false
  onCleanup(() => {
    disposed = true
  })
  // A pick made while the takes were still being read must win.
  let rangeRequest = 0
  // Until the stored range has been read once, no range means "not read
  // yet", not "none": a find asked for meanwhile waits for the read.
  let rangeRead = false
  let findWaiting = false
  const [finding, setFinding] = createSignal(false)
  const showFinding = () => setFinding(detecting || findWaiting)

  const keyShift = createMemo(() => {
    const entryKey = deps.queueEntry()?.keyShift
    if (entryKey !== undefined) return clampKeyShift(entryKey)
    return songKeyShift(deps.sessionId()) ?? 0
  })

  const setKeyShift = (value: number) => {
    const next = clampKeyShift(value)
    const entry = deps.queueEntry()
    const playlistId = deps.playlistId()
    const entryOwnsKey =
      entry !== null &&
      (entry.keyShift !== undefined || entry.itemKind === 'session')
    if (entry !== null && playlistId !== null && entryOwnsKey) {
      void setItemKeyShift(playlistId, entry.itemId, next)
      return
    }
    setSongKeyShift(deps.sessionId(), next)
  }

  const suggestion = createMemo(() => {
    const resolved = range()
    return resolved === null
      ? null
      : suggestKeyShift(deps.melody(), resolved.range)
  })

  const rangeKnown = () => range() !== null

  const notify = (message: string, type: NoticeType) =>
    deps.notify?.(message, type, { channel: FIND_MY_KEY_CHANNEL })

  /** The singer moves the key: "Key −4 already fits" is about the last one. */
  const moveKey = (value: number) => {
    setKeyShift(value)
    if (!finding()) deps.dismiss?.(FIND_MY_KEY_CHANNEL)
  }

  /** Moves to the fit; null when there is none to move to. */
  const applyFit = (): 'applied' | 'unchanged' | null => {
    const fit = suggestion()
    if (fit === null) return null
    if (fit.keyShift === keyShift()) return 'unchanged'
    setKeyShift(fit.keyShift)
    return 'applied'
  }

  /**
   * For a fit that lands after a wait: true, the fit said and not applied,
   * when the singer has moved the key since asking. Find my key, pressed
   * again, moves to it.
   */
  const keptTheirKey = (): boolean => {
    const fit = suggestion()
    if (fit === null || keyShift() === keyAtFind) return false
    notify(keptMessage(fit.keyShift, keyShift()), 'info')
    return true
  }

  const fitAfterDetection = (outcome: PitchAnalysisOutcome) => {
    detecting = false
    showFinding()
    if (disposed) return
    if (!outcome.ok) {
      // Said once: here, or already by an analysis someone else started.
      if (outcome.shown) deps.dismiss?.(FIND_MY_KEY_CHANNEL)
      else notify(outcome.message, 'error')
      return
    }
    if (keptTheirKey()) return
    const result = applyFit()
    if (result === null) {
      notify(KEY_SHIFT.noMelody, 'warning')
      return
    }
    notify(
      fitMessage(result, keyShift()),
      result === 'applied' ? 'success' : 'info',
    )
  }

  const fitOrDetect = (): FindMyKeyResult => {
    const fitted = applyFit()
    if (fitted !== null) return fitted
    if (detecting) return 'detecting'
    const detection = deps.detectMelody?.() ?? null
    if (detection === null)
      return deps.melodyLoading?.() === true ? 'loading' : 'no-melody'
    detecting = true
    showFinding()
    detection.then(fitAfterDetection, () => {
      detecting = false
      showFinding()
    })
    return 'detecting'
  }

  const findWithRange = (): FindMyKeyResult => {
    if (!rangeKnown()) {
      openPicker(null)
      return 'needs-range'
    }
    const result = fitOrDetect()
    if (result !== 'unchanged') return result
    openPicker(keyShift())
    return 'other-voice'
  }

  const findMyKey = (): FindMyKeyResult => {
    keyAtFind = keyShift()
    if (!rangeRead && !rangeKnown()) {
      findWaiting = true
      showFinding()
      return 'reading-range'
    }
    return findWithRange()
  }

  const applyVoiceType = (preset: VocalRangePreset): FindMyKeyResult => {
    // A pick asks for a fit afresh.
    keyAtFind = keyShift()
    setVocalRangePreset(preset)
    rangeRequest++
    rangeRead = true
    // The pick drops the read, so it answers a find that waited for it.
    findWaiting = false
    setRange(voiceTypeRange())
    setPickerOpen(false)
    const result = fitOrDetect()
    showFinding()
    return result
  }

  // A find asked for before the read: nobody is waiting on its answer, so
  // it is said here.
  const answerWaitingFind = () => {
    if (!findWaiting || disposed) return
    findWaiting = false
    if (keptTheirKey()) {
      showFinding()
      return
    }
    const result = findWithRange()
    showFinding()
    const notice = findNotice(result, keyShift())
    if (notice !== null) notify(notice, 'info')
  }

  const readRange = () => {
    const request = ++rangeRequest
    void resolveSingerRange().then((resolved) => {
      if (request !== rangeRequest) return
      setRange(resolved)
      rangeRead = true
      untrack(answerWaitingFind)
    })
  }
  readRange()
  const onVisibility = () => {
    if (document.visibilityState === 'visible') readRange()
  }
  document.addEventListener('visibilitychange', onVisibility)
  onCleanup(() =>
    document.removeEventListener('visibilitychange', onVisibility),
  )

  return {
    keyShift,
    setKeyShift: moveKey,
    suggestion,
    rangeKnown,
    findMyKey,
    finding,
    applyVoiceType,
    voiceTypePickerOpen: pickerOpen,
    voiceTypePickerFit: pickerFit,
    pickedVoiceType: () =>
      range()?.source === 'voice-type' ? vocalRangePreset() : null,
    backToOriginalKey: () => {
      moveKey(0)
      setPickerOpen(false)
    },
    closeVoiceTypePicker: () => setPickerOpen(false),
  }
}

/**
 * The melody "find my key" fits: Pitch Studio's sung notes when it has
 * them, else the MIDI guide's. Durations only weigh the notes, so ticks
 * serve as well as seconds.
 */
export function songMelody(
  sung: readonly { midi: number; startBeat: number; endBeat: number }[],
  guide: readonly { midi: number; tickOn: number; tickOff: number }[],
): TimedNote[] {
  if (sung.length > 0)
    return sung.map((note) => ({
      midi: note.midi,
      startTime: note.startBeat,
      endTime: note.endBeat,
    }))
  return guide.map((note) => ({
    midi: note.midi,
    startTime: note.tickOn,
    endTime: note.tickOff,
  }))
}

export interface StemMixerKeyViewDeps {
  key: Pick<
    StemMixerKeyController,
    | 'keyShift'
    | 'setKeyShift'
    | 'suggestion'
    | 'findMyKey'
    | 'finding'
    | 'applyVoiceType'
  >
  /** The key being heard: 0 in Pitch Studio, and 0 without the engine. */
  heardShift: Accessor<number>
  engineAvailable: Accessor<boolean>
  editMode: Accessor<boolean>
  /** The vocal take's own key, as Pitch Studio detected it. */
  detectedKey: Accessor<{ keyName: string; scaleType: string } | null>
  /** On FIND_MY_KEY_CHANNEL, shared with the controller's own notices. */
  notify: (message: string, type: 'info', options: { channel: string }) => void
}

export interface StemMixerKeyView {
  /** A memo of these notes moved into the key being heard. */
  createShownNotes: <T extends { midi: number }>(
    notes: Accessor<T[]>,
  ) => Accessor<T[]>
  createShownReadings: <
    T extends { frequency: number; noteName: string; octave: number },
  >(
    readings: Accessor<T[]>,
  ) => Accessor<T[]>
  createShownWords: <
    T extends { midi: number | null; noteName: string | null },
  >(
    words: Accessor<T[]>,
  ) => Accessor<T[]>
  /** For the key controls: the transport's and the phone stage's. */
  binding: KeyShiftBinding
  /** The voice-type picker's answer, fitted as "find my key" fits. */
  pickVoiceType: (preset: VocalRangePreset) => void
}

export function useStemMixerKeyView(
  deps: StemMixerKeyViewDeps,
): StemMixerKeyView {
  const announce = (result: FindMyKeyResult) => {
    const notice = findNotice(result, deps.key.keyShift())
    if (notice !== null)
      deps.notify(notice, 'info', { channel: FIND_MY_KEY_CHANNEL })
  }

  return {
    createShownNotes: (notes) => {
      const shown = createMemo(() => transposeNotes(notes(), deps.heardShift()))
      return shown
    },
    createShownReadings: (readings) => {
      const shown = createMemo(() =>
        transposePitchReadings(readings(), deps.heardShift()),
      )
      return shown
    },
    createShownWords: (words) => {
      const shown = createMemo(() =>
        transposeNamedNotes(words(), deps.heardShift()),
      )
      return shown
    },
    binding: {
      value: deps.key.keyShift,
      heard: deps.heardShift,
      onChange: deps.key.setKeyShift,
      // The key being played. While Pitch Studio plays the original, or the
      // engine is missing, the stepper keeps the singer's key for later and
      // the label names the song's own.
      keyLabel: () => {
        const detected = deps.detectedKey()
        if (detected === null) return undefined
        const scale = detected.scaleType === 'major' ? 'major' : 'minor'
        const shift = deps.heardShift()
        const note = transposeKeyName(detected.keyName, shift, scale)
        return KEY_SHIFT.keyName(scale, { note })
      },
      suggestion: deps.key.suggestion,
      onFindKey: () => announce(deps.key.findMyKey()),
      finding: deps.key.finding,
      disabledReason: () => {
        if (!deps.engineAvailable()) return KEY_SHIFT.unavailable
        if (deps.editMode()) return 'Pitch Studio plays the song in its own key'
        return undefined
      },
    },
    pickVoiceType: (preset) => announce(deps.key.applyVoiceType(preset)),
  }
}
