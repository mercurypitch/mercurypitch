// ============================================================
// Mark words: a badge's or an achievement's words, in the app's language
// ============================================================
//
// The server sends every mark with its English name and lines
// (src/db/seed-data.json), and the grant engine, the records and the badge
// art go by them: what is saved, sent or compared stays the server's. What
// is DRAWN reads these three, at the place that draws it:
//
//   markName(name)        "First Victory"
//   markLine(name, line)  under the name: "Complete a basics challenge"
//   markHow(name, how)    beside the lock: "Complete any basics challenge"
//
// IN ENGLISH EACH IS THE SERVER'S TEXT, as it came, and nothing is loaded.
// The table of the 78 marks (mark-table.ts) is 8 KB that says what the
// server has just said, and most of the website's pages can announce a badge
// from their first paint. So the table is a chunk of its own, and whoever
// loads another language loads it first (`loadMarkWords`), as the phone's
// app does before its first frame
// (apps/mercurypitch/src/shell/app-language.ts). A read never asks for it:
// a build with English alone, as the website's, then has neither the table
// nor the code that fetches one. Without it a mark reads as the server sent
// it; once it is in, every read made in a memo or in JSX runs again.

import { createSignal } from 'solid-js'
import { appLocale } from '@/lib/i18n/locale'
import type { MarkPart, markText } from './mark-table'

const [table, setTable] = createSignal<typeof markText>()

let loading: Promise<void> | undefined

/**
 * Load the table of the marks, for a language other than English and before
 * that language's catalogs: a catalog comes for the messages that are here
 * already (copy.ts `loadLocale`), and the table brings two modules of them.
 * It never rejects: a table that does not arrive leaves the marks in
 * English, and says so once, as a catalog does.
 */
export function loadMarkWords(): Promise<void> {
  loading ??= import('./mark-table').then(
    (module) => {
      setTable(() => module.markText)
    },
    (error: unknown) => {
      console.warn(
        '[i18n] the names of the badges and achievements did not load; they stay in English',
        error,
      )
    },
  )
  return loading
}

function inLanguage(name: string, part: MarkPart, text: string): string {
  if (appLocale() === 'en') return text
  return table()?.(name, part, text) ?? text
}

/** The name of a badge or an achievement, which the server sent as `name`. */
export function markName(name: string): string {
  return inLanguage(name, '', name)
}

/** The line under that mark's name, which the server sent as `line`. */
export function markLine(name: string, line: string): string {
  return inLanguage(name, ': line', line)
}

/** How that badge is earned, which the server sent as `how`. */
export function markHow(name: string, how: string): string {
  return inLanguage(name, ': how', how)
}
