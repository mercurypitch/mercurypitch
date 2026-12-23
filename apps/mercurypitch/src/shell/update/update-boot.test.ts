// ============================================================
// How the native entry wires the version floor, read off main.tsx
// ============================================================
//
// The header goes in before anything in the boot can send a request: the
// uploads waiting from the last launch are the writes a floor exists to
// stop, and a request sent before the setter would go without the version.
// The check comes later, beside the session refresh, after the storage is
// read, and nothing waits for it: the first frame never waits for a server.
// The Developer screen's row is a test build's alone, behind the flag a
// store build folds away.
//
// main.tsx runs the whole app when it is imported, so it is read as text.

import { describe, expect, it } from 'vitest'
import MAIN from '../../main.tsx?raw'

/** Where `needle` first stands in main.tsx; a missing one fails the case. */
function at(needle: string): number {
  const index = MAIN.indexOf(needle)
  expect(index, `main.tsx no longer has ${needle}`).toBeGreaterThan(-1)
  return index
}

/** A block of main.tsx behind the console flag, from its `if` to its brace. */
const FLAG_BLOCK =
  /^if \(import\.meta\.env\.VITE_PORTABLE_CONSOLE === 'true'\) \{\n[\s\S]*?^\}/gmu

describe('the boot of the native app', () => {
  it('installs the version header before any step that could send a request', () => {
    const header = at('\nsendAppVersion(')

    // Each as a line of code, not as the file's opening comment names it.
    for (const step of [
      '\ninstallStoragePort(createPreferencesStoragePort())',
      '\ninstallNativeShell()',
      '\nregisterNativeDevice(createNativeDevice())',
      '\nregisterSocialLoginBridge(',
      '\n    installForegroundSessionRefresh()',
      'let dispose = render(app, root)',
    ]) {
      expect(header, step).toBeLessThan(at(step))
    }
  })

  it('reads the identity once, for the header and the check alike', () => {
    expect(MAIN.match(/readAppIdentity\(\)/gu)).toHaveLength(1)
    expect(MAIN).toMatch(/\nsendAppVersion\(appIdentity\)\n/u)
    expect(MAIN).toMatch(/\n {4}installUpdateCheck\(appIdentity\)\n/u)
  })

  it('installs the check beside the session refresh, after the storage is read and before the first frame', () => {
    const check = at('\n    installUpdateCheck(appIdentity)')

    expect(check).toBeGreaterThan(
      at('void Promise.race([hydrateStoragePort(), hydrationDeadline])'),
    )
    expect(
      Math.abs(check - at('\n    installForegroundSessionRefresh()')),
    ).toBeLessThan(400)
    expect(check).toBeLessThan(at('\n    await prepareLocale()'))
    expect(check).toBeLessThan(at('let dispose = render(app, root)'))
  })

  it('registers the Developer row behind the console flag only, so a store build has no such row', () => {
    const blocks = MAIN.match(FLAG_BLOCK) ?? []
    const inside = blocks.filter((block) => block.includes('UpdateScreenRow'))
    const outside = blocks.reduce(
      (rest, block) => rest.replace(block, ''),
      MAIN,
    )

    expect(inside).toHaveLength(1)
    expect(inside[0]).toMatch(/import\('\.\/shell\/update\/UpdateScreenRow'\)/u)
    expect(outside).not.toContain('UpdateScreenRow')
  })
})
