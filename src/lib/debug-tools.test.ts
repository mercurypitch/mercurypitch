// ============================================================
// Which builds draw the debug tools
// ============================================================
//
// The web draws them, as it always has. A native build draws them only
// while the portable console is compiled in, which a store binary never
// has. Both sides are build constants, so each case resets the module
// registry and imports the constant afresh under a mocked
// `@/lib/native-build` and a stubbed `VITE_PORTABLE_CONSOLE`.

import { afterEach, describe, expect, it, vi } from 'vitest'

async function debugTools(native: boolean, console: string): Promise<boolean> {
  vi.resetModules()
  vi.doMock('@/lib/native-build', async (importOriginal) => ({
    ...((await importOriginal()) as Record<string, unknown>),
    IS_NATIVE_BUILD: native,
  }))
  vi.stubEnv('VITE_PORTABLE_CONSOLE', console)
  const { DEBUG_TOOLS } = await import('@/lib/debug-tools')
  return DEBUG_TOOLS
}

afterEach(() => {
  vi.unstubAllEnvs()
  vi.doUnmock('@/lib/native-build')
  vi.resetModules()
})

describe('the debug tools', () => {
  it('are drawn on the web, whatever the console switch says', async () => {
    expect(await debugTools(false, 'false')).toBe(true)
    expect(await debugTools(false, 'true')).toBe(true)
  })

  it('are drawn in a native build that has the portable console', async () => {
    expect(await debugTools(true, 'true')).toBe(true)
  })

  it('are left out of a native build without the console, which is every store build', async () => {
    expect(await debugTools(true, 'false')).toBe(false)
    expect(await debugTools(true, '')).toBe(false)
  })
})
