// ============================================================
// The singer's key in English, word for word, as the app draws it
// ============================================================
//
// The stepper in the Karaoke room's options, the voice picker Find my key
// asks with, and what Find my key says: each word held to its whole English
// where it stands. A shift is written with its sign (+2, −3), so the lines
// that carry one are read below the song's key, above it and at one
// semitone: the English says "semitones" for one as well.
//
// Written before the English moved into messages, and left as it was by the
// move but for one letter: the picker reads the six voices' names from the
// module every screen reads them from (src/lib/voice-names.messages.ts), which
// writes "Mezzo-soprano", where the picker had "Mezzo-Soprano".

import { cleanup } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IS_NATIVE_BUILD: true,
}))
vi.mock('@/db/services/voiceprint-service', () => ({
  listVoiceprints: () => Promise.resolve([]),
}))

import { askWithoutMelody, keyBinding, stepper, voicePicker, } from '@/features/stem-mixer/key-shift.fixture'
import type { KeySuggestion } from '@/lib/key-shift/key-suggest'

beforeEach(() => localStorage.clear())
afterEach(cleanup)

const texts = (root: Element, selector: string): (string | null)[] =>
  [...root.querySelectorAll(selector)].map((node) => node.textContent)

/** Each button's name to a screen reader and its tip, left to right. */
const buttons = (root: Element): (string | null)[][] =>
  [...root.querySelectorAll('button')].map((button) => [
    button.getAttribute('aria-label'),
    button.getAttribute('title'),
  ])

const findButton = (root: Element): Element | undefined =>
  [...root.querySelectorAll('button')].at(-1)

describe('the stepper', () => {
  it('names itself and its buttons, at the song’s own key', () => {
    const control = stepper(0)
    expect(control.getAttribute('aria-label')).toBe('Key')
    expect(control.getAttribute('title')).toBeNull()
    expect(buttons(control)).toEqual([
      ['Lower the key', null],
      ['Key 0, the original key', 'Back to the original key'],
      ['Raise the key', null],
      ['Find my key', 'Fit the song to your voice'],
    ])
    expect(findButton(control)?.textContent).toBe('Find my key')
  })

  it('says how far the song is from its own key', () => {
    const readout = (value: number): string | null => {
      const said = stepper(value).querySelectorAll('button')[1]
      cleanup()
      return said.getAttribute('aria-label')
    }
    expect([readout(2), readout(1), readout(-3)]).toEqual([
      'Key +2, back to the original key',
      'Key +1, back to the original key',
      'Key −3, back to the original key',
    ])
  })

  it('warns past four semitones', () => {
    expect(stepper(5).getAttribute('title')).toBe(
      'Beyond ±4 semitones the backing can sound processed',
    )
  })

  it('offers the key that fits, and says how it is sung there', () => {
    const offer = (keyShift: number, octave: KeySuggestion['octave']) => {
      const find = findButton(stepper(0, { keyShift, octave, inRange: 1 }))
      const said = [
        find?.textContent,
        find?.getAttribute('aria-label'),
        find?.getAttribute('title'),
      ]
      cleanup()
      return said
    }
    expect(offer(-3, 0)).toEqual([
      'Try −3',
      'Find my key: try −3',
      '−3 semitones fits your voice',
    ])
    expect(offer(1, 0)).toEqual([
      'Try +1',
      'Find my key: try +1',
      '+1 semitones fits your voice',
    ])
    expect([offer(1, -12)[2], offer(2, -12)[2]]).toEqual([
      '+1 semitones fits your voice, sung an octave lower than written',
      '+2 semitones fits your voice, sung an octave lower than written',
    ])
    expect([offer(-1, 12)[2], offer(-4, 12)[2]]).toEqual([
      '−1 semitones fits your voice, sung an octave higher than written',
      '−4 semitones fits your voice, sung an octave higher than written',
    ])
  })
})

describe('the voice picker', () => {
  it('asks which voice, and names the six with their ranges', () => {
    const dialog = voicePicker(null)
    expect(texts(dialog, 'h4, p')).toEqual([
      'Which is your voice?',
      'Find my key moves the song into your range. Pick the voice closest to yours.',
    ])
    expect(texts(dialog, '[data-voice]')).toEqual([
      'SopranoC4-C6',
      'Mezzo-sopranoA3-A5',
      'AltoF3-F5',
      'TenorC3-C5',
      'BaritoneG2-G4',
      'BassE2-E4',
    ])
    expect(texts(dialog, 'button:not([data-voice])')).toEqual(['Cancel'])
  })

  it('says when the song already fits, in its own key and in another', () => {
    expect(texts(voicePicker(0), 'p')).toEqual([
      "The song's own key already fits your voice. Pick another voice to try a different key.",
    ])
    cleanup()
    const dialog = voicePicker(-2)
    expect(texts(dialog, 'p')).toEqual([
      'Key −2 already fits your voice. Pick another voice to try a different key.',
    ])
    expect(texts(dialog, 'button:not([data-voice])')).toEqual([
      'Back to original key',
      'Cancel',
    ])
  })
})

describe('find my key', () => {
  it('says why it waits, or cannot', () => {
    const says = (find: 'detecting' | 'no-melody' | 'loading'): string[] => {
      const { binding, said } = keyBinding({ find })
      binding.onFindKey()
      return said
    }
    expect([says('detecting'), says('no-melody'), says('loading')]).toEqual([
      ['Finding the melody first. This takes a moment.'],
      [
        "Find my key needs the song's melody, and it cannot be found on this device. Set the key with − and + instead.",
      ],
      ['The song is still loading. Press Find my key again once it plays.'],
    ])
  })

  it('says the key that fits once the melody is found', async () => {
    expect(await askWithoutMelody('bass', true)).toEqual([
      ['Key −4 fits your voice.', 'success'],
    ])
    expect(await askWithoutMelody('tenor', true)).toEqual([
      ["The song's own key already fits your voice.", 'info'],
    ])
  })

  it('leaves a key the singer moved meanwhile, and says the one that fits', async () => {
    const kept = 'You moved the key meanwhile, so it stays where you put it.'
    expect(await askWithoutMelody('bass', true, 2)).toEqual([
      [`Key −4 fits your voice. ${kept}`, 'info'],
    ])
    expect(await askWithoutMelody('tenor', true, 2)).toEqual([
      [`The song's own key fits your voice. ${kept}`, 'info'],
    ])
    expect(await askWithoutMelody('bass', true, -4)).toEqual([
      ['Key −4 already fits your voice.', 'info'],
    ])
  })

  it('says when no melody was found', async () => {
    expect(await askWithoutMelody('bass', false)).toEqual([
      [
        'No melody was found in the vocal, so the song keeps its key.',
        'warning',
      ],
    ])
  })

  it('names the key the song is played in, major or minor', () => {
    const played = (keyName: string, scaleType: string) =>
      keyBinding({
        shift: 2,
        detected: { keyName, scaleType },
      }).binding.keyLabel()
    expect([played('G', 'major'), played('A', 'natural-minor')]).toEqual([
      'A major',
      'B minor',
    ])
  })

  it('says when the key cannot be changed', () => {
    expect(keyBinding({ available: false }).binding.disabledReason()).toBe(
      'Changing the key is not available right now',
    )
  })
})
