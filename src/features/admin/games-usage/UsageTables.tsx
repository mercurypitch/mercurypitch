// ============================================================
// Usage tables — each game's numbers, the packs played and how games are set up
// ============================================================

import type { JSX } from 'solid-js'
import { createMemo, createUniqueId, For, Show } from 'solid-js'
import type { PartyAnalyticsGame, PartyAnalyticsPack, PartyAnalyticsResponse, PartyAnalyticsShare, PartyAnalyticsSums, } from '@/lib/party-game-analytics'
import { PARTY_ANALYTICS_GAMES } from '@/lib/party-game-analytics'
import styles from './GamesUsagePanel.module.css'
import { averageLength, averagePlayers, countText, GAME_NAMES, hoursText, shareText, } from './usage-format'

interface Measure {
  label: string
  of: (sums: PartyAnalyticsSums) => string | null
  /** The one game that counts this. */
  only?: PartyAnalyticsGame
}

const MEASURES: readonly Measure[] = [
  { label: 'Rooms opened', of: (sums) => countText(sums.rooms) },
  { label: 'Rooms played in', of: (sums) => countText(sums.roomsPlayed) },
  { label: 'Sessions', of: (sums) => countText(sums.sessions) },
  { label: 'Finished', of: (sums) => countText(sums.completed) },
  { label: 'Hours played', of: (sums) => hoursText(sums.activeSeconds) },
  { label: 'Average length', of: averageLength },
  { label: 'Players per session', of: averagePlayers },
  { label: 'Rounds', of: (sums) => countText(sums.rounds), only: 'debate' },
  { label: 'Matches', of: (sums) => countText(sums.matches), only: 'debate' },
  { label: 'Questions', of: (sums) => countText(sums.questions), only: 'quiz' },
  { label: 'Songs', of: (sums) => countText(sums.songs), only: 'karaoke' },
]

export function UsageByGame(props: {
  usage: PartyAnalyticsResponse
}): JSX.Element {
  const heading = createUniqueId()
  return (
    <section class={styles.card}>
      <h3 id={heading}>By game</h3>
      <div class={styles.tableScroll}>
        <table class={styles.table} aria-labelledby={heading}>
          <thead>
            <tr>
              <td />
              <For each={PARTY_ANALYTICS_GAMES}>
                {(game) => <th scope="col">{GAME_NAMES[game]}</th>}
              </For>
              <th scope="col">All games</th>
            </tr>
          </thead>
          <tbody>
            <For each={MEASURES}>
              {(measure) => (
                <tr>
                  <th scope="row">{measure.label}</th>
                  <For each={PARTY_ANALYTICS_GAMES}>
                    {(game) => (
                      <td>
                        <Show when={(measure.only ?? game) === game}>
                          {measure.of(props.usage.games[game])}
                        </Show>
                      </td>
                    )}
                  </For>
                  <td>{measure.of(props.usage.totals)}</td>
                </tr>
              )}
            </For>
          </tbody>
        </table>
      </div>
    </section>
  )
}

export function UsagePacks(props: {
  packs: readonly PartyAnalyticsPack[]
}): JSX.Element {
  const heading = createUniqueId()
  return (
    <section class={styles.card}>
      <h3 id={heading}>Official packs</h3>
      <Show
        when={props.packs.length > 0}
        fallback={
          <p class={styles.none}>Nothing from an official pack was played.</p>
        }
      >
        <div class={styles.tableScroll}>
          <table class={styles.table} aria-labelledby={heading}>
            <thead>
              <tr>
                <th scope="col">Pack</th>
                <th scope="col">Sessions</th>
                <th scope="col">Hours</th>
              </tr>
            </thead>
            <tbody>
              <For each={props.packs}>
                {(pack) => (
                  <tr>
                    <th scope="row">
                      {pack.title ?? `${pack.slug} (renamed or deleted)`}
                      <small>{GAME_NAMES[pack.game]}</small>
                    </th>
                    <td>{countText(pack.sessions)}</td>
                    <td>{hoursText(pack.activeSeconds)}</td>
                  </tr>
                )}
              </For>
            </tbody>
          </table>
        </div>
      </Show>
    </section>
  )
}

interface Setup {
  label: string
  rows: readonly { name: string; share: PartyAnalyticsShare<string> }[]
}

const LANGUAGES = { hr: 'Croatian', en: 'English' }
const QUIZ_MODES = { tactical: 'Tactical', classic: 'Classic' }

function setupOf<Key extends string>(
  label: string,
  names: Record<Key, string>,
  shares: readonly PartyAnalyticsShare<Key>[],
): Setup {
  return {
    label,
    rows: shares.map((share) => ({ name: names[share.key], share })),
  }
}

export function UsageSetups(props: {
  usage: PartyAnalyticsResponse
}): JSX.Element {
  const heading = createUniqueId()
  const setups = createMemo(() =>
    [
      setupOf('Interface language', LANGUAGES, props.usage.locales),
      setupOf('Content language', LANGUAGES, props.usage.contentPacks),
      setupOf('Quiz mode', QUIZ_MODES, props.usage.quizModes),
    ].filter((setup) => setup.rows.length > 0),
  )
  return (
    <section class={styles.card}>
      <h3 id={heading}>Languages and quiz modes</h3>
      <Show
        when={setups().length > 0}
        fallback={<p class={styles.none}>No debate or quiz was played.</p>}
      >
        <div class={styles.tableScroll}>
          <table class={styles.table} aria-labelledby={heading}>
            <thead>
              <tr>
                <td />
                <th scope="col">Sessions</th>
                <th scope="col">Share</th>
                <th scope="col">Hours</th>
              </tr>
            </thead>
            <For each={setups()}>
              {(setup) => {
                const all = setup.rows.reduce(
                  (sum, row) => sum + row.share.sessions,
                  0,
                )
                return (
                  <tbody>
                    <tr class={styles.group}>
                      <th scope="rowgroup" colspan="4">
                        {setup.label}
                      </th>
                    </tr>
                    <For each={setup.rows}>
                      {(row) => (
                        <tr>
                          <th scope="row">{row.name}</th>
                          <td>{countText(row.share.sessions)}</td>
                          <td>{shareText(row.share.sessions, all)}</td>
                          <td>{hoursText(row.share.activeSeconds)}</td>
                        </tr>
                      )}
                    </For>
                  </tbody>
                )
              }}
            </For>
          </table>
        </div>
      </Show>
    </section>
  )
}
