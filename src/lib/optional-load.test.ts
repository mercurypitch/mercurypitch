// ============================================================
// A file the page can do without, and the page that would load again for it
// ============================================================

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { installChunkLoadRecovery } from './chunk-load-recovery'
import { loadOptional } from './optional-load'

const CHROME =
  'Failed to fetch dynamically imported module: https://mercurypitch.com/assets/TwinReveal-CFYaI5YJ.js'
const SAFARI = 'Importing a module script failed.'

const reload = vi.fn()
let target: EventTarget
let dispose: () => void

/** As the built site has it: the page hears of it, then the import fails. */
async function missing(message: string): Promise<never> {
  await Promise.resolve()
  const payload = new TypeError(message)
  target.dispatchEvent(
    Object.assign(new Event('vite:preloadError', { cancelable: true }), {
      payload,
    }),
  )
  throw payload
}

/** The recovery answers in the next task while such a file is under way. */
const answered = async (): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, 5)
  })

beforeEach(() => {
  sessionStorage.clear()
  vi.spyOn(console, 'warn').mockImplementation(() => undefined)
  target = new EventTarget()
  dispose = installChunkLoadRecovery({ target, reload })
})

afterEach(() => {
  dispose()
  reload.mockClear()
  vi.restoreAllMocks()
})

describe('a file the page can do without', () => {
  it.each([CHROME, SAFARI])(
    'leaves the page as it is when it does not come: %s',
    async (message) => {
      const asked = loadOptional(async () => missing(message))
      await expect(asked).rejects.toThrow(message)
      await answered()
      expect(reload).not.toHaveBeenCalled()
    },
  )

  it('is handed over when it comes', async () => {
    await expect(loadOptional(async () => Promise.resolve(7))).resolves.toBe(7)
  })

  it('does not stand in the way of a part of the app that is missing meanwhile', async () => {
    let come = (): void => undefined
    const asked = loadOptional(
      async () =>
        new Promise<void>((resolve) => {
          come = resolve
        }),
    )
    await missing(SAFARI).catch(() => undefined)
    await answered()
    expect(reload).toHaveBeenCalledOnce()
    come()
    await asked
  })

  it('leaves the next file to the page again', async () => {
    await loadOptional(async () => missing(SAFARI)).catch(() => undefined)
    await missing(SAFARI).catch(() => undefined)
    expect(reload).toHaveBeenCalledOnce()
  })
})
