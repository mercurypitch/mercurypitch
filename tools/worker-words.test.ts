// @vitest-environment node
// ============================================================
// Workers and worklets carry no words
// ============================================================
//
// A worker is a bundle of its own. One that came to import a module of
// messages would take the language layer along and Solid under it, which an
// audio worklet's scope cannot run. So each is asked what a page is asked
// (page-reach.ts): which surfaces its first file reaches. None.
//
// What a worker shares with a screen that has words goes in a file without
// them: src/lib/audio-input/level-state.ts beside level-health.ts.

import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect, it } from 'vitest'
import { surfacesOf } from './page-reach'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const WORKERS = readdirSync(join(ROOT, 'src/workers'))
  .filter((name) => /[.-]work(?:er|let)\.ts$/u.test(name))
  .map((name) => `src/workers/${name}`)

it('reach no module of messages', async () => {
  expect(WORKERS).toContain('src/workers/guitar-input.worklet.ts')
  const reached = await surfacesOf(ROOT, WORKERS)
  expect([...reached].filter(([, surfaces]) => surfaces.length > 0)).toEqual([])
})
