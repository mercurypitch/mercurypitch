// ============================================================
// The Developer screen's "Show the update screen": the whole path, on purpose
// ============================================================
//
// A test build has a row that asks the real check as version 0.0.0, which
// only the dev server refuses (its probe floor, wrangler.jsonc). The answer
// takes the check's own path: the floor's refusal raises the block, and the
// screen shows the version installed, not the 0.0.0 claimed, with this
// platform's button. Any other answer shows no screen, and the row says what
// came back. The claim is iOS's on Android too: the server reads the claim,
// not the device, and only iOS has a probe.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { resetApiUnreachableNoticeForTests } from '@/db/api-fetch'
import { resetApiReachabilityForTests } from '@/db/api-reachability'
import type { AppIdentity } from '../../infrastructure/app-identity'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import { liftUpdateBlock } from './update-block'
import { installUpdateCheck, sendAppVersion } from './update-check'
import { UpdateRequired } from './UpdateRequired'
import { UpdateScreenRow } from './UpdateScreenRow'

const API = 'https://api.example.test'
const FLOOR = '/api/app/floor'
const PIXEL: AppIdentity = { platform: 'android', version: '2.0.0', build: '7' }
const DETAIL =
  'Asks the server as version 0.0.0. Close the app to leave the screen.'

/** The dev server: its probe refuses an iOS claim of 0.0.0 and serves the rest. */
const probe = (claim: string | null): Response =>
  claim?.startsWith('ios 0.0.0 ') === true
    ? Response.json(
        { error: 'app_update_required', platform: 'ios', floor: '0.0.1' },
        { status: 426 },
      )
    : Response.json({ served: true })

let claims: (string | null)[] = []
let stops: (() => void)[] = []
let rendered: RenderedShell | null = null

/** The API answers the check route with `answer` for each claim. */
function serve(answer: (claim: string | null) => Response): void {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: string, init?: RequestInit) => {
      const claim = new Headers(init?.headers).get('X-App-Version')
      if (new URL(input).pathname === FLOOR) claims.push(claim)
      return answer(claim)
    }),
  )
}

/** A test build's launch with `identity`, the row and the screen drawn. */
async function launch(identity: AppIdentity | null): Promise<RenderedShell> {
  const read = Promise.resolve(identity)
  stops.push(sendAppVersion(read, API))
  stops.push(installUpdateCheck(read, API))
  rendered = renderShell(() => (
    <>
      <UpdateScreenRow />
      <UpdateRequired />
    </>
  ))
  await settle()
  claims = []
  return rendered
}

async function settle(): Promise<void> {
  for (let turn = 0; turn < 4; turn += 1) {
    await new Promise((resolve) => setTimeout(resolve, 0))
  }
}

/** The row's detail line, as it reads now. */
const detail = (root: ParentNode) =>
  root.querySelector('[data-testid="dev-update-screen"] .mp-dev__row-sub')
    ?.textContent ?? ''

function press(root: ParentNode): void {
  root
    .querySelector<HTMLButtonElement>('[data-testid="dev-update-screen"]')!
    .click()
}

beforeEach(() => {
  claims = []
  vi.stubEnv('VITE_MERCURYPITCH_NATIVE_PLATFORM', '')
  resetApiReachabilityForTests()
  resetApiUnreachableNoticeForTests()
})

afterEach(() => {
  rendered?.unmount()
  rendered = null
  for (const stop of stops.reverse()) stop()
  stops = []
  liftUpdateBlock()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

describe('Show the update screen', () => {
  it('says what it does before it is pressed', async () => {
    serve(probe)
    const { container } = await launch(PIXEL)

    expect(
      container.querySelector(
        '[data-testid="dev-update-screen"] .mp-dev__row-title',
      )?.textContent,
    ).toBe('Show the update screen')
    expect(detail(container)).toBe(DETAIL)
  })

  it("asks the check as iOS's version 0.0.0 with this binary's build, on Android too", async () => {
    serve(probe)
    const { container } = await launch(PIXEL)

    press(container)
    await settle()

    expect(claims).toEqual(['ios 0.0.0 7'])
  })

  it("shows the screen on the floor's refusal, with the installed version and this platform's button", async () => {
    serve(probe)
    const { container } = await launch(PIXEL)

    press(container)
    await settle()

    const screen = container.querySelector('[data-testid="update-required"]')
    expect(screen?.textContent).toContain(
      "Version 2.0.0 no longer works with Mercury Pitch's servers.",
    )
    expect(screen?.querySelector('a')?.textContent).toBe('Open Google Play')
  })

  it.each([
    ['a served answer', () => Response.json({ served: true }), 200],
    [
      "a 426 without the floor's error",
      () => new Response(null, { status: 426 }),
      426,
    ],
  ])(
    'shows no screen on %s, and says what the server answered',
    async (_, answer, status) => {
      serve(answer)
      const { container } = await launch(PIXEL)

      press(container)
      await settle()

      expect(
        container.querySelector('[data-testid="update-required"]'),
      ).toBeNull()
      expect(detail(container)).toBe(
        `The server answered ${status}. Only the dev server refuses 0.0.0.`,
      )
    },
  )

  it('says so when the server does not answer, and shows no screen', async () => {
    serve(() => {
      throw new TypeError('Failed to fetch')
    })
    const { container } = await launch(PIXEL)

    press(container)
    await settle()

    expect(
      container.querySelector('[data-testid="update-required"]'),
    ).toBeNull()
    expect(detail(container)).toBe('The server did not answer.')
  })

  it('asks nothing in a build that reads no version, and says why', async () => {
    serve(probe)
    const { container } = await launch(null)

    press(container)
    await settle()

    expect(claims).toEqual([])
    expect(detail(container)).toBe(
      'This build reads no app version, so it cannot ask.',
    )
  })
})
