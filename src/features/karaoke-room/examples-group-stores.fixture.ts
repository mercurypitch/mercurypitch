// ============================================================
// The stores behind the "Examples" group, for its copy tests
// ============================================================
//
// The app seeds its example songs in a group it names itself, and a song can
// be saved with no name of its own. These stand in for the stores that hold
// them, so that every place that draws either one draws the same few:
//
//   vi.mock('@/stores/uvr-store', async (importOriginal) => {
//     const { songStore } = await import('./examples-group-stores.fixture')
//     return songStore(await importOriginal())
//   })
//
// It imports nothing of the app's, so that it can stand in for a module the
// app imports.

const song = (sessionId: string, name?: string) => ({
  sessionId,
  status: 'completed',
  progress: 100,
  fileHash: `hash-${sessionId}`,
  createdAt: 1,
  groupId: 'examples',
  originalFile: name === undefined ? undefined : { name },
  outputs: { vocal: 'blob:v', instrumental: 'blob:i' },
  stemMeta: { vocal: { size: 10 }, instrumental: { size: 10 } },
})

/** The group the app made, as it saves it, and one the singer made. */
export const GROUPS = [
  { id: 'examples', name: 'Examples', sessionIds: ['shallow', 'nameless'] },
  { id: 'duets', name: 'Duets', sessionIds: ['shallow'] },
]
const SONGS = [song('shallow', 'Shallow'), song('nameless')]

/** A playlist with both groups in it. */
const PLAYLIST = {
  id: 'friday',
  name: 'Friday set',
  createdAt: '2026-11-03T09:30:00.000Z',
  updatedAt: '2026-11-03T09:30:00.000Z',
  items: [
    { id: 'item-1', kind: 'group', refId: 'examples' },
    { id: 'item-2', kind: 'group', refId: 'duets' },
  ],
}

/** `@/stores/uvr-store`, with these songs and groups in it. */
export const songStore = <T extends object>(actual: T): T => ({
  ...actual,
  getGroupsReactive: () => GROUPS,
  getAllUvrSessionsReactive: () => SONGS,
})

/** `@/stores/karaoke-playlist-store`, with the one playlist. */
export const playlistStore = <T extends object>(actual: T): T => ({
  ...actual,
  getPlaylistsReactive: () => [PLAYLIST],
})

/** `@/stores/sync-store`, connected to a device that has none of the songs. */
export const syncStore = <T extends object>(actual: T): T => ({
  ...actual,
  estimatePackedBytes: () => 1024,
  startSyncReceive: async () => Promise.resolve(),
  startSyncSend: async () => Promise.resolve(),
  stopSync: () => undefined,
  syncPeerLabel: () => 'The other one',
  syncRole: () => 'send',
  syncState: () => 'connected',
})
