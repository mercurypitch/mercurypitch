// ============================================================
// A song's card in the pseudo-language
// ============================================================
//
// The card "Manage songs" draws for a song, in every state it has words for,
// opened in English and then turned to the pseudo-language: each word comes
// through the language layer (karaoke-song-card.messages.ts, and
// karaoke-studio.cloud.messages.ts for a song that can be finished again), so
// what still reads the same is the song's own (its file's name, its group's),
// the times, the date and a size's unit.
//
// The walk is held to every message of both modules.

import { cleanup, fireEvent, screen, waitFor } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

/** The build: the app's, with Cloud where a state says so. */
const build = vi.hoisted(() => ({ cloud: false }))
vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IS_NATIVE_BUILD: true,
  get KARAOKE_IMPORT() {
    return build.cloud
  },
}))
vi.mock('@/lib/karaoke-song-card.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const card = await importOriginal<{ KARAOKE_SONG_CARD: object }>()
  const id = 'i18n:karaoke-song-card'
  return { KARAOKE_SONG_CARD: noteAsked(id, card.KARAOKE_SONG_CARD) }
})
vi.mock('@/lib/karaoke-studio.cloud.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const cloud = await importOriginal<{ KARAOKE_STUDIO_CLOUD: object }>()
  const id = 'i18n:karaoke-studio-cloud'
  return { KARAOKE_STUDIO_CLOUD: noteAsked(id, cloud.KARAOKE_STUDIO_CLOUD) }
})

/** What the device answers: the original it kept, and whether a change lands. */
const device = vi.hoisted(() => ({
  original: null as Blob | null,
  saves: false,
}))
const answer = vi.hoisted(
  () => () =>
    device.saves
      ? Promise.resolve()
      : Promise.reject(new Error('the disk is full')),
)
vi.mock('@/db/services/uvr-service', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  getOriginalFileBlob: async () => Promise.resolve(device.original),
}))
vi.mock('@/db/services/manual-stem-service', () => ({
  setSessionStem: async () => answer(),
}))
vi.mock('@/stores/uvr-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  getGroupsReactive: () => [
    { id: 'duets', name: 'Duets', sessionIds: ['song-1'] },
  ],
  addSessionToGroup: async () => answer(),
  removeSessionFromGroup: async () => answer(),
  createGroup: async () => answer(),
  deleteUvrSession: async () => Promise.resolve(false),
}))
const notices = vi.hoisted(() => ({ said: [] as string[] }))
vi.mock('@/stores/notifications-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  showNotification: (said: string) => {
    notices.said.push(said)
  },
}))
const fingerprints = vi.hoisted(() => ({ made: false }))
vi.mock('@/lib/shazam/melody-fingerprints', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  hasStemFingerprint: () => fingerprints.made,
}))

import { setAppLocale } from '@/lib/i18n/locale'
import { deleteUvrSessionWithWarning } from '@/lib/uvr-delete'
import type { UvrSession } from '@/stores/app-store'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import { forgetAsked, neverAsked } from '@/tests/helpers/messages-asked'
import { holdsPlain, plainIn } from '@/tests/helpers/plain-letters'
import { actAsAndroidTablet } from '@/tests/helpers/tablet-navigator'
import { chooseStem, deletedSong, openGroups, openMore, part, SONG_FILE, SONG_ID, songCard, } from './song-card.fixture'

interface State {
  song?: Partial<UvrSession>
  /** A build with Cloud, which can finish a song left unfinished. */
  cloud?: boolean
  /** The original is still on the device. */
  kept?: boolean
  indexed?: boolean
  /** What is pressed once the card is there. */
  press?: (card: HTMLElement) => void
  /** Where to look, for a state the card comes to by itself. */
  settled?: string
}

const NO_STEMS: Partial<UvrSession> = { outputs: {}, stemMeta: {} }

/** Every state the card has words for, by the song and what is pressed. */
const STATES: Readonly<Record<string, State>> = {
  'a song ready to sing': {},
  'an example song': { song: { sessionId: 'karaoke-night-demo:josephine' } },
  'a song another device sent': { song: { audioQuality: 'portable-192' } },
  'a song with stems to mix, and its groups open': {
    song: { groupId: 'duets' },
    press: (card) => {
      openGroups(card)
      for (const pill of card.querySelectorAll('.stem-pill')) {
        fireEvent.click(pill)
      }
    },
  },
  'a song in no group, that Mercury Sing can find': {
    indexed: true,
    press: openMore,
  },
  'a song with no stems': { song: NO_STEMS, press: openMore },
  'a song of a size not known whole': {
    song: { stemMeta: { vocal: { size: 6 * 1024 * 1024 } } },
  },
  'a song of a size that is no whole number': {
    song: {
      stemMeta: {
        vocal: { size: 6.25 * 1024 * 1024 },
        instrumental: { size: 7 * 1024 * 1024 },
      },
    },
  },
  'a song that waits': { song: { status: 'idle' } },
  'a song on its way': { song: { status: 'processing', progress: 40 } },
  'a song nearly there': { song: { status: 'processing', progress: 95 } },
  'a song being saved': { song: { status: 'finalizing' } },
  'a song that failed': {
    cloud: true,
    song: { status: 'error', error: 'No answer from the server.' },
  },
  'a stopped song whose original is looked for': {
    cloud: true,
    song: { status: 'cancelled' },
  },
  'a stopped song that can run again': {
    cloud: true,
    kept: true,
    song: { status: 'cancelled' },
    settled: '.session-result-btn',
  },
  'a song cut off, its original gone': {
    cloud: true,
    song: { status: 'interrupted', error: 'Interrupted by a reload.' },
    settled: '.session-recovery--unavailable',
  },
  'a song cut off where nothing can finish it': {
    song: { status: 'interrupted' },
  },
  'a song about to be deleted': {
    press: () =>
      fireEvent.click(screen.getByRole('button', { name: 'Delete this song' })),
  },
}

/** The card, in English and in that state. */
async function open(state: State): Promise<HTMLElement> {
  build.cloud = state.cloud === true
  device.original = state.kept === true ? new Blob(['audio']) : null
  fingerprints.made = state.indexed === true
  const card = songCard(state.song)
  state.press?.(card)
  const { settled } = state
  if (settled !== undefined) await waitFor(() => part(card, settled))
  return card
}

/** What stays as it is: the song's own words and its id, and what the code
 *  formats. */
const made = new Date(Date.UTC(2026, 10, 3, 9, 30))
const time = made.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
const DATA = [
  SONG_FILE,
  SONG_ID,
  'Duets',
  `${made.toLocaleDateString()} ${time}`,
  ...[17, 13, 10, 6, 4].map((size) => `${size}\u00a0MB`),
  // With the pseudo-language's mark for the decimals.
  ...[17, 13].map((size) => `${size}٫25\u00a0MB`),
  '0\u00a0B',
]
const plain = (card: HTMLElement): string[] => plainIn(card, DATA)

/** Everything that raises a notice, with no change landing or with each. */
const CHANGES: Readonly<Record<string, (card: HTMLElement) => void>> = {
  'its group': (card) => {
    openGroups(card)
    fireEvent.click(part(card, '.session-group-assign-item'))
  },
  'leaving its group': (card) => {
    openGroups(card)
    fireEvent.click(part(card, '.session-group-assign-item--remove'))
  },
  'a new group': (card) => {
    openGroups(card)
    const name = part(card, '.session-group-assign-new-input')
    fireEvent.input(name, { target: { value: 'Friday' } })
    fireEvent.click(part(card, '.session-group-assign-new-btn'))
  },
  'its vocal': (card) => {
    openMore(card)
    chooseStem(card, 'vocal')
  },
  'its music': (card) => {
    openMore(card)
    chooseStem(card, 'music')
  },
}

/** The notice one change raises, its card left as it was found. */
async function noticeOf(
  change: (card: HTMLElement) => void,
  song: Partial<UvrSession> = { groupId: 'duets' },
): Promise<string> {
  notices.said = []
  change(songCard(song))
  await waitFor(() => expect(notices.said).toHaveLength(1))
  cleanup()
  return notices.said[0]
}

/** Every notice about a song: each change refused, a stem put in, a delete. */
async function everyNotice(): Promise<string[]> {
  const said: string[] = []
  device.saves = false
  for (const change of Object.values(CHANGES)) said.push(await noticeOf(change))
  device.saves = true
  for (const stem of ['its vocal', 'its music']) {
    said.push(await noticeOf(CHANGES[stem]))
    said.push(await noticeOf(CHANGES[stem], NO_STEMS))
  }
  notices.said = []
  await deleteUvrSessionWithWarning(SONG_ID)
  return [...said, ...notices.said]
}

beforeEach(() => {
  build.cloud = false
  fingerprints.made = false
})
afterEach(cleanup)

describe('a song on its card, in the pseudo-language', () => {
  it.each(Object.entries(STATES))(
    'leaves nothing in plain English of %s',
    async (_, state) => {
      const card = await open(state)
      // The sweep reads the same card in English, so it sees its words.
      expect(plain(card).length).toBeGreaterThan(5)
      setAppLocale('en-XA')
      expect(plain(card)).toEqual([])
    },
  )

  it('says what became of a change in the language of the app', async () => {
    const english = await everyNotice()
    expect(english.filter((said) => holdsPlain(said))).toHaveLength(10)
    setAppLocale('en-XA')
    const said = await everyNotice()
    expect(said).toHaveLength(10)
    expect(said.filter((line) => holdsPlain(line))).toEqual([])
  })

  it('says that a song is gone', () => {
    setAppLocale('en-XA')
    expect(plain(deletedSong())).toEqual([])
  })

  it('has come to every message, on each device', async () => {
    forgetAsked()
    const phone = (): (() => void) => () => undefined
    for (const act of [phone, actAsIpad, actAsAndroidTablet]) {
      const restore = act()
      for (const state of Object.values(STATES)) {
        await open(state)
        cleanup()
      }
      restore()
    }
    await everyNotice()
    deletedSong()
    expect(neverAsked('i18n:karaoke-song-card')).toEqual([])
    expect(neverAsked('i18n:karaoke-studio-cloud')).toEqual([])
  })
})
