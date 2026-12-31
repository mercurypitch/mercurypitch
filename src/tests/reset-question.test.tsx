// ============================================================
// The question before a reset names what the reset takes
// ============================================================
//
// "Clear Settings & Practice" and the crash screen's "Reset App Data" remove
// every key of localStorage but a few, and a question that deletes things has
// to name them. Custom scales, the first visit's plan and more were deleted
// and never named, because nothing held the words to the code. Here the two
// are held together: the keys are read from the source, the resets are run on
// all of them, and each kind of thing that went has to be in the question.
//
// A key that fails here goes into helpers/what-a-reset-takes.ts, under what
// it holds.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import 'fake-indexeddb/auto'
import { CRASH } from '@/components/crash.messages'
import { MESSAGES as CRASH_DE } from '@/components/crash.messages.de'
import { MESSAGES as CRASH_ES } from '@/components/crash.messages.es'
import { MESSAGES as CRASH_FR } from '@/components/crash.messages.fr'
import { MESSAGES as CRASH_HR } from '@/components/crash.messages.hr'
import { MESSAGES as CRASH_IT } from '@/components/crash.messages.it'
import { CrashModal, hardResetAppData } from '@/components/CrashModal'
import { SettingsPanel } from '@/components/SettingsPanel'
import { getLocalDatabase } from '@/db/local-database'
import { comesBack } from '@/db/services/settings-reset'
import { isSyncedKey } from '@/db/services/settings-service'
import { getCachedModel } from '@/lib/model-cache'
import { resetAppData } from '@/lib/reset-app-data'
import { setAppError } from '@/stores/app-store'
import { signIn } from './helpers/signed-in'
import { storageWrites } from './helpers/storage-keys'
import type { Holds, StoreHolds } from './helpers/what-a-reset-takes'
import { covers, holds, NOT_IN_THE_APP, NOT_NAMED, STORES_NOT_NAMED, WHAT_KEYS_HOLD, WHAT_STORES_HOLD, WRITTEN_BY_ANOTHER_NAME, } from './helpers/what-a-reset-takes'

/** Each kind that a reset of the settings takes, as the questions say it. */
const IN_WORDS: Partial<
  Record<
    Holds,
    {
      settings?: string
      en: string
      de: string
      es: string
      fr: string
      it: string
      hr: string
    }
  >
> = {
  // Only the crash screen's reset takes these.
  melodies: {
    en: 'melodies',
    de: 'Melodien',
    es: 'melodías',
    fr: 'mélodies',
    it: 'melodie',
    hr: 'melodije',
  },
  practiceHistory: {
    settings: 'practice history',
    en: 'practice history',
    de: 'Verlauf',
    es: 'historial de práctica',
    fr: 'l’historique de tes séances',
    it: 'la cronologia delle sessioni',
    hr: 'povijest vježbanja',
  },
  scores: {
    settings: 'scores',
    en: 'scores',
    de: 'Ergebnisse',
    es: 'puntuaciones',
    fr: 'scores',
    it: 'punteggi',
    hr: 'rezultati',
  },
  voiceprints: {
    settings: 'voiceprints',
    en: 'voiceprints',
    de: 'Stimmabdrücke',
    es: 'huellas vocales',
    fr: 'empreintes vocales',
    it: 'impronte vocali',
    hr: 'otisci glasa',
  },
  lessonProgress: {
    settings: 'lesson progress',
    en: 'lesson progress',
    de: 'Lektionen',
    es: 'lecciones',
    fr: 'leçons',
    it: 'progressi nelle lezioni',
    hr: 'napredak u lekcijama',
  },
  customScales: {
    settings: 'custom scales',
    en: 'custom scales',
    de: 'eigenen Tonleitern',
    es: 'escalas propias',
    fr: 'gammes personnalisées',
    it: 'scale personalizzate',
    hr: 'vlastite ljestvice',
  },
  annotations: {
    settings: 'annotations',
    en: 'annotations',
    de: 'Anmerkungen',
    es: 'anotaciones',
    fr: 'annotations',
    it: 'annotazioni',
    hr: 'bilješke',
  },
  lyricTimings: {
    settings: 'unfinished lyric timings',
    en: 'unfinished lyric timings',
    de: 'Songtextzeiten',
    es: 'sincronizaciones de letras sin terminar',
    fr: 'synchronisations de paroles',
    it: 'sincronizzazioni dei testi',
    hr: 'nedovršene sinkronizacije teksta',
  },
  plan: {
    settings: 'practice plan',
    en: 'practice plan',
    de: 'Übungsplan',
    es: 'plan de práctica',
    fr: 'programme d’entraînement',
    it: 'programma di allenamento',
    hr: 'raspored vježbanja',
  },
}

/** Each kind of store the reset of the database takes, as its question says it. */
const STORES_IN_WORDS: Partial<Record<StoreHolds, string>> = {
  songs: 'separated songs',
  stems: 'stems',
  lyrics: 'lyrics',
  playlists: 'karaoke playlists',
  studioProjects: 'Studio, piano, and drum projects',
  pianoProjects: 'Studio, piano, and drum projects',
  drumProjects: 'Studio, piano, and drum projects',
  guitarRecordings: 'guitar recordings',
  takes: 'every take kept in Hear Yourself',
  zenTakes: 'every take kept in Hear Yourself and Zen',
  cachedModels: 'cached models',
}

/** Every write in the source, read once: it takes seconds on a slow machine. */
const WRITES = storageWrites()

/** Every key on the list, with a word where the code fills in a part. */
const EVERY_KEY = Object.values(WHAT_KEYS_HOLD)
  .flat()
  .map((key) => key.replaceAll('*', 'x'))

beforeEach(() => {
  localStorage.clear()
  vi.spyOn(console, 'error').mockImplementation(() => undefined)
})
afterEach(() => {
  cleanup()
  setAppError(null)
  localStorage.clear()
  vi.restoreAllMocks()
})

/** The kinds of things `reset` takes, run on one of every key there is. */
async function takenBy(reset: () => Promise<void>): Promise<Set<Holds>> {
  for (const key of EVERY_KEY) localStorage.setItem(key, '1')
  await reset()
  const gone = EVERY_KEY.filter((key) => localStorage.getItem(key) === null)
  expect(gone.length).toBeGreaterThan(200)
  return new Set(gone.map((key) => holds(key)!))
}

const toName = (taken: ReadonlySet<Holds>): Holds[] =>
  [...taken].filter((kind) => !NOT_NAMED.includes(kind))

describe('the list of what the app keeps in localStorage', () => {
  it('has every key the source writes', () => {
    // An empty scan would pass everything below it.
    expect(WRITES.length).toBeGreaterThan(300)
    const missing = WRITES.filter(
      ({ key }) => key !== undefined && holds(key) === undefined,
    ).map(({ at, key }) => `${at} writes ${key}`)
    expect(missing).toEqual([])
  })

  it('has every key that is written under a name only the run knows', () => {
    const unread = WRITES.filter(({ key }) => key === undefined)
    expect(
      unread
        .filter(({ file }) => WRITTEN_BY_ANOTHER_NAME[file] === undefined)
        .map(({ at, said }) => `${at} writes ${said}`),
    ).toEqual([])
    // And no file that has stopped doing so.
    const files = new Set(unread.map(({ file }) => file))
    expect(
      Object.keys(WRITTEN_BY_ANOTHER_NAME).filter((file) => !files.has(file)),
    ).toEqual([])
    expect(
      Object.values(WRITTEN_BY_ANOTHER_NAME)
        .flat()
        .filter((key) => holds(key) === undefined),
    ).toEqual([])
  })

  it('has no key that nothing writes any more', () => {
    const written = [
      ...WRITES.flatMap(({ key }) => (key === undefined ? [] : [key])),
      ...Object.values(WRITTEN_BY_ANOTHER_NAME).flat(),
    ]
    expect(
      Object.values(WHAT_KEYS_HOLD)
        .flat()
        .filter((listed) => !written.some((key) => covers(listed, key))),
    ).toEqual([])
  })
})

// REQ-SET-023: after a reset an account brings back no setting, and all of
// the rest.
describe('what an account brings back after a reset', () => {
  it('is every key it holds that is no setting', () => {
    // Only what goes through a persisted signal is sent to an account.
    const synced = WRITES.flatMap(({ key, by }) =>
      key?.startsWith('pitchperfect_') === true &&
      isSyncedKey(key) &&
      by !== 'setItem' &&
      by !== 'storageSet'
        ? [key]
        : [],
    )
    expect(synced.length).toBeGreaterThan(100)
    // The bests are among them: the website writes them and merges none.
    expect(synced).toContain('pitchperfect_echo_stars_bests')
    const keys = [...new Set(synced)].sort()
    expect(keys.filter(comesBack)).toEqual(
      keys.filter((key) => holds(key) !== 'settings'),
    )
  })
})

// REQ-SET-031
describe('the question before Clear Settings & Practice', () => {
  it('names each kind of thing that the reset takes, and so does its row', async () => {
    const kinds = toName(await takenBy(() => resetAppData('settings')))
    expect(kinds).toContain('customScales')
    expect(kinds).toContain('plan')
    expect(kinds).not.toContain('melodies')

    render(() => <SettingsPanel />)
    fireEvent.click(screen.getByTestId('danger-zone-toggle'))
    const row = screen
      .getByTestId('danger-clear-settings-btn')
      .closest('[class*="settingsRow"]')
    fireEvent.click(screen.getByTestId('danger-clear-settings-btn'))
    const question = screen.getByTestId('danger-clear-settings-box')

    for (const kind of kinds) {
      const said = IN_WORDS[kind]?.settings
      expect(said, `the question's words for ${kind}`).toBeDefined()
      expect(question).toHaveTextContent(said!)
      expect(row).toHaveTextContent(said!)
    }
    expect(question).toHaveTextContent('every setting')
  })
})

// REQ-CRASH-003
describe('the question before Reset App Data on the crash screen', () => {
  it('names each kind of thing that the reset takes, in every language', async () => {
    const kinds = toName(
      await takenBy(() => hardResetAppData({ reload: vi.fn() })),
    )
    expect(kinds).toContain('melodies')
    expect(kinds).toContain('voiceprints')
    expect(kinds).toContain('lessonProgress')

    setAppError({ error: new Error('boom'), time: Date.now() })
    render(() => <CrashModal />)
    fireEvent.click(screen.getByText('Reset App Data'))
    const question = screen.getByTestId('crash-reset-ask')

    for (const kind of kinds) {
      const said = IN_WORDS[kind]
      expect(said, `the question's words for ${kind}`).toBeDefined()
      expect(question).toHaveTextContent(said!.en)
      expect(CRASH_DE.resetLine.cases.web).toContain(said!.de)
      expect(CRASH_ES.resetLine.cases.web).toContain(said!.es)
      expect(CRASH_FR.resetLine.cases.web).toContain(said!.fr)
      expect(CRASH_IT.resetLine.cases.web).toContain(said!.it)
      expect(CRASH_HR.resetLine.cases.web).toContain(said!.hr)
      // The phone app's, which names no page it has not.
      const inTheApp = !NOT_IN_THE_APP.includes(kind)
      expect(CRASH.resetLine('app').includes(said!.en)).toBe(inTheApp)
      expect(CRASH_DE.resetLine.cases.app.includes(said!.de)).toBe(inTheApp)
      expect(CRASH_ES.resetLine.cases.app.includes(said!.es)).toBe(inTheApp)
      expect(CRASH_FR.resetLine.cases.app.includes(said!.fr)).toBe(inTheApp)
      expect(CRASH_IT.resetLine.cases.app.includes(said!.it)).toBe(inTheApp)
      expect(CRASH_HR.resetLine.cases.app.includes(said!.hr)).toBe(inTheApp)
    }
  })
})

/** The names of a database's stores. */
function storesOf(name: string): Promise<string[]> {
  return new Promise((resolve, reject) => {
    const request = globalThis.indexedDB.open(name)
    request.onsuccess = () => {
      resolve([...request.result.objectStoreNames])
      request.result.close()
    }
    request.onerror = () => reject(request.error)
  })
}

/** The stores `reset` deletes, of the databases as the app itself opens them. */
async function storesTakenBy(reset: () => Promise<void>): Promise<string[]> {
  await getLocalDatabase().getRepository('uvrSessions').findAll()
  await getCachedModel('none')
  const stores = new Map<string, string[]>()
  for (const { name } of await globalThis.indexedDB.databases())
    if (name !== undefined) stores.set(name, await storesOf(name))
  await reset()
  for (const { name } of await globalThis.indexedDB.databases())
    if (name !== undefined) stores.delete(name)
  return [...stores.values()].flat()
}

// REQ-SET-032
describe('the question before Delete Stored Songs & Database', () => {
  it('names each kind of thing in the stores it deletes, and so does its row', async () => {
    const taken = await storesTakenBy(() => resetAppData('database'))
    // Every store there is, and none on the list that is gone.
    expect(taken.sort()).toEqual(Object.values(WHAT_STORES_HOLD).flat().sort())

    render(() => <SettingsPanel />)
    fireEvent.click(screen.getByTestId('danger-zone-toggle'))
    const row = screen
      .getByTestId('danger-clear-db-btn')
      .closest('[class*="settingsRow"]')
    fireEvent.click(screen.getByTestId('danger-clear-db-btn'))
    const question = screen.getByTestId('danger-clear-db-box')

    for (const kind of Object.keys(WHAT_STORES_HOLD) as StoreHolds[]) {
      if (STORES_NOT_NAMED.includes(kind)) continue
      const said = STORES_IN_WORDS[kind]
      expect(said, `the question's words for ${kind}`).toBeDefined()
      expect(question).toHaveTextContent(said!)
      expect(row).toHaveTextContent(said!)
    }
  })
})

// REQ-SET-033, REQ-CRASH-003: what is in the account comes back at the next
// sync, but for the settings (REQ-SET-023). The crash screen's reset takes the
// melodies too, and they are never sent there.
describe('what the questions say to somebody with an account', () => {
  const COMES_BACK = 'What your account keeps comes back, except the settings.'
  const CRASH_COMES_BACK =
    "What your account keeps comes back. Settings and melodies don't."

  function settingsQuestion(): HTMLElement {
    render(() => <SettingsPanel />)
    fireEvent.click(screen.getByTestId('danger-zone-toggle'))
    fireEvent.click(screen.getByTestId('danger-clear-settings-btn'))
    return screen.getByTestId('danger-clear-settings-box')
  }

  function crashQuestion(): HTMLElement {
    setAppError({ error: new Error('boom'), time: Date.now() })
    render(() => <CrashModal />)
    fireEvent.click(screen.getByText('Reset App Data'))
    return screen.getByTestId('crash-reset-ask')
  }

  it.each([
    ['Settings', settingsQuestion, COMES_BACK],
    ['the crash screen', crashQuestion, CRASH_COMES_BACK],
  ])('%s says what comes back', (_where, open, line) => {
    signIn('google')
    expect(open()).toHaveTextContent(line)
  })

  it('is right that no melody is sent to an account', () => {
    // Written past the persisted signals, and only those are sent.
    const library = WRITES.filter(({ key }) => key === 'pitchperfect_library')
    expect(library.length).toBeGreaterThan(0)
    expect(library.map(({ by }) => by)).toEqual(library.map(() => 'setItem'))
  })

  it.each([
    ['Settings', settingsQuestion],
    ['the crash screen', crashQuestion],
  ])('%s says nothing of an account to a guest', (_where, open) => {
    signIn('anonymous')
    expect(open()).not.toHaveTextContent(/account/i)
  })

  it('says it after what goes and before what stays', () => {
    signIn('password')
    expect(settingsQuestion()).toHaveTextContent(
      `on this device. ${COMES_BACK} Separated songs`,
    )
  })

  it('has it in every language of the crash screen', () => {
    expect(CRASH.resetAccount).toBe(CRASH_COMES_BACK)
    expect(CRASH_DE.resetAccount).toMatch(/Konto.+Einstellungen.+Melodien/)
    expect(CRASH_ES.resetAccount).toMatch(/cuenta.+ajustes.+melodías/)
    expect(CRASH_FR.resetAccount).toMatch(/compte.+réglages.+mélodies/)
    expect(CRASH_IT.resetAccount).toMatch(/account.+impostazioni.+melodie/)
  })
})
