// ============================================================
// The catalog rules: each one fails the catalog it exists for
// ============================================================
//
// One fixture per rule, through `checkCatalogs()` as a test of a real
// surface runs it: a catalog that breaks the rule, and the line the check
// answers with. The older rules (keys, kinds, placeholders, forms, cases,
// text hygiene) are in testing.test.ts.

import { describe, expect, it } from 'vitest'
import { bannedWordsIn, readsAsEnglish } from './catalog-rules'
import type { Translation } from './copy'
import { defineCopy, plural, registerCatalog } from './copy'
import { checkCatalogs, withLocale } from './testing'

const EN = {
  holding: 'Holding your rung',
  rooms: 'Rooms',
  points: plural({ one: '{n} point', other: '{n} points' }),
  count: '{n}',
  note: 'C4',
} as const

type RuleMessages = typeof EN

const ES = {
  holding: 'Mantienes tu peldaño',
  rooms: 'Salas',
  points: plural({
    one: '{n} punto',
    many: '{n} de puntos',
    other: '{n} puntos',
  }),
  count: '{n}',
  note: 'C4',
} satisfies Translation<RuleMessages>

const RULES = defineCopy(
  'i18n:test-rules',
  EN,
  {},
  {
    budgets: { rooms: 8, points: 14 },
  },
)

/** A catalog with a fault in it, let through by the cast a check exists for. */
function faulty(messages: Record<string, unknown>): Translation<RuleMessages> {
  return messages as unknown as Translation<RuleMessages>
}

/** The problems `checkCatalogs` finds whose line starts with `prefix`. */
async function problemsOf(prefix: string): Promise<string[]> {
  const report = await checkCatalogs()
  return report.problems.filter((problem) => problem.startsWith(prefix))
}

describe('the banned words', () => {
  it('fail a translation that says one', async () => {
    registerCatalog(
      'i18n:test-rules.es',
      faulty({ ...ES, holding: 'Desbloquea tu peldaño' }),
    )

    expect(await problemsOf('i18n:test-rules.es')).toEqual([
      'i18n:test-rules.es holding: says "Desbloquea", which the es copy rules ban',
    ])
  })

  it('catch each seed word of every language, its family by its stem', () => {
    const said = {
      es: 'Desbloquear el viaje con IA, inteligencia artificial',
      de: 'Freischalten, die Reise, KI, mit künstlicher Intelligenz',
      fr: 'Débloquez le parcours, IA, intelligence artificielle',
      it: 'Sbloccare il percorso, IA, intelligenza artificiale',
      hr: 'Otključati putovanje, UI, umjetne inteligencije',
    } as const

    expect({
      es: bannedWordsIn(said.es, 'es'),
      de: bannedWordsIn(said.de, 'de'),
      fr: bannedWordsIn(said.fr, 'fr'),
      it: bannedWordsIn(said.it, 'it'),
      hr: bannedWordsIn(said.hr, 'hr'),
    }).toEqual({
      es: ['Desbloquear', 'viaje', 'IA', 'inteligencia artificial'],
      de: ['Freischalten', 'Reise', 'KI', 'künstlicher Intelligenz'],
      fr: ['Débloquez', 'parcours', 'IA', 'intelligence artificielle'],
      it: ['Sbloccare', 'percorso', 'IA', 'intelligenza artificiale'],
      hr: ['Otključati', 'putovanje', 'UI', 'umjetne inteligencije'],
    })
  })

  it('let a word through that only holds one inside it', () => {
    expect([
      bannedWordsIn('Vía libre para la sala', 'es'),
      bannedWordsIn('Die Kirche und das Kino', 'de'),
      bannedWordsIn('Ui, kako lijepo', 'hr'),
    ]).toEqual([[], [], []])
  })
})

describe('the same as English', () => {
  it('fails a key that reads as its English', async () => {
    registerCatalog(
      'i18n:test-rules.es',
      faulty({ ...ES, holding: 'Holding your rung' }),
    )

    expect(await problemsOf('i18n:test-rules.es')).toEqual([
      'i18n:test-rules.es holding: the same as English, and not on its sameAsEnglish list',
    ])
  })

  it('passes a key the catalog lists as the same on purpose', async () => {
    registerCatalog('i18n:test-rules.es', faulty({ ...ES, rooms: 'Rooms' }), {
      sameAsEnglish: ['rooms'],
    })

    expect(await problemsOf('i18n:test-rules.es')).toEqual([])
  })

  it('fails a key on the list that was translated after all', async () => {
    registerCatalog('i18n:test-rules.es', ES, { sameAsEnglish: ['rooms'] })

    expect(await problemsOf('i18n:test-rules.es')).toEqual([
      'i18n:test-rules.es rooms: on its sameAsEnglish list, and translated',
    ])
  })

  it('reads placeholders, numbers and note names as nothing to translate', () => {
    expect([
      readsAsEnglish('{n}', '{n}'),
      readsAsEnglish('C4', 'C4'),
      readsAsEnglish('F#3, B♭4', 'F#3, B♭4'),
      readsAsEnglish('Rooms', 'Rooms'),
    ]).toEqual([false, false, false, true])
  })

  it('reads a plural as English only when every shared form is', () => {
    const english = plural({ one: '{n} point', other: '{n} points' })

    expect([
      readsAsEnglish(
        plural({ one: '{n} point', other: '{n} points' }),
        english,
      ),
      readsAsEnglish(
        plural({ one: '{n} punto', other: '{n} points' }),
        english,
      ),
    ]).toEqual([true, false])
  })
})

describe('the character budgets', () => {
  it('fail a translation over its budget, in text and in each form', async () => {
    registerCatalog(
      'i18n:test-rules.es',
      faulty({
        ...ES,
        rooms: 'Habitaciones',
        points: plural({
          one: '{n} punto',
          many: '{n} de puntos',
          other: '{n} puntuaciones',
        }),
      }),
    )

    expect(await problemsOf('i18n:test-rules.es')).toEqual([
      'i18n:test-rules.es rooms: 12 characters, over its budget of 8',
      'i18n:test-rules.es points.other: 16 characters, over its budget of 14',
    ])
  })

  it('fail English over its own budget, and a budget for no key', async () => {
    defineCopy(
      'i18n:test-rules-english',
      { title: 'Leagues and the Legend' },
      {},
      {
        budgets: { title: 9, ...({ gone: 4 } as object) },
      },
    )

    expect(await problemsOf('i18n:test-rules-english ')).toEqual([
      'i18n:test-rules-english title: 22 characters, over its budget of 9',
      'i18n:test-rules-english gone: a budget for a key the English does not have',
    ])
  })
})

describe('the dash rule in English', () => {
  it('fails an English message, form or case with an em dash or an en dash', async () => {
    defineCopy('i18n:test-rules-dash', {
      title: 'Leagues \u2014 this week',
      days: plural({ one: '{n} day', other: '{n}\u2013{m} days' }),
    })

    expect(await problemsOf('i18n:test-rules-dash ')).toEqual([
      'i18n:test-rules-dash title: an em dash or an en dash',
      'i18n:test-rules-dash days.other: an em dash or an en dash',
    ])
  })
})

describe('stale keys', () => {
  it('are listed for a reviewer while the language is not shipped', async () => {
    registerCatalog('i18n:test-rules.es', ES, { stale: ['holding'] })

    const report = await checkCatalogs()

    expect(report.staleMessages).toEqual(['i18n:test-rules.es holding'])
    expect(
      report.problems.filter((line) => line.startsWith('i18n:test-rules.es')),
    ).toEqual([])
  })

  it('fail a language that ships', async () => {
    registerCatalog('i18n:test-rules.es', ES, { stale: ['holding'] })

    const report = await checkCatalogs({ complete: ['es'] })

    expect(
      report.problems.filter((line) => line.startsWith('i18n:test-rules.es')),
    ).toEqual(['i18n:test-rules.es holding: stale, in a language that ships'])
  })

  it('read in English until translated again', () => {
    registerCatalog('i18n:test-rules.es', ES, { stale: ['holding'] })

    expect(withLocale('es', () => [RULES.holding, RULES.rooms])).toEqual([
      'Holding your rung',
      'Salas',
    ])
  })

  it('fail a list that names a key the English does not have', async () => {
    registerCatalog('i18n:test-rules.es', ES, {
      stale: ['gone' as 'holding'],
    })

    expect(await problemsOf('i18n:test-rules.es')).toEqual([
      'i18n:test-rules.es gone: on its stale list, and not a key of the English messages',
    ])
  })
})
