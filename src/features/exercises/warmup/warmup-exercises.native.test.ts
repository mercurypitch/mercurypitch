// @vitest-environment node
//
// ============================================================
// The authored warm-up, in a build that draws none of it
// ============================================================
//
// The phone app compiles in the website's Exercises page with the rest of
// App.tsx and folds it (ExercisesPage.native.test.tsx). The modules of a folded
// page stay in the build for what they do at their top level, with everything
// that touches. So this asks a real build, without one that uses the warm-up
// and with one, whether its words are in it.

import { fileURLToPath } from 'node:url'
import type { Plugin, Rollup } from 'vite'
import { build } from 'vite'
import { describe, expect, it } from 'vitest'
import { WARMUP_EXERCISES } from './warmup-exercises'

const at = (path: string): string =>
  fileURLToPath(new URL(path, import.meta.url))

/** Every text of the twelve steps, and the id of the messages beside them. */
const WORDS = [
  ...new Set(
    WARMUP_EXERCISES.flatMap((step) => [
      step.title,
      step.summary,
      step.goal,
      step.instructions,
      ...step.targets.map((target) => target.cue),
    ]),
  ),
  'i18n:guided-warmup',
]

/** What of them stands in a build of these lines. */
async function wordsIn(lines: string): Promise<string[]> {
  const entry: Plugin = {
    name: 'the-entry',
    resolveId: (id) => (id === 'the-entry' ? id : null),
    load: (id) => (id === 'the-entry' ? lines : null),
  }
  const built = (await build({
    configFile: false,
    logLevel: 'silent',
    resolve: { alias: { '@': at('../../../') } },
    plugins: [entry],
    build: {
      write: false,
      minify: false,
      rollupOptions: { input: 'the-entry' },
    },
  })) as Rollup.RollupOutput
  const code = built.output
    .map((file) => (file.type === 'chunk' ? file.code : ''))
    .join('\n')
  return WORDS.filter((word) => code.includes(word))
}

const FROM = JSON.stringify(at('./warmup-exercises.ts'))

describe('the authored warm-up in a build', () => {
  it('leaves no word behind where nothing uses it', async () => {
    expect(await wordsIn(`import ${FROM}`)).toEqual([])
  })

  it('is there whole for a page that walks it', async () => {
    expect(
      await wordsIn(
        `import { buildWarmupSteps } from ${FROM}\nconsole.log(buildWarmupSteps('full'))`,
      ),
    ).toEqual(WORDS)
  })
})
