// ============================================================
// The mic check, in the pseudo-language
// ============================================================
//
// Every state of check-states.fixture.tsx, opened in English and turned with the
// panel up: each line of it follows, the old lines of what changed with the
// rest. What stays as it is was given by somebody else: the inputs' names, the
// other tab's title, the browser's own words for a failure and the time of
// day. The walk is held to every message of the five modules it reads.

import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/voice-session', () => ({ createVoiceSession: vi.fn() }))
vi.mock('@/lib/mic-lock', async (original) => ({
  ...(await original<object>()),
  micLockStatus: vi.fn(),
  onMicLockChange: vi.fn(),
}))
vi.mock('./mic-check.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:mic-check',
    'MIC_CHECK',
    original,
  ),
)
vi.mock('./mic-verdict.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:mic-verdict',
    'MIC_VERDICT',
    original,
  ),
)
vi.mock('./mic-changes.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:mic-changes',
    'MIC_CHANGES',
    original,
  ),
)
vi.mock('./mic-facts.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:mic-facts',
    'MIC_FACTS',
    original,
  ),
)
vi.mock('@/lib/audio-input/input-kinds.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:input-kinds',
    'INPUT_KINDS',
    original,
  ),
)

import { setAppLocale } from '@/lib/i18n/locale'
import { leftBehind, NOTHING } from '@/tests/helpers/left-behind'
import { forgetAsked, neverAsked } from '@/tests/helpers/messages-asked'
import type { InputName, State } from './check-states.fixture'
import { NAMELESS, NAMES, OTHERS_WORDS, plugIn, STATES, unplug, } from './check-states.fixture'

const EVERY: (readonly [State, readonly InputName[]])[] = [
  ...(Object.keys(STATES) as State[]).map((state) => [state, []] as const),
  ...NAMELESS,
]

/** The times of day on the panel, which Intl writes. */
const times = (panel: HTMLElement): string[] =>
  [...panel.querySelectorAll('time')].map((time) => time.textContent)

async function opened(
  state: State,
  without: readonly InputName[],
): Promise<HTMLElement> {
  plugIn(without)
  return STATES[state]()
}

afterEach(() => {
  unplug()
  setAppLocale('en')
})

describe('the mic check, in the pseudo-language', () => {
  it.each(EVERY)('turns %s, with no name for %j', async (state, without) => {
    const panel = await opened(state, without)
    setAppLocale('en-XA')
    const clock = times(panel)
    setAppLocale('en')
    expect(
      leftBehind(panel, [...Object.values(NAMES), ...OTHERS_WORDS, ...clock]),
    ).toEqual(NOTHING)
  })

  it('has no message that none of these shows', async () => {
    forgetAsked()
    for (const [state, without] of EVERY) {
      await opened(state, without)
      unplug()
    }
    expect(
      [
        'i18n:mic-check',
        'i18n:mic-verdict',
        'i18n:mic-changes',
        'i18n:mic-facts',
        'i18n:input-kinds',
      ].flatMap(neverAsked),
    ).toEqual([])
  })
})
