// ============================================================
// The line about the note B, once, the first time a B shows
// ============================================================
//
// A German singer who reads "B4" sings a half step too low, and thinks the
// app is wrong. So the first time a B or a B flat is on the screen, as a note
// or in the name of a key, one notice says what the app's names mean
// (note-b.messages.ts). It comes once on a phone and never again: after that
// the line stands under each room's "?" and in Settings. In a language that
// calls the note B, nothing here runs.
//
// HOW IT KNOWS. Some sixty components write a note's name, so no one tells.
// The page is read instead, once it has been at rest for a moment
// (`SETTLE_MS`): its text, and the canvases that have told that they wrote a
// B (`wroteNoteB`: the Sing room's lanes, the Piano's keys, the Guitar's
// strings). A room at rest changes nothing on the page, so nothing is read
// while a singer looks at one.
//
// WHEN IT WAITS. Never while a voice is being heard or a run is on, while a
// demo plays, over the onboarding, or beside another notice: it looks again
// until the singer is free to read it.

import { createEffect, on, onCleanup } from 'solid-js'
import { micManager } from '@/lib/mic-manager'
import { NATIVE_ONBOARDING } from '@/lib/native-build'
import { hasWrittenNoteB, saysHForB } from '@/lib/note-b'
import { NOTE_B } from '@/lib/note-b.messages'
import { storageGet, storageSet } from '@/lib/storage'
import { notifications, showNotification } from '@/stores/notifications-store'
import { onboardingMounted } from '../onboarding/onboarding-layer'
import { runOwner } from './run-shell-store'

/** `true` once it has been said on this phone, until its settings are reset. */
export const NOTE_B_SAID_KEY = 'mp_note_b_said'

/**
 * How long the page has to be at rest. Longer than a premium room waits
 * before its first visit's demo (useExerciseDemo.ts AUTO_PLAY_MS), so the
 * line never comes just before one.
 */
export const SETTLE_MS = 1500

/** How long the notice stays: two sentences, read without hurry. */
const READ_MS = 12_000

/**
 * A B as the app writes it: with its octave ("B4"), its flat ("B♭"), or its
 * scale ("B-Dur", with or without the joiner that keeps the two together).
 * Never the letter alone, which is also the end of a loop.
 */
const NOTE_B_WRITTEN =
  /(?:^|[^\p{L}\p{N}])B(?:♭|\d(?![\p{L}\p{N}])|-\u2060?(?:[Dd]ur|[Mm]oll?)(?!\p{L}))/u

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

/** Whether a B is on the screen, in words or on a canvas that wrote one. */
function noteBShows(): boolean {
  for (const canvas of document.querySelectorAll('canvas')) {
    if (hasWrittenNoteB(canvas) && seen(canvas)) return true
  }
  const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  for (let text = texts.nextNode(); text !== null; text = texts.nextNode()) {
    const el = text.parentElement
    if (el === null || !NOTE_B_WRITTEN.test(text.nodeValue ?? '')) continue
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
    document.querySelector('[data-demo="playing"]') === null
  )
}

/** Watch the page until the line has been said. Returns the stop. */
function watch(): () => void {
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
    if (!noteBShows()) return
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
    on(saysHForB, (needed) => {
      if (needed && storageGet(NOTE_B_SAID_KEY) !== true) onCleanup(watch())
    }),
  )
}
