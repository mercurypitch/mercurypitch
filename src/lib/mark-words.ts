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
// A LEGEND'S TITLE AND LINE COME THE SAME WAY, and are drawn through two of
// their own. The board, a saved run and a take go by the server's:
//
//   legendTitle(title)              "Hold the Night"
//   legendDescription(title, line)  under the title: "The first line of ..."
//
// IN ENGLISH EACH IS THE SERVER'S TEXT, as it came, and nothing is loaded.
// The table of the 78 marks and the Legends (mark-table.ts) is 11 KB that
// says what the server has just said, and most of the website's pages can
// announce a badge from their first paint. So the table is a chunk of its
// own, and whoever loads another language loads it first (`loadMarkWords`),
// as the phone's app does before its first frame
// (apps/mercurypitch/src/shell/app-language.ts) and a page of the website
// does with its words (page-words.ts). A read never asks for it: a build with
// English alone then has neither the table nor the code that fetches one.
// Without it a mark reads as the server sent it; once it is in, every read
// made in a memo or in JSX runs again.

import { createSignal } from 'solid-js'
import { appLocale } from '@/lib/i18n/locale'
import type { legendText, MarkPart, markText } from './mark-table'

const [table, setTable] = createSignal<{
  markText: typeof markText
  legendText: typeof legendText
}>()

let loading: Promise<void> | undefined

/**
 * Load the table of the marks and the Legends, for a language other than
 * English and before that language's catalogs: a catalog comes for the
 * messages that are here already (copy.ts `loadLocale`), and the table
 * brings three modules of them. It never rejects: a table that does not
 * arrive leaves them in English, and says so once, as a catalog does.
 */
export function loadMarkWords(): Promise<void> {
  loading ??= import('./mark-table').then(
    ({ markText, legendText }) => {
      setTable({ markText, legendText })
    },
    (error: unknown) => {
      console.warn(
        '[i18n] the names of the badges, achievements and Legends did not load; they stay in English',
        error,
      )
    },
  )
  return loading
}

function inLanguage(name: string, part: MarkPart, text: string): string {
  if (appLocale() === 'en') return text
  return table()?.markText(name, part, text) ?? text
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

function legendInLanguage(
  title: string,
  part: '' | ': line',
  text: string,
): string {
  if (appLocale() === 'en') return text
  return table()?.legendText(title, part, text) ?? text
}

/** The title of a Legend, which the server sent as `title`. */
export function legendTitle(title: string): string {
  return legendInLanguage(title, '', title)
}

/** The line under that Legend's title, which the server sent as `line`. */
export function legendDescription(title: string, line: string): string {
  return legendInLanguage(title, ': line', line)
}
