// What a control does while a finger is on it (shell/shell.css).
//
// A phone has no pointer that changes over a button, and the web view draws
// no highlight of its own here (the tap highlight is off). So a tab, a
// header's button or a song in a list looked the same whether the tap had
// landed or not. One rule gives each of them an answer, and these tests hold
// what that rule must and must not reach.
// That it does so in the built app is for walk/first-screens.walk.ts.

import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

interface Rule {
  file: string
  /** The query it stands in, or none. */
  media: string
  selector: string
  body: string
}

/** Every rule of a stylesheet, with the media query it stands in. */
function rulesOf(file: string, css: string): Rule[] {
  const rules = (text: string, media: string): Rule[] =>
    [...text.matchAll(/([^{}]+)\{([^{}]*)\}/gu)].map((m) => ({
      file,
      media,
      // Prettier breaks a long selector after a bracket; that says nothing.
      selector: m[1]
        .replace(/\s+/gu, ' ')
        .replace(/\( | \)/gu, (gap) => gap.trim())
        .trim(),
      body: m[2].replace(/\s+/gu, ' ').trim(),
    }))
  const inQueries: Rule[] = []
  const outside = css
    .replace(/\/\*[\s\S]*?\*\//gu, '')
    .replace(
      /@media([^{]+)\{((?:[^{}]*\{[^{}]*\})*)[^{}]*\}/gu,
      (_, query: string, inner: string) => {
        inQueries.push(...rules(inner, query.trim()))
        return ''
      },
    )
  return [...rules(outside, ''), ...inQueries]
}

const here = new URL('./', import.meta.url)
const read = (file: string): string => readFileSync(new URL(file, here), 'utf8')

const shell = read('shell/shell.css')
const rules = rulesOf('shell.css', shell)
const LESS_MOTION = '(prefers-reduced-motion: reduce)'

const CONTROL =
  ":root[data-native-shell] :is(button, a[href], [role='button']):not(:disabled, [aria-disabled='true'], :empty):active"
/** Nothing in it weighs, so any look a control has of its own wins. */
const WEIGHTLESS = `:where(${CONTROL})`

/** What the rules for exactly this selector say, in their order. */
const said = (selector: string, media = '', from = rules): string[] =>
  from
    .filter((one) => one.selector === selector && one.media === media)
    .map((one) => one.body)

/** The one rule outside a query whose body begins like this. */
const ruleThatSays = (body: string): Rule => {
  const found = rules.filter((r) => r.media === '' && r.body.startsWith(body))
  expect(found.length, body).toBe(1)
  return found[0]
}

const ROWS: Record<string, string> = {
  'room-stage/room-sheet':
    '../../../src/components/room-stage/room-sheet.module.css',
  'ear-lab/bench': '../../../src/features/ear-lab/merc/bench.module.css',
}

describe('a control under a finger', () => {
  it('gives way, and its own pressed look wins over that', () => {
    expect(said(WEIGHTLESS)).toEqual([
      '--mp-press: 0.97; transform: scale(var(--mp-press));',
    ])
  })

  it('answers without moving where the phone asks for less motion', () => {
    expect(said(WEIGHTLESS, LESS_MOTION)).toEqual([
      '--mp-press: 1; transform: none; opacity: var(--mp-press-dim, 0.7);',
    ])
    // It weighs as little as the rule it takes back, so it stands after it.
    expect(shell.indexOf('opacity: var(--mp-press-dim')).toBeGreaterThan(
      shell.indexOf('--mp-press: 0.97;'),
    )
  })

  it('gives way further where it is small: a glyph alone, a switch, a tab', () => {
    const small = ruleThatSays('--mp-press: 0.92;').selector
    for (const one of [
      '[aria-label]:has(> svg:only-child)',
      "[role='switch']",
      '.mp-rail__item',
      '.mp-transport__btn',
      '.mp-chip',
    ])
      expect(small).toContain(one)
  })

  it('gives way less where it fills a row, and a scroll has time to begin', () => {
    const row = ruleThatSays('--mp-press: 0.985;')
    expect(row.selector).toBe(
      ':where(:root[data-native-shell] li > :is(button, a[href]):only-child:not([aria-label]):active)',
    )
    expect(row.body).toContain('transition: transform 80ms ease;')
  })

  it.each([
    ['a song, its menu beside it', 'room-stage/room-sheet', '.songRow'],
    ['a station of the Ear Lab, which has a name', 'ear-lab/bench', '.row'],
  ])('and so does %s', (_, file, selector) => {
    const [row] = said(selector, '', rulesOf(file, read(ROWS[file])))
    expect(row).toMatch(
      / --mp-press: 0\.985; transition: transform 80ms ease;$/u,
    )
  })

  it('takes the last of these that fits it, for none of them weighs', () => {
    const order = [
      '--mp-press: 0.97;',
      '--mp-press: 0.985;',
      '--mp-press: 0.92;',
      '--mp-press: 1; --mp-press-dim: 1;',
    ].map((body) => rules.indexOf(ruleThatSays(body)))
    expect(order).toEqual([...order].sort((a, b) => a - b))
  })
})

describe('a row that lights up', () => {
  // Inside a card that clips, a row that lit up and shrank showed the card
  // at its two ends. Lighting up is its answer.
  it('keeps its size, whichever stylesheet it is in', () => {
    const still = ruleThatSays('--mp-press: 1; --mp-press-dim: 1;').selector
    const lit = (
      readdirSync(here, { recursive: true, encoding: 'utf8' }) as string[]
    )
      .filter((file) => file.endsWith('.css') && !file.endsWith('.module.css'))
      .flatMap((file) => rulesOf(file, read(file)))
      .filter((one) => one.selector.includes(':active'))
      .filter((one) => /\bbackground/u.test(one.body))
      .filter((one) => !/\btransform/u.test(one.body))
      .flatMap((one) => one.selector.match(/\.[\w-]+(?=:active)/gu) ?? [])

    // Not a count of nothing: More, Settings and Progress each have some.
    expect(lit.length).toBeGreaterThan(8)
    for (const name of lit) expect(still, name).toContain(name)
  })
})

describe('a control with a transform of its own', () => {
  // Its own wins over a rule that weighs nothing, pressed or not. So the
  // press is a part of it, and no more than a scale of 1 at rest.
  it.each([
    ['shell/shell.css', '.mp-corner.is-on .mp-chip'],
    ['onboarding/NativeOnboarding.module.css', '.example'],
    ['../../../src/features/long-note/LongNoteRoom.module.css', '.noteTag'],
  ])('takes the press into it: %s %s', (file, selector) => {
    const [first] = said(selector, '', rulesOf(file, read(file)))
    expect(first).toMatch(/\btransform: [^;]*scale\(var\(--mp-press, 1\)\);/u)
    // Set here, it would be that small at rest as well.
    expect(first).not.toContain('--mp-press:')
  })

  it('is at once where it is, and dims where less motion is asked for', () => {
    const chip = '.mp-corner.is-on .mp-chip:active'
    expect(said(chip)).toEqual(['transition: none;'])
    expect(said(chip, LESS_MOTION)).toEqual(['opacity: 0.7;'])
  })
})
