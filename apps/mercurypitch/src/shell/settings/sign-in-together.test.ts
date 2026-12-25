// ============================================================
// How long a code holds: a number that stays with its word
// ============================================================
//
// The line over the six boxes takes two or three rows on a phone, and where
// they end depends on the address in it: "It expires in 10 / minutes." stood
// at 360 px. A no-break space in the message holds the two together, in each
// language (the English is pinned in SignInSheet.pin.test.tsx).

import { describe, expect, it } from 'vitest'
import type { Translation } from '@/lib/i18n/copy'
import type { SignInMessages } from './sign-in.messages'

const catalogs = Object.entries(
  import.meta.glob<{ MESSAGES: Translation<SignInMessages> }>(
    './sign-in.messages.*.ts',
    { eager: true },
  ),
)

describe('the line that says where the code went', () => {
  it('is read here in each translation', () => {
    expect(catalogs.map(([file]) => file)).toEqual(
      expect.arrayContaining([
        './sign-in.messages.de.ts',
        './sign-in.messages.es.ts',
      ]),
    )
  })

  it('keeps the ten minutes together', () => {
    for (const [file, { MESSAGES }] of catalogs) {
      expect(MESSAGES.codeSent, file).toMatch(/10\u00a0\p{L}/u)
    }
  })
})
