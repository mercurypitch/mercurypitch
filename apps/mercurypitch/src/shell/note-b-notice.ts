// ============================================================
// The line about the app's note names, once, the first time one shows
// ============================================================
//
// A German singer who reads "B4" sings a half step too low, and thinks the
// app is wrong. A singer who learned do re mi, in Spanish, French or Italian,
// does not know that "D4" is a re. So the first time a note the line is about
// (`notesExplained`, note-b.ts) is on the screen, as a note or in the name of
// a key, one notice says what the app's names mean (note-b.messages.ts). It
// comes once on a phone and never again: after that the line stands under
// each room's "?" and in Settings. In a language without the line, nothing
// here runs.
//
// HOW IT KNOWS. Some sixty components write a note's name, so no one tells.
// The page is read instead, once it has been at rest for a moment
// (`SETTLE_MS`): its text, and the canvases that have told which notes they
// wrote (`wroteNote`: the Sing room's lanes, the Piano's keys, the Guitar's
// strings). A room at rest changes nothing on the page, so nothing is read
// while a singer looks at one.
//
// WHEN IT WAITS. Never while a voice is being heard or a run is on, while a
// demo plays or is about to (a first visit reads Merc's line, and then his
// demo starts by itself), over the onboarding, or beside another notice: it
// looks again until the singer is free to read it.

import { createEffect, on, onCleanup } from 'solid-js'
import { micManager } from '@/lib/mic-manager'
import { NATIVE_ONBOARDING } from '@/lib/native-build'
import type { NotesExplained } from '@/lib/note-b'
import { hasWrittenNote, notesExplained } from '@/lib/note-b'
import { NOTE_B } from '@/lib/note-b.messages'
import { storageGet, storageSet } from '@/lib/storage'
import { notifications, showNotification } from '@/stores/notifications-store'
import { onboardingMounted } from '../onboarding/onboarding-layer'
import { runOwner } from './run-shell-store'

/** `true` once it has been said on this phone, until its settings are reset. */
export const NOTE_B_SAID_KEY = 'mp_note_b_said'

/** How long the page has to be at rest. */
export const SETTLE_MS = 1500

/** How long the notice stays: two sentences, read without hurry. */
const READ_MS = 12_000

/**
 * A note as the app writes it: with its octave ("B4"), its flat ("B♭") or its
 * sharp, or its scale ("B-Dur", with or without the joiner that keeps the two
 * together, "D mayor", "D majeur", "D maggiore"). Never the letter alone,
 * which is also the end of a loop.
 */
const NOTE_WRITTEN: Readonly<Record<NotesExplained, RegExp>> = {
  B: /(?:^|[^\p{L}\p{N}])B(?:♭|\d(?![\p{L}\p{N}])|-\u2060?(?:[Dd]ur|[Mm]oll?)(?!\p{L}))/u,
  all: /(?:^|[^\p{L}\p{N}])[A-G](?:[♭♯]|\d(?![\p{L}\p{N}])|\s(?:mayor|menor|majeur|mineur|maggiore|minore)(?!\p{L}))/u,
}

/**
 * The letter alone, where an element says that it is a note's name
 * (`data-note-name`: the Piano room's keys).
 */
const LETTER_ALONE: Readonly<Record<NotesExplained, RegExp>> = {
  B: /^B$/u,
  all: /^[A-G]$/u,
}

/** Whether a singer sees `el`: on the screen, not faded out, not under a screen pushed over it. */
function seen(el: Element): boolean {
  const box = el.getBoundingClientRect()
  if (box.width < 2 || box.height < 2) return false
  if (box.bottom <= 0 || box.top >= window.innerHeight) return false
  if (box.right <= 0 || box.left >= window.innerWidth) return false
  if (el.closest('[inert], [data-note-b]') !== null) return false
  return (
    typeof el.checkVisibility !== 'function' ||
    el.checkVisibility({ opacityProperty: true, visibilityProperty: true })
  )
}

/** Whether `text`, which stands in `el`, has one of `notes` in it. */
const names = (notes: NotesExplained, text: string, el: Element): boolean =>
  NOTE_WRITTEN[notes].test(text) ||
  (el.hasAttribute('data-note-name') && LETTER_ALONE[notes].test(text))

/** Whether one of `notes` is on the screen, in words or on a canvas that wrote one. */
function noteShows(notes: NotesExplained): boolean {
  for (const canvas of document.querySelectorAll('canvas')) {
    if (hasWrittenNote(canvas, notes) && seen(canvas)) return true
  }
  const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  for (let text = texts.nextNode(); text !== null; text = texts.nextNode()) {
    const el = text.parentElement
    if (el === null || !names(notes, text.nodeValue ?? '', el)) continue
    if (seen(el)) return true
  }
  return false
}

/** Whether the singer is free to read a line. */
function free(): boolean {
  // A plain conditional, so a build without the onboarding folds it.
  if (NATIVE_ONBOARDING) {
    if (onboardingMounted()) return false
  }
  return (
    document.visibilityState === 'visible' &&
    !micManager.isCapturing() &&
    runOwner() === null &&
    notifications().length === 0 &&
    document.querySelector('[data-demo="playing"], [data-demo-due]') === null
  )
}

/** Watch the page until the line has been said. Returns the stop. */
function watch(notes: NotesExplained): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined
  const settle = (): void => {
    clearTimeout(timer)
    timer = setTimeout(look, SETTLE_MS)
  }
  const observer = new MutationObserver(settle)
  const stop = (): void => {
    observer.disconnect()
    clearTimeout(timer)
  }

  function look(): void {
    // Not free: the page may stay as it is until the singer is.
    if (!free()) {
      settle()
      return
    }
    if (!noteShows(notes)) return
    stop()
    storageSet(NOTE_B_SAID_KEY, true)
    showNotification(NOTE_B.line, 'info', { durationMs: READ_MS })
  }
  observer.observe(document.body, {
    childList: true,
    characterData: true,
    subtree: true,
  })
  settle()
  return stop
}

/** The shell's: for as long as it lives, in a language that needs the line. */
export function installNoteBNotice(): void {
  createEffect(
    on(notesExplained, (notes) => {
      if (notes !== null && storageGet(NOTE_B_SAID_KEY) !== true) {
        onCleanup(watch(notes))
      }
    }),
  )
}
