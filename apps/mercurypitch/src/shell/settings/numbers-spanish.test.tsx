// ============================================================
// Settings' numbers in Spanish
// ============================================================
//
// What the takes and the songs weigh is "71,2 MB" there, the audio's rate
// "44,1 kHz". The pseudo-language's walks find a number that code writes by
// hand; here are the real screens in Spanish: Settings, the Microphone
// screen, This phone and Storage. A version ("iOS 26.0") is no number, and
// stays as the phone says it.
//
// They are walked once, before the tests: a language is loaded once in a file
// and is gone after its first test.

import type { JSX } from 'solid-js'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import type * as DeviceFactsModule from './device-facts'
import type * as LevelCheckModule from './level-check'
import type * as StorageFactsModule from './storage-facts'

const phone = vi.hoisted(() => ({
  facts: { model: 'iPhone17,3', system: 'iOS 26.0', version: '0.6.0 (380)' },
}))

vi.mock('./device-facts', async (importOriginal) => ({
  ...(await importOriginal<typeof DeviceFactsModule>()),
  deviceFacts: () => phone.facts,
  loadDeviceFacts: vi.fn(async () => phone.facts),
  audioRate: () => 44_100,
  audioSession: () => 'play-and-record',
  graphicsTier: () => 'high',
}))
vi.mock('./level-check', async (importOriginal) => ({
  ...(await importOriginal<typeof LevelCheckModule>()),
  knownInput: () => ({ label: 'iPhone Microphone' }),
  createLevelCheck: () => ({
    state: () => 'live',
    input: () => ({
      label: 'iPhone Microphone',
      sampleRate: 44_100,
      channels: 1,
    }),
    peak: () => -9,
    level: () => 0.5,
    rms: () => 0.02,
    start: vi.fn(async () => undefined),
    stop: vi.fn(),
  }),
}))
vi.mock('./storage-facts', async (importOriginal) => ({
  ...(await importOriginal<typeof StorageFactsModule>()),
  storageTotal: () => 1_271_412_345,
  loadStorageFacts: vi.fn(async () => ({
    takes: { count: 23, bytes: 1_186_000_000 },
    voiceprints: { count: 3, bytes: 1_400_000 },
    models: { bytes: 12_812_345 },
    importedSongs: { count: 7, bytes: 71_200_000 },
    cachedRooms: { bytes: 0 },
    total: 1_271_412_345,
  })),
}))

import { loadLocale } from '@/lib/i18n/copy'
import { setAppLocale } from '@/lib/i18n/locale'
import { setMicLatencyByDevice } from '@/stores/mic-latency-store'
import { englishNumbersIn } from '@/tests/helpers/english-numbers'
import { saidIn } from '@/tests/helpers/said-in'
import { renderShell } from '../render-for-test'
import { MicrophoneScreen } from './MicrophoneScreen'
import { SettingsScreen } from './SettingsScreen'
import { StorageScreen } from './StorageScreen'
import { ThisPhoneScreen } from './ThisPhoneScreen'

/** Each screen, and numbers it has to say. */
const SCREENS: Record<string, { screen: () => JSX.Element; says: string[] }> = {
  Settings: {
    screen: () => <SettingsScreen onPush={() => undefined} />,
    says: ['1,3\u00a0GB'],
  },
  'the Microphone screen': {
    screen: () => <MicrophoneScreen />,
    says: ['44,1\u00a0kHz · ', '18\u00a0ms'],
  },
  'This phone': {
    screen: () => <ThisPhoneScreen />,
    says: ['44,1\u00a0kHz'],
  },
  Storage: {
    screen: () => <StorageScreen />,
    says: [
      '1,3\u00a0GB',
      '1,2\u00a0GB',
      '1,4\u00a0MB',
      '12,8\u00a0MB',
      '71,2\u00a0MB',
      '0\u00a0MB',
    ],
  },
}

/** What each screen says, a line each, and the lines with English marks. */
const walked = new Map<string, { said: string; english: string[] }>()

beforeAll(async () => {
  setMicLatencyByDevice({ default: 18 })
  await loadLocale('es')
  setAppLocale('es')
  for (const [name, { screen }] of Object.entries(SCREENS)) {
    const view = renderShell(screen)
    await vi.waitFor(() => {
      expect(saidIn(document.body).join('\n')).toMatch(/\d/u)
    })
    walked.set(name, {
      said: saidIn(document.body).join('\n'),
      english: englishNumbersIn(document.body),
    })
    view.unmount()
  }
})

afterAll(() => {
  setAppLocale('en')
  setMicLatencyByDevice({})
})

describe("Settings' numbers in Spanish", () => {
  it.each(Object.entries(SCREENS))('are Spanish on %s', (name, { says }) => {
    const { said, english } = walked.get(name) ?? { said: '', english: [name] }
    const { system, version } = phone.facts
    expect(english.filter((line) => ![system, version].includes(line))).toEqual(
      [],
    )
    for (const number of says) expect(said).toContain(number)
  })
})
