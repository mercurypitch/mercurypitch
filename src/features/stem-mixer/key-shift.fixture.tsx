// ============================================================
// The singer's key, for the copy tests of its controls and its notices
// ============================================================
//
// The stepper as the Karaoke room's options draw it, the voice picker, and
// Find my key asked of a song whose melody is found only afterwards, over
// the real controller. The tests of the English and of the words in the
// pseudo-language start from this one.

import { render, screen } from '@solidjs/testing-library'
import { createRoot, createSignal } from 'solid-js'
import { expect, vi } from 'vitest'
import type { KeyShiftBinding } from '@/components/key-shift/KeyShiftControl'
import { KeyShiftControl } from '@/components/key-shift/KeyShiftControl'
import { VoiceTypePicker } from '@/components/key-shift/VoiceTypePicker'
import type { KeySuggestion, TimedNote } from '@/lib/key-shift/key-suggest'
import type { FindMyKeyResult } from './useStemMixerKeyController'
import { useStemMixerKeyController, useStemMixerKeyView, } from './useStemMixerKeyController'

/** A melody a bass sings four semitones down, and a tenor as it is. */
const MELODY: TimedNote[] = [55, 57, 59, 60, 62, 64, 65, 67].map(
  (midi, index) => ({ midi, startTime: index, endTime: index + 1 }),
)

/** The stepper, `value` semitones from the song's own key. */
export function stepper(
  value: number,
  suggestion: KeySuggestion | null = null,
): HTMLElement {
  render(() => (
    <KeyShiftControl
      value={value}
      onChange={vi.fn()}
      onFindKey={vi.fn()}
      suggestion={suggestion}
      size="touch"
    />
  ))
  return screen.getByTestId('key-shift-control')
}

/** The picker; `fits` is the key the song already sits at, if it fits. */
export function voicePicker(fits: number | null): HTMLElement {
  render(() => (
    <VoiceTypePicker
      open
      fits={fits}
      onPick={vi.fn()}
      onCancel={vi.fn()}
      onOriginalKey={vi.fn()}
    />
  ))
  return screen.getByRole('dialog')
}

/** Voices the melody above suits as it is, and only once it is moved. */
export type Voice = 'bass' | 'tenor'

let songs = 0

/**
 * What Find my key says of a song with no melody yet, for a voice: once the
 * melody is `found`, or is not. `move` is a key the singer moves the song to
 * by hand meanwhile.
 */
export async function askWithoutMelody(
  voice: Voice,
  found: boolean,
  move?: number,
): Promise<[string, string][]> {
  const said: [string, string][] = []
  songs += 1
  const song = `key-shift-fixture-${songs}`
  await createRoot(async (dispose) => {
    const [melody, setMelody] = createSignal<readonly TimedNote[]>([])
    const controller = useStemMixerKeyController({
      sessionId: () => song,
      queueEntry: () => null,
      playlistId: () => null,
      melody,
      detectMelody: () =>
        Promise.resolve().then(() => {
          if (found) setMelody(MELODY)
          return { ok: true }
        }),
      notify: (message, type) => said.push([message, type]),
    })
    controller.applyVoiceType(voice)
    if (move !== undefined) controller.setKeyShift(move)
    await vi.waitFor(() => expect(said).toHaveLength(1))
    dispose()
  })
  return said
}

interface PlayedKey {
  /** How far the song has moved from its own key. */
  shift?: number
  /** The key the song was found to be in. */
  detected?: { keyName: string; scaleType: string }
  /** What Find my key comes to. */
  find?: FindMyKeyResult
  /** The key can be changed here. */
  available?: boolean
}

/** What the room's options read of the key, and the notices it raises. */
export function keyBinding(played: PlayedKey): {
  binding: KeyShiftBinding
  said: string[]
} {
  const said: string[] = []
  const shift = played.shift ?? 0
  const { binding } = useStemMixerKeyView({
    key: {
      keyShift: () => shift,
      setKeyShift: vi.fn(),
      suggestion: () => null,
      findMyKey: () => played.find ?? 'applied',
      finding: () => false,
      applyVoiceType: () => 'applied',
    },
    heardShift: () => shift,
    engineAvailable: () => played.available !== false,
    editMode: () => false,
    detectedKey: () => played.detected ?? null,
    notify: (message) => said.push(message),
  })
  return { binding, said }
}
