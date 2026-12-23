// ============================================================
// Every script here can start
// ============================================================
//
// Most of these run by hand, before a release, and nothing lints them. A
// script that no longer parses was found out on the day it was needed:
// probe-karaoke-import.mjs declared one name twice, and probe-bundle.mjs,
// which imports it, could not start its walk.

import { execFile } from 'node:child_process'
import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { describe, expect, it } from 'vitest'

const HERE = fileURLToPath(new URL('.', import.meta.url))
const run = promisify(execFile)

describe('each script parses', () => {
  const scripts = readdirSync(HERE).filter((name) => name.endsWith('.mjs'))

  it.concurrent.each(scripts)('%s', async (name) => {
    const complaint = await run(process.execPath, [
      '--check',
      join(HERE, name),
    ]).then(
      () => '',
      (error) => error.stderr,
    )

    expect(complaint).toBe('')
  })
})
