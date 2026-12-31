// ============================================================
// Voice Mirror, the messages: the screens it opens on
// ============================================================
//
// TRANSLATOR NOTE. Voice Mirror is a page of the website that listens to
// somebody sing for about a minute and shows them their voice: the range they
// reach, their type of voice and a famous singer of that type. Nobody needs
// an account for it, and most who open it have never seen the app: an ad, a
// search or a friend brought them. It has five doors, each with an address
// and a promise of its own:
//
//   vocal-range    "what is my vocal range?"
//   voice-type     "which type of voice do I have?"
//   singer-match   "which singer has my vocal range?"
//   voice-mirror   the page's own door, with the voice twin
//   free-sing      sing anything for 40 seconds, with no tasks
//
//   range          from the lowest to the highest note somebody sings
//   voice type     one of six, from bass to soprano: a guide, not a verdict
//   voice twin     a famous singer whose type of voice is theirs. Playful
//   voiceprint     the picture that comes out of it (voiceprint.messages.ts
//                  in src/lib)
//   to glide       to slide the voice from one note to another without a
//                  break, as a siren does
//
// Never write where the sound goes or does not go ("nothing is uploaded"):
// the promise is "Only you can hear you."

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── The doors ──
  // The title of each door, very large. `{lit}` is its last words, shining in
  // two colors, with the full stop or the question mark: put them where your
  // sentence has them. A search result and an ad promised these words.
  headline: select({
    'vocal-range': 'Find your {lit}',
    'voice-type': 'Find your {lit}',
    'singer-match': 'Which singer has {lit}',
    'voice-mirror': 'Meet your {lit}',
    'free-sing': 'Just {lit}',
  }),
  lit: select({
    'vocal-range': 'vocal range.',
    'voice-type': 'voice type.',
    'singer-match': 'your vocal range?',
    'voice-mirror': 'voice twin.',
    'free-sing': 'sing.',
  }),
  // Under it: what happens and what comes of it. Promise no more than the
  // English does.
  lede: select({
    'vocal-range':
      'Glide from your lowest comfortable note to your highest comfortable note. Your result leads with both notes, your span in semitones and a broad voice-type guide; two short follow-ups add accuracy and steadiness.',
    'voice-type':
      'Glide from your lowest comfortable note to your highest comfortable note. Your result shows which of six voice types, from bass to soprano, your range overlaps most: a guide, not a verdict. Two short follow-ups add accuracy and steadiness.',
    'singer-match':
      'Glide from your lowest comfortable note to your highest and back. We measure the notes you actually reach, place your range in one of six voice types and introduce a famous singer of that type, on a card you can keep or share.',
    'voice-mirror':
      'Sing a couple of short tasks. We find your range, name a legend of your voice type, then map your voice as a voiceprint you can share.',
    'free-sing':
      'Forty seconds of anything you like. Your shower song counts. No targets and no score: we measure the range you actually use, the note you keep coming back to, and how long your phrases run.',
  }),
  // The one large button.
  start: select({
    'vocal-range': 'Test my vocal range',
    'voice-type': 'Find my voice type',
    'singer-match': 'Find my singer',
    'voice-mirror': 'Find my voice twin',
    'free-sing': 'Just sing · 40 s',
  }),
  // Under it, a quiet one that opens the overview of the tasks. The last two
  // are the overview's own heading too, small over its title.
  howItWorks: select({
    'vocal-range': 'How the test works',
    'voice-type': 'How the test works',
    'singer-match': 'How the match works',
    'voice-mirror': 'How it works',
    'free-sing': 'How it works',
  }),
  // At the foot, a link to the website's game Break Glass, where a held note
  // shatters a glass.
  breakGlass: 'Break glass with your voice',

  // ── The "i" in the corner ──
  // Its name to a screen reader, and the note it opens: the promise, then how
  // it is kept. The promise stands alone under the overview of the tasks.
  privacy: 'Privacy: how your audio is handled',
  onlyYou: 'Only you can hear you.',
  analyzedHere: 'The analysis runs here, in your browser.',

  // ── A voiceprint that somebody sent ──
  // The first screen of a link from a friend: small over the title, then the
  // title. `{singer}` is the friend's voice twin and `{name}` the friend's
  // name, where the link carries them.
  sentToYou: 'Someone sent you this',
  twinOf: "{singer} is {name}'s voice twin",
  theirTwin: '{singer} is their voice twin',
  voiceprintOf: "{name}'s voiceprint",
  theirVoiceprint: 'Their voiceprint',
  // How far the friend's voice reaches, under its two notes: "2 octaves + 2
  // semitones", or one of the two alone. An octave has twelve semitones.
  octaves: plural({ one: '{n} octave', other: '{n} octaves' }),
  semitones: plural({ one: '{n} semitone', other: '{n} semitones' }),
  // What the reader can do now, as steps 1 and 2, and the button under them.
  firstStep:
    'Sing a few notes and we map your range, then name a famous singer of your voice type, like the one above.',
  secondStep:
    'Keep going for about a minute and we measure your accuracy and steadiness, so your next take has something to beat.',
  meetYours: 'Meet your voice',
} as const

export type MirrorStartMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, where a line is 350 px
 * wide. Found by drawing English and Spanish in the web build. The page draws
 * in the device's own font: here Inter.
 *
 *   headline, lit   a title on two lines, 600 at 32 px (14.7 px a character).
 *                   The two together, `{lit}` counted as written: Italian's
 *                   "ha la tua estensione?" is 21 and what stands before it
 *                   24, Croatian's are 18 and 27. A third line pushes the
 *                   button under it down by 33 px
 *   start,          a button on one line, 600 at 17 px (8.3 px)
 *   meetYours
 *   howItWorks      small over the overview's title, 400 at 13.6 px in
 *                   capitals, 1.9 px apart (10 px). The button holds 43
 *   breakGlass      a link on one line, 500 at 13.6 px (6.6 px)
 *   sentToYou       a line over the title, 600 at 12.5 px in capitals, 2 px
 *                   apart (9.5 px)
 *   octaves,        the two and " + " on one line of 304 px, 400 at 15.2 px:
 *   semitones       40 characters together
 *
 * The title of a voiceprint that somebody sent holds names of any length, and
 * wraps.
 */
const BUDGETS = {
  headline: 27,
  lit: 21,
  start: 30,
  meetYours: 30,
  howItWorks: 34,
  breakGlass: 43,
  sentToYou: 36,
  octaves: 18,
  semitones: 18,
} as const

export const MIRROR_START = /* @__PURE__ */ defineCopy(
  'i18n:mirror-start',
  EN,
  {
    es: () => import('./mirror-start.messages.es'),
    de: () => import('./mirror-start.messages.de'),
    fr: () => import('./mirror-start.messages.fr'),
    it: () => import('./mirror-start.messages.it'),
    hr: () => import('./mirror-start.messages.hr'),
  },
  { budgets: BUDGETS },
)
