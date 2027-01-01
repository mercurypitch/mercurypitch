// @vitest-environment node
//
// ── A write that says which version it was made from ─────────────────
//
// A phone and a computer may have the same collection open. Each sends whole
// rows, so the later write used to wipe out the earlier one without a word.
// `If-Match` names the version a write was made from: when the row has moved
// on, nothing is written and the answer carries the row as it is now.

import { DatabaseSync } from 'node:sqlite'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Env } from '../src/auth'
import worker from '../src/index'
import { applyMigrations, justAfter, justBefore, SqliteD1Database, } from './sqlite-d1'

const ID = '11111111-1111-4111-8111-111111111111'

let sqlite: DatabaseSync
let d1: SqliteD1Database
let env: Env
let writer: string
let stranger: string

interface Row {
  title: string
  updatedAt: string
  items: unknown[]
}

interface Answer {
  status: number
  /** The row, or why there is none. Each test knows which one it gets. */
  body: Row & { error?: string; current: Row }
}

async function call(
  method: string,
  path: string,
  token: string,
  body?: unknown,
  version?: string,
): Promise<Answer> {
  const response = await worker.fetch(
    new Request(`https://api.test${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        ...(version === undefined ? {} : { 'If-Match': `"${version}"` }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    }),
    env,
    {} as ExecutionContext,
  )
  const text = await response.text()
  return {
    status: response.status,
    body: JSON.parse(text === '' ? 'null' : text) as Answer['body'],
  }
}

async function register(name: string): Promise<string> {
  const response = await call('POST', '/api/auth/register', '', {
    email: `${name}@example.com`,
    password: 'secret123',
    displayName: name,
  })
  expect(response.status).toBe(200)
  return (response.body as unknown as { token: string }).token
}

const row = (title: string): Record<string, unknown> => ({
  gameId: 'quiz',
  title,
  description: '',
  locale: 'hr',
  items: [{ id: 'q1', draft: { kind: 'choice', text: { prompt: 'Ko' } } }],
})

const PATH = `/api/partyCollections/${ID}`
const save = (title: string, from?: string, token = writer) =>
  call('PATCH', PATH, token, row(title), from)
const remove = (from?: string) => call('DELETE', PATH, writer, undefined, from)

/** Creates the collection and answers with its version. */
async function create(): Promise<string> {
  const made = await call('POST', '/api/partyCollections', writer, {
    id: ID,
    ...row('Petak'),
  })
  expect(made.status).toBe(201)
  return made.body.updatedAt
}

const stored = async (): Promise<Row> => (await call('GET', PATH, writer)).body

beforeEach(async () => {
  sqlite = new DatabaseSync(':memory:')
  sqlite.exec('PRAGMA foreign_keys = ON')
  applyMigrations(sqlite)
  d1 = new SqliteD1Database(sqlite)
  env = {
    DB: d1 as unknown as D1Database,
    JWT_SECRET: 'guarded-write-integration-secret',
    ALLOWED_ORIGINS: 'http://localhost',
  }
  writer = await register('writer')
  stranger = await register('stranger')
})

afterEach(() => {
  vi.useRealTimers()
  sqlite.close()
})

describe('PATCH with If-Match', () => {
  it('writes onto the version it names, and every version has a new name', async () => {
    // A clock that stands still, as it does inside one request on Workers.
    const first = await create()
    vi.useFakeTimers({ toFake: ['Date'], now: Date.parse(first) })
    const second = await save('Subota', first)
    expect(second.status).toBe(200)
    const third = await save('Nedjelja', second.body.updatedAt)
    expect(third.status).toBe(200)
    expect(third.body.title).toBe('Nedjelja')
    expect(first < second.body.updatedAt).toBe(true)
    expect(second.body.updatedAt < third.body.updatedAt).toBe(true)
  })

  it('leaves a newer row alone and answers with it', async () => {
    const first = await create()
    await save('S mobitela', first)
    const late = await save('S računala', first)
    expect(late.status).toBe(412)
    expect(late.body.current).toEqual(await stored())
    expect((await stored()).title).toBe('S mobitela')
  })

  it('leaves it alone as well when the other write lands in between', async () => {
    const first = await create()
    justBefore(d1, /UPDATE "partyCollections"/, () => save('S mobitela', first))
    const late = await save('S računala', first)
    expect(late.status).toBe(412)
    expect(late.body.current.title).toBe('S mobitela')
    expect((await stored()).title).toBe('S mobitela')
  })

  it('answers with its own row, also when another write lands right after', async () => {
    const first = await create()
    let next = ''
    justAfter(d1, /UPDATE "partyCollections"/, async () => {
      const mine = await stored()
      next = (await save('S mobitela', mine.updatedAt)).body.updatedAt
    })
    const mine = await save('S računala', first)
    expect(mine.body.title).toBe('S računala')
    expect(mine.body.updatedAt < next).toBe(true)
    // So the next write from here notices that somebody else was there.
    const late = await save('I dalje s računala', mine.body.updatedAt)
    expect(late.status).toBe(412)
    expect((await stored()).title).toBe('S mobitela')
  })

  it('says 404 for a row that is gone, before and in between', async () => {
    const first = await create()
    justBefore(d1, /UPDATE "partyCollections"/, () => remove())
    expect((await save('x', first)).status).toBe(404)
    expect((await save('x', first)).status).toBe(404)
  })

  it('tells a stranger nothing, whatever version they name', async () => {
    const first = await create()
    for (const stamp of [first, '2020-01-01T00:00:00.000Z']) {
      const answer = await save('x', stamp, stranger)
      expect(answer).toEqual({ status: 403, body: { error: 'Forbidden' } })
    }
    expect((await stored()).title).toBe('Petak')
  })

  it('does not show a stranger the row that took over the id', async () => {
    const first = await create()
    justBefore(d1, /UPDATE "partyCollections"/, async () => {
      await remove()
      await call('POST', '/api/partyCollections', stranger, {
        id: ID,
        ...row('Tuđa'),
      })
    })
    expect(await save('x', first)).toEqual({
      status: 404,
      body: { error: 'Not found' },
    })
  })

  it.each([
    '',
    'yesterday',
    '*',
    `2026-01-01T00:00:00.000Z${'0'.repeat(60)}`,
    '+275760-09-13T00:00:00.000Z',
    '-271821-04-20T00:00:00.000Z',
  ])(
    'refuses %j as a version instead of writing without one',
    async (stamp) => {
      await create()
      expect((await save('x', stamp)).status).toBe(400)
      expect((await remove(stamp)).status).toBe(400)
      expect((await stored()).title).toBe('Petak')
    },
  )

  it('still writes without a version, as every other page does', async () => {
    await create()
    expect((await save('Bez')).status).toBe(200)
  })

  it('notices a write without a version within the same millisecond', async () => {
    const first = await create()
    vi.useFakeTimers({ toFake: ['Date'], now: Date.parse(first) })
    let mine = ''
    justBefore(d1, /UPDATE "partyCollections"/, async () => {
      mine = (await save('S računala', first)).body.updatedAt
    })
    const other = await save('Bez')
    expect(mine < other.body.updatedAt).toBe(true)
    expect((await save('I dalje s računala', mine)).status).toBe(412)
    expect((await stored()).title).toBe('Bez')
  })
})

describe('a page on another address', () => {
  it('may send the version along', async () => {
    const response = await worker.fetch(
      new Request(`https://api.test${PATH}`, {
        method: 'OPTIONS',
        headers: {
          Origin: 'http://localhost',
          'Access-Control-Request-Method': 'PATCH',
          'Access-Control-Request-Headers': 'authorization,if-match',
        },
      }),
      env,
      {} as ExecutionContext,
    )
    expect(
      response.headers.get('Access-Control-Allow-Headers')?.toLowerCase(),
    ).toContain('if-match')
  })
})

describe('DELETE with If-Match', () => {
  it('takes away the version it names', async () => {
    const first = await create()
    expect((await remove(first)).status).toBe(204)
    expect((await call('GET', PATH, writer)).status).toBe(404)
  })

  it('leaves a row somebody went on writing, and answers with it', async () => {
    const first = await create()
    justBefore(d1, /DELETE FROM "partyCollections"/, () =>
      save('Pišem dalje', first),
    )
    const late = await remove(first)
    expect(late.status).toBe(412)
    expect(late.body.current.title).toBe('Pišem dalje')
    expect((await stored()).title).toBe('Pišem dalje')
  })
})
