// ============================================================
// Party phone between-songs controls — switch, Stay here, Continue, guest view
// ============================================================

import { describe, expect, it } from 'vitest'
import type { PublicItem, PublicPlayed, PublicState } from '../src/protocol'
import { afterCardHtml, afterKickerText, autoAdvanceHtml, createAfterClock, playedRowHtml, } from './guest-after'

const PLAYED: PublicPlayed = {
  id: 'i1',
  media: { kind: 'example', id: 'josephine' },
  title: 'Harbour Lights',
  by: 'Artist',
  guestId: 'g1',
  guestName: 'Ana',
  arrival: 'here',
  ended: 'sung',
  score: 84,
  cheers: { g2: 3 },
}

const NEXT_SONG: PublicItem = {
  id: 'i2',
  media: { kind: 'youtube', id: 'vid2' },
  title: 'Midnight Ferry',
  by: 'Channel',
  guestId: 'g2',
  guestName: 'Ben',
  arrival: 'here',
}

function makeState(over: Partial<PublicState> = {}): PublicState {
  return {
    code: 'ABCD2345',
    status: 'open',
    tvOnline: true,
    tvReady: true,
    tvBehind: false,
    tvReceives: true,
    guests: [
      { id: 'g1', name: 'Ana', isHost: true, online: true },
      { id: 'g2', name: 'Ben', isHost: false, online: true },
    ],
    current: null,
    paused: false,
    queue: [NEXT_SONG],
    played: 1,
    history: [PLAYED],
    autoAdvance: true,
    after: {
      itemId: 'i1',
      kind: 'counting',
      revealMs: 0,
      inMs: 12_000,
    },
    notice: null,
    ...over,
  }
}

describe('host auto-advance switch', () => {
  it('renders Next song by itself for hosts only, reflecting on/off state', () => {
    const onHtml = autoAdvanceHtml(makeState({ autoAdvance: true }), true)
    expect(onHtml).toContain('Next song by itself')
    expect(onHtml).toContain('role="switch"')
    expect(onHtml).toContain('aria-checked="true"')
    expect(onHtml).toContain('data-act="auto-advance"')

    const offHtml = autoAdvanceHtml(makeState({ autoAdvance: false }), true)
    expect(offHtml).toContain('aria-checked="false"')

    expect(autoAdvanceHtml(makeState(), false)).toBe('')
    // Older rooms with no autoAdvance field hide the switch cleanly.
    expect(autoAdvanceHtml(makeState({ autoAdvance: undefined }), true)).toBe(
      '',
    )
  })
})

describe('between-songs card on the phone', () => {
  it('shows countdown, next song, Stay here and Continue for the host while counting down', () => {
    const html = afterCardHtml(makeState(), {
      host: true,
      isMine: (item) => item.guestId === 'g1',
      leftMs: 12_000,
      hint: '',
    })
    expect(html).toContain('Next in 12 s')
    expect(html).toContain('Harbour Lights')
    expect(html).toContain('84%')
    expect(html).toContain('3\u00a0cheers')
    expect(html).toContain('Next:')
    expect(html).toContain('Ben')
    expect(html).toContain('Midnight Ferry')
    expect(html).toContain('data-act="hold" data-id="i1"')
    expect(html).toContain('Stay here')
    expect(html).toContain('data-act="continue" data-id="i1"')
    expect(html).toContain('Continue')
    expect(html).not.toContain('data-act="skip"')
  })

  it('shows Held and only Continue for the host when held', () => {
    const state = makeState({
      autoAdvance: false,
      after: { itemId: 'i1', kind: 'held', revealMs: 0 },
    })
    const html = afterCardHtml(state, {
      host: true,
      isMine: () => false,
      leftMs: null,
      hint: '',
    })
    expect(html).toContain('Held')
    expect(html).toContain('Ben')
    expect(html).toContain('Midnight Ferry')
    expect(html).not.toContain('Stay here')
    expect(html).not.toContain('data-act="hold"')
    expect(html).toContain('data-act="continue" data-id="i1"')
    expect(html).toContain('Continue')
  })

  it('shows Waiting for a song and Continue when the queue is empty, and never shows 0% for an unscored song', () => {
    const unscored: PublicPlayed = {
      ...PLAYED,
      score: null,
      cheers: undefined,
    }
    const state = makeState({
      queue: [],
      history: [unscored],
      after: { itemId: 'i1', kind: 'waiting', revealMs: 0 },
    })
    const html = afterCardHtml(state, {
      host: true,
      isMine: () => false,
      leftMs: null,
      hint: '',
    })
    expect(html).toContain('Waiting for a song')
    expect(html).toContain('Harbour Lights')
    expect(html).not.toContain('0%')
    expect(html).not.toContain('Stay here')
    expect(html).toContain('data-act="continue" data-id="i1"')
  })

  it('shows the same status to guests with no host buttons', () => {
    const html = afterCardHtml(makeState(), {
      host: false,
      isMine: (item) => item.guestId === 'g2',
      leftMs: 11_200,
      hint: '',
    })
    expect(html).toContain('Next in 12 s')
    expect(html).toContain('Ana')
    expect(html).toContain('You')
    expect(html).toContain('Midnight Ferry')
    expect(html).not.toContain('Stay here')
    expect(html).not.toContain('Continue')
    expect(html).not.toContain('data-act="hold"')
    expect(html).not.toContain('data-act="continue"')
  })

  it('hides the percentage while the singer’s own bubble is still counting, keeping cheers visible', () => {
    const html = afterCardHtml(makeState(), {
      host: true,
      isMine: (item) => item.guestId === 'g1',
      leftMs: 14_500,
      hint: '',
      hideScore: true,
    })
    expect(html).toContain('You')
    expect(html).not.toContain('84%')
    expect(html).toContain('3\u00a0cheers')

    const noCheers = makeState({
      history: [{ ...PLAYED, cheers: undefined }],
    })
    const quiet = afterCardHtml(noCheers, {
      host: true,
      isMine: (item) => item.guestId === 'g1',
      leftMs: 14_500,
      hint: '',
      hideScore: true,
    })
    expect(quiet).toContain('You')
    expect(quiet).not.toContain('84%')
    expect(quiet).not.toContain('now-meta')
  })
})

describe('countdown clock', () => {
  it('anchors relative inMs to local time and ticks down without drift', () => {
    const clock = createAfterClock()
    const s1 = makeState({
      after: { itemId: 'i1', kind: 'counting', revealMs: 0, inMs: 15_000 },
    })
    expect(clock.follow(s1, 1000)).toBe(15_000)
    expect(clock.left(4200)).toBe(11_800)
    expect(afterKickerText(s1.after!, clock.left(4200))).toBe('Next in 12 s')
    expect(afterKickerText(s1.after!, clock.left(16_500))).toBe('Starting next')

    // Held clears the deadline.
    const s2 = makeState({
      after: { itemId: 'i1', kind: 'held', revealMs: 0 },
    })
    expect(clock.follow(s2, 5000)).toBeNull()
    expect(afterKickerText(s2.after!, null)).toBe('Held')
  })
})

describe('Played rows and Show on TV', () => {
  const songHtml = '<span class="meta">Harbour Lights</span>'

  it('offers Show on TV beside Sing again for a host when nobody sings', () => {
    const idle = makeState({ current: null, after: undefined, queue: [] })
    const closed = playedRowHtml(idle, PLAYED, {
      host: true,
      mine: true,
      canAgain: true,
      open: false,
      songHtml,
    })
    expect(closed).toContain('data-act="open-played"')
    expect(closed).toContain('aria-expanded="false"')
    expect(closed).not.toContain('Show on TV')

    const open = playedRowHtml(idle, PLAYED, {
      host: true,
      mine: true,
      canAgain: true,
      open: true,
      songHtml,
    })
    expect(open).toContain('data-act="show-played" data-id="i1"')
    expect(open).toContain('Show on TV')
    expect(open).toContain('data-act="again" data-id="i1"')
    expect(open).toContain('Sing again')
  })

  it('explains why Show on TV is not offered while somebody sings', () => {
    const playing = makeState({ current: NEXT_SONG, after: undefined })
    const open = playedRowHtml(playing, PLAYED, {
      host: true,
      mine: true,
      canAgain: true,
      open: true,
      songHtml,
    })
    expect(open).not.toContain('data-act="show-played"')
    expect(open).toContain('Available once this song finishes')
    expect(open).toContain('Sing again')
  })

  it('shows On TV and Close on TV while the song is replaying, and keeps guests on simple rows', () => {
    const replaying = makeState({
      current: null,
      queue: [],
      after: { itemId: 'i1', kind: 'held', revealMs: 0, replay: true },
    })
    const open = playedRowHtml(replaying, PLAYED, {
      host: true,
      mine: true,
      canAgain: true,
      open: true,
      songHtml,
    })
    expect(open).toContain('On TV')
    expect(open).toContain('Close on TV')
    expect(open).toContain('data-act="continue" data-id="i1"')

    const card = afterCardHtml(replaying, {
      host: true,
      isMine: () => true,
      leftMs: null,
      hint: '',
    })
    expect(card).toContain('Showing on TV')
    expect(card).toContain('>Close<')

    const guestRow = playedRowHtml(replaying, PLAYED, {
      host: false,
      mine: true,
      canAgain: true,
      open: false,
      songHtml,
    })
    expect(guestRow).not.toContain('open-played')
    expect(guestRow).toContain('Again')
  })
})
