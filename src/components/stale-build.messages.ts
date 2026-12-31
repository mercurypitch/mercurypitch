// ============================================================
// A page of a version that is gone, the messages
// ============================================================
//
// TRANSLATOR NOTE. The website was updated while somebody had it open, and a
// part of the old version can no longer be loaded. A card takes over the
// screen. It reloads the page by itself first, and asks only where that did
// not help.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // The title while it reloads, and when it asks.
  ready: 'A new version of Mercury Pitch is ready',
  // Under it, while it reloads.
  updating: 'Updating to the latest version…',
  // Under it, when it asks. A build is one version of the website.
  notStuck:
    'This page is running a build the server has already replaced, and the automatic update did not stick. Reload to fetch the latest version.',
  // The card's only button.
  reload: 'Reload now',
  // The title and the line under it on a page that a link was meant to
  // leave, and that is still here.
  partMissing: "Part of this page didn't load",
  reloadForRest: 'Reload to get the rest.',
} as const

export type StaleBuildMessages = typeof EN

/**
 * The longest text the tight slot holds at 390 px, measured in the web build:
 *
 *   reload    231 px of Inter 700 at 14.08 px (6.93 px a character)
 */
const BUDGETS = {
  reload: 32,
} as const

export const STALE_BUILD = /* @__PURE__ */ defineCopy(
  'i18n:stale-build',
  EN,
  {},
  { budgets: BUDGETS },
)

/**
 * The same words in plain English, for the phone app, where a tab whose code
 * does not load draws this card too. The app is in five languages and these
 * words are not yet, so it says what it said before: read them behind
 * `IS_NATIVE_BUILD ? ... : ...`, and the app's bundle holds no messages
 * without their translations.
 */
export const STALE_BUILD_ENGLISH: Readonly<Record<keyof typeof EN, string>> = EN
