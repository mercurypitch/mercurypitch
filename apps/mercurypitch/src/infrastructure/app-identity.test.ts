// ============================================================
// The app's identity: what the installed binary says it is, read once
// ============================================================
//
// The version floor compares the version a build reports with the oldest the
// API still serves, so the number has to be the binary's own: the
// CFBundleShortVersionString on iOS and the versionName on Android, as
// App.getInfo() reports them, with the platform from Capacitor. Read once a
// launch, and never waited for past a bound: a launch whose plugin does not
// answer goes on without the number rather than without its requests.

import { App } from '@capacitor/app'
import { Capacitor } from '@capacitor/core'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { APP_IDENTITY_BOUND_MS, readAppIdentity, resetAppIdentityForTests, versionClaim, } from './app-identity'

vi.mock('@capacitor/app', () => ({ App: { getInfo: vi.fn() } }))
vi.mock('@capacitor/core', () => ({ Capacitor: { getPlatform: vi.fn() } }))

const INFO = {
  name: 'Mercury Pitch',
  id: 'com.irchiinnuss.mercurypitch',
  version: '1.0.0',
  build: '412',
}

beforeEach(() => {
  resetAppIdentityForTests()
  vi.mocked(App.getInfo).mockReset()
  vi.mocked(App.getInfo).mockResolvedValue(INFO)
  vi.mocked(Capacitor.getPlatform).mockReset()
  vi.mocked(Capacitor.getPlatform).mockReturnValue('ios')
})

afterEach(() => {
  vi.useRealTimers()
})

describe('the identity of the installed binary', () => {
  it('is its platform, its version as the store shows it, and its build', async () => {
    const identity = await readAppIdentity()

    expect(identity).toEqual({
      platform: 'ios',
      version: '1.0.0',
      build: '412',
    })
  })

  it('names an Android build by its versionName and versionCode', async () => {
    vi.mocked(Capacitor.getPlatform).mockReturnValue('android')
    vi.mocked(App.getInfo).mockResolvedValue({
      ...INFO,
      version: '0.0.0-pr12+run88',
      build: '1',
    })

    const identity = await readAppIdentity()

    expect(identity).toEqual({
      platform: 'android',
      version: '0.0.0-pr12+run88',
      build: '1',
    })
  })

  it('is nobody on the web, without asking the plugin', async () => {
    vi.mocked(Capacitor.getPlatform).mockReturnValue('web')

    const identity = await readAppIdentity()

    expect(identity).toBeNull()
    expect(App.getInfo).not.toHaveBeenCalled()
  })

  it('is nobody when the plugin fails, and nothing throws', async () => {
    vi.mocked(App.getInfo).mockRejectedValue(new Error('Not implemented.'))

    await expect(readAppIdentity()).resolves.toBeNull()
  })

  it('is nobody when the binary reports no version', async () => {
    vi.mocked(App.getInfo).mockResolvedValue({ ...INFO, version: '' })

    await expect(readAppIdentity()).resolves.toBeNull()
  })

  it('asks the plugin once a launch, however often it is read', async () => {
    const reads = await Promise.all([
      readAppIdentity(),
      readAppIdentity(),
      readAppIdentity(),
    ])
    await readAppIdentity()

    expect(App.getInfo).toHaveBeenCalledTimes(1)
    expect(new Set(reads).size).toBe(1)
  })

  it('stops waiting at its bound, and is nobody for the rest of the launch', async () => {
    vi.useFakeTimers()
    vi.mocked(App.getInfo).mockReturnValue(new Promise(() => undefined))
    let answer: unknown = 'unanswered'
    void readAppIdentity().then((identity) => {
      answer = identity
    })

    await vi.advanceTimersByTimeAsync(APP_IDENTITY_BOUND_MS - 1)
    const beforeTheBound = answer
    await vi.advanceTimersByTimeAsync(1)

    expect(APP_IDENTITY_BOUND_MS).toBe(2_000)
    expect(beforeTheBound).toBe('unanswered')
    expect(answer).toBeNull()
    await expect(readAppIdentity()).resolves.toBeNull()
    expect(App.getInfo).toHaveBeenCalledTimes(1)
  })
})

describe('the claim a request carries', () => {
  it('is the platform, the version and the build, split by single spaces', () => {
    expect(
      versionClaim({ platform: 'ios', version: '1.0.0', build: '412' }),
    ).toBe('ios 1.0.0 412')
  })
})
