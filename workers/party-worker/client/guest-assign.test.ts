// ============================================================
// Party host assignment UI tests — permissions, ordering, picker markup
// ============================================================

import { beforeEach, describe, expect, it } from 'vitest'
import type { PublicItem, PublicState } from '../src/protocol'
import { assignPickerHtml, canAssign, nowAssignButtonHtml, orderedGuests, } from './guest-assign'
import { phone } from './guest-state'

function stateWith(guests: PublicState['guests']): PublicState {
  return {
    code: 'ABCD2345',
    status: 'open',
    tvOnline: true,
    tvReady: true,
    tvBehind: false,
    tvReceives: true,
    guests,
    current: null,
    paused: false,
    queue: [],
    played: 0,
    history: [],
    notice: null,
  }
}

const song: PublicItem = {
  id: 'i1',
  media: { kind: 'phone', id: 'song-1' },
  title: 'Driftwood',
  by: '',
  guestId: 'g1',
  guestName: 'Ana',
  arrival: 'here',
}

beforeEach(() => {
  phone.guestId = 'g1'
})

describe('host assignment UI', () => {
  const guests = [
    { id: 'g1', name: 'Ana', isHost: true, online: true },
    { id: 'g2', name: 'Ben', isHost: false, online: false },
    { id: 'g3', name: 'Cleo', isHost: false, online: true },
  ]

  it('offers Assign only to hosts when more than one guest is in the party', () => {
    const solo = stateWith([guests[0]])
    const multi = stateWith(guests)
    expect(canAssign(solo, true)).toBe(false)
    expect(canAssign(multi, false)).toBe(false)
    expect(canAssign(multi, true)).toBe(true)

    expect(nowAssignButtonHtml(multi, song, false, false)).toBe('')
    expect(nowAssignButtonHtml(solo, song, true, false)).toBe('')
    expect(
      nowAssignButtonHtml({ ...multi, tvBehind: true }, song, true, false),
    ).toBe('')
    expect(nowAssignButtonHtml(multi, song, true, false)).toContain(
      'data-act="assign-open"',
    )
  })

  it('orders online guests before offline guests and marks the current singer', () => {
    expect(orderedGuests(guests).map((g) => g.id)).toEqual(['g1', 'g3', 'g2'])

    const html = assignPickerHtml(stateWith(guests), song, 'menu')
    expect(html).toContain('class="menu assign-menu"')
    expect(html).toContain('data-guest="g1" aria-pressed="true"')
    expect(html).toContain('>You</span>')
    expect(html).toContain('data-guest="g3" aria-pressed="false"')
    expect(html).toContain('data-guest="g2" aria-pressed="false"')
    expect(html).toContain('<span class="assign-off">Offline</span>')
    expect(html.indexOf('data-guest="g3"')).toBeLessThan(
      html.indexOf('data-guest="g2"'),
    )
  })
})
