// ============================================================
// find-song — which questions LRCLIB is asked, and what comes of it
// ============================================================

import { describe, expect, it, vi } from 'vitest'
import type { LyricsSearchMatch } from '../lrclib-record'
import type { AskLrclib } from './find-song'
import { findSong, MOST_QUESTIONS } from './find-song'

let ids = 0
const record = (artist: string, title: string): LyricsSearchMatch => ({
  id: ++ids,
  artist,
  title,
  syncedLyrics: '[00:01.00]words',
})

/** LRCLIB with these answers, and nothing for any other question. */
function lrclib(answers: Record<string, LyricsSearchMatch[] | null> = {}) {
  return vi.fn<AskLrclib>((question) =>
    Promise.resolve(question in answers ? answers[question] : []),
  )
}
const asked = (ask: ReturnType<typeof lrclib>): string[] =>
  ask.mock.calls.map(([question]) => question)

describe('finding a song by its names', () => {
  it('asks for the clean words, and stops at a sure answer', async () => {
    const cover = record('Some Choir', 'Like a Stone')
    const song = record('Audioslave', 'Like a Stone')
    const ask = lrclib({ 'Audioslave Like A Stone': [cover, song] })
    const found = await findSong(
      ['Audioslave•LikeAStoneCCKaraokeInstrumental[youaretube.com].mp3'],
      ask,
    )
    expect(asked(ask)).toEqual(['Audioslave Like A Stone'])
    expect(found).toEqual({
      matches: [song, cover],
      sure: true,
      certain: false,
      closest: null,
      query: 'Audioslave - Like a Stone',
      answered: true,
    })
  })

  it('asks at most four questions', async () => {
    const ask = lrclib()
    await findSong(
      ['Ada Lane - Groenes Land - CamelCase North Road Again.mp3'],
      ask,
    )
    expect(ask).toHaveBeenCalledTimes(MOST_QUESTIONS)
    expect(new Set(asked(ask)).size).toBe(MOST_QUESTIONS)
  })

  it.each([
    'Mama_0915550100.m4a',
    'Ana Lane(0915550100)_20240101120000.mp3',
    'Ana Lane 091 555 0100.m4a',
    'Ana Lane +385 91 555 0100.m4a',
    'Ana Lane 00385 91 555 0100.m4a',
    'Ana Lane +385 (0)91 5550-100 (2).m4a',
    'Ana Lane (555) 010-0199.m4a',
    'Ana Lane 555-010-0199.m4a',
    '+385 1 555 0100.m4a',
    'Ana_Lane_+385_91_555_0100.m4a',
    'Ana_Lane_091_555_0100.m4a',
    'Ana+Lane+091+555+0100.m4a',
    'Ana Lane 06 12 34 56 78.m4a',
    'Ana Lane 612 345 678.m4a',
    'Ana Lane 138 0013 8000_20190527101010.amr',
    'Ana Lane 98765 43210.m4a',
    'Ana Lane (11) 98765-4321.m4a',
    'Ana Lane (555)010-0199.m4a',
  ])('never sends the number in "%s"', async (file) => {
    // Every question finds something, so none is the last for that reason.
    const ask = vi.fn(() => Promise.resolve([record('Bo Reed', 'Hill')]))
    await findSong([file], ask)
    expect(ask.mock.calls.join(' ')).not.toMatch(/\d/)
  })

  it.each([
    ['Ada Lane - 1999 (2019 Remaster).mp3', '1999'],
    ['01 1999 (2019 Remaster).mp3', '1999'],
    ['01 1999 2019 Ada Lane.mp3', '1999'],
    ['Ada Lane - 867-5309.mp3', '867 5309'],
    ['Ada Lane - 1-800-273-8255.mp3', '1 800 273 8255'],
    ['Ada Lane - 1 800 273 8255.mp3', '1 800 273 8255'],
    ['Ada+Lane+-+99+Hills.mp3', '99 Hills'],
    ['Ada Lane - 24-7-365.mp3', '24 7 365'],
  ])(
    'still asks for the number that is the title of "%s"',
    async (file, title) => {
      const ask = lrclib()
      await findSong([file], ask)
      expect(asked(ask)[0]).toContain(title)
    },
  )

  it('takes a label after a dash for no title', async () => {
    const ask = lrclib()
    await findSong(['Hill - Official Video.mp3'], ask)
    expect(asked(ask)[0]).toBe('Hill')
  })

  it.each([
    '0915550100.m4a',
    '555-0100.m4a',
    '138 0013 8000_20190527101010.amr',
    '20240101_1530.m4a',
    '20240101_1530 (1).m4a',
    'Audio 20240101_1530.m4a',
  ])('asks nothing for "%s"', async (file) => {
    const ask = lrclib()
    await findSong([file], ask)
    expect(asked(ask)).toEqual([])
  })

  it('asks for a title of filler, however much the band has sung', async () => {
    const ask = lrclib({
      'Ada Lane': [record('Ada Lane', 'Ada Lane - Hill')],
      'Ada Lane Sing': [record('Ada Lane', 'Sing')],
    })
    for (const file of ['Ada Lane - Sing', 'Sing - Ada Lane (Lyrics)']) {
      const { matches, sure } = await findSong([`${file}.mp3`], ask)
      expect([file, matches[0]?.title, sure]).toEqual([file, 'Sing', true])
    }
  })

  it.each([
    // The last word may be the title's, or say what kind of file it is.
    ['Ada Lane - Love Song.mp3', 'Ada Lane Love Song'],
    ['Ada Lane - Come On Karaoke.mp3', 'Ada Lane Come On'],
    ['Ada Lane - Radio.mp3', 'Ada Lane Radio'],
    ['22 - Ada Lane.mp3', 'Ada Lane 22'],
    ['Ada Lane - 7.mp3', 'Ada Lane 7'],
    ['Ada Lane - 12:51.mp3', 'Ada Lane 12 51'],
    ['Ada Lane - Red - 06 - 22.mp3', 'Ada Lane 22'],
    ['Ada Lane - The Sea - 03 - No.mp3', 'Ada Lane No'],
    ['Ada Lane - Sea ft. Bo Reed Remix.mp3', 'Ada Lane Sea Remix'],
    ['Ada Lane - North Road 2019-03-12.mp3', 'Ada Lane North Road'],
    ['Ada Lane - North Road - 320 kbps.mp3', 'Ada Lane North Road'],
    ["Ada Lane - Sea (Ada's Version) (Lyrics).mp3", "Ada Lane Sea Ada's"],
    ['Ada Lane - The Sea - 01 - North Road.mp3', 'Ada Lane North Road'],
    ['Ada Lane - The Sea - 03 North Road.mp3', 'Ada Lane North Road'],
    ['50-ada-in-north-road-lyrics.mp3', '50 ada in north road'],
    // Eleven letters with a number in them are not always a video's id.
    ['Ada-Lane-21-Roads.mp3', 'Ada Lane 21 Roads'],
    ['Ada-Lane-Hello-1080p.mp3', 'Ada Lane Hello'],
    ['Ada Lane - Sea_320k.mp3', 'Ada Lane Sea'],
    ['Ada Lane - Sea Remix_1080p.mp3', 'Ada Lane Sea Remix'],
    ['Ghetto-Gospel-2Pac.mp3', 'Ghetto Gospel 2 Pac'],
    // Filler and numbers are titles when there is no other.
    ['505.mp3', '505'],
    ['505 (Official Video).mp3', '505'],
    ['Radio (Official Video).mp3', 'Radio'],
    ['Higher - Official Video.mp3', 'Higher'],
    ['A.D.A.mp3', 'A D A'],
    ['North Road (Remix).mp3', 'North Road Remix'],
    ['Radio.mp3', 'Radio'],
    ['On The Radio.mp3', 'On The Radio'],
    ['On And On.mp3', 'On And On'],
    ['Ada Sing.mp3', 'Ada Sing'],
    ['ADA Original Sin.mp3', 'ADA Original Sin'],
    ['Ada-Lane-North-Road-Pt-2-Lyrics.mp3', 'Ada Lane North Road Pt 2'],
    ['Ada Lane - North Road-kX3vB_9q-Zc.mp3', 'Ada Lane North Road'],
    ['Ada_Lane-Sea_Road_21.mp3', 'Ada Lane Sea Road 21'],
    [
      'Ada Lane - North Road (Official English Version).mp3',
      'Ada Lane North Road English',
    ],
    ['Ada Lane - North Road (Remix).mp3', 'Ada Lane North Road Remix'],
    ['Ada Lane - Sea (Major Reed Remix).mp3', 'Ada Lane Sea Major Reed Remix'],
    ['Ada Lane - 03 - North Road.mp3', 'Ada Lane North Road'],
    ['Ada Lane - 12 - North Road.mp3', 'Ada Lane North Road'],
    ['Ada Lane 505 lyrics.mp3', 'Ada Lane 505'],
    ['Ada Lane North Road 2 key lower.mp3', 'Ada Lane North Road'],
    ['Ada Lane North Road 320 karaoke.mp3', 'Ada Lane North Road'],
    ['Ada Lane - North Road (Part 2).mp3', 'Ada Lane North Road Part 2'],
    ['Ada Lane - North Road original key.mp3', 'Ada Lane North Road'],
    ['Ada Lane - North Road - Live.mp3', 'Ada Lane North Road'],
    ['Ada Lane - 03 North Road karaoke.mp3', 'Ada Lane North Road'],
  ])('asks first for the likeliest title in "%s"', async (file, question) => {
    const ask = lrclib()
    await findSong([file], ask)
    expect(asked(ask)[0]).toBe(question)
  })

  it('asks nothing for a name with no song in it', async () => {
    const ask = lrclib()
    const found = await findSong(['Recording (4).m4a'], ask)
    expect(ask).not.toHaveBeenCalled()
    expect(found.matches).toEqual([])
    expect(found.query).toBe('Recording (4).m4a')
  })

  it('asks nothing more of a service that did not answer', async () => {
    const ask = lrclib({ 'Ada Lane North Road': null })
    const found = await findSong(['Ada Lane - North Road.mp3'], ask)
    expect(ask).toHaveBeenCalledTimes(1)
    expect(found.matches).toEqual([])
    expect(found.answered).toBe(false)
    expect((await findSong(['North Road'], lrclib())).answered).toBe(true)
  })

  it('offers the closest song when none is it for sure', async () => {
    const ask = lrclib({
      'Enter Sandman': [
        record('Karaoke Box', 'Enter Sandman'),
        record('Metallica', 'Enter Sandman'),
      ],
    })
    const found = await findSong(['Metalica - Enter Sandman karaoke.mp3'], ask)
    expect(found).toEqual({
      matches: [],
      sure: false,
      certain: false,
      closest: { artist: 'Metallica', title: 'Enter Sandman' },
      query: 'Metalica - Enter Sandman',
      answered: true,
    })
  })

  it('keeps the title before a bit rate, and drops the album before a track', async () => {
    const field = async (file: string): Promise<string> =>
      (await findSong([file], lrclib())).query
    expect(await field('Ada Lane - North Road - 320 kbps.mp3')).toBe(
      'Ada Lane - North Road',
    )
    expect(await field('Ada Lane - The Sea - 01 - North Road.mp3')).toBe(
      'Ada Lane - North Road',
    )
  })

  it('puts on unasked only what tags and file name agree on', async () => {
    const sea = record('Ada Lane', 'Sea')
    const unasked = async (...names: string[]): Promise<boolean> => {
      const { certain } = await findSong(names, () => Promise.resolve([sea]))
      return certain
    }
    expect(await unasked('Ada Lane - Sea (Official Video).mp3')).toBe(true)
    expect(await unasked('Ada Lane - Sea', 'track-audio.mp3')).toBe(true)
    expect(
      await unasked('Ada Lane - Sea', 'Ada Lane - Tide - 01 - Sea.mp3'),
    ).toBe(true)
    expect(
      await unasked('Ada Lane - Sea', 'Ada Lane - Sea (Swedish Version).mp3'),
    ).toBe(false)
    // A file named by its title alone says as much as one with the band.
    expect(await unasked('Ada Lane - Sea', '02 Sea.mp3')).toBe(true)
    for (const other of [
      'Sea (Swedish Version)',
      '02 Sea Remix',
      'Hill',
      '505',
      'Radio',
    ]) {
      expect(await unasked('Ada Lane - Sea', `${other}.mp3`), other).toBe(false)
    }
    const two = [sea, record('Ada Lane', 'Sea (Live)')]
    const found = await findSong(['Ada Lane - Sea'], () => Promise.resolve(two))
    expect([found.sure, found.certain]).toEqual([true, false])
  })

  it('asks for the name as it stands before it gives up', async () => {
    // As LRCLIB answers: every word is in the record, and twenty at most.
    const has = (text: string): string[] => text.toLowerCase().split(/[^a-z]+/)
    const sea = Array.from({ length: 20 }, () => record('A~d~a', 'Sea'))
    const all = [...sea, record('A~d~a', 'Honey')]
    const twenty = vi.fn((question: string) =>
      Promise.resolve(
        all
          .filter(({ artist, title }) =>
            has(question).every((w) => has(`${artist} ${title}`).includes(w)),
          )
          .slice(0, 20),
      ),
    )
    const honey = await findSong(['A~d~a - Honey.mp3'], twenty)
    expect(twenty.mock.lastCall).toEqual(['A~d~a - Honey'])
    expect(honey.matches[0].title).toBe('Honey')
    // What the whole name found is listed, not the twenty of a part of it.
    all[20] = record('A~d~a', 'Honey Bees')
    const bees = await findSong(['A~d~a - Honey.mp3'], twenty)
    expect(bees.matches.map(({ title }) => title)).toEqual(['Honey Bees'])

    const ask = lrclib({
      'The Ada Lane Band': [record('The Ada Lane Band', 'Sea')],
      'The Ada Lane Band Sing': [record('The Ada Lane Band', 'Sing')],
    })
    // Its answers come before those of a part of the name.
    const sing = await findSong(['The Ada Lane Band Sing.mp3'], ask)
    expect(sing.matches.map(({ title }) => title)).toEqual(['Sing'])

    // Not once the title was found: that is a question saved.
    const other = lrclib({ 'Ada Lane Sea': [record('Bo Reed', 'Sea')] })
    await findSong(['Ada Lane - Sea [abc].mp3'], other)
    expect(asked(other)).not.toContain('Ada Lane - Sea [abc]')
    // What is in brackets is left out of it.
    await findSong(['A~d~a - Honey (Karaoke Version).mp3'], twenty)
    expect(twenty.mock.lastCall).toEqual(['A~d~a - Honey'])
    // Nor when some of its words alone found nothing: LRCLIB wants them all.
    const nothing = lrclib()
    await findSong(['Ada Lane - North Road by the Sea.mp3'], nothing)
    expect(asked(nothing)).toHaveLength(MOST_QUESTIONS)
    expect(asked(nothing)).not.toContain('Ada Lane - North Road by the Sea')
    // Nor for a recording.
    const none = lrclib()
    await findSong(['Recording (4).mp3'], none)
    expect(asked(none)).toEqual([])
  })

  it('offers the likeliest of all it was answered, not the last', async () => {
    const ask = lrclib({
      'Metalica Enter Sandman': [record('Metallica', 'Enter Sandman')],
      Metalica: [record('Metalica', 'Enter')],
    })
    const found = await findSong(['Metalica - Enter Sandman.mp3'], ask)
    expect(found.closest?.title).toBe('Enter Sandman')
  })

  it("offers the title, not the album's title song", async () => {
    const ask = lrclib({
      'Ada Lane The Long Way Home': [record('Ada Lane', 'The Long Way Home')],
      'Ada Lane Sea': [record('Ada Lane', 'Sea')],
    })
    const found = await findSong(
      ['Ada Lane - The Long Way Home - Sea.mp3'],
      ask,
    )
    expect(found.closest?.title).toBe('Sea')

    const red = lrclib({
      'Ada Lane Red': [record('Ada Lane', 'Red')],
      'Ada Lane 22': [record('Ada Lane', '22')],
    })
    const number = await findSong(['Ada Lane - Red - 22.mp3'], red)
    expect(number.sure).toBe(false)
    expect(number.closest?.title).toBe('22')
  })

  it('is not sure of a lone hit by another band', async () => {
    const cover = record('Karaoke Box', 'Enter Sandman')
    const ask = lrclib({ 'Metalica Enter Sandman': [cover] })
    const found = await findSong(['Metalica - Enter Sandman karaoke.mp3'], ask)
    expect(found.sure).toBe(false)
    expect(found.matches).toEqual([cover])
  })

  it('lists who sings it when the name is a title alone', async () => {
    const songs = [record('Oasis', 'Wonderwall'), record('Ryan', 'Wonderwall')]
    const ask = lrclib({ Wonderwall: songs })
    const found = await findSong(['Wonderwall.mp3'], ask)
    expect(ask).toHaveBeenCalledTimes(1)
    expect(found).toMatchObject({
      matches: songs,
      sure: false,
      certain: false,
      closest: null,
    })
  })

  it('goes by the tags first, and the name after', async () => {
    const song = record('Audioslave', 'Like a Stone')
    const ask = lrclib({ 'Audioslave Like a Stone': [song] })
    const names = ['Audioslave - Like a Stone', 'track01.mp3']
    expect((await findSong(names, ask)).matches).toEqual([song])

    const junk = ['Karaoke Hits - Video 12', 'Audioslave - Like a Stone.mp3']
    ask.mockClear()
    expect((await findSong(junk, ask)).sure).toBe(true)
    expect(ask.mock.calls.length).toBeLessThanOrEqual(2)
  })

  it('asks what was typed as it is, and lists whatever that finds', async () => {
    const songs = [record('Somebody', 'Else')]
    const ask = lrclib({ 'karaoke version': songs })
    const found = await findSong(['karaoke version'], ask, 'karaoke version')
    expect(found).toEqual({
      matches: songs,
      sure: false,
      certain: false,
      closest: null,
      query: 'karaoke version',
      answered: true,
    })
  })
})
