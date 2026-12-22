// ============================================================
// What counts where, held to its English
// ============================================================
//
// The guide says in sentences what each kind of run counts for, and the
// Learn chapter says the same as markdown. Both are held whole here, from
// the title down. Written before the words moved into messages, and left as
// it was by the move.

import { cleanup, render } from '@solidjs/testing-library'
import { afterEach, describe, expect, it } from 'vitest'
import { wordsIn } from '@/tests/helpers/words-in'
import { whatCountsMarkdown } from './what-counts-copy'
import { WhatCountsGuide } from './WhatCountsGuide'

afterEach(cleanup)

const LEDE =
  'Everything you sing that gets scored is a run. There are four kinds, they are counted together, and the color tells you which is which wherever you see it.'

const SECTIONS: ReadonlyArray<readonly [string, string]> = [
  [
    'Why some runs are not ranked',
    'A leaderboard only means something when everybody sang the same thing. Practice is a melody you chose yourself and an exercise is one you repeated as often as you liked, so neither is comparable between people. They are scored for you, and they still count toward your streak, your badges and your totals.',
  ],
  [
    'Where your runs are counted',
    'Signed in, your runs are counted across your whole account, on every device you sign in on. Signed out, they are counted on the device you did them on, and that is per site address, so runs done on the dev site are not the same pile as runs done on the main one. Signing in is what joins them up.',
  ],
  [
    'Publishing does not add a run',
    'Community results are copies of completed runs, and melodies are tunes you shared. Publishing or viewing a result does not add a run to anyone’s practice history. Published results and melodies are counted separately from your run totals.',
  ],
  [
    'When the score trend stays empty',
    'The trend line is drawn only from runs that kept note-by-note pitch detail, so it can need a few more runs than the count does. The count is never held back by that: if a run happened, it is in the number.',
  ],
]

describe('What counts where, word for word', () => {
  it('reads from its title down to its last section', () => {
    const { container } = render(() => <WhatCountsGuide />)
    expect(wordsIn(container)).toEqual([
      'What counts where',
      LEDE,
      'Practice',
      'Not ranked',
      'Free singing over a melody you picked yourself. Scored for you, never ranked against anyone: the difficulty was your choice.',
      'Exercise',
      'Not ranked',
      'A drill from the exercise library. Fixed material, so your own runs are comparable with each other over time.',
      'Challenge',
      'Ranked',
      'A set task with a fixed target. Everyone sings the same thing, so these are ranked.',
      'Weekly',
      'Ranked',
      'Sing the Legend, the week’s shared take. Ranked, and the board resets when the week does.',
      ...SECTIONS.flat(),
    ])
  })

  it("reads the same as the Learn chapter's markdown", () => {
    expect(whatCountsMarkdown()).toBe(
      [
        '',
        LEDE,
        '',
        '## The four kinds of run',
        '',
        '- **Practice** (not ranked): Free singing over a melody you picked yourself. Scored for you, never ranked against anyone: the difficulty was your choice.',
        '- **Exercise** (not ranked): A drill from the exercise library. Fixed material, so your own runs are comparable with each other over time.',
        '- **Challenge** (ranked): A set task with a fixed target. Everyone sings the same thing, so these are ranked.',
        '- **Weekly** (ranked): Sing the Legend, the week’s shared take. Ranked, and the board resets when the week does.',
        '',
        SECTIONS.map(([heading, body]) => `## ${heading}\n\n${body}`).join(
          '\n\n',
        ),
        '',
      ].join('\n'),
    )
  })
})
