// ============================================================
// Voice Mirror as it runs, in English, pinned before its words move
// ============================================================
//
// Every line that a singer reads between Start and the results, and every
// name and tip beside them, screen by screen (mirror-run.fixture.tsx), with
// the title and the words that go out with each card. Written on the code
// that wrote its English in place, and left as it was by the move into
// messages. What stands on the screens without a take is
// mirror-screens-english.test.tsx's; the painted card's lines are
// mirror-card-english.test.ts's.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('./funnel', async (original) =>
  (await import('./mirror-edges.fixture')).fake.funnel(original),
)
vi.mock('@/stores/promo-store', async () =>
  (await import('./mirror-edges.fixture')).fake.promo(),
)
vi.mock('@/lib/pitch-f0-stream', async () =>
  (await import('./mirror-edges.fixture')).fake.stream(),
)
vi.mock('@/lib/mic-manager', async () =>
  (await import('./mirror-edges.fixture')).fake.manager(),
)
vi.mock('@/lib/card-share', async (original) =>
  (await import('./mirror-edges.fixture')).fake.cards(original),
)

import { saidIn } from '@/tests/helpers/said-in'
import { leavePage, openPage } from './mirror-page.fixture'
import type { RunScreen } from './mirror-run.fixture'
import { everyCardSent, RUN } from './mirror-run.fixture'

beforeEach(openPage)
afterEach(leavePage)

const TRUST = [
  'name: Privacy: how your audio is handled',
  'Only you can hear you. The analysis runs here, in your browser.',
]
const ASKED = [...TRUST, 'One thing first']
const REFUSED = ['Try again', 'Back to start']
const LEFT = ['Test again', 'Continue anyway', 'Back to start']
const LEVEL = 'tip: Microphone input level'

const UP = [
  'Task 1 of 3',
  'Glide up',
  'Slide like a siren, from your lowest comfy note to your highest comfortable note.',
]
const DOWN = [
  'Task 1 of 3',
  'Glide down',
  'Now slide back down, top to bottom. Same siren, reversed.',
]
const HOLD = [
  'Task 2 of 3',
  'Hold',
  'Pick any comfortable note and hold it steady. The ring tightens as you hold.',
]
const MATCH = [
  'Task 3 of 3',
  'Match',
  'Listen to the tone, then match it back. Any octave counts.',
]
const FREE = [
  'Free take',
  'Anything you like, for 40 seconds. Your shower song counts. No targets, no judgment: we map what your voice actually does.',
]

const UNIVERSE = [
  'Sing the Universe',
  'Short melodies made from real cosmic data, fitted to your range. Listen, then sing them back.',
]
const MELODIES = [
  'Orion Rising',
  "Orion's belt and shoulders, sung by declination: one semitone per degree of sky.",
  'Star positions: ESA Gaia / Hipparcos',
  'Pulsar Clock',
  'Five famous pulsars: each spin frequency octave-shifted into your voice.',
  'Spin rates: ATNF pulsar catalogue',
  'The Perseus Note',
  'The deepest note observed in the universe: the Perseus cluster black hole hums a B♭. Hold it, 57 octaves up.',
  'NASA Chandra X-ray Observatory (2003)',
]

const SAID: Record<RunScreen, readonly string[]> = {
  'the microphone, not answered yet': [
    ...ASKED,
    'Waiting for microphone permission…',
  ],
  'the microphone, refused': [
    ...ASKED,
    'Microphone access was denied. Allow microphone access in your browser to continue.',
    ...REFUSED,
  ],
  'the microphone, held by another tab': [
    ...ASKED,
    'Another Mercury Pitch tab is using your microphone. Close that tab, then try again.',
    ...REFUSED,
  ],
  'the microphone, failed without a word': [
    ...ASKED,
    'Microphone access was denied. Allow mic access to continue.',
    ...REFUSED,
  ],
  'the microphone, listened to': [
    ...ASKED,
    'Checking your microphone. Say "ahh"…',
    LEVEL,
  ],
  'the microphone, listened to by its name': [
    ...ASKED,
    'Checking your microphone. Say "ahh"…',
    LEVEL,
    'Listening to: USB Mic',
  ],
  'hears little, and no other microphone': [
    ...ASKED,
    "We're not hearing much from your microphone.",
    "Close other apps that might be using the mic, check the microphone permission in your phone's browser settings, then test again.",
    LEVEL,
    ...LEFT,
  ],
  'hears little, with another microphone': [
    ...ASKED,
    "We're not hearing much from your microphone.",
    "The browser picked USB Mic. If that's not the mic in front of you, switch it here and test again.",
    'Microphone',
    'USB Mic',
    'Microphone',
    LEVEL,
    ...LEFT,
  ],
  'hears little, and nobody knows which': [
    ...ASKED,
    "We're not hearing much from your microphone.",
    "The browser picked a default input. If that's not the mic in front of you, switch it here and test again.",
    'Microphone',
    'USB Mic',
    'Microphone',
    LEVEL,
    ...LEFT,
  ],
  'another microphone, which does not open': [
    ...ASKED,
    'Could not open that microphone.',
    ...REFUSED,
  ],
  'the glide up, shown': [
    ...UP,
    'name: Animated demo: Slide like a siren, from your lowest comfy note to your highest comfortable note.',
    "I'm ready",
  ],
  'the glide up, counted in': [...UP, 'Ready…', 'Take a breath.', '3', LEVEL],
  'the glide up, sung': [...UP, 'Your turn. Slide up.', LEVEL],
  'the glide up, sung long enough': [
    ...UP,
    'Your turn. Slide up.',
    LEVEL,
    "I'm done",
    "We keep what we've heard.",
  ],
  'the glide down, shown': [
    ...DOWN,
    'name: Animated demo: Now slide back down, top to bottom. Same siren, reversed.',
    "I'm ready",
  ],
  'the glide down, sung': [...DOWN, 'Your turn. Slide down.', LEVEL],
  'the held note, shown': [
    ...HOLD,
    'name: Animated demo: Pick any comfortable note and hold it steady. The ring tightens as you hold.',
    "I'm ready",
  ],
  'the held note, sung': [...HOLD, 'Your turn. Hold it.', LEVEL],
  'the twin': [
    ...TRUST,
    'picture: ',
    ' your voice twin ',
    'Michael Jackson',
    'The King of Pop',
    'Tenor range',
    'Michael Jackson: a famous tenor, the voice type your range overlaps most. A broad guide, not a verdict.',
    'Add my accuracy score',
    'Copy a link to this',
    'Five short notes to sing back (about a minute).',
  ],
  'the twin, its link copied': [
    'Link copied. Paste it anywhere and it shows your twin.',
  ],
  'the twin, its link refused': ['The link could not be copied here.'],
  'back at the twin, the microphone refused': [
    'Microphone access was denied. Allow microphone access in your browser to continue.',
  ],
  'back at the twin, hearing little': [
    "We're not hearing much from your microphone.",
  ],
  'the five notes, shown': [
    ...MATCH,
    'Note 1 of 5',
    'name: Animated demo: Listen to the tone, then match it back. Any octave counts.',
    'Listen…',
    "I'm ready",
  ],
  'the five notes, their demo counting in': [
    'name: Animated demo: Listen to the tone, then match it back. Any octave counts.',
    'Ready…',
  ],
  'the five notes, their demo singing': [
    'name: Animated demo: Listen to the tone, then match it back. Any octave counts.',
    'Your turn. Sing it back.',
  ],
  'the five notes, about to start': [
    ...MATCH,
    'Note 1 of 5',
    'Ready…',
    'Here comes the first note.',
  ],
  'a note, played': [...MATCH, 'Note 1 of 5', 'listen…'],
  'a note, counted in': [
    ...MATCH,
    'Note 1 of 5',
    'Ready…',
    'Keep that note in your head.',
    '3',
    LEVEL,
  ],
  'a note, sung': [...MATCH, 'Note 1 of 5', 'Your turn. Sing it back.', LEVEL],
  'a note, not heard': [
    ...MATCH,
    "Note 1 of 5. We couldn't hear a note there. One more try!",
    'Ready…',
    LEVEL,
  ],
  'Free Sing, counted in': [...FREE, 'Ready…', 'Take a breath.', '3', LEVEL],
  'Free Sing, sung': [...FREE, 'Your turn. Sing anything.', LEVEL],
  'Free Sing, sung long enough': [
    ...FREE,
    'Your turn. Sing anything.',
    LEVEL,
    "I'm done",
    "We keep what we've heard.",
  ],
  'the results, their link copied': [
    'Link copied. Paste it anywhere and it shows your card.',
  ],
  'the results, their link refused': ['The link could not be copied here.'],
  'the results, the card shared': ['Shared!'],
  'the universe, by its address': [
    ...UNIVERSE,
    ...MELODIES,
    'Back to Voice Mirror',
  ],
  'the universe, from the results': [
    ...UNIVERSE,
    ...MELODIES,
    'Back to results',
  ],
  'a melody, the microphone refused': [
    ...UNIVERSE,
    "We couldn't open the microphone. Check the browser's mic permission and try again.",
    ...MELODIES,
    'Back to results',
  ],
  'a melody, played': [
    'Orion Rising',
    "Orion's belt and shoulders, sung by declination: one semitone per degree of sky.",
    'listen…',
  ],
  'a melody, its first note played': [
    'Orion Rising',
    'Note 1 of 5: F3 (any octave counts)',
    'listen…',
  ],
  'a melody, its first note sung': [
    'Orion Rising',
    'Note 1 of 5: F3 (any octave counts)',
    LEVEL,
  ],
  'a melody, scored': [
    'The Perseus Note',
    '100 / 100',
    'tip: A#3',
    'NASA Chandra X-ray Observatory (2003)',
    'Share it',
    'tip: Copy the card image to the clipboard',
    'Copy',
    'Sing another',
    'Done',
  ],
  'a melody, its card shared': ['Shared!'],
  'a melody, its card saved': ['Saved. Post it anywhere.'],
  'a melody, its card copied': ['Copied to clipboard!'],
}

describe('what each screen says', () => {
  it.each(Object.keys(RUN) as RunScreen[])('%s', async (name) => {
    expect(saidIn(await RUN[name]())).toEqual(SAID[name])
  })
})

describe('what goes out with a card', () => {
  it('has a line on top, a title and the words beside its link', async () => {
    expect(await everyCardSent()).toEqual([
      ['✦ FREE SING', 'My voiceprint', 'My voice, mapped: (link)'],
      ['✦ The Perseus Note · 100', 'My voiceprint', 'My voice, mapped: (link)'],
      ['C3 to D5', 'My voiceprint', 'My voice, mapped: (its own link)'],
      [
        'Y O U R   V O I C E   T W I N',
        'My voiceprint',
        'Michael Jackson is my voice twin: (its own link)',
      ],
    ])
  })
})
