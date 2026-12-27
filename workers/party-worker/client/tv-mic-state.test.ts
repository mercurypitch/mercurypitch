// ============================================================
// TV mic sign visibility tests — when the sign shows and when it stays away
// ============================================================

import { describe, expect, it } from 'vitest'
import type { PublicItem, PublicState } from '../src/protocol'
import { tvMicSignState } from './tv-mic-state'

function item(
  kind: 'example' | 'phone' | 'youtube',
  guestId = 'g1',
): PublicItem {
  return {
    id: 'i1',
    media: { kind, id: 's1' },
    title: 'Harbor Song',
    by: '',
    guestId,
    guestName: 'Ana',
    arrival: 'here',
  }
}

function partyWith(
  guest: { id: string; online: boolean; canMic?: boolean } | null,
): PublicState {
  return {
    code: 'ABCD2345',
    status: 'open',
    tvOnline: true,
    tvReady: true,
    tvBehind: false,
    tvReceives: true,
    guests: guest === null ? [] : [{ name: 'Ana', isHost: true, ...guest }],
    current: null,
    paused: false,
    queue: [],
    played: 0,
    history: [],
    notice: null,
  }
}

describe('when the TV shows the microphone sign', () => {
  it('never shows on a YouTube video or without WebRTC', () => {
    const party = partyWith({ id: 'g1', online: true })
    expect(tvMicSignState(party, item('youtube'), 'off', true)).toBeNull()
    expect(tvMicSignState(party, item('youtube'), 'listening', true)).toBeNull()
    expect(tvMicSignState(party, item('example'), 'off', false)).toBeNull()
  })

  it('hides Off when nobody has a mic to give', () => {
    const song = item('example')
    expect(tvMicSignState(partyWith(null), song, 'off', true)).toBeNull()
    expect(
      tvMicSignState(partyWith({ id: 'g1', online: false }), song, 'off', true),
    ).toBeNull()
    expect(
      tvMicSignState(
        partyWith({ id: 'g1', online: true, canMic: false }),
        song,
        'off',
        true,
      ),
    ).toBeNull()
  })

  it('shows Off while the singer is online and able, and every active link state', () => {
    const song = item('phone')
    const party = partyWith({ id: 'g1', online: true })
    expect(tvMicSignState(party, song, 'off', true)).toBe('off')
    expect(tvMicSignState(party, song, 'connecting', true)).toBe('connecting')
    expect(tvMicSignState(party, song, 'listening', true)).toBe('listening')
    expect(tvMicSignState(party, song, 'lost', true)).toBe('lost')
    // A broken connection stays visible as lost even if the singer's socket dropped.
    expect(
      tvMicSignState(
        partyWith({ id: 'g1', online: false }),
        song,
        'lost',
        true,
      ),
    ).toBe('lost')
  })
})
