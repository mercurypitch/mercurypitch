// ============================================================
// Test helpers for the language layer: switching, checking and sweeping
// ============================================================

import { afterEach, describe, expect, it } from 'vitest'
import type { Translation } from './copy'
import { defineCopy, ordinal, plural, registerCatalog, select } from './copy'
import { appLocale, setAppLocale } from './locale'
import { checkCatalogs, expectFullyTranslated, leaveNumbersByHand, resetLocaleForTests, untranslatedText, withLocale, } from './testing'

const EN = {
  holding: 'Holding your rung',
  upTo: 'On course to move up to {rung}',
  points: plural({ one: '{n} point', other: '{n} points' }),
  rank: ordinal({ one: '{n}st', two: '{n}nd', few: '{n}rd', other: '{n}th' }),
  keepItHere: select({
    phone: 'Keep it on this phone',
    tablet: 'Keep it on this tablet',
  }),
  sing: (note: string) => `Sing ${note}`,
} as const

type CheckMessages = typeof EN

const ES = {
  holding: 'Mantienes tu peldaño',
  upTo: 'Vas camino de subir a {rung}',
  points: plural({
    one: '{n} punto',
    many: '{n} de puntos',
    other: '{n} puntos',
  }),
  rank: ordinal({ other: '{n}.º' }),
  keepItHere: select({
    phone: 'Guárdalo en este teléfono',
    tablet: 'Guárdalo en esta tableta',
  }),
  sing: (note: string) => `Canta ${note}`,
} satisfies Translation<CheckMessages>

/** A catalog with a fault in it, let through by the cast a check exists for. */
function faulty(messages: Record<string, unknown>): Translation<CheckMessages> {
  return messages as unknown as Translation<CheckMessages>
}

/** The problems `checkCatalogs` finds in one catalog. */
async function problemsOf(catalog: string): Promise<string[]> {
  const report = await checkCatalogs()
  return report.problems.filter((problem) => problem.startsWith(catalog))
}

describe('withLocale', () => {
  it('shows the language for the length of the call, then the one before', () => {
    const inside = withLocale('hr', () => appLocale())

    expect(inside).toBe('hr')
    expect(appLocale()).toBe('en')
  })

  it('puts the language back after a call that throws', () => {
    expect(() =>
      withLocale('hr', () => {
        throw new Error('the render failed')
      }),
    ).toThrow('the render failed')
    expect(appLocale()).toBe('en')
  })

  it('holds the language until an async call settles', async () => {
    const during = withLocale('hr', async () => {
      await Promise.resolve()
      return appLocale()
    })

    expect(await during).toBe('hr')
    expect(appLocale()).toBe('en')
  })
})

describe('resetLocaleForTests', () => {
  it('puts English back and forgets every registered catalog', () => {
    const COPY = defineCopy('i18n:test-reset', { hello: 'Hello' })
    registerCatalog('i18n:test-reset.es', { hello: 'Hola' })
    setAppLocale('es')

    resetLocaleForTests()

    expect(appLocale()).toBe('en')
    expect(withLocale('es', () => COPY.hello)).toBe('Hello')
  })
})

describe('checkCatalogs', () => {
  defineCopy('i18n:test-check', EN)

  it('finds nothing wrong with a whole translation', async () => {
    registerCatalog('i18n:test-check.es', ES)

    expect(await problemsOf('i18n:test-check.es')).toEqual([])
  })

  it('names a key the translation lacks and one English does not have', async () => {
    const { holding: _holding, ...rest } = ES
    registerCatalog('i18n:test-check.es', faulty({ ...rest, extra: 'De más' }))

    expect(await problemsOf('i18n:test-check.es')).toEqual([
      'i18n:test-check.es holding: missing',
      'i18n:test-check.es extra: not a key of the English messages',
    ])
  })

  it('names a message of the wrong kind', async () => {
    registerCatalog(
      'i18n:test-check.es',
      faulty({ ...ES, points: '{n} puntos' }),
    )

    expect(await problemsOf('i18n:test-check.es')).toEqual([
      'i18n:test-check.es points: text where English has a plural',
    ])
  })

  it('names a placeholder that was renamed, in text and in a plural form', async () => {
    registerCatalog(
      'i18n:test-check.es',
      faulty({
        ...ES,
        upTo: 'Vas camino de subir a {rango}',
        points: plural({
          one: 'un punto',
          many: '{n} de puntos',
          other: '{n} puntos',
        }),
      }),
    )

    expect(await problemsOf('i18n:test-check.es')).toEqual([
      'i18n:test-check.es upTo: placeholders {rango}, English has {rung}',
      'i18n:test-check.es points.one: placeholders none, English has {n}',
    ])
  })

  it('holds plural and ordinal forms to the categories the language has', async () => {
    registerCatalog(
      'i18n:test-check.hr',
      faulty({
        ...ES,
        // The Spanish "Vas" is a formal "you" in Croatian, which its list bans.
        upTo: 'Ovo mjesto vodi u ligu {rung}',
        points: plural({ one: '{n} bod', other: '{n} bodova' }),
        rank: ordinal({ one: '{n}.', other: '{n}.' }),
      }),
    )

    expect(await problemsOf('i18n:test-check.hr')).toEqual([
      'i18n:test-check.hr points: forms one, other; hr has few, one, other',
      'i18n:test-check.hr rank: forms one, other; hr has other',
    ])
  })

  it('names a select whose cases differ from the English ones', async () => {
    registerCatalog(
      'i18n:test-check.es',
      faulty({
        ...ES,
        keepItHere: select({ phone: 'Guárdalo en este teléfono' }),
      }),
    )

    expect(await problemsOf('i18n:test-check.es')).toEqual([
      'i18n:test-check.es keepItHere: cases phone; English has phone, tablet',
    ])
  })

  it('holds the text to the copy rules: whole, trimmed, composed, no dashes', async () => {
    registerCatalog(
      'i18n:test-check.es',
      faulty({
        ...ES,
        holding: '',
        upTo: ' Vas camino de subir a {rung}',
        keepItHere: select({
          phone: 'Gua\u0301rdalo en este tele\u0301fono',
          tablet: 'Guárdalo \u2014 en esta tableta',
        }),
      }),
    )

    expect(await problemsOf('i18n:test-check.es')).toEqual([
      'i18n:test-check.es holding: empty',
      'i18n:test-check.es upTo: space at an edge',
      'i18n:test-check.es keepItHere.phone: not NFC-normalized',
      'i18n:test-check.es keepItHere.tablet: an em dash or an en dash',
    ])
  })

  it('lists every function message, so a reviewer sees each one', async () => {
    registerCatalog('i18n:test-check.es', ES)

    const report = await checkCatalogs()

    expect(report.functionMessages).toContain('i18n:test-check sing')
  })

  it('checks a catalog that only its loader registers', async () => {
    defineCopy(
      'i18n:test-check-lazy',
      { hello: 'Hello' },
      {
        de: () =>
          Promise.resolve().then(() => ({
            MESSAGES: registerCatalog('i18n:test-check-lazy.de', {
              hello: ' Hallo',
            }),
          })),
      },
    )

    expect(await problemsOf('i18n:test-check-lazy.de')).toEqual([
      'i18n:test-check-lazy.de hello: space at an edge',
    ])
  })

  it('names a loader that registered nothing', async () => {
    defineCopy(
      'i18n:test-check-empty',
      { hello: 'Hello' },
      { it: () => Promise.resolve({ MESSAGES: undefined }) },
    )

    expect(await problemsOf('i18n:test-check-empty.it')).toEqual([
      'i18n:test-check-empty.it: its loader registered no catalog',
    ])
  })

  it('names every surface a language that must be complete has no catalog for', async () => {
    const report = await checkCatalogs({ complete: ['fr'] })

    expect(report.problems).toContain('i18n:test-check.fr: no catalog')
  })
})

describe('untranslatedText', () => {
  function page(html: string): HTMLElement {
    const root = document.createElement('div')
    root.innerHTML = html
    return root
  }

  it('passes a page whose every string came through the pseudo-language', () => {
    const COPY = defineCopy('i18n:test-sweep', {
      title: 'Leagues',
      close: 'Close',
    })
    const root = withLocale('en-XA', () =>
      page(
        `<h1>${COPY.title}</h1><button aria-label="${COPY.close}">×</button>`,
      ),
    )

    expect(untranslatedText(root)).toEqual([])
  })

  it('reports text that never went through a copy object', () => {
    const root = page('<h1>⟦Ļéàĝûéš··⟧</h1><p>Holding your rung</p>')

    expect(untranslatedText(root)).toEqual(['Holding your rung'])
  })

  it('reports the four attributes a screen reader or a pointer reads out', () => {
    const root = page(
      '<button aria-label="Close" title="Close it"></button>' +
        '<input placeholder="Search songs"><img alt="A singer">',
    )

    expect(untranslatedText(root)).toEqual([
      'Close',
      'Close it',
      'Search songs',
      'A singer',
    ])
  })

  it('lets numbers and note names stand as they are', () => {
    const root = page('<p>120</p><p>C4</p><p>F#3, B♭2</p><p>4:05</p>')

    expect(untranslatedText(root)).toEqual([])
  })

  it('lets the names it is given stand, and only those', () => {
    const root = page('<p>Mercury Pitch</p><p>Mercury Pitch Cloud</p>')

    expect(untranslatedText(root, { names: ['Mercury Pitch'] })).toEqual([
      'Mercury Pitch Cloud',
    ])
  })

  it('reports text left outside the brackets of a half-moved string', () => {
    const root = page('<p>Ends in ⟦3 ďàýš···⟧</p>')

    expect(untranslatedText(root)).toEqual(['Ends in ⟦3 ďàýš···⟧'])
  })

  it('reports every number written in the marks code types, brackets or none', () => {
    const root = page(
      '<p>⟦0.9 š··⟧</p><p>⟦88% öƒ ţĥé ţîɱé··⟧</p><p>10,000</p><p>10000</p>' +
        '<b>74</b><i>%</i><p>⟦0٫9 š··⟧</p><p>⟦88٪··⟧</p><p>10٬000</p>',
    )

    expect(untranslatedText(root)).toEqual([
      '⟦0.9 š··⟧',
      '⟦88% öƒ ţĥé ţîɱé··⟧',
      '10,000',
      '10000',
      '%',
    ])
  })

  it('lets a version stand where it is given as a name', () => {
    const root = page('<p>⟦Ṽéŕšîöñ 0.6.0··⟧</p><p>0.6</p>')

    expect(untranslatedText(root, { names: ['0.6.0'] })).toEqual(['0.6'])
  })

  it('does not read styles or scripts as text', () => {
    const root = page('<style>p { color: red }</style><script>var a</script>')

    expect(untranslatedText(root)).toEqual([])
  })
})

describe('leaveNumbersByHand', () => {
  afterEach(() => leaveNumbersByHand(undefined))

  it('leaves numbers be for a reason, and words never', () => {
    const root = document.createElement('div')
    root.innerHTML = '<p>45%</p><p>45% done</p>'
    expect(untranslatedText(root)).toEqual(['45%', '45% done'])

    leaveNumbersByHand('its numbers are moved in the next part')

    expect(untranslatedText(root)).toEqual(['45% done'])
  })
})

describe('expectFullyTranslated', () => {
  it('throws with every string it found untranslated', () => {
    const root = document.createElement('div')
    root.innerHTML = '<p>Holding your rung</p><p title="Close">⟦Öķ··⟧</p>'

    expect(() => expectFullyTranslated(root)).toThrow(
      'Text that did not come through a copy object: "Holding your rung", "Close"',
    )
  })

  it('passes a page with nothing left in English', () => {
    const root = document.createElement('div')
    root.innerHTML = '<p>⟦Ĥöļďîñĝ ýöûŕ ŕûñĝ····· ·⟧</p>'

    expect(() => expectFullyTranslated(root)).not.toThrow()
  })
})
