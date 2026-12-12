// The version floor, the worker's half.
//
// A native build sends `X-App-Version: <platform> <version> <build>` with
// every API request. A build below its platform's floor gets a 426 from every
// route, and GET /api/app/floor tells an app that it is still served.
// Everything else answers exactly as before: no header, a header that does
// not parse, an unset or broken floor. These go through worker.fetch, so they
// pin the gate where it runs, not only its parser. The W numbers are the
// design's test list.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Env } from './auth'
import worker from './index'

const HEADER = 'X-App-Version'
const CHECK_PATH = '/api/app/floor'
const IOS_APP = 'capacitor://localhost'
const ANDROID_APP = 'https://localhost'

type FloorVars = Partial<
  Record<
    | 'APP_FLOOR_IOS'
    | 'APP_FLOOR_ANDROID'
    | 'APP_NEWEST_IOS'
    | 'APP_NEWEST_ANDROID',
    string
  >
>

/** A floor that refuses everything below 9.0.0, on both platforms. */
const HIGH_FLOORS: FloorVars = {
  APP_FLOOR_IOS: '9.0.0',
  APP_NEWEST_IOS: '9.0.0',
  APP_FLOOR_ANDROID: '9.0.0',
  APP_NEWEST_ANDROID: '9.0.0',
}

const IOS_FLOOR_1_0_1: FloorVars = {
  APP_FLOOR_IOS: '1.0.1',
  APP_NEWEST_IOS: '1.0.1',
}

/** Every statement the requests prepared. The gate and the check route prepare none. */
let prepared: string[] = []

/** Enough of D1 for the generic reader to answer an empty table. */
function envWith(vars: FloorVars = {}): Env {
  const statement = {
    bind: () => statement,
    all: async () => ({ results: [] }),
    first: async () => null,
    run: async () => ({}),
  }
  return {
    ADMIN_KEY: 'test-admin-key',
    ALLOWED_ORIGINS: `${IOS_APP},${ANDROID_APP}`,
    DB: {
      prepare: (sql: string) => {
        prepared.push(sql)
        return statement
      },
    },
    ...vars,
  } as unknown as Env
}

interface Call {
  method?: string
  path?: string
  /** The header's value. Left out, no header is sent. */
  version?: string
  /** The app's origin; null sends none, as a webhook does. */
  origin?: string | null
  body?: string
  vars?: FloorVars
}

function call({
  method = 'GET',
  path = CHECK_PATH,
  version,
  origin = IOS_APP,
  body,
  vars,
}: Call = {}): Promise<Response> {
  const headers = new Headers()
  if (origin !== null) headers.set('Origin', origin)
  if (version !== undefined) headers.set(HEADER, version)
  if (body !== undefined) headers.set('Content-Type', 'application/json')
  return worker.fetch(
    new Request(`https://api.test${path}`, { method, headers, body }),
    envWith(vars),
    {} as ExecutionContext,
  )
}

interface Answer {
  status: number
  body: unknown
}

/** An answer's status and JSON body, to assert on both at once. */
async function answerOf(response: Response): Promise<Answer> {
  return { status: response.status, body: await response.json() }
}

async function ask(request: Call): Promise<Answer> {
  return answerOf(await call(request))
}

/** The check route's answer to an app it serves. */
const SERVED: Answer = { status: 200, body: { served: true } }

/** The answer to an app below `floor` on `platform`, from any route. */
function refused(platform: string, floor: string): Answer {
  return {
    status: 426,
    body: { error: 'app_update_required', platform, floor },
  }
}

/** Everything written to the console, one line per call. */
function consoleLines(
  spies: readonly { mock: { calls: unknown[][] } }[],
): string[] {
  return spies.flatMap((spy) =>
    spy.mock.calls.map((args) =>
      args
        .map((arg) =>
          typeof arg === 'string' ? arg : (JSON.stringify(arg) ?? ''),
        )
        .join(' '),
    ),
  )
}

beforeEach(() => {
  prepared = []
  // No test here may reach a network.
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.reject(new Error('No network in these tests'))),
  )
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('a request without the header', () => {
  // W1
  it('reaches an ordinary route as before, and the check route serves it', async () => {
    const read = await call({ path: '/api/pricingPlans', vars: HIGH_FLOORS })
    expect(read.status).toBe(200)
    expect(await read.json()).toEqual([])

    const check = await call({ vars: HIGH_FLOORS })
    expect(await answerOf(check)).toEqual(SERVED)
    expect(check.headers.get('Cache-Control')).toBe('private, no-store')
    expect(check.headers.get('Access-Control-Allow-Origin')).toBe('*')
  })
})

describe('a header that does not parse', () => {
  // W2
  it.each([
    ['empty', ''],
    ['one field', 'ios'],
    ['two fields', 'ios 1'],
    ['four fields', 'ios 1.0.0 412 extra'],
    ['two spaces', 'ios  1.0.0 412'],
    ['a v before the version', 'ios v1.0.0 412'],
    ['four version parts', 'ios 1.0.0.1 412'],
    ['an unknown platform', 'windows 1.0.0 412'],
    ['a capitalized platform', 'iOS 1.0.0 412'],
    ['2 KB of junk', 'x'.repeat(2048)],
  ])(
    'is served when it has %s, and never answered with a 500',
    async (_name, version) => {
      expect(await ask({ version, vars: HIGH_FLOORS })).toEqual(SERVED)
    },
  )
})

describe('a version at or above its floor', () => {
  // W3
  it('is served exactly at the floor', async () => {
    expect(
      await ask({ version: 'ios 1.0.1 412', vars: IOS_FLOOR_1_0_1 }),
    ).toEqual(SERVED)
  })

  // W5
  it.each(['1.0.2', '1.1.0', '2.0.0'])(
    'is served at %s, above a floor of 1.0.1',
    async (version) => {
      expect(
        await ask({ version: `ios ${version} 412`, vars: IOS_FLOOR_1_0_1 }),
      ).toEqual(SERVED)
    },
  )
})

describe('a version below its floor', () => {
  // W4
  it('gets a 426 from the check route, an ordinary read and a write', async () => {
    const version = 'ios 1.0.0 412'
    const answers = [
      await call({ version, vars: IOS_FLOOR_1_0_1 }),
      await call({ path: '/api/pricingPlans', version, vars: IOS_FLOOR_1_0_1 }),
      await call({
        method: 'POST',
        path: '/api/pricingPlans',
        body: JSON.stringify({ label: 'Chime' }),
        version,
        vars: IOS_FLOOR_1_0_1,
      }),
    ]
    for (const response of answers) {
      expect(await answerOf(response)).toEqual(refused('ios', '1.0.1'))
      // Readable by the app: without CORS the WebView reports a network error.
      expect(response.headers.get('Access-Control-Allow-Origin')).toBe('*')
      expect(response.headers.get('Cache-Control')).toBe('private, no-store')
    }
    // Refused before any route ran: nothing was read or written.
    expect(prepared).toEqual([])
  })
})

describe('an unset floor', () => {
  // W6
  it.each([
    ['missing', {}],
    ['empty', { APP_FLOOR_IOS: '', APP_NEWEST_IOS: '' }],
    [
      'empty beside a newest version',
      { APP_FLOOR_IOS: '', APP_NEWEST_IOS: '1.0.0' },
    ],
  ])(
    'serves every version while the floor is %s',
    async (_name, vars: FloorVars) => {
      for (const version of [
        'ios 0.0.0-pr12 7',
        'ios 0.0.1 1',
        'ios 1.0.0 412',
      ]) {
        expect(await ask({ version, vars })).toEqual(SERVED)
      }
    },
  )
})

describe('the version grammar', () => {
  const FLOOR_1_0_0: FloorVars = {
    APP_FLOOR_IOS: '1.0.0',
    APP_NEWEST_IOS: '1.0.0',
  }

  // W7
  it('puts a prerelease below its release', async () => {
    expect(
      await ask({ version: 'ios 1.0.0-rc1 412', vars: FLOOR_1_0_0 }),
    ).toEqual(refused('ios', '1.0.0'))
  })

  it('ignores build metadata', async () => {
    expect(
      await ask({ version: 'ios 1.0.0+run412 412', vars: FLOOR_1_0_0 }),
    ).toEqual(SERVED)
  })

  it('reads a missing part as 0', async () => {
    expect(await ask({ version: 'ios 1.0 412', vars: FLOOR_1_0_0 })).toEqual(
      SERVED,
    )
    expect(await ask({ version: 'ios 1 412', vars: FLOOR_1_0_0 })).toEqual(
      SERVED,
    )
    expect(
      await ask({ version: 'ios 1.0 412', vars: IOS_FLOOR_1_0_1 }),
    ).toEqual(refused('ios', '1.0.1'))
  })

  it('compares each part as a number, not as text', async () => {
    expect(
      await ask({
        version: 'ios 1.10.0 412',
        vars: { APP_FLOOR_IOS: '1.9.0', APP_NEWEST_IOS: '1.10.0' },
      }),
    ).toEqual(SERVED)
  })

  it('refuses a branch build (0.0.0 and a prerelease) under a floor of 0.0.0', async () => {
    const vars: FloorVars = {
      APP_FLOOR_ANDROID: '0.0.0',
      APP_NEWEST_ANDROID: '1.0.0',
    }
    expect(
      await ask({
        version: 'android 0.0.0-feat-native-v1+run7 99',
        origin: ANDROID_APP,
        vars,
      }),
    ).toEqual(refused('android', '0.0.0'))
    expect(
      await ask({
        version: 'android 1.0.0+run7 100',
        origin: ANDROID_APP,
        vars,
      }),
    ).toEqual(SERVED)
  })
})

describe('the floors per platform', () => {
  // W8
  it('keeps the Android floor off iOS, and the iOS floor off Android', async () => {
    const android: FloorVars = {
      APP_FLOOR_ANDROID: '2.0.0',
      APP_NEWEST_ANDROID: '2.0.0',
    }
    expect(await ask({ version: 'ios 1.0.0 412', vars: android })).toEqual(
      SERVED,
    )
    expect(
      await ask({
        version: 'android 1.0.0 412',
        origin: ANDROID_APP,
        vars: android,
      }),
    ).toEqual(refused('android', '2.0.0'))

    const ios: FloorVars = { APP_FLOOR_IOS: '2.0.0', APP_NEWEST_IOS: '2.0.0' }
    expect(
      await ask({
        version: 'android 1.0.0 412',
        origin: ANDROID_APP,
        vars: ios,
      }),
    ).toEqual(SERVED)
    expect(await ask({ version: 'ios 1.0.0 412', vars: ios })).toEqual(
      refused('ios', '2.0.0'),
    )
  })
})

describe('a floor that cannot take effect', () => {
  // W9
  it.each(['1.0', 'v1.0.0', '1.0.0-rc1', 'latest'])(
    'is ignored at %s, serves the app, and is logged once',
    async (floor) => {
      const errors = vi
        .spyOn(console, 'error')
        .mockImplementation(() => undefined)
      const vars: FloorVars = { APP_FLOOR_IOS: floor, APP_NEWEST_IOS: '9.9.9' }
      expect(await ask({ version: 'ios 0.0.1 1', vars })).toEqual(SERVED)
      expect(await ask({ version: 'ios 0.0.1 1', vars })).toEqual(SERVED)
      expect(errors).toHaveBeenCalledTimes(1)
      expect(consoleLines([errors])[0]).toContain('APP_FLOOR_IOS')
    },
  )

  // W10
  it.each([
    [
      'above its newest',
      'ios',
      { APP_FLOOR_IOS: '2.0.0', APP_NEWEST_IOS: '1.5.0' },
    ],
    [
      'set while its newest is empty',
      'ios',
      { APP_FLOOR_IOS: '1.0.1', APP_NEWEST_IOS: '' },
    ],
    [
      'set while its newest is missing',
      'android',
      { APP_FLOOR_ANDROID: '1.0.1' },
    ],
    [
      'set while its newest is malformed',
      'ios',
      { APP_FLOOR_IOS: '1.0.2', APP_NEWEST_IOS: 'soon' },
    ],
  ])(
    'is ignored %s, serves the app, and is logged once',
    async (_name, platform, vars: FloorVars) => {
      const errors = vi
        .spyOn(console, 'error')
        .mockImplementation(() => undefined)
      const origin = platform === 'ios' ? IOS_APP : ANDROID_APP
      for (let attempt = 0; attempt < 2; attempt += 1) {
        expect(
          await ask({ version: `${platform} 1.0.0 1`, origin, vars }),
        ).toEqual(SERVED)
      }
      expect(errors).toHaveBeenCalledTimes(1)
    },
  )
})

describe('the preflight', () => {
  // W11
  it('allows the header, may be cached for 600 s, and is never refused', async () => {
    const response = await worker.fetch(
      new Request(`https://api.test${CHECK_PATH}`, {
        method: 'OPTIONS',
        headers: {
          Origin: IOS_APP,
          'Access-Control-Request-Method': 'GET',
          'Access-Control-Request-Headers': 'x-app-version',
          // A preflight carries only names; if one carried a value, the
          // answer would still be the preflight's.
          [HEADER]: 'ios 1.0.0 412',
        },
      }),
      envWith(IOS_FLOOR_1_0_1),
      {} as ExecutionContext,
    )
    expect(response.status).toBe(200)
    const allowed = (response.headers.get('Access-Control-Allow-Headers') ?? '')
      .split(',')
      .map((name) => name.trim().toLowerCase())
    expect(allowed).toContain('x-app-version')
    expect(response.headers.get('Access-Control-Max-Age')).toBe('600')
  })
})

describe('requests that never carry the header', () => {
  // W13: the store's webhook and Apple's deletion notices.
  it.each(['/api/billing/revenuecat', '/api/auth/apple/notifications'])(
    'reach %s the same way whatever the floors',
    async (path) => {
      vi.spyOn(console, 'error').mockImplementation(() => undefined)
      vi.spyOn(console, 'warn').mockImplementation(() => undefined)
      const body = JSON.stringify({})
      const unset = await call({ method: 'POST', path, body, origin: null })
      const high = await call({
        method: 'POST',
        path,
        body,
        origin: null,
        vars: HIGH_FLOORS,
      })
      expect(high.status).not.toBe(426)
      expect(high.status).toBe(unset.status)
      expect(await high.text()).toBe(await unset.text())
    },
  )
})

describe('the header value', () => {
  // W15: kept out of logs and storage, so it stays out of the privacy answers.
  it('is never logged or stored, a malformed one included', async () => {
    const marker = 'b9d4e1f7'
    const spies = (['log', 'info', 'warn', 'error', 'debug'] as const).map(
      (level) => vi.spyOn(console, level).mockImplementation(() => undefined),
    )
    const brokenFloor: FloorVars = {
      APP_FLOOR_IOS: 'x.y.z',
      APP_NEWEST_IOS: '1.0.0',
    }
    const cases: [string, FloorVars][] = [
      [`ios 1.0.0 ${marker}`, IOS_FLOOR_1_0_1],
      [`ios 1.0.0 ${marker}`, brokenFloor],
      [`ios ${marker} 1`, IOS_FLOOR_1_0_1],
      [marker, IOS_FLOOR_1_0_1],
    ]
    for (const [version, vars] of cases) {
      const response = await call({ version, vars })
      expect(await response.text()).not.toContain(marker)
    }
    const lines = consoleLines(spies)
    // The broken floor was logged, so the lines below are real ones.
    expect(lines.length).toBeGreaterThan(0)
    expect(lines.filter((line) => line.includes(marker))).toEqual([])
    expect(prepared).toEqual([])
  })
})
