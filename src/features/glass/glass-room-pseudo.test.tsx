// ============================================================
// Break a glass with your voice, in the pseudo-language
// ============================================================
//
// Every screen of glass-room.fixture.tsx, opened in English and turned with
// it up: each line of it comes through the language layer, the names aside,
// and so do the notices and the card, which are worded as they go out. The
// walk is held to every message of the room, so one that nothing shows is
// named by the last tests.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/pitch-f0-stream', async () =>
  (await import('./glass-edges.fixture')).fake.stream(),
)
vi.mock('@/lib/mic-manager', async () =>
  (await import('./glass-edges.fixture')).fake.manager(),
)
vi.mock('./take-recorder', async () =>
  (await import('./glass-edges.fixture')).fake.recorder(),
)
vi.mock('./fx-rack', async (original) =>
  (await import('./glass-edges.fixture')).fake.effects(original),
)
vi.mock('@/lib/demo-audio', async () =>
  (await import('./glass-edges.fixture')).fake.demos(),
)
vi.mock('./sfx', async () =>
  (await import('./glass-edges.fixture')).fake.breaking(),
)
vi.mock('./renderer/GlassRenderer', async () =>
  (await import('./glass-edges.fixture')).fake.pane(),
)
vi.mock('@/db/services/voice-take-service', async () =>
  (await import('./glass-edges.fixture')).fake.vault(),
)
vi.mock('@/lib/card-share', async (original) =>
  (await import('./glass-edges.fixture')).fake.cards(original),
)

vi.mock('./glass-card.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:glass-card',
    'GLASS_CARD',
    original,
  ),
)
vi.mock('./glass-effects.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:glass-effects',
    'GLASS_EFFECTS',
    original,
  ),
)
vi.mock('./glass-landing.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:glass-landing',
    'GLASS_LANDING',
    original,
  ),
)
vi.mock('./glass-mic.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:glass-mic',
    'GLASS_MIC',
    original,
  ),
)
vi.mock('./glass-results.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:glass-results',
    'GLASS_RESULTS',
    original,
  ),
)
vi.mock('./glass-room.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:glass-room',
    'GLASS_ROOM',
    original,
  ),
)
vi.mock('./glass-takes.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:glass-takes',
    'GLASS_TAKES',
    original,
  ),
)
vi.mock('@/lib/mic-panel.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:mic-panel',
    'MIC_PANEL',
    original,
  ),
)
vi.mock('@/lib/glass/glass-since.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:glass-since',
    'GLASS_SINCE',
    original,
  ),
)
vi.mock('@/lib/voice-fx.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:voice-fx',
    'VOICE_FX',
    original,
  ),
)

import { formatGlassDelta } from '@/lib/glass/baseline'
import { setAppLocale } from '@/lib/i18n/locale'
import { turned } from '@/tests/helpers/language-turned'
import { neverAsked } from '@/tests/helpers/messages-asked'
import { holdsPlain } from '@/tests/helpers/plain-letters'
import { cards, device } from './glass-edges.fixture'
import { GLASS_RESULTS } from './glass-results.messages'
import type { GlassScreen, Told } from './glass-room.fixture'
import { foot, KEEPING, kept, leavePage, leaving, MIC_NAMES, openPage, paintedLines, press, ringing, SCREENS, SUNG, toldFor, } from './glass-room.fixture'
import { GLASS_TAKES } from './glass-takes.messages'

/** The microphone's own name, the wordmark at the top of the page, and the day
 *  of the last visit as the language layer writes it. */
const GIVEN = [...MIC_NAMES, 'Mercury', 'Pitch', 'Tue']
const EVERY = Object.keys(SCREENS) as GlassScreen[]
const VOICES = Object.keys(SUNG) as Told[]
/** Results whose cards say between them all that a card can. */
const CARDS: GlassScreen[] = [
  'shattered at the first try',
  'shattered on the second',
  'the glass held, and the last visit was another',
]
/** The wordmark and the address, which are painted as they are, and which the
 *  text a card is sent with has whole. */
const ON_CARD = [
  'https://mercurypitch.com/glass?utm_source=glasscard&utm_medium=share',
  'mercurypitch.com/glass',
  ...GIVEN,
]
/** The lines about a last visit that was better, on a higher note. */
const worse = (semitones: number): string | null =>
  formatGlassDelta(
    {
      at: new Date(2026, 8, 15, 12).getTime(),
      targetMidi: 64,
      shatterRep: 1,
      bestLockMs: 2000,
      precisionCents: 10,
    },
    {
      targetMidi: 64 + semitones,
      shatterRep: 0,
      bestLockMs: 800,
      precisionCents: 30,
    },
  )
const ANSWERS = Object.keys(KEEPING) as (keyof typeof KEEPING)[]

beforeEach(() => {
  setAppLocale('en')
  openPage()
})
afterEach(() => {
  leavePage()
  setAppLocale('en')
})

describe('the glass room, in the pseudo-language', () => {
  it.each(EVERY)('turns with this screen up: %s', async (name) => {
    const [before, after, plain] = turned(await SCREENS[name](), GIVEN)
    expect(after).toBe(before)
    expect(plain).toEqual([])
  })

  it.each(VOICES)(
    'turns what the coach says to a voice that sings: %s',
    async (told) => {
      const [before, after, plain] = turned(await toldFor(told), GIVEN)
      expect(after).toBe(before)
      expect(plain).toEqual([])
    },
  )

  it('turns what the coach says of a glass that is about to break', async () => {
    const [before, after, plain] = turned(await ringing(), GIVEN)
    expect(after).toBe(before)
    expect(plain).toEqual([])
  })

  it('turns its foot, but for the names of the other pages', async () => {
    const [before, after, plain] = turned(await foot(), [
      'Voice Mirror',
      'Karaoke Night',
    ])
    expect(after).toBe(before)
    expect(plain).toEqual([])
  })

  it.each(['Voice Mirror', 'Karaoke Night'])(
    'turns what is said while %s opens',
    async (name) => {
      const link = await leaving(name)
      setAppLocale('en-XA')
      const said = link.querySelector('[role="status"]')?.textContent ?? ''
      expect(said).not.toBe('')
      expect(holdsPlain(said)).toBe(false)
    },
  )

  it.each(ANSWERS)('says in it whether a take was kept: %s', async (answer) => {
    // The language turns while the device is still at it.
    const { notices } = await kept(() => {
      setAppLocale('en-XA')
      return KEEPING[answer]()
    })
    expect(notices).toHaveLength(1)
    expect(notices.filter((notice) => holdsPlain(notice))).toEqual([])
  })

  it('stores a take under the name it has in English', async () => {
    await SCREENS['between two takes']()
    setAppLocale('en-XA')
    await press(GLASS_TAKES.keepName('keep', { n: 1 }))
    expect(device.asked.map(({ title }) => title)).toEqual([
      'Glass · E4 · Take 1',
    ])
  })

  it.each(CARDS)('turns the card and what goes with it: %s', async (name) => {
    await SCREENS[name]()
    setAppLocale('en-XA')
    await press(GLASS_RESULTS.share)
    expect(paintedLines()).not.toEqual([])
    expect(paintedLines().filter((line) => holdsPlain(line, ON_CARD))).toEqual(
      [],
    )
    expect(cards.sent).toHaveLength(1)
    const [{ title, text }] = cards.sent
    expect([title, text].filter((line) => holdsPlain(line, ON_CARD))).toEqual(
      [],
    )
  })

  it.each([-1, -3])(
    'turns the line about a better last visit: %d',
    (semitones) => {
      setAppLocale('en-XA')
      const line = worse(semitones)
      expect(line).not.toBeNull()
      expect(holdsPlain(line ?? '', GIVEN)).toBe(false)
    },
  )
})

describe('the walk', () => {
  // What the tests above have asked for, all of them together.
  it.each([
    'i18n:glass-card',
    'i18n:glass-effects',
    'i18n:glass-landing',
    'i18n:glass-mic',
    'i18n:glass-results',
    'i18n:glass-room',
    'i18n:glass-since',
    'i18n:glass-takes',
    'i18n:mic-panel',
    'i18n:voice-fx',
  ])('asked for every message of %s', (id) => {
    expect(neverAsked(id)).toEqual([])
  })
})
