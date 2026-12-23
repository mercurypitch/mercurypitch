// ============================================================
// The anonymous counts' switch on a phone: off outlives a cleared web view
// ============================================================
//
// A phone may clear its web view's localStorage, and the switch was kept
// nowhere else: a singer who had turned the counts off was counted again,
// and nothing said so. Each case sets what the phone's lasting store and
// the web view hold, starts the app the way main.tsx does (the port, its
// hydration, the restore), and reads the answer every count asks for.

import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { StoragePort } from '@/lib/storage-port'
import { abandonStoragePort, flushStoragePort, hydrateStoragePort, installStoragePort, resetStoragePort, } from '@/lib/storage-port'
import { resetUsageCountsForTests, setUsageCountsOn, USAGE_COUNTS_KEY, usageCountsOn, } from '@/lib/usage-counts'
import MAIN from '../../main.tsx?raw'
import { keepUsageCounts, restoreUsageCounts } from './usage-counts-keeper'

type Answer = 'on' | 'off' | null

/** The phone's lasting store, as the Preferences plugin keeps it. */
let lasting = new Map<string, string>()

const port: StoragePort = {
  get: (key) => Promise.resolve(lasting.get(key) ?? null),
  set: (key, value) => {
    lasting.set(key, value)
    return Promise.resolve()
  },
  remove: (key) => {
    lasting.delete(key)
    return Promise.resolve()
  },
}

const inWebView = (): string | null => localStorage.getItem(USAGE_COUNTS_KEY)
const inLastingStore = (): string | null =>
  lasting.get(USAGE_COUNTS_KEY) ?? null

/** A cold start of the app on a phone that holds these two answers. */
async function launch(held: {
  lasting: Answer
  webView: Answer
}): Promise<void> {
  lasting = new Map()
  localStorage.clear()
  resetUsageCountsForTests()
  resetStoragePort()
  if (held.lasting !== null) lasting.set(USAGE_COUNTS_KEY, held.lasting)
  if (held.webView !== null) {
    localStorage.setItem(USAGE_COUNTS_KEY, held.webView)
  }
  installStoragePort(port)
  await hydrateStoragePort()
  restoreUsageCounts()
  await flushStoragePort()
}

beforeEach(() => {
  resetStoragePort()
  resetUsageCountsForTests()
  localStorage.clear()
})

afterEach(() => {
  resetStoragePort()
  resetUsageCountsForTests()
  localStorage.clear()
})

describe('restoreUsageCounts', () => {
  it('keeps the counts off after the phone cleared the web view', async () => {
    await launch({ lasting: 'off', webView: null })

    expect(usageCountsOn()).toBe(false)
    expect(inWebView()).toBe('off')
  })

  it('carries a no given before this build into the lasting store', async () => {
    await launch({ lasting: null, webView: 'off' })

    expect(usageCountsOn()).toBe(false)
    expect(inLastingStore()).toBe('off')
  })

  it('stays off when the last write to the lasting store never landed', async () => {
    await launch({ lasting: 'on', webView: 'off' })

    expect(usageCountsOn()).toBe(false)
    expect(inLastingStore()).toBe('off')
  })

  it('leaves a phone that never chose alone: counting, and nothing written', async () => {
    await launch({ lasting: null, webView: null })

    expect(usageCountsOn()).toBe(true)
    expect(inWebView()).toBeNull()
    expect(inLastingStore()).toBeNull()
  })

  it('leaves a phone that turned them back on counting', async () => {
    await launch({ lasting: 'on', webView: null })

    expect(usageCountsOn()).toBe(true)
  })

  it('reads the web view on a launch that gave up on the lasting store', () => {
    localStorage.setItem(USAGE_COUNTS_KEY, 'off')
    installStoragePort({ ...port, get: () => new Promise(() => undefined) })
    abandonStoragePort(new Error('no answer in time'))

    restoreUsageCounts()

    expect(usageCountsOn()).toBe(false)
  })
})

describe('keepUsageCounts', () => {
  it('keeps each answer in both places, and in force at once', async () => {
    await launch({ lasting: null, webView: null })

    keepUsageCounts(false)
    const off = { on: usageCountsOn(), web: inWebView() }
    await flushStoragePort()
    const offKept = inLastingStore()
    keepUsageCounts(true)
    await flushStoragePort()

    expect(off).toEqual({ on: false, web: 'off' })
    expect(offKept).toBe('off')
    expect(usageCountsOn()).toBe(true)
    expect(inWebView()).toBe('on')
    expect(inLastingStore()).toBe('on')
  })

  it('is needed: the shared switch alone writes the web view and nothing else', async () => {
    // Why Settings must call keepUsageCounts and not the shared setter.
    await launch({ lasting: null, webView: null })

    setUsageCountsOn(false)
    await flushStoragePort()

    expect(inLastingStore()).toBeNull()
  })
})

describe('main.tsx', () => {
  it('restores the answer once the lasting store is read, before anything is drawn or sent', () => {
    // Everything that counts starts with the app's first render.
    const code = MAIN.slice(MAIN.indexOf("from '@capacitor/core'"))
    const at = (text: string): number => code.indexOf(text)

    expect(at('void Promise.race([hydrateStoragePort()')).toBeGreaterThan(-1)
    expect(at('\n    restoreUsageCounts()')).toBeGreaterThan(
      at('abandonStoragePort(error)'),
    )
    expect(at('\n    restoreUsageCounts()')).toBeLessThan(
      at('installForegroundSessionRefresh()\n'),
    )
    expect(at('\n    restoreUsageCounts()')).toBeLessThan(
      at('render(app, root)'),
    )
  })
})
