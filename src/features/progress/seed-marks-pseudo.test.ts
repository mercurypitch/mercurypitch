// ============================================================
// The marks a singer earns in the pseudo-language, wherever Progress names one
// ============================================================
//
// The places of seed-marks-english.test.ts, for the same 78 marks: the
// cabinet, the shelf of what was earned, the moment and its share card, and
// the week a mark was earned in. Each model is built in English and kept, as
// the app keeps it, and read once the app has turned. Every name and line of
// a mark there is a message of its own, whole (badges.messages.ts,
// achievements.messages.ts), and the walk is held to every one of both.

import { beforeAll, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/badges.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const module = await importOriginal<{ BADGES: object }>()
  return { ...module, BADGES: noteAsked('i18n:badges', module.BADGES) }
})
vi.mock('@/lib/achievements.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const module = await importOriginal<{ ACHIEVEMENTS: object }>()
  return {
    ...module,
    ACHIEVEMENTS: noteAsked('i18n:achievements', module.ACHIEVEMENTS),
  }
})

import { setAppLocale } from '@/lib/i18n/locale'
import { PSEUDO_LANGUAGE } from '@/lib/i18n/pseudo'
import { loadMarkWords } from '@/lib/mark-words'
import { neverAsked } from '@/tests/helpers/messages-asked'
import { modelOf } from './progress-moments.fixture'
import { buildProgressShareMoment } from './progress-share-model'
import { buildProgressPageSnapshot } from './progress-view-model'
import { havingEarned, SEED_BADGES, SEED_GOALS } from './seed-marks.fixture'

const HELD = { accountHeld: true } as const

/** A text the server sent, as the pseudo-language serves its message. */
const turned = (text: string): string => PSEUDO_LANGUAGE.localize(text)

/** The cabinet of a model built in English, once the app has turned. */
function cabinetOf(...earned: Parameters<typeof havingEarned>) {
  const model = modelOf(havingEarned(...earned))
  setAppLocale('en-XA')
  const { badges, shelves } = buildProgressPageSnapshot(model, HELD).cabinet!
  return { badges, goals: shelves.flatMap(({ items }) => items) }
}

beforeAll(loadMarkWords)

describe('the cabinet, once the app has turned', () => {
  it('names each badge and says how it is earned by its messages', () => {
    const { badges } = cabinetOf([])
    expect(
      Object.fromEntries(
        badges.map(({ id, title, howToEarn }) => [id, [title, howToEarn]]),
      ),
    ).toEqual(
      Object.fromEntries(
        SEED_BADGES.map(({ name, unlockCondition }) => [
          name,
          [turned(name), turned(unlockCondition)],
        ]),
      ),
    )
  })

  it('names each achievement and says what it asks for by its messages', () => {
    const { goals } = cabinetOf([])
    expect(
      Object.fromEntries(
        goals.map(({ id, title, detail }) => [id, [title, detail]]),
      ),
    ).toEqual(
      Object.fromEntries(
        SEED_GOALS.map(({ name, description }) => [
          name,
          [turned(name), turned(description)],
        ]),
      ),
    )
  })

  it('says the line of a badge the server sent no condition for', () => {
    const [first] = SEED_BADGES
    const { badges } = cabinetOf([], {
      badgeDefinitions: [{ ...first, unlockCondition: '' }],
      achievementDefinitions: [],
    })
    expect(badges[0].howToEarn).toBe(turned(first.description))
  })
})

describe('a mark just earned, once the app has turned', () => {
  it.each(
    [...SEED_BADGES, ...SEED_GOALS].map(
      ({ name, description }) => [name, description] as const,
    ),
  )('is told by its messages everywhere: %s', (name, line) => {
    const model = modelOf(havingEarned([name]))
    setAppLocale('en-XA')

    const page = buildProgressPageSnapshot(model, HELD)
    expect(page.milestones.map(({ title, detail }) => [title, detail])).toEqual(
      [[turned(name), turned(line)]],
    )
    expect(page.moment?.title).toContain(turned(name))
    expect(page.weeks.at(-2)?.milestoneLabel).toBe(turned(name))

    const card = buildProgressShareMoment(model.oneMoment, model)
    expect(card.claim).toContain(turned(name))
    expect(card.context).toBe(turned(line))
  })
})

describe('the walk', () => {
  it('has come to every message of a mark there is by now', () => {
    expect(neverAsked('i18n:badges')).toEqual([])
    expect(neverAsked('i18n:achievements')).toEqual([])
  })
})
