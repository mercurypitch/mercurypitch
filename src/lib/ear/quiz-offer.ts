// ============================================================
// The Ear Quiz's offer in the app: who still gets it, kept on the device
// ============================================================
//
// The Ear Lab, the plan and a finished ear exercise offer the quiz
// (/ear-quiz) to people who have not played it or closed the offer. One word
// is kept for all three, so an offer closed in one place is closed in all:
//
//   open     nothing yet
//   shown    the one offer after an exercise has been given
//   closed   turned down
//   played   the quiz was finished. That it was, and nothing of how it went
//
// The word only ever moves down that list. The quiz can be open in a tab of
// its own, so every open page follows what another one kept, and a page that
// has not heard yet cannot write an older word over a newer one.
//
// The quiz's own page writes `played`, so this file stays as light as that
// page. A calibration in the Ear Lab measures better than the quiz, and ends
// the offer too; whoever offers asks the Ear Lab's store for that, since
// nothing in src/lib may read a store.

import { createSignal } from 'solid-js'
import { IS_NATIVE_BUILD } from '@/lib/native-build'

export const EAR_QUIZ_PAGE = '/ear-quiz'
export const QUIZ_OFFER_KEY = 'mercurypitch_ear_quiz_offer'

const STANDS = ['open', 'shown', 'closed', 'played'] as const
type Stand = (typeof STANDS)[number]

/** Storage a browser refuses is an offer that comes back on the next visit. */
function kept(): Stand | null {
  try {
    const word = localStorage.getItem(QUIZ_OFFER_KEY)
    return STANDS.find((stand) => stand === word) ?? null
  } catch {
    return null
  }
}

const [stand, setStand] = createSignal<Stand>(kept() ?? 'open')

const further = (a: Stand, b: Stand | null): Stand =>
  b !== null && STANDS.indexOf(b) > STANDS.indexOf(a) ? b : a

/** Follows what the device keeps by now, never a step back: a browser that
 *  refused to keep a Close still holds the word from before it. */
function reread(): void {
  setStand(further(stand(), kept()))
}

function keep(next: Stand): void {
  reread()
  const word = further(stand(), next)
  setStand(word)
  try {
    localStorage.setItem(QUIZ_OFFER_KEY, word)
  } catch {
    // Held for this visit.
  }
}

// Another tab kept a word, or Back from the quiz brought this page as it was
// left, from before it was played.
if (!IS_NATIVE_BUILD && typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === QUIZ_OFFER_KEY) reread()
  })
  window.addEventListener('pageshow', reread)
}

/** Neither played nor turned down. */
export const quizOffered = (): boolean =>
  stand() === 'open' || stand() === 'shown'

export const closeQuizOffer = (): void => keep('closed')

export const markQuizPlayed = (): void => keep('played')

/** The one offer after an ear exercise: true the first time it is asked for,
 *  while the quiz is still on offer. */
export function takeQuizOfferAfterRun(): boolean {
  reread()
  if (stand() !== 'open') return false
  keep('shown')
  return true
}

/** A device that knows `word` and nothing further, for tests. */
export function resetQuizOffer(word: Stand = 'open'): void {
  localStorage.setItem(QUIZ_OFFER_KEY, word)
  setStand(word)
}
