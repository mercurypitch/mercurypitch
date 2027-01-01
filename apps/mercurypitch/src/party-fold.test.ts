// ============================================================
// The party on a TV folds out of a build without it: a source guard
// ============================================================
//
// As community-fold.test.ts holds Community, for the party's switch
// (PARTY_HOST). PR Gate builds with the party and without it, and
// assert-bundle.mjs holds each build to the switch; this asks the sources on every run: the screen is reached
// by one lazy import behind the switch, its folder by nothing else but the
// words of the way in, which are free of side effects, and pushScreen
// refuses it on a build without it.

import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const at = (path: string): string =>
  fileURLToPath(new URL(path, import.meta.url))
const read = (path: string): string => readFileSync(at(path), 'utf8')

/** Every source file under a folder, tests left out. */
function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return sources(path)
    return /\.tsx?$/u.test(name) && !name.includes('.test') ? [path] : []
  })
}

const ROOT = at('./')
const EVERY_SOURCE = [...sources(ROOT), ...sources(at('../../../src/'))]

describe('the party on a TV, in the sources', () => {
  it('has a switch of its own, compiled in from its row of the table', () => {
    expect(read('../../../src/lib/native-build.ts')).toMatch(
      /export const PARTY_HOST: boolean =\s+IS_NATIVE_BUILD &&\s+typeof __PARTY_HOST__ !== 'undefined' &&\s+__PARTY_HOST__\n/u,
    )
  })

  it('never reads the switch in a <Show>, which folds nothing', () => {
    const shown = EVERY_SOURCE.filter((path) =>
      /when=\{[^}]*PARTY_HOST/u.test(readFileSync(path, 'utf8')),
    )
    expect(shown.map((path) => relative(ROOT, path))).toEqual([])
  })

  it('is reached from outside its folder by one lazy import and the words of the way in', () => {
    const reached = EVERY_SOURCE.filter(
      (path) => !relative(ROOT, path).startsWith('shell/party/'),
    ).flatMap((path) =>
      [
        ...readFileSync(path, 'utf8').matchAll(
          /(from|import\()\s*['"]([^'"]*(?:\/party\/|party-worker)[^'"]*)['"]/gu,
        ),
      ].map(
        ([, how, module]) =>
          `${relative(ROOT, path)} ${how === 'from' ? 'static' : 'lazy'} ${module}`,
      ),
    )
    expect(reached.sort()).toEqual([
      'shell/NativeShell.tsx lazy ./party/PartyScreen',
      'shell/NativeShell.tsx static ./party/party-way.messages',
    ])
    expect(read('./shell/NativeShell.tsx')).toMatch(
      /const PARTY_SCREEN: PartyScreenWay \| undefined = PARTY_HOST\s*\?/u,
    )
    expect(read('./shell/NativeShell.tsx')).toMatch(
      /const PARTY_DOOR: PartyWay \| undefined = PARTY_HOST\s*\?/u,
    )
    expect(read('./shell/NativeShell.tsx')).toMatch(
      /\{PARTY_HOST \? \(?\s*<Dynamic component=\{partySign\(\)/u,
    )
    expect(read('../vite.config.ts')).toContain(
      "'/apps/mercurypitch/src/shell/party/party-way.messages.ts',",
    )
  })

  it('is refused by pushScreen on a build without it', () => {
    expect(read('./shell/run-shell-store.ts')).toContain(
      'if (!screenInBuild(screen)) return',
    )
    expect(read('./shell/screens-in-build.ts')).toContain(
      "if (screen === 'party' && !PARTY_HOST) return false",
    )
  })
})
