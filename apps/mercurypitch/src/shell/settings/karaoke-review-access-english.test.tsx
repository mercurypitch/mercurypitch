// ============================================================
// Play review access in English, pinned before its words move
// ============================================================
//
// The row Google Play's reviewer finds, the field it opens, and what the
// screen says of a code: each answer the server can give, a server that does
// not answer, and a build that has none. The line is read on the screen,
// under the field, from the server's own answer, so what is asked and what
// is said are held together.
//
// Written before the words moved into their messages module, and left as it
// was by the move.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const server = vi.hoisted(() => ({
  base: 'https://api.test',
  answer: async (): Promise<Response> => Promise.reject(new Error('unset')),
}))
vi.mock('@/lib/defaults', async (importOriginal) => {
  const defaults = await importOriginal<Record<string, unknown>>()
  return {
    ...defaults,
    get API_BASE_URL() {
      return server.base
    },
  }
})
vi.mock('@/db/services/auth-service', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  requireAuth: async () => Promise.resolve(true),
}))
vi.mock('@/features/karaoke-room/karaoke-songs', () => ({
  refreshKaraokeSongs: async () => Promise.resolve(undefined),
}))

import { saidIn } from '@/tests/helpers/said-in'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import { KaraokeReviewAccess } from './KaraokeReviewAccess'

let view: RenderedShell | null = null

beforeEach(() => {
  server.base = 'https://api.test'
  vi.stubGlobal('fetch', async () => server.answer())
})

afterEach(() => {
  view?.unmount()
  view = null
  vi.unstubAllGlobals()
})

/** The screen's lines with the field closed: the group's name, spoken and
 *  drawn, and the row's label over its second line. */
const CLOSED = [
  'name: App review',
  'App review',
  "Review accessFor Google Play's reviewers",
]

/** The screen, its field open and a code in it. */
function open(): HTMLElement {
  view = renderShell(() => <KaraokeReviewAccess />)
  const root = view.container
  expect(saidIn(root)).toEqual(CLOSED)
  root
    .querySelector<HTMLElement>('[data-settings-row="karaoke-review-access"]')
    ?.click()
  const field = root.querySelector('input')
  if (field === null) throw new Error('no field for the code')
  field.value = 'REVIEW-TEST-CODE'
  field.dispatchEvent(new InputEvent('input', { bubbles: true }))
  return root
}

const send = (root: HTMLElement): void => {
  root.querySelector('form')?.requestSubmit()
}

const answered = (status: number, body: unknown = {}) =>
  new Response(JSON.stringify(body), { status })

/** What the screen says of an answer the app does not know. */
const NOT_CHECKED = 'The code could not be checked. Try again.'

describe('review access on the screen', () => {
  it('names the row, the field and the button, and says it is checking', async () => {
    let answer: (response: Response) => void = () => undefined
    server.answer = async () =>
      new Promise((resolve) => {
        answer = resolve
      })
    const root = open()
    const before = saidIn(root)
    send(root)
    const checking = saidIn(root)
    // The code is asked about once the phone has its identity.
    await vi.waitFor(() => {
      answer(answered(200, { granted: 3 }))
      expect(root.querySelector('[role="status"]')).not.toBeNull()
    })

    expect(before).toEqual([...CLOSED, 'Review code', 'Redeem'])
    expect(checking).toEqual([...CLOSED, 'Review code', 'Checking…'])
    expect(saidIn(root)).toEqual([
      ...CLOSED,
      'Review code',
      '3 songs are yours.',
      'Redeem',
    ])
  })

  it.each([
    ['one song', 200, { granted: 1 }, '1 song is yours.'],
    ['several', 200, { granted: 12 }, '12 songs are yours.'],
    [
      'an account that had them',
      200,
      { granted: 0, already: true },
      'This account has its review songs already.',
    ],
    ['an answer without songs', 200, {}, NOT_CHECKED],
    ['403', 403, {}, 'That code is not right.'],
    ['429', 429, {}, 'Too many tries. Try again in an hour.'],
    ['409', 409, {}, 'Review access is used up.'],
    ['501', 501, {}, 'Review access is not available yet.'],
    ['500', 500, {}, NOT_CHECKED],
  ] as const)('says what came of a code: %s', async (_, status, body, line) => {
    server.answer = async () => Promise.resolve(answered(status, body))
    const root = open()
    send(root)

    await vi.waitFor(() =>
      expect(root.querySelector('[role="status"]')?.textContent).toBe(line),
    )
  })

  it.each([
    [
      'a server that is not reached',
      'https://api.test',
      'The server could not be reached. Try again.',
    ],
    ['no server at all', '', 'Review access is not available yet.'],
  ])('says so of %s', async (_, base, line) => {
    server.base = base
    server.answer = async () => Promise.reject(new TypeError('offline'))
    const root = open()
    send(root)

    await vi.waitFor(() =>
      expect(root.querySelector('[role="status"]')?.textContent).toBe(line),
    )
  })
})
