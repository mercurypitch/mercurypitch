// ============================================================
// The two voice tests and the voice's controls, in the pseudo-language
// ============================================================
//
// Every state of voice-tests.fixture.tsx and mic-controls.fixture.tsx, opened
// in English and turned with it up: every line follows but the notes, which
// are written alike in every language. The walk is held to every message of
// the modules these screens read.

import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/contexts/EngineContext', () => ({ useEngines: vi.fn() }))
vi.mock('./voice-range.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:voice-range',
    'VOICE_RANGE',
    original,
  ),
)
vi.mock('./mic-sensitivity.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:mic-sensitivity',
    'MIC_SENSITIVITY',
    original,
  ),
)
vi.mock('./mic-level-meter.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:mic-level-meter',
    'MIC_LEVEL_METER',
    original,
  ),
)
vi.mock('./mic-troubleshooting.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:mic-troubleshooting',
    'MIC_TROUBLESHOOTING',
    original,
  ),
)
vi.mock('./key-shift/voice-type-picker.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:voice-type-picker',
    'VOICE_TYPE_PICKER',
    original,
  ),
)

import { setAppLocale } from '@/lib/i18n/locale'
import { leftBehind, NOTHING } from '@/tests/helpers/left-behind'
import { forgetAsked, neverAsked } from '@/tests/helpers/messages-asked'
import { clearAway, CONTROL_STATES, setOut } from './mic-controls.fixture'
import { RANGE_STATES, tuneIn, tuneOut, VOICE_STATES, } from './voice-tests.fixture'

type Open = () => HTMLElement | Promise<HTMLElement>

/** Each screen by its name, with what it stands over and how to clear it. */
const SCREENS: (readonly [
  string,
  Open,
  before: () => void,
  after: () => void,
])[] = [
  ...Object.entries(RANGE_STATES).map(
    ([name, open]) =>
      [`the full test: ${name}`, open, tuneIn, tuneOut] as const,
  ),
  ...Object.entries(VOICE_STATES).map(
    ([name, open]) =>
      [`the quick test: ${name}`, open, tuneIn, tuneOut] as const,
  ),
  ...Object.entries(CONTROL_STATES).map(
    ([name, open]) => [name, open, setOut, clearAway] as const,
  ),
]

afterEach(() => {
  setAppLocale('en')
})

describe("the voice's tests and controls, in the pseudo-language", () => {
  it.each(SCREENS)('turns %s', async (_, open, before, after) => {
    before()
    try {
      expect(leftBehind(await open(), [])).toEqual(NOTHING)
    } finally {
      after()
    }
  })

  it('has no message that none of these shows', async () => {
    forgetAsked()
    for (const [, open, before, after] of SCREENS) {
      before()
      await open()
      after()
    }
    expect(
      [
        'i18n:voice-range',
        'i18n:mic-sensitivity',
        'i18n:mic-level-meter',
        'i18n:mic-troubleshooting',
        'i18n:voice-type-picker',
      ].flatMap(neverAsked),
    ).toEqual([])
  })
})
