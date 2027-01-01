// ============================================================
// Party host phone layout switch tests — single "On the TV" switch
// ============================================================

import { describe, expect, it } from 'vitest'
import type { PublicItem, PublicState } from '../src/protocol'
import { holdsSong, noNotesHint, stageLayoutHtml } from './guest-layout'
import { phone } from './guest-state'

function makeItem(kind: 'example' | 'phone' | 'youtube'): PublicItem {
  return {
    id: 'i1',
    media: { kind, id: 's1' },
    title: 'Harbour Lights',
    by: 'Artist',
    guestId: 'g1',
    guestName: 'Ana',
    arrival: 'here',
  }
}

function makeState(over: Partial<PublicState> = {}): PublicState {
  return {
    code: 'ABCD',
    status: 'open',
    tvOnline: true,
    tvReady: true,
    tvBehind: false,
    tvReceives: true,
    guests: [
      { id: 'g1', name: 'Ana', isHost: true, online: true },
      { id: 'g2', name: 'Ben', isHost: false, online: true },
    ],
    current: makeItem('example'),
    paused: false,
    queue: [],
    played: 0,
    history: [],
    notice: null,
    layout: { party: 'both' },
    ...over,
  }
}

describe('the line about a song without vocals', () => {
  it('is for its singer and a host, and for no other song', () => {
    const state = makeState({ noVocals: true })
    phone.guestId = 'g2'
    expect(noNotesHint(state, true)).toContain('No vocals in this song')
    expect(noNotesHint(state, false)).toBe('')
    phone.guestId = 'g1'
    expect(noNotesHint(state, false)).toContain('No vocals in this song')
    expect(noNotesHint(makeState(), true)).toBe('')
    expect(
      noNotesHint(makeState({ noVocals: true, current: null }), true),
    ).toBe('')
    phone.guestId = ''
  })
})

describe('host phone TV layout controls', () => {
  it('leaves the card of a song that runs as it is', () => {
    const state = makeState({ noVocals: true })
    const line = noNotesHint(state, true)
    expect(holdsSong(line, state, true)).toBe('')
    expect(holdsSong('', state, true)).toBe('')
    const waits = 'Waiting for OK on the TV'
    expect(holdsSong(waits, state, true)).toBe(waits)
  })

  it('shows one "On the TV" switch for hosts on our songs with no fold and no override line when matching party', () => {
    const state = makeState()
    const html = stageLayoutHtml(state, state.current, true)
    expect(html).toContain('On the TV')
    expect(html).toContain('aria-label="Layout on the TV"')
    expect(html).toContain(
      'data-act="song-layout" data-id="i1" data-layout="both" aria-pressed="true"',
    )
    expect(html).toContain('Big lyrics')
    expect(html).toContain('Big pitch')
    expect(html).not.toContain('This song only')
    expect(html).not.toContain('Keep for every song')
    expect(html).not.toContain('Whole party')
    expect(html).not.toContain('<details')
    expect(html).not.toContain('data-act="party-layout"')
  })

  it('shows nothing for guests, YouTube videos, empty stage, offline TV or TV behind', () => {
    const state = makeState()
    expect(stageLayoutHtml(state, state.current, false)).toBe('')

    const yt = makeItem('youtube')
    expect(stageLayoutHtml(makeState({ current: yt }), yt, true)).toBe('')
    expect(stageLayoutHtml(makeState({ current: null }), null, true)).toBe('')
    expect(
      stageLayoutHtml(makeState({ tvOnline: false }), state.current, true),
    ).toBe('')
    expect(
      stageLayoutHtml(makeState({ tvBehind: true }), state.current, true),
    ).toBe('')
  })

  it('shows "This song only" and "Keep for every song" only while this song differs from the party setting', () => {
    const state = makeState({
      layout: { party: 'both', song: 'big-lyrics' },
    })
    const html = stageLayoutHtml(state, state.current, true)
    expect(html).toContain(
      'data-act="song-layout" data-id="i1" data-layout="big-lyrics" aria-pressed="true"',
    )
    expect(html).toContain('This song only')
    expect(html).toContain(
      '<button type="button" class="link" data-act="party-layout" data-layout="big-lyrics">Keep for every song</button>',
    )

    // Once the party setting matches this song, the line disappears.
    const kept = makeState({ layout: { party: 'big-lyrics' } })
    const keptHtml = stageLayoutHtml(kept, kept.current, true)
    expect(keptHtml).toContain(
      'data-act="song-layout" data-id="i1" data-layout="big-lyrics" aria-pressed="true"',
    )
    expect(keptHtml).not.toContain('This song only')
    expect(keptHtml).not.toContain('Keep for every song')
  })

  it('handles older servers with no layout field cleanly', () => {
    const oldState = makeState({ layout: undefined })
    const html = stageLayoutHtml(oldState, oldState.current, true)
    expect(html).toContain(
      'data-act="song-layout" data-id="i1" data-layout="both" aria-pressed="true"',
    )
    expect(html).not.toContain('This song only')
  })
})
