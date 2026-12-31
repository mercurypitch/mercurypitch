// ============================================================
// The badges, the messages: each one's name and its two lines
// ============================================================
//
// TRANSLATOR NOTE. A badge is a medal with a picture on it, which a singer
// earns once and keeps. The app says so the moment it is earned ("New
// badge: On Fire"), and the Progress page has them all in a cabinet: the
// ones earned, and the others with a lock and how to earn them.
//
// Each badge has three messages, under its English name:
//
//   First Victory        its name. A coined one: short, proud, and often a
//                        play on words. Write one a singer of your language
//                        would be glad to have, by what it means and what
//                        earns it (its comment says), not word for word.
//                        Name what was done, not who did it, where your
//                        language would have to give the singer a gender
//   First Victory: line  what was done to earn it: under the name on the
//                        Progress page, and on the card a singer shares
//   First Victory: how   what to do to earn it: beside the lock
//
// Words in the lines:
//
//   challenge            a short exercise with a goal to reach. Each is of
//                        a kind (basics, high notes, speed), and most of
//                        the badges are for the first one of a kind
//   Legend, a Legend challenge
//                        the melody every singer can take on, open for some
//                        weeks until the next one. Never name a period
//                        ("weekly"). "Legend" stays in English, as
//                        "Karaoke" does
//   board                the list of a Legend's best takes, by place. The
//                        three places are given as the Legend closes
//   practice streak      days in a row with some practice in each
//
// THE ENGLISH IS THE SERVER'S. The app draws the names and lines the server
// sends, and reads these only in another language (mark-words.ts), where a
// badge is found by the English name it is sent with: that name is the key,
// and is never translated. mark-table.test.ts holds these to the server's
// seed (src/db/seed-data.json), word for word, so a badge added or reworded
// there is added or reworded here.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // ── The first challenge of a kind ──
  // The basics: a comfortable note, held steady.
  'First Victory': 'First Victory',
  'First Victory: line': 'Complete a basics challenge',
  'First Victory: how': 'Complete any basics challenge',
  // High notes. "High and mighty" is said of somebody too proud: here the
  // notes are high, and the singer mighty.
  'High & Mighty': 'High & Mighty',
  'High & Mighty: line': 'Complete a high note challenge',
  'High & Mighty: how': 'Complete any high note challenge',
  // Low notes: the bass, which a song stands on as a house stands on its
  // foundation.
  'Bass Foundation': 'Bass Foundation',
  'Bass Foundation: line': 'Complete a low note challenge',
  'Bass Foundation: how': 'Complete any low note challenge',
  // Speed: short notes, one right after another. A speed demon is somebody
  // who loves to go fast.
  'Speed Demon': 'Speed Demon',
  'Speed Demon: line': 'Complete a speed challenge',
  'Speed Demon: how': 'Complete any speed challenge',
  // Perfect pitch: every note sung within a hair of its center.
  'Perfect Start': 'Perfect Start',
  'Perfect Start: line': 'Complete a perfect pitch challenge',
  'Perfect Start: how': 'Complete any perfect pitch challenge',
  // Scales. A scholar is somebody who studies: here, scales.
  'Scale Scholar': 'Scale Scholar',
  'Scale Scholar: line': 'Complete a scale challenge',
  'Scale Scholar: how': 'Complete any scale challenge',
  // Intervals, the distance from one note to the next, heard and then sung.
  // An ace is somebody very good at a thing.
  'Interval Ace': 'Interval Ace',
  'Interval Ace: line': 'Complete an interval challenge',
  'Interval Ace: how': 'Complete any interval challenge',
  // Harmony: a chord stacked one sung note at a time.
  'Harmony Builder': 'Harmony Builder',
  'Harmony Builder: line': 'Complete a harmony challenge',
  'Harmony Builder: how': 'Complete any harmony challenge',
  // Agility: a voice that leaps from note to note with no slide between.
  'Agile Voice': 'Agile Voice',
  'Agile Voice: line': 'Complete an agility challenge',
  'Agile Voice: how': 'Complete any agility challenge',
  // Range: a glide over two octaves. The spectrum is the whole of a voice,
  // from its lowest note to its highest, as a rainbow has every color.
  'Full Spectrum': 'Full Spectrum',
  'Full Spectrum: line': 'Complete a range challenge',
  'Full Spectrum: how': 'Complete any range challenge',
  // Dynamics: a note that grows from soft to loud and back.
  'Dynamic Control': 'Dynamic Control',
  'Dynamic Control: line': 'Complete a dynamics challenge',
  'Dynamic Control: how': 'Complete any dynamics challenge',
  // Call and response: a phrase heard, then sung back, as an echo does.
  'Echo Artist': 'Echo Artist',
  'Echo Artist: line': 'Complete a call & response challenge',
  'Echo Artist: how': 'Complete any call & response challenge',

  // ── Challenges and streaks ──
  // The first challenge of all, whatever its kind. First steps, as a
  // child's.
  'First Steps': 'First Steps',
  'First Steps: line': 'Complete your first challenge',
  'First Steps: how': 'Complete 1 challenge',
  // Practice on seven days in a row. "On fire" is said of somebody nothing
  // can stop.
  'On Fire': 'On Fire',
  'On Fire: line': 'Maintain a 7-day practice streak',
  'On Fire: how': 'Maintain a 7-day practice streak',
  // Practice on fourteen days in a row.
  'Streak Master': 'Streak Master',
  'Streak Master: line': 'Reach a 14-day practice streak',
  'Streak Master: how': 'Reach a 14-day practice streak',
  // Every other badge of the bronze tier earned, but the Legend's bronze
  // one, Third Voice. An all-star team is made of the best players there
  // are.
  'All Star': 'All Star',
  'All Star: line': 'Every bronze practice badge earned',
  'All Star: how': 'Complete all bronze practice badges',

  // ── A place on a Legend's board ──
  // First, second and third as a Legend's week closes: gold, silver and
  // bronze. The voices are counted as a choir counts its parts, the first
  // voice the one everybody hears.
  'First Voice': 'First Voice',
  'First Voice: line': 'Finish first on a Legend challenge board',
  'First Voice: how': 'Place first when a Legend challenge closes',
  'Second Voice': 'Second Voice',
  'Second Voice: line': 'Finish second on a Legend challenge board',
  'Second Voice: how': 'Place second when a Legend challenge closes',
  'Third Voice': 'Third Voice',
  'Third Voice: line': 'Finish third on a Legend challenge board',
  'Third Voice: how': 'Place third when a Legend challenge closes',
} as const

export type BadgesMessages = typeof EN

/** The English on its own, for the table that is read by it (mark-table.ts). */
export const BADGES_ENGLISH: BadgesMessages = EN

/**
 * A name has 18 characters, as many as the longest mark's in English has
 * ("Ten Thousand Notes", an achievement), and a line 115. Measured at 390 px
 * in a store-contents build:
 *
 *   a room's chip    "New badge: " and the name on one line, cut short with
 *                    "…" past 265 px of Inter 600 at 14 px (7.03 px a
 *                    character). unlocks.messages.ts has the rest of it
 *   the share card   its claim, "{name} unlocked", counts a mark at 18, and
 *                    two lines under it hold the line
 *                    (progress-moment.messages.ts)
 *
 * On the Progress page they all wrap: a name in 152 px on its tile in the
 * cabinet, and in 118 px on the shelf of milestones, which is 16 characters
 * a line.
 */
const NAME = 18
const LINE = 115

const BUDGETS = Object.fromEntries(
  Object.keys(EN)
    .filter((key) => !key.endsWith(': how'))
    .map((key) => [key, key.endsWith(': line') ? LINE : NAME]),
)

export const BADGES = /* @__PURE__ */ defineCopy(
  'i18n:badges',
  EN,
  {
    es: () => import('./badges.messages.es'),
    de: () => import('./badges.messages.de'),
    fr: () => import('./badges.messages.fr'),
    it: () => import('./badges.messages.it'),
    hr: () => import('./badges.messages.hr'),
  },
  { budgets: BUDGETS },
)
