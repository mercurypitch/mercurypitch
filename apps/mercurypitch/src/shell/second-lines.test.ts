// ============================================================
// Lines of the shell that take a second row on a phone
// ============================================================
//
// "13th of 14 this week, 36 points" on the league's card and "Your best 74%,
// in the top 28% of 18" under the Legend's board left one word, or a number,
// alone on their second row, and so did "Sieh in deinem Postfach / nach" in
// German where the sign-in code is typed. The browser now moves the word
// before it down too, and on a phone 320 px wide it no longer leaves "B = si."
// alone under the note letters in Settings. (jsdom draws no lines: the rows
// are measured in a browser.)

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

describe('a second row that holds more than one word', () => {
  it.each([
    ["the league's card", 'leagues/leagues.css', '.mp-league-hero__place'],
    ['its invitation', 'leagues/leagues.css', '.mp-league-invite__title'],
    ['your line on the Legend', 'legend/legend.css', '.mp-legend-you'],
    ["the sign-in sheet's title", 'settings/settings.css', '.mp-signin__title'],
    ['the line under it', 'settings/settings.css', '.mp-signin__lead'],
    ["the fact on Keep's sheet", 'settings/settings.css', '.mp-keep__fact'],
    ['a caption in Settings', 'settings/settings.css', '.mp-set__caption'],
  ])('is asked for by %s', (_, sheet, head) => {
    const css = readFileSync(`src/shell/${sheet}`, 'utf8')
    const from = css.indexOf(`\n${head} {`)
    expect(from).toBeGreaterThan(0)
    expect(css.slice(from, css.indexOf('}', from))).toMatch(
      /\stext-wrap: pretty;/u,
    )
  })
})
