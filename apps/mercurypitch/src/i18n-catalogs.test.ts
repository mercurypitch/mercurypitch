// ============================================================
// Every surface of the native app's own source, held to its English
// ============================================================
//
// The native half of src/lib/i18n/catalogs.test.ts: imports every
// `*.messages.ts` under this app's src/ (an eager glob), then runs
// `checkCatalogs()` over them, every surface complete in each language of
// the store column (store-contents.mjs LOCALES). The surfaces under the root
// src/ are checked there; scripts/assert-bundle.mjs LANGUAGES holds whatever
// a native bundle carries, from either tree, to the store column.

import { readdirSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { definedCopies } from '@/lib/i18n/copy'
import type { TranslationLocale } from '@/lib/i18n/locale'
import { PLANNED_LOCALES } from '@/lib/i18n/locale'
import { checkCatalogs } from '@/lib/i18n/testing'
// @ts-expect-error -- a plain .mjs module with no types, shared with the Vite
// config and with scripts/assert-bundle.mjs.
import { LOCALES } from '../store-contents.mjs'

const MODULES = import.meta.glob('./**/*.messages.ts', { eager: true })

const HERE = fileURLToPath(new URL('.', import.meta.url))

/** Every English messages module under this app's src/, as `./<path>`. */
function onDisk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return onDisk(path)
    return entry.name.endsWith('.messages.ts')
      ? [`./${relative(HERE, path).replaceAll('\\', '/')}`]
      : []
  })
}

/** The languages of the store column that are translations. */
const COMPLETE = (LOCALES as { store: readonly string[] }).store.filter(
  (language): language is TranslationLocale =>
    language !== 'en' &&
    (PLANNED_LOCALES as readonly string[]).includes(language),
)

describe("the native app's own surfaces", () => {
  it('are every messages module under its src/', () => {
    expect(Object.keys(MODULES).sort()).toEqual(onDisk(HERE).sort())
  })

  it('register their copy, the time left in words among them', () => {
    expect([...definedCopies().keys()]).toContain('i18n:duration-words')
  })

  it('break none of the catalog rules, in any language', async () => {
    const report = await checkCatalogs({ complete: COMPLETE })

    expect(report.problems).toEqual([])
    expect(report.staleMessages).toEqual([])
  })

  // Each function message needs a reviewer and a test of its own: one added
  // here is added on purpose, with both.
  it('hold no function message but the ones reviewed', async () => {
    const report = await checkCatalogs({ complete: COMPLETE })

    expect(report.functionMessages).toEqual([])
  })
})
