// ============================================================
// GamesUsagePanel — how much the party games are played, for the owner
// ============================================================
//
// The Usage view of #/admin/games: anonymous sums from the db-worker for a
// chosen range. There is nothing to drill into, as no row says who played
// (src/lib/party-game-analytics.ts).

import type { JSX } from 'solid-js'
import { batch, createSignal, For, onMount, Show } from 'solid-js'
import { HelpCircle } from '@/components/icons'
import type { PartyAnalyticsRange, PartyAnalyticsResponse, } from '@/lib/party-game-analytics'
import { DEFAULT_PARTY_ANALYTICS_RANGE, PARTY_ANALYTICS_RANGES, } from '@/lib/party-game-analytics'
import pageStyles from '../AdminGamesPage.module.css'
import type { GamePacksApiError } from '../games-packs/games-packs-client'
import { gamePacksEnvironment } from '../games-packs/games-packs-client'
import { fetchGamesUsage } from './games-usage-client'
import styles from './GamesUsagePanel.module.css'
import { PressGroup } from './PressGroup'
import { averageLength, averagePlayers, countText, hoursText, RANGE_NAMES, } from './usage-format'
import { UsageByGame, UsagePacks, UsageSetups } from './UsageTables'
import { UsageTrend } from './UsageTrend'

export interface GamesUsagePanelProps {
  adminKey: string
  onChangeKey?: () => void
}

const RANGES = PARTY_ANALYTICS_RANGES.map((id) => ({
  id,
  label: RANGE_NAMES[id],
}))

/** What the numbers stand for, where a label can't say it. */
const NOTES: readonly { term: string; note: string }[] = [
  {
    term: 'Session',
    note: 'One game from its start to the next start in the same room. A karaoke party is one session, however many songs it has.',
  },
  {
    term: 'Finished',
    note: 'The game reached its scoreboard, or the host ended a party after at least one whole song.',
  },
  {
    term: 'Hours played',
    note: 'Time with a game or a song on and somebody there. A silence counts for ten minutes at most, a session for twelve hours.',
  },
  {
    term: 'Players',
    note: 'The most phones online at once in a session. At a karaoke party, the guests who joined.',
  },
  {
    term: 'Days and hours',
    note: 'A session counts in full in the hour it opened, in UTC.',
  },
  {
    term: 'Official packs',
    note: 'Sessions that played something from the pack, picked by the host or mixed in. A session with several packs counts in full for each.',
  },
]

export function GamesUsagePanel(props: GamesUsagePanelProps): JSX.Element {
  const environment = gamePacksEnvironment()
  const [range, setRange] = createSignal<PartyAnalyticsRange>(
    DEFAULT_PARTY_ANALYTICS_RANGE,
  )
  const [usage, setUsage] = createSignal<PartyAnalyticsResponse | null>(null)
  const [error, setError] = createSignal<GamePacksApiError | null>(null)
  const [loading, setLoading] = createSignal(true)
  let newest = 0

  const load = async (): Promise<void> => {
    const request = ++newest
    setLoading(true)
    const answer = await fetchGamesUsage(props.adminKey, range())
    // The range before this one can be answered after it.
    if (request !== newest) return
    batch(() => {
      setLoading(false)
      setUsage(answer.ok ? answer.value : null)
      setError(answer.ok ? null : answer.error)
    })
  }

  const chooseRange = (next: PartyAnalyticsRange): void => {
    setRange(next)
    void load()
  }

  onMount(() => {
    void load()
  })

  return (
    <div class={pageStyles.page} data-testid="admin-games-usage">
      <div class={pageStyles.statusRow}>
        <span
          class={pageStyles.environment}
          data-tone={environment.kind === 'production' ? 'prod' : 'other'}
        >
          {environment.label}
        </span>
        <PressGroup
          label="Period"
          options={RANGES}
          chosen={range()}
          onChoose={chooseRange}
        />
        <button
          type="button"
          class={pageStyles.subtleButton}
          disabled={loading()}
          onClick={() => void load()}
        >
          {loading() ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      <Show when={error()}>
        {(failed) => (
          <div class={pageStyles.banner} data-tone="error" role="alert">
            <span>{failed().message}</span>
            <Show
              when={
                failed().kind === 'forbidden' && props.onChangeKey !== undefined
              }
              fallback={
                <button
                  type="button"
                  class={pageStyles.secondaryButton}
                  onClick={() => void load()}
                >
                  Try again
                </button>
              }
            >
              <button
                type="button"
                class={pageStyles.secondaryButton}
                onClick={() => props.onChangeKey?.()}
              >
                Change admin key
              </button>
            </Show>
          </div>
        )}
      </Show>

      <Show when={usage() === null && loading()}>
        <p class={styles.none} role="status">
          Loading usage...
        </p>
      </Show>

      <Show when={usage()}>
        {(shown) => (
          <div class={styles.usage} aria-busy={loading()}>
            <Show
              when={shown().totals.rooms + shown().totals.sessions > 0}
              fallback={
                <p class={styles.none}>
                  {shown().range === 'all'
                    ? 'No room has been opened yet.'
                    : `No room was opened in the last ${RANGE_NAMES[shown().range]}.`}
                </p>
              }
            >
              <dl class={`${styles.card} ${styles.headline}`}>
                <div>
                  <dt>Sessions</dt>
                  <dd>{countText(shown().totals.sessions)}</dd>
                </div>
                <div>
                  <dt>Hours played</dt>
                  <dd>{hoursText(shown().totals.activeSeconds)}</dd>
                </div>
                <div>
                  <dt>Average length</dt>
                  <dd>{averageLength(shown().totals) ?? 'None yet'}</dd>
                </div>
                <div>
                  <dt>Players per session</dt>
                  <dd>{averagePlayers(shown().totals) ?? 'None yet'}</dd>
                </div>
              </dl>
              <div class={styles.columns}>
                <UsageByGame usage={shown()} />
                <UsageTrend range={shown().range} trend={shown().trend} />
                <UsagePacks packs={shown().packs} />
                <UsageSetups usage={shown()} />
              </div>
              <details class={styles.notes}>
                <summary>
                  <HelpCircle size={18} />
                  How this is counted
                </summary>
                <dl>
                  <For each={NOTES}>
                    {(entry) => (
                      <div>
                        <dt>{entry.term}</dt>
                        <dd>{entry.note}</dd>
                      </div>
                    )}
                  </For>
                </dl>
              </details>
            </Show>
          </div>
        )}
      </Show>
    </div>
  )
}
