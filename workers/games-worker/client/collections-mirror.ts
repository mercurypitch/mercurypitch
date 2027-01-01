// ============================================================
// Collection mirror — the second copy, for when the browser itself dies
// ============================================================
//
// localStorage answers at once, so even a closing page gets its last text in.
// But Chrome takes its time to write it down: with the whole browser killed, up
// to 15 seconds of typing were gone (measured, six runs). IndexedDB with
// `durability: 'strict'` lost nothing in the same runs, but needs a moment that
// a closing page doesn't have. So every text goes to both.

import { PARTY_COLLECTIONS_DB_NAME } from '../../../src/lib/party-game-packs'

const STORE = 'kept'

/**
 * What two copies under one key make together. Mine is null when I take it
 * away, and so is the result when nothing is to stay.
 */
export type JoinTexts = (
  key: string,
  mine: string | null,
  theirs: string,
) => string | null

export interface Mirror {
  /** Everything kept. Empty where the browser has no such storage. */
  all: () => Promise<{ [key: string]: string }>
  /** Writes, joined with what another tab put there. False when it didn't. */
  put: (key: string, value: string | null, join: JoinTexts) => Promise<boolean>
  /** Takes away what `isOver` says, as it stands at that moment. */
  sweep: (isOver: (key: string, text: string) => boolean) => Promise<void>
}

function browserFactory(): IDBFactory | null {
  try {
    return (window.indexedDB as IDBFactory | undefined) ?? null
  } catch {
    return null
  }
}

function connect(factory: IDBFactory, name: string): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = factory.open(name, 1)
    request.onupgradeneeded = () => request.result.createObjectStore(STORE)
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(new Error('not opened'))
  })
}

const CALL_MS = 200

/**
 * Chrome keeps a page that somebody leaves, to show it again on the way back.
 * Left while its store was still being made, it sleeps with the store half
 * made, and every later page would wait for it. A word on a channel that it
 * listens to ends such a page.
 */
function rouse(name: string, opening: Promise<unknown>): void {
  const Channel = (window as { BroadcastChannel?: typeof BroadcastChannel })
    .BroadcastChannel
  if (Channel === undefined) return
  const channel = new Channel(name)
  const call = (): void => channel.postMessage(0)
  channel.onmessage = () => {}
  call()
  const timer = window.setInterval(call, CALL_MS)
  const over = (): void => {
    window.clearInterval(timer)
    channel.close()
  }
  opening.then(over, over)
}

export function openMirror(
  name = PARTY_COLLECTIONS_DB_NAME,
  factory: IDBFactory | null = browserFactory(),
): Mirror {
  let connection: Promise<IDBDatabase> | null = null

  function database(): Promise<IDBDatabase> {
    if (factory === null) return Promise.reject(new Error('no storage'))
    if (connection === null) {
      connection = connect(factory, name).then((db) => {
        db.onversionchange = () => db.close()
        db.onclose = () => {
          connection = null
        }
        return db
      })
      rouse(name, connection)
    }
    return connection
  }

  /** One transaction. Safari drops the connection of a page that slept. */
  async function within<T>(
    mode: IDBTransactionMode,
    work: (kept: IDBObjectStore, done: (result: T) => void) => void,
    again = true,
  ): Promise<T> {
    try {
      const db = await database()
      return await new Promise<T>((resolve, reject) => {
        const open = db.transaction.bind(db) as (
          stores: string,
          mode: IDBTransactionMode,
          options: { durability: 'strict' },
        ) => IDBTransaction
        const transaction = open(STORE, mode, { durability: 'strict' })
        let result: T | undefined
        transaction.oncomplete = () => resolve(result as T)
        transaction.onabort = () => reject(new Error('not written'))
        transaction.onerror = () => reject(new Error('not written'))
        work(transaction.objectStore(STORE), (value) => {
          result = value
        })
      })
    } catch (error) {
      connection = null
      if (!again || factory === null) throw error
      return within(mode, work, false)
    }
  }

  return {
    async all() {
      try {
        return await within<{ [key: string]: string }>(
          'readonly',
          (kept, done) => {
            const keys = kept.getAllKeys()
            const values = kept.getAll()
            values.onsuccess = () => {
              const found: { [key: string]: string } = {}
              keys.result.forEach((key, at) => {
                const value: unknown = values.result[at]
                if (typeof value === 'string') found[String(key)] = value
              })
              done(found)
            }
          },
        )
      } catch {
        return {}
      }
    },
    async put(key, value, join) {
      try {
        return await within<true>('readwrite', (kept, done) => {
          done(true)
          const there = kept.get(key)
          there.onsuccess = () => {
            const old: unknown = there.result
            const isOther = typeof old === 'string' && old !== value
            const next = isOther ? join(key, value, old) : value
            if (next === null) kept.delete(key)
            else kept.put(next, key)
          }
        })
      } catch {
        return false
      }
    },
    async sweep(isOver) {
      try {
        await within<true>('readwrite', (kept, done) => {
          done(true)
          const each = kept.openCursor()
          each.onsuccess = () => {
            const cursor = each.result
            if (cursor === null) return
            const text: unknown = cursor.value
            const isText = typeof text === 'string'
            if (isText && isOver(String(cursor.key), text)) cursor.delete()
            cursor.continue()
          }
        })
      } catch {
        // No such storage, so nothing in it either. Or the next opening does it.
      }
    },
  }
}
