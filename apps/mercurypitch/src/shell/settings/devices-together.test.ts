// ============================================================
// When a device was last used: a phrase that stays on one line
// ============================================================
//
// Beside Sign out a device's second line is narrow. At 360 px the Spanish
// "Último uso: hace 6 días" ended its first line in the number, and "días"
// stood alone under it. A no-break space in the message holds such words
// together, in each language (the English is pinned in
// devices-english.test.tsx).

import { describe, expect, it } from 'vitest'
import type { Translation } from '@/lib/i18n/copy'
import type { DevicesMessages } from './devices.messages'

const catalogs = Object.entries(
  import.meta.glob<{ MESSAGES: Translation<DevicesMessages> }>(
    './devices.messages.*.ts',
    { eager: true },
  ),
)

describe('the phrases of when a device was last used', () => {
  it('are read here in each translation', () => {
    expect(catalogs.map(([file]) => file)).toEqual(
      expect.arrayContaining([
        './devices.messages.de.ts',
        './devices.messages.es.ts',
      ]),
    )
  })

  it('never part a number from its word, nor leave the last word alone', () => {
    const parted = catalogs.flatMap(([file, { MESSAGES }]) =>
      [
        ...Object.values(MESSAGES.daysAgo.forms),
        ...Object.values(MESSAGES.monthsAgo.forms),
        MESSAGES.aMonthAgo,
      ]
        .filter((phrase) => /\{n\} | [^ \u00a0]+$/u.test(phrase))
        .map((phrase) => `${file} ${phrase}`),
    )
    expect(parted).toEqual([])
  })
})
