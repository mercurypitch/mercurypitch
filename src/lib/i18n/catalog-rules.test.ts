// ============================================================
// The catalog rules: each one fails the catalog it exists for
// ============================================================
//
// One fixture per rule, through `checkCatalogs()` as a test of a real
// surface runs it: a catalog that breaks the rule, and the line the check
// answers with. The older rules (keys, kinds, placeholders, forms, cases,
// text hygiene) are in testing.test.ts, and the banned words themselves in
// banned-words.test.ts.

import { describe, expect, it } from 'vitest'
import { apostropheProblems, quoteProblems, readsAsEnglish, spacingProblems, } from './catalog-rules'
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

describe('the spaces French sets', () => {
  /** The signs and units of a French text that miss their space. */
  const missing = (text: string) =>
    spacingProblems('line', text, 'fr').map(
      (problem) => /"(.+)" without/u.exec(problem)?.[1],
    )

  it('fail a translation without one, in text and in each form', async () => {
    registerCatalog(
      'i18n:test-rules.fr',
      faulty({
        holding: 'Tu gardes ton échelon!',
        rooms: 'Salles',
        points: plural({
          one: '{n} point',
          many: '{n} de points',
          other: '{n} points ?',
        }),
        count: '{n}',
        note: 'C4',
      }),
    )

    expect(await problemsOf('i18n:test-rules.fr')).toEqual([
      'i18n:test-rules.fr holding: "!" without the no-break space fr sets before it',
      'i18n:test-rules.fr points.other: "?" without the no-break space fr sets before it',
    ])
  })

  it('are missed whether nothing stands there or a plain space', () => {
    expect(missing('Prêt?')).toEqual(['?'])
    expect(missing('Prise : {name}')).toEqual([':'])
    expect(missing('Plus haut; {n}%')).toEqual([';', '%'])
    expect(missing('Appuie sur «Écouter»')).toEqual(['»', '«'])
    expect(missing('{n} s, 12 min et 440 Hz')).toEqual(['s', 'min', 'Hz'])
    expect(missing('3 j, 4 sem., 2 dt, 12 pts')).toEqual([
      'j',
      'sem.',
      'dt',
      'pts',
    ])
  })

  it('are found where they stand, and never asked of a time or an address', () => {
    const fine = [
      'Appuie sur «\u00a0Écouter\u00a0»\u00a0: c’est prêt\u00a0!',
      'Vraiment\u00a0?! {n}\u00a0% à 12:30, {m}:{s}',
      'https://mercurypitch.com/?lang=fr',
      "{song} s’ouvre, {song} s'ouvre, {note} j’entends",
      '{n}\u00a0s et {n} mesures (?)',
      '{n}\u00a0sem. et {n} semaines, 2\u00a0pts',
      '?',
    ]
    expect(fine.flatMap(missing)).toEqual([])
  })

  it('are asked of no other language', () => {
    expect(spacingProblems('line', '¿Listo? {n} s: «ya»', 'es')).toEqual([])
  })
})

describe('the spaces Croatian sets', () => {
  /** The signs and units of a Croatian text that miss their space. */
  const missing = (text: string) =>
    spacingProblems('line', text, 'hr').map(
      (problem) => /"(.+)" without/u.exec(problem)?.[1],
    )

  it('are missed whether nothing stands there or a plain space', () => {
    expect(missing('Pogođeno: 86%, prije {pct} %')).toEqual(['%', '%'])
    expect(missing('{cents}¢ previsoko, 12 ¢ prenisko')).toEqual(['¢', '¢'])
    expect(missing('{n} s, 12 min, 440 Hz i 14,3 MB')).toEqual([
      's',
      'min',
      'Hz',
      'MB',
    ])
  })

  it('leave the marks of a sentence against its words, and "s" to mean "with"', () => {
    const fine = [
      'Krećemo? Da! Dom: C4; onda {note}.',
      'Pogođeno: 86\u00a0%, za {n}\u00a0s',
      '{song} s tekstom, {n} s „{name}”, {drill} s {n}\u00a0pitanja',
    ]
    expect(fine.flatMap(missing)).toEqual([])
  })
})

describe('the quotation marks of a language', () => {
  const PAIRS = [
    ['es', '«Escucha»'],
    ['de', '„Anhören“'],
    ['fr', '«\u00a0Écouter\u00a0»'],
    ['it', '“Ascolta”'],
    ['hr', '„Slušaj”'],
  ] as const

  it.each(PAIRS)('are its own two in %s', (language, quoted) => {
    expect(quoteProblems('line', quoted, language)).toEqual([])
  })

  it.each(PAIRS)("are never the typewriter's in %s", (language) => {
    expect(quoteProblems('line', '"C4"', language)).toHaveLength(2)
  })

  it('tell the two that open low apart by the mark that closes', () => {
    expect(quoteProblems('line', '„Slušaj“', 'hr')).toEqual([
      'line: the quotation mark “, where hr has „ and ”',
    ])
    expect(quoteProblems('line', '„Anhören”', 'de')).toEqual([
      'line: the quotation mark ”, where de has „ and “',
    ])
  })

  it('fail a translation with another, in text and in each form', async () => {
    registerCatalog(
      'i18n:test-rules.it',
      faulty({
        holding: 'Resti su «Oro»',
        rooms: 'Stanze',
        points: plural({
          one: '{n} punto',
          many: '{n} di punti',
          other: '{n} "punti"',
        }),
        count: '{n}',
        note: 'C4',
      }),
    )

    expect(await problemsOf('i18n:test-rules.it')).toEqual([
      'i18n:test-rules.it holding: the quotation mark «, where it has “ and ”',
      'i18n:test-rules.it holding: the quotation mark », where it has “ and ”',
      'i18n:test-rules.it points.other: the quotation mark ", where it has “ and ”',
      'i18n:test-rules.it points.other: the quotation mark ", where it has “ and ”',
    ])
  })
})

describe('the apostrophe French and Italian are printed with', () => {
  it('fails a translation with a straight one, in text and in each form', async () => {
    registerCatalog(
      'i18n:test-rules.fr',
      faulty({
        holding: "Tiens l'échelon",
        rooms: 'Salles',
        points: plural({
          one: '{n} d’avance',
          many: "{n} d'avance",
          other: '{n} d’avance',
        }),
        count: '{n}',
        note: 'C4',
      }),
    )

    expect(await problemsOf('i18n:test-rules.fr')).toEqual([
      'i18n:test-rules.fr holding: a straight apostrophe, where fr has the curly one (’)',
      'i18n:test-rules.fr points.many: a straight apostrophe, where fr has the curly one (’)',
    ])
  })

  it('is asked of Italian too', () => {
    expect(apostropheProblems('line', "C'è, l’eco", 'it')).toEqual([
      'line: a straight apostrophe, where it has the curly one (’)',
    ])
    expect(apostropheProblems('line', 'C’è, l’eco', 'it')).toEqual([])
  })

  it('is asked of no other language', () => {
    expect(apostropheProblems('line', "O'Brien", 'es')).toEqual([])
  })
})

describe('the characters of our fonts', () => {
  it.each([
    ['a narrow no-break space', 'Tu gardes\u202fton échelon'],
    ['a no-break hyphen', 'Tu gardes\u2011ton échelon'],
  ])('fail a translation with %s', async (_, holding) => {
    registerCatalog('i18n:test-rules.es', faulty({ ...ES, holding }))

    expect(await problemsOf('i18n:test-rules.es')).toEqual([
      "i18n:test-rules.es holding: a space or a hyphen the app's fonts do not have",
    ])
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

  it('leave out the marks that only say where a line may break', async () => {
    // Eight characters, and one mark of each kind.
    registerCatalog(
      'i18n:test-rules.es',
      faulty({ ...ES, rooms: 'Au\u00adla/\u200bE-\u2060x' }),
    )

    expect(await problemsOf('i18n:test-rules.es')).toEqual([])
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
