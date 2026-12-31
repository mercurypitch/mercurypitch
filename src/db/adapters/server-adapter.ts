// ============================================================
// Server / HTTP Adapter
// ============================================================
//
// Backs the DatabaseAdapter interface with a REST API.
// Swap in for production when a backend is available.
//
// Endpoint conventions:
//   GET    /api/<entity>          → findAll
//   GET    /api/<entity>/:id      → findById
//   POST   /api/<entity>          → create
//   PATCH  /api/<entity>/:id      → update
//   DELETE /api/<entity>/:id      → delete
//   GET    /api/<entity>/count    → count

import { ApiDeadlineError, ApiUnreachableError, deadlineFor, fetchWithDeadline, } from '@/db/api-fetch'
import type { DatabaseAdapter, DbEntity, QueryOptions, Repository, WriteOptions, } from '@/db/types'
import { IS_DEV } from '@/lib/defaults'

// ── Config ──────────────────────────────────────────────────────

export interface ServerAdapterConfig {
  baseUrl: string
  /** Static headers, or a getter re-evaluated per request (e.g. auth token). */
  headers?: Record<string, string> | (() => Record<string, string>)
  /**
   * Awaited before every create/update/delete, after which `headers()` is
   * read. Lets the caller provision a cloud identity lazily — the first
   * write is what turns a visitor into a user. Reads deliberately skip it:
   * browsing must never create an account. `userAction`: the write is a
   * person's press, so an identity it provisions goes as that press too.
   */
  beforeWrite?: (options: { userAction: boolean }) => Promise<unknown>
  /**
   * Current owner of a state-changing request. Captured before `beforeWrite`
   * and checked again immediately before auth headers are read so an account
   * switch cannot send the old operation with the next account's token.
   */
  writeIdentity?: () => string
  /** Observe structured API failures before the adapter consumes their body. */
  onErrorResponse?: (status: number, body: string) => void | Promise<void>
  /**
   * A request was rejected as unauthenticated (401).
   *
   * Separate from `onErrorResponse` because the 401 is consumed here — it
   * becomes a `NoIdentityError`, which reads treat as routine — so without
   * this seam nothing downstream ever learns that a session was refused.
   */
  onUnauthorized?: () => void | Promise<void>
}

// ── Failed cloud reads ──────────────────────────────────────────
//
// A cloud read that fails degrades to an empty result so the app still loads.
// That is deliberate and stays. It does mean the console line is the only
// evidence a library is empty because something broke rather than because it
// really is empty — so the line has to be true.
//
// It was not. Every failure printed "cloud backend unreachable": a 404 on a
// route that was never deployed, a 500 that outlived its retries, a body that
// would not parse. It then named two remedies that only exist in dev. On a
// real device on 2026-09-09 that sentence sat under an empty karaoke library
// and pointed at the network, which was fine.
//
// So: say which failure it was, name the table it hit, and keep the dev
// remedies for dev. Once per distinct cause rather than once per session,
// because the second failure is usually the one worth reading.

const warnedCauses = new Set<string>()

/**
 * A response the API refused, carrying its status.
 *
 * Same message as the plain Error it replaces, so anything logging it reads
 * the same; the status is here so a caller can tell a missing row from a
 * broken backend without parsing that message, and the response body so it
 * can read what the worker said (public-text-refusal.ts).
 */
export class CloudRequestError extends Error {
  constructor(
    readonly status: number,
    message: string,
    /** The response body, verbatim; empty when there was none. */
    readonly body = '',
  ) {
    super(message)
    this.name = 'CloudRequestError'
  }
}

function describeCloudFailure(err: unknown): { cause: string; what: string } {
  if (err instanceof CloudRequestError) {
    return {
      cause: `http-${err.status}`,
      what: `the backend answered ${err.status}`,
    }
  }
  if (err instanceof ApiDeadlineError) {
    return {
      cause: 'deadline',
      what: `the backend did not answer within ${Math.round(err.deadlineMs / 1000)} s`,
    }
  }
  if (err instanceof ApiUnreachableError) {
    return {
      cause: 'unreachable',
      what: 'the backend did not answer a recent request, so this one was not sent',
    }
  }
  // The retry loop only re-throws a TypeError once it has given up, so by the
  // time one reaches here it really is the network: offline, DNS, or nothing
  // listening at all.
  if (err instanceof TypeError) {
    return { cause: 'offline', what: 'the backend could not be reached' }
  }
  return { cause: 'unknown', what: 'the read failed' }
}

function warnCloudReadFailed(entityName: string, err: unknown): void {
  if (err instanceof NoIdentityError) return // expected, not a failure
  const { cause, what } = describeCloudFailure(err)
  if (warnedCauses.has(cause)) return
  warnedCauses.add(cause)
  console.warn(
    `[db] cloud read of ${entityName} came back empty: ${what}. This device ` +
      `keeps working; anything kept in the account may be missing until it ` +
      `recovers.${
        IS_DEV
          ? ' In dev, start the worker with `pnpm dev:db`, or unset ' +
            'VITE_API_BASE_URL for full local mode.'
          : ''
      }`,
    err,
  )
}

/** Test seam: forget which causes have already been reported. */
export function resetCloudReadWarningsForTests(): void {
  warnedCauses.clear()
}

/**
 * A read of a user-scoped table with no cloud identity yet. Routine since
 * identities are provisioned lazily: a visitor who hasn't written anything
 * simply has no rows. Reads resolve empty and stay silent — only writes
 * provision (see ServerAdapterConfig.beforeWrite).
 */
export class NoIdentityError extends Error {
  constructor() {
    super('ServerAdapter: no cloud identity yet')
    this.name = 'NoIdentityError'
  }
}

// ── ServerRepository ────────────────────────────────────────────

class ServerRepository<T extends DbEntity> implements Repository<T> {
  private url: string

  constructor(
    private entityName: string,
    private config: ServerAdapterConfig,
  ) {
    this.url = `${config.baseUrl}/api/${entityName}`
  }

  private headers(): Record<string, string> {
    const extra =
      typeof this.config.headers === 'function'
        ? this.config.headers()
        : this.config.headers
    return {
      'Content-Type': 'application/json',
      ...extra,
    }
  }

  private async request<R>(
    path: string,
    init?: RequestInit,
    retries = 2,
    fixedHeaders?: Record<string, string>,
    fixedIdentity?: string,
    userAction = false,
  ): Promise<R> {
    const url = `${this.url}${path}`
    const expectedIdentity = fixedIdentity ?? this.config.writeIdentity?.()
    const headers = { ...(fixedHeaders ?? this.headers()), ...init?.headers }
    // An anonymous account can upgrade without changing its user id. Only
    // the exact credential that failed may invalidate the current session.
    const requestCredential = new Headers(headers).get('authorization')
    const ownsCurrentSession = (): boolean =>
      (expectedIdentity === undefined ||
        this.config.writeIdentity?.() === expectedIdentity) &&
      new Headers(this.headers()).get('authorization') === requestCredential

    // One deadline for the whole request, retries and their waits included.
    // A network that holds requests to the API host for a minute used to cost
    // a read three of those minutes, because the TypeError the hold finally
    // ended in was retried twice with no deadline on any attempt. Now an
    // attempt gets what is left of the deadline, a retry happens only while
    // some is left, and an attempt that runs out of it ends the request with
    // an ApiDeadlineError, which is never retried (it is not a TypeError).
    // A refusal that comes back at once is still retried as before.
    //
    // While the API is out of reach the first attempt is refused at once
    // with an ApiUnreachableError, which is not retried either. The attempts
    // after a first one that went out are marked `retry`, so the request
    // that found the API out of reach still gets its own retries: a
    // connection reset is the commonest network error, and the retry is what
    // gets past it. A read or a write a person asked for (`userAction`: Try
    // again, Unpublish) goes even inside that window: its first attempt as
    // their press, the rest as retries.
    const deadlineMs = deadlineFor(init)
    const giveUpAt = Date.now() + deadlineMs
    const timeLeft = (): number => giveUpAt - Date.now()
    const backoff = (attempt: number): number =>
      Math.pow(2, attempt) * 200 + Math.random() * 100

    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const res = await fetchWithDeadline(
          url,
          { ...init, headers },
          {
            deadlineMs: timeLeft(),
            retry: attempt > 0,
            userAction: userAction && attempt === 0,
          },
        ).catch((err: unknown) => {
          // Say how long the request had, not what its last attempt had left.
          throw err instanceof ApiDeadlineError
            ? new ApiDeadlineError(url, deadlineMs)
            : err
        })

        // Retry on 5xx server errors or 429 rate limits, while there is time;
        // without it, this response is the answer.
        if ((res.status >= 500 || res.status === 429) && attempt < retries) {
          const delay = backoff(attempt)
          if (delay < timeLeft()) {
            await new Promise((r) => setTimeout(r, delay))
            continue
          }
        }

        if (res.status === 401) {
          // Tell auth before swallowing this. The same identity guard as
          // below: an account switch mid-flight must not sign the NEW
          // account out on the old one's rejection.
          if (ownsCurrentSession()) {
            await this.config.onUnauthorized?.()
          }
          throw new NoIdentityError()
        }

        if (!res.ok) {
          const body = await res.text().catch(() => '')
          if (ownsCurrentSession()) {
            await this.config.onErrorResponse?.(res.status, body)
          }
          throw new CloudRequestError(
            res.status,
            `ServerAdapter: ${res.status} ${res.statusText} on ${url}${body ? ` — ${body}` : ''}`,
            body,
          )
        }

        // 204 No Content for delete
        if (res.status === 204) return undefined as R
        return res.json() as Promise<R>
      } catch (err) {
        if (attempt < retries && err instanceof TypeError) {
          // Network error (offline, DNS failure): retry, if time is left.
          const delay = backoff(attempt)
          if (delay < timeLeft()) {
            await new Promise((r) => setTimeout(r, delay))
            continue
          }
        }
        throw err
      }
    }

    throw new Error(
      `ServerAdapter: request failed after ${retries + 1} attempts`,
    )
  }

  private async prepareWrite(userAction: boolean): Promise<{
    headers: Record<string, string>
    identity?: string
  }> {
    const expectedIdentity = this.config.writeIdentity?.()
    await this.config.beforeWrite?.({ userAction })
    if (
      expectedIdentity !== undefined &&
      this.config.writeIdentity?.() !== expectedIdentity
    ) {
      throw new Error('ServerAdapter: write identity changed before dispatch')
    }
    // Freeze the credential in the same continuation as the identity check.
    // A later account switch cannot replace it while the caller resumes or a
    // network retry waits; this operation remains owned by its initiator.
    return { headers: this.headers(), identity: expectedIdentity }
  }

  /** A read: sent as a person's press when they asked for it (`userAction`). */
  private read<R>(path: string, userAction = false): Promise<R> {
    return this.request<R>(path, undefined, 2, undefined, undefined, userAction)
  }

  async findById(
    id: string,
    opts?: Pick<QueryOptions<T>, 'userAction'>,
  ): Promise<T | null> {
    try {
      return await this.read<T>(`/${encodeURIComponent(id)}`, opts?.userAction)
    } catch (err) {
      warnCloudReadFailed(this.entityName, err)
      return null
    }
  }

  async findAll(opts?: QueryOptions<T>): Promise<T[]> {
    const params = new URLSearchParams()
    if (opts?.where) {
      for (const [k, v] of Object.entries(opts.where)) {
        if (v !== undefined) params.set(`where[${k}]`, String(v))
      }
    }
    if (opts?.orderBy !== undefined) {
      params.set('orderBy', String(opts.orderBy))
      if (opts.orderDir) params.set('orderDir', opts.orderDir)
    }
    if (opts?.limit !== undefined) params.set('limit', String(opts.limit))
    if (opts?.offset !== undefined) params.set('offset', String(opts.offset))
    const qs = params.toString()
    try {
      return await this.read<T[]>(qs ? `?${qs}` : '', opts?.userAction)
    } catch (err) {
      warnCloudReadFailed(this.entityName, err)
      if (opts?.throwOnError === true) throw err
      return []
    }
  }

  /** A write: sent as a person's press when they asked for it (`userAction`). */
  async create(
    entity: Omit<T, 'id' | 'createdAt' | 'updatedAt'>,
    opts?: WriteOptions,
  ): Promise<T> {
    const userAction = opts?.userAction === true
    const prepared = await this.prepareWrite(userAction)
    return this.request<T>(
      '',
      {
        method: 'POST',
        // The row's id, minted once, outside the retry loop: a create that
        // committed but lost its response is retried under the same id, and
        // the worker answers with that row instead of saving a second one.
        body: JSON.stringify({ ...entity, id: globalThis.crypto.randomUUID() }),
      },
      2,
      prepared.headers,
      prepared.identity,
      userAction,
    )
  }

  async update(
    id: string,
    patch: Partial<Omit<T, 'id' | 'createdAt'>>,
    opts?: WriteOptions,
  ): Promise<T> {
    const userAction = opts?.userAction === true
    const prepared = await this.prepareWrite(userAction)
    return this.request<T>(
      `/${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(patch),
      },
      2,
      prepared.headers,
      prepared.identity,
      userAction,
    )
  }

  async delete(id: string, opts?: WriteOptions): Promise<void> {
    const userAction = opts?.userAction === true
    const prepared = await this.prepareWrite(userAction)
    await this.request(
      `/${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
      },
      2,
      prepared.headers,
      prepared.identity,
      userAction,
    )
  }

  async count(opts?: QueryOptions<T>): Promise<number> {
    const params = new URLSearchParams()
    if (opts?.where) {
      for (const [k, v] of Object.entries(opts.where)) {
        if (v !== undefined) params.set(`where[${k}]`, String(v))
      }
    }
    const qs = params.toString()
    try {
      const result = await this.read<{ count: number }>(
        `/count${qs ? `?${qs}` : ''}`,
        opts?.userAction,
      )
      return result.count
    } catch (err) {
      warnCloudReadFailed(this.entityName, err)
      if (opts?.throwOnError === true) throw err
      return 0
    }
  }
}

// ── ServerAdapter ───────────────────────────────────────────────

export class ServerAdapter implements DatabaseAdapter {
  readonly schemaVersion = 1
  private repositories = new Map<string, Repository<DbEntity>>()

  constructor(private config: ServerAdapterConfig) {}

  getRepository<T extends DbEntity>(entityName: string): Repository<T> {
    const existing = this.repositories.get(entityName)
    if (existing) return existing as Repository<T>

    const repo = new ServerRepository<T>(entityName, this.config)
    this.repositories.set(entityName, repo as Repository<DbEntity>)
    return repo
  }

  async transaction<R>(fn: (db: DatabaseAdapter) => Promise<R>): Promise<R> {
    // Server adapter has no true transaction support —
    // the server handles atomicity per-endpoint.
    return fn(this)
  }

  async destroy(): Promise<void> {
    this.repositories.clear()
  }
}
