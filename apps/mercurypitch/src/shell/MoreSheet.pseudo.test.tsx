// ============================================================
// The More sheet in the pseudo-language: nothing left in plain English
// ============================================================
//
// The sheet's title, its groups, its rows' names and every line it builds
// come through the language layer (more.messages.ts and, for Community's
// row, more-community.messages.ts), so a page in the pseudo-language shows
// none of them in plain English. What it still shows, named where it is
// asserted: the Developer row, a test build's, with its build line. Two
// lines are other surfaces' words, through the layer too: the Account row's
// with no account is the Account screen's (settings/account.messages.ts),
// and a running Legend's closing time the Legend's
// (legend/legend-card.messages.ts).
// Both switches of Together are on here, so every row is drawn. Community's
// line joins two counts, each a message of its own, so the sweep is the one
// that reads a message within a message (src/tests/helpers/pseudo-sweep.ts).

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { LeagueMe } from '@/db/services/league-service'

const held = vi.hoisted(() => ({
  signedIn: true,
  league: null as LeagueMe | null,
  legend: undefined as { endsAt: string } | null | undefined,
  best: null as number | null,
  counts: null as { melodies: number; results: number } | null,
}))

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  NATIVE_LEAGUES: true,
  NATIVE_COMMUNITY: true,
}))

vi.mock('./leagues/league-store', () => ({
  leagueCard: () => held.league,
  leagueReadThisWeek: () => true,
}))

vi.mock('./legend/legend-store', () => ({
  legendCard: () => held.legend,
  legendStanding: () => (held.best === null ? null : { best: held.best }),
}))

vi.mock('./community/community-store', () => ({
  communityCounts: () => held.counts,
}))

vi.mock('./settings/account-state', () => ({
  accountSignedIn: () => held.signedIn,
  accountCard: () => (held.signedIn ? { name: 'Maya' } : null),
  accountProviderLine: () => '',
}))

import { setAppLocale } from '@/lib/i18n/locale'
import { setGameState, setSelectedSongName } from '@/stores/falling-notes-store'
import { holdsPlain } from '@/tests/helpers/plain-letters'
import { outsideMessages, plainEnglish } from '@/tests/helpers/pseudo-sweep'
import { communityLine, guitarLine, karaokeLine, leaguesLine, legendLine, pianoLine, settingsLine, } from './more-lines'
import { MoreSheet } from './MoreSheet'
import type { RenderedShell } from './render-for-test'
import { renderShell } from './render-for-test'

/** A message as the pseudo-language serves it: bracketed whole. */
const PSEUDO = /^⟦.*⟧$/su

/** The Developer row, a test build's: its name, and which build it is. */
const DEVELOPER = /^(Developer|Build .+)$/u

function league(rank: number, points: number): LeagueMe {
  return {
    eligible: true,
    weekStart: '2026-10-26T00:00:00.000Z',
    league: {
      id: 'l2',
      rank: 2,
      name: 'Sparkwing',
      trophyAsset: '/leagues/l2.webp',
      badgeAsset: null,
      isMystery: false,
      promoteCount: 10,
      relegateCount: 10,
    },
    points,
    rank,
    cohortSize: 23,
    standings: [],
  }
}

let view: RenderedShell | null = null

/** The open sheet: its title, its groups and its rows. */
function openSheet(): HTMLElement {
  view = renderShell(() => (
    <MoreSheet
      open={() => true}
      onClose={vi.fn()}
      onPushSettings={vi.fn()}
      onPushAccount={vi.fn()}
      onPushDeveloper={vi.fn()}
      onPushLeagues={vi.fn()}
      onPushLegend={vi.fn()}
      onPushCommunity={vi.fn()}
    />
  ))
  const sheet = document.querySelector<HTMLElement>('.mp-more')
  if (sheet === null) throw new Error('the More sheet?')
  return sheet
}

beforeEach(() => {
  held.signedIn = true
  held.league = league(4, 120)
  held.legend = { endsAt: '2026-11-05T00:00:00.000Z' }
  held.best = 87
  held.counts = { melodies: 3, results: 1 }
  setAppLocale('en-XA')
})

afterEach(() => {
  view?.unmount()
  view = null
  setGameState('idle')
  setSelectedSongName('')
})

describe('the More sheet in the pseudo-language', () => {
  it("says its title, its groups, its rows and their lines in the layer's words, but Developer's", () => {
    const sheet = openSheet()

    expect(sheet.getAttribute('aria-label') ?? '').toMatch(PSEUDO)
    const groups = [...sheet.querySelectorAll('.mp-more-group__title')]
    expect(groups.map((title) => title.textContent ?? '')).toHaveLength(3)
    for (const title of groups) expect(title.textContent).toMatch(PSEUDO)
    const rows = [...sheet.querySelectorAll('[data-more-item]')]
    expect(rows.map((row) => row.getAttribute('data-more-item'))).toEqual([
      'karaoke',
      'piano',
      'guitar',
      'leagues',
      'legend',
      'community',
      'account',
      'developer',
      'settings',
    ])

    const left = plainEnglish(sheet)
    expect(left.filter((text) => !DEVELOPER.test(text))).toEqual([])
    expect(left).toHaveLength(2)
  })

  it("names a scale the library starts with in the layer's words, and a song as the player did", () => {
    const piano = (): string =>
      document.querySelector('[data-more-item="piano"] .mp-more-row__state')
        ?.textContent ?? ''
    openSheet()
    setGameState('paused')
    setSelectedSongName('Clair de Lune')
    expect(piano()).toContain('Clair de Lune')

    setSelectedSongName('G Major Scale (G2)')
    expect(piano()).toContain('G2')
    expect(holdsPlain(piano())).toBe(false)
  })

  it("says the Account row's line in the layer's words, signed in or not", () => {
    held.signedIn = true
    let sheet = openSheet()
    const account = (): string =>
      sheet.querySelector('[data-more-item="account"] .mp-more-row__state')
        ?.textContent ?? ''
    expect(account()).toMatch(PSEUDO)
    view?.unmount()

    held.signedIn = false
    sheet = openSheet()
    // The Account screen's words (settings/account.messages.ts).
    expect(account()).toMatch(PSEUDO)
  })
})

describe("the More sheet's lines in the pseudo-language", () => {
  it("says every line a row can show in the layer's words", () => {
    const legendCloses = '2026-11-05T00:00:00.000Z'
    const lines = [
      karaokeLine({ separating: 2, unsung: 0, ready: 0 }),
      karaokeLine({ separating: 0, unsung: 1, ready: 0 }),
      karaokeLine({ separating: 0, unsung: 0, ready: 3 }),
      karaokeLine({ separating: 0, unsung: 0, ready: 0 }),
      pianoLine(true, 'Clair de Lune'),
      pianoLine(false, ''),
      guitarLine(0),
      guitarLine(1),
      guitarLine(21),
      leaguesLine({ signedIn: false, me: null, thisWeek: true }),
      leaguesLine({ signedIn: true, me: null, thisWeek: true }),
      leaguesLine({ signedIn: true, me: league(1, 0), thisWeek: true }),
      leaguesLine({ signedIn: true, me: league(2, 40), thisWeek: true }),
      leaguesLine({ signedIn: true, me: league(23, 5), thisWeek: true }),
      legendLine({ challenge: undefined, best: null, nowMs: 0 }),
      legendLine({ challenge: null, best: null, nowMs: 0 }),
      legendLine({
        challenge: { endsAt: legendCloses },
        best: 87,
        nowMs: 0,
      }),
      // A running Legend nobody here has sung yet: three days before its
      // close, a length of time inside the message, and in its last two days.
      legendLine({
        challenge: { endsAt: legendCloses },
        best: null,
        nowMs: Date.parse('2026-11-02T00:00:00.000Z'),
      }),
      legendLine({
        challenge: { endsAt: legendCloses },
        best: null,
        nowMs: Date.parse('2026-11-06T00:00:00.000Z'),
      }),
      communityLine(null),
      communityLine({ melodies: 1, results: 0 }),
      communityLine({ melodies: 0, results: 12 }),
      communityLine({ melodies: 0, results: 0 }),
      // Two counts, each a message, in the message that joins them.
      communityLine({ melodies: 4, results: 12 }),
      settingsLine(true),
      settingsLine(false),
    ]

    for (const line of lines) {
      expect(line).toMatch(PSEUDO)
      expect(outsideMessages(line).trim()).toBe('')
    }
  })
})
