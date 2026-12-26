// ============================================================
// Every surface of the web's source, held to its English
// ============================================================
//
// Imports every `*.messages.ts` under src/ (an eager glob), so that every
// surface's `defineCopy` registers, then runs `checkCatalogs()` over them:
// each loader awaited, each translation held to its English and the copy
// rules (catalog-rules.ts), and every surface complete in each language the
// web build ships. apps/mercurypitch/src/i18n-catalogs.test.ts does the same
// for the native app's own surfaces.

import { readdirSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { WEB_LOCALES } from '../../../scripts/vite-i18n-languages.mjs'
import type { TranslationLocale } from './locale'
import { PLANNED_LOCALES } from './locale'
import { checkCatalogs } from './testing'

const MODULES = import.meta.glob('/src/**/*.messages.ts', { eager: true })

const SRC = fileURLToPath(new URL('../..', import.meta.url))
const REPO = join(SRC, '..')

/** Every English messages module under src/, by its path from the root. */
function onDisk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return onDisk(path)
    return entry.name.endsWith('.messages.ts')
      ? [`/${relative(REPO, path).replaceAll('\\', '/')}`]
      : []
  })
}

/** The languages the web ships that are translations. */
const COMPLETE = WEB_LOCALES.filter(
  (language): language is TranslationLocale =>
    language !== 'en' &&
    (PLANNED_LOCALES as readonly string[]).includes(language),
)

describe('the web source surfaces', () => {
  it('are every messages module under src/', () => {
    expect(Object.keys(MODULES).sort()).toEqual(onDisk(SRC).sort())
  })

  // Most of its time goes into importing each surface's catalog in each
  // language, which is the point: some two hundred files more a language. A
  // busy runner takes twice as long for them as an idle one.
  it(
    'break none of the catalog rules, in any language',
    { timeout: 15_000 },
    async () => {
      const report = await checkCatalogs({ complete: COMPLETE })

      expect(report.problems).toEqual([])
      expect(report.staleMessages).toEqual([])
    },
  )

  // Each function message needs a reviewer and a test of its own: one added
  // here is added on purpose, with both.
  it('hold no function message but the ones reviewed', async () => {
    const report = await checkCatalogs({ complete: COMPLETE })

    expect(report.functionMessages).toEqual([])
  })
})
