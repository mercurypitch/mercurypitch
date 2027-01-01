// ============================================================
// reset-app-data — the Danger Zone's scoped, observable resets
// ============================================================
// The old "Reset All Data" cleared localStorage first and then awaited
// indexedDB.deleteDatabase — which waits, silently and forever, while ANY
// other connection to the database is open. The app itself holds two (the
// main adapter singleton and local-database's second one for Piano Night /
// karaoke reads), so with a stem library loaded the button wiped your
// settings and then hung on a blank promise. This module fixes the order
// (storage last, so a stall leaves a usable app), closes every connection
// the app owns before deleting, reports each step so the UI can show
// progress, and says so when another tab is the thing holding the delete up.
//
// Three scopes, because "delete everything" was the only lever and users
// asked for smaller ones:
//
//   settings   localStorage + sessionStorage, KEEPING the mp:* identity and
//              auth keys. The on-device database rows are owned by that
//              identity — wiping it while keeping the rows would strand every
//              song under an id the fresh visitor no longer has. The melodies
//              and the songs imported from MIDI files live in localStorage
//              too, and the question before this reset says they are kept:
//              they are (clear-settings.ts). It leaves a mark, so that an
//              account does not bring the old settings back
//              (db/services/settings-reset.ts).
//   database   the on-device database (songs, stems, piano/drum projects,
//              drum take summaries, playlists) and the model cache. Settings,
//              melodies and sign-in are kept; pointers to deleted rows (a last-opened
//              session, say) dangle harmlessly — the app already tolerates
//              missing rows, it must for sync.
//   factory    everything above, all of localStorage, the service worker's
//              caches, and the registration itself.
//
// Every scope's caller reloads afterwards: in-memory stores still hold the
// state that was just deleted, and a clean boot is the point of a reset.

import { MERCURY_PITCH_DB_NAME } from '@/db/adapters/dexie-adapter'
import { markSettingsReset } from '@/db/services/settings-reset'
import { clearSettingsKeys, SINGERS_OWN_KEYS } from './clear-settings'
import { MODEL_CACHE_DB_NAME } from './model-cache'
import { RESET_STEP } from './reset-steps.messages'
import { flushStoragePort, PORTED_KEYS, removeStored } from './storage-port'
import { unregisterWorkers } from './unregister-workers'

export type ResetScope = 'settings' | 'database' | 'factory'

export interface ResetStep {
  id: string
  /** Shown in the progress dialog while the step runs. Read it as the step is
   *  reported: it is in the language of that moment. */
  readonly label: string
}

const CLOSE_STEP: ResetStep = {
  id: 'close',
  get label() {
    return RESET_STEP.close
  },
}
const DELETE_DB_STEP: ResetStep = {
  id: 'delete-db',
  get label() {
    return RESET_STEP.songs
  },
}
const DELETE_MODELS_STEP: ResetStep = {
  id: 'delete-models',
  get label() {
    return RESET_STEP.models
  },
}
const SETTINGS_STEP: ResetStep = {
  id: 'settings',
  get label() {
    return RESET_STEP.settings
  },
}
const ALL_STORAGE_STEP: ResetStep = {
  id: 'storage',
  get label() {
    return RESET_STEP.settingsAndSignIn
  },
}
const CACHES_STEP: ResetStep = {
  id: 'caches',
  get label() {
    return RESET_STEP.files
  },
}
const SW_STEP: ResetStep = {
  id: 'sw',
  get label() {
    return RESET_STEP.worker
  },
}

/** The steps each scope runs, in order — exported so the UI can size its bar. */
export const RESET_STEPS: Record<ResetScope, readonly ResetStep[]> = {
  settings: [SETTINGS_STEP],
  database: [CLOSE_STEP, DELETE_DB_STEP, DELETE_MODELS_STEP],
  factory: [
    CLOSE_STEP,
    DELETE_DB_STEP,
    DELETE_MODELS_STEP,
    ALL_STORAGE_STEP,
    CACHES_STEP,
    SW_STEP,
  ],
}

export { PRESERVED_KEY_PREFIX } from './clear-settings'

export interface ResetHooks {
  /** Called as each step begins; drive a progress bar with index/total. */
  onStep?: (step: ResetStep, index: number, total: number) => void
  /**
   * Another connection — in practice, another MercuryPitch tab — is holding
   * the database open. The delete finishes on its own once that tab closes;
   * this is the moment to tell the user why nothing seems to be happening.
   */
  onBlocked?: () => void
}

/** Everything the module touches, injectable for tests. */
export interface ResetEnv {
  closeConnections: () => Promise<void>
  deleteIdb: (name: string, onBlocked?: () => void) => Promise<void>
  localStorage: Pick<Storage, 'key' | 'length' | 'removeItem' | 'clear'>
  sessionStorage: Pick<Storage, 'clear'>
  caches?: Pick<CacheStorage, 'keys' | 'delete'>
  swContainer?: Pick<ServiceWorkerContainer, 'getRegistrations'>
  /**
   * Forget the identity keys wherever they really live.
   *
   * `localStorage.clear()` is the whole story on the web and only half of it
   * inside an app shell, where `mp:userId`, `mp:deviceSecret` and
   * `mp:authToken` are held by `@capacitor/preferences` — which a
   * localStorage clear does not touch. Without this, a factory reset on a
   * phone would leave the device wearing the same account it was asked to
   * forget.
   */
  clearIdentity: () => Promise<void>
  /** Keep the account from bringing the cleared settings back. */
  markReset: () => void
}

/** Close every database connection this page holds. */
async function closeOwnConnections(): Promise<void> {
  const [db, localDb, modelCache] = await Promise.all([
    import('@/db'),
    import('@/db/local-database'),
    import('./model-cache'),
  ])
  await db.closeDatabase()
  localDb.closeLocalDatabase()
  modelCache.closeModelCacheDb()
}

/**
 * deleteDatabase as a promise. `blocked` is not an error: the request stays
 * queued and succeeds the moment the last open connection goes away, so it
 * reports and keeps waiting rather than giving up.
 */
function deleteIdbByName(name: string, onBlocked?: () => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const request = globalThis.indexedDB.deleteDatabase(name)
    request.onblocked = () => onBlocked?.()
    request.onsuccess = () => resolve()
    request.onerror = () =>
      reject(request.error ?? new Error(`deleteDatabase(${name}) failed`))
  })
}

function defaultEnv(): ResetEnv {
  return {
    closeConnections: closeOwnConnections,
    deleteIdb: deleteIdbByName,
    localStorage,
    sessionStorage,
    markReset: markSettingsReset,
    clearIdentity: async () => {
      for (const key of PORTED_KEYS) removeStored(key)
      await flushStoragePort()
    },
    caches: typeof caches === 'undefined' ? undefined : caches,
    swContainer:
      typeof navigator !== 'undefined' && 'serviceWorker' in navigator
        ? navigator.serviceWorker
        : undefined,
  }
}

async function deleteAllCaches(
  cacheStorage: ResetEnv['caches'],
): Promise<void> {
  if (cacheStorage === undefined) return
  const names = await cacheStorage.keys()
  await Promise.all(names.map((name) => cacheStorage.delete(name)))
}

async function unregisterServiceWorkers(
  container: ResetEnv['swContainer'],
): Promise<void> {
  if (container === undefined) return
  const registrations = await container.getRegistrations()
  await unregisterWorkers(registrations)
}

/**
 * Run one scope's reset, reporting progress. Throws on the first failing
 * step — half-done is reported honestly rather than papered over with a
 * success toast. The caller reloads the page after this resolves.
 */
export async function resetAppData(
  scope: ResetScope,
  hooks: ResetHooks = {},
  envOverrides: Partial<ResetEnv> = {},
): Promise<void> {
  const env: ResetEnv = { ...defaultEnv(), ...envOverrides }
  const steps = RESET_STEPS[scope]
  let index = 0
  const begin = (step: ResetStep): void => {
    hooks.onStep?.(step, index, steps.length)
    index += 1
  }

  for (const step of steps) {
    begin(step)
    switch (step.id) {
      case 'close':
        await env.closeConnections()
        break
      case 'delete-db':
        await env.deleteIdb(MERCURY_PITCH_DB_NAME, hooks.onBlocked)
        break
      case 'delete-models':
        await env.deleteIdb(MODEL_CACHE_DB_NAME, hooks.onBlocked)
        break
      case 'settings':
        clearSettingsKeys(env.localStorage, SINGERS_OWN_KEYS)
        env.sessionStorage.clear()
        env.markReset()
        break
      case 'storage':
        // The port first: it is the one that can fail, and a half-cleared
        // reset should stop before it has already thrown the local copies
        // away.
        await env.clearIdentity()
        env.localStorage.clear()
        env.sessionStorage.clear()
        break
      case 'caches':
        await deleteAllCaches(env.caches)
        break
      case 'sw':
        await unregisterServiceWorkers(env.swContainer)
        break
    }
  }
}
