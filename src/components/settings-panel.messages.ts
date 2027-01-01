// ============================================================
// Settings' tabs, General down to Guided Path, and Credits, the messages
// ============================================================
//
// TRANSLATOR NOTE. Settings on the website is one page behind six tabs, which
// stand in a row over it. These are five of the tabs, what the first of them
// says (General, down to the guided path), and what stands over the prices
// under the last (Credits). The third tab, Karaoke, and the page's own name
// are `karaoke` and `settings` in src/lib/tab-names.messages.ts. What the
// second and the third say is in settings-practice, settings-voice-control,
// settings-sound and settings-karaoke, beside this file.
//
// Two names that other sentences send a singer to. Each glossary has them
// (docs/i18n), and heading and sentence say the same:
//
//   General      `general`, the first tab. `pageHidden` in
//                src/lib/web-shell.messages.ts sends a singer there
//   App Mode     `appMode`, a heading under it. `pageHidden` names it too,
//                and so do `menuWhole` in
//                src/features/plan/plan-elsewhere.messages.ts and
//                `changeAnyTime` in src/features/plan/plan-screens.messages.ts
//
// What would translate badly:
//
//   voiceprint   a picture of somebody's voice, made from a minute of
//                singing: its lowest and highest note and how steady it is
//   credit       what the website sells: one pays for one song taken apart
//   separating   a song: taking it apart into the voice and the band
//   Cloud GPU    the name of our server's way to do that
//
// Voice Mirror and Glass are names of pages and stay as they are.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // ── The tabs ──
  // One is open at a time. On a phone the row moves sideways under a finger.
  // The singer's account, and the app as a whole.
  general: 'General',
  // How the app hears a voice and scores it. A noun.
  practice: 'Practice',
  // How the app looks, and the keys that steer it.
  display: 'Display & Controls',
  // What the singer's devices know of each other.
  sync: 'Sync',
  // Also the heading under this tab. The Karaoke tab calls it "the Credits
  // tab" (`preparationText` in settings-karaoke.messages.ts).
  credits: 'Credits',

  // ── General: the account ──
  // The heading over who is signed in.
  account: 'Account',

  // ── General: Getting started ──
  // The heading, a paragraph under it, and three buttons. The guided intro is
  // the few screens that greet a new singer. "Your history above" is the list
  // of voiceprints, under the account.
  started: 'Getting started',
  startedText:
    'Replay the guided intro, or make another voiceprint any time in the Voice Mirror (a free 60-second run; no need to redo the intro). Every voiceprint stacks in your history above.',
  replayIntro: 'Replay the intro',
  anotherVoiceprint: 'Create another voiceprint',
  openGlass: 'Open Glass',
  // What each says to a screen reader once it is pressed, until the intro or
  // the other page is there.
  introLoading: 'Loading the intro…',
  mirrorOpening: 'Opening the Voice Mirror…',
  glassOpening: 'Opening Glass…',

  // ── General: App Mode ──
  // Which pages the app shows, and how much on each. "Tabs" are the website's
  // pages, in its menu.
  appMode: 'App Mode',
  // "Simple mode" is the second choice under `interface`.
  appModeText:
    'Scope the app to what you practice, and choose how much interface you want. Simple mode shows only the practice tabs for your instrument (plus Settings): a focused, distraction-free view.',
  // The first setting, and its four choices. They go on from it, "I practice:
  // guitar", so write each in the form that takes.
  iPractice: 'I practice',
  everything: 'Everything',
  singing: 'Singing',
  guitar: 'Guitar',
  piano: 'Piano',
  // The second: how much there is on the screen, and its two choices.
  interface: 'Interface',
  advanced: 'Advanced: the full app',
  simple: 'Simple: practice only',

  // ── General: Guided Path ──
  // The heading. The Path page has the same two words over its title
  // (`eyebrow` in src/features/path/path-page.messages.ts).
  guidedPath: 'Guided Path',
  // The Ascent is the path's own name, a climb as up a mountain: say it as
  // `title` and `ascent` do in the same module. It has seven weeks. A ring
  // fills with the days practiced in a week, and a streak is days in a row.
  guidedPathText:
    'The Ascent normally opens one week at a time as you practice. Turn this on to unlock every week now. Jump ahead to preview a week or try its drills. Your rings and streak are unaffected.',
  // The switch, and the line under it.
  allWeeks: 'Explore all weeks',
  allWeeksText: 'Unlock the whole path instead of week-by-week',

  // ── Credits ──
  // Under the heading, over the prices.
  creditsText:
    'Credits pay only for separating songs on the Cloud GPU. Everything that runs on your device is free, forever.',

  // ── While a part of the page loads ──
  // In place of the prices, and of the microphone check under Practice.
  loading: 'Loading…',
} as const

export type SettingsPanelMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web build. What is
 * not listed wraps, or takes the next line of its row.
 *
 *   the tabs      the row moves sideways on a phone. On a computer it has
 *                 600 px, 412 of them for the words, Inter 600 at 13.6 px (7.4
 *                 px a letter): the six tabs hold 56 letters together, Karaoke
 *                 among them, and the English has 51. Past that the last tab
 *                 is cut until somebody moves the row
 *   the choices   one line in a list, 254 px at every width, Inter 500 at
 *                 13.6 px (6.9); a longer one is cut
 *   allWeeks      beside its switch, 288 px at 390, Inter 400 at 13.6 px
 *                 (6.7); past that the switch goes under it
 */
const BUDGETS = {
  general: 10,
  practice: 10,
  display: 20,
  sync: 12,
  credits: 9,
  everything: 37,
  singing: 37,
  guitar: 37,
  piano: 37,
  advanced: 37,
  simple: 37,
  allWeeks: 43,
} as const

export const SETTINGS_PANEL = /* @__PURE__ */ defineCopy(
  'i18n:settings-panel',
  EN,
  {},
  { budgets: BUDGETS },
)
