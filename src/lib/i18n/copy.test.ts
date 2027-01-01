// ============================================================
// Copy: typed messages that read the app language, English when in doubt
// ============================================================

import { createMemo, createRoot } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Translation } from './copy'
import { defineCopy, loadLocale, ordinal, plural, registerCatalog, select, } from './copy'
import { formatNumber } from './format'
import { setAppLocale } from './locale'
import { slots } from './rich-text'
import { withLocale } from './testing'

const EN = {
  holding: 'Holding your rung',
  upTo: 'On course to move up to {rung}',
  place: '{place} of {size} this week',
  points: plural({ one: '{n} point', other: '{n} points' }),
  songsBy: plural({
    one: '{n} song by {artist}',
    other: '{n} songs by {artist}',
  }),
  rank: ordinal({ one: '{n}st', two: '{n}nd', few: '{n}rd', other: '{n}th' }),
  keepItHere: select({
    phone: 'Keep it on this phone',
    iPad: 'Keep it on this iPad',
    tablet: 'Keep it on this tablet',
  }),
  sing: (note: string) => `Sing ${/^[AEF]/u.test(note) ? 'an' : 'a'} ${note}`,
} as const

type SampleMessages = typeof EN

const SAMPLE = defineCopy('i18n:test-sample', EN)

const ES = {
  holding: 'Mantienes tu peldaño',
  upTo: 'Vas camino de subir a {rung}',
  place: '{place} de {size} esta semana',
  points: plural({ one: '{n} punto', other: '{n} puntos' }),
  songsBy: plural({
    one: '{n} canción de {artist}',
    other: '{n} canciones de {artist}',
  }),
  rank: ordinal({ other: '{n}.º' }),
  keepItHere: select({
    phone: 'Guárdalo en este teléfono',
    iPad: 'Guárdalo en este iPad',
    tablet: 'Guárdalo en esta tableta',
  }),
  sing: (note: string) => `Canta un ${note}`,
} satisfies Translation<SampleMessages>

/** A catalog a cast let through with holes in it, as only a cast can. */
function broken(
  messages: Record<string, unknown>,
): Translation<SampleMessages> {
  return messages as unknown as Translation<SampleMessages>
}

describe('a copy object, with no translation loaded', () => {
  it('reads a plain message as a string', () => {
    expect(SAMPLE.holding).toBe('Holding your rung')
  })

  it('fills a placeholder from the value of the same name', () => {
    expect(SAMPLE.upTo({ rung: 'Gold' })).toBe('On course to move up to Gold')
  })

  it('writes a number in plain digits and a string as it is given', () => {
    expect(SAMPLE.place({ place: '4th', size: 1234 })).toBe(
      '4th of 1234 this week',
    )
  })

  it('groups a number only when the caller formats it', () => {
    expect(SAMPLE.place({ place: '4th', size: formatNumber(1234) })).toBe(
      '4th of 1,234 this week',
    )
  })

  it('picks the plural form the count calls for', () => {
    expect([0, 1, 2, 120].map((n) => SAMPLE.points(n))).toEqual([
      '0 points',
      '1 point',
      '2 points',
      '120 points',
    ])
  })

  it('writes the count of a plural in plain digits', () => {
    expect(SAMPLE.points(1250)).toBe('1250 points')
  })

  it('prints a count the caller formatted, and picks the form by the number', () => {
    expect(SAMPLE.points(1250, { n: formatNumber(1250) })).toBe('1,250 points')
    expect(SAMPLE.points(1, { n: 'One' })).toBe('One point')
  })

  it('fills the other placeholders of a plural', () => {
    expect(SAMPLE.songsBy(2, { artist: 'Josh Woodward' })).toBe(
      '2 songs by Josh Woodward',
    )
  })

  it('writes English ordinals from 1st to 21st', () => {
    const ranks = Array.from({ length: 21 }, (_, index) =>
      SAMPLE.rank(index + 1),
    )

    expect(ranks).toEqual([
      '1st',
      '2nd',
      '3rd',
      '4th',
      '5th',
      '6th',
      '7th',
      '8th',
      '9th',
      '10th',
      '11th',
      '12th',
      '13th',
      '14th',
      '15th',
      '16th',
      '17th',
      '18th',
      '19th',
      '20th',
      '21st',
    ])
  })

  it('keeps the teens apart from the first three past a hundred', () => {
    expect([22, 23, 101, 111, 112, 113].map((n) => SAMPLE.rank(n))).toEqual([
      '22nd',
      '23rd',
      '101st',
      '111th',
      '112th',
      '113th',
    ])
  })

  it('writes the whole sentence a select names', () => {
    expect(SAMPLE.keepItHere('iPad')).toBe('Keep it on this iPad')
  })

  // A case can be named by a link or by what is stored. Every object answers
  // to these two words.
  it('has nothing to say for a name that is no case', () => {
    const named = SAMPLE.keepItHere as (name: string) => string
    expect(named('constructor')).toBe('')
    expect(named('toString')).toBe('')
  })

  it('calls a function message with its own arguments', () => {
    expect([SAMPLE.sing('E4'), SAMPLE.sing('C4')]).toEqual([
      'Sing an E4',
      'Sing a C4',
    ])
  })

  it('lists its keys as the English object does', () => {
    expect(Object.keys(SAMPLE)).toEqual(Object.keys(EN))
  })
})

describe('a registered catalog', () => {
  it('wins over English for every kind of message', () => {
    registerCatalog('i18n:test-sample.es', ES)

    const shown = withLocale('es', () => [
      SAMPLE.holding,
      SAMPLE.upTo({ rung: 'Oro' }),
      SAMPLE.points(1),
      SAMPLE.points(3),
      SAMPLE.songsBy(2, { artist: 'Josh Woodward' }),
      SAMPLE.rank(4),
      SAMPLE.keepItHere('tablet'),
      SAMPLE.sing('do'),
    ])

    expect(shown).toEqual([
      'Mantienes tu peldaño',
      'Vas camino de subir a Oro',
      '1 punto',
      '3 puntos',
      '2 canciones de Josh Woodward',
      '4.º',
      'Guárdalo en esta tableta',
      'Canta un do',
    ])
  })

  it('leaves English alone while English is showing', () => {
    registerCatalog('i18n:test-sample.es', ES)

    expect(SAMPLE.holding).toBe('Holding your rung')
  })

  it('leaves a number in plain digits, whatever the language', () => {
    registerCatalog('i18n:test-sample.de', {
      ...ES,
      place: '{place} von {size} diese Woche',
    })

    expect(
      withLocale('de', () => SAMPLE.place({ place: '4.', size: 1234 })),
    ).toBe('4. von 1234 diese Woche')
  })

  it('takes a number the caller formatted the way the language does', () => {
    registerCatalog('i18n:test-sample.de', {
      ...ES,
      place: '{place} von {size} diese Woche',
    })

    expect(
      withLocale('de', () =>
        SAMPLE.place({ place: '4.', size: formatNumber(12345) }),
      ),
    ).toBe('4. von 12.345 diese Woche')
  })

  it('falls back to English for a key it lacks, and only for that key', () => {
    registerCatalog(
      'i18n:test-sample.es',
      broken({ holding: 'Mantienes tu peldaño' }),
    )

    const shown = withLocale('es', () => [
      SAMPLE.holding,
      SAMPLE.upTo({ rung: 'Gold' }),
      SAMPLE.points(2),
      SAMPLE.rank(2),
      SAMPLE.keepItHere('phone'),
      SAMPLE.sing('C4'),
    ])

    expect(shown).toEqual([
      'Mantienes tu peldaño',
      'On course to move up to Gold',
      '2 points',
      '2nd',
      'Keep it on this phone',
      'Sing a C4',
    ])
  })

  it('falls back to English for a key whose message is the wrong kind', () => {
    registerCatalog(
      'i18n:test-sample.es',
      broken({ ...ES, points: 'puntos', holding: plural({ other: 'x' }) }),
    )

    expect(withLocale('es', () => [SAMPLE.points(2), SAMPLE.holding])).toEqual([
      '2 points',
      'Holding your rung',
    ])
  })

  it('uses the "other" form when the form the count calls for is missing', () => {
    registerCatalog(
      'i18n:test-sample.es',
      broken({ ...ES, points: plural({ other: '{n} puntos' }) }),
    )

    expect(withLocale('es', () => SAMPLE.points(1))).toBe('1 puntos')
  })

  it('uses English for a select case it lacks', () => {
    registerCatalog(
      'i18n:test-sample.es',
      broken({
        ...ES,
        keepItHere: select({ phone: 'Guárdalo en este teléfono' }),
      }),
    )

    expect(withLocale('es', () => SAMPLE.keepItHere('iPad'))).toBe(
      'Keep it on this iPad',
    )
  })

  it('shows English in a language that has no catalog at all', () => {
    expect(withLocale('it', () => SAMPLE.upTo({ rung: 'Gold' }))).toBe(
      'On course to move up to Gold',
    )
  })
})

describe('plural forms, by language', () => {
  const COUNT = defineCopy('i18n:test-count', {
    points: plural({ one: '{n} point', other: '{n} points' }),
  })

  it('counts zero as plural in English', () => {
    expect([0, 1, 2].map((n) => COUNT.points(n))).toEqual([
      '0 points',
      '1 point',
      '2 points',
    ])
  })

  it('counts zero as singular in French', () => {
    registerCatalog('i18n:test-count.fr', {
      points: plural({ one: '{n} point', other: '{n} points' }),
    })

    expect(
      withLocale('fr', () => [0, 1, 2].map((n) => COUNT.points(n))),
    ).toEqual(['0 point', '1 point', '2 points'])
  })

  it('counts by English rules where English stands in for a translation', () => {
    expect(
      withLocale('fr', () => [0, 1, 2].map((n) => COUNT.points(n))),
    ).toEqual(['0 points', '1 point', '2 points'])
  })

  it('gives Croatian its three forms: 21 one, 22 few, 25 other', () => {
    registerCatalog('i18n:test-count.hr', {
      points: plural({
        one: '{n} bod',
        few: '{n} boda',
        other: '{n} bodova',
      }),
    })

    const shown = withLocale('hr', () =>
      [1, 2, 5, 21, 22, 25].map((n) => COUNT.points(n)),
    )

    expect(shown).toEqual([
      '1 bod',
      '2 boda',
      '5 bodova',
      '21 bod',
      '22 boda',
      '25 bodova',
    ])
  })
})

/** A memo over `read` in a root of its own, and how many times it has run. */
function memoOver<T>(read: () => T) {
  return createRoot((dispose) => {
    let runs = 0
    const value = createMemo(() => {
      runs += 1
      return read()
    })
    return { value, runs: () => runs, dispose }
  })
}

describe('following the language', () => {
  it('re-runs a memo over a message when the language changes', () => {
    registerCatalog('i18n:test-sample.es', ES)
    const line = memoOver(() => SAMPLE.holding)
    expect(line.value()).toBe('Holding your rung')

    setAppLocale('es')

    expect(line.runs()).toBe(2)
    expect(line.value()).toBe('Mantienes tu peldaño')
    line.dispose()
  })

  it('re-runs a memo over a plural when the language changes', () => {
    registerCatalog('i18n:test-sample.es', ES)
    const line = memoOver(() => SAMPLE.points(3))
    expect(line.value()).toBe('3 points')

    setAppLocale('es')

    expect(line.runs()).toBe(2)
    expect(line.value()).toBe('3 puntos')
    line.dispose()
  })

  it('swaps English for a catalog that arrives after its language was chosen', () => {
    setAppLocale('es')
    const line = memoOver(() => SAMPLE.holding)
    expect(line.value()).toBe('Holding your rung')

    registerCatalog('i18n:test-sample.es', ES)

    expect(line.runs()).toBe(2)
    expect(line.value()).toBe('Mantienes tu peldaño')
    line.dispose()
  })

  it('does not re-run an English memo when a catalog registers', () => {
    const line = memoOver(() => SAMPLE.holding)

    registerCatalog('i18n:test-sample.es', ES)

    expect(line.runs()).toBe(1)
    expect(line.value()).toBe('Holding your rung')
    line.dispose()
  })

  it('stops following once its owner is disposed', () => {
    const line = memoOver(() => SAMPLE.holding)
    line.dispose()

    setAppLocale('es')

    expect(line.runs()).toBe(1)
  })
})

describe('loadLocale', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('loads a language through the loaders its copy objects named', async () => {
    const LAZY = defineCopy(
      'i18n:test-lazy',
      { hello: 'Hello' },
      {
        es: () =>
          Promise.resolve().then(() => ({
            MESSAGES: registerCatalog('i18n:test-lazy.es', { hello: 'Hola' }),
          })),
      },
    )
    const before = withLocale('es', () => LAZY.hello)

    await loadLocale('es')

    expect(before).toBe('Hello')
    expect(withLocale('es', () => LAZY.hello)).toBe('Hola')
  })

  it('keeps English, and says so once, when a catalog fails to load', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const LOST = defineCopy(
      'i18n:test-lost',
      { hello: 'Hello' },
      { de: () => Promise.reject(new Error('chunk missing')) },
    )
    const LOST_TOO = defineCopy(
      'i18n:test-lost-too',
      { bye: 'Goodbye' },
      { de: () => Promise.reject(new Error('chunk missing')) },
    )

    await loadLocale('de')

    expect(withLocale('de', () => [LOST.hello, LOST_TOO.bye])).toEqual([
      'Hello',
      'Goodbye',
    ])
    expect(warn).toHaveBeenCalledTimes(1)
  })

  it('has nothing to load for English or the pseudo-language', async () => {
    await expect(loadLocale('en')).resolves.toBeUndefined()
    await expect(loadLocale('en-XA')).resolves.toBeUndefined()
  })
})

describe('the pseudo-language', () => {
  it('marks and lengthens every kind of message, and keeps what was passed in', () => {
    const shown = withLocale('en-XA', () => [
      SAMPLE.holding,
      SAMPLE.upTo({ rung: 'Gold' }),
      SAMPLE.points(3),
      SAMPLE.rank(2),
      SAMPLE.keepItHere('phone'),
      SAMPLE.sing('C4'),
    ])

    expect(shown[0]).toBe('⟦Ĥöļďîñĝ ýöûŕ ŕûñĝ····· ·⟧')
    expect(shown[1]).toMatch(/^⟦Öñ çöûŕšé ţö ɱöṽé ûþ ţö Gold·[· ]*⟧$/u)
    expect(shown[2]).toMatch(/^⟦3 þöîñţš·+⟧$/u)
    expect(shown[3]).toMatch(/^⟦2ñď·+⟧$/u)
    expect(shown[4]).toMatch(/^⟦Ķééþ îţ öñ ţĥîš þĥöñé·[· ]*⟧$/u)
    expect(shown[5]).toMatch(/^⟦Ŝîñĝ à Ç4·+⟧$/u)
  })
})

describe('what the types refuse', () => {
  it('refuses a translation that misses a key, which then reads in English', () => {
    const { upTo: _upTo, ...partial } = ES
    // @ts-expect-error -- a translation without `upTo` is not a whole one
    const catalog = partial satisfies Translation<SampleMessages>

    registerCatalog('i18n:test-sample.es', broken(catalog))

    expect(withLocale('es', () => SAMPLE.upTo({ rung: 'Gold' }))).toBe(
      'On course to move up to Gold',
    )
  })

  it('refuses a string where a plural belongs', () => {
    const flat = { ...ES, points: '{n} puntos' }
    // @ts-expect-error -- `points` is a plural in English, so it is one here
    const catalog = flat satisfies Translation<SampleMessages>

    expect(typeof catalog.points).toBe('string')
  })

  it('refuses a key English does not have', () => {
    const catalog = {
      ...ES,
      // @ts-expect-error -- `extra` is not a key of the English messages
      extra: 'De más',
    } satisfies Translation<SampleMessages>

    expect(Object.keys(catalog)).toContain('extra')
  })

  it('refuses a placeholder name the English message does not have', () => {
    // @ts-expect-error -- the placeholder is `rung`, not `rank`
    const shown = SAMPLE.upTo({ rank: 'Gold' })

    expect(shown).toBe('On course to move up to {rung}')
  })

  it('refuses to read a message with placeholders as a plain string', () => {
    // @ts-expect-error -- `upTo` takes its placeholders, it is not a string
    const shown: string = SAMPLE.upTo

    expect(typeof shown).toBe('function')
  })

  it('refuses a plural call that leaves a placeholder unfilled', () => {
    // @ts-expect-error -- `songsBy` needs its artist
    const shown = SAMPLE.songsBy(2)

    expect(shown).toBe('2 songs by {artist}')
  })

  it('refuses a select key the message does not have', () => {
    // @ts-expect-error -- there is no `watch` case
    const shown = SAMPLE.keepItHere('watch')

    expect(shown).toBe('')
  })

  it('refuses an id that is not written as its bundle marker', () => {
    // @ts-expect-error -- an id is written `i18n:<name>`
    const copy = defineCopy('test-unmarked', { hello: 'Hello' })

    expect(copy.hello).toBe('Hello')
  })

  it('refuses a catalog key that names no planned language', () => {
    // @ts-expect-error -- `xx` is not a language the app is planned in
    const catalog = registerCatalog('i18n:test-sample.xx', ES)

    expect(withLocale('es', () => SAMPLE.holding)).toBe('Holding your rung')
    expect(catalog).toBe(ES)
  })
})

describe('a select whose sentences have placeholders', () => {
  const HEARD_EN = {
    heard: select({ a: "That's a {note}.", an: "That's an {note}." }),
    stays: select({
      phone: 'Your voice stays on this phone.',
      iPad: 'Your voice stays on this iPad.',
    }),
  } as const
  const HEARD = defineCopy('i18n:test-select-values', HEARD_EN)

  it('fills the placeholders of the case it names', () => {
    expect([
      HEARD.heard('a', { note: 'C4' }),
      HEARD.heard('an', { note: 'E4' }),
      HEARD.heard('an', { note: 8 }),
    ]).toEqual(["That's a C4.", "That's an E4.", "That's an 8."])
  })

  it('still reads a select with no placeholder by its case alone', () => {
    expect(HEARD.stays('iPad')).toBe('Your voice stays on this iPad.')
  })

  it("fills the translation's case, and the English case it lacks", () => {
    registerCatalog('i18n:test-select-values.es', {
      heard: select({ a: 'Es un {note}.' }),
      stays: select({
        phone: 'Tu voz se queda en este teléfono.',
        iPad: 'Tu voz se queda en este iPad.',
      }),
    } as unknown as Translation<typeof HEARD_EN>)

    expect(
      withLocale('es', () => [
        HEARD.heard('a', { note: 'Do4' }),
        HEARD.heard('an', { note: 'E4' }),
      ]),
    ).toEqual(['Es un Do4.', "That's an E4."])
  })

  it('marks the sentence in the pseudo-language and keeps the value as given', () => {
    const shown = withLocale('en-XA', () => HEARD.heard('an', { note: 'E4' }))

    expect(shown).toBe("⟦Ţĥàţ'š àñ E4.····· ·⟧")
  })

  it('ends a sentence once when the value it ends on has a full stop', () => {
    expect(HEARD.heard('a', { note: '2de min.' })).toBe("That's a 2de min.")
    expect(HEARD.heard('a', { note: 'C4' })).toBe("That's a C4.")
  })

  it("keeps a value's full stop inside a sentence, and a slot's after it", () => {
    expect(SAMPLE.place({ place: '4.', size: 12 })).toBe('4. of 12 this week')
    // `withSlots` puts an element there later, and the stop follows it.
    expect(HEARD.heard('a', slots('note'))).toBe("That's a {note}.")
  })

  it('refuses a call that leaves a placeholder unfilled', () => {
    // @ts-expect-error -- `heard` needs its note
    const shown = HEARD.heard('a')

    expect(shown).toBe("That's a {note}.")
  })

  it('refuses a placeholder name no case has', () => {
    // @ts-expect-error -- the placeholder is `note`, not `name`
    const shown = HEARD.heard('a', { name: 'C4' })

    expect(shown).toBe("That's a {note}.")
  })
})
