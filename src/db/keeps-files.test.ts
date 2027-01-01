// Whether this browser's database keeps a file, asked before a long song is separated.
// ============================================================

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

async function ask(): Promise<boolean> {
  vi.resetModules()
  return (await import('./keeps-files')).browserKeepsFiles()
}

const names = async () =>
  (await globalThis.indexedDB.databases()).map((database) => database.name)

describe('browserKeepsFiles', () => {
  let before: (string | undefined)[]
  beforeEach(async () => {
    before = await names()
  })
  afterEach(() => vi.restoreAllMocks())

  it('says yes where a Blob can be stored, and leaves no database behind', async () => {
    await expect(ask()).resolves.toBe(true)
    await vi.waitFor(async () => expect(await names()).toEqual(before))
  })

  it('says no where the store refuses it, as Safari does in a private window', async () => {
    const put = IDBObjectStore.prototype.put
    vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(function (
      this: IDBObjectStore,
      value: unknown,
      key?: IDBValidKey,
    ) {
      if (value instanceof Blob)
        throw new DOMException('Error preparing Blob', 'UnknownError')
      return put.call(this, value, key)
    })

    await expect(ask()).resolves.toBe(false)
    await vi.waitFor(async () => expect(await names()).toEqual(before))
  })

  it('never says no for another reason: a full disk, or no database at all', async () => {
    vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(() => {
      throw new DOMException('Full', 'QuotaExceededError')
    })
    await expect(ask()).resolves.toBe(true)

    vi.spyOn(globalThis.indexedDB, 'open').mockImplementation(() => {
      throw new DOMException('Denied', 'SecurityError')
    })
    await expect(ask()).resolves.toBe(true)
  })

  it('says yes when the database never answers', async () => {
    vi.useFakeTimers()
    vi.spyOn(globalThis.indexedDB, 'open').mockImplementation(
      () => new EventTarget() as IDBOpenDBRequest,
    )
    const answer = ask()
    await vi.advanceTimersByTimeAsync(2_000)
    vi.useRealTimers()

    await expect(answer).resolves.toBe(true)
  })

  it('asks again after a no, because one write can fail for another reason', async () => {
    const refused = vi
      .spyOn(IDBObjectStore.prototype, 'put')
      .mockImplementationOnce(() => {
        throw new DOMException('Error preparing Blob', 'UnknownError')
      })
    vi.resetModules()
    const { browserKeepsFiles } = await import('./keeps-files')

    await expect(browserKeepsFiles()).resolves.toBe(false)
    refused.mockRestore()
    await expect(browserKeepsFiles()).resolves.toBe(true)
  })
})
