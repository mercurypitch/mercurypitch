// ============================================================
// The phone's question for the microphone, while it stands
// ============================================================
//
// The first tap on a microphone has the phone ask for it, and the question
// takes the app out of the front: the system says that the app is not
// active, and its page can hide as well. To a room that is the singer
// leaving, and it ended the start the question came from: they allowed the
// microphone and had to tap again (owner, 1 Jan 2027).
//
// So every opening of the microphone goes through `askForMic`
// (mic-manager.ts):
//
//   - while it stands, a room of the phone app holds back its leaving
//     (room-life.ts), for as long as the answer takes. A browser's question
//     hides no page: whoever leaves one of those has left;
//   - the answer can come a moment before the app is back in front. Then it
//     is handed on once the app is, or BACK_IN_FRONT_MS later;
//   - what was opened behind the question can be dead by then, or refused
//     because the app was not in front. It is opened once more. A singer's
//     "Don't allow" is their answer, and is not asked about again;
//   - a singer who did go is gone: a room that held back its leaving hears
//     it then (`onMicAnswer`).

import { IS_NATIVE_BUILD } from './native-build'

/** How long after the answer the app may take to be back in front, ms. */
export const BACK_IN_FRONT_MS = 2000
/** A page that iOS put to sleep wakes with its timers late: more than this
 *  after the answer, ms, is the singer coming back to the app. */
const TOO_LATE_MS = BACK_IN_FRONT_MS + 500

let standing = 0
/** The app is not active, by the system's word, since a question came up. */
let behind = false
const moves = new Set<() => void>()
const answers = new Set<(back: boolean) => void>()

/** Whether the phone is asking for the microphone now, or opening it. */
export const micQuestionStands = (): boolean => standing > 0

/** Whether that may be why the page hides, and the singer is still here. */
export const micQuestionHides = (): boolean =>
  IS_NATIVE_BUILD && micQuestionStands()

/**
 * The system's word that the app is in front, or not. Only a phone has one,
 * and only what it says while a question stands counts here.
 */
export function appMoved(inFront: boolean): void {
  behind = standing > 0 && !inFront
  for (const moved of [...moves]) moved()
}

/**
 * Calls `listener` with each answer, before whoever asked has it: whether
 * the app is in front with it. Returns the unsubscribe.
 */
export function onMicAnswer(listener: (back: boolean) => void): () => void {
  answers.add(listener)
  return () => {
    answers.delete(listener)
  }
}

const hidden = (): boolean =>
  typeof document !== 'undefined' && document.visibilityState === 'hidden'

const away = (): boolean => behind || hidden()

/** Calls `moved` each time the page or the app comes or goes. */
function onMoves(moved: () => void): () => void {
  moves.add(moved)
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', moved)
  }
  return () => {
    moves.delete(moved)
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', moved)
    }
  }
}

/**
 * Whether the app comes back in front in time. A page that shows counts at
 * the end of that time, whatever the system says: Control Center can lie
 * over a room that goes on.
 */
async function backInFront(): Promise<boolean> {
  const answered = Date.now()
  return new Promise((resolve) => {
    const settle = (): void => {
      clearTimeout(timer)
      stop()
      resolve(!hidden() && Date.now() - answered < TOO_LATE_MS)
    }
    const timer = setTimeout(settle, BACK_IN_FRONT_MS)
    const stop = onMoves(() => {
      if (!away()) settle()
    })
  })
}

const ended = (stream: MediaStream): boolean =>
  stream.getAudioTracks?.().some((track) => track.readyState === 'ended') ??
  false

/**
 * Opens the microphone with `open`, and hands on what came of it once the
 * app is back in front. `refused` tells a singer's "no" from a microphone
 * that did not open.
 */
export async function askForMic(
  open: () => Promise<MediaStream>,
  refused: (error: unknown) => boolean,
): Promise<MediaStream> {
  if (standing === 0) behind = false
  standing += 1
  let left = hidden()
  let back = true
  const stop = onMoves(() => {
    left ||= away()
  })
  /** What came of one opening: its stream, or why there is none. */
  const answer = async (): Promise<
    { stream: MediaStream } | { error: unknown }
  > => {
    try {
      return { stream: await open() }
    } catch (error) {
      return { error }
    }
  }
  try {
    let got = await answer()
    if (away()) back = await backInFront()
    const dead = 'stream' in got ? ended(got.stream) : !refused(got.error)
    if (left && back && dead) got = await answer()
    if ('error' in got) throw got.error
    return got.stream
  } finally {
    stop()
    standing -= 1
    for (const listener of [...answers]) listener(back)
  }
}
