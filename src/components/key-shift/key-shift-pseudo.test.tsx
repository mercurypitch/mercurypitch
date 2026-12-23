// ============================================================
// The singer's key in the pseudo-language, as the app draws it
// ============================================================
//
// The stepper and the voice picker opened in English and then turned to the
// pseudo-language, and what Find my key says, raised in each: every word
// comes through the language layer (key-shift.messages.ts, and the voices'
// names from src/lib/voice-names.messages.ts). What still reads the same is
// how far the song has moved ("+2", "−3"), a note and a voice's range. The
// walk is held to every message of the module.

import { cleanup } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IS_NATIVE_BUILD: true,
}))
vi.mock('@/db/services/voiceprint-service', () => ({
  listVoiceprints: () => Promise.resolve([]),
}))
vi.mock('./key-shift.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const module = await importOriginal<{ KEY_SHIFT: object }>()
  return { ...module, KEY_SHIFT: noteAsked('i18n:key-shift', module.KEY_SHIFT) }
})

import { askWithoutMelody, keyBinding, stepper, voicePicker, } from '@/features/stem-mixer/key-shift.fixture'
import { setAppLocale } from '@/lib/i18n/locale'
import { withLocale } from '@/lib/i18n/testing'
import type { KeySuggestion } from '@/lib/key-shift/key-suggest'
import { forgetAsked, neverAsked } from '@/tests/helpers/messages-asked'
import { outsideMessages, plainEnglish } from '@/tests/helpers/pseudo-sweep'

beforeEach(() => localStorage.clear())
afterEach(cleanup)

const offer = (octave: KeySuggestion['octave']): KeySuggestion => ({
  keyShift: 2,
  octave,
  inRange: 1,
})

/** The stepper and the picker, in each state they have words for. */
const DRAWN: Readonly<Record<string, () => HTMLElement>> = {
  'the stepper at the song’s own key': () => stepper(0),
  'the stepper far from it': () => stepper(-5),
  'the stepper with a key to offer': () => stepper(0, offer(0)),
  'the stepper with a key an octave lower': () => stepper(0, offer(-12)),
  'the stepper with a key an octave higher': () => stepper(0, offer(12)),
  'the voice picker': () => voicePicker(null),
  'the voice picker, for a voice the song suits': () => voicePicker(0),
  'the voice picker, for one it was moved to suit': () => voicePicker(-2),
}

const notice = async (
  ...ask: Parameters<typeof askWithoutMelody>
): Promise<string> => (await askWithoutMelody(...ask))[0][0]

function asked(find: 'detecting' | 'no-melody' | 'loading'): string {
  const { binding, said } = keyBinding({ find })
  binding.onFindKey()
  return said[0]
}

const played = (scaleType: string): string =>
  keyBinding({ detected: { keyName: 'G', scaleType } }).binding.keyLabel() ?? ''

/** What Find my key says, and what the room's options read of the key. */
const SAID: Readonly<Record<string, () => string | Promise<string>>> = {
  'that it is finding the melody': () => asked('detecting'),
  'that there is none to find here': () => asked('no-melody'),
  'that the song is still loading': () => asked('loading'),
  'that it moved the song': () => notice('bass', true),
  'that the song suits the singer as it is': () => notice('tenor', true),
  'that it suits them where they moved it': () => notice('bass', true, -4),
  'that they moved it from a key that suits them': () =>
    notice('tenor', true, 2),
  'that they moved it, and another key suits them': () =>
    notice('bass', true, 2),
  'that nobody sings in it': () => notice('bass', false),
  'the key it is played in, in major': () => played('major'),
  'the key it is played in, in minor': () => played('natural-minor'),
  'that the key cannot be changed': () =>
    keyBinding({ available: false }).binding.disabledReason() ?? '',
}

describe('the key in the pseudo-language', () => {
  it.each(Object.entries(DRAWN))(
    'leaves nothing in plain English of %s',
    (_, show) => {
      const root = show()
      // The sweep reads the same in English, so it sees its words.
      expect(plainEnglish(root).length).toBeGreaterThan(5)
      setAppLocale('en-XA')
      expect(plainEnglish(root)).toEqual([])
    },
  )

  it.each(Object.entries(SAID))('says %s', async (_, say) => {
    expect(await say()).toMatch(/[a-z]{3}/u)
    const pseudo = await withLocale('en-XA', say)
    expect(pseudo).toContain('⟦')
    expect(outsideMessages(pseudo).trim()).toBe('')
  })

  it('draws or says every message', async () => {
    forgetAsked()
    for (const show of Object.values(DRAWN)) {
      show()
      cleanup()
    }
    for (const say of Object.values(SAID)) await say()
    expect(neverAsked('i18n:key-shift')).toEqual([])
  })
})
