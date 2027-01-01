// ============================================================
// Party video lyrics module tests — privacy, parsing, sync, ads and alignment
// ============================================================

import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { TimedLyricLine } from '../client/video-lyrics-api'
import { alignLine, cleanVideoSearchNames, fetchVideoLyricsById, parseCustomLyrics, parseLyricsContent, searchVideoLyrics, windowAt, } from './video-lyrics'

const SAMPLE_LRC = [
  '[00:05.00]Lanterns glow along the quay',
  '[00:10.00]Footsteps echo down the pier',
  '[00:16.00]Salt air wakes the silent bay',
  '[00:22.00]Morning pulls the harbour near',
].join('\n')

const SAMPLE_PLAIN = [
  'Lanterns glow along the quay',
  '',
  'Footsteps echo down the pier',
  'Salt air wakes the silent bay',
].join('\n')

const stubJson = (body: unknown, status = 200) => {
  const fn = vi.fn(async () =>
    typeof body === 'string'
      ? new Response(body, { status })
      : Response.json(body, { status }),
  )
  vi.stubGlobal('fetch', fn)
  return fn
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('cleanVideoSearchNames and LRCLIB privacy', () => {
  it('cleans titles, adds Topic artists when needed, and ignores karaoke uploaders', () => {
    expect(
      cleanVideoSearchNames(
        'Mira Kolar - Harbour Lights (Karaoke Version HD)',
        'Sing King Karaoke',
      ),
    ).toEqual(['Mira Kolar - Harbour Lights (Karaoke Version HD)'])
    expect(
      cleanVideoSearchNames(
        'Harbour Lights (Instrumental)',
        'Mira Kolar - Topic',
      ),
    ).toEqual([
      'Mira Kolar - Harbour Lights (Instrumental)',
      'Harbour Lights (Instrumental)',
    ])
    expect(
      cleanVideoSearchNames(
        'Harbour Lights (Karaoke)',
        'Matrice Karaoke Studio',
      ),
    ).toEqual(['Harbour Lights (Karaoke)'])
  })

  it('looks up a song on older TVs lacking at, findLastIndex, flat, flatMap and matchAll', async () => {
    const saved: Array<[object, string, PropertyDescriptor | undefined]> = [
      [
        Array.prototype,
        'at',
        Object.getOwnPropertyDescriptor(Array.prototype, 'at'),
      ],
      [
        Array.prototype,
        'findLastIndex',
        Object.getOwnPropertyDescriptor(Array.prototype, 'findLastIndex'),
      ],
      [
        Array.prototype,
        'flat',
        Object.getOwnPropertyDescriptor(Array.prototype, 'flat'),
      ],
      [
        Array.prototype,
        'flatMap',
        Object.getOwnPropertyDescriptor(Array.prototype, 'flatMap'),
      ],
      [
        String.prototype,
        'matchAll',
        Object.getOwnPropertyDescriptor(String.prototype, 'matchAll'),
      ],
    ]
    try {
      for (const [proto, key] of saved) {
        delete (proto as Record<string, unknown>)[key]
      }
      vi.resetModules()
      await import('./polyfills')
      stubJson([
        {
          id: 777,
          artistName: 'Mira Kolar',
          trackName: 'Harbour Lights',
          syncedLyrics: SAMPLE_LRC,
        },
      ])
      // Single non-aside part with brackets exercises matchAll, flatMap, flat
      // and findLastIndex inside song-name's mayEndInATitle.
      const single = await searchVideoLyrics(
        'Harbour Lights (Karaoke Version)',
        'Sing King Karaoke',
      )
      expect(single.answered).toBe(true)
      expect(single.picked?.id).toBe(777)

      const paired = await searchVideoLyrics(
        'Mira Kolar - Harbour Lights (Karaoke Version)',
        'Sing King Karaoke',
      )
      expect(paired.answered).toBe(true)
      expect(paired.picked?.id).toBe(777)
    } finally {
      for (const [proto, key, desc] of saved) {
        if (desc !== undefined) Object.defineProperty(proto, key, desc)
      }
    }
  })

  it('sends only cleaned words to LRCLIB, prefers timed over plain, and skips fallback title', async () => {
    const urls: string[] = []
    const fetcher = vi.fn(async (input: string | URL) => {
      urls.push(String(input))
      return Response.json([
        {
          id: 100,
          artistName: 'Mira Kolar',
          trackName: 'Harbour Lights',
          plainLyrics: SAMPLE_PLAIN,
        },
        {
          id: 200,
          artistName: 'Mira Kolar',
          trackName: 'Harbour Lights',
          syncedLyrics: SAMPLE_LRC,
          plainLyrics: SAMPLE_PLAIN,
        },
      ])
    })
    vi.stubGlobal('fetch', fetcher)

    const outcome = await searchVideoLyrics(
      'Mira Kolar - Harbour Lights (Karaoke Version)',
      'KaraFun Karaoke',
    )
    expect(urls.length).toBeGreaterThan(0)
    for (const url of urls) {
      expect(url).toMatch(/^https:\/\/lrclib\.net\/api\/search\?q=/)
      expect(url.toLowerCase()).not.toContain('karaoke')
      expect(url.toLowerCase()).not.toContain('karafun')
    }
    expect(outcome.picked?.id).toBe(200)
    expect(outcome.picked?.content.kind).toBe('timed')

    fetcher.mockClear()
    expect((await searchVideoLyrics('YouTube video', '')).picked).toBeNull()
    expect(fetcher).not.toHaveBeenCalled()

    stubJson([
      {
        id: 300,
        artistName: 'Mira Kolar',
        trackName: 'Harbour Lights',
        plainLyrics: SAMPLE_PLAIN,
      },
    ])
    const plain = await searchVideoLyrics(
      'Mira Kolar - Harbour Lights (Instrumental)',
      'Backing Channel',
    )
    expect(plain.picked?.content).toEqual({
      kind: 'plain',
      lines: [
        'Lanterns glow along the quay',
        'Footsteps echo down the pier',
        'Salt air wakes the silent bay',
      ],
    })
  })

  it('D1: stops asking LRCLIB between findSong queries once keepGoing returns false', async () => {
    let calls = 0
    let keep = true
    const fetcher = vi.fn(async () => {
      calls += 1
      keep = false
      // Return empty so findSong would normally move on to its 2nd, 3rd, 4th queries.
      return Response.json([])
    })
    vi.stubGlobal('fetch', fetcher)

    const outcome = await searchVideoLyrics(
      'Mira Kolar - Harbour Lights Over The Old Pier (Live Acoustic)',
      'Backing Channel',
      () => keep,
    )
    expect(calls).toBe(1)
    expect(outcome.answered).toBe(false)
  })

  it('handles hostile LRCLIB payloads without throwing: non-JSON, non-list, empty, 2 MB, backwards times', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    vi.spyOn(console, 'warn').mockImplementation(() => undefined)

    stubJson('<html>502 Bad Gateway</html>', 200)
    expect(
      await searchVideoLyrics('Mira Kolar - Harbour Lights', 'Backing'),
    ).toMatchObject({ answered: false, candidates: [] })
    expect(await fetchVideoLyricsById(501)).toEqual({
      content: null,
      answered: false,
    })

    stubJson({ message: 'rate limited' })
    expect(
      await searchVideoLyrics('Mira Kolar - Harbour Lights', 'Backing'),
    ).toMatchObject({ answered: false, candidates: [] })

    const twoMb = '[00:01.00]Lanterns glow along the quay\n'.repeat(60_000)
    expect(twoMb.length).toBeGreaterThan(2 * 1024 * 1024)
    stubJson([
      { id: 10, artistName: 'Mira Kolar', trackName: 'Harbour Lights' },
      {
        id: 11,
        artistName: 'Mira Kolar',
        trackName: 'Harbour Lights',
        syncedLyrics: twoMb,
      },
      {
        id: 12,
        artistName: 'Mira Kolar',
        trackName: 'Harbour Lights',
        syncedLyrics: [
          '[00:22.00]Morning pulls the harbour near',
          '[00:05.00]Lanterns glow along the quay',
          '[00:14.00]Footsteps echo down the pier',
        ].join('\n'),
      },
    ])
    const mixed = await searchVideoLyrics(
      'Mira Kolar - Harbour Lights',
      'Backing',
    )
    expect(mixed.candidates.map((c) => c.id)).toEqual([12])
    expect(mixed.picked?.content).toEqual({
      kind: 'timed',
      lines: [
        { time: 5, text: 'Lanterns glow along the quay' },
        { time: 14, text: 'Footsteps echo down the pier' },
        { time: 22, text: 'Morning pulls the harbour near' },
      ],
    })
    expect(
      parseLyricsContent({ text: 'a'.repeat(2 * 1024 * 1024), format: 'txt' }),
    ).toBeNull()

    stubJson('Not found', 404)
    expect(await fetchVideoLyricsById(404)).toEqual({
      content: null,
      answered: true,
    })
    stubJson('Server error', 500)
    expect(await fetchVideoLyricsById(500)).toEqual({
      content: null,
      answered: false,
    })
  })
})

describe('parseLyricsContent, windowAt and alignLine', () => {
  const lines: TimedLyricLine[] = [
    { time: 10, text: 'Lanterns glow along the quay' },
    { time: 14, text: 'Footsteps echo down the pier' },
    { time: 18, text: 'Salt air wakes the silent bay' },
    { time: 22, text: 'Morning pulls the harbour near' },
    { time: 26, text: 'Bells ring out across the tide' },
  ]

  it('shows no row for a bare stamp, which marks a stretch without singing', () => {
    const withBreak =
      '[00:08.50]Lanterns glow\n[00:12.00]\n[00:40.00]Footsteps echo'
    const lines = [
      { time: 8.5, text: 'Lanterns glow' },
      { time: 40, text: 'Footsteps echo' },
    ]
    expect(parseLyricsContent({ text: withBreak, format: 'lrc' })).toEqual({
      kind: 'timed',
      lines,
    })
    expect(parseCustomLyrics(withBreak)).toEqual({ kind: 'timed', lines })
  })

  it('strips inline enhanced-LRC word stamps while preserving last-word endTime', () => {
    const enhanced =
      '[00:08.50]<00:08.50>Lanterns <00:09.10>glow\n' +
      '[00:14.00]Footsteps [00:14.50]echo'
    expect(parseLyricsContent({ text: enhanced, format: 'lrc' })).toEqual({
      kind: 'timed',
      lines: [
        { time: 8.5, text: 'Lanterns glow', endTime: 9.1 },
        { time: 14, text: 'Footsteps echo', endTime: 14.5 },
      ],
    })
    expect(parseCustomLyrics(enhanced)).toEqual({
      kind: 'timed',
      lines: [
        { time: 8.5, text: 'Lanterns glow', endTime: 9.1 },
        { time: 14, text: 'Footsteps echo', endTime: 14.5 },
      ],
    })
    expect(parseCustomLyrics(SAMPLE_PLAIN)).toEqual({
      kind: 'plain',
      lines: [
        'Lanterns glow along the quay',
        'Footsteps echo down the pier',
        'Salt air wakes the silent bay',
      ],
    })
    expect(parseCustomLyrics('   ')).toBeNull()
  })

  it('tracks intro, active window, seek, ad freeze and shift without a waiting field', () => {
    const play = (time: number, videoId = 'vid12345678', shiftMs = 0) =>
      windowAt(
        lines,
        { time, duration: 180, videoId },
        'vid12345678',
        shiftMs,
        11,
      )

    expect(play(2).window).toEqual({
      activeIndex: -1,
      prev: '',
      current: '',
      next: 'Lanterns glow along the quay',
      after: 'Footsteps echo down the pier',
    })
    expect(play(15.5).window).toEqual({
      activeIndex: 1,
      prev: 'Lanterns glow along the quay',
      current: 'Footsteps echo down the pier',
      next: 'Salt air wakes the silent bay',
      after: 'Morning pulls the harbour near',
    })
    const ad = play(25, 'adVideo9999')
    expect(ad.songTimeSec).toBe(11)
    expect(ad.window.activeIndex).toBe(0)
    expect('waiting' in ad.window).toBe(false)
    expect(play(16, 'vid12345678', 3000).window.activeIndex).toBe(0)
    expect(play(16, 'vid12345678', -5000).window.activeIndex).toBe(2)
  })

  it('aligns a tapped line 0.25 s back for videos 8 s longer or 8 s shorter on lines 1, 2 and 5', () => {
    for (const offset of [8, -8]) {
      for (const idx of [0, 1, 4]) {
        const videoAt = lines[idx].time + offset + 0.25
        const shiftMs = alignLine(lines, idx, videoAt)
        expect(shiftMs).toBe(offset * 1000)
        expect(
          windowAt(
            lines,
            { time: videoAt, duration: 180, videoId: 'vid12345678' },
            'vid12345678',
            shiftMs!,
            0,
          ).window.activeIndex,
        ).toBe(idx)
      }
    }
    expect(alignLine(lines, -1, 10)).toBeNull()
    expect(alignLine(lines, 5, 10)).toBeNull()
    expect(alignLine(lines, 1.5, 10)).toBeNull()
    expect(alignLine(lines, Number.NaN, 10)).toBeNull()
  })

  it('omits aria-live from the TV video lyrics panel markup', () => {
    const tvHtml = readFileSync(
      fileURLToPath(new URL('../public/party/tv.html', import.meta.url)),
      'utf8',
    )
    expect(tvHtml).not.toContain('aria-live')
  })
})
