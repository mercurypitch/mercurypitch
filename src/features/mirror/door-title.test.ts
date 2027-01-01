// ============================================================
// The tab's title is the door's headline, whole and in one line
// ============================================================

import { describe, expect, it } from 'vitest'
import { loadLocale } from '@/lib/i18n/copy'
import { setAppLocale } from '@/lib/i18n/locale'
import { doorTitle } from './door-title'
import type { MirrorEntryIntent } from './entry-intent'

const DOORS: readonly MirrorEntryIntent[] = [
  'voice-mirror',
  'vocal-range',
  'voice-type',
  'singer-match',
  'free-sing',
]

describe('the title of a door of Voice Mirror', () => {
  it('is its headline, without the full stop and with the question mark', () => {
    expect(DOORS.map(doorTitle)).toEqual([
      'Meet your voice twin',
      'Find your vocal range',
      'Find your voice type',
      'Which singer has your vocal range?',
      'Just sing',
    ])
  })

  it('is whole in each language, and another one behind each door', async () => {
    for (const locale of ['es', 'de', 'fr', 'it', 'hr'] as const) {
      await loadLocale(locale)
      setAppLocale(locale)
      const titles = DOORS.map(doorTitle)

      expect(new Set(titles).size, locale).toBe(DOORS.length)
      for (const title of titles) {
        expect(title, locale).toMatch(/^[^{}]{6,60}[^{}.\s]$/u)
      }
      expect(titles[3], locale).toMatch(/\?$/u)
    }
  })
})
