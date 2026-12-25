// ============================================================
// No two names that a Mac cannot tell apart
// ============================================================
//
// A Mac's file system takes showcase and Showcase for one name, Linux's does
// not. On 25 Oct 2026 a branch had showcase.ts beside Showcase.tsx, and its
// import of './Showcase' was right on Linux and found showcase.ts on a Mac, so
// both iOS jobs failed. No Mac looks at a pull request, and none at a push to
// main that changes nothing Xcode builds (mercurypitch-mobile.yml), so this
// looks instead, at every file of the repository, one not yet committed too.

import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const ROOT = fileURLToPath(new URL('../../../', import.meta.url))

/** What an import leaves out of a file's name (Vite's resolve.extensions). */
const UNWRITTEN = /\.(?:[cm]?[jt]s|[jt]sx|json)$/u

/**
 * The names, as an import writes them, that differ only by case: a list for
 * each such name. Folders count too, because './Stage' can be a folder's index.
 */
function oneNameOnAMac(files: string[]): string[][] {
  const spellings = new Map<string, Set<string>>()
  for (const file of files) {
    const folders = [...file.matchAll(/\//gu)].map(({ index }) =>
      file.slice(0, index),
    )
    for (const name of [...folders, file.replace(UNWRITTEN, '')]) {
      const same = name.toLowerCase()
      spellings.set(same, (spellings.get(same) ?? new Set()).add(name))
    }
  }
  return [...spellings.values()]
    .filter((names) => names.size > 1)
    .map((names) => [...names].sort())
}

describe('the names of our files', () => {
  it('are told apart by a Mac as well', () => {
    const listed = spawnSync(
      'git',
      ['ls-files', '-z', '--cached', '--others', '--exclude-standard'],
      { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
    )
    expect(listed.status, listed.stderr).toBe(0)
    const files = listed.stdout.split('\0').filter(Boolean)
    expect(files).toContain('apps/mercurypitch/src/file-names.test.ts')
    expect(oneNameOnAMac(files)).toEqual([])
  })

  it('are seen to clash where an import would find the wrong file', () => {
    const tour = 'src/features/tours/coach'
    expect(
      oneNameOnAMac([`${tour}/showcase.ts`, `${tour}/Showcase.tsx`]),
    ).toEqual([[`${tour}/Showcase`, `${tour}/showcase`]])
    expect(oneNameOnAMac(['src/Stage/index.ts', 'src/stage.ts'])).toEqual([
      ['src/Stage', 'src/stage'],
    ])
    expect(oneNameOnAMac(['public/Merc.webp', 'public/merc.webp'])).toEqual([
      ['public/Merc.webp', 'public/merc.webp'],
    ])
  })

  it('may be alike wherever a Mac reads them right', () => {
    expect(
      oneNameOnAMac([
        'src/Stage.tsx',
        'src/Stage.test.tsx',
        'src/Stage.module.css',
        'src/stage-words.ts',
        'src/lib/stage.ts',
        'src/lib/stage.json',
        'packages/audio-io/Package.swift',
        'packages/audio-io/package.json',
      ]),
    ).toEqual([])
  })
})
