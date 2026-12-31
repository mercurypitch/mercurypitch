// ============================================================
// A page of a version that is gone, the messages
// ============================================================
//
// TRANSLATOR NOTE. A part of a page did not load, and a card takes over the
// screen. It reloads the page by itself first, and asks only where that did
// not help.
//
// On the website the reason is a new version, put up while somebody had the
// old one open. The phone app is whole on the phone, so there the card says no
// more than that a part is missing: the last four messages.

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
  // The title in the app, and on a page of the website that a link was meant
  // to leave and that is still here.
  partMissing: "Part of this page didn't load",
  // Under it in the app, while the card loads the page again by itself.
  loadingAgain: 'Loading it again…',
  // Under it when it asks.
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
  {
    es: () => import('./stale-build.messages.es'),
    de: () => import('./stale-build.messages.de'),
    fr: () => import('./stale-build.messages.fr'),
    it: () => import('./stale-build.messages.it'),
    hr: () => import('./stale-build.messages.hr'),
  },
  { budgets: BUDGETS },
)
