// ── WebAuthn, the browser half ───────────────────────────────────────
//
// `navigator.credentials` speaks ArrayBuffers; the server speaks JSON. This
// converts between them and nothing else — no fetching, no state — so the
// awkward part is in one place and the service above it reads like the
// protocol it implements.
//
// @simplewebauthn/browser does exactly this too, and is deliberately not a
// dependency: it is about sixty lines of base64url, and the server package is
// already carrying the part that genuinely should not be hand-rolled (CBOR,
// COSE, attestation).

import { appLocale } from '@/lib/i18n/locale'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { failureLine, isNoAnswer, NO_ANSWER_TEXT } from '@/lib/no-answer-copy'
import { WEBAUTHN } from './webauthn.messages'

export function base64UrlToBytes(value: string): Uint8Array {
  const padded = value.replace(/-/g, '+').replace(/_/g, '/')
  const binary = atob(padded + '='.repeat((4 - (padded.length % 4)) % 4))
  return Uint8Array.from(binary, (c) => c.charCodeAt(0))
}

export function bytesToBase64Url(buffer: ArrayBuffer): string {
  let binary = ''
  for (const byte of new Uint8Array(buffer)) {
    binary += String.fromCharCode(byte)
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

/**
 * Is there an authenticator here at all?
 *
 * Checked before showing any passkey control. A "Sign in with a passkey"
 * button on a browser with no platform authenticator is a button that opens a
 * dialog saying no — which reads as the site being broken.
 */
export function passkeysSupported(): boolean {
  // Never inside the app shells. Both WebViews DECLARE `PublicKeyCredential`
  // and then behave unlike a browser: a passkey needs associated-domains on
  // iOS and Digital Asset Links on Android, neither of which V1-1 ships, so
  // the feature-detect says yes and the ceremony fails at the system dialog.
  // Answering false here is what removes the button, the autofill request and
  // the Settings section together — every one of them asks this, directly or
  // through the two helpers below.
  if (IS_NATIVE_BUILD) return false
  return (
    typeof window !== 'undefined' &&
    typeof window.PublicKeyCredential === 'function' &&
    typeof navigator.credentials?.create === 'function'
  )
}

/**
 * Whether the browser can offer passkeys through form autofill.
 *
 * This is the mechanism behind "your password manager suggests the passkey":
 * a `get()` with conditional mediation shows NOTHING on its own. The browser
 * checks its own credential store and, if it holds one for this site, offers it
 * in the autofill dropdown of a field tagged `autocomplete="webauthn"`. If it
 * holds none, nothing appears and the promise simply never settles.
 *
 * That indirection is the point. There is no API that answers "does this person
 * have a passkey here" — it would be a fingerprinting vector — so the browser
 * answers it privately, to the person, and never to the page.
 */
export async function conditionalMediationAvailable(): Promise<boolean> {
  if (!passkeysSupported()) return false
  try {
    const check = window.PublicKeyCredential.isConditionalMediationAvailable
    if (typeof check !== 'function') return false
    return await check.call(window.PublicKeyCredential)
  } catch {
    return false
  }
}

/** Whether this device can do the biometric/PIN gesture a passkey requires. */
export async function platformAuthenticatorAvailable(): Promise<boolean> {
  if (!passkeysSupported()) return false
  try {
    return await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()
  } catch {
    return false
  }
}

/**
 * The JSON shapes the server sends.
 *
 * Declared structurally rather than by intersecting the DOM types: in those,
 * `challenge` is a BufferSource, and intersecting it with `string` produces a
 * field nothing can satisfy.
 */
interface CredentialDescriptorJson {
  id: string
  type: 'public-key'
  transports?: AuthenticatorTransport[]
}

interface CreationOptionsJson {
  challenge: string
  user: { id: string; name: string; displayName: string }
  excludeCredentials?: CredentialDescriptorJson[]
  [key: string]: unknown
}

interface RequestOptionsJson {
  challenge: string
  allowCredentials?: CredentialDescriptorJson[]
  [key: string]: unknown
}

/** The server's JSON options, with the base64url fields turned back into bytes. */
function toCreationOptions(
  options: Record<string, unknown>,
): PublicKeyCredentialCreationOptions {
  const raw = options as unknown as CreationOptionsJson
  return {
    ...raw,
    challenge: base64UrlToBytes(raw.challenge),
    user: { ...raw.user, id: base64UrlToBytes(raw.user.id) },
    excludeCredentials: raw.excludeCredentials?.map((c) => ({
      ...c,
      id: base64UrlToBytes(c.id),
    })),
  } as unknown as PublicKeyCredentialCreationOptions
}

function toRequestOptions(
  options: Record<string, unknown>,
): PublicKeyCredentialRequestOptions {
  const raw = options as unknown as RequestOptionsJson
  return {
    ...raw,
    challenge: base64UrlToBytes(raw.challenge),
    allowCredentials: raw.allowCredentials?.map((c) => ({
      ...c,
      id: base64UrlToBytes(c.id),
    })),
  } as unknown as PublicKeyCredentialRequestOptions
}

/** The browser came back with no passkey: it made none, or none was picked. */
class NoPasskeyError extends Error {
  readonly step: 'created' | 'offered'

  constructor(step: 'created' | 'offered') {
    super(`no passkey ${step}`)
    this.name = 'NoPasskeyError'
    this.step = step
  }
}

/** Run the create ceremony and shape the result the way the server reads it. */
export async function createCredential(
  options: Record<string, unknown>,
): Promise<Record<string, unknown>> {
  const credential = (await navigator.credentials.create({
    publicKey: toCreationOptions(options),
  })) as PublicKeyCredential | null
  if (credential === null) throw new NoPasskeyError('created')
  const response = credential.response as AuthenticatorAttestationResponse
  return {
    id: credential.id,
    rawId: bytesToBase64Url(credential.rawId),
    type: credential.type,
    clientExtensionResults: credential.getClientExtensionResults(),
    response: {
      clientDataJSON: bytesToBase64Url(response.clientDataJSON),
      attestationObject: bytesToBase64Url(response.attestationObject),
      transports: response.getTransports?.() ?? [],
    },
  }
}

/**
 * Run the get ceremony and shape the assertion the way the server reads it.
 *
 * With `conditional`, nothing is shown until the person picks the passkey from
 * their autofill dropdown — so the call can sit pending for the whole time a
 * sign-in form is on screen, and MUST be given a signal that is aborted when
 * that form goes away. An orphaned conditional request keeps the browser's
 * autofill wired to a page that has moved on.
 */
export async function getCredential(
  options: Record<string, unknown>,
  opts: { conditional?: boolean; signal?: AbortSignal } = {},
): Promise<Record<string, unknown>> {
  const credential = (await navigator.credentials.get({
    publicKey: toRequestOptions(options),
    ...(opts.conditional === true ? { mediation: 'conditional' as const } : {}),
    ...(opts.signal === undefined ? {} : { signal: opts.signal }),
  })) as PublicKeyCredential | null
  if (credential === null) throw new NoPasskeyError('offered')
  const response = credential.response as AuthenticatorAssertionResponse
  return {
    id: credential.id,
    rawId: bytesToBase64Url(credential.rawId),
    type: credential.type,
    clientExtensionResults: credential.getClientExtensionResults(),
    response: {
      clientDataJSON: bytesToBase64Url(response.clientDataJSON),
      authenticatorData: bytesToBase64Url(response.authenticatorData),
      signature: bytesToBase64Url(response.signature),
      userHandle:
        response.userHandle === null
          ? null
          : bytesToBase64Url(response.userHandle),
    },
  }
}

/**
 * Turn a WebAuthn exception into a sentence worth showing.
 *
 * The DOM names are precise and useless to a reader: NotAllowedError is what
 * both "you cancelled" and "it timed out" raise, and showing it verbatim is
 * how a cancelled dialog ends up looking like a failure of the site.
 *
 * Read it where the line is drawn, from the error the screen kept, so the
 * line follows a change of language.
 */
export function describeWebAuthnError(err: unknown): string {
  if (err instanceof DOMException) {
    // An aborted conditional request is the page tidying up after itself, not
    // anything the reader did. It must never reach the screen.
    if (err.name === 'AbortError') return ''
    if (err.name === 'NotAllowedError') return WEBAUTHN.cancelled
    if (err.name === 'InvalidStateError') return WEBAUTHN.already
    if (err.name === 'SecurityError') return WEBAUTHN.address
  }
  if (err instanceof NoPasskeyError) return WEBAUTHN.none(err.step)
  // What our own servers said, or did not. In English it is drawn as it came,
  // and in another language never.
  if (appLocale() !== 'en') return failureLine(err, WEBAUTHN.failed)
  if (isNoAnswer(err)) return NO_ANSWER_TEXT
  return err instanceof Error ? err.message : WEBAUTHN.failed
}
