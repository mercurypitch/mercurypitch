// ============================================================
// The marks' table, held to the server's seed
// ============================================================
//
// The English of a badge or an achievement is the server's, and the app's
// two modules of them are what another language is written from. Both must
// say the same: a mark added to the seed without a message, or a line
// reworded there alone, would be drawn in English in every language, with
// nothing to say so. So an edit of src/db/seed-data.json fails here until
// the message follows it. A Legend's are held the same way to the two
// scripts that post them.

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import seed from '@/db/seed-data.json'
import { LEGENDS as QUEUE } from '../../scripts/legend-queue.mjs'
import { ACHIEVEMENTS_ENGLISH } from './achievements.messages'
import { BADGES_ENGLISH } from './badges.messages'
import { withLocale } from './i18n/testing'
import { LEGENDS_ENGLISH } from './legends.messages'
import { legendText, markText, withoutDash } from './mark-table'

const { badgeDefinitions: badges, achievementDefinitions: achievements } = seed
const badgeNames = badges.map(({ name }) => name)
const achievementNames = achievements.map(({ name }) => name)

describe('the messages of the marks and the seed', () => {
  it('has the same 19 badges, with both lines, letter for letter', () => {
    expect(badgeNames).toHaveLength(19)
    expect(BADGES_ENGLISH).toEqual(
      Object.fromEntries(
        badges.flatMap(({ name, description, unlockCondition }) => [
          [name, name],
          [`${name}: line`, description],
          [`${name}: how`, unlockCondition],
        ]),
      ),
    )
  })

  it('has the same 59 achievements, with their line, letter for letter', () => {
    expect(achievementNames).toHaveLength(59)
    expect(ACHIEVEMENTS_ENGLISH).toEqual(
      Object.fromEntries(
        achievements.flatMap(({ name, description }) => [
          [name, name],
          [`${name}: line`, description],
        ]),
      ),
    )
  })

  it('finds each by its name alone: no two of the 78 share one', () => {
    expect(new Set([...badgeNames, ...achievementNames]).size).toBe(78)
  })

  it('reads one line for an achievement, whose condition says the same', () => {
    expect(achievements.map((row) => row.condition)).toEqual(
      achievements.map((row) => row.description),
    )
  })
})

describe('markText', () => {
  /** Every text of the seed, as the part of its mark that it is. */
  const sent = [
    ...badges.flatMap(({ name, description, unlockCondition }) => [
      [name, '', name] as const,
      [name, ': line', description] as const,
      [name, ': how', unlockCondition] as const,
    ]),
    ...achievements.flatMap(({ name, description }) => [
      [name, '', name] as const,
      [name, ': line', description] as const,
    ]),
  ]

  it('finds all 175 texts, and gives each back in English as it came', () => {
    expect(sent).toHaveLength(175)
    expect(
      sent.map(([name, part, text]) => markText(name, part, text)),
    ).toEqual(sent.map(([, , text]) => text))
    // Found, and not handed back for want of a message.
    const unmoved = withLocale('en-XA', () =>
      sent.filter(([name, part, text]) => markText(name, part, text) === text),
    )
    expect(unmoved).toEqual([])
  })

  it('leaves what it does not know as the server sent it', () => {
    withLocale('en-XA', () => {
      // A mark newer than this build, and one named as every object has a
      // property named.
      expect(markText('Ninety Nights', '', 'Ninety Nights')).toBe(
        'Ninety Nights',
      )
      expect(markText('constructor', '', 'constructor')).toBe('constructor')
      // A line reworded on the server since: its old translation would say
      // what the mark no longer asks.
      expect(
        markText('On Fire', ': line', 'Maintain a 10-day practice streak'),
      ).toBe('Maintain a 10-day practice streak')
      // An achievement has one line, and it is no "how".
      expect(
        markText('Challenger', ': how', 'Finish your first challenge'),
      ).toBe('Finish your first challenge')
    })
  })
})

/** A Legend as a script posts it. */
interface Posted {
  title: string
  description: string
}

/**
 * The rotation's five, read from its text: the script posts as it is
 * imported, so it hands nothing out.
 */
const ROTATION: Posted[] = [
  ...readFileSync(
    resolve(process.cwd(), 'scripts/seed-weekly-rotation.mjs'),
    'utf8',
  ).matchAll(/^ {4}title: '([^']+)',\n {4}description:\s+'([^']+)',$/gmu),
].map(([, title, description]) => ({ title, description }))

const POSTED: readonly Posted[] = [...QUEUE, ...ROTATION]

/** On the dev server alone, and written in no script. */
const UNSCRIPTED = [
  'Danny Boy: The Soaring Line',
  'Amazing Grace: Pure Control',
]

describe('the messages of the Legends and the scripts that post them', () => {
  it('has every Legend of the queue and of the rotation, letter for letter', () => {
    expect(ROTATION).toHaveLength(5)
    expect(LEGENDS_ENGLISH).toMatchObject(
      Object.fromEntries(
        POSTED.flatMap(({ title, description }) => [
          [title, title],
          [`${title}: line`, withoutDash(description)],
        ]),
      ),
    )
  })

  it('has no other but the two that the dev server brings back', () => {
    expect(Object.keys(LEGENDS_ENGLISH).sort()).toEqual(
      [...POSTED.map(({ title }) => title), ...UNSCRIPTED]
        .flatMap((title) => [title, `${title}: line`])
        .sort(),
    )
  })
})

describe('legendText', () => {
  const sent = POSTED.flatMap(({ title, description }) => [
    [title, '', title] as const,
    [title, ': line', description] as const,
  ])

  it('finds each text as the server sends it, its dashes with it', () => {
    expect(sent.some(([, , text]) => text.includes('\u2014'))).toBe(true)
    const unmoved = withLocale('en-XA', () =>
      sent.filter(
        ([title, part, text]) => legendText(title, part, text) === text,
      ),
    )
    expect(unmoved).toEqual([])
  })

  it('leaves what it does not know as the server sent it', () => {
    withLocale('en-XA', () => {
      // A Legend written on the website since, and one named as every object
      // has a property named.
      expect(legendText('Ode to Joy', '', 'Ode to Joy')).toBe('Ode to Joy')
      expect(legendText('constructor', '', 'constructor')).toBe('constructor')
      // A line reworded since: its old translation would say something else.
      expect(
        legendText('The Run', ': line', 'Greensleeves, all of it at once.'),
      ).toBe('Greensleeves, all of it at once.')
      // A mark's name is no Legend's.
      expect(legendText('First Victory', '', 'First Victory')).toBe(
        'First Victory',
      )
    })
  })
})
