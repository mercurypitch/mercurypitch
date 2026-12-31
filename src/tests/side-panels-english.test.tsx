// ============================================================
// The panels at the side of the website, in English
// ============================================================
//
// Every screen of side-panels.fixture.tsx, word for word: what it shows and
// what it says to a screen reader, with a singer's own names and titles as
// they are written.
//
// Written before the English moved into messages, and left as it was by the
// move.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/use-viewport', async (original) => ({
  ...(await original<object>()),
  isPhoneStage: () => false,
}))
vi.mock('@/lib/device-tier', async (original) => ({
  ...(await original<object>()),
  isTvDevice: vi.fn(() => false),
}))
vi.mock('@/stores/uvr-store', () => ({
  getAllUvrSessionsReactive: vi.fn(() => []),
  getGroupsReactive: vi.fn(() => []),
  karaokeActiveGroupId: vi.fn(() => null),
  setKaraokeActiveGroupId: vi.fn(),
}))
vi.mock('@/stores/karaoke-playlist-store', () => ({
  activePlaylistId: vi.fn(() => null),
  currentIndex: vi.fn(() => 0),
  currentSong: vi.fn(() => null),
  getPlaylist: vi.fn(() => undefined),
  getPlaylistsReactive: vi.fn(() => []),
  isPlaylistActive: vi.fn(() => false),
  nextSong: vi.fn(() => null),
  queue: vi.fn(() => []),
  startPlaylist: vi.fn(),
}))
vi.mock('@/components/SessionGroupTabs', () => ({
  SessionGroupTabs: () => null,
}))
vi.mock('@/components/CharacterIcons', () => ({
  CharacterIcons: (props: { onSelect: (name: string) => void }) => (
    <button data-testid="a-voice" onClick={() => props.onSelect('aria')} />
  ),
}))
vi.mock('@/components/MicSensitivityControls', () => ({
  MicSensitivityControls: () => null,
}))
vi.mock('@/components/StreakCalendar', () => ({ StreakCalendar: () => null }))
vi.mock('@/features/practice-intelligence/components/CalendarHeatmap', () => ({
  CalendarHeatmap: () => null,
}))
vi.mock('@/components/jam/JamNetworkPanel', () => ({
  JamNetworkPanel: () => null,
  jamNetworkPanelAvailable: vi.fn(() => false),
}))
vi.mock('@/components/jam/JamPeerList', () => ({ JamPeerList: () => null }))
vi.mock('@/components/jam/JamPickerList', () => ({ JamPickerList: () => null }))
vi.mock('@/components/jam/JamPitchDisplay', () => ({
  JamPitchDisplay: () => null,
}))
vi.mock('@/components/jam/JamRoomCode', () => ({ JamRoomCode: () => null }))
vi.mock('@/components/jam/JamSourcePicker', () => ({
  JamSourcePicker: () => null,
}))

import { notifications } from '@/stores/notifications-store'
import { saidIn } from './helpers/said-in'
import type { Screen } from './side-panels.fixture'
import { chooseVoice, clearAway, scaleOptions, scaleShown, SCREENS, } from './side-panels.fixture'

beforeEach(clearAway)
afterEach(clearAway)

const KEYS = ['C', 'G', 'D', 'A', 'E', 'B', 'F♯', 'F', 'B♭', 'E♭', 'A♭', 'D♭']
const SCALES = [
  ['major', 'Major'],
  ['natural-minor', 'Minor (Natural)'],
  ['harmonic-minor', 'Harmonic Minor'],
  ['melodic-minor', 'Melodic Minor'],
  ['dorian', 'Dorian'],
  ['mixolydian', 'Mixolydian'],
  ['phrygian', 'Phrygian'],
  ['lydian', 'Lydian'],
  ['pentatonic-major', 'Pentatonic Major'],
  ['pentatonic-minor', 'Pentatonic Minor'],
  ['blues', 'Blues'],
  ['chromatic', 'Chromatic'],
] as const

const setup = (own: string[]): string[] => [
  'Playback Setup',
  ...KEYS,
  'name: Lower octave',
  'tip: Lower octave',
  '3',
  'name: Higher octave',
  'tip: Higher octave',
  ...SCALES.map(([, name]) => name),
  ...own,
  'tip: Build custom scale',
  'Custom',
]

const room = (peers: string, ...rest: string[]): string[] => [
  'Room',
  peers,
  ...rest,
]
const HOST_PICKS = 'The host picks what the room sings.'

/** The row of a song that has to wait, under the word for what it waits on. */
const waiting = (state: string): string[] => [
  `tip: Harbor Lights: ${state}, not ready to sing yet`,
  state,
  'Harbor Lights',
]

const SAID: Record<Screen, string[]> = {
  'Playback Setup': setup([]),
  'Playback Setup with a scale of one’s own': setup([
    '─── Custom Scales ───',
    ' Hijaz of mine',
  ]),
  Display: ['Display', 'Ball', 'Playhead', 'Grid', 'Notes', 'Stats', 'Pitch'],
  Character: ['Character'],
  'the microphone': ['Mic & Sensitivity'],
  Activity: ['Activity'],
  'a jam room of one': room(
    '0 peers connected',
    'Your sound',
    'Songs and drills',
  ),
  'a jam room of two, muted': room(
    '1 peer connected',
    '(muted)',
    'Your sound',
    'Songs and drills',
  ),
  'a jam room of three, with its numbers': room(
    '2 peers connected',
    'Your sound',
    'Network diagnostics',
    'Songs and drills',
  ),
  'a jam room for a guest': room(
    '1 peer connected',
    'Your sound',
    'Songs and drills',
    `Nothing is loaded yet. ${HOST_PICKS}`,
  ),
  'a jam room for a guest, with a song in it': room(
    '1 peer connected',
    'Your sound',
    'Songs and drills',
    `Now in the room: Blue Moon. ${HOST_PICKS}`,
  ),
  'a jam room for a guest, with a drill in it': room(
    '1 peer connected',
    'Your sound',
    'Songs and drills',
    `Now in the room: Warm ups. ${HOST_PICKS}`,
  ),
  'the song library with nothing in it': [
    'Song library',
    'No songs yet. Upload one to get started.',
  ],
  'the song library with nothing in a group': [
    'Song library',
    'Nothing in Encores yet.',
  ],
  'the song library': [
    'Song library',
    'tip: Open "Blue Moon" on the stage',
    'Blue Moon',
    'tip: Open "Untitled" on the stage',
    'Untitled',
    ...waiting('idle'),
    ...waiting('uploading'),
    ...waiting('processing'),
    ...waiting('finalizing'),
    ...waiting('error'),
    ...waiting('cancelled'),
    ...waiting('interrupted'),
  ],
  'a set being sung': ['Friday night', 'Blue Moon 1 / 2', 'Next · Encores'],
  'a set at its last song': ['Friday night', 'Blue Moon 1 / 1'],
  'a set that has no name and no song left': ['Setlist', '\u2014 1 / 0'],
  'the setlists': [
    'Setlists',
    'tip: Friday night',
    'Friday night',
    '3 items',
    'name: Start playlist Friday night',
    'tip: Start "Friday night" in the studio',
    'tip: Encores',
    'Encores',
    '1 item',
    'name: Start playlist Encores',
    'tip: Start "Encores" in the studio',
    'tip: Warm ups',
    'Warm ups',
    '0 items',
    'name: Start playlist Warm ups',
    'tip: Start "Warm ups" in the studio',
  ],
  'the songs of Studio': [
    'Your songs',
    'New song',
    'name: Studio songs',
    'name: Window seat, 3:42, 1 lane, edited today',
    'tip: Window seat',
    'Window seat',
    'Today',
    '3:42',
    '1 lane',
    'Open',
    'name: Harbor Lights, 1:35, 4 lanes, edited yesterday',
    'tip: Harbor Lights',
    'Harbor Lights',
    'Yesterday',
    '1:35',
    '4 lanes',
    'name: Long way home, 1:02:05, 2 lanes, edited may 8',
    'tip: Long way home',
    'Long way home',
    'May 8',
    '1:02:05',
    '2 lanes',
    'name: Sketch, empty, No lanes, edited may 13, 2025',
    'tip: Sketch',
    'Sketch',
    'May 13, 2025',
    'Empty',
    'No lanes',
    'name: Blue Moon, 0:07, 2 lanes',
    'tip: Blue Moon',
    'Blue Moon',
    '0:07',
    '2 lanes',
  ],
  'Close, on a television': ['Close'],
}

describe('the panels at the side, in English', () => {
  it.each(Object.entries(SAID) as [Screen, string[]][])(
    'says %s as it did',
    (name, said) => {
      expect(saidIn(SCREENS[name]())).toEqual(said)
    },
  )

  it('sets the title of what the room sings in bold', () => {
    const room = SCREENS['a jam room for a guest, with a song in it']()
    expect(room.querySelector('strong')).toHaveTextContent(/^Blue Moon$/)
  })

  it('offers each scale under the value it is stored by', () => {
    expect(scaleOptions()).toEqual(SCALES)
  })

  it.each(SCALES)(
    'shows a singer who has %s stored the name %s',
    async (stored, name) => {
      expect(await scaleShown(stored)).toBe(name)
    },
  )

  it('says which voice was chosen', () => {
    chooseVoice()
    expect(notifications().map((notice) => notice.message)).toEqual([
      'Selected aria!',
    ])
  })
})
