// ============================================================
// The list of walks that show a number no code of ours wrote
// ============================================================

import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { NUMBERS_BY_HAND } from './numbers-by-hand'

const ROOT = join(import.meta.dirname, '../../..')

describe('NUMBERS_BY_HAND', () => {
  it('names a test file that is there, and why, on every line', () => {
    const lines = Object.entries(NUMBERS_BY_HAND)

    expect(lines.length).toBeGreaterThan(0)
    expect(
      lines.filter(
        ([file, why = '']) => why === '' || !existsSync(join(ROOT, file)),
      ),
    ).toEqual([])
  })
})
