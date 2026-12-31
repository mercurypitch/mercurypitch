// ============================================================
// Mic errors — what a failed microphone open is called, and what it tells the person
// ============================================================
//
// MicManager (mic-manager.ts) classifies every getUserMedia failure into one
// of a few kinds, so a surface can tell a denial it cannot retry from a busy
// device it can, and names the two refusals of its own: another tab holding
// the microphone, and an input of its own asked for again before it opened.
//
// Code asks an error for its kind. Its message is for the person, in the
// language the app is showing when it is read.

import { MIC_ERRORS, MIC_ERRORS_ENGLISH } from './mic-errors.messages'
import { IS_NATIVE_BUILD } from './native-build'

export type MicErrorKind =
  | 'permission-denied'
  | 'device-busy'
  | 'no-device'
  /** Another MercuryPitch tab holds the mic. Offer a hand-off, not a retry. */
  | 'held-elsewhere'
  | 'unknown'

export interface MicError {
  kind: MicErrorKind
  /** What to tell the person. Read it where it is drawn. */
  message: string
}

/** A failure that says one of our own sentences. */
function saying(
  kind: MicErrorKind,
  sentence: keyof typeof MIC_ERRORS_ENGLISH,
): MicError {
  return {
    kind,
    get message() {
      // The rooms of the phone app say it in words of their own, by the kind.
      return (IS_NATIVE_BUILD ? MIC_ERRORS_ENGLISH : MIC_ERRORS)[sentence]
    },
  }
}

/**
 * The error name openDevice throws where the page cannot ask for a microphone
 * at all: no navigator.mediaDevices, as on an insecure origin, in some
 * embedded views and in some television browsers. Reaching through it anyway
 * threw a TypeError whose raw text became the copy.
 */
export const NO_CAPTURE = 'NoCaptureError'

export function classifyError(err: unknown): MicError {
  const name = (err as { name?: string } | null | undefined)?.name
  const rawMessage = (err as { message?: string } | null | undefined)?.message
  switch (name) {
    case 'NotAllowedError':
    case 'PermissionDeniedError':
    case 'SecurityError':
      return saying('permission-denied', 'denied')
    case 'NotReadableError':
    case 'AbortError':
    case 'TrackStartError':
      return saying('device-busy', 'busy')
    case 'NotFoundError':
    case 'DevicesNotFoundError':
      return saying('no-device', 'none')
    case NO_CAPTURE:
      // A retry cannot help, so it is a missing device, not a busy one.
      return saying('no-device', 'unsupported')
    default:
      // The browser's own words are more use than none, in whatever language.
      return rawMessage !== undefined && rawMessage.length > 0
        ? { kind: 'unknown', message: rawMessage }
        : saying('unknown', 'unknown')
  }
}

/** Whether `error`, as MicManager throws it, is a refusal: the one failure
 *  that the phone's or the browser's settings undo. */
export function isMicDenied(error: unknown): boolean {
  const thrown = error as Partial<MicError> | null | undefined
  return thrown?.kind === 'permission-denied'
}

export function heldElsewhere(): MicError {
  return saying('held-elsewhere', 'otherTab')
}

/** An input of its own asked for again, or let go, before its open ran. */
export function superseded(): MicError {
  return saying('unknown', 'switched')
}
