// ============================================================
// Break a glass with your voice, in English, pinned before its words move
// ============================================================
//
// Every line that a visitor reads between the first page and the results, and
// every name and tip beside them, screen by screen (glass-room.fixture.tsx),
// with what the notices say, what a kept take is stored under and what goes
// out with a card. Written on the code that wrote its English in place, and
// left as it was by the move into messages. The painted card's own lines are
// glass-card-english.test.ts's, and "Since Tue: ..." in all its forms is
// src/lib/glass/since-line-english.test.ts's.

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

import { saidIn } from '@/tests/helpers/said-in'
import { cards, device } from './glass-edges.fixture'
import type { GlassScreen, Told } from './glass-room.fixture'
import { foot, KEEPING, kept, leavePage, leaving, openPage, paintedLines, ringing, SCREENS, shareCard, SUNG, toldFor, } from './glass-room.fixture'

beforeEach(openPage)
afterEach(leavePage)

const TRUST = 'name: Privacy: how your audio is handled'
const LEVEL = 'tip: Microphone input level'

const ASKED = [
  TRUST,
  'One thing first',
  'We analyze your voice right here in your browser.',
]
const LISTENING = [...ASKED, 'Checking your microphone. Say "ahh"…', LEVEL]
const LITTLE = [...ASKED, "We're not hearing much from your microphone."]
const LITTLE_WAYS = [LEVEL, 'Test again', 'Continue anyway', 'Back to start']
const PICKER = ['Microphone', 'Desk Mic', 'Microphone']
const REFUSED = ['Try again', 'Back to start']

const CEILING = [
  'Find your ceiling',
  'Slide low to high, like the siren. The glass tunes itself to you.',
]
const POUR = [
  'Land it, hold it, pour into it. Every close call weakens the glass.',
  "I'm ready",
]

const REACH = 'Reach E4 and hold it steady.'
const EFFECTS = [
  'name: Voice effects',
  'Your room',
  'Echo',
  '10',
  'Reverb',
  '25',
  'Hall',
  '0',
  'name: Effect presets',
  'Dry',
  'Starlight',
  'Nebula',
  'Supernova',
]
const LIVE_OFF = 'Hear yourself live off'

/** The four small readouts under the glass. */
const chips = (
  offset = '· · ·',
  resonance = '0%',
  integrity = '100%',
): string[] => [
  'Offset',
  offset,
  'Resonance',
  resonance,
  'Integrity',
  integrity,
  'Rep',
  '1',
]

/** The first take under way, with the coach's line and what stands by it. */
const take = (
  coach: string,
  readouts: string[] = chips(),
  monitor: string[] = [LIVE_OFF],
): string[] => [
  TRUST,
  'Rep 1',
  coach,
  REACH,
  ...EFFECTS,
  ...monitor,
  ...readouts,
  'End session',
]
const BREATHE = 'Take a breath. The glass is listening.'

/** A take on its card, with what the button that keeps it says. */
const onCard = (
  rep: number,
  after = '4.2s',
  keep: readonly [name: string, button: string] = ['Keep', 'Keep'],
  play = 'Play',
): string[] => [
  `name: ${play} take ${rep}`,
  `Take ${rep}`,
  after,
  `name: ${keep[0]} take ${rep} in voice history`,
  keep[1],
  `name: Remove take ${rep}`,
  'tip: Remove this take (your numbers stay)',
]
const BROKE_IT = ' Shattered'
const TAKES = 'name: Your recorded takes'

/** The rest between two takes, with the first one on its card. */
const rest = (card: string[] = onCard(1), notice: string[] = []): string[] => [
  TRUST,
  'You know where it lives now',
  'Replay your takes, tweak the room, go when ready.',
  ...EFFECTS,
  TAKES,
  ...card,
  ...notice,
  'Sing again',
  'End session',
]

const SHARE = [
  'Share the shatter card',
  'tip: Copy the card image to the clipboard',
  'Copy card',
  'tip: Export a tall 9:16 story card instead of the square card',
]
const GO_ON = ['Sing it again', 'Train in MercuryPitch']

/** The results under the takes: what broke, the numbers, and the card. */
const results = (
  takes: string[],
  numbers: string[],
  { story = 'off', said = [] }: { story?: string; said?: string[] } = {},
): string[] => [
  TRUST,
  ...EFFECTS,
  TAKES,
  ...takes,
  ...numbers,
  ...SHARE,
  `Story format ${story}`,
  ...said,
  ...GO_ON,
]

const FIRST_TRY = [
  'the glass gave way',
  'Shattered, first try',
  'Target',
  'E4',
  'Reps',
  '1',
  'Precision',
  '±0¢',
  'Best lock',
  '2.0s',
]
const HELD = [
  'the glass held, this time',
  'E4 is still waiting for you',
  'Target',
  'E4',
  'Reps',
  '1',
  'Precision',
  '±100¢',
  'Best lock',
  '0.0s',
  'Glass integrity',
  '88%',
]
const NEW_GLASS = 'The damage is real, but a new session starts a fresh glass.'

const SAID: Record<GlassScreen, string[]> = {
  'the first page': [
    'Mercury',
    'Pitch',
    'Glass',
    'Break glass with your voice',
    'This mirror rings at a note near the top of your range. Land it, hold it, and the resonance builds until the glass gives way. Real fracture physics, live in your browser.',
    'Start singing',
    'How it works',
    'Your audio never leaves this device. Takes are recorded on-device and gone when you leave unless you explicitly Keep one in local voice history.',
  ],
  'how it works': [
    'How it works',
    'Calibrate',
    'Slide low to high, like a siren. The glass tunes itself just below your ceiling.',
    'Sing, then hear yourself',
    'Your voice dances in the mirror as you reach for the gold line. After each take it plays back to you. Getting used to your own voice is the exercise.',
    'Shatter it',
    'Every near-miss leaves a real crack. Hold the note and the glass bursts into a hundred shards. Persistence always wins.',
    'Start singing',
    'Back',
  ],

  'the microphone is asked for': [
    ...ASKED,
    'Waiting for microphone permission…',
  ],
  'the microphone is listened to': LISTENING,
  'a microphone with a name is listened to': [
    ...LISTENING,
    'Listening to: Desk Mic',
  ],
  'the only microphone hears little': [
    ...LITTLE,
    "Close other apps that might be using the mic, check the browser's microphone permission, then test again.",
    ...LITTLE_WAYS,
  ],
  'one of two microphones hears little': [
    ...LITTLE,
    "The browser picked Desk Mic. If that's not the mic in front of you, switch it here and test again.",
    ...PICKER,
    ...LITTLE_WAYS,
  ],
  'one of two microphones hears little, and has no name': [
    ...LITTLE,
    "The browser picked a default input. If that's not the mic in front of you, switch it here and test again.",
    ...PICKER,
    ...LITTLE_WAYS,
  ],
  'the other microphone does not open': [
    ...ASKED,
    'Could not open that microphone.',
    ...REFUSED,
  ],
  'the browser refuses the microphone': [
    ...ASKED,
    'Microphone access was denied. Allow microphone access in your browser to continue.',
    ...REFUSED,
  ],
  'another tab has the microphone': [
    ...ASKED,
    'Another Mercury Pitch tab is using your microphone. Close that tab, then try again.',
    ...REFUSED,
  ],
  'the microphone fails without a word': [
    ...ASKED,
    'Microphone access was denied. Allow mic access to continue.',
    ...REFUSED,
  ],
  'the privacy note is open': [
    TRUST,
    'Private by design: your audio never leaves this device. Analysis runs in your browser. Unkept takes are gone when you leave; a take enters local Hear Yourself history only when you choose Keep. Your numbers stay on device.',
    ...LISTENING.slice(1),
  ],

  'the siren is shown': [...CEILING, 'low → high', "I'm ready"],
  'a breath before the siren': [...CEILING, 'low → high', '2'],
  'the siren is sung': [...CEILING, 'F3', LEVEL],
  'the siren was too short': [
    ...CEILING,
    'We could not hear enough of a glide. One more try, a little longer and louder.',
    'low → high',
    "I'm ready",
  ],
  'no siren was heard': [
    "We couldn't hear enough",
    'A quieter room, or singing a little louder, usually fixes it.',
    'Start over',
  ],
  'the glass has its note': ['this glass rings at', 'E4', ...POUR],
  'the glass has a note from what was heard': [
    'We mapped what we heard: this glass rings at',
    'C#4',
    ...POUR,
  ],

  'before the first take': [
    TRUST,
    'Rep 1',
    'Sing to the glass',
    REACH,
    '3',
    'End session',
  ],
  'the first take': take(BREATHE),
  'headphones are asked for': take(BREATHE, chips(), [
    'Speakers would feed back. Headphones only.',
    "I'm wearing headphones",
    'Cancel',
  ]),
  'the voice is heard live': take(BREATHE, chips(), ['Hear yourself live on']),
  'the speakers fed back': take(BREATHE, chips(), [
    LIVE_OFF,
    'That was starting to feed back, so live monitoring turned itself off. Headphones fix it.',
  ]),
  'the take is played back': [
    TRUST,
    'That was you',
    'Getting used to your voice IS the exercise. Shape the room with the sliders.',
    ...EFFECTS,
    TAKES,
    ...onCard(1),
    'End session',
  ],
  'between two takes': rest(),
  'a take is heard again': rest(onCard(1, '4.2s', ['Keep', 'Keep'], 'Pause')),
  'a take is being kept': rest(onCard(1, '4.2s', ['Keep', 'Saving'])),
  'a take has been on its way for long': rest(
    onCard(1, '4.2s', ['Keep', 'Saving']),
    [
      'Still saving: the first save after an update re-indexes the recordings kept on this device. It can take a minute; nothing is lost.',
    ],
  ),
  'the seventh take': [
    TRUST,
    'Rep 7',
    'Sing to the glass',
    'Rest your voice a moment. Steadier beats louder.',
    '2',
    'End session',
  ],

  'the glass bursts': [],
  'shattered at the first try': results(onCard(1, BROKE_IT), FIRST_TRY),
  'shattered on the second': results(
    [...onCard(1), ...onCard(2, BROKE_IT)],
    [
      'the glass gave way',
      'Shattered on rep 2',
      'Target',
      'E4',
      'Reps',
      '2',
      'Precision',
      '±10¢',
      'Best lock',
      '2.1s',
      '90% tighter than rep 1. The reps did their job.',
    ],
  ),
  'the glass held': results(onCard(1), [...HELD, NEW_GLASS]),
  'nothing was sung, and the glass held': results(onCard(1), [
    'the glass held, this time',
    'E4 is still waiting for you',
    'Target',
    'E4',
    'Reps',
    '1',
    'Best lock',
    '0.0s',
    'Glass integrity',
    '100%',
    NEW_GLASS,
  ]),
  'the glass held, and the last visit was another': results(
    [...onCard(1), ...onCard(2)],
    [
      'the glass held, this time',
      'E4 is still waiting for you',
      'Target',
      'E4',
      'Reps',
      '2',
      'Precision',
      '±60¢',
      'Best lock',
      '0.0s',
      'Glass integrity',
      '70%',
      '40% tighter than rep 1. The reps did their job.',
      'Since Tue: target +2 semitones · lock -1.2s · 52¢ tighter',
      NEW_GLASS,
    ],
  ),
  'the card will be a tall one': results(onCard(1), [...HELD, NEW_GLASS], {
    story: 'on',
  }),
  'the card was shared': results(onCard(1, BROKE_IT), FIRST_TRY, {
    said: ['Shared!'],
  }),
  'the card was saved': results(onCard(1), [...HELD, NEW_GLASS], {
    said: ['Saved. Post it anywhere.'],
  }),
  'the card was copied': results(onCard(1, BROKE_IT), FIRST_TRY, {
    said: ['Copied to clipboard!'],
  }),
  'the card could not be copied': results(onCard(1, BROKE_IT), FIRST_TRY, {
    said: ['Copy failed. Use Share instead.'],
  }),
}

/** What the coach says to a voice, and what the readouts say of it. */
const TOLD: Record<Told, [coach: string, readouts: string[]]> = {
  nothing: [BREATHE, chips()],
  'on the note': ['There. Hold it steady.', chips('locked', '14%', '98%')],
  'a little high': ["You're 60¢ sharp. Ease off.", chips('+60¢', '0%', '99%')],
  'a little low': ["You're 69¢ flat. Ease up.", chips('−69¢', '0%', '99%')],
  'too high': ['Come down to the gold line.', chips('+300¢')],
  'too low': ['Slide up to the gold line.', chips('−300¢')],
  'far too high': ['Come down to the gold line.', chips('high')],
  'far too low': ['Slide up to the gold line.', chips('low')],
}

describe('the glass room', () => {
  it.each(Object.keys(SCREENS) as GlassScreen[])(
    'says it when: %s',
    async (name) => {
      expect(saidIn(await SCREENS[name]())).toEqual(SAID[name])
    },
  )

  it.each([
    ['the first page', 'em', 'your'],
    ['one of two microphones hears little', 'strong', 'Desk Mic'],
  ] as const)(
    'sets one word apart from its sentence: %s',
    async (name, tag, word) => {
      const apart = (await SCREENS[name]()).querySelectorAll(tag)
      expect([...apart].map(({ textContent }) => textContent)).toEqual([word])
    },
  )

  it.each(Object.keys(SUNG) as Told[])(
    'coaches a voice that sings: %s',
    async (told) => {
      const [coach, readouts] = TOLD[told]
      expect(saidIn(await toldFor(told))).toEqual(take(coach, readouts))
    },
  )

  it('coaches a glass that is about to break', async () => {
    expect(saidIn(await ringing())).toEqual(
      take('Locked. Keep pouring into it.', chips('locked', '66%', '95%')),
    )
  })

  it('names the ways out at its foot', async () => {
    expect(saidIn(await foot())).toEqual([
      'Powered by TypeGPU',
      '·',
      'Voice Mirror',
      '·',
      'Karaoke Night',
    ])
  })

  it.each([
    ['Voice Mirror', 'Opening the Voice Mirror…'],
    ['Karaoke Night', 'Opening Karaoke Night…'],
  ])('says that %s opens while it loads', async (name, opening) => {
    const link = await leaving(name)
    expect(link.querySelector('[role="status"]')?.textContent).toBe(opening)
  })
})

describe('a take that is kept', () => {
  const KEPT: Record<
    keyof typeof KEEPING,
    [card: readonly [name: string, button: string], notice: string]
  > = {
    'is there': [
      ['Kept', 'Kept'],
      'Take kept in Hear Yourself on this device.',
    ],
    'has no room': [
      ['Retry keeping', 'Retry keep'],
      'This device is too low on browser storage to keep the take. Export or clear space, then retry.',
    ],
    'did not take it': [
      ['Retry keeping', 'Retry keep'],
      'The take could not be kept. Your session copy is still here; retry before leaving Glass.',
    ],
    'failed on the way': [
      ['Retry keeping', 'Retry keep'],
      'The take could not be kept. Your session copy is still here; retry before leaving Glass.',
    ],
  }

  it.each(Object.keys(KEEPING) as (keyof typeof KEEPING)[])(
    'says so on its card and in a notice when it %s',
    async (answer) => {
      const [card, notice] = KEPT[answer]
      const { room, notices } = await kept(KEEPING[answer])
      expect(saidIn(room)).toEqual(rest(onCard(1, '4.2s', card)))
      expect(notices).toEqual([notice])
    },
  )

  it('is stored under its name', async () => {
    await kept(KEEPING['is there'])
    expect(device.asked.map(({ title }) => title)).toEqual([
      'Glass · E4 · Take 1',
    ])
  })
})

describe('a card that is handed on', () => {
  it('goes out with a title and a text, and its numbers on it, once the glass broke', async () => {
    await SCREENS['the card was shared']()
    expect(cards.sent).toEqual([
      {
        title: 'Break glass with your voice',
        text: 'I shattered it: https://mercurypitch.com/glass?utm_source=glasscard&utm_medium=share',
      },
    ])
    expect(paintedLines()).toEqual([
      'Mercury',
      'Pitch',
      '  GLASS',
      'E4',
      'SHATTERED, FIRST TRY',
      'at E4',
      '1 rep  ·  lock 2.0s  ·  ±0¢  ·  resonance 98%',
      'mercurypitch.com/glass',
    ])
  })

  it('goes out with another text while the glass stands, and with the last visit on it', async () => {
    await SCREENS['the glass held, and the last visit was another']()
    await shareCard()
    expect(cards.sent).toEqual([
      {
        title: 'Break glass with your voice',
        text: 'The glass is still standing… for now. https://mercurypitch.com/glass?utm_source=glasscard&utm_medium=share',
      },
    ])
    expect(paintedLines()).toEqual([
      'Mercury',
      'Pitch',
      '  GLASS',
      'E4',
      'THE GLASS HELD, THIS TIME',
      'at E4',
      '2 reps  ·  ±60¢  ·  resonance 0%',
      'Since Tue: target +2 semitones · lock -1.2s · 52¢ tighter',
      'mercurypitch.com/glass',
    ])
  })

  it('says nothing once the sheet was closed without sending', async () => {
    cards.outcome = 'dismissed'
    expect(saidIn(await SCREENS['the card was shared']())).toEqual(
      SAID['shattered at the first try'],
    )
  })
})
