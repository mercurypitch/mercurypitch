// ============================================================
// The names of the website's pages, the messages
// ============================================================
//
// TRANSLATOR NOTE. Each page of the website stands behind a tab with its
// name. On a wide window the tabs are a row at the top, in four groups: a
// group shows three, and a small menu behind "..." holds the rest. On a phone
// four of them stand in a bar at the foot, and the others in the sheet behind
// More. There is little room in either, so a name is a word or two, and the
// website calls the page by it wherever it speaks of that page.
//
// What a page is, where its name alone does not say it:
//
//   Home            the page the website opens on: what to practice today
//   Path            The Ascent, a guided way up over seven weeks
//   Progress        how the singer's practice has gone, week by week
//   Hear Yourself   the takes a singer kept, to listen to again: an order to
//                   oneself
//   Singing, Piano, Guitar   where one practices each of the three
//   Exercises       short drills for the voice
//   Challenges      drills sung for a score, with a target to reach
//   Jam             a room to sing in together, each at one's own computer
//   Community       melodies and sessions that other singers have shared
//   Leaderboard     who leads: in a league, among friends, among all singers
//   Studio          one's own songs, recorded voice by voice
//   Compose         an editor, to write a melody in
//   Analysis        what a recorded take says about the voice
//
// Karaoke and Ear Lab are names of rooms, and stay in English.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── The pages, as their tabs show them ──
  home: 'Home',
  path: 'Path',
  progress: 'Progress',
  'voice-history': 'Hear Yourself',
  singing: 'Singing',
  piano: 'Piano',
  guitar: 'Guitar',
  exercises: 'Exercises',
  challenges: 'Challenges',
  'ear-lab': 'Ear Lab',
  karaoke: 'Karaoke',
  jam: 'Jam',
  community: 'Community',
  leaderboard: 'Leaderboard',
  'studio-night': 'Studio',
  compose: 'Compose',
  analysis: 'Analysis',
  settings: 'Settings',

  // ── The same pages, to a screen reader ──
  // Said for a tab in place of its name, where the name says too little.
  // Keep the page's name from above in it: who steers by voice says the word
  // they see. "Falling notes" are a melody's notes, which fall onto the keys.
  full: select({
    path: 'The Ascent guided path',
    progress: 'Practice progress',
    'voice-history': 'Hear Yourself take history',
    singing: 'Singing practice',
    piano: 'Falling notes piano',
    guitar: 'Guitar practice',
    exercises: 'Singing Exercises',
    jam: 'Jam session',
    'studio-night': 'Studio audio projects',
    compose: 'Compose melodies',
    analysis: 'Vocal analysis',
  }),

  // ── The four groups of the row at the top ──
  // Over each group in small letters, which the stylesheet makes capitals;
  // also the heading of its small menu. "You" holds what is the singer's own:
  // Home, Path, Progress, Hear Yourself. "Practice" is a noun. "Play" is to
  // sing for the fun of it: Karaoke, Jam and what other singers do. The last
  // group is "Create" while the page Studio is in it, and "Studio" while that
  // page is switched off.
  group: select({
    you: 'You',
    practice: 'Practice',
    play: 'Play',
    create: 'Create',
    studio: 'Studio',
  }),
} as const

export type TabNamesMessages = typeof EN

/**
 * How long a name may be, measured in the web app with real names of five
 * languages, all of them at once:
 *
 *   a phone's bar   56 px at 320 px wide, 64 at 360 and 70 at 390, in Inter
 *              600 at 9.6 px (5.4 px a letter), and cut there. Six pages can
 *              stand in it, each with room for ten letters. German's
 *              "Fortschritt", 48.3 px, is whole
 *   the row at the top   cuts nothing off. When its names do not fit, the
 *              names of the groups go first, then those of the pages, and the
 *              pictures are left, with the names as tips. At 769 and 1024 px
 *              that is so in every language. At 1280 px English shows names
 *              only in the simple menus of a guitarist or a pianist, 750 of
 *              753 px, and all thirteen from 1912 px. Each letter more takes
 *              7 px, so German's names, 93 px longer, show from 2005 px
 *
 * The other twelve stand in the row, in the small menu (33 characters) and in
 * a phone's sheet (28 at 320 px). They are held to thirteen, "Einstellungen",
 * so that no single name turns the row to pictures.
 */
const BUDGETS = {
  home: 10,
  path: 10,
  progress: 11,
  singing: 10,
  piano: 10,
  guitar: 10,
  'voice-history': 13,
  exercises: 13,
  challenges: 13,
  'ear-lab': 13,
  karaoke: 13,
  jam: 13,
  community: 13,
  leaderboard: 13,
  'studio-night': 13,
  compose: 13,
  analysis: 13,
  settings: 13,
} as const

export const TAB_NAMES = /* @__PURE__ */ defineCopy(
  'i18n:tab-names',
  EN,
  {
    es: () => import('./tab-names.messages.es'),
    de: () => import('./tab-names.messages.de'),
    fr: () => import('./tab-names.messages.fr'),
    it: () => import('./tab-names.messages.it'),
    hr: () => import('./tab-names.messages.hr'),
  },
  { budgets: BUDGETS },
)
