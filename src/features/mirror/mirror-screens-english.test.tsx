// ============================================================
// The Voice Mirror's still parts in English, pinned before they move
// ============================================================
//
// Every line that a visitor reads on the overview, the results and what
// stands on them, the weekly Check-up's then and now, the ask for an account
// and somebody else's voiceprint, and every name and tip beside them, with
// readings that bring out each thing they can say (mirror-screens.fixture
// .tsx). Written on the code that wrote its English in place, and left as it
// was by the move into messages. The doors' own words are held by
// MirrorLanding.test.tsx, and the twin's line for each type of voice by
// twin-peek-line.test.ts.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('./funnel', async (original) =>
  (await import('./mirror-edges.fixture')).fake.funnel(original),
)
vi.mock('@/stores/promo-store', async () =>
  (await import('./mirror-edges.fixture')).fake.promo(),
)
vi.mock('@/features/progress/then-and-now-card', async () =>
  (await import('./mirror-edges.fixture')).fake.checkupCard(),
)
// The two stores under the results have tests of their own.
vi.mock('@/components/shared/StoreChips', () => ({ StoreChips: () => null }))

import { saidIn } from '@/tests/helpers/said-in'
import { twin } from './mirror-card.fixture'
import { leavePage, openPage } from './mirror-page.fixture'
import type { Screen } from './mirror-screens.fixture'
import { rangeResult, revealCard, SCREENS } from './mirror-screens.fixture'

beforeEach(openPage)
afterEach(leavePage)

const BACK_FACE = [
  'picture: ',
  ' your voice twin ',
  'Michael Jackson',
  'The King of Pop',
  'Tenor range',
]
const SHARE = ['tip: Share the clean voiceprint card', 'Share voiceprint']
const UNDER = [
  'tip: Copy a link that opens this voiceprint',
  'Copy link',
  'Open MercuryPitch',
  'Options',
  'Start over',
]
const SAVED = 'Saved on this device. Come back any time to see your delta.'
const FREE_UNDER = [
  'Share my voiceprint',
  'tip: Copy the voiceprint image to the clipboard',
  'Copy',
  'Sing again',
  'Open MercuryPitch',
  'Start over',
]
const OPTIONS = [
  'Card options',
  'name: Close card options',
  'Pitch trace',
  'Draw the glide of your voice across the card.',
  'Story format',
  'Export tall 9:16 for stories instead of square.',
]
const CHECKUP = ['Weekly Check-up', 'Then and now']
const CHECKUP_END = [
  "These readings are this browser's. Anyone who sings on it adds to them.",
  'Share then and now',
  'Sing it once more',
  'Your Check-up keeps the better of your last two takes this week.',
  'Your Check-ups stay in this browser. A free account keeps every one, on every device. Create a free account',
]
const KEEP = [
  'Keep your voiceprints',
  'A free account keeps every one you make, this one included, on any device you sign in on.',
]
const STEPS = [
  'Sing a few notes and we map your range, then name a famous singer of your voice type, like the one above.',
  'Keep going for about a minute and we measure your accuracy and steadiness, so your next take has something to beat.',
  'Meet your voice',
]

type Held = Exclude<Screen, `the door ${string}`>

const SAID: Record<Held, readonly string[]> = {
  'how it works': [
    'How it works',
    'Three little tasks, one voiceprint',
    "Watch what to do. The timed part takes about a minute, and each task starts when you say you're ready.",
    '1',
    'Glide up',
    'name: Animated demo: Slide like a siren, from your lowest comfy note to your highest comfortable note.',
    'Slide like a siren, from your lowest comfy note to your highest comfortable note.',
    '2',
    'Glide down',
    'name: Animated demo: Then slide back down, top to bottom. Same siren, reversed.',
    'Then slide back down, top to bottom. Same siren, reversed.',
    '3',
    'Hold a note',
    'name: Animated demo: Pick any comfortable note and keep it steady. The ring tightens.',
    'Pick any comfortable note and keep it steady. The ring tightens.',
    '4',
    'Sing it back',
    'name: Animated demo: Hear a tone, then match it with your voice. Any octave counts.',
    'Your turn. Sing it back.',
    'Hear a tone, then match it with your voice. Any octave counts.',
    'name: Showing step 1 of 4',
    "Let's go",
    'Only you can hear you.',
    'Back',
  ],
  'a whole run': [
    'Since 5 Oct: span 24 to 26 semitones',
    'Accuracy',
    '64',
    'tip: C4: bullseye',
    'tip: C#4: hit',
    'tip: D4: close',
    'tip: D#4: miss',
    'tip: E4: no note heard',
    "You hit 2 of 5 targets within a third of a semitone. That's a trainable skill, and this is the honest baseline.",
    'You scoop ~180 ms into notes. Try landing the pitch directly.',
    'name: Your voiceprint: C3 to D5, 26 semitones, accuracy 64, steadiness 81. Reveal your voice twin',
    ...BACK_FACE,
    'tap to meet your voice twin',
    'Steadiness',
    '81',
    'Your hold drifted ~3.2 cents/sec flat with ±12 cents of wobble.',
    "Vibrato 5.6 Hz, ±38 cents. That's a feature, not scored against you.",
    ...SHARE,
    ...UNDER,
    SAVED,
  ],
  'a clean run, the twin met': [
    'Accuracy',
    '64',
    'tip: C4: bullseye',
    'tip: C#4: hit',
    'tip: D4: hit',
    'You hit 3 of 3 targets within a third of a semitone.',
    'Clean onset: you settle in ~80 ms.',
    'name: Show your voiceprint',
    ...BACK_FACE,
    'tip: A playful range match. Voice type and the legend you overlap with depend on more than range, so it stays a hint.',
    'Tenor · like Michael Jackson',
    'flip back',
    'Steadiness',
    '81',
    'Your hold drifted ~1.5 cents/sec sharp with ±12 cents of wobble.',
    ...SHARE,
    "tip: Share the card with your twin's portrait behind the data",
    'Share with twin',
    ...UNDER,
    SAVED,
  ],
  'the range test, its accuracy read': [
    'Vocal range result',
    'Your vocal range: C3–D5',
    '26 semitones · closest overlap: Tenor',
    'The voice-type overlap is a broad guide, not a verdict; comfortable tessitura and tone matter too. Accuracy and steadiness follow below.',
    'Accuracy',
    '64',
    'tip: C4: hit',
    "You hit 1 of 1 targets within a third of a semitone. That's a trainable skill, and this is the honest baseline.",
    'name: Your voiceprint: C3 to D5, 26 semitones, accuracy 64. Reveal your voice twin',
    ...BACK_FACE,
    'tap to meet your voice twin',
    ...SHARE,
    ...UNDER,
    SAVED,
  ],
  'the voice-type test, its steadiness read': [
    'Vocal range result',
    'Your vocal range: C3–D5',
    '26 semitones',
    'The voice-type overlap is a broad guide, not a verdict; comfortable tessitura and tone matter too. Accuracy and steadiness follow below.',
    'name: Your voiceprint: C3 to D5, 26 semitones, steadiness 81',
    'Steadiness',
    '81',
    'Your hold drifted ~3.2 cents/sec flat with ±12 cents of wobble.',
    ...SHARE,
    ...UNDER,
    SAVED,
  ],
  'a range and nothing more': [
    'name: Your voiceprint: C3 to D5, 26 semitones. Reveal your voice twin',
    ...BACK_FACE,
    'tap to meet your voice twin',
    ...SHARE,
    ...UNDER,
    SAVED,
  ],
  'nothing read': [
    'name: Your voiceprint',
    "We couldn't map a range this time. A quieter room usually fixes it.",
    ...SHARE,
    ...UNDER,
    SAVED,
  ],
  'a free take of a mover': [
    'C3 – D5 · in use',
    'You live around C4 · comfortable middle A3–E4',
    'Breath',
    '7 phrases: median 3.3 s, longest 6.0 s. Solid breath support.',
    'Style',
    "You're a mover: lots of melodic motion.",
    'Vibrato',
    "5.6 Hz, ±38 cents on your longest note. That's a feature worth keeping.",
    ...FREE_UNDER,
  ],
  'a free take of a sustainer': [
    'C3 – D5 · in use',
    'You live around C4 · comfortable middle A3–E4',
    'Breath',
    '1 phrases: median 5.9 s, longest 5.9 s. Breath support to build on.',
    'Style',
    "You're a sustainer: you live in held notes.",
    ...FREE_UNDER,
  ],
  'a free take in between, with no range': [
    '— – — · in use',
    'You live around C4 · comfortable middle A3–E4',
    'Style',
    'You balance held notes and melodic motion.',
    ...FREE_UNDER,
  ],
  'a free take nobody heard': [
    "We couldn't hear enough",
    'A quieter room (or singing a little louder) usually fixes it.',
    'Try again',
  ],
  'the twin, hidden': [
    'name: Reveal your voice twin',
    'picture: ',
    ' your voice twin ',
    'Freddie Mercury',
    'Champion of the mic stand',
    'Tenor range',
    'tap to meet your voice twin',
  ],
  'the twin, shown': [
    'name: Show your voiceprint',
    'picture: ',
    ' your voice twin ',
    'Freddie Mercury',
    'Champion of the mic stand',
    'Tenor range',
    'tip: A playful range match. Voice type and the legend you overlap with depend on more than range, so it stays a hint.',
    'Tenor · like Freddie Mercury',
    'flip back',
  ],
  'the card with no twin': ['name: Your voiceprint'],
  "the card's options": [...OPTIONS, 'Copy card image', 'Sing the Universe'],
  "the card's options, the twin met": [
    ...OPTIONS,
    'Trace on twin',
    'Off keeps your twin’s face clean.',
    'Data on twin',
    'Show range, accuracy and steadiness instead of the caption.',
    'Copy card image',
    'Sing the Universe',
  ],
  'then and now, moved': [
    ...CHECKUP,
    'Then',
    '5 Oct and 9 Oct',
    'Range',
    'G2 to C4',
    'Accuracy',
    '60',
    'Steadiness',
    '70',
    'Now',
    '19 Oct',
    'Range',
    'F2 to C#4',
    'Accuracy',
    '69',
    'Steadiness',
    '64',
    'Range',
    '3 semitones wider',
    'Accuracy',
    'Up 9',
    'Steadiness',
    'Down 6',
    '9 practice sessions in between',
    ...CHECKUP_END,
  ],
  'then and now, about the same': [
    ...CHECKUP,
    'Then',
    '5 Oct',
    'Range',
    'G2 to C4',
    'Accuracy',
    '60',
    'Steadiness',
    '70',
    'Now',
    '19 Oct',
    'Range',
    'G2 to C4',
    'Accuracy',
    '61',
    'Steadiness',
    '72',
    'Range',
    'About the same, 17 and 17 semitones',
    'Accuracy',
    'About the same, 60 and 61',
    'Steadiness',
    'About the same, 70 and 72',
    '1 practice session in between',
    ...CHECKUP_END,
  ],
  'then and now, readings missing': [
    ...CHECKUP,
    'Then',
    '5 Oct',
    'Range',
    'No clean read',
    'Accuracy',
    'Not measured',
    'Steadiness',
    '70',
    'Now',
    '19 Oct',
    'Range',
    'G2 to C4',
    'Accuracy',
    '60',
    'Steadiness',
    'Not measured',
    ...CHECKUP_END,
  ],
  'its card shared': ['Shared.'],
  'its card saved': ['Saved as a picture.'],
  'its card not made': ["The card couldn't be made. Try again."],
  'the ask for an account': [...KEEP, 'Create my free account'],
  'the ask, with a gift until a day': [
    ...KEEP,
    'Launch gift · until 1 January',
    'Up to 30 free song separations',
    'Sing your favorite songs at Karaoke Night and see how you score.',
    'Create my free account',
    'Your gift arrives when your email is confirmed.',
  ],
  'the ask, with a gift and what using it earns': [
    ...KEEP,
    'Launch gift · until 1 January',
    'Up to 5 free song separations',
    'Sing your favorite songs at Karaoke Night and see how you score.',
    'Use all 5 by 14 January and your next credit pack comes with 30 extra credits.',
    'Create my free account',
    'Your gift arrives when your email is confirmed.',
  ],
  'the ask, opening its form': [...KEEP, 'Opening…'],
  'the ask, whose form did not load': [
    ...KEEP,
    'Create my free account',
    "The sign-up form didn't load. Check your connection and reload the page; your voiceprint stays saved here.",
  ],
  'theirs, with a twin and a name': [
    'Someone sent you this',
    "Cher is Marko's voice twin",
    'C3 to D5',
    '2 octaves + 2 semitones',
    'Accuracy',
    '87 / 100',
    'Steadiness',
    '92 / 100',
    ...STEPS,
  ],
  'theirs, with a twin': [
    'Someone sent you this',
    'Cher is their voice twin',
    'A3 to A4',
    '1 octave',
    ...STEPS,
  ],
  'theirs, with a name': [
    'Someone sent you this',
    "Marko's voiceprint",
    'C4 to C#5',
    '1 octave + 1 semitone',
    ...STEPS,
  ],
  'theirs, with neither': [
    'Someone sent you this',
    'Their voiceprint',
    'C4 to G4',
    '7 semitones',
    'Accuracy',
    '40 / 100',
    ...STEPS,
  ],
}

describe('what each part says', () => {
  it.each(Object.keys(SAID) as Held[])('%s', async (name) => {
    expect(saidIn(await SCREENS[name]())).toEqual(SAID[name])
  })
})

describe('the type of a voice', () => {
  // The seven that a range is given, and one spelt as no list has it.
  it.each([
    ['Bass', 'Bass range', 'BASS   R A N G E'],
    ['Bass-baritone', 'Bass-baritone range', 'BASS-BARITONE   R A N G E'],
    ['Baritone', 'Baritone range', 'BARITONE   R A N G E'],
    ['Tenor', 'Tenor range', 'TENOR   R A N G E'],
    ['Alto', 'Alto range', 'ALTO   R A N G E'],
    ['Mezzo-soprano', 'Mezzo-soprano range', 'MEZZO-SOPRANO   R A N G E'],
    ['Soprano', 'Soprano range', 'SOPRANO   R A N G E'],
    ['baritone', 'baritone range', 'BARITONE   R A N G E'],
  ])('is said the same way everywhere: %s', async (type, range, onCard) => {
    const card = saidIn(await revealCard({ voiceType: type, revealed: true }))
    expect(card).toContain(range)
    expect(card).toContain(`${type} · like Freddie Mercury`)
    expect(saidIn(await rangeResult(type))).toContain(
      `26 semitones · closest overlap: ${type}`,
    )
    expect(twin({ voiceType: type })).toContain(onCard)
  })
})
