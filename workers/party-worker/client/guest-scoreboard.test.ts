// @vitest-environment jsdom
// ============================================================
// Party phone scoreboard — who gets the button, its face, the top card
// ============================================================

import { beforeEach, describe, expect, it } from 'vitest'
import type { PublicSinger, PublicState } from '../src/protocol'
import { boardCardHtml, boardMessage, canShowBoard, renderEndRow, } from './guest-scoreboard'

const ROW = `<div id="end-row" class="actions end-row" hidden>
  <button id="scoreboard" type="button" data-act="scoreboard" data-id="open" hidden>Show scoreboard</button>
  <button id="end" class="end" type="button" data-act="end" hidden>End party</button>
</div>`

const SINGER: PublicSinger = {
  guestId: 'g1',
  name: 'Ana',
  songs: 2,
  cheers: 4,
  score: 81,
  itemId: 'i1',
  title: 'Harbour Lights',
}

function makeState(over: Partial<PublicState> = {}): PublicState {
  return {
    code: 'ABCD2345',
    status: 'open',
    tvOnline: true,
    tvReady: true,
    tvBehind: false,
    tvReceives: true,
    tvAfter: true,
    tvScoreboard: true,
    singers: 1,
    guests: [{ id: 'g1', name: 'Ana', isHost: true, online: true }],
    current: null,
    paused: false,
    queue: [],
    played: 1,
    history: [],
    notice: null,
    ...over,
  }
}

const byId = (id: string): HTMLElement => {
  const el = document.getElementById(id)
  if (el === null) throw new Error(`no #${id}`)
  return el
}

beforeEach(() => {
  document.body.innerHTML = ROW
})

describe('the scoreboard button', () => {
  it('is for hosts between two songs once somebody sang', () => {
    expect(canShowBoard(makeState(), true)).toBe(true)
    expect(canShowBoard(makeState(), false)).toBe(false)
    expect(canShowBoard(makeState({ singers: 0 }), true)).toBe(false)
    expect(canShowBoard(makeState({ status: 'ended' }), true)).toBe(false)
  })

  it('is never there during a song', () => {
    const current = {
      id: 'i2',
      media: { kind: 'youtube' as const, id: 'vid2' },
      title: 'Midnight Ferry',
      by: 'Channel',
      guestId: 'g1',
      guestName: 'Ana',
      arrival: 'here' as const,
    }
    expect(canShowBoard(makeState({ current }), true)).toBe(false)
  })

  it('is not there where the TV can’t show it, or in an older room', () => {
    expect(canShowBoard(makeState({ tvScoreboard: false }), true)).toBe(false)
    const older = makeState()
    delete older.singers
    delete older.tvScoreboard
    expect(canShowBoard(older, true)).toBe(false)
  })

  it('shows beside "End party" for a host, and opens', () => {
    renderEndRow(makeState(), true, false)
    expect(byId('end-row').hidden).toBe(false)
    expect(byId('end').hidden).toBe(false)
    expect(byId('end').textContent).toBe('End party')
    const button = byId('scoreboard')
    expect(button.hidden).toBe(false)
    expect(button.textContent).toBe('Show scoreboard')
    expect(button.querySelector('svg')).not.toBeNull()
    expect(boardMessage(button.getAttribute('data-id') ?? '')).toEqual({
      t: 'scoreboard',
      open: true,
    })
  })

  it('reads "Close scoreboard" while it stands, and closes', () => {
    renderEndRow(makeState({ scoreboard: [SINGER] }), true, false)
    const button = byId('scoreboard')
    expect(button.textContent).toBe('Close scoreboard')
    expect(boardMessage(button.getAttribute('data-id') ?? '')).toEqual({
      t: 'scoreboard',
      open: false,
    })
  })

  it('leaves the whole row out for a guest', () => {
    renderEndRow(makeState({ scoreboard: [SINGER] }), false, false)
    expect(byId('end-row').hidden).toBe(true)
    expect(byId('scoreboard').hidden).toBe(true)
  })

  it('keeps "End party" asking for its second tap', () => {
    renderEndRow(makeState(), true, true)
    expect(byId('end').textContent).toBe('Tap again to end the party')
  })
})

describe('the top card while it stands', () => {
  it('says so to everybody', () => {
    document.body.innerHTML = boardCardHtml(false)
    expect(document.querySelector('.now-kicker')?.textContent).toBe('On the TV')
    expect(document.querySelector('.now-title')?.textContent).toBe('Scoreboard')
    expect(document.querySelectorAll('button')).toHaveLength(0)
  })

  it('gives hosts "Close scoreboard" as the one primary action', () => {
    document.body.innerHTML = boardCardHtml(true)
    const buttons = document.querySelectorAll('button')
    expect(buttons).toHaveLength(1)
    expect(buttons[0]?.className).toBe('primary')
    expect(buttons[0]?.textContent).toBe('Close scoreboard')
    expect(buttons[0]?.getAttribute('data-act')).toBe('scoreboard')
    expect(buttons[0]?.getAttribute('data-id')).toBe('close')
  })
})
