// ============================================================
// What a singer's card says on Community, in English, word for word
// ============================================================
//
// The card in every state it can be in: every line, and every name, tip and
// picture, in order. What it is handed for each state is
// src/tests/helpers/profile-states.tsx's. The four kinds of run inside it are
// drawn by RunKindPills, which has words and tests of its own.
//
// Written before this English moved into messages, and left as it was by the
// move.

import { render } from '@solidjs/testing-library'
import { describe, expect, it, vi } from 'vitest'
import { PROFILE } from '@/tests/helpers/profile-states'
import { saidIn } from '@/tests/helpers/said-in'

vi.mock('@/features/progress/RunKindPills', () => ({
  RunKindPills: () => null,
}))

const NOTHING_YET =
  'Nothing to show yet. Finish a practice session and your range, your best runs and how they move over time all start filling in here.'

const card = ({
  picture = 'M',
  twin = [] as string[],
  below = [NOTHING_YET],
} = {}): string[] => [
  picture,
  'Maff',
  ...twin,
  'Sings in the kitchen.',
  ...below,
]

const ONE_RUN = ['1', 'run', '50%', 'best', '50%', 'recent average']

const going = (sessions: number, ...points: string[]): string[] =>
  card({
    below: [
      ...ONE_RUN,
      'How it has been going',
      ...points,
      `name: Scores across your last ${sessions} sessions`,
      'Score, with pitch accuracy behind it. Since January 2026.',
    ],
  })

const badge = (name: string, tier: string): string[] => [
  `tip: ${name} · ${tier}`,
  'picture: ',
  name,
]

const SAYS: Record<keyof typeof PROFILE, string[]> = {
  'nothing sung yet': card(),
  'a voice twin': card({
    picture: 'picture: Freddie Mercury (your voice twin)',
    twin: ['Voice twin: Freddie Mercury', 'Explore constellation'],
  }),
  'a voice twin with no portrait': card({ twin: ['Voice twin: Nobody Yet'] }),
  'a badge of each tier': card({
    below: [
      'Badges',
      ...badge('First Victory', 'bronze'),
      ...badge('On Fire', 'silver'),
      ...badge('Unstoppable', 'gold'),
      ...badge('Ninety Nights', 'platinum'),
      NOTHING_YET,
    ],
  }),
  'one run, and one day in a row': card({
    below: [...ONE_RUN, '1', 'day streak'],
  }),
  'several runs, and days in a row': card({
    below: [
      '3',
      'runs',
      '96%',
      'best',
      '65%',
      'recent average',
      '12',
      'days running',
    ],
  }),
  'two scores, too few to say where they go': going(2),
  'scores going up': going(4, '+11 points'),
  'scores going up by one point': going(4, '+1 points'),
  'scores going down': going(4, '-11 points'),
  'scores that stay': going(4, '0 points'),
  'one melody and one result published': card({
    below: [NOTHING_YET, 'Published', '1', 'melody', '1', 'result'],
  }),
  'several of each published': card({
    below: [NOTHING_YET, 'Published', '2', 'melodies', '3', 'results'],
  }),
}

describe("a singer's card, word for word", () => {
  it.each(Object.entries(PROFILE))('%s', (state, card) => {
    const { container } = render(card)

    expect(saidIn(container)).toEqual(SAYS[state as keyof typeof PROFILE])
  })
})
