// ============================================================
// Play review access, in the pseudo-language
// ============================================================
//
// The row Google Play's reviewer finds, the field it opens, and what the
// screen says of a code, opened in English and turned to the pseudo-language
// while it is up. An answer can stand there for as long as the screen is
// open, so its words are read again each time they are drawn, a refusal's
// too, which the redeem brought back earlier (karaoke-review-access.ts). The
// walk is held to every message of the module (review-access.cloud.messages.ts).

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock(
  '@/features/karaoke-room/review-access.cloud.messages',
  async (importOriginal) => {
    const { noteAsked } = await import('@/tests/helpers/messages-asked')
    const { REVIEW_ACCESS } = await importOriginal<{ REVIEW_ACCESS: object }>()
    return {
      REVIEW_ACCESS: noteAsked('i18n:review-access-cloud', REVIEW_ACCESS),
    }
  },
)
const server = vi.hoisted(() => ({ base: '' }))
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

import { setAppLocale } from '@/lib/i18n/locale'
import { neverAsked } from '@/tests/helpers/messages-asked'
import { plainIn } from '@/tests/helpers/plain-letters'
import { saidIn } from '@/tests/helpers/said-in'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import { KaraokeReviewAccess } from './KaraokeReviewAccess'

let view: RenderedShell | null = null

/** The request on its way, answered by hand. */
let answer: (response: Response) => void
/** The request that no server takes. */
let lose: (error: Error) => void

beforeEach(() => {
  server.base = 'https://api.test'
  const request = async (): Promise<Response> =>
    new Promise((resolve, reject) => {
      answer = resolve
      lose = reject
    })
  vi.stubGlobal('fetch', vi.fn(request))
})

afterEach(() => {
  view?.unmount()
  view = null
  vi.unstubAllGlobals()
})

/** The screen, its field open, and a code typed there and sent. */
function redeem(): HTMLElement {
  view = renderShell(() => <KaraokeReviewAccess />)
  const root = view.container
  root
    .querySelector<HTMLElement>('[data-settings-row="karaoke-review-access"]')
    ?.click()
  const field = root.querySelector('input')
  if (field === null) throw new Error('no field for the code')
  field.value = 'REVIEW-TEST-CODE'
  field.dispatchEvent(new InputEvent('input', { bubbles: true }))
  root.querySelector('form')?.requestSubmit()
  return root
}

const asked = async (): Promise<void> =>
  vi.waitFor(() => expect(fetch).toHaveBeenCalledOnce())

/** Turns what is up, `lines` of them, and gives any left in English. */
function leftInEnglish(root: HTMLElement, lines: number): string[] {
  expect(saidIn(root)).toHaveLength(lines)

  setAppLocale('en-XA')

  expect(saidIn(root)).toHaveLength(lines)
  return plainIn(root)
}

/** The same once the screen says what came of the code. */
async function leftInAnswer(root: HTMLElement): Promise<string[]> {
  await vi.waitFor(() =>
    expect(root.querySelector('[role="status"]')).not.toBeNull(),
  )
  return leftInEnglish(root, 6)
}

const json = (status: number, body: unknown = {}): Response =>
  new Response(JSON.stringify(body), { status })

describe('review access, turned while it is on screen', () => {
  it('leaves no plain letter while a code is checked', async () => {
    const root = redeem()
    await asked()

    expect(leftInEnglish(root, 5)).toEqual([])
  })

  it.each([
    ['one song', () => answer(json(200, { granted: 1 }))],
    ['several songs', () => answer(json(200, { granted: 3 }))],
    ['an account that had them', () => answer(json(200, { already: true }))],
    ['a code that is not right', () => answer(json(403))],
    ['too many tries', () => answer(json(429))],
    ['a code that is used up', () => answer(json(409))],
    ['a server that knows no code', () => answer(json(501))],
    ['a server in trouble', () => answer(json(500))],
    ['a server that is not reached', () => lose(new TypeError('offline'))],
  ] as const)('leaves none after %s', async (_, reply) => {
    const root = redeem()
    await asked()
    reply()

    expect(await leftInAnswer(root)).toEqual([])
  })

  it('leaves none in a build that has no server', async () => {
    server.base = ''

    expect(await leftInAnswer(redeem())).toEqual([])
  })

  it('comes to every message of the module', () => {
    expect(neverAsked('i18n:review-access-cloud')).toEqual([])
  })
})
