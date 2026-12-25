// ============================================================
// The demo's words: the same in every room
// ============================================================

import { describe, expect, it } from 'vitest'
import { loadLocale } from '@/lib/i18n/copy'
import { withLocale } from '@/lib/i18n/testing'
import { WATCH_SECONDS } from './demo-plan'
import { DEMO_WORDS } from './demo-words'
import { READ_LETTERS_PER_SECOND } from './useExerciseDemo'

describe('DEMO_WORDS', () => {
  it('has every word the demo kit and its cards say', () => {
    expect(Object.keys(DEMO_WORDS).sort()).toEqual(
      [
        'again',
        'ask',
        'cardLine',
        'cardTitle',
        'endTitle',
        'micHint',
        'notNow',
        'off',
        'on',
        'skip',
        'tryIt',
        'watch',
        'watchButton',
      ].sort(),
    )
  })

  it('uses no em dash, says "practice" and has no stray spaces', () => {
    for (const word of Object.values(DEMO_WORDS)) {
      expect(word).not.toContain('—')
      expect(word.toLowerCase()).not.toContain('practise')
      expect(word).toBe(word.trim())
      expect(word.length).toBeGreaterThan(0)
    }
  })

  it.each(['en', 'es', 'de'] as const)(
    'leaves "Watch me first" up for as long as it takes to read in %s',
    async (language) => {
      await loadLocale(language)
      const words = withLocale(language, () => DEMO_WORDS.watch)
      expect(words === 'Watch me first.').toBe(language === 'en')
      // The eye is on his bubble already: it has just read his opening line.
      expect(words.length / READ_LETTERS_PER_SECOND).toBeLessThan(WATCH_SECONDS)
    },
  )
})
