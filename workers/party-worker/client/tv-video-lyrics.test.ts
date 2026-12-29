// ============================================================
// Party TV video lyrics layout, measurement and controller tests
// ============================================================

import { afterEach, describe, expect, it, vi } from 'vitest'
import type { ClientMessage, PublicItem, PublicState, ServerMessage, } from '../src/protocol'
import type { VideoLyricsState } from '../src/video-lyrics'
import { computeVideoLyricsBox, MIN_YT_HEIGHT, MIN_YT_WIDTH, } from './lyrics-box'
import { fitTimedWindow, paginatePlainLines, plainPageIndex, } from './lyrics-fit'
import { createTvVideoLyrics, estimatedLineDurationSec, INTRO_LEAD_IN_MIN_GAP_SEC, LEAD_IN_MAX_SEC, LEAD_IN_MIN_GAP_SEC, lineProgressAt, nextLineLeadInAt, renderCurrentWordsHtml, renderNextLineHtml, renderVideoLyricsBody, shouldFetchVideoLyrics, } from './tv-video-lyrics'
import type { PartyVideoLyricsModule, VideoLyricsContent, VideoLyricsRecordOutcome, VideoLyricsSearchOutcome, VideoLyricsWindow, VideoPlayback, } from './video-lyrics-api'

const mkParty = (videoLyrics: VideoLyricsState): PublicState =>
  ({ videoLyrics }) as PublicState

const mkItem = (id = 'i1', videoId = 'vid12345678'): PublicItem => ({
  id,
  media: { kind: 'youtube', id: videoId },
  title: `Mira Kolar - Harbour Lights (${id})`,
  by: 'Backing',
  guestId: 'g1',
  guestName: 'Ana',
  arrival: 'here',
})
const mkTimed = (text: string): VideoLyricsContent => ({
  kind: 'timed',
  lines: [{ time: 5, text }],
})
const bodyText = (els: Map<string, Record<string, unknown>>): string =>
  String(els.get('vl-body')?.innerHTML ?? '').replace(/<[^>]+>/g, '')

function setupTv(
  over: Partial<PartyVideoLyricsModule>,
  getPlayback: () => VideoPlayback = () => ({
    time: 6,
    duration: 180,
    videoId: 'vid1',
  }),
) {
  const engine: PartyVideoLyricsModule = {
    search: vi.fn(async () => ({
      candidates: [],
      picked: null,
      query: '',
      answered: true,
    })),
    searchManual: vi.fn(async () => ({
      candidates: [],
      picked: null,
      query: '',
      answered: true,
    })),
    fetchById: vi.fn(async () => ({ content: null, answered: true })),
    windowAt: (ls, pb, _e, _s, last) => ({
      songTimeSec: pb === null ? last : pb.time,
      window: {
        activeIndex: 0,
        prev: '',
        current: ls[0]?.text ?? '',
        next: ls[1]?.text ?? '',
        after: ls[2]?.text ?? '',
      },
    }),
    alignLine: (ls, idx, t) =>
      idx >= 0 && idx < ls.length
        ? Math.round((t - ls[idx].time - 0.25) * 1000)
        : null,
    ...over,
  }
  const els = new Map<string, Record<string, unknown>>()
  for (const id of [
    'player-wrap',
    'video-lyrics',
    'hint',
    'vl-head',
    'vl-meta',
    'vl-badge',
    'vl-body',
  ]) {
    const vars = new Map<string, string>()
    els.set(id, {
      hidden: true,
      innerHTML: '',
      textContent: '',
      offsetHeight: 0,
      style: {
        width: '',
        height: '',
        marginLeft: '',
        marginTop: '',
        setProperty: (k: string, v: string) => vars.set(k, v),
        getPropertyValue: (k: string) => vars.get(k) ?? '',
      },
    })
  }
  const cls = new Set<string>()
  const box = { clientWidth: 1728, clientHeight: 897 }
  const resizeListeners: Array<() => void> = []
  vi.stubGlobal('window', {
    innerWidth: 1920,
    innerHeight: 1080,
    setTimeout: globalThis.setTimeout,
    clearTimeout: globalThis.clearTimeout,
    setInterval: globalThis.setInterval,
    clearInterval: globalThis.clearInterval,
    addEventListener: (event: string, fn: () => void) => {
      if (event === 'resize') resizeListeners.push(fn)
    },
    getComputedStyle: () => ({ marginTop: '0px', fontFamily: 'Inter' }),
    PartyVideoLyrics: engine,
  })
  vi.stubGlobal('document', {
    body: {
      classList: {
        add: (...n: string[]) => n.forEach((c) => cls.add(c)),
        remove: (...n: string[]) => n.forEach((c) => cls.delete(c)),
        toggle: (n: string, f?: boolean) =>
          f === true ? cls.add(n) : cls.delete(n),
        contains: (n: string) => cls.has(n),
      },
    },
    head: { appendChild: (s: { onload?: () => void }) => s.onload?.() },
    createElement: () => ({}),
    getElementById: (id: string) => els.get(id) ?? null,
    querySelector: () => box,
  })
  const sent: ClientMessage[] = []
  const notes: string[] = []
  const onRoom = vi.fn()
  const tv = createTvVideoLyrics(
    getPlayback,
    (m) => sent.push(m),
    (line) => notes.push(line),
    onRoom,
  )
  return { tv, els, sent, notes, resizeListeners, onRoom }
}

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('computeVideoLyricsBox and shouldFetchVideoLyrics', () => {
  it('moves beside lyrics below when queue is open, keeps beside when closed, sets plainPx 30/40/80, and hides on tiny screens', () => {
    for (const c of [
      { w: 794, h: 544, sh: 720, floor: 24, plain: 30, place: 'below' },
      { w: 1190, h: 816, sh: 1080, floor: 32, plain: 40, place: 'below' },
      { w: 2380, h: 1632, sh: 2160, floor: 64, plain: 80, place: 'below' },
      { w: 1152, h: 598, sh: 720, floor: 24, plain: 30, place: 'side' },
      { w: 1728, h: 897, sh: 1080, floor: 32, plain: 40, place: 'side' },
      { w: 3456, h: 1795, sh: 2160, floor: 64, plain: 80, place: 'side' },
    ]) {
      const box = computeVideoLyricsBox(c.w, c.h, 'side', c.sh)
      expect(box.fits).toBe(true)
      if (!box.fits) continue
      expect(box.place).toBe(c.place)
      expect(box.videoW).toBeGreaterThanOrEqual(MIN_YT_WIDTH)
      expect(box.videoH).toBeGreaterThanOrEqual(MIN_YT_HEIGHT)
      expect(box.ctxPx).toBeGreaterThanOrEqual(c.floor)
      expect(box.plainPx).toBe(c.plain)
      if (c.place === 'below') {
        expect(box.videoH + box.gap + box.lyricsH).toBeLessThanOrEqual(c.h)
      } else {
        expect(box.lyricsH).toBe(box.videoH)
        expect(box.videoW + box.gap + box.lyricsW).toBeLessThanOrEqual(c.w)
      }
    }
    expect(computeVideoLyricsBox(500, 380, 'side', 480).fits).toBe(false)
    expect(computeVideoLyricsBox(640, 340, 'below', 480).fits).toBe(false)
    expect(computeVideoLyricsBox(390, 600, 'side', 600).fits).toBe(false)
  })

  it('fits beside and below lyrics on 960x540 TV browsers and 720p browsers with chrome bars', () => {
    // 960x540 TV browser (4K TV reporting 2x/4x DPR): queue open -> below, full screen -> side.
    const q540 = computeVideoLyricsBox(595, 448, 'side', 540)
    expect(q540.fits).toBe(true)
    if (q540.fits) {
      expect(q540.place).toBe('below')
      expect(q540.floorPx).toBe(16)
      expect(q540.videoW).toBeGreaterThanOrEqual(MIN_YT_WIDTH)
      expect(q540.videoH).toBeGreaterThanOrEqual(MIN_YT_HEIGHT)
      expect(q540.videoH + q540.gap + q540.lyricsH).toBeLessThanOrEqual(448)
    }

    const fullSide540 = computeVideoLyricsBox(864, 452, 'side', 540)
    expect(fullSide540.fits).toBe(true)
    if (fullSide540.fits) {
      expect(fullSide540.place).toBe('side')
      expect(fullSide540.videoW).toBeGreaterThanOrEqual(MIN_YT_WIDTH)
      expect(fullSide540.videoH).toBeGreaterThanOrEqual(MIN_YT_HEIGHT)
      expect(fullSide540.lyricsW).toBeGreaterThanOrEqual(
        fullSide540.floorPx * 15,
      )
      expect(
        fullSide540.videoW + fullSide540.gap + fullSide540.lyricsW,
      ).toBeLessThanOrEqual(864)
    }

    // 1280x580 TV browser with top address bar: queue open -> below, full screen -> side.
    const q580 = computeVideoLyricsBox(794, 450, 'side', 580)
    expect(q580.fits).toBe(true)
    if (q580.fits) expect(q580.place).toBe('below')

    const fullSide580 = computeVideoLyricsBox(1152, 495, 'side', 580)
    expect(fullSide580.fits).toBe(true)
    if (fullSide580.fits) expect(fullSide580.place).toBe('side')
  })

  it('asks nobody anything unless video lyrics are active for a YouTube item', () => {
    const yt = mkItem()
    expect(shouldFetchVideoLyrics(undefined, yt)).toBe(false)
    expect(shouldFetchVideoLyrics({ party: 'off' }, yt)).toBe(false)
    expect(
      shouldFetchVideoLyrics({ party: 'side', song: { mode: 'off' } }, yt),
    ).toBe(false)
    expect(
      shouldFetchVideoLyrics(
        { party: 'side' },
        { ...yt, media: { kind: 'example', id: 'josephine' } },
      ),
    ).toBe(false)
    expect(shouldFetchVideoLyrics({ party: 'side' }, null)).toBe(false)
    expect(shouldFetchVideoLyrics({ party: 'side' }, yt)).toBe(true)
    expect(
      shouldFetchVideoLyrics({ party: 'off', song: { mode: 'below' } }, yt),
    ).toBe(true)
  })
})

describe('measured pagination, timed drop order and TV panel header', () => {
  const cjkMeasure = (text: string, fontPx: number): number =>
    [...text].reduce(
      (w, ch) =>
        w + (/[\u3000-\u9fff\uac00-\ud7af]/.test(ch) ? fontPx : fontPx * 0.56),
      0,
    )

  it('paginates plain text using measured width so full-width CJK lines never overflow', () => {
    const cjk = Array.from(
      { length: 8 },
      (_, i) => `夜の港に灯りが揺れて波の音が静かに響く長い一行の歌詞${i + 1}`,
    )
    const latin = Array.from(
      { length: 8 },
      (_, i) => `Lanterns glow down quiet piers ${i + 1}`,
    )
    const cjkPages = paginatePlainLines(cjk, 520, 320, 40, cjkMeasure)
    const latinPages = paginatePlainLines(latin, 520, 320, 40, cjkMeasure)
    expect(([] as string[]).concat(...cjkPages)).toEqual(cjk)
    expect(cjkPages.length).toBeGreaterThan(latinPages.length)
    for (const page of cjkPages) expect(page.length).toBeLessThanOrEqual(2)
    expect(plainPageIndex(cjkPages.length, 0, 200)).toBe(0)
    expect(plainPageIndex(cjkPages.length, 195, 200)).toBe(cjkPages.length - 1)
    const html = renderVideoLyricsBody(
      { kind: 'plain', lines: cjkPages[0]! },
      null,
      'side',
    )
    expect(html).toContain('vl-plain')
    expect(html).not.toContain('vl-current')
  })

  it('drops timed lines in order (after, prev, next) and shrinks current down to floor', () => {
    const longLine =
      'Lanterns glow along the old stone harbour wall while the silver northern ferry pulls home'
    const win: VideoLyricsWindow = {
      activeIndex: 1,
      prev: longLine,
      current: longLine,
      next: longLine,
      after: longLine,
    }
    const sizes = { curPx: 48, subPx: 38, ctxPx: 32, floorPx: 32 }
    expect(fitTimedWindow(win, 'side', 560, 900, sizes, cjkMeasure).after).toBe(
      longLine,
    )
    const noAfter = fitTimedWindow(win, 'side', 560, 700, sizes, cjkMeasure)
    expect([noAfter.after, noAfter.prev, noAfter.next]).toEqual([
      '',
      longLine,
      longLine,
    ])
    const noPrev = fitTimedWindow(win, 'side', 560, 540, sizes, cjkMeasure)
    expect([noPrev.after, noPrev.prev, noPrev.next]).toEqual(['', '', longLine])
    const onlyCur = fitTimedWindow(win, 'side', 560, 340, sizes, cjkMeasure)
    expect([
      onlyCur.after,
      onlyCur.prev,
      onlyCur.next,
      onlyCur.current,
    ]).toEqual(['', '', '', longLine])
    const shrunk = fitTimedWindow(win, 'below', 560, 200, sizes, cjkMeasure)
    expect(shrunk.next).toBe('')
    expect(shrunk.curPx).toBeLessThan(sizes.curPx)
    expect(shrunk.curPx).toBeGreaterThanOrEqual(sizes.floorPx)
  })

  it('makes a long line smaller before it gives up the next one', () => {
    const win: VideoLyricsWindow = {
      activeIndex: 1,
      prev: '',
      current: 'aaaaaaaaa aaaaaaaaa aaaaaaaaa',
      next: 'b'.repeat(8),
      after: '',
    }
    const sizes = { curPx: 48, subPx: 36, ctxPx: 32, floorPx: 32 }
    // Two rows of 48 px and one of 36 stand 172 high.
    const roomy = fitTimedWindow(win, 'below', 560, 172, sizes, cjkMeasure)
    expect([roomy.next, roomy.curPx, roomy.subPx]).toEqual([win.next, 48, 36])
    const tight = fitTimedWindow(win, 'below', 560, 160, sizes, cjkMeasure)
    expect(tight.next).toBe(win.next)
    expect(tight.curPx).toBeLessThan(48)
    expect(tight.curPx).toBeGreaterThan(tight.subPx)
    expect(tight.subPx).toBeGreaterThanOrEqual(sizes.floorPx)
    // No room for both at any size: the line being sung gets its full one back.
    const alone = fitTimedWindow(win, 'below', 560, 120, sizes, cjkMeasure)
    expect([alone.next, alone.curPx]).toEqual(['', 48])
  })

  it('shows "Words without timing" + page count for untimed lyrics', async () => {
    vi.useFakeTimers()
    const cand = {
      id: 701,
      artist: 'Mira Kolar',
      title: 'Harbour Lights',
      content: {
        kind: 'plain' as const,
        lines: Array.from(
          { length: 24 },
          (_, i) => `Lanterns glow along the harbour quay line ${i + 1}`,
        ),
      },
    }
    const { tv, els } = setupTv(
      {
        search: vi.fn(async () => ({
          candidates: [cand],
          picked: cand,
          query: 'Mira Kolar',
          answered: true,
        })),
      },
      () => ({ time: 60, duration: 200, videoId: 'vid12345678' }),
    )
    tv.follow(true, mkItem(), mkParty({ party: 'side' }))
    await vi.advanceTimersByTimeAsync(0)
    expect(els.get('vl-head')?.hidden).toBe(false)
    expect(els.get('vl-meta')?.textContent).toBe('Words without timing')
    expect(String(els.get('vl-badge')?.textContent)).toMatch(/^\d+ \/ \d+$/)
  })
})

describe('createTvVideoLyrics alignment, retries and stale guards', () => {
  it('aligns by line number with 0.25 s reaction and ignores mismatched recordId or ads', async () => {
    vi.useFakeTimers()
    const cand = {
      id: 501,
      artist: 'Mira Kolar',
      title: 'Harbour Lights',
      content: {
        kind: 'timed' as const,
        lines: [
          { time: 10, text: 'Lanterns glow along the quay' },
          { time: 14, text: 'Footsteps echo down the pier' },
        ],
      },
    }
    let playback: VideoPlayback = {
      time: 18.25,
      duration: 180,
      videoId: 'vid12345678',
    }
    const { tv, sent } = setupTv(
      {
        search: vi.fn(async () => ({
          candidates: [cand],
          picked: cand,
          query: 'Mira Kolar',
          answered: true,
        })),
      },
      () => playback,
    )
    tv.follow(true, mkItem(), mkParty({ party: 'side' }))
    await vi.advanceTimersByTimeAsync(0)

    playback = { time: 18.25, duration: 30, videoId: 'adVideo9999' }
    tv.onMessage({
      t: 'videoLyricsAlign',
      itemId: 'i1',
      recordId: 501,
      align: 0,
    })
    expect(sent).toEqual([])
    playback = { time: 18.25, duration: 180, videoId: 'vid12345678' }
    tv.onMessage({
      t: 'videoLyricsAlign',
      itemId: 'i1',
      recordId: 501,
      align: 0,
    })
    expect(sent).toEqual([
      {
        t: 'videoLyrics',
        scope: 'song',
        itemId: 'i1',
        recordId: 501,
        shiftMs: 8000,
      },
    ])
  })

  it('switches to a cached record on align, or sends recordId alone when the TV lacks it', async () => {
    vi.useFakeTimers()
    const candA = {
      id: 501,
      artist: 'Mira Kolar',
      title: 'Harbour Lights',
      content: {
        kind: 'timed' as const,
        lines: [{ time: 10, text: 'Version A line' }],
      },
    }
    const candB = {
      id: 502,
      artist: 'Mira Kolar',
      title: 'Harbour Lights (Alt)',
      content: {
        kind: 'timed' as const,
        lines: [{ time: 12, text: 'Version B line' }],
      },
    }
    const { tv, els, sent } = setupTv(
      {
        search: vi.fn(async () => ({
          candidates: [candA, candB],
          picked: null,
          query: 'Mira Kolar',
          answered: true,
        })),
      },
      () => ({ time: 18.25, duration: 180, videoId: 'vid12345678' }),
    )
    tv.follow(true, mkItem(), mkParty({ party: 'side' }))
    await vi.advanceTimersByTimeAsync(0)
    expect(els.get('video-lyrics')?.hidden).toBe(true)

    // TV holds 502 in records even though nothing was shown: shows 502 and sends shiftMs.
    tv.onMessage({
      t: 'videoLyricsAlign',
      itemId: 'i1',
      recordId: 502,
      align: 0,
    })
    expect(els.get('video-lyrics')?.hidden).toBe(false)
    expect(bodyText(els)).toContain('Version B line')
    expect(sent).toEqual([
      {
        t: 'videoLyrics',
        scope: 'song',
        itemId: 'i1',
        recordId: 502,
        shiftMs: 6000,
      },
    ])

    // TV does not hold 999: sends recordId alone so the room makes it fetch 999.
    tv.onMessage({
      t: 'videoLyricsAlign',
      itemId: 'i1',
      recordId: 999,
      align: 0,
    })
    expect(sent[1]).toEqual({
      t: 'videoLyrics',
      scope: 'song',
      itemId: 'i1',
      recordId: 999,
    })
  })

  it('lets go of a tapped timing as soon as the host moves it further', async () => {
    vi.useFakeTimers()
    const cand = {
      id: 501,
      artist: 'Mira Kolar',
      title: 'Harbour Lights',
      content: mkTimed('Lanterns glow along the quay'),
    }
    const shifts: number[] = []
    const { tv } = setupTv({
      search: vi.fn(async () => ({
        candidates: [cand],
        picked: cand,
        query: 'Mira Kolar',
        answered: true,
      })),
      windowAt: (_ls, _pb, _e, shiftMs) => {
        shifts.push(shiftMs)
        return {
          songTimeSec: 6,
          window: {
            activeIndex: 0,
            prev: '',
            current: '',
            next: '',
            after: '',
          },
        }
      },
      alignLine: () => 750,
    })
    const at = (shiftMs?: number) =>
      tv.follow(
        true,
        mkItem('i1', 'vid1'),
        mkParty({ party: 'side', song: { shiftMs } }),
      )
    at()
    await vi.advanceTimersByTimeAsync(0)
    const tap = { t: 'videoLyricsAlign', itemId: 'i1', recordId: 501, align: 0 }
    tv.onMessage(tap as ServerMessage)
    expect(shifts[shifts.length - 1]).toBe(750)
    // The room never got the tap's answer, and the host moves it on the phone.
    at(500)
    expect(shifts[shifts.length - 1]).toBe(500)
  })

  it('says once that its panel came, and once that it went', async () => {
    vi.useFakeTimers()
    const cand = {
      id: 501,
      artist: 'Mira Kolar',
      title: 'Harbour Lights',
      content: mkTimed('Lanterns glow along the quay'),
    }
    const { tv, onRoom } = setupTv({
      search: vi.fn(async () => ({
        candidates: [cand],
        picked: cand,
        query: 'Mira Kolar',
        answered: true,
      })),
    })
    tv.follow(true, mkItem(), mkParty({ party: 'off' }))
    expect(onRoom).not.toHaveBeenCalled()
    tv.follow(true, mkItem(), mkParty({ party: 'side' }))
    await vi.advanceTimersByTimeAsync(1000)
    tv.follow(true, mkItem(), mkParty({ party: 'side' }))
    expect(onRoom).toHaveBeenCalledTimes(1)
    tv.follow(true, mkItem(), mkParty({ party: 'off' }))
    tv.follow(true, mkItem(), mkParty({ party: 'off' }))
    expect(onRoom).toHaveBeenCalledTimes(2)
  })

  it('forgets the words of a song that is over', async () => {
    vi.useFakeTimers()
    const fetchById = vi.fn(async () => ({
      content: mkTimed('Lanterns glow along the quay'),
      answered: true,
    }))
    const { tv } = setupTv({ fetchById })
    const party = mkParty({ party: 'side', song: { recordId: 777 } })
    for (const id of ['i1', 'i2']) {
      tv.follow(true, mkItem(id), party)
      await vi.advanceTimersByTimeAsync(0)
      tv.follow(true, mkItem(id), party)
      await vi.advanceTimersByTimeAsync(0)
    }
    expect(fetchById).toHaveBeenCalledTimes(2)
  })

  it('retries failed search and fetchById at 5 s and 20 s then stops, never caching failures', async () => {
    vi.useFakeTimers()
    const search = vi.fn(async () => ({
      candidates: [],
      picked: null,
      query: '',
      answered: false,
    }))
    let failCount = 3
    const fetchById = vi.fn(async (id: number) =>
      id === 888 && failCount-- > 0
        ? { content: null, answered: false }
        : { content: mkTimed(`Record ${id}`), answered: true },
    )
    const { tv, els } = setupTv({ search, fetchById })
    const item = mkItem('i1', 'vid1')
    tv.follow(true, item, mkParty({ party: 'side' }))
    await vi.advanceTimersByTimeAsync(0)
    await vi.advanceTimersByTimeAsync(5000)
    await vi.advanceTimersByTimeAsync(20000)
    await vi.advanceTimersByTimeAsync(60_000)
    expect(search).toHaveBeenCalledTimes(3)

    // Host picks 888 -> fails 3 times (initial, +5 s, +20 s), stops, not cached.
    tv.follow(true, item, mkParty({ party: 'side', song: { recordId: 888 } }))
    await vi.advanceTimersByTimeAsync(0)
    await vi.advanceTimersByTimeAsync(5000)
    await vi.advanceTimersByTimeAsync(20000)
    await vi.advanceTimersByTimeAsync(60_000)
    expect(fetchById).toHaveBeenCalledTimes(3)

    // Switching away and picking 888 again fetches cleanly and succeeds.
    tv.follow(true, item, mkParty({ party: 'side', song: { recordId: 889 } }))
    await vi.advanceTimersByTimeAsync(0)
    tv.follow(true, item, mkParty({ party: 'side', song: { recordId: 888 } }))
    await vi.advanceTimersByTimeAsync(0)
    expect(bodyText(els)).toContain('Record 888')
  })

  it('logs a thrown lookup error to onNote once per song with no song title', async () => {
    vi.useFakeTimers()
    const search = vi.fn(async () => {
      throw new TypeError('part.words.findLastIndex is not a function')
    })
    const { tv, notes, resizeListeners } = setupTv({ search })
    expect(resizeListeners.length).toBe(1)

    tv.follow(true, mkItem('i1', 'vid1'), mkParty({ party: 'side' }))
    await vi.advanceTimersByTimeAsync(0)
    await vi.advanceTimersByTimeAsync(5000)
    await vi.advanceTimersByTimeAsync(20000)
    expect(search).toHaveBeenCalledTimes(3)
    expect(notes).toHaveLength(1)
    expect(notes[0]).toContain('part.words.findLastIndex is not a function')
    expect(notes[0]).not.toContain('Harbour Lights')
    expect(notes[0]).not.toContain('Mira Kolar')

    // A new song may log its own thrown error once.
    tv.follow(true, mkItem('i2', 'vid2'), mkParty({ party: 'side' }))
    await vi.advanceTimersByTimeAsync(0)
    expect(notes).toHaveLength(2)
  })

  it('ignores late search and fetchById replies arriving after the next video has begun', async () => {
    vi.useFakeTimers()
    let resolveSearch1!: (v: VideoLyricsSearchOutcome) => void
    let resolveFetch1!: (v: VideoLyricsRecordOutcome) => void
    let calls = 0
    const { tv, els } = setupTv(
      {
        search: vi.fn(() =>
          ++calls === 1
            ? new Promise<VideoLyricsSearchOutcome>((r) => {
                resolveSearch1 = r
              })
            : Promise.resolve({
                candidates: [],
                picked: null,
                query: 'i2',
                answered: true,
              }),
        ),
        fetchById: vi.fn(
          () =>
            new Promise<VideoLyricsRecordOutcome>((r) => {
              resolveFetch1 = r
            }),
        ),
      },
      () => ({ time: 6, duration: 180, videoId: 'vid2' }),
    )
    tv.follow(
      true,
      mkItem('i1', 'vid1'),
      mkParty({ party: 'side', song: { recordId: 601 } }),
    )
    await vi.advanceTimersByTimeAsync(0)
    tv.follow(true, mkItem('i2', 'vid2'), mkParty({ party: 'side' }))
    await vi.advanceTimersByTimeAsync(0)

    const stale = {
      id: 600,
      artist: 'Old',
      title: 'Video 1',
      content: mkTimed('Stale search words'),
    }
    resolveSearch1({
      candidates: [stale],
      picked: stale,
      query: 'i1',
      answered: true,
    })
    resolveFetch1({ content: mkTimed('Stale record words'), answered: true })
    await vi.advanceTimersByTimeAsync(0)
    expect(els.get('video-lyrics')?.hidden).toBe(true)
    expect(String(els.get('vl-body')?.innerHTML)).not.toContain('Stale')
  })

  it('skips re-search after Off/On, and keeps the automatic version up while a picked one loads or fails', async () => {
    vi.useFakeTimers()
    const auto = {
      id: 501,
      artist: 'Mira Kolar',
      title: 'Harbour Lights',
      content: mkTimed('Auto version line'),
    }
    const search = vi.fn(async () => {
      return {
        candidates: [auto],
        picked: auto,
        query: 'Mira Kolar',
        answered: true,
      }
    })
    let resolvePicked!: (v: VideoLyricsRecordOutcome) => void
    const fetchById = vi.fn(
      (id: number) =>
        new Promise<VideoLyricsRecordOutcome>((r) => {
          if (id === 888) resolvePicked = r
          else r({ content: null, answered: false })
        }),
    )
    const { tv, els } = setupTv({ search, fetchById })
    const item = mkItem('i1', 'vid1')

    tv.follow(true, item, mkParty({ party: 'side' }))
    await vi.advanceTimersByTimeAsync(0)
    expect(search).toHaveBeenCalledTimes(1)
    expect(bodyText(els)).toContain('Auto version line')

    // Turning Off hides the panel; turning back On
    // for the same video restores the panel without searching LRCLIB again.
    tv.follow(true, item, mkParty({ party: 'off' }))
    expect(els.get('video-lyrics')?.hidden).toBe(true)
    tv.follow(true, item, mkParty({ party: 'side' }))
    await vi.advanceTimersByTimeAsync(0)
    expect(search).toHaveBeenCalledTimes(1)
    expect(els.get('video-lyrics')?.hidden).toBe(false)
    expect(bodyText(els)).toContain('Auto version line')

    // Picking 888 while its fetch is in flight keeps auto version visible.
    tv.follow(true, item, mkParty({ party: 'side', song: { recordId: 888 } }))
    await vi.advanceTimersByTimeAsync(0)
    expect(els.get('video-lyrics')?.hidden).toBe(false)
    expect(bodyText(els)).toContain('Auto version line')

    // If 888 fails to load (answered: false or null content), auto version stays up.
    resolvePicked({ content: null, answered: true })
    await vi.advanceTimersByTimeAsync(0)
    expect(els.get('video-lyrics')?.hidden).toBe(false)
    expect(bodyText(els)).toContain('Auto version line')

    // Picking 889 whose fetch fails retries also keeps auto version up.
    tv.follow(true, item, mkParty({ party: 'side', song: { recordId: 889 } }))
    await vi.advanceTimersByTimeAsync(0)
    expect(els.get('video-lyrics')?.hidden).toBe(false)
    expect(bodyText(els)).toContain('Auto version line')

    tv.follow(true, mkItem('i2', 'vid2'), mkParty({ party: 'side' }))
  })

  const words = (id: number, text: string) => ({
    id,
    artist: 'Mira Kolar',
    title: 'Harbour Lights',
    content: mkTimed(text),
  })
  const tap = (recordId: number): ServerMessage => ({
    t: 'videoLyricsAlign',
    itemId: 'i1',
    recordId,
    align: 0,
  })

  it('asks again for a version it had given up on once the host taps a line of it', async () => {
    vi.useFakeTimers()
    let isDown = true
    const fetchById = vi.fn(async () =>
      isDown
        ? { content: null, answered: false }
        : { content: mkTimed('Record 888'), answered: true },
    )
    const { tv, els, sent } = setupTv({ fetchById })
    const item = mkItem('i1', 'vid1')
    const party = mkParty({ party: 'side', song: { recordId: 888 } })
    tv.follow(true, item, party)
    await vi.advanceTimersByTimeAsync(120_000)
    expect(fetchById).toHaveBeenCalledTimes(3)
    isDown = false
    tv.follow(true, item, party)
    await vi.advanceTimersByTimeAsync(0)
    expect(fetchById).toHaveBeenCalledTimes(3)
    tv.onMessage(tap(888))
    await vi.advanceTimersByTimeAsync(0)
    expect(bodyText(els)).toContain('Record 888')
    // Another host's version isn't replaced by a tap that came late.
    tv.onMessage(tap(501))
    expect(sent).toEqual([])
  })

  it('keeps the words that are up while the next version loads', async () => {
    vi.useFakeTimers()
    const { tv, els } = setupTv({
      search: vi.fn(async () => ({
        candidates: [words(501, 'Version A')],
        picked: null,
        query: 'Mira Kolar',
        answered: true,
      })),
      fetchById: vi.fn(() => new Promise<never>(() => undefined)),
    })
    const item = mkItem('i1', 'vid1')
    tv.follow(true, item, mkParty({ party: 'side' }))
    await vi.advanceTimersByTimeAsync(0)
    expect(els.get('video-lyrics')?.hidden).toBe(true)
    for (const recordId of [501, 888]) {
      tv.follow(true, item, mkParty({ party: 'side', song: { recordId } }))
      await vi.advanceTimersByTimeAsync(0)
      expect(els.get('video-lyrics')?.hidden).toBe(false)
      expect(bodyText(els)).toContain('Version A')
    }
  })

  it('takes no timing from a tap before the video plays', async () => {
    vi.useFakeTimers()
    const { tv, sent } = setupTv(
      {
        search: vi.fn(async () => ({
          candidates: [words(501, 'Version A')],
          picked: words(501, 'Version A'),
          query: 'Mira Kolar',
          answered: true,
        })),
      },
      () => ({ time: 0, duration: 0, videoId: '' }),
    )
    const item = mkItem('i1', 'vid1')
    tv.follow(false, item, mkParty({ party: 'side' }))
    await vi.advanceTimersByTimeAsync(0)
    tv.onMessage(tap(501))
    expect(sent).toEqual([])
    tv.follow(true, item, mkParty({ party: 'side' }))
    tv.onMessage(tap(501))
    expect(sent).toHaveLength(1)
  })

  it('logs unanswered searches and viewport no-fit diagnostics once to onNote', async () => {
    vi.useFakeTimers()
    const search = vi.fn(async () => ({
      candidates: [],
      picked: null,
      query: '',
      answered: false,
    }))
    const { tv, notes } = setupTv({ search })
    tv.follow(true, mkItem('i1', 'vid1'), mkParty({ party: 'side' }))
    await vi.advanceTimersByTimeAsync(0)
    await vi.advanceTimersByTimeAsync(5000)
    await vi.advanceTimersByTimeAsync(20000)
    expect(notes).toEqual(['video-lyrics: search unanswered'])

    // When lyrics exist on a too-small viewport, logs no-fit once per distinct geometry.
    const tiny = setupTv({
      search: vi.fn(async () => ({
        candidates: [words(501, 'Harbour Lights')],
        picked: words(501, 'Harbour Lights'),
        query: 'Harbour Lights',
        answered: true,
      })),
    })
    ;(
      window as unknown as { innerWidth: number; innerHeight: number }
    ).innerWidth = 640
    ;(
      window as unknown as { innerWidth: number; innerHeight: number }
    ).innerHeight = 480
    const stage = document.querySelector('.stage') as unknown as {
      clientWidth: number
      clientHeight: number
    }
    stage.clientWidth = 500
    stage.clientHeight = 380
    tiny.tv.follow(true, mkItem('i2', 'vid2'), mkParty({ party: 'side' }))
    await vi.advanceTimersByTimeAsync(0)
    tiny.tv.follow(true, mkItem('i2', 'vid2'), mkParty({ party: 'side' }))
    expect(tiny.notes).toEqual(['video-lyrics: no-fit 500x380/640x480/side'])
    expect(tiny.els.get('video-lyrics')?.hidden).toBe(true)
  })

  it('displays transient custom pasted LRC on TV and clears it on song change or LRCLIB pick', async () => {
    vi.useFakeTimers()
    const { tv, els, notes } = setupTv({
      parseCustom: (raw) =>
        raw.includes('[00:')
          ? { kind: 'timed', lines: [{ time: 5, text: 'Custom pasted line' }] }
          : null,
    })
    const item = mkItem('i1', 'vid1')
    tv.follow(true, item, mkParty({ party: 'side' }))
    await vi.advanceTimersByTimeAsync(0)
    expect(els.get('video-lyrics')?.hidden).toBe(true)

    tv.onMessage({
      t: 'videoLyricsCustom',
      itemId: 'i1',
      text: '[00:05.00]Custom pasted line',
    })
    await vi.advanceTimersByTimeAsync(0)
    expect(els.get('video-lyrics')?.hidden).toBe(false)
    expect(bodyText(els)).toContain('Custom pasted line')
    expect(notes).toContain('video-lyrics: custom applied (timed)')
    expect(notes.join(' ')).not.toContain('Custom pasted line')

    // Advancing to the next video wipes transient custom lyrics.
    tv.follow(true, mkItem('i2', 'vid2'), mkParty({ party: 'side' }))
    await vi.advanceTimersByTimeAsync(0)
    expect(els.get('video-lyrics')?.hidden).toBe(true)
  })

  it('computes line progress, progressive per-word highlights, and graduated side rail stops', () => {
    const lines = [
      { time: 10, text: 'When the bell begins to chime' },
      { time: 14, text: 'Reflecting on my past life' },
    ]
    expect(lineProgressAt(lines, -1, 5)).toBeNull()
    expect(lineProgressAt(lines, 0, 10)).toBe(0)
    expect(lineProgressAt(lines, 0, 11.84)).toBeCloseTo(0.5, 2)
    expect(lineProgressAt(lines, 0, 15)).toBe(1)

    const wordsHtml = renderCurrentWordsHtml('When the bell begins', 0.5)
    expect(wordsHtml.replace(/<[^>]+>/g, '')).toBe('When the bell begins')
    expect(wordsHtml).toContain('is-sung c0')
    expect(wordsHtml).toContain('is-now')
    expect(wordsHtml).toContain('is-ahead')

    const railHtml = renderVideoLyricsBody(
      { kind: 'timed', lines },
      {
        prev: 'Cold cell',
        current: 'When the bell begins',
        next: 'Past life',
        after: 'No time',
      },
      'side',
      0.5,
    )
    expect(railHtml).toContain('vl-timed is-rail')
    expect(railHtml).toContain('vl-rail-axis')
    expect(railHtml).toContain('vl-stop is-active')
    expect(railHtml).toContain('vl-stop is-next')
    expect(railHtml).toContain('vl-stop is-dim')
  })

  it('scopes the below Mercury Wave width to the active line rather than a long upcoming line', async () => {
    vi.useFakeTimers()
    const cand = {
      id: 701,
      artist: 'Test Band',
      title: 'Tempo Scope',
      content: {
        kind: 'timed' as const,
        lines: [
          { time: 5, text: 'Run' },
          {
            time: 9,
            text: 'This is a much longer second lyric line stretching across the television screen',
          },
        ],
      },
    }
    let nowSec = 6
    const { tv, els } = setupTv(
      {
        search: vi.fn(async () => ({
          candidates: [cand],
          picked: cand,
          query: 'Tempo Scope',
          answered: true,
        })),
        windowAt: (ls, pb, _e, _s, last) => {
          const t = pb === null ? last : pb.time
          const idx = t >= 9 ? 1 : 0
          return {
            songTimeSec: t,
            window: {
              activeIndex: idx,
              prev: idx > 0 ? ls[idx - 1].text : '',
              current: ls[idx]?.text ?? '',
              next: ls[idx + 1]?.text ?? '',
              after: '',
            },
          }
        },
      },
      () => ({ time: nowSec, duration: 180, videoId: 'vid12345678' }),
    )
    tv.follow(true, mkItem(), mkParty({ party: 'below' }))
    await vi.advanceTimersByTimeAsync(0)
    const panelStyle = els.get('video-lyrics')?.style as {
      getPropertyValue(k: string): string
    }
    const shortW = parseInt(
      panelStyle.getPropertyValue('--vl-wave-w') || '0',
      10,
    )
    expect(shortW).toBeGreaterThanOrEqual(200)
    expect(shortW).toBeLessThan(350)

    nowSec = 10
    await vi.advanceTimersByTimeAsync(150)
    const longW = parseInt(
      panelStyle.getPropertyValue('--vl-wave-w') || '0',
      10,
    )
    expect(longW).toBeGreaterThan(shortW + 250)
  })

  it('computes Zen-style lead-in progress for intros, mid-song gaps, long solos, and word-timed LRC', () => {
    // 1) Intro before line 0: short intro (< 1.2s) skipped, 4s intro ramps 0..1, 25s intro caps at 6s.
    expect(
      nextLineLeadInAt([{ time: 0.9, text: 'Immediate start' }], -1, 0.5),
    ).toBeNull()
    expect(INTRO_LEAD_IN_MIN_GAP_SEC).toBe(1.2)
    expect(LEAD_IN_MIN_GAP_SEC).toBe(2.5)
    expect(LEAD_IN_MAX_SEC).toBe(6)

    const shortIntro = [{ time: 4, text: 'First line' }]
    expect(nextLineLeadInAt(shortIntro, -1, 0)).toBe(0)
    expect(nextLineLeadInAt(shortIntro, -1, 2)).toBeCloseTo(0.5, 4)
    expect(nextLineLeadInAt(shortIntro, -1, 4)).toBeNull()

    const longIntro = [{ time: 25, text: 'Waiting in my cold cell' }]
    expect(nextLineLeadInAt(longIntro, -1, 10)).toBeNull()
    expect(nextLineLeadInAt(longIntro, -1, 19)).toBeCloseTo(0, 4)
    expect(nextLineLeadInAt(longIntro, -1, 22)).toBeCloseTo(0.5, 4)
    expect(nextLineLeadInAt(longIntro, -1, 25)).toBeNull()

    // 2) Continuous verse (4s between 6-word lines) has no false lead-in.
    const verse = [
      { time: 10, text: 'When the bell begins to chime' },
      { time: 14, text: 'Reflecting on my past life' },
    ]
    expect(nextLineLeadInAt(verse, 0, 12)).toBeNull()
    expect(nextLineLeadInAt(verse, 0, 13.8)).toBeNull()

    // 3) Instrumental break between lines: silent gap >= 2.5s after singing finishes.
    const breakLines = [
      { time: 10, text: 'When the bell begins to chime' },
      { time: 18, text: 'Reflecting on my past life' },
    ]
    const dur = estimatedLineDurationSec(breakLines, 0)
    expect(dur).toBeCloseTo(4.2, 2)
    expect(nextLineLeadInAt(breakLines, 0, 13)).toBeNull()
    expect(nextLineLeadInAt(breakLines, 0, 14.2)).toBeCloseTo(0, 2)
    expect(nextLineLeadInAt(breakLines, 0, 16.1)).toBeCloseTo(0.5, 2)
    expect(nextLineLeadInAt(breakLines, 0, 18)).toBeNull()

    // 4) Long solo (32s gap): caps lead-in at final 6 seconds.
    const soloLines = [
      { time: 10, text: 'Final chorus note' },
      { time: 42, text: 'Come back in here' },
    ]
    expect(nextLineLeadInAt(soloLines, 0, 30)).toBeNull()
    expect(nextLineLeadInAt(soloLines, 0, 36)).toBeCloseTo(0, 4)
    expect(nextLineLeadInAt(soloLines, 0, 39)).toBeCloseTo(0.5, 4)

    // 5) Word-timed enhanced LRC uses explicit endTime for gap start.
    const wordTimed = [
      { time: 10, text: 'One two', endTime: 12 },
      { time: 16, text: 'Next verse' },
    ]
    expect(nextLineLeadInAt(wordTimed, 0, 11.5)).toBeNull()
    expect(nextLineLeadInAt(wordTimed, 0, 12)).toBeCloseTo(0, 4)
    expect(nextLineLeadInAt(wordTimed, 0, 14)).toBeCloseTo(0.5, 4)
  })

  it('renders the Zen first-word underline bar on vl-next only while lead-in is active', () => {
    const plainNext = renderNextLineHtml('When the bell begins', null)
    expect(plainNext).not.toContain('data-lead-in-cue')
    expect(plainNext).not.toContain('vl-w-lead')

    const cuedNext = renderNextLineHtml('When the bell begins', 0.5)
    expect(cuedNext.replace(/<[^>]+>/g, '')).toBe('When the bell begins')
    expect(cuedNext).toContain('vl-next is-lead-in')
    expect(cuedNext).toContain('vl-w-lead')
    expect(cuedNext).toContain('data-lead-in-cue="true"')
    expect(cuedNext).toContain('width:50.0%')

    const sideHtml = renderVideoLyricsBody(
      { kind: 'timed', lines: [{ time: 10, text: 'First line' }] },
      { prev: '', current: '', next: 'First line', after: 'Second line' },
      'side',
      null,
      0.5,
    )
    expect(sideHtml).toContain('vl-stop is-next is-lead')
    expect(sideHtml).toContain('data-lead-in-cue="true"')
  })

  it('drives the lead-in cue live on TV during song intro and removes it on downbeat', async () => {
    vi.useFakeTimers()
    const cand = {
      id: 702,
      artist: 'Iron Band',
      title: 'Intro Test',
      content: {
        kind: 'timed' as const,
        lines: [
          { time: 10, text: 'Waiting in my cold cell' },
          { time: 20, text: 'When the bell begins to chime' },
        ],
      },
    }
    let nowSec = 7
    const { tv, els } = setupTv(
      {
        search: vi.fn(async () => ({
          candidates: [cand],
          picked: cand,
          query: 'Intro Test',
          answered: true,
        })),
        windowAt: (ls, pb, _e, _s, last) => {
          const t = pb === null ? last : pb.time
          let idx = -1
          for (let i = 0; i < ls.length && ls[i].time <= t; i += 1) idx = i
          return {
            songTimeSec: t,
            window: {
              activeIndex: idx,
              prev: idx > 0 ? ls[idx - 1].text : '',
              current: idx >= 0 ? ls[idx].text : '',
              next: ls[idx + 1]?.text ?? '',
              after: ls[idx + 2]?.text ?? '',
            },
          }
        },
      },
      () => ({ time: nowSec, duration: 180, videoId: 'vid12345678' }),
    )
    tv.follow(true, mkItem('i1', 'vid12345678'), mkParty({ party: 'below' }))
    await vi.advanceTimersByTimeAsync(0)
    // t=7s is halfway through the 6s intro window [4..10) for line 0.
    expect(String(els.get('vl-body')?.innerHTML)).toContain(
      'data-lead-in-cue="true"',
    )
    expect(String(els.get('vl-body')?.innerHTML)).toContain('width:50.0%')

    // At t=11s line 0 is singing; line 1 is 9s away (past singing end at 13.65s).
    nowSec = 11
    await vi.advanceTimersByTimeAsync(100)
    expect(String(els.get('vl-body')?.innerHTML)).not.toContain(
      'data-lead-in-cue="true"',
    )

    // At t=17s (halfway through [14..20) lead-in before line 1), cue returns.
    nowSec = 17
    await vi.advanceTimersByTimeAsync(100)
    expect(String(els.get('vl-body')?.innerHTML)).toContain(
      'data-lead-in-cue="true"',
    )
    expect(String(els.get('vl-body')?.innerHTML)).toContain('width:50.0%')
  })
})
