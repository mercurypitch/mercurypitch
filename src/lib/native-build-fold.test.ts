// ============================================================
// Every switch is a constant in the web build: a compile guard
// ============================================================
//
// native-build.ts is the one module that reads the build's defines, and the
// web build imports it from almost everywhere, Piano Night's first paint
// included. A switch the web build cannot fold stays a read of a global it
// never defines, and Rollup keeps that read wherever the module is imported:
// reading a global that is not there throws, so it counts as a side effect.
// On 11 Dec 2026 the Leagues switch was such a read, and PR Gate's browser
// build failed its Piano Night first-paint check
// (scripts/assert-piano-night-bundle.mjs) until it folded. This file compiles
// the module as Vite does, with `__NATIVE_BUILD__` false and nothing else
// defined, and asks:
//
//   - No `__NAME__` is left in it to read at run time. Every switch has to
//     fold on `__NATIVE_BUILD__` alone, so this copies none of the web
//     build's defines (which can only fold more), and a switch written
//     without the guard fails here before a bundle audit meets it.
//   - A page that imports it and reads none of it carries none of it.

import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { BuildEnvironmentOptions, Rollup } from 'vite'
import { build } from 'vite'
import { afterAll, describe, expect, it } from 'vitest'

const MODULE = fileURLToPath(new URL('./native-build.ts', import.meta.url))

/** A folder outside the repository, so no .env of the repository's is read
 *  and no build output lands in it. Nothing is written to it but a page. */
const root = mkdtempSync(join(tmpdir(), 'native-build-fold-'))
afterAll(() => {
  rmSync(root, { recursive: true, force: true })
})

/** The code Vite makes with `__NATIVE_BUILD__` false, unminified. */
async function compiled(options: BuildEnvironmentOptions): Promise<string> {
  const result = await build({
    root,
    configFile: false,
    publicDir: false,
    logLevel: 'silent',
    define: { __NATIVE_BUILD__: JSON.stringify(false) },
    build: { write: false, minify: false, ...options },
  })
  const outputs = (Array.isArray(result) ? result : [result]).filter(
    (output): output is Rollup.RollupOutput => 'output' in output,
  )
  return outputs
    .flatMap((output) => output.output)
    .map((file) => (file.type === 'chunk' ? file.code : ''))
    .join('\n')
}

describe('native-build.ts, as the web build compiles it', () => {
  it('leaves no `__NAME__` in it to read at run time', async () => {
    const code = await compiled({
      lib: { entry: MODULE, formats: ['es'], fileName: 'native-build' },
    })

    // The module is there, every export kept: an empty build would pass the
    // line after this one.
    expect(code).toMatch(/\bNATIVE_LEAGUES\b/u)
    expect(code.match(/\b__[A-Z][A-Z0-9_]*__\b/gu) ?? []).toEqual([])
  }, 60000)

  it('leaves nothing of it in a page that imports it and reads none of it', async () => {
    const page = join(root, 'page.ts')
    writeFileSync(page, `import ${JSON.stringify(MODULE)}\n`)

    const code = await compiled({ rollupOptions: { input: page } })

    expect(code.trim()).toBe('')
  }, 60000)
})
