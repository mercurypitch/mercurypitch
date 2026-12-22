// ============================================================
// First Light's landing rule — the documents the welcome may open on by itself
// ============================================================
//
// First Light, the web's first-run welcome, takes the whole screen. It opened
// by itself for everyone the device had never offered it to, whichever
// document they arrived on, so a search that landed on /ear-lab, /jam or
// /pitch-training met the welcome instead of the room it asked for, and a
// crawler, which is always a first visit, rendered those pages as copies of
// the home page (SEO audit, 6 Nov 2026). The owner's rule: show it on
// reasonable pages, not on the rooms.
//
// So it opens by itself on the home document, and not on an entry document
// that boots the studio straight into a room or a tab: every page with a
// `bootHash` in src/seo/entry-pages.ts, listed below and held to that model
// by first-light-landing.test.ts. Nothing is spent on those pages: the
// welcome opens by itself on a later page load of the home document `/`.
// Not on a tap of Home inside the app, since the address is read once, at
// load (ui-store.ts), and no takeover opens on an in-app move. The night
// rooms (Guitar, Piano, Drum and Karaoke Night) are documents of their own
// that never load First Light at all.
//
// The Ear Quiz's doors count as rooms too: each opens one Ear Lab drill for
// somebody who has just listened for three minutes and asked for it.
//
// Decided by the address alone. Never by user agent: a crawler and a person
// get the same page, or it is cloaking.

import { entryPath } from './entry-path'

/** The studio's entry documents that open on a room or a tab, by path. */
export const ROOM_ENTRY_PATHS: readonly string[] = [
  '/studio-night',
  '/ear-lab',
  '/jam',
  '/jam-rooms',
  '/pitch-training',
]

/** The drills the Ear Quiz's result opens (features/ear-quiz/lab-door.ts). The
 *  exercises' other addresses are marketing links, and open on the welcome. */
export const EAR_QUIZ_DOOR_PATHS: readonly string[] = [
  '/exercises/which-tone-is-higher',
  '/exercises/which-click-is-off',
  '/exercises/tap-the-tune-back',
]

/**
 * Whether `pathname` is a drill the Ear Quiz's result opens. Its player tapped
 * a button with that drill's name on it, so on any visit nothing that takes
 * the whole screen opens over it: not the welcome (below), and not the plan or
 * What's New (App.tsx).
 */
export function isEarQuizDoor(pathname: string): boolean {
  return EAR_QUIZ_DOOR_PATHS.includes(entryPath(pathname))
}

const STAYS_SHUT_ON: ReadonlySet<string> = new Set([
  ...ROOM_ENTRY_PATHS,
  ...EAR_QUIZ_DOOR_PATHS,
])

/**
 * Whether First Light may open by itself on the document at `pathname`. The
 * same path with `.html` or trailing slashes is the same document.
 */
export function firstLightOpensOn(pathname: string): boolean {
  return !STAYS_SHUT_ON.has(entryPath(pathname))
}
