// ============================================================
// Relay meter — how much the relay has sent, as Cloudflare counts it
// ============================================================
//
// Cloudflare's analytics know it to the minute, for all our relays together
// and for each access, some two minutes later. Reading them takes a token that
// may read analytics and nothing else (docs/plans/jam-cloudflare-turn.md).

const ANALYTICS_URL = 'https://api.cloudflare.com/client/v4/graphql'
/** How long an answer may take. Nobody has to wait for all of it. */
const PATIENCE_MS = 20_000
const DAY_MS = 24 * 60 * 60 * 1000
/** Whatever day a bill starts on, its month lies inside the last 31 days. */
const MONTH_DAYS = 31
/** The accesses that sent the most, as many as are looked at. */
const BUSIEST = 50

export interface MeterEnv {
  RELAY_USAGE_TOKEN?: string
  RELAY_ACCOUNT_ID?: string
}

/** What was sent, in bytes. */
export interface Reading {
  /** When it was read. */
  at: number
  /** In the last 31 days, today among them. */
  month: number
  today: number
  /** Today, by each access's username, the most first. */
  busiest: [username: string, bytes: number][]
}

/** The day of a time, as Cloudflare counts days: in UTC. */
export const dayOf = (time: number): string =>
  new Date(time).toISOString().slice(0, 10)

export const hasMeter = (env: MeterEnv): boolean =>
  (env.RELAY_USAGE_TOKEN ?? '') !== '' &&
  /^[0-9a-f]{32}$/.test(env.RELAY_ACCOUNT_ID ?? '')

/** The question, with nothing in it but our own account and the time. It ends
 * at this very second, so that no two are the same: one that Cloudflare had
 * before gets the answer from then, a quarter of an hour later and more. */
export function meterQuery(account: string, now: number): string {
  const until = `${new Date(now).toISOString().slice(0, 19)}Z`
  const since = (time: number): string =>
    `{ datetime_geq: "${dayOf(time)}T00:00:00Z", datetime_leq: "${until}" }`
  const today = since(now)
  const month = since(now - (MONTH_DAYS - 1) * DAY_MS)
  const sent = 'callsTurnUsageAdaptiveGroups'
  return `query {
  viewer {
    accounts(filter: { accountTag: "${account}" }) {
      month: ${sent}(limit: 1, filter: ${month}) {
        sum { egressBytes }
      }
      today: ${sent}(limit: 1, filter: ${today}) {
        sum { egressBytes }
      }
      busiest: ${sent}(
        limit: ${BUSIEST}
        filter: ${today}
        orderBy: [sum_egressBytes_DESC]
      ) {
        dimensions { username }
        sum { egressBytes }
      }
    }
  }
}`
}

interface Group {
  dimensions?: { username?: unknown }
  sum?: { egressBytes?: unknown }
}

/** The bytes of a group. Anything but a count is no answer to go by. */
function bytesOf(group: Group): number {
  const bytes = group.sum?.egressBytes
  if (typeof bytes !== 'number' || !(bytes >= 0)) throw new Error('no count')
  return bytes
}

/** All of a list: none at all is 0, no list is no answer. */
function total(groups: unknown): number {
  if (!Array.isArray(groups)) throw new Error('no list')
  return groups.reduce<number>((sum, group: Group) => sum + bytesOf(group), 0)
}

function readingOf(answer: unknown, at: number): Reading {
  const { data, errors } = answer as {
    data?: { viewer?: { accounts?: Record<string, unknown>[] } }
    errors?: { message?: unknown }[] | null
  }
  const [problem] = errors ?? []
  if (problem !== undefined) throw new Error(String(problem.message))
  // A token without access to the account gets an empty list, not an error.
  const account = data?.viewer?.accounts?.[0]
  if (account === undefined) throw new Error('no access to the account')
  const busiest = account.busiest as Group[]
  return {
    at,
    month: total(account.month),
    today: total(account.today),
    busiest: busiest.map((group) => [
      String(group.dimensions?.username ?? ''),
      bytesOf(group),
    ]),
  }
}

/** Reads the meter, or throws what kept it from an answer. */
export async function readMeter(
  env: MeterEnv,
  now: number,
  fetchImpl: typeof fetch = fetch,
): Promise<Reading> {
  const response = await fetchImpl(ANALYTICS_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.RELAY_USAGE_TOKEN ?? ''}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      query: meterQuery(env.RELAY_ACCOUNT_ID ?? '', now),
    }),
    signal: AbortSignal.timeout(PATIENCE_MS),
  })
  if (!response.ok) throw new Error(`status ${response.status}`)
  return readingOf(await response.json(), now)
}
