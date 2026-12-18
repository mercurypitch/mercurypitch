// ============================================================
// App locale: which language a device gets, and what each is called
// ============================================================

import { describe, expect, it } from 'vitest'
import { PSEUDO_TAG } from '../../../scripts/vite-i18n-languages.mjs'
import { COMPLETE_LOCALES, intlTag, LANGUAGE_CHOICE, LANGUAGE_NAMES, PLANNED_LOCALES, PSEUDO_LOCALE, resolveLocale, SHIPPED_LOCALES, } from './locale'

describe('resolveLocale', () => {
  it('gives a regional tag its language when that language ships', () => {
    expect(resolveLocale(['es-MX'], ['en', 'es'])).toBe('es')
  })

  it('gives English to a language that is planned but does not ship yet', () => {
    expect(resolveLocale(['es-MX'], ['en'])).toBe('en')
  })

  it('gives English to a language the app is not planned in', () => {
    expect(resolveLocale(['pt-BR'], PLANNED_LOCALES)).toBe('en')
  })

  it('gives English to a device that names no language', () => {
    expect(resolveLocale([], PLANNED_LOCALES)).toBe('en')
  })

  it('takes the first preference that ships, past the ones that do not', () => {
    expect(resolveLocale(['pt-BR', 'hr-HR', 'de-DE'], PLANNED_LOCALES)).toBe(
      'hr',
    )
  })

  it('reads a tag whatever its case and separator', () => {
    expect(resolveLocale(['DE_at'], PLANNED_LOCALES)).toBe('de')
  })

  it('never gives a device the pseudo-language', () => {
    expect(resolveLocale(['en-XA'], [...PLANNED_LOCALES, PSEUDO_LOCALE])).toBe(
      'en',
    )
  })

  it('resolves against the shipped languages unless told otherwise', () => {
    expect(resolveLocale(['de-DE'])).toBe('en')
  })
})

describe('the languages', () => {
  it('ship as English alone until a translation is complete', () => {
    expect(SHIPPED_LOCALES).toEqual(['en'])
  })

  it('are complete in English alone, so a device follows into nothing else', () => {
    expect(COMPLETE_LOCALES).toEqual(['en'])
  })

  it('offer no choice of language while English is the only one', () => {
    expect(LANGUAGE_CHOICE).toBe(false)
  })

  it('name the pseudo-language as the build scripts do, which leave it out of a choice', () => {
    expect(PSEUDO_TAG).toBe(PSEUDO_LOCALE)
  })

  it('are each named in their own words', () => {
    expect(LANGUAGE_NAMES).toEqual({
      en: 'English',
      es: 'Español',
      de: 'Deutsch',
      fr: 'Français',
      it: 'Italiano',
      hr: 'Hrvatski',
    })
  })

  it('have a name for every planned language', () => {
    expect(Object.keys(LANGUAGE_NAMES).sort()).toEqual(
      [...PLANNED_LOCALES].sort(),
    )
  })
})

describe('intlTag', () => {
  it('formats the pseudo-language as the English it is built from', () => {
    expect(intlTag(PSEUDO_LOCALE)).toBe('en')
  })

  it('formats a real language as itself', () => {
    expect(intlTag('hr')).toBe('hr')
  })
})
