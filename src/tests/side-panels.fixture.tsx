// ============================================================
// The panels at the side of the website, state by state
// ============================================================
//
// What the sidebar holds: the panels every page has a part of, the lists the
// karaoke studio, the jam room and Studio bring with them, and the two small
// pieces a sheet ends or begins with. The English pins and the
// pseudo-language walk read the same screens.
//
// A test that uses this mocks the stores with a song in them and the pieces
// that belong to other parts (the voices, the microphone's controls, the
// calendars, the jam room's own cards, the groups' pills), so what is left is
// what a panel says itself.

import { cleanup, fireEvent, render } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { vi } from 'vitest'
import { jamNetworkPanelAvailable } from '@/components/jam/JamNetworkPanel'
import { TvSheetClose } from '@/components/mobile/TvSheetClose'
import type { KaraokePlaylistRecord, SessionGroupRecord } from '@/db/entities'
import { ActivityPanel } from '@/features/sidebar/panels/ActivityPanel'
import { CharacterPanel } from '@/features/sidebar/panels/CharacterPanel'
import { DisplayPanel } from '@/features/sidebar/panels/DisplayPanel'
import JamRoomPanel from '@/features/sidebar/panels/JamRoomPanel'
import KaraokeGroupsPanel from '@/features/sidebar/panels/KaraokeGroupsPanel'
import KaraokeQueuePanel from '@/features/sidebar/panels/KaraokeQueuePanel'
import KaraokeSetlistsPanel from '@/features/sidebar/panels/KaraokeSetlistsPanel'
import { MicPanel } from '@/features/sidebar/panels/MicPanel'
import { PlaybackSetupPanel } from '@/features/sidebar/panels/PlaybackSetupPanel'
import StudioSongsPanel from '@/features/sidebar/panels/StudioSongsPanel'
import { SidebarHostProvider } from '@/features/sidebar/sidebar-host'
import { isTvDevice } from '@/lib/device-tier'
import { EXAMPLES_GROUP_NAME } from '@/lib/example-session'
import type { JamPeer } from '@/lib/jam/types'
import type { StudioProjectSummary } from '@/lib/studio/model/types'
import { setScaleType } from '@/stores/app-store'
import { setJamExerciseMelody, setJamIsHost, setJamIsMuted, setJamPeers, setJamRoomId, setJamSong, setJamState, } from '@/stores/jam-store'
import type { QueueEntry } from '@/stores/karaoke-playlist-store'
import { activePlaylistId, currentIndex, currentSong, getPlaylist, getPlaylistsReactive, isPlaylistActive, nextSong, queue, } from '@/stores/karaoke-playlist-store'
import { resetNotifications } from '@/stores/notifications-store'
import { setCustomScales, setUiMode } from '@/stores/settings-store'
import type { StudioSongsLoan } from '@/stores/studio-songs-store'
import { lendStudioSongs } from '@/stores/studio-songs-store'
import type { UvrSession } from '@/stores/uvr-store'
import { getAllUvrSessionsReactive, getGroupsReactive, karaokeActiveGroupId, } from '@/stores/uvr-store'
import type { MelodyData } from '@/types'

const nothing = (): void => undefined

/** What a singer named, and no language turns. */
export const NAMES = [
  'Hijaz of mine',
  'Blue Moon',
  'Harbor Lights',
  'Friday night',
  'Encores',
  'Warm ups',
  'Window seat',
  'Long way home',
  'Sketch',
]

/** The day the lists are read on: a Wednesday in June. */
const TODAY = new Date(2026, 5, 17, 12)

const HOST = {
  onOctaveShift: nothing,
  onOpenScaleBuilder: nothing,
  noteList: {
    melody: () => [],
    currentNoteIndex: () => -1,
    noteResults: () => [],
    isPlaying: () => false,
  },
}

let giveBack: (() => void) | null = null

/** Puts back what a screen left behind it. Call it before and after each. */
export function clearAway(): void {
  cleanup()
  giveBack?.()
  giveBack = null
  vi.useRealTimers()
  vi.restoreAllMocks()
  for (const mocked of [
    activePlaylistId,
    currentIndex,
    currentSong,
    getAllUvrSessionsReactive,
    getGroupsReactive,
    getPlaylist,
    getPlaylistsReactive,
    isPlaylistActive,
    isTvDevice,
    jamNetworkPanelAvailable,
    karaokeActiveGroupId,
    nextSong,
    queue,
  ]) {
    vi.mocked(mocked).mockReset()
  }
  resetNotifications()
  localStorage.clear()
  setUiMode('advanced')
  setScaleType('major')
  setCustomScales({})
  setJamState('idle')
  setJamPeers([])
  setJamSong(null)
  setJamExerciseMelody(null)
  setJamIsHost(false)
  setJamIsMuted(false)
}

const panel = (draw: () => JSX.Element): HTMLElement =>
  render(() => <SidebarHostProvider host={HOST}>{draw()}</SidebarHostProvider>)
    .container

const query = (root: ParentNode, selector: string): HTMLElement => {
  const found = root.querySelector<HTMLElement>(selector)
  if (found === null) throw new Error(`nothing here is ${selector}`)
  return found
}

// ── What every page has a part of ──

const playbackSetup = (): HTMLElement => {
  // It is folded until its header is pressed.
  const drawn = panel(() => <PlaybackSetupPanel />)
  fireEvent.click(query(drawn, '[data-collapsible="sidebar-playback-open"]'))
  return drawn
}

// ── The jam room ──

const peer = (id: string, connected: boolean): JamPeer => ({
  id,
  displayName: id,
  connectionState: connected ? 'connected' : 'connecting',
  latency: 0,
  hasVideo: false,
  hasAudio: true,
})

const inRoom = (
  room: { peers?: number; host?: boolean; muted?: boolean } = {},
): HTMLElement => {
  setJamRoomId('ABCD')
  // One more is on its way in, and is not counted yet.
  setJamPeers([
    ...Array.from({ length: room.peers ?? 1 }, (_, i) => peer(`p${i}`, true)),
    peer('late', false),
  ])
  setJamIsHost(room.host ?? true)
  setJamIsMuted(room.muted ?? false)
  setJamState('active')
  return panel(() => <JamRoomPanel />)
}

// ── The karaoke studio ──

const song = (name: string | null, status: UvrSession['status']): UvrSession =>
  ({
    sessionId: `${name ?? 'nameless'}-${status}`,
    status,
    progress: 0,
    createdAt: 1,
    ...(name === null
      ? {}
      : { originalFile: { name: `${name}.mp3`, size: 1, mimeType: '' } }),
  }) as UvrSession

const library = (
  songs: UvrSession[],
  group?: Partial<SessionGroupRecord>,
): HTMLElement => {
  vi.mocked(getAllUvrSessionsReactive).mockReturnValue(songs)
  if (group !== undefined) {
    const chosen = { id: 'g', sessionIds: [], ...group } as SessionGroupRecord
    vi.mocked(getGroupsReactive).mockReturnValue([chosen])
    vi.mocked(karaokeActiveGroupId).mockReturnValue('g')
  }
  return panel(() => <KaraokeGroupsPanel />)
}

const queued = (songTitle: string): QueueEntry => ({
  sessionId: songTitle,
  songTitle,
  itemId: songTitle,
  itemKind: 'session',
})

const evening = (shown: {
  name?: string
  now?: string
  next?: string
}): HTMLElement => {
  const songs = [shown.now, shown.next].flatMap((title) =>
    title === undefined ? [] : [queued(title)],
  )
  vi.mocked(isPlaylistActive).mockReturnValue(true)
  vi.mocked(activePlaylistId).mockReturnValue('p')
  vi.mocked(getPlaylist).mockReturnValue(
    shown.name === undefined
      ? undefined
      : ({ id: 'p', name: shown.name, items: [] } as unknown as ReturnType<
          typeof getPlaylist
        >),
  )
  vi.mocked(queue).mockReturnValue(songs)
  vi.mocked(currentSong).mockReturnValue(songs[0] ?? null)
  vi.mocked(nextSong).mockReturnValue(songs[1] ?? null)
  return panel(() => <KaraokeQueuePanel />)
}

const setlist = (name: string, items: number): KaraokePlaylistRecord =>
  ({
    id: name,
    name,
    items: Array.from({ length: items }, (_, i) => ({
      id: `${i}`,
      kind: 'session',
      refId: `${i}`,
    })),
  }) as unknown as KaraokePlaylistRecord

// ── Studio ──

const daysAgo = (days: number): string =>
  new Date(TODAY.getTime() - days * 86_400_000).toISOString()

const project = (
  title: string,
  about: { seconds?: number; lanes: number; updatedAt: string },
): StudioProjectSummary => ({
  id: title,
  title,
  revision: 1,
  createdAt: daysAgo(900),
  updatedAt: about.updatedAt,
  trackCount: about.lanes,
  clipCount: about.seconds === undefined ? 0 : about.lanes,
  durationFrames: (about.seconds ?? 0) * 48_000,
})

const studio = (loan: Partial<StudioSongsLoan> = {}): HTMLElement => {
  vi.useFakeTimers({ now: TODAY, toFake: ['Date'] })
  giveBack = lendStudioSongs({
    songs: () => [
      project('Window seat', { seconds: 222, lanes: 1, updatedAt: daysAgo(0) }),
      project('Harbor Lights', {
        seconds: 95,
        lanes: 4,
        updatedAt: daysAgo(1),
      }),
      project('Long way home', {
        seconds: 3725,
        lanes: 2,
        updatedAt: daysAgo(40),
      }),
      project('Sketch', { lanes: 0, updatedAt: daysAgo(400) }),
      project('Blue Moon', { seconds: 7, lanes: 2, updatedAt: 'long ago' }),
    ],
    openId: () => 'Window seat',
    hold: () => null,
    opening: () => false,
    open: async () => {},
    canCreate: () => true,
    create: async () => {},
    ...loan,
  })
  return panel(() => <StudioSongsPanel />)
}

/** Every song that cannot be sung yet, by what its row says of it. */
const WAITING: UvrSession['status'][] = [
  'idle',
  'uploading',
  'processing',
  'finalizing',
  'error',
  'cancelled',
  'interrupted',
]

/** Every screen, by what it shows. */
export const SCREENS = {
  'Playback Setup': playbackSetup,
  'Playback Setup with a scale of one’s own': () => {
    setCustomScales({ 'Hijaz of mine': ['C', 'Db', 'E'] })
    return playbackSetup()
  },
  Display: () => panel(() => <DisplayPanel />),
  Character: () => panel(() => <CharacterPanel />),
  'the microphone': () => panel(() => <MicPanel />),
  Activity: () => panel(() => <ActivityPanel />),
  'a jam room of one': () => inRoom({ peers: 0 }),
  'a jam room of two, muted': () => inRoom({ muted: true }),
  'a jam room of three, with its numbers': () => {
    vi.mocked(jamNetworkPanelAvailable).mockReturnValue(true)
    return inRoom({ peers: 2 })
  },
  'a jam room for a guest': () => inRoom({ host: false }),
  'a jam room for a guest, with a song in it': () => {
    setJamSong({
      id: 's',
      title: 'Blue Moon',
      stems: { instrumental: '' },
      lines: [],
      notes: [],
      durationSec: 1,
      origin: 'url',
    })
    return inRoom({ host: false })
  },
  'a jam room for a guest, with a drill in it': () => {
    setJamExerciseMelody({
      id: 'm',
      name: 'Warm ups',
      bpm: 90,
      key: 'C',
      scaleType: 'major',
      items: [],
      createdAt: 1,
      updatedAt: 1,
    } satisfies MelodyData)
    return inRoom({ host: false })
  },
  'the song library with nothing in it': () => library([]),
  'the song library with nothing in a group': () =>
    library([], { name: 'Encores' }),
  'the song library': () =>
    library([
      song('Blue Moon', 'completed'),
      song(null, 'completed'),
      ...WAITING.map((status) => song('Harbor Lights', status)),
    ]),
  'a set being sung': () =>
    evening({ name: 'Friday night', now: 'Blue Moon', next: 'Encores' }),
  'a set at its last song': () =>
    evening({ name: 'Friday night', now: 'Blue Moon' }),
  'a set that has no name and no song left': () => evening({}),
  'the setlists': () => {
    vi.mocked(getPlaylistsReactive).mockReturnValue([
      setlist('Friday night', 3),
      setlist('Encores', 1),
      setlist('Warm ups', 0),
    ])
    return panel(() => <KaraokeSetlistsPanel />)
  },
  'the songs of Studio': () => studio(),
  'Close, on a television': () => {
    vi.mocked(isTvDevice).mockReturnValue(true)
    return panel(() => <TvSheetClose close={nothing} />)
  },
} satisfies Record<string, () => HTMLElement>

export type Screen = keyof typeof SCREENS

/** Names that the app saves itself, in English, and shows in the language of
 *  the page (src/lib/saved-names.ts): the group its examples go in, and that
 *  of a song which came with none. */
export const SAVED_BY_THE_APP = {
  'the group of the examples': () => library([], { name: EXAMPLES_GROUP_NAME }),
  'a song that came with no name': () => library([song('Unknown', 'error')]),
  'a set of songs that came with none': () =>
    evening({ now: 'Unknown', next: 'Unknown' }),
} satisfies Record<string, () => HTMLElement>

/** Chooses a voice in the panel of characters, as a tap does. */
export const chooseVoice = (): void => {
  fireEvent.click(query(SCREENS.Character(), '[data-testid="a-voice"]'))
}

/** The scales the list in Playback Setup offers, and what each is stored as. */
export const scaleOptions = (): (readonly [string, string | null])[] =>
  [...query(playbackSetup(), '#scale-select').querySelectorAll('option')].map(
    (option) => [option.value, option.textContent] as const,
  )

/** The scale the list shows as chosen, once it has read the singer's own. */
export const scaleShown = async (stored: string): Promise<string | null> => {
  setScaleType(stored)
  const list = query(playbackSetup(), '#scale-select') as HTMLSelectElement
  await Promise.resolve()
  return list.selectedOptions[0]?.textContent ?? null
}
