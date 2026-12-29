// ============================================================
// Party host phone video lyrics control tests
// ============================================================

import { afterEach, describe, expect, it, vi } from 'vitest'
import type { PublicItem, PublicState } from '../src/protocol'
import { phone } from './guest-state'
import type { VideoLyricsLookupState } from './guest-video-lyrics'
import { createHostVideoLyrics, formatShiftReadout, videoLyricsSections, videoLyricsShellHtml, } from './guest-video-lyrics'
import type { PartyVideoLyricsModule, VideoLyricsCandidate, VideoLyricsRecordOutcome, VideoLyricsSearchOutcome, } from './video-lyrics-api'

const YT_ITEM: PublicItem = {
  id: 'i1',
  media: { kind: 'youtube', id: 'vid12345678' },
  title: 'Mira Kolar - Harbour Lights (Karaoke)',
  by: 'Backing Channel',
  guestId: 'g1',
  guestName: 'Ana',
  arrival: 'here',
}
const makeState = (over: Partial<PublicState> = {}): PublicState => ({
  code: 'ABCD',
  status: 'open',
  tvOnline: true,
  tvReady: true,
  tvBehind: false,
  tvReceives: true,
  guests: [{ id: 'g1', name: 'Ana', isHost: true, online: true }],
  current: YT_ITEM,
  paused: false,
  queue: [],
  played: 0,
  history: [],
  notice: null,
  layout: { party: 'both' },
  videoLyrics: { party: 'side' },
  ...over,
})
const TIMED: VideoLyricsCandidate = {
  id: 501,
  artist: 'Mira Kolar',
  title: 'Harbour Lights',
  content: {
    kind: 'timed',
    lines: [{ time: 5, text: 'Lanterns glow along the quay' }],
  },
}
const PLAIN: VideoLyricsCandidate = {
  id: 502,
  artist: 'Mira Kolar',
  title: 'Harbour Lights (Acoustic)',
  content: { kind: 'plain', lines: ['Lanterns glow along the quay'] },
}
const makeLookup = (
  over: Partial<VideoLyricsLookupState> = {},
): VideoLyricsLookupState => ({
  phase: 'done',
  candidates: [TIMED, PLAIN],
  pickedId: 501,
  query: 'Mira Kolar - Harbour Lights',
  answered: true,
  ...over,
})

function setupHost(over: Partial<PartyVideoLyricsModule>) {
  const els = new Map<string, Record<string, unknown>>()
  for (const id of [
    'now-video-lyrics',
    'vl-mode-host',
    'vl-status',
    'vl-tools',
    'vl-fold-timing',
    'vl-timing-val',
    'vl-align-host',
    'vl-shift-host',
    'vl-fold-other',
    'vl-versions-body',
    'vl-query',
    'vl-fold-paste',
    'vl-custom-text',
    'vl-custom-status',
    'vl-timing-cta',
    'vl-other-cta',
  ]) {
    els.set(id, {
      hidden: false,
      open: false,
      value: '',
      className: '',
      innerHTML: '',
      textContent: '',
      addEventListener: () => undefined,
    })
  }
  vi.stubGlobal('window', {
    PartyVideoLyrics: {
      search: vi.fn(async () => ({
        candidates: [TIMED],
        picked: TIMED,
        query: 'Mira Kolar',
        answered: true,
      })),
      searchManual: vi.fn(async () => ({
        candidates: [],
        picked: null,
        query: '',
        answered: true,
      })),
      fetchById: vi.fn(async () => ({ content: null, answered: true })),
      windowAt: vi.fn(),
      alignLine: vi.fn(),
      ...over,
    },
    setTimeout: globalThis.setTimeout,
    clearTimeout: globalThis.clearTimeout,
  })
  vi.stubGlobal('document', {
    activeElement: null,
    head: { appendChild: (s: { onload?: () => void }) => s.onload?.() },
    createElement: () => ({}),
    getElementById: (id: string) => els.get(id) ?? null,
  })
  const sent: unknown[] = []
  phone.send = (m) => (sent.push(m), true)
  phone.guestId = 'g1'
  const host = createHostVideoLyrics()
  host.bind(() => {
    if (phone.party !== null) host.render(phone.party)
  })
  return { host, els, sent }
}

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  phone.party = null
  phone.guestId = null
  phone.api = ''
})

describe('host phone video lyrics controls', () => {
  it('uses one "Lyrics on the TV" switch, two folds, shared override line and line-tap timing', () => {
    expect([
      formatShiftReadout(0),
      formatShiftReadout(1500),
      formatShiftReadout(-500),
    ]).toEqual(['On time', '+1.5 s', '-0.5 s'])

    const shell = videoLyricsShellHtml()
    for (const id of [
      'vl-fold-timing',
      'vl-fold-other',
      'vl-align-host',
      'vl-shift-host',
    ]) {
      expect(shell).toContain(`id="${id}"`)
    }
    expect(shell).not.toContain('vl-fold-versions')
    expect(shell).not.toContain('vl-fold-search')

    const override = videoLyricsSections(
      makeState({
        videoLyrics: { party: 'off', song: { mode: 'side', shiftMs: 1500 } },
      }),
      YT_ITEM,
      makeLookup(),
    )
    expect(override.modeHtml).toContain('Lyrics on the TV')
    expect(override.modeHtml).toContain('This song only')
    expect(override.modeHtml).toContain(
      '<button type="button" class="link" data-act="vl-party-mode" data-mode="side">Keep for every song</button>',
    )
    expect(override.statusHtml).toBe('')
    expect(override.timingValue).toBe('+1.5 s')
    expect(override.alignHtml).toContain('Tap the line being sung')
    expect(override.alignHtml).toContain(
      'data-act="vl-align" data-id="i1" data-record-id="501" data-line="0"',
    )
    expect(override.alignHtml).not.toContain('Line starts now')
    expect(override.shiftHtml).toContain(
      'data-act="vl-shift" data-id="i1" data-record-id="501" data-delta="-500"',
    )
    expect(override.shiftHtml).toContain(
      'data-act="vl-shift" data-id="i1" data-record-id="501" data-delta="500"',
    )
    expect(override.shiftHtml).toContain(
      'data-act="vl-reset" data-id="i1" data-record-id="501"',
    )
    expect(override.versionsHtml).toContain(
      'data-act="vl-pick" data-id="i1" data-record-id="501"',
    )
    expect(override.versionsHtml).not.toContain('Lanterns glow along the quay')
    expect(
      videoLyricsSections(
        makeState({ videoLyrics: { party: 'side' } }),
        YT_ITEM,
        makeLookup(),
      ).modeHtml,
    ).not.toContain('This song only')
  })

  it('shows status only for loading, not found, or LRCLIB failure with Try again, and hides folds when Off', () => {
    expect(
      videoLyricsSections(
        makeState({ videoLyrics: { party: 'off' } }),
        YT_ITEM,
        makeLookup(),
      ).off,
    ).toBe(true)
    expect(
      videoLyricsSections(
        makeState(),
        YT_ITEM,
        makeLookup({ phase: 'loading', candidates: [], pickedId: null }),
      ).statusHtml,
    ).toContain('Looking for the words')
    const empty = videoLyricsSections(
      makeState(),
      YT_ITEM,
      makeLookup({ candidates: [], pickedId: null }),
    )
    expect(empty.statusHtml).toContain('No lyrics found')
    expect(empty.alignHtml).toBe('')
    const down = videoLyricsSections(
      makeState(),
      YT_ITEM,
      makeLookup({ answered: false, candidates: [], pickedId: null }),
    )
    expect(down.statusHtml).toContain('LRCLIB doesn’t answer')
    expect(down.statusHtml).toContain('data-act="vl-retry"')
    expect(down.statusHtml).not.toContain('Offline')
    const plain = videoLyricsSections(
      makeState({ videoLyrics: { party: 'side', song: { recordId: 502 } } }),
      YT_ITEM,
      makeLookup(),
    )
    expect(plain.alignHtml).toBe('')
    expect(plain.statusHtml).toBe('')
  })

  it('fetches missing record lines by id, relays Try again pick to TV, and ignores late replies after next video', async () => {
    vi.useFakeTimers()
    let searchCount = 0
    let resolveLateSearch!: (v: VideoLyricsSearchOutcome) => void
    let resolveLateFetch!: (v: VideoLyricsRecordOutcome) => void
    const fetchById = vi.fn((id: number) =>
      id === 999
        ? Promise.resolve<VideoLyricsRecordOutcome>({
            content: {
              kind: 'timed',
              lines: [
                { time: 10, text: 'Lanterns glow along the quay' },
                { time: 14, text: 'Footsteps echo down the pier' },
              ],
            },
            answered: true,
          })
        : new Promise<VideoLyricsRecordOutcome>((r) => {
            resolveLateFetch = r
          }),
    )
    const { host, els, sent } = setupHost({
      search: vi.fn(() => {
        searchCount += 1
        if (searchCount === 1) {
          return Promise.resolve({
            candidates: [],
            picked: null,
            query: '',
            answered: false,
          })
        }
        if (searchCount === 2) {
          return Promise.resolve({
            candidates: [TIMED],
            picked: TIMED,
            query: 'Mira Kolar',
            answered: true,
          })
        }
        if (searchCount === 3) {
          return new Promise<VideoLyricsSearchOutcome>((r) => {
            resolveLateSearch = r
          })
        }
        return Promise.resolve({
          candidates: [],
          picked: null,
          query: 'Next',
          answered: true,
        })
      }),
      fetchById,
    })

    const renderState = (over: Partial<PublicState>) => {
      phone.party = makeState(over)
      host.render(phone.party)
    }
    renderState({
      current: { ...YT_ITEM, id: 'iA' },
      videoLyrics: { party: 'side', song: { recordId: 999 } },
    })
    await vi.advanceTimersByTimeAsync(0)
    expect(fetchById).toHaveBeenCalledWith(999)
    expect(String(els.get('vl-align-host')?.innerHTML)).toContain(
      'data-record-id="999" data-line="1"',
    )

    // Room already holds recordId 999: Try again repeats auto search without
    // overwriting 999 or wiping its lines.
    host.onTap('vl-retry', { getAttribute: () => null } as unknown as Element)
    await vi.advanceTimersByTimeAsync(0)
    expect(sent).toEqual([])
    expect(String(els.get('vl-align-host')?.innerHTML)).toContain(
      'data-record-id="999" data-line="1"',
    )

    renderState({
      current: {
        ...YT_ITEM,
        id: 'iB',
        media: { kind: 'youtube', id: 'vidBBBBBBBB' },
      },
      videoLyrics: { party: 'side', song: { recordId: 950 } },
    })
    await vi.advanceTimersByTimeAsync(0)
    renderState({
      current: {
        ...YT_ITEM,
        id: 'iC',
        media: { kind: 'youtube', id: 'vidCCCCCCCC' },
      },
      videoLyrics: { party: 'side' },
    })
    await vi.advanceTimersByTimeAsync(0)
    const sentBefore = sent.length

    const stale: VideoLyricsCandidate = {
      id: 951,
      artist: 'Stale Artist',
      title: 'Stale Title',
      content: { kind: 'timed', lines: [{ time: 1, text: 'Stale line' }] },
    }
    resolveLateSearch({
      candidates: [stale],
      picked: stale,
      query: 'Stale',
      answered: true,
    })
    resolveLateFetch({
      content: {
        kind: 'timed',
        lines: [{ time: 1, text: 'Stale record line' }],
      },
      answered: true,
    })
    await vi.advanceTimersByTimeAsync(0)

    expect(sent.length).toBe(sentBefore)
    expect(String(els.get('vl-versions-body')?.innerHTML)).not.toContain(
      'Stale Title',
    )
    expect(String(els.get('vl-align-host')?.innerHTML)).not.toContain(
      'Stale record line',
    )
  })

  it('keeps the words on the TV marked after a search, until the host picks others', async () => {
    vi.useFakeTimers()
    const other: VideoLyricsCandidate = { ...TIMED, id: 601, title: 'Other' }
    const { host, els, sent } = setupHost({
      searchManual: vi.fn(async () => ({
        candidates: [other],
        picked: other,
        query: 'Other',
        answered: true,
      })),
    })
    const state = makeState()
    phone.party = state
    host.render(state)
    await vi.advanceTimersByTimeAsync(0)
    const query = els.get('vl-query')
    if (query !== undefined) query.value = 'Other'
    host.onTap('vl-search', { getAttribute: () => null } as unknown as Element)
    await vi.advanceTimersByTimeAsync(0)
    const list = String(els.get('vl-versions-body')?.innerHTML)
    expect(list).toContain('data-record-id="601" aria-pressed="false"')
    expect(String(els.get('vl-align-host')?.innerHTML)).toContain(
      'data-record-id="501"',
    )
    expect(sent).toEqual([])
  })

  it('sends shiftBy steps and Reset with the active recordId', async () => {
    vi.useFakeTimers()
    const { host, sent } = setupHost({})
    const state = makeState({
      videoLyrics: { party: 'side', song: { shiftMs: 1500 } },
    })
    phone.party = state
    host.render(state)
    await vi.advanceTimersByTimeAsync(0)

    const mkBtn = (attrs: Record<string, string>) =>
      ({
        getAttribute: (name: string) => attrs[name] ?? null,
      }) as unknown as Element
    host.onTap(
      'vl-shift',
      mkBtn({ 'data-id': 'i1', 'data-record-id': '501', 'data-delta': '500' }),
    )
    host.onTap(
      'vl-shift',
      mkBtn({ 'data-id': 'i1', 'data-record-id': '501', 'data-delta': '-500' }),
    )
    host.onTap('vl-reset', mkBtn({ 'data-id': 'i1', 'data-record-id': '501' }))

    expect(sent).toEqual([
      {
        t: 'videoLyrics',
        scope: 'song',
        itemId: 'i1',
        recordId: 501,
        shiftBy: 500,
      },
      {
        t: 'videoLyrics',
        scope: 'song',
        itemId: 'i1',
        recordId: 501,
        shiftBy: -500,
      },
      {
        t: 'videoLyrics',
        scope: 'song',
        itemId: 'i1',
        recordId: 501,
        shiftMs: 0,
      },
    ])
  })

  it('C1/C2: retries only what failed (auto without recordId, manual query, or failed recordId)', async () => {
    vi.useFakeTimers()
    // 1. Auto failed with no recordId in room -> Try again repeats auto and sends picked id.
    const autoSearch = vi
      .fn()
      .mockResolvedValueOnce({
        candidates: [],
        picked: null,
        query: '',
        answered: false,
      })
      .mockResolvedValueOnce({
        candidates: [TIMED],
        picked: TIMED,
        query: 'Mira Kolar',
        answered: true,
      })
    const { host: h1, sent: s1 } = setupHost({ search: autoSearch })
    phone.party = makeState({ current: { ...YT_ITEM, id: 'i1' } })
    h1.render(phone.party)
    await vi.advanceTimersByTimeAsync(0)
    h1.onTap('vl-retry', { getAttribute: () => null } as unknown as Element)
    await vi.advanceTimersByTimeAsync(0)
    expect(autoSearch).toHaveBeenCalledTimes(2)
    expect(s1).toEqual([
      { t: 'videoLyrics', scope: 'song', itemId: 'i1', recordId: 501 },
    ])

    // 2. Manual search failed -> Try again repeats manual search, not auto, keeping room recordId.
    const auto2 = vi.fn(async () => ({
      candidates: [TIMED],
      picked: TIMED,
      query: 'Mira Kolar',
      answered: true,
    }))
    const manual2 = vi
      .fn()
      .mockResolvedValueOnce({
        candidates: [],
        picked: null,
        query: 'Custom Song',
        answered: false,
      })
      .mockResolvedValueOnce({
        candidates: [PLAIN],
        picked: PLAIN,
        query: 'Custom Song',
        answered: true,
      })
    const {
      host: h2,
      els: e2,
      sent: s2,
    } = setupHost({
      search: auto2,
      searchManual: manual2,
    })
    phone.party = makeState({
      current: { ...YT_ITEM, id: 'i2' },
      videoLyrics: { party: 'side', song: { recordId: 501, shiftMs: 1000 } },
    })
    h2.render(phone.party)
    await vi.advanceTimersByTimeAsync(0)
    const q = e2.get('vl-query')
    if (q !== undefined) q.value = 'Custom Song'
    h2.onTap('vl-search', { getAttribute: () => null } as unknown as Element)
    await vi.advanceTimersByTimeAsync(0)
    expect(String(e2.get('vl-status')?.innerHTML)).toContain('Try again')
    h2.onTap('vl-retry', { getAttribute: () => null } as unknown as Element)
    await vi.advanceTimersByTimeAsync(0)
    expect(auto2).toHaveBeenCalledTimes(1)
    expect(manual2).toHaveBeenCalledTimes(2)
    expect(manual2).toHaveBeenLastCalledWith(
      'Custom Song',
      expect.any(Function),
    )
    expect(s2).toEqual([])

    // 3. C2: fetchById fails -> status shows "LRCLIB doesn’t answer" + Try again; Try again retries ONLY fetchById.
    const auto3 = vi.fn(async () => ({
      candidates: [TIMED],
      picked: TIMED,
      query: 'Mira Kolar',
      answered: true,
    }))
    const fetch3 = vi
      .fn()
      .mockResolvedValueOnce({ content: null, answered: false })
      .mockResolvedValueOnce({
        content: {
          kind: 'timed',
          lines: [{ time: 8, text: 'Recovered line' }],
        },
        answered: true,
      })
    const {
      host: h3,
      els: e3,
      sent: s3,
    } = setupHost({
      search: auto3,
      fetchById: fetch3,
    })
    phone.party = makeState({
      current: { ...YT_ITEM, id: 'i3' },
      videoLyrics: { party: 'side', song: { recordId: 999 } },
    })
    h3.render(phone.party)
    await vi.advanceTimersByTimeAsync(0)
    expect(String(e3.get('vl-status')?.innerHTML)).toContain(
      'LRCLIB doesn’t answer',
    )
    expect(String(e3.get('vl-status')?.innerHTML)).toContain(
      'data-act="vl-retry"',
    )
    h3.onTap('vl-retry', { getAttribute: () => null } as unknown as Element)
    await vi.advanceTimersByTimeAsync(0)
    expect(auto3).toHaveBeenCalledTimes(1)
    expect(fetch3).toHaveBeenCalledTimes(2)
    expect(s3).toEqual([])
    expect(String(e3.get('vl-align-host')?.innerHTML)).toContain(
      'Recovered line',
    )
    expect(e3.get('vl-status')?.hidden).toBe(true)
  })

  it('C3: shows "Which song is it?" and opens Other lyrics when songs are found with no sure pick', async () => {
    vi.useFakeTimers()
    const { host, els } = setupHost({
      search: vi.fn(async () => ({
        candidates: [TIMED, PLAIN],
        picked: null,
        query: 'Mira Kolar',
        answered: true,
      })),
    })
    phone.party = makeState({ current: { ...YT_ITEM, id: 'iAmbig' } })
    host.render(phone.party)
    await vi.advanceTimersByTimeAsync(0)
    expect(String(els.get('vl-status')?.innerHTML)).toContain(
      'Which song is it?',
    )
    expect(els.get('vl-fold-other')?.open).toBe(true)

    // Once host picks one, the prompt clears.
    phone.party = makeState({
      current: { ...YT_ITEM, id: 'iAmbig' },
      videoLyrics: { party: 'side', song: { recordId: 501 } },
    })
    host.render(phone.party)
    expect(els.get('vl-status')?.hidden).toBe(true)
  })

  it('C4: manual search does not cancel an in-flight automatic search', async () => {
    vi.useFakeTimers()
    let resolveAuto!: (v: VideoLyricsSearchOutcome) => void
    const other: VideoLyricsCandidate = { ...PLAIN, id: 601, title: 'Other' }
    const { host, els } = setupHost({
      search: vi.fn(
        () =>
          new Promise<VideoLyricsSearchOutcome>((r) => {
            resolveAuto = r
          }),
      ),
      searchManual: vi.fn(async () => ({
        candidates: [other],
        picked: other,
        query: 'Other',
        answered: true,
      })),
    })
    phone.party = makeState({ current: { ...YT_ITEM, id: 'iRace' } })
    host.render(phone.party)
    await vi.advanceTimersByTimeAsync(0)

    const q = els.get('vl-query')
    if (q !== undefined) q.value = 'Other'
    host.onTap('vl-search', { getAttribute: () => null } as unknown as Element)
    await vi.advanceTimersByTimeAsync(0)
    expect(String(els.get('vl-versions-body')?.innerHTML)).toContain('Other')

    // Auto search completes afterwards: its picked version lands in Timing without
    // wiping the host's manual results list.
    resolveAuto({
      candidates: [TIMED],
      picked: TIMED,
      query: 'Mira Kolar',
      answered: true,
    })
    await vi.advanceTimersByTimeAsync(0)
    expect(String(els.get('vl-versions-body')?.innerHTML)).toContain('Other')
    expect(String(els.get('vl-align-host')?.innerHTML)).toContain(
      'data-record-id="501"',
    )
  })

  it('C5: shows "This phone can’t pick lyrics" without Try again when script loads but fails to run, distinct from load failure', async () => {
    vi.useFakeTimers()
    const makeDom = (mode: 'unsupported' | 'network') => {
      const els = new Map<string, Record<string, unknown>>()
      for (const id of [
        'now-video-lyrics',
        'vl-mode-host',
        'vl-status',
        'vl-tools',
        'vl-fold-timing',
        'vl-timing-val',
        'vl-align-host',
        'vl-shift-host',
        'vl-fold-other',
        'vl-versions-body',
        'vl-query',
        'vl-fold-paste',
        'vl-custom-text',
        'vl-custom-status',
        'vl-timing-cta',
        'vl-other-cta',
      ]) {
        els.set(id, {
          hidden: false,
          open: false,
          value: '',
          className: '',
          innerHTML: '',
          textContent: '',
          addEventListener: () => undefined,
        })
      }
      vi.stubGlobal('window', {
        setTimeout: globalThis.setTimeout,
        clearTimeout: globalThis.clearTimeout,
      })
      vi.stubGlobal('document', {
        activeElement: null,
        head: {
          appendChild: (s: { onload?: () => void; onerror?: () => void }) => {
            if (mode === 'unsupported') s.onload?.()
            else s.onerror?.()
          },
        },
        createElement: () => ({}),
        getElementById: (id: string) => els.get(id) ?? null,
      })
      phone.send = () => true
      phone.guestId = 'g1'
      const host = createHostVideoLyrics()
      host.bind(() => {
        if (phone.party !== null) host.render(phone.party)
      })
      return { host, els }
    }

    const n = makeDom('network')
    phone.party = makeState({ current: { ...YT_ITEM, id: 'iOffline' } })
    n.host.render(phone.party)
    await vi.advanceTimersByTimeAsync(0)
    const nHtml = String(n.els.get('vl-status')?.innerHTML)
    expect(nHtml).toContain('LRCLIB doesn’t answer')
    expect(nHtml).toContain('Try again')
    expect(nHtml).not.toContain('This phone can’t pick lyrics')

    const u = makeDom('unsupported')
    phone.party = makeState({ current: { ...YT_ITEM, id: 'iOldSafari' } })
    u.host.render(phone.party)
    await vi.advanceTimersByTimeAsync(0)
    const uHtml = String(u.els.get('vl-status')?.innerHTML)
    expect(uHtml).toContain('This phone can’t pick lyrics')
    expect(uHtml).not.toContain('Try again')
  })

  it('stops the search when Off, skips re-search if answered, and resumes if interrupted', async () => {
    vi.useFakeTimers()
    let keepFn: (() => boolean) | undefined
    let resolveFirst!: (v: VideoLyricsSearchOutcome) => void
    let call = 0
    const search = vi.fn(
      (_t: string, _b: string, keepGoing?: () => boolean) => {
        keepFn = keepGoing
        call += 1
        if (call === 1) {
          return new Promise<VideoLyricsSearchOutcome>((r) => {
            resolveFirst = r
          })
        }
        return Promise.resolve({
          candidates: [TIMED],
          picked: TIMED,
          query: 'Mira Kolar',
          answered: true,
        })
      },
    )
    const { host } = setupHost({ search })

    // Start On -> in flight -> flip Off before answer -> keepGoing becomes false.
    phone.party = makeState({ current: { ...YT_ITEM, id: 'iD' } })
    host.render(phone.party)
    await vi.advanceTimersByTimeAsync(0)
    expect(keepFn?.()).toBe(true)

    phone.party = makeState({
      current: { ...YT_ITEM, id: 'iD' },
      videoLyrics: { party: 'off' },
    })
    host.render(phone.party)
    expect(keepFn?.()).toBe(false)
    resolveFirst({
      candidates: [],
      picked: null,
      query: '',
      answered: false,
    })
    await vi.advanceTimersByTimeAsync(0)

    // Back On -> since search was interrupted before an answer, searches again and finishes.
    phone.party = makeState({
      current: { ...YT_ITEM, id: 'iD' },
      videoLyrics: { party: 'side' },
    })
    host.render(phone.party)
    await vi.advanceTimersByTimeAsync(0)
    expect(search).toHaveBeenCalledTimes(2)

    // Off and On again now that the answer is cached -> does NOT search again.
    phone.party = makeState({
      current: { ...YT_ITEM, id: 'iD' },
      videoLyrics: { party: 'off' },
    })
    host.render(phone.party)
    phone.party = makeState({
      current: { ...YT_ITEM, id: 'iD' },
      videoLyrics: { party: 'side' },
    })
    host.render(phone.party)
    await vi.advanceTimersByTimeAsync(0)
    expect(search).toHaveBeenCalledTimes(2)
  })

  it('doesn’t look for the words for ever when Off comes during the host’s own search', async () => {
    vi.useFakeTimers()
    const { host, els } = setupHost({
      searchManual: vi.fn(() => new Promise<never>(() => undefined)),
    })
    const show = (party: 'off' | 'side') => {
      phone.party = makeState({ videoLyrics: { party } })
      host.render(phone.party)
      return vi.advanceTimersByTimeAsync(0)
    }
    await show('side')
    const query = els.get('vl-query')
    if (query !== undefined) query.value = 'Other'
    host.onTap('vl-search', { getAttribute: () => null } as unknown as Element)
    await vi.advanceTimersByTimeAsync(0)
    expect(String(els.get('vl-status')?.innerHTML)).toContain('Looking')
    await show('off')
    await show('side')
    expect(String(els.get('vl-status')?.innerHTML)).toBe('')
    expect(String(els.get('vl-versions-body')?.innerHTML)).toContain(
      'data-record-id="501"',
    )
  })

  it('goes back to the automatic search when Off cuts off both', async () => {
    vi.useFakeTimers()
    let answers = false
    const never = () => new Promise<never>(() => undefined)
    const { host, els } = setupHost({
      search: vi.fn(() =>
        answers
          ? Promise.resolve({
              candidates: [TIMED],
              picked: TIMED,
              query: 'Mira Kolar',
              answered: true,
            })
          : never(),
      ),
      searchManual: vi.fn(never),
    })
    const show = (party: 'off' | 'side') => {
      phone.party = makeState({ videoLyrics: { party } })
      host.render(phone.party)
    }
    show('side')
    const query = els.get('vl-query')
    if (query !== undefined) query.value = 'Other'
    host.onTap('vl-search', { getAttribute: () => null } as unknown as Element)
    show('off')
    answers = true
    show('side')
    expect(String(els.get('vl-status')?.innerHTML)).toContain('Looking')
    await vi.advanceTimersByTimeAsync(0)
    expect(String(els.get('vl-status')?.innerHTML)).toBe('')
    expect(String(els.get('vl-versions-body')?.innerHTML)).toContain(
      'data-record-id="501"',
    )
  })

  it('says so when LRCLIB no longer has the version that was picked', () => {
    const state = makeState({
      videoLyrics: { party: 'side', song: { recordId: 999 } },
    })
    const gone = videoLyricsSections(
      state,
      YT_ITEM,
      makeLookup({ fetchedById: { 999: null } }),
    )
    expect(gone.statusHtml).toContain('No lyrics found')
    const here = videoLyricsSections(state, YT_ITEM, makeLookup())
    expect(here.statusHtml).toBe('')
  })

  it('sends transient custom LRC to the TV and toggles the mapper CTA by origin', () => {
    const { host, els, sent } = setupHost({})
    phone.api = ''
    phone.party = makeState({ videoLyrics: { party: 'side' } })
    host.render(phone.party)
    expect(els.get('vl-timing-cta')?.hidden).toBe(true)
    expect(els.get('vl-other-cta')?.hidden).toBe(true)

    phone.api = 'https://api-dev.mercurypitch.com'
    host.render(phone.party)
    expect(els.get('vl-timing-cta')?.hidden).toBe(false)
    expect(els.get('vl-other-cta')?.hidden).toBe(false)

    const btn = { getAttribute: () => null } as unknown as Element
    host.onTap('vl-custom-apply', btn)
    expect(sent).toEqual([])
    expect(String(els.get('vl-custom-status')?.textContent)).toContain('Paste')

    const box = els.get('vl-custom-text')
    if (box !== undefined) box.value = '[00:05.00] Hello world'
    host.onTap('vl-custom-apply', btn)
    expect(sent).toEqual([
      { t: 'videoLyricsCustom', itemId: 'i1', text: '[00:05.00] Hello world' },
    ])
    expect(String(els.get('vl-custom-status')?.textContent)).toContain('TV')
  })
})
