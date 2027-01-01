// ============================================================
// Plan — the modules that import no store
// ============================================================
//
// The plan's content, rules, record and events are read by lesson pages,
// by the funnel and by the screens, so none of them may pull the app's
// stores in with it: a store import drags the whole app state into every
// reader. plan-keys.ts goes further and imports nothing at all, because a
// lesson page reads it and a lesson bundle must not grow for knowing where
// the plan lives.

import { readFileSync } from 'node:fs'
import ts from 'typescript'
import { describe, expect, it } from 'vitest'

// The plan store (plan-store.ts) is not on this list: it is the store, so it
// holds state and is the one module here that is not pure.
const PURE_MODULES: [file: string, mayImport: 'nothing' | 'no store'][] = [
  ['plan-keys.ts', 'nothing'],
  ['questions.ts', 'no store'],
  ['plan-answers.messages.ts', 'no store'],
  ['plan-copy.ts', 'no store'],
  ['plan-cards.messages.ts', 'no store'],
  ['plan-elsewhere.messages.ts', 'no store'],
  ['home-plan-card.messages.ts', 'no store'],
  ['build-plan.ts', 'no store'],
  ['plan-record.ts', 'no store'],
  ['plan-events.ts', 'no store'],
  ['plan-card-rules.ts', 'no store'],
  ['plan-card-slot.ts', 'no store'],
  ['sync-for-account.ts', 'no store'],
  ['opening-takeover.ts', 'nothing'],
  ['settings-pull-wait.ts', 'nothing'],
]

/** Every module a source file imports, as it is written there. */
function importedModules(source: string): string[] {
  return ts
    .preProcessFile(source, true, true)
    .importedFiles.map((file) => file.fileName)
}

/** A messages module holds words and no state, also where the stores stand. */
const isStore = (module: string): boolean =>
  /stores/u.test(module) && !module.endsWith('.messages')

describe('the pure plan modules', () => {
  it('finds a static import, a type import, a re-export and a dynamic import', () => {
    const source = [
      "import { a } from '@/stores/app-store'",
      "import type { B } from './b'",
      "export * from './c'",
      "const d = () => import('./d')",
      '// import { e } from "./e"',
    ].join('\n')

    expect(importedModules(source)).toEqual([
      '@/stores/app-store',
      './b',
      './c',
      './d',
    ])
  })

  it('keeps each of them to the imports it is allowed', () => {
    const found = PURE_MODULES.flatMap(([file, mayImport]) =>
      importedModules(readFileSync(`src/features/plan/${file}`, 'utf8'))
        .filter((module) => mayImport === 'nothing' || isStore(module))
        .map((module) => `${file} imports ${module}`),
    )

    expect(found).toEqual([])
  })
})
