// ============================================================
// The Ear Lab's catalogue and banks in the pseudo-language
// ============================================================
//
// The tables are built once, as their modules load, and a screen reads a
// word of one long after. So each word is a getter over the language layer
// (drills.messages.ts, banks.messages.ts), and this reads every one in the
// pseudo-language from the same objects the English came from. What stays
// as it was is named here: Echo's phrases, which are solfège, and Contour's
// gaps, a number and the cent sign, both data; and the faculty the older
// bench alone draws, which stays in English with it.

import { afterEach, describe, expect, it } from 'vitest'
import { setAppLocale } from '@/lib/i18n/locale'
import { withLocale } from '@/lib/i18n/testing'
import type { EarBankItem } from './banks'
import { CHART_BANK, CONTOUR_BANK, ECHO_BANK, LEAP_BANK, PULSE_BANK, STACK_BANK, } from './banks'
import { FACULTY_LABEL, formatThresholdReading, IDENTIFICATION_DRILLS, THRESHOLD_DRILLS, } from './drills'

/** A message as the pseudo-language serves it: bracketed whole. */
const PSEUDO = /^⟦.*⟧$/su

afterEach(() => setAppLocale('en'))

const labels = (bank: readonly EarBankItem[]): string[] =>
  bank.map((item) => item.label)
const names = (bank: readonly EarBankItem[]): string[] =>
  bank.map((item) => item.name)

describe("the Ear Lab's catalogue in the pseudo-language", () => {
  it('says every faculty, every drill and every unit through the language layer', () => {
    setAppLocale('en-XA')
    const { wild, ...faculties } = FACULTY_LABEL
    expect(wild).toBe('In The Wild')
    const words = [
      ...Object.values(faculties),
      ...THRESHOLD_DRILLS.flatMap((drill) => [
        drill.name,
        drill.unit,
        drill.unitShort,
      ]),
      ...IDENTIFICATION_DRILLS.map((drill) => drill.name),
    ]
    expect(words).toHaveLength(5 + 6 * 3 + 12)
    for (const word of words) expect(word).toMatch(PSEUDO)
  })

  it('rounds a reading the same in every language', () => {
    // The unit's word once picked the rounding. In another language it is
    // another word, and The Grid's 34 ms must not turn into 34.2.
    const drills = [...THRESHOLD_DRILLS.map((drill) => drill.id), 'desk-colour']
    const readings = (): string[] =>
      drills.flatMap((id) =>
        [0.94, 2.96, 5, 34.2, 158.75].map((value) =>
          formatThresholdReading(id, value),
        ),
      )
    const english = readings()
    expect(withLocale('en-XA', readings)).toEqual(english)
    expect(formatThresholdReading('the-grid', 34.2)).toBe('34')
  })
})

describe("the banks' names in the pseudo-language", () => {
  it('say every interval, chord and rhythm, in full and in short', () => {
    setAppLocale('en-XA')
    for (const bank of [LEAP_BANK, STACK_BANK, PULSE_BANK, CHART_BANK]) {
      for (const word of [...labels(bank), ...names(bank)]) {
        expect(word).toMatch(PSEUDO)
      }
    }
  })

  it("leave data as it was: Contour's gaps and Echo's solfège", () => {
    const gaps = labels(CONTOUR_BANK)
    const phrases = names(ECHO_BANK)
    setAppLocale('en-XA')
    expect(labels(CONTOUR_BANK)).toEqual(gaps)
    expect(names(ECHO_BANK)).toEqual(phrases)
    // The words beside them are messages.
    for (const word of [...names(CONTOUR_BANK), ...labels(ECHO_BANK)]) {
      expect(word).toMatch(PSEUDO)
    }
  })

  it('follow the language while the app is open, the Chart with Pulse', () => {
    const [second] = LEAP_BANK
    const charted = CHART_BANK.find((item) => item.itemId === 'c-s-gallop')
    expect(second.name).toBe('Minor 2nd')
    expect(charted?.name).toBe('A gallop')

    setAppLocale('en-XA')
    expect(second.name).toMatch(PSEUDO)
    expect(names(CHART_BANK)).toEqual(names(PULSE_BANK))
    expect(labels(CHART_BANK)).toEqual(labels(PULSE_BANK))
    expect(charted?.name).toMatch(PSEUDO)

    setAppLocale('en')
    expect(second.name).toBe('Minor 2nd')
    expect(charted?.name).toBe('A gallop')
  })
})
