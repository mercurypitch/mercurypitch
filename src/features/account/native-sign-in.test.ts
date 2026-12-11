// The two things this module exists to get right.
//
// The nonce: it has to be the SAME string in the plugin request and in the
// worker body. Apple echoes what it is given into the identity token's
// `nonce` claim, so a mismatch is not a weaker check, it is a sign-in that
// always fails — on device, after the sheet, where nobody can read a log.
//
// The error kind: a dismissed system sheet must not print an error under the
// form, and a token the worker refuses must not read as the singer's mistake.
// Those are different consequences from the same `catch`.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/native-build', () => ({
  IS_NATIVE_BUILD: true,
  CAN_TAKE_PAYMENT: false,
}))

const mocks = vi.hoisted(() => ({
  loginWithApple: vi.fn(),
  loginWithGoogle: vi.fn(),
}))

vi.mock('@/db/services/auth-service', () => ({
  loginWithApple: (...args: unknown[]) => mocks.loginWithApple(...args),
  loginWithGoogle: (...args: unknown[]) => mocks.loginWithGoogle(...args),
}))

import { GOOGLE_SIGN_OUT_BOUND_MS, nativeSignInAvailable, NativeSignInError, registerSocialLoginBridge, resetSocialLoginBridge, signInWithApple, signInWithGoogle, signOutOfGoogle, } from '@/features/account/native-sign-in'

const SESSION = {
  token: 'jwt',
  userId: 'u-1',
  isNew: false,
  user: { authProvider: 'apple' },
}

/** A bridge that answers with whatever the test hands it. */
function bridgeReturning(answer: unknown) {
  const login = vi.fn(() => Promise.resolve(answer))
  registerSocialLoginBridge(() =>
    Promise.resolve({
      initialize: () => Promise.resolve(),
      login,
      logout: () => Promise.resolve(),
    }),
  )
  return login
}

function bridgeRejecting(error: unknown) {
  const login = vi.fn(() => Promise.reject(error))
  registerSocialLoginBridge(() =>
    Promise.resolve({
      initialize: () => Promise.resolve(),
      login,
      logout: () => Promise.resolve(),
    }),
  )
  return login
}

beforeEach(() => {
  resetSocialLoginBridge()
  mocks.loginWithApple.mockResolvedValue(SESSION)
  mocks.loginWithGoogle.mockResolvedValue(SESSION)
})

afterEach(() => {
  resetSocialLoginBridge()
  vi.clearAllMocks()
  vi.useRealTimers()
})

describe('without a registered bridge', () => {
  it('reports itself unavailable rather than throwing something opaque', async () => {
    expect(nativeSignInAvailable()).toBe(false)
    await expect(signInWithApple()).rejects.toMatchObject({
      kind: 'unavailable',
    })
  })
})

describe('signInWithApple', () => {
  it('sends the plugin and the worker the same nonce', async () => {
    const login = bridgeReturning({
      result: { idToken: 'apple-jwt', profile: { user: 'a' } },
    })

    await signInWithApple()

    const sent = login.mock.calls[0] as unknown as [string, { nonce?: string }]
    const posted = mocks.loginWithApple.mock.calls[0][0] as { nonce?: string }
    expect(sent[0]).toBe('apple')
    expect(sent[1].nonce).toMatch(/^[A-Za-z0-9_-]{43}$/)
    // Not "both present" — the SAME string. Apple puts the plugin's value in
    // the token and the worker compares it to the body's.
    expect(posted.nonce).toBe(sent[1].nonce)
  })

  it('leaves the scopes to the plugin', async () => {
    // Its default asks Apple for [.fullName, .email]. A list passed here is
    // cast unchecked to Apple's scope type, and 'name' is not known to be
    // the full-name scope: the sheet might then never offer the name.
    const login = bridgeReturning({
      result: { idToken: 'apple-jwt', profile: { user: 'a' } },
    })

    await signInWithApple()

    const sent = login.mock.calls[0] as unknown as [string, object]
    expect(sent[1]).toEqual({ nonce: expect.any(String) })
  })

  it('forwards the name and email Apple only ever sends once', async () => {
    // The plugin's own answer, as SocialLoginPlugin.swift resolves it with
    // `useProperTokenExchange` on: the code is `authorizationCode`, and
    // `accessToken` is null. Without the flag the same code comes back as
    // `accessToken.token` instead, where nothing here reads it.
    bridgeReturning({
      provider: 'apple',
      result: {
        accessToken: null,
        idToken: 'apple-jwt',
        authorizationCode: 'code-1',
        profile: {
          user: '000999.fake.0001',
          email: 'ada@example.com',
          givenName: 'Ada',
          familyName: 'Lovelace',
        },
      },
    })

    await signInWithApple()

    expect(mocks.loginWithApple.mock.calls[0][0]).toMatchObject({
      identityToken: 'apple-jwt',
      authorizationCode: 'code-1',
      user: {
        name: { firstName: 'Ada', lastName: 'Lovelace' },
        email: 'ada@example.com',
      },
    })
  })

  it('sends the name and email again on a later sign-in, from the plugin', async () => {
    // Apple sends them once, but the plugin answers every later sign-in the
    // same way: the name from what it cached for this Apple user (UserDefaults,
    // AppleProvider.swift) and the email decoded from the identity token. So
    // `user` goes up every time; the Worker lets it fill only a default handle.
    bridgeReturning({
      provider: 'apple',
      result: {
        accessToken: null,
        idToken: 'apple-jwt',
        authorizationCode: 'code-2',
        profile: {
          user: '000999.fake.0001',
          email: 'ada@example.com',
          givenName: 'Ada',
          familyName: 'Lovelace',
        },
      },
    })

    await signInWithApple()

    expect(mocks.loginWithApple.mock.calls[0][0]).toMatchObject({
      authorizationCode: 'code-2',
      user: {
        name: { firstName: 'Ada', lastName: 'Lovelace' },
        email: 'ada@example.com',
      },
    })
  })

  it('sends no empty name when the plugin has none cached', async () => {
    // A device that never saw the first authorization has only the email from
    // the token. An empty name object would ask the worker to overwrite a
    // display name with nothing.
    bridgeReturning({
      provider: 'apple',
      result: {
        accessToken: null,
        idToken: 'apple-jwt',
        authorizationCode: 'code-3',
        profile: {
          user: '000999.fake.0001',
          email: 'ada@example.com',
          givenName: null,
          familyName: null,
        },
      },
    })

    await signInWithApple()

    const posted = mocks.loginWithApple.mock.calls[0][0] as { user?: object }
    expect(posted.user).toEqual({ email: 'ada@example.com' })
  })

  it('calls a dismissed sheet cancelled, not a failure', async () => {
    bridgeRejecting({ code: 'USER_CANCELLED', message: 'The user cancelled' })

    await expect(signInWithApple()).rejects.toMatchObject({
      kind: 'cancelled',
    })
  })

  it('calls a missing identity token what it is', async () => {
    bridgeReturning({ result: { idToken: null, profile: { user: 'a' } } })

    await expect(signInWithApple()).rejects.toMatchObject({
      kind: 'invalid_token',
    })
    expect(mocks.loginWithApple).not.toHaveBeenCalled()
  })

  it('calls a refused token a configuration fault, not a network one', async () => {
    bridgeReturning({
      result: { idToken: 'apple-jwt', profile: { user: 'a' } },
    })
    mocks.loginWithApple.mockRejectedValue(
      Object.assign(new Error('invalid_token'), { status: 401 }),
    )

    const error = await signInWithApple().catch((e: unknown) => e)

    expect(error).toBeInstanceOf(NativeSignInError)
    expect(error).toMatchObject({ kind: 'invalid_token' })
  })

  it('calls a fetch that never reached the worker a network failure', async () => {
    bridgeReturning({
      result: { idToken: 'apple-jwt', profile: { user: 'a' } },
    })
    mocks.loginWithApple.mockRejectedValue(new TypeError('Failed to fetch'))

    await expect(signInWithApple()).rejects.toMatchObject({ kind: 'network' })
  })
})

describe('signInWithGoogle', () => {
  it('reads the token out of `result`, which is where the plugin puts it', async () => {
    bridgeReturning({ provider: 'google', result: { idToken: 'google-jwt' } })

    await signInWithGoogle()

    expect(mocks.loginWithGoogle.mock.calls[0][0]).toBe('google-jwt')
  })

  it('still reads a flat answer, in case a platform does not nest it', async () => {
    bridgeReturning({ idToken: 'google-jwt' })

    await signInWithGoogle()

    expect(mocks.loginWithGoogle.mock.calls[0][0]).toBe('google-jwt')
  })

  it('lets the next press try again after a failed plugin load', async () => {
    let attempts = 0
    registerSocialLoginBridge(() => {
      attempts += 1
      return attempts === 1
        ? Promise.reject(new Error('bridge gone'))
        : Promise.resolve({
            initialize: () => Promise.resolve(),
            login: () => Promise.resolve({ result: { idToken: 'google-jwt' } }),
            logout: () => Promise.resolve(),
          })
    })

    await expect(signInWithGoogle()).rejects.toMatchObject({
      kind: 'unavailable',
    })
    // A cached rejected promise would make every later press fail forever.
    await expect(signInWithGoogle()).resolves.toMatchObject({ userId: 'u-1' })
  })
})

// A sign-up's context rides to the worker untouched, for the new account's
// first mail. The sheets are the same whether or not it creates one.
describe('a sign-up context', () => {
  const SIGNUP = {
    voiceprintHint: { twin: 'Nina Simone', lowMidi: 50, highMidi: 74 },
  }

  it('goes to the worker with the Apple identity', async () => {
    bridgeReturning({ result: { idToken: 'apple-jwt' } })

    await signInWithApple(SIGNUP)

    expect(mocks.loginWithApple.mock.calls[0][1]).toEqual(SIGNUP)
  })

  it('goes to the worker with the Google identity', async () => {
    bridgeReturning({ result: { idToken: 'google-jwt' } })

    await signInWithGoogle(SIGNUP)

    expect(mocks.loginWithGoogle).toHaveBeenCalledWith('google-jwt', SIGNUP)
  })
})

describe('an account that owes a second factor', () => {
  // Both providers have to reach the code pane, and only one of them did.
  // `loginWithApple` returned the outcome from the start; `loginWithGoogle`
  // went through `postAuth`, which turns a challenge into a synthetic 409 —
  // and 409 is neither 401 nor 400, so `asServerFailure` called it `network`.
  // A singer with 2FA on was told the phone was offline, forever, and the
  // panel showed a failure box where a code field belongs.
  const CHALLENGE = { twofaRequired: true, ceremony: 'ceremony-token' }

  it('returns the Apple challenge rather than throwing', async () => {
    bridgeReturning({
      result: { idToken: 'apple-jwt', profile: { user: 'a' } },
    })
    mocks.loginWithApple.mockResolvedValue(CHALLENGE)

    await expect(signInWithApple()).resolves.toEqual(CHALLENGE)
  })

  it('returns the Google challenge the same way', async () => {
    bridgeReturning({ provider: 'google', result: { idToken: 'google-jwt' } })
    mocks.loginWithGoogle.mockResolvedValue(CHALLENGE)

    await expect(signInWithGoogle()).resolves.toEqual(CHALLENGE)
  })

  it('does not turn a challenge into a network failure', async () => {
    bridgeReturning({ provider: 'google', result: { idToken: 'google-jwt' } })
    mocks.loginWithGoogle.mockResolvedValue(CHALLENGE)

    const outcome = await signInWithGoogle().catch((e: unknown) => e)

    expect(outcome).not.toBeInstanceOf(NativeSignInError)
  })
})

// Signing out of the app has to sign the phone out of Google as well. On iOS
// the plugin's `login` restores the last Google user without showing anything
// while the Google SDK still holds one (GoogleProvider.swift,
// `restorePreviousSignIn`), so on a shared phone the next singer to press
// "Continue with Google" would be handed the previous singer's account.
describe('signOutOfGoogle', () => {
  /** A bridge whose `logout` the test controls; `login` always succeeds. */
  function bridgeWithLogout(logout: () => Promise<void>) {
    const calls: string[] = []
    const login = vi.fn(
      (provider: string, options: Record<string, unknown>) => {
        calls.push(`login:${provider}`)
        void options
        return Promise.resolve({ result: { idToken: 'google-jwt' } })
      },
    )
    const signOut = vi.fn((provider: 'google') => {
      calls.push(`logout:${provider}`)
      return logout()
    })
    registerSocialLoginBridge(() =>
      Promise.resolve({
        initialize: () => Promise.resolve(),
        login,
        logout: signOut,
      }),
    )
    return { login, logout: signOut, calls }
  }

  /** A promise and the hand that settles it. */
  function deferred() {
    let resolve: () => void = () => undefined
    const promise = new Promise<void>((done) => {
      resolve = done
    })
    return { promise, resolve }
  }

  it('signs the plugin out of Google, once', async () => {
    const plugin = bridgeWithLogout(() => Promise.resolve())

    await signOutOfGoogle()

    expect(plugin.logout).toHaveBeenCalledExactlyOnceWith('google')
  })

  it('settles at once where no plugin is registered, as on the web', async () => {
    vi.useFakeTimers()
    let settled = false

    void signOutOfGoogle().then(() => {
      settled = true
    })
    await vi.advanceTimersByTimeAsync(0)

    expect(settled).toBe(true)
  })

  it('resolves when the plugin refuses', async () => {
    bridgeWithLogout(() =>
      Promise.reject(new Error('Provider was not initialized')),
    )

    await expect(signOutOfGoogle()).resolves.toBeUndefined()
  })

  it('stops waiting on a plugin that never answers once the bound passes', async () => {
    vi.useFakeTimers()
    bridgeWithLogout(() => new Promise<void>(() => undefined))
    let settled = false

    void signOutOfGoogle().then(() => {
      settled = true
    })
    await vi.advanceTimersByTimeAsync(GOOGLE_SIGN_OUT_BOUND_MS - 1)
    const settledBeforeBound = settled
    await vi.advanceTimersByTimeAsync(1)

    expect(settledBeforeBound).toBe(false)
    expect(settled).toBe(true)
  })

  it('holds a Google sign-in back until the sign-out has gone through', async () => {
    const pending = deferred()
    const plugin = bridgeWithLogout(() => pending.promise)

    void signOutOfGoogle()
    const signIn = signInWithGoogle()
    await vi.waitFor(() => {
      expect(plugin.logout).toHaveBeenCalled()
    })
    const loggedInEarly = plugin.login.mock.calls.length
    pending.resolve()
    await signIn

    expect(loggedInEarly).toBe(0)
    expect(plugin.calls).toEqual(['logout:google', 'login:google'])
  })

  it('lets a Google sign-in go once the bound passes, even if the sign-out never answers', async () => {
    vi.useFakeTimers()
    const plugin = bridgeWithLogout(() => new Promise<void>(() => undefined))

    void signOutOfGoogle()
    const signIn = signInWithGoogle()
    await vi.advanceTimersByTimeAsync(GOOGLE_SIGN_OUT_BOUND_MS - 1)
    const loggedInEarly = plugin.login.mock.calls.length
    await vi.advanceTimersByTimeAsync(1)
    await signIn

    expect(loggedInEarly).toBe(0)
    expect(plugin.login).toHaveBeenCalledOnce()
  })

  it('keeps the one-tap sign-in after a sign-out the plugin confirmed', async () => {
    // `forcePrompt` on iOS only skips `restorePreviousSignIn`, and after a
    // confirmed `logout` there is no previous sign-in left to restore. Asking
    // for it anyway would cost a phone with one singer its one-tap sign-in.
    const plugin = bridgeWithLogout(() => Promise.resolve())

    await signOutOfGoogle()
    await signInWithGoogle()

    expect(plugin.login.mock.calls[0][1]).toEqual({
      scopes: ['email', 'profile'],
      nonce: expect.any(String),
    })
  })

  it('asks for the account sheet when the sign-out was never confirmed', async () => {
    // The Google SDK may still hold the previous singer, so the restore path
    // has to be skipped for this one sign-in.
    const plugin = bridgeWithLogout(() => Promise.reject(new Error('stuck')))

    await signOutOfGoogle()
    await signInWithGoogle()

    expect(plugin.login.mock.calls[0][1]).toMatchObject({ forcePrompt: true })
  })

  it('asks for the account sheet only until a Google sign-in goes through', async () => {
    const plugin = bridgeWithLogout(() => Promise.reject(new Error('stuck')))

    await signOutOfGoogle()
    await signInWithGoogle()
    await signInWithGoogle()

    expect(plugin.login.mock.calls[1][1]).not.toHaveProperty('forcePrompt')
  })
})
