// ============================================================
// Karaoke Playlist Store: tonight's list
// ============================================================
//
// Covers the TONIGHT-* requirements in docs/specs/karaoke-playlist.ears.md:
// songs added on the stage while one plays, with a saved playlist running and
// with none.

import { createEffect, createRoot } from 'solid-js'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { InMemoryAdapter } from './utils/in-memory-db'

const adapter = new InMemoryAdapter()
vi.mock('@/db', () => ({ getDb: async () => adapter }))

const recorded = vi.hoisted(() => ({ acts: [] as string[] }))
vi.mock('@/db/services/user-activity-service', () => ({
  recordActivity: (act: string) => {
    recorded.acts.push(act)
    return Promise.resolve()
  },
}))

/** The songs on the device, by id. A case deletes one by leaving it out. */
const device = vi.hoisted(() => ({ songs: new Map<string, string>() }))
vi.mock('@/stores/uvr-store', () => {
  const here = () =>
    [...device.songs].map(([sessionId, name]) => ({
      sessionId,
      originalFile: { name },
    }))
  return {
    getAllUvrSessions: here,
    getAllUvrSessionsReactive: here,
    getGroupsReactive: () => [
      { id: 'g1', name: 'Duets', sessionIds: ['tram', 'salt'] },
    ],
    getUvrSession: (sessionId: string) =>
      here().find((song) => song.sessionId === sessionId),
  }
})

import { setSongKeyShift, songKeyShift } from '@/stores/karaoke-key-store'
import type { KaraokeSongScore } from '@/stores/karaoke-playlist-store'
import { activePlaylistId, addItem, advance, beginCountdown, beginCurrentSong, createPlaylist, currentIndex, currentSong, deletePlaylist, enqueuePlaylist, enqueueSong, getPlaylist, getPlaylistsReactive, isPlaylistActive, madeOnStage, moveQueued, nextSong, perSongScores, phase, prev, queue, removeQueued, reportSongScore, restartPlaylist, setItemKeyShift, setQueuedSinger, startPlaylist, stopPlaylist, TONIGHT, waitingOnlyHere, } from '@/stores/karaoke-playlist-store'

const SCORE: KaraokeSongScore = {
  totalNotes: 10,
  matchedNotes: 8,
  accuracyPct: 80,
  avgCentsOff: 12,
  grade: 'B',
}

/** What somebody put on stage by hand, and sings. */
const ON_STAGE = { sessionId: 'ferry', songTitle: 'Late Ferry Home' }

/** The list as it is read: the song, and who sings it. */
const list = (): string[] =>
  queue().map(({ songTitle, singerName }) =>
    singerName === undefined ? songTitle : `${songTitle}: ${singerName}`,
  )

beforeEach(async () => {
  stopPlaylist()
  for (const pl of getPlaylistsReactive().slice()) await deletePlaylist(pl.id)
  recorded.acts = []
  device.songs = new Map([
    ['ferry', 'Late Ferry Home.mp3'],
    ['tram', 'Night Tram.mp3'],
    ['salt', 'Salt in the Radio.wav'],
    ['kite', 'Kite Season'],
  ])
  setSongKeyShift('ferry', undefined)
  setSongKeyShift('tram', undefined)
})

describe('a song added while one plays, with no playlist', () => {
  it('TONIGHT-1: makes a list around the song on stage, which plays on', () => {
    const phases: string[] = []
    const dispose = createRoot((end) => {
      createEffect(() => phases.push(phase()))
      return end
    })
    expect(enqueueSong('tram', ' Mia ', ON_STAGE)).toBe(1)
    dispose()

    expect(list()).toEqual(['Late Ferry Home', 'Night Tram: Mia'])
    expect(currentSong()?.sessionId).toBe('ferry')
    expect(nextSong()?.singerName).toBe('Mia')
    expect(activePlaylistId()).toBe(TONIGHT)
    expect(isPlaylistActive()).toBe(true)
    expect(madeOnStage()).toBe(true)
    // Never "ready": that is the card over the song, and the runner's cue to
    // put it on stage again.
    expect(phases).toEqual(['idle', 'playing'])
  })

  it('TONIGHT-2: the new song comes after it, with its singer', () => {
    enqueueSong('tram', 'Mia', ON_STAGE)
    reportSongScore(SCORE)
    advance()

    expect(phase()).toBe('ready')
    expect(currentSong()).toMatchObject({
      sessionId: 'tram',
      songTitle: 'Night Tram',
      singerName: 'Mia',
    })
    expect(madeOnStage()).toBe(false)
    expect(perSongScores()).toEqual([SCORE, null])
  })

  it('TONIGHT-3: the singer may stay empty', () => {
    enqueueSong('tram', '  ', ON_STAGE)
    expect(queue()[1]).not.toHaveProperty('singerName')
  })

  it('TONIGHT-4: a song is added as often as somebody wants to sing it', () => {
    expect(enqueueSong('tram', 'Mia', ON_STAGE)).toBe(1)
    expect(enqueueSong('tram', 'Jon', ON_STAGE)).toBe(2)
    // The one on stage too.
    expect(enqueueSong('ferry', 'Jon', ON_STAGE)).toBe(3)

    expect(list()).toEqual([
      'Late Ferry Home',
      'Night Tram: Mia',
      'Night Tram: Jon',
      'Late Ferry Home: Jon',
    ])
    expect(new Set(queue().map((entry) => entry.itemId)).size).toBe(4)
    expect(perSongScores()).toHaveLength(4)
  })

  it('TONIGHT-5: a song deleted in the meantime is not added', () => {
    device.songs.delete('tram')
    expect(enqueueSong('tram', 'Mia', ON_STAGE)).toBe(-1)
    expect(phase()).toBe('idle')
    expect(queue()).toEqual([])
  })
})

describe('a song added while a saved playlist runs', () => {
  const started = async (): Promise<string> => {
    const pl = await createPlaylist('Friday')
    await addItem(pl.id, { kind: 'session', refId: 'ferry' })
    await addItem(pl.id, { kind: 'session', refId: 'salt' })
    startPlaylist(pl.id)
    beginCountdown()
    beginCurrentSong()
    return pl.id
  }

  it('TONIGHT-6: goes to its end, and the song plays on', async () => {
    const id = await started()
    expect(enqueueSong('tram', 'Mia', ON_STAGE)).toBe(2)

    expect(list()).toEqual([
      'Late Ferry Home',
      'Salt in the Radio',
      'Night Tram: Mia',
    ])
    expect(phase()).toBe('playing')
    expect(currentIndex()).toBe(0)
    expect(activePlaylistId()).toBe(id)
    expect(madeOnStage()).toBe(false)
  })

  it('TONIGHT-7: leaves the saved playlist as it was', async () => {
    const id = await started()
    enqueueSong('tram', 'Mia', ON_STAGE)
    removeQueued(1)
    expect(getPlaylist(id)?.items.map((item) => item.refId)).toEqual([
      'ferry',
      'salt',
    ])
  })
})

describe('what waits in the list', () => {
  const three = (): void => {
    enqueueSong('tram', 'Mia', ON_STAGE)
    enqueueSong('salt', 'Jon', ON_STAGE)
    enqueueSong('kite', 'Ada', ON_STAGE)
  }

  it('TONIGHT-8: one is taken off, and the song plays on', () => {
    three()
    removeQueued(2)
    expect(list()).toEqual([
      'Late Ferry Home',
      'Night Tram: Mia',
      'Kite Season: Ada',
    ])
    expect(perSongScores()).toHaveLength(3)
    expect(phase()).toBe('playing')
  })

  it('TONIGHT-9: with the last one taken off it is as if none was added', () => {
    enqueueSong('tram', 'Mia', ON_STAGE)
    removeQueued(1)
    expect(phase()).toBe('idle')
    expect(queue()).toEqual([])
    expect(activePlaylistId()).toBeNull()
  })

  it('TONIGHT-9: but a night that has gone on keeps its scores', () => {
    three()
    reportSongScore(SCORE)
    advance()
    removeQueued(3)
    removeQueued(2)
    expect(list()).toEqual(['Late Ferry Home', 'Night Tram: Mia'])
    expect(perSongScores()[0]).toEqual(SCORE)
    expect(isPlaylistActive()).toBe(true)
  })

  it('TONIGHT-10: one moves up, or right behind the song on stage', () => {
    three()
    expect(moveQueued(3, 2)).toBe(2)
    expect(list().slice(1)).toEqual([
      'Night Tram: Mia',
      'Kite Season: Ada',
      'Salt in the Radio: Jon',
    ])
    expect(moveQueued(3, 1)).toBe(1)
    expect(list().slice(1)).toEqual([
      'Salt in the Radio: Jon',
      'Night Tram: Mia',
      'Kite Season: Ada',
    ])
  })

  it('TONIGHT-11: the song on stage and those before it stay where they are', () => {
    three()
    advance()
    const before = list()
    for (const index of [-1, 0, 1, 9]) removeQueued(index)
    expect(moveQueued(2, 1)).toBe(2)
    expect(moveQueued(1, 3)).toBe(1)
    expect(moveQueued(0, 2)).toBe(0)
    setQueuedSinger(0, 'Nobody')
    expect(list()).toEqual(before)
  })

  it('TONIGHT-12: who sings one can change', () => {
    three()
    setQueuedSinger(1, ' Jon ')
    expect(queue()[1]?.singerName).toBe('Jon')
    setQueuedSinger(1, ' ')
    expect(queue()[1]).not.toHaveProperty('singerName')
  })

  it('TONIGHT-12: and who sings the one on stage, but not one before it', () => {
    three()
    advance()
    setQueuedSinger(0, 'Ada')
    setQueuedSinger(1, 'Jon')
    expect(queue().map((song) => song.singerName)).toEqual([
      undefined,
      'Jon',
      'Jon',
      'Ada',
    ])
  })
})

describe('the last song of the night', () => {
  const nightOver = (): void => {
    enqueueSong('tram', 'Mia', ON_STAGE)
    reportSongScore(SCORE)
    advance()
    beginCurrentSong()
    reportSongScore(null)
    advance()
  }

  it('TONIGHT-13: ends in the summary', () => {
    nightOver()
    expect(phase()).toBe('summary')
    expect(perSongScores()).toEqual([SCORE, null])
  })

  it('TONIGHT-14: a song added after it is next', () => {
    nightOver()
    expect(enqueueSong('salt', 'Jon', ON_STAGE)).toBe(2)
    expect(phase()).toBe('ready')
    expect(currentSong()?.singerName).toBe('Jon')
    expect(perSongScores()).toEqual([SCORE, null, null])
  })

  it('TONIGHT-15: is no saved playlist sung to its end', () => {
    nightOver()
    expect(recorded.acts).toEqual(['song_completed', 'song_completed'])
  })

  it('a saved playlist still counts, with a song added to it', async () => {
    const pl = await createPlaylist('Friday')
    await addItem(pl.id, { kind: 'session', refId: 'ferry' })
    recorded.acts = []
    startPlaylist(pl.id)
    enqueueSong('tram', 'Mia', ON_STAGE)
    advance()
    advance()
    expect(recorded.acts).toEqual(['playlist_completed'])
  })

  it('TONIGHT-16: sung again from the start, all of it is put on stage', () => {
    nightOver()
    restartPlaylist()
    expect(phase()).toBe('ready')
    expect(currentSong()?.sessionId).toBe('ferry')
    expect(madeOnStage()).toBe(false)
  })

  it('back to the song the list was made around, it starts as any other', () => {
    enqueueSong('tram', 'Mia', ON_STAGE)
    advance()
    prev()
    expect(phase()).toBe('ready')
    expect(madeOnStage()).toBe(false)
  })
})

describe('a whole playlist added', () => {
  it('TONIGHT-17: puts its songs at the end, each with its singer and key', async () => {
    const pl = await createPlaylist('Friday')
    await addItem(pl.id, {
      kind: 'session',
      refId: 'kite',
      singerName: 'Ada',
      keyShift: -2,
    })
    await addItem(pl.id, { kind: 'group', refId: 'g1', singerName: 'Jon' })
    await addItem(pl.id, { kind: 'session', refId: 'deleted' })
    enqueueSong('salt', 'Mia', ON_STAGE)

    expect(enqueuePlaylist(pl.id, ON_STAGE)).toBe(2)
    expect(list()).toEqual([
      'Late Ferry Home',
      'Salt in the Radio: Mia',
      'Kite Season: Ada',
      'Night Tram: Jon',
      'Salt in the Radio: Jon',
    ])
    expect(queue()[2]?.keyShift).toBe(-2)
    expect(phase()).toBe('playing')
    expect(activePlaylistId()).toBe(TONIGHT)
  })

  it('with none of its songs here it adds nothing', async () => {
    const pl = await createPlaylist('Gone')
    await addItem(pl.id, { kind: 'session', refId: 'deleted' })
    expect(enqueuePlaylist(pl.id, ON_STAGE)).toBe(-1)
    expect(enqueuePlaylist('nowhere', ON_STAGE)).toBe(-1)
    expect(phase()).toBe('idle')
  })
})

describe('the key', () => {
  it('TONIGHT-18: one changed in tonight’s list is the song’s own from then on', async () => {
    enqueueSong('tram', 'Mia', ON_STAGE)
    await setItemKeyShift(TONIGHT, queue()[0]?.itemId ?? '', -3)
    expect(currentSong()?.keyShift).toBe(-3)
    expect(songKeyShift('ferry')).toBe(-3)
    expect(songKeyShift('tram')).toBeUndefined()
  })

  it('a saved playlist keeps its own, and the song does not hear of it', async () => {
    const pl = await createPlaylist('Friday')
    await addItem(pl.id, { kind: 'session', refId: 'ferry' })
    startPlaylist(pl.id)
    await setItemKeyShift(pl.id, queue()[0]?.itemId ?? '', -3)
    expect(getPlaylist(pl.id)?.items[0]?.keyShift).toBe(-3)
    expect(songKeyShift('ferry')).toBeUndefined()
  })

  it('TONIGHT-18: a song added while a saved playlist runs keeps its own', async () => {
    const pl = await createPlaylist('Friday')
    await addItem(pl.id, { kind: 'session', refId: 'ferry' })
    startPlaylist(pl.id)
    enqueueSong('salt', 'Jon', ON_STAGE)
    advance()
    await setItemKeyShift(pl.id, queue()[1]?.itemId ?? '', 3)
    expect(currentSong()?.keyShift).toBe(3)
    expect(songKeyShift('salt')).toBe(3)
    expect(getPlaylist(pl.id)?.items).toHaveLength(1)
  })
})

describe('songs that are lost with the list', () => {
  it('TONIGHT-20: are the ones that wait and are in no saved playlist', async () => {
    const pl = await createPlaylist('Friday')
    await addItem(pl.id, { kind: 'session', refId: 'ferry' })
    await addItem(pl.id, { kind: 'session', refId: 'tram' })
    startPlaylist(pl.id)
    expect(waitingOnlyHere()).toBe(0)
    enqueueSong('salt', 'Jon', ON_STAGE)
    expect(waitingOnlyHere()).toBe(1)
    advance()
    advance()
    expect(waitingOnlyHere()).toBe(0)
  })
})
