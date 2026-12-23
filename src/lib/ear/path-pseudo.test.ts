// ============================================================
// The Ear Path in the pseudo-language
// ============================================================
//
// Every orb's name, and what lights it, come through the language layer
// (path.messages.ts, and ear-lab.cloud.messages.ts in a build with a way to
// a song of the singer's own), and a path laid out again says them in the
// language the app is in by then. The walk of the day's close sees the names
// on their orbs; what lights an orb is drawn on the bench, whose own words
// are still English, so this is the walk those lines have.

import { afterEach, describe, expect, it, vi } from 'vitest'
import { withLocale } from '@/lib/i18n/testing'
import type { PathSnapshot } from './path'
import { earPath } from './path'

/** The build: the web's, until a case makes it a native one, with Cloud or without. */
const build = vi.hoisted(() => ({ native: false, cloud: false }))

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  get IS_NATIVE_BUILD() {
    return build.native
  },
  get KARAOKE_IMPORT() {
    return build.cloud
  },
}))

afterEach(() => {
  build.native = false
  build.cloud = false
})

/** A message as the pseudo-language serves it: bracketed whole. */
const PSEUDO = /^⟦.*⟧$/su

const DARK: PathSnapshot = {
  attempted: new Set<string>(),
  seals: [],
  regulationDays: 0,
}

const said = (): string[] =>
  earPath(DARK).flatMap(({ label, note }) => [label, note])

describe('the Ear Path in the pseudo-language', () => {
  it.each([
    ['on the web', { native: false, cloud: false }],
    ['in a native build with Cloud', { native: true, cloud: true }],
    ['in a native build without Cloud', { native: true, cloud: false }],
  ])('says each orb, and what lights it, %s', (_, which) => {
    Object.assign(build, which)
    const words = withLocale('en-XA', said)
    expect(words).toHaveLength(11 * 2)
    for (const word of words) {
      expect(word).toMatch(PSEUDO)
      expect(word).not.toMatch(/[a-z]/iu)
    }
    // Laid out again once the app is back in English.
    expect(said().filter((word) => PSEUDO.test(word))).toEqual([])
  })
})
