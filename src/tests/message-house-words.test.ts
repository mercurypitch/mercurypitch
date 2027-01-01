// @vitest-environment node
// ============================================================
// The English of the messages: US spelling, and no "calm"
// ============================================================
//
// Two rules of the product's English that a reader notices and a compiler
// does not. Everything the site and the app say moves into *.messages.ts
// files in time, so the rules are held there, over every English module. The
// other languages have their own lists (src/lib/i18n/banned-words.ts).

import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'

const ROOT = process.cwd()

/** Folders whose English messages are read. */
const READ = ['src', 'apps/mercurypitch/src']

const BRITISH =
  /\b(?:analys(?:e|ed|er|ing)|cancell(?:ed|ing)|catalogues?|centr(?:e|ed|es|ing)|(?:colour|favour|behaviour|honour|labour|neighbour)\w*|licences?|metres?|practis(?:e|ed|es|ing)|programmes?|quieten(?:ed|ing|s)?|travell(?:ed|ing)|(?:customi|emphasi|memori|normali|optimi|organi|recogni|synchroni|visuali)s(?:e|ed|es|ing|ations?))\b/iu

const CALM = /\bcalm(?:er|ing|ly|s)?\b/iu

/** Modules that keep a British word, and why. */
const LEFT: Readonly<Record<string, string>> = {
  'src/components/billing/purchase-withdrawals.messages.ts':
    'speaks the words of the right to cancel, which wait for the lawyer',
  'src/components/billing/withdrawal-refusals.messages.ts':
    'speaks the words of the right to cancel, which wait for the lawyer',
  'src/lib/server-answers.messages.ts':
    'names a canceled purchase as the two modules above do',
}

/** Names that are somebody's own. */
const NAMES = ['The Long Calm', 'ATNF pulsar catalogue']

function modules(dir: string): string[] {
  return readdirSync(join(ROOT, dir), { withFileTypes: true }).flatMap(
    (entry) => {
      const path = `${dir}/${entry.name}`
      if (entry.isDirectory()) return modules(path)
      return entry.name.endsWith('.messages.ts') ? [path] : []
    },
  )
}

/** The string literals of a module: no comments, keys, names or {values}. */
function said(code: string): string {
  const bare = code
    .replace(/\/\*[\s\S]*?\*\//gu, '')
    .replace(/^\s*\/\/.*$/gmu, '')
    .replace(/^\s*(?:'[^'\n]*'|"[^"\n]*")(?=:)/gmu, '')
  const strings = bare.match(
    /'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`/gu,
  )
  return NAMES.reduce(
    (text, name) => text.replaceAll(name, ''),
    (strings ?? []).join('\n').replace(/\{\w+\}/gu, ''),
  )
}

const FILES = READ.flatMap(modules)

describe('the English of the messages', () => {
  it('is read from every English module', () => {
    expect(FILES.length).toBeGreaterThan(300)
    expect(FILES.filter((file) => /messages\.\w\w\.ts$/u.test(file))).toEqual(
      [],
    )
    for (const file of Object.keys(LEFT)) expect(FILES).toContain(file)
  })

  it('is spelled as in the US', () => {
    const found = FILES.filter((file) => LEFT[file] === undefined).flatMap(
      (file) => {
        const word = BRITISH.exec(said(readFileSync(join(ROOT, file), 'utf-8')))
        return word === null ? [] : [`${relative('.', file)}: ${word[0]}`]
      },
    )
    expect(found).toEqual([])
  })

  it('does without "calm"', () => {
    const found = FILES.flatMap((file) => {
      const word = CALM.exec(said(readFileSync(join(ROOT, file), 'utf-8')))
      return word === null ? [] : [`${relative('.', file)}: ${word[0]}`]
    })
    expect(found).toEqual([])
  })

  it.each([
    ["a: 'The recording was cancelled.'", true],
    ['a: "Analyse your voice"', true],
    ['a: `Display metre`', true],
    ["a: 'Your phone quietened it'", true],
    ["a: 'Canceled. Analyze it in the center, 4 meters away.'", false],
    ["a: 'Parameters of the analysis, and a cancellation'", false],
    ["a: 'The kit on three lanes: {metre}'", false],
    ["cancelled: 'Canceled'", false],
    ["'desk-colour': 'The mixing desk'", false],
    ["// cancelled\na: 'Done'", false],
    ["a: 'Spin rates: ATNF pulsar catalogue'", false],
  ])('reads %j', (code, british) => {
    expect(BRITISH.test(said(code))).toBe(british)
  })
})
