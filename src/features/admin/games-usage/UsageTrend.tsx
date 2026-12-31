// ============================================================
// Usage trend — sessions and hours, one bar for each hour, day or month
// ============================================================
//
// A table with bars in it, so every number is there to read without a mouse.
// The newest is on top.

import type { JSX } from 'solid-js'
import { createMemo, createUniqueId, For } from 'solid-js'
import type { PartyAnalyticsBucket, PartyAnalyticsRange, } from '@/lib/party-game-analytics'
import { PARTY_ANALYTICS_GAMES } from '@/lib/party-game-analytics'
import styles from './GamesUsagePanel.module.css'
import { bucketText, bucketUnit, countText, GAME_NAMES, hoursText, sessionsIn, } from './usage-format'

function UsageBar(props: {
  bucket: PartyAnalyticsBucket
  most: number
}): JSX.Element {
  const parts = createMemo(() =>
    PARTY_ANALYTICS_GAMES.filter((game) => props.bucket.sessions[game] > 0).map(
      (game) => ({
        game,
        sessions: props.bucket.sessions[game],
        text: `${GAME_NAMES[game]}: ${countText(props.bucket.sessions[game])}`,
      }),
    ),
  )
  return (
    <>
      <div
        class={styles.bar}
        style={{ width: `${(sessionsIn(props.bucket) / props.most) * 100}%` }}
        aria-hidden="true"
      >
        <For each={parts()}>
          {(part) => (
            <span
              data-game={part.game}
              style={{ 'flex-grow': part.sessions }}
              title={part.text}
            />
          )}
        </For>
      </div>
      <span class={styles.srOnly}>
        {parts()
          .map((part) => part.text)
          .join(', ')}
      </span>
    </>
  )
}

export function UsageTrend(props: {
  range: PartyAnalyticsRange
  trend: readonly PartyAnalyticsBucket[]
}): JSX.Element {
  const heading = createUniqueId()
  const newestFirst = createMemo(() => [...props.trend].reverse())
  const most = createMemo(() => Math.max(1, ...props.trend.map(sessionsIn)))
  return (
    <section class={`${styles.card} ${styles.trend}`}>
      <div class={styles.trendHead}>
        <h3 id={heading}>Activity</h3>
        <ul class={styles.legend} aria-hidden="true">
          <For each={PARTY_ANALYTICS_GAMES}>
            {(game) => <li data-game={game}>{GAME_NAMES[game]}</li>}
          </For>
        </ul>
      </div>
      <div class={styles.tableScroll}>
        <table
          class={`${styles.table} ${styles.trendTable}`}
          aria-labelledby={heading}
        >
          <thead>
            <tr>
              <th scope="col">{bucketUnit(props.range)} (UTC)</th>
              <th scope="col">
                <span class={styles.srOnly}>Sessions of each game</span>
              </th>
              <th scope="col">Sessions</th>
              <th scope="col">Hours</th>
            </tr>
          </thead>
          <tbody>
            <For each={newestFirst()}>
              {(bucket) => (
                <tr>
                  <th scope="row">{bucketText(bucket.at)}</th>
                  <td>
                    <UsageBar bucket={bucket} most={most()} />
                  </td>
                  <td>{countText(sessionsIn(bucket))}</td>
                  <td>{hoursText(bucket.activeSeconds)}</td>
                </tr>
              )}
            </For>
          </tbody>
        </table>
      </div>
    </section>
  )
}
