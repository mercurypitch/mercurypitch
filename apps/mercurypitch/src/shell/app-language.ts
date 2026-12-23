// ============================================================
// The language the app shows: before the first frame, and on a change
// ============================================================
//
// BEFORE THE FIRST FRAME. main.tsx awaits `prepareLocale()` once storage
// has hydrated and before it renders: the stored choice is read, the phone
// asked for its language where the choice follows it, and the language's
// catalogs loaded, so the first frame is already in that language. The
// table of the badges' names comes with them, which English never reads
// (mark-words.ts). A build whose only complete language is English, and
// where no other was chosen (every store build), asks nothing, loads
// nothing and sets no timer: it answers English at once. Past 1,500 ms the
// app is drawn in English, and switches when the catalogs arrive. A catalog
// that fails to load says so once (copy.ts `loadLocale`), and its surface
// reads in English.
//
// A CHANGE (`chooseLanguage`, from the Language screen and from the
// Developer screen's preview) loads the new language, then draws the app
// again, once: main.tsx disposes what render() drew and renders it anew
// (`followLanguageChanges`), so the words a component wrote once, as it was
// set up, are written again. Navigation lives in stores, so the singer is
// back on the screen the change was made on, with the focus on the row that
// was chosen. `<html lang>` follows, so VoiceOver and TalkBack read in the
// language, and the Ear Lab's reminders are laid out again: the phone holds
// each with the words it was set with.
//
// NOTHING RUNNING IS LEFT BEHIND BY A REDRAW. The Language screen is pushed
// over Settings, and Settings can be reached in the middle of a run: More is
// in the run's corner column, and a room's options end with All settings.
// The room under the stack can still be playing then. So the shell first
// ends the run on screen as Stop ends it, and lets go of any run it holds
// (run-shell-store.ts `endRunsForRedraw`). Disposing the tree then unmounts
// every room, and EngineProvider takes its engines with it: no microphone
// and no sound outlives the old drawing. Catalogs that arrive past the boot
// deadline while a run is held switch the language in place instead, and
// draw nothing again.

import { untrack } from 'solid-js'
import { loadLocale } from '@/lib/i18n/copy'
import type { Locale } from '@/lib/i18n/locale'
import { appLocale } from '@/lib/i18n/locale'
import { loadMarkWords } from '@/lib/mark-words'
import type { LanguageChoice } from '@/stores/locale-store'
import { applyLanguageChoice, choiceNeedsDevice, deviceDecides, followedLocale, setLanguageChoice, wantedLocale, } from '@/stores/locale-store'
import { deviceLanguageTags } from '../infrastructure/device-language'
import { endRunsForRedraw, runOwner } from './run-shell-store'

/** How long the first frame waits for a language's catalogs. */
export const LOCALE_DEADLINE_MS = 1500

/** Where the language comes from. Each has a stand-in in the tests. */
export interface LanguageSources {
  /** The device's languages, most wanted first (device-language.ts). */
  deviceTags?: () => Promise<readonly string[]>
  /** Loads a language's catalogs, and never rejects (`loadLanguage`). */
  load?: (locale: Locale) => Promise<void>
}

/** What follows a change of language, as main.tsx wires it. */
export interface LanguageFollowers {
  /** Dispose what render() drew, and draw it again. */
  redraw: () => void
  /** Lay the reminders out again in the language now shown, where the
   *  build sets them. */
  reminders?: () => Promise<void>
}

let followers: LanguageFollowers | null = null
/** Each choice takes a number. A load that finds a later one begun stops. */
let turn = 0
/** The choice whose row takes the focus once the app is drawn again. */
let focusAfterRedraw: LanguageChoice | null = null

/**
 * Wire what a change of language redraws and lays out again. Once, from
 * main.tsx, after the first render. Returns the unwiring.
 */
export function followLanguageChanges(next: LanguageFollowers): () => void {
  followers = next
  return () => {
    if (followers === next) followers = null
  }
}

/**
 * The row to focus on the screen drawn again after a change, once: the
 * screen asks as it mounts. Null when nothing was chosen since.
 */
export function takeChoiceFocus(): LanguageChoice | null {
  const choice = focusAfterRedraw
  focusAfterRedraw = null
  return choice
}

/**
 * Load a language: the table of the marks' names first, because a catalog
 * is loaded for the words that are here already (copy.ts `loadLocale`).
 */
async function loadLanguage(locale: Locale): Promise<void> {
  if (locale !== 'en') await loadMarkWords()
  await loadLocale(locale)
}

/** `<html lang>` names the language shown, for the screen readers. */
function markDocument(): void {
  const shown = untrack(appLocale)
  const root = document.documentElement
  if (root.lang !== shown) root.lang = shown
}

/** The device's languages where they decide the choice, else none. A
 *  device that will not say leaves the app in English, and says so once. */
async function tagsForChoice(
  deviceTags: () => Promise<readonly string[]>,
): Promise<readonly string[]> {
  if (!choiceNeedsDevice()) return []
  try {
    return await deviceTags()
  } catch (error) {
    console.warn(
      '[i18n] the device did not say its language; the app shows English',
      error,
    )
    return []
  }
}

function layRemindersOut(): void {
  const relay = followers?.reminders
  if (relay === undefined) return
  relay().catch((error: unknown) => {
    console.warn('[i18n] the reminders were not laid out again', error)
  })
}

/** Show the choice's language, its catalogs in, and draw the app again. */
function redrawIn(tags: readonly string[], focus: LanguageChoice | null): void {
  endRunsForRedraw()
  applyLanguageChoice(tags)
  markDocument()
  if (followers !== null) {
    focusAfterRedraw = focus
    followers.redraw()
  }
  layRemindersOut()
}

/**
 * Before the first frame: show the language the stored choice calls for,
 * its catalogs loaded. Resolves with the language the first frame is in,
 * within `deadlineMs`, and never rejects.
 */
export async function prepareLocale(
  sources: LanguageSources & { deadlineMs?: number } = {},
): Promise<Locale> {
  const {
    deviceTags = deviceLanguageTags,
    load = loadLanguage,
    deadlineMs = LOCALE_DEADLINE_MS,
  } = sources
  const mine = turn
  if (!choiceNeedsDevice() && wantedLocale([]) === 'en') {
    applyLanguageChoice([])
    markDocument()
    return 'en'
  }

  const ready = (async (): Promise<readonly string[]> => {
    const tags = await tagsForChoice(deviceTags)
    await load(wantedLocale(tags))
    return tags
  })()
  let timer: ReturnType<typeof setTimeout> | undefined
  const late = new Promise<null>((resolve) => {
    timer = setTimeout(() => {
      resolve(null)
    }, deadlineMs)
  })
  const tags = await Promise.race([ready, late])
  clearTimeout(timer)
  if (tags !== null) {
    applyLanguageChoice(tags)
    markDocument()
    return untrack(appLocale)
  }

  console.warn(
    `[i18n] the language was not ready within ${deadlineMs} ms; the app starts in English and switches once it is`,
  )
  markDocument()
  void ready.then((arrived) => {
    // A choice made meanwhile decides, and the language may be English.
    if (mine !== turn) return
    if (wantedLocale(arrived) === untrack(appLocale)) return
    if (untrack(runOwner) === null) {
      redrawIn(arrived, null)
      return
    }
    applyLanguageChoice(arrived)
    markDocument()
  })
  return 'en'
}

/**
 * Choose how the app picks its language, from the Language screen or the
 * Developer screen's preview: store it, load the language it calls for,
 * then draw the app again in it. Nothing is drawn again for the language
 * already shown, or for a choice a later one overtook.
 */
export async function chooseLanguage(
  choice: LanguageChoice,
  sources: LanguageSources = {},
): Promise<void> {
  const { deviceTags = deviceLanguageTags, load = loadLanguage } = sources
  turn += 1
  const mine = turn
  setLanguageChoice(choice)
  const tags = await tagsForChoice(deviceTags)
  const locale = wantedLocale(tags)
  if (mine !== turn || locale === untrack(appLocale)) return
  await load(locale)
  if (mine !== turn) return
  redrawIn(tags, choice)
}

/**
 * The language "Match this phone" shows on this device. The device is
 * asked only where its answer can change it: where English is the one
 * complete language, every device gets English.
 */
export async function phoneLocale(
  deviceTags: () => Promise<readonly string[]> = deviceLanguageTags,
): Promise<Locale> {
  if (!deviceDecides()) return followedLocale([])
  return followedLocale(await deviceTags())
}
