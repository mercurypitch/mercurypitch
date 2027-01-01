// ============================================================
// The seven weeks of the Ascent, the messages
// ============================================================
//
// TRANSLATOR NOTE. The Ascent is the website's guided path: seven weeks of
// singing practice, each with a theme. These are the words of each week, on
// the Path page and on the card that opens there when a week is tapped. A
// beginner reads them alone, with no teacher in the room, so they are what a
// good teacher would say: short, calm and concrete. The singer is `you`, as
// everywhere in the app.
//
// The cases are the themes, in the order the weeks are sung:
//
//   foundations   week 1, gentle warm-ups and one steady note
//   breath        week 2, steady air, and a note that grows and fades
//   range         week 3, higher and lower notes, touched lightly
//   ear           week 4, hear a note right, then sing it right
//   agility       week 5, quick and clean patterns
//   tone          week 6, vibrato and the color of the voice
//   recovery      week 7, light singing, and a look back
//
// The craft's own words come back from week to week. Take the one a singing
// teacher in your language would use, and use it each time:
//
//   lip roll      the lips flutter on the breath: "brrr"
//   siren         a glide through the whole voice, up and down
//   swell         one note, from soft to loud and back
//   drone         one note that sounds on and never stops, to tune against
//   run           several notes sung quickly, one after another
//
// The Ear Lab is the website's room for training one's hearing, and its name
// stays in English. The links under a week lead to other people's videos:
// their titles and names stay as their makers wrote them, and are not here.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── What a week is called ──
  // The theme in a word, in capitals: beside the week's orb on the trail,
  // over its title in the list, and on its card after the number of the week
  // ("Week 4 · Ear").
  theme: select({
    foundations: 'Foundations',
    breath: 'Breath',
    range: 'Range',
    ear: 'Ear',
    agility: 'Agility',
    tone: 'Tone',
    recovery: 'Recovery',
  }),
  // The heading of its card and of its row in the list. Home says it too,
  // after the week in hand: "Week 3 · Reach New Notes". The first is the
  // singer's own voice, found.
  title: select({
    foundations: 'Find Your Instrument',
    breath: 'Breath & Power',
    range: 'Reach New Notes',
    ear: 'Tuning & Ear',
    agility: 'Flexibility & Runs',
    tone: 'Tone & Vibrato',
    recovery: 'Recovery',
  }),
  // In small print under the title in the list: what is trained. Where it says
  // the theme's word, say that one here as well.
  subtitle: select({
    foundations: 'Foundations',
    breath: 'Dynamics',
    range: 'Range',
    ear: 'Ear Training',
    agility: 'Agility',
    tone: 'Expression',
    recovery: 'The Gentle Week',
  }),

  // ── On the card ──
  // First, what the week is for.
  focus: select({
    foundations:
      'Gentle warm-ups that wake the voice without strain: lip rolls, sirens and steady tones. This week is about meeting your instrument, not pushing it.',
    breath:
      'The engine under every note. Build breath support, then shape it: swelling a note from soft to strong and back without losing pitch.',
    range:
      'Extend your range the safe way: gliding sirens and small leaps that visit high and low notes lightly before you ever hold them.',
    // A cent is the hundredth part of a semitone.
    ear: 'Train the ear that steers the voice. Hear an interval, then sing it back true: scale degrees, fifths and echoes, tuned against a drone. The Ear Lab measures the same hearing in cents, so this is the week you can watch the number move.',
    agility:
      'Speed built on accuracy. Crisp staccato, clean scale runs and quick arpeggios: small patterns first, tempo only when every note lands.',
    tone: 'Color, earned last for a reason: vibrato and dynamics only bloom on top of steady breath. Shape notes you can already hold.',
    recovery:
      'Rest is training too. Light, easy warm-ups, soft echoes, and time to listen back at how far your voice has climbed.',
  }),
  // Then, beside a quotation mark, what a coach would say about it. `We` is
  // the singer and the coach.
  coach: select({
    foundations:
      "If it feels effortless, you're doing it right. We're not chasing big notes yet. We're teaching your voice that singing can feel easy.",
    breath:
      'Power comes from steady air, never from squeezing the throat. Think of leaning on the breath, not pushing it out.',
    range:
      'Visit new notes like a guest: lightly, briefly. Range grows by touching the edges often, not by forcing them.',
    ear: 'Your voice can only sing as true as your ear can hear. Listen all the way to the note, then let your voice match what you heard.',
    agility:
      'Slow and clean beats fast and blurry every time. Earn each step up in tempo, and the speed will feel like it arrived on its own.',
    tone: 'Vibrato is the sign of a relaxed, well-supported note, never something to force. Set the note up, then let it shimmer.',
    // The summit is the end of the Ascent.
    recovery:
      'Rest is where the gains settle in. Sing for joy this week, look back at how far you have come, and arrive at the summit fresh.',
  }),
  // Then the week's goals, three or four in a list, with no full stop: what
  // the singer does, or can do by the end of the week.
  goal: select({
    // Foundations.
    'warm-up-daily': 'Warm up daily with lip rolls and sirens',
    'steady-note': 'Hold one steady, comfortable note for 6 seconds',
    'feel-easy': 'Learn what "easy" singing feels like',
    // Breath.
    'swell-one-breath': 'Swell a note soft-loud-soft in one breath',
    'steady-pitch': 'Keep pitch steady while volume changes',
    'longer-exhales': 'Longer, steadier exhales day by day',
    // Range.
    'glide-past-top': 'Glide smoothly past your comfortable top note',
    'octave-leaps': 'Land octave leaps without reaching or strain',
    'one-new-note': 'Touch one new note at each end of your range',
    // Ear. A Calibration is the Ear Lab's sealed test, which marks the
    // singer's number: `calibration` in
    // src/features/ear-lab/threshold-drill.messages.ts has its name.
    'sing-back': 'Sing back intervals on the first try',
    'against-drone': 'Hold your line against a drone',
    'echo-phrases': 'Echo short phrases accurately',
    'two-calibrations': 'Take an Ear Lab Calibration at both ends of the week',
    // Agility.
    'five-note-scale': 'Run a five-note scale cleanly at speed',
    'short-staccato': 'Keep staccato notes short and centered',
    'two-patterns': 'String two patterns together without smearing',
    // Tone.
    'even-vibrato': 'Let an even vibrato appear on a held note',
    'bright-to-warm': 'Shade one phrase from bright to warm',
    'finish-notes': 'Finish notes with intention, not collapse',
    // Recovery.
    'light-sessions': 'Keep every session light and easy',
    'favorite-phrase': 'Sing one favorite phrase from earlier weeks',
    'arrive-rested': "Arrive at week's end rested, not spent",
  }),
} as const

export type PathWeeksMessages = typeof EN

/** A week's goal, by the case that says it. */
export type PathGoal = keyof PathWeeksMessages['goal']['cases']

/**
 * The longest text each tight slot holds, measured in the web build. What is
 * not listed wraps.
 *
 *   theme   beside an orb of the trail, one word in 132 px at 320 px (165 at
 *           390), Inter 650 at 13 px in capitals (9.9 px a letter)
 *   title   the heading of Home's card, after the week's number (`week` in
 *           ascent-card.messages.ts): one line of 227 px at 390 px, Inter
 *           650 at 15 px (7.8 px a character), so 29 for the two together.
 *           "Week 1 · Find Your Instrument" has them all: a longer word for
 *           the week takes its room from the title
 */
const BUDGETS = {
  theme: 13,
  title: 20,
} as const

export const PATH_WEEKS = /* @__PURE__ */ defineCopy(
  'i18n:path-weeks',
  EN,
  {},
  { budgets: BUDGETS },
)
