// ============================================================
// The Storage screen in English, word for word
// ============================================================
//
// The words Storage builds with values, rendered with sample values and
// held to their whole English: what is kept on a phone, an iPad and an
// Android tablet, Start fresh's question there, each clear's question for
// one and for many, the bar's name for a screen reader, and the imported
// songs' lines. Written before the English moved into messages, and left as
// it was by the move.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as AuthService from '@/db/services/auth-service'
import type * as UserService from '@/db/services/user-service'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import { confirmSettingsAlert, resetSettingsAlert } from './settings-alert'
import { SettingsAlert } from './SettingsAlert'
import type * as StorageFactsModule from './storage-facts'
import type { StorageFacts } from './storage-facts'
import { loadStorageFacts } from './storage-facts'
import { StorageScreen } from './StorageScreen'

vi.mock('@/db/services/auth-service', async (importOriginal) => ({
  ...(await importOriginal<typeof AuthService>()),
  needsSignIn: () => false,
}))
vi.mock('@/db/services/user-service', async (importOriginal) => ({
  ...(await importOriginal<typeof UserService>()),
  getAuthToken: () => null,
}))
vi.mock('@/db/services/voice-take-service', () => ({
  wipeVoiceTakes: vi.fn(),
}))
vi.mock('@/db/services/voiceprint-service', () => ({
  clearLocalVoiceprints: vi.fn(),
}))
vi.mock('./start-fresh', () => ({ startFresh: vi.fn() }))
vi.mock('./account-state', () => ({ accountSignedIn: () => false }))
vi.mock('./storage-facts', async (importOriginal) => ({
  ...(await importOriginal<typeof StorageFactsModule>()),
  loadStorageFacts: vi.fn(),
}))
const removal = vi.hoisted(() => ({ stuck: 0 }))
vi.mock('@/features/karaoke-room/karaoke-imported-songs', () => ({
  removeAllImportedSongs: vi.fn(async () => Promise.resolve(removal.stuck)),
}))

/** What an Android tablet's web view says it is: Android, and no "Mobile". */
const ANDROID_TABLET =
  'Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

function actAsAndroidTablet(): () => void {
  const agent = vi
    .spyOn(navigator, 'userAgent', 'get')
    .mockReturnValue(ANDROID_TABLET)
  return () => agent.mockRestore()
}

/** The three devices, each with what it is called in a sentence. */
const DEVICES: readonly [string, () => () => void][] = [
  ['phone', () => () => undefined],
  ['iPad', actAsIpad],
  ['tablet', actAsAndroidTablet],
]

const FACTS: StorageFacts = {
  takes: { count: 23, bytes: 186_000_000 },
  voiceprints: { count: 3, bytes: 1_400_000 },
  models: { bytes: 12_812_345 },
  cachedRooms: { bytes: 0 },
  total: 200_212_345,
}

let view: RenderedShell | null = null

function row(id: string): HTMLElement | null {
  return document.querySelector<HTMLElement>(`[data-settings-row="${id}"]`)
}

function sub(id: string): string | null | undefined {
  return row(id)?.querySelector('.mp-set-row__sub')?.textContent
}

/** The question asked, as its title, its sentence and its two answers. */
function asked(): (string | null | undefined)[] {
  const alert = document.querySelector('[role="alertdialog"]')
  return [
    alert?.querySelector('#settings-alert-title')?.textContent,
    alert?.querySelector('#settings-alert-text')?.textContent,
    ...[...(alert?.querySelectorAll('button') ?? [])].map(
      (button) => button.textContent,
    ),
  ]
}

function barName(): string | null | undefined {
  return document.querySelector('.mp-storage__bar')?.getAttribute('aria-label')
}

async function settle(): Promise<void> {
  for (let i = 0; i < 4; i += 1) {
    await new Promise((resolve) => {
      setTimeout(resolve, 0)
    })
  }
}

async function open(facts: StorageFacts): Promise<void> {
  vi.mocked(loadStorageFacts).mockResolvedValue(facts)
  view = renderShell(() => (
    <>
      <StorageScreen />
      <SettingsAlert />
    </>
  ))
  await settle()
}

function close(): void {
  view?.unmount()
  view = null
  resetSettingsAlert()
}

beforeEach(() => {
  vi.mocked(loadStorageFacts).mockReset()
  removal.stuck = 0
  resetSettingsAlert()
})

afterEach(() => {
  close()
})

describe('what Storage says of the device in hand, word for word', () => {
  for (const [noun, actAs] of DEVICES) {
    it(`says what is kept on this ${noun}, and asks before starting fresh on it`, async () => {
      const restore = actAs()
      try {
        await open({ ...FACTS, importedSongs: { count: 0, bytes: 0 } })

        expect(
          document.querySelector('.mp-storage__caption')?.textContent,
        ).toBe(`Kept by Mercury Pitch on this ${noun}`)
        expect(sub('storage-imported-songs')).toBe(`None on this ${noun}`)
        expect(sub('start-fresh')).toBe(`A new identity for this ${noun}`)

        row('start-fresh')?.click()

        expect(asked()).toEqual([
          `Start fresh on this ${noun}?`,
          `This ${noun} gets a new identity. The history made under the old one cannot be reached from this ${noun} again.`,
          'Cancel',
          'Start fresh',
        ])
      } finally {
        restore()
      }
    })

    it(`asks before the imported songs leave this ${noun}, and says which stayed`, async () => {
      const restore = actAs()
      try {
        await open({ ...FACTS, importedSongs: { count: 7, bytes: 71_200_000 } })
        const remove = (): void => {
          row('storage-imported-songs')
            ?.querySelector<HTMLButtonElement>('button')
            ?.click()
        }

        remove()
        expect(asked()).toEqual([
          'Remove 7 imported songs?',
          `Their voice and music leave this ${noun}. The originals are still in Files, and the example songs stay.`,
          'Cancel',
          'Remove',
        ])

        removal.stuck = 1
        confirmSettingsAlert()
        await settle()
        expect(
          document.querySelector('[data-testid="storage-error"]')?.textContent,
        ).toBe(`1 song could not be removed. It is still on this ${noun}.`)

        remove()
        removal.stuck = 3
        confirmSettingsAlert()
        await settle()
        expect(
          document.querySelector('[data-testid="storage-error"]')?.textContent,
        ).toBe(`3 songs could not be removed. They are still on this ${noun}.`)
      } finally {
        restore()
      }
    })
  }
})

describe("each clear's count, word for word", () => {
  it('counts one take and one voiceprint, in the row and the question', async () => {
    await open({
      ...FACTS,
      takes: { count: 1, bytes: 2_000_000 },
      voiceprints: { count: 1, bytes: 400_000 },
    })

    expect(sub('storage-voiceprints')).toBe('1 voiceprint')

    row('storage-takes')?.querySelector('button')?.click()
    expect(asked().slice(0, 1)).toEqual(['Clear 1 take?'])
    expect(asked().slice(2)).toEqual(['Cancel', 'Clear'])
    resetSettingsAlert()

    row('storage-voiceprints')?.querySelector('button')?.click()
    expect(asked().slice(0, 1)).toEqual(['Clear 1 voiceprint?'])
    expect(asked().slice(2)).toEqual(['Cancel', 'Clear'])
  })

  it('counts many takes and voiceprints, and none', async () => {
    await open(FACTS)

    expect(sub('storage-voiceprints')).toBe('3 voiceprints')

    row('storage-takes')?.querySelector('button')?.click()
    expect(asked().slice(0, 1)).toEqual(['Clear 23 takes?'])
    resetSettingsAlert()

    row('storage-voiceprints')?.querySelector('button')?.click()
    expect(asked().slice(0, 1)).toEqual(['Clear 3 voiceprints?'])
    close()

    await open({ ...FACTS, voiceprints: { count: 0, bytes: 0 } })
    expect(sub('storage-voiceprints')).toBe('0 voiceprints')
  })

  it('counts one imported song and many, in the row and the question', async () => {
    await open({ ...FACTS, importedSongs: { count: 1, bytes: 4_100_000 } })

    expect(sub('storage-imported-songs')).toBe(
      '1 song. The originals are still in Files.',
    )
    row('storage-imported-songs')?.querySelector('button')?.click()
    expect(asked().slice(0, 1)).toEqual(['Remove 1 imported song?'])
    close()

    await open({ ...FACTS, importedSongs: { count: 7, bytes: 71_200_000 } })
    expect(sub('storage-imported-songs')).toBe(
      '7 songs. The originals are still in Files.',
    )
  })
})

describe("the bar's name for a screen reader, word for word", () => {
  it('names each category with its size, and cached rooms none', async () => {
    await open(FACTS)

    expect(barName()).toBe(
      'Takes 186\u00a0MB, voiceprints 1.4\u00a0MB, models 12.8\u00a0MB, cached rooms none',
    )
  })

  it('names imported songs between the models and the cached rooms', async () => {
    await open({
      ...FACTS,
      importedSongs: { count: 7, bytes: 71_200_000 },
      cachedRooms: { bytes: 3_200_000 },
    })

    expect(barName()).toBe(
      'Takes 186\u00a0MB, voiceprints 1.4\u00a0MB, models 12.8\u00a0MB, imported songs 71.2\u00a0MB, cached rooms 3.2\u00a0MB',
    )
  })

  it('says what it could not read or size', async () => {
    await open({
      ...FACTS,
      takes: null,
      importedSongs: { count: 2, bytes: null },
    })

    expect(barName()).toBe(
      'Takes unreadable, voiceprints 1.4\u00a0MB, models 12.8\u00a0MB, imported songs of a size not known, cached rooms none',
    )
  })
})
