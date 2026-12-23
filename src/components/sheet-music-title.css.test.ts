// ============================================================
// The score's title: English alone capitalizes a key
// ============================================================
//
// With no melody named, the title over the staff is the key. English writes
// it as a title, "B♭ Natural Minor", from the message's "B♭ natural minor";
// Spanish keeps "B♭ menor natural", as the Sing room's chip does. The case is
// the stylesheet's, which no test in jsdom draws, so its text is read here.

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const CSS = readFileSync('src/components/SheetMusicView.module.css', 'utf8')

/** The selector of every rule that changes the case of what it draws to `to`. */
const rulesThat = (to: string): string[] =>
  [...CSS.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, , body]) => body.includes(`text-transform: ${to};`))
    .map(([, selector]) => selector.replace(/\/\*[\s\S]*?\*\//g, '').trim())

describe("the score's title", () => {
  it("is capitalized in English alone, and never a melody's own name", () => {
    expect(rulesThat('capitalize')).toEqual([
      '.scoreTitle:lang(en):not(.scoreTitleName)',
    ])
  })
})
