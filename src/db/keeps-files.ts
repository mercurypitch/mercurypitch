// ============================================================
// Keeps files — whether this browser's database can store a Blob
// ============================================================
//
// Safari's private window can't. A separated song is kept there as plain
// bytes (uvr-service.ts), and opening it puts all of them in memory, where a
// song kept as files is played from the disk. Add music asks before it
// separates a long one.
//
// Asked with one byte in a database of its own, which is gone right after.
// The answer is no only where the byte is kept and the file with it is not:
// a full disk or a closed database refuses both, and says so when the song
// is saved.

const PROBE_DATABASE = 'MercuryPitchFileProbe'
const PROBE_STORE = 'probe'

const PROBE_TIMEOUT_MS = 2_000

let answer: Promise<boolean> | undefined

export function browserKeepsFiles(): Promise<boolean> {
  answer ??= Promise.race([probe(), noAnswer()])
    .catch(() => true)
    .then((keepsThem) => {
      // One refused write can have another cause: ask again the next time.
      if (!keepsThem) answer = undefined
      return keepsThem
    })
  return answer
}

/** Another tab can hold the database back for as long as it likes. */
function noAnswer(): Promise<boolean> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(true), PROBE_TIMEOUT_MS)
  })
}

async function probe(): Promise<boolean> {
  const database = await openProbe()
  try {
    return (
      (await keeps(database, new Blob(['x']))) ||
      !(await keeps(database, new Uint8Array(1)))
    )
  } finally {
    database.close()
    globalThis.indexedDB.deleteDatabase(PROBE_DATABASE)
  }
}

function openProbe(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const opening = globalThis.indexedDB.open(PROBE_DATABASE, 1)
    opening.onupgradeneeded = () => {
      opening.result.createObjectStore(PROBE_STORE)
    }
    opening.onsuccess = () => resolve(opening.result)
    opening.onerror = () => reject(opening.error)
  })
}

function keeps(database: IDBDatabase, value: unknown): Promise<boolean> {
  return new Promise((resolve) => {
    try {
      const writing = database.transaction(PROBE_STORE, 'readwrite')
      writing.oncomplete = () => resolve(true)
      writing.onabort = () => resolve(false)
      writing.objectStore(PROBE_STORE).put(value, 1)
    } catch {
      resolve(false)
    }
  })
}
