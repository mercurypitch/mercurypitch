// ============================================================
// Every text Licenses and credits can carry keeps its words on screen
// ============================================================
//
// The screen flows each license text for a phone (src/shell/settings/
// license-text.ts) and holds itself to one rule: what it draws, with every
// run of whitespace as one space, is what is stored. A text that would break
// the rule is drawn as stored instead, which hides the bug; this test finds
// it first. It reads more than any one build ships: every licence and notice
// file of every package pnpm installed (the bundle's packages are among
// them), read and stored the way scripts/third-party-notices.mjs reads and
// stores them, and every hand-kept text third-party/entries.mjs names,
// the app's own license among them.
// assert-bundle holds the generated file itself to the same rule.

import { existsSync, lstatSync, readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { flowedText, sameWords } from '../src/shell/settings/license-text.ts'
import { APP_NOTICE, ENTRIES, NPM_TEXTS, SONG_LICENSES, } from '../third-party/entries.mjs'
import { ownTexts, storedText } from './third-party-notices.mjs'

const APP_DIR = fileURLToPath(new URL('..', import.meta.url))
const PNPM_DIR = resolve(APP_DIR, '../../node_modules/.pnpm')

/** Every package pnpm installed: its own directory, not the links to it. */
function installedPackages() {
  return readdirSync(PNPM_DIR).flatMap((store) => {
    const modules = join(PNPM_DIR, store, 'node_modules')
    if (!existsSync(modules)) return []
    return readdirSync(modules)
      .flatMap((name) =>
        name.startsWith('@')
          ? readdirSync(join(modules, name)).map((inner) =>
              join(modules, name, inner),
            )
          : [join(modules, name)],
      )
      .filter((dir) => !lstatSync(dir).isSymbolicLink())
  })
}

/** Every text third-party/entries.mjs keeps by hand, by its path. */
function handKeptPaths() {
  return [
    ...ENTRIES.flatMap((entry) => entry.texts ?? []),
    ...Object.values(NPM_TEXTS).flatMap((kept) => kept.texts),
    ...Object.values(SONG_LICENSES).map((license) => license.text),
    APP_NOTICE.text,
  ].filter((path) => !path.startsWith('https://'))
}

describe('the texts Licenses and credits can carry', () => {
  it('keep their words when the screen flows them', () => {
    const handKept = [...new Set(handKeptPaths())].map((path) =>
      readFileSync(resolve(APP_DIR, path), 'utf8'),
    )
    const packages = installedPackages()
    const texts = [
      ...new Set(
        [...handKept, ...packages.flatMap((dir) => ownTexts(dir))].map(
          storedText,
        ),
      ),
    ]

    // A run that read nothing would pass anything.
    expect(handKept.length).toBeGreaterThan(20)
    expect(packages.length).toBeGreaterThan(500)
    expect(texts.length).toBeGreaterThan(300)

    const reworded = texts
      .filter((text) => !sameWords(flowedText(text), text))
      .map((text) => text.slice(0, 80))
    expect(reworded).toEqual([])
  })
})
