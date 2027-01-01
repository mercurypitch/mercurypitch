// ============================================================
// The verse to beat: the best first verse of each example song
// ============================================================
//
// A score was gone with the tab, so the page met a singer who came back as a
// stranger. The best share in tune of each song's first verse is kept in this
// browser, with the song sung last, whether the singer is signed in or not.
// The page opens on that one (KaraokeHero.tsx), and the card after a verse says how the new score
// stands against the best before it (FirstVerse.tsx).
//
// Read from localStorage as the page's other choices are (karaoke-view.ts):
// this is on the page's first paint. Where nothing can be stored, in a private
// window say, it lasts as long as the page does.

const KEY = 'pitchperfect_kn_verse_best'

/** A song and its best, in percent. The song sung last comes last. */
type Best = readonly [sessionId: string, percent: number]

export interface VerseToBeat {
  sessionId: string
  percent: number
}

let onThisPage: readonly Best[] = []

function isBest(entry: unknown): entry is Best {
  if (!Array.isArray(entry)) return false
  const [sessionId, percent] = entry as unknown[]
  return (
    typeof sessionId === 'string' &&
    typeof percent === 'number' &&
    percent >= 0 &&
    percent <= 100
  )
}

function bests(): readonly Best[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (Array.isArray(stored)) return stored.filter(isBest)
  } catch {
    // No storage, or not ours to read: what this page has heard.
  }
  return onThisPage
}

/** The best so far of a song's first verse, or null for one never scored. */
export function bestVerse(sessionId: string): number | null {
  return bests().find(([id]) => id === sessionId)?.[1] ?? null
}

/** Keeps a verse just scored: its song is the one sung last. */
export function keepVerse(sessionId: string, percent: number): void {
  const best = Math.max(percent, bestVerse(sessionId) ?? 0)
  onThisPage = [
    ...bests().filter(([id]) => id !== sessionId),
    [sessionId, best],
  ]
  try {
    localStorage.setItem(KEY, JSON.stringify(onThisPage))
  } catch {
    // Storage that will not take it: kept for this page.
  }
}

/** What a singer who comes back has to beat, or null for a first visit. */
export function verseToBeat(): VerseToBeat | null {
  const last = bests().at(-1)
  return last === undefined ? null : { sessionId: last[0], percent: last[1] }
}

/** For the tests: what this page has heard, forgotten. */
export function forgetVerses(): void {
  onThisPage = []
}
