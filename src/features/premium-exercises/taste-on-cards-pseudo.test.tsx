// ============================================================
// The free taste on the cards, in the pseudo-language
// ============================================================
//
// The exercise picker and the Ear rooms' row, opened in English with the
// gate on and turned to the pseudo-language while they are open: each
// card's line of the taste follows (free-taste.cloud.messages.ts), with no
// letter left that the layer did not write. The rooms stand at every count
// that turns a word, and the walk is held to every message of the module.
// The cards' other words are premium-exercises-pseudo.test.tsx's.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type * as FreeTaste from '@/stores/free-taste-store'

vi.mock('@/lib/free-taste.cloud.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const { FREE_TASTE } = await importOriginal<{ FREE_TASTE: object }>()
  return { FREE_TASTE: noteAsked('i18n:free-taste-cloud', FREE_TASTE) }
})

const stand = vi.hoisted(() => ({ used: (_id: string): number => 0 }))
// The gate on and no subscription, as a store build is before a purchase.
vi.mock('@/stores/free-taste-store', async (importOriginal) => ({
  ...(await importOriginal<typeof FreeTaste>()),
  tasteShows: () => true,
  tasteRunsUsed: (id: string) => stand.used(id),
}))

import { setAppLocale } from '@/lib/i18n/locale'
import { neverAsked } from '@/tests/helpers/messages-asked'
import { holdsPlain } from '@/tests/helpers/plain-letters'
import { EarRoomsRow } from './EarRoomsRow'
import { ExercisePicker } from './ExercisePicker'

/** The taste's lines as the cards have them, from the top. */
const lines = (): string[] =>
  ['sing-exercise-taste', 'ear-rooms-taste'].flatMap((testId) =>
    screen.getAllByTestId(testId).map((line) => line.textContent ?? ''),
  )

afterEach(cleanup)

describe('the free taste on the cards in the pseudo-language', () => {
  it('follows the language on every card, at every count, with no plain letter left', () => {
    const [used, setUsed] = createSignal(0)
    stand.used = used
    render(() => (
      <>
        <ExercisePicker
          isOpen
          close={() => undefined}
          onPick={() => undefined}
        />
        <EarRoomsRow onOpen={() => undefined} />
      </>
    ))
    // Nine rooms in the picker and the four Ear rooms, opened in English.
    const english = lines()
    expect(english.filter((line) => /[a-z]{4}/u.test(line))).toHaveLength(13)

    setAppLocale('en-XA')

    const turned = [0, 1, 2, 3].map((runs) => {
      setUsed(runs)
      return lines()
    })
    expect(turned.map((said) => said.length)).toEqual([13, 13, 13, 13])
    expect(turned.flat().filter((line) => holdsPlain(line))).toEqual([])
    expect(neverAsked('i18n:free-taste-cloud')).toEqual([])
  })
})
