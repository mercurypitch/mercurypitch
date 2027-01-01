// ============================================================
// A singer's card on Community, in the pseudo-language
// ============================================================
//
// Every state profile-view-english.test.tsx holds to its words, opened in
// English and then turned with the card open: a word read once, as the card
// was made, would stay in English and show. The names of the badges come with
// their table, as they do on the website.
//
// The walk is held to every message of the card's module.

import { render } from '@solidjs/testing-library'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { formatDate } from '@/lib/i18n/format'
import { loadMarkWords } from '@/lib/mark-words'
import { leftBehind, NOTHING } from '@/tests/helpers/left-behind'
import { neverAsked } from '@/tests/helpers/messages-asked'
import { BIO, PROFILE, SINGER, TWIN, UNDRAWN, } from '@/tests/helpers/profile-states'

vi.mock('@/features/progress/RunKindPills', () => ({
  RunKindPills: () => null,
}))
vi.mock('./profile-view.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:profile-view',
    'PROFILE_VIEW',
    original,
  ),
)

beforeAll(() => loadMarkWords())

/** Written alike in every language: the singer's name and their own words, a
 *  famous name, two badges the table does not know, a month, and the letter
 *  that stands in place of the singer's picture. */
const GIVEN = [
  SINGER,
  BIO,
  TWIN,
  UNDRAWN,
  'Unstoppable',
  'Ninety Nights',
  formatDate(new Date(2026, 0, 1), { month: 'long', year: 'numeric' }),
  SINGER.charAt(0),
]

describe("a singer's card, turned", () => {
  it.each(Object.entries(PROFILE))('%s', (_, card) => {
    const { container } = render(card)

    expect(leftBehind(container, GIVEN)).toEqual(NOTHING)
  })
})

describe('the walk', () => {
  it('asked for every message', () => {
    expect(neverAsked('i18n:profile-view')).toEqual([])
  })
})
