// ============================================================
// Sound start: on an iPhone's browser, a start made so that it is heard
// ============================================================
//
// An iPhone can play a page's sound into nothing. iOS lets it start for real
// only once something was heard, and for about ten seconds after. A clock that
// comes in too early says 'running' and stands, or it moves and is not heard
// (docs/agent/MISTAKES.md, "Start an iPhone's sound with something heard
// first, and every clock together"). WebKit starts a new clock by itself a
// moment after it is made, and as a tap asks for something to be heard and
// for the clock at once, it lets both in at the same moment. So a visit's
// first Start comes too early for its own sound. Opening the microphone is
// another such moment: iOS moves the page to another audio session.
//
// The owner met it on the website (24 Dec 2026, Firefox on an iPhone 11 Pro):
// in the Interval Trainer Merc was silent from Start on, and heard once the
// mic had been off and on again. WebKit's own reports tell of a clock there
// that says 'running' and stands, until a suspend and a resume bring it back
// (bugs 263627 and 276016). In the iPhone app a song played in silence on
// clocks that moved, let in 1 ms after the audio session and not after
// something was heard (25 Dec 2026). A desk can show neither. The tests run on
// a stand-in that goes silent as an iPhone did (ios-sound.fixture.ts).
//
// So a tap takes the audio session and the clock, as only a tap may
// (`pressStart`), and before the first note the sound is started once more,
// in the order that is heard: the unlock clip first, then the clocks, all
// out and all in together (`soundRuns`). That is so whatever the clock says,
// since one that moves does not prove a sound. A clock started that way is
// trusted for as long as it runs on a page in front and the mic stays as it
// is, open or closed, and one that joins it is too: the next start only looks
// whether it moves, which takes a few hundredths of a second. One that stands
// is started over, twice at most, and the caller says so if it still stands.
// A sound can stop later as well, so the clock is looked at for as long as the
// mic is in use (`soundStands`). The mic is the one the page shares
// (mic-manager.ts): one that voice control or a jam opens for itself is not
// heard of here.
//
// What sounds as the clocks go out holds still for a moment, as a melody in
// Sing does when the mic is turned on in the middle of it. It is not late
// after that: its notes are struck by the page's time, not the clock's.
//
// EVERY RUNNING CLOCK RESTS, OR NONE STARTS OVER. WebKit plays all of a
// page's AudioContexts through one output. It starts as the first of them
// begins to run and stops as the last one rests, so a clock left running
// keeps a dead output dead, and so does one that a second tap wakes too soon:
// asked for in the middle of a rest, a clock comes in as that is over
// (`rest`). A dozen modules make a clock of their own, so the page keeps a
// list of them as they are made (`knowEveryClock`, from the page's entry), as
// the app's keeper does.
//
// WHO ASKS: the practice engine, for whatever opens its mic (the drills, Sing,
// Zen, the voice tests), and Merc's exercise rooms
// (components/room-kit/useExerciseCapture.ts). A drill or a room waits for the
// answer before its first note, and a sound past help fails its start. A mic
// opened for anything else is open at once, and the start goes on beside it.
// Drum Night asks as a tap turns its kit on, and again after the page was away.
// Karaoke watches its own clock. Not covered: the Ear Lab, and a play in
// Sing with the mic off. Both start their sound inside the tap and with the
// clip (`activateAudioPlayback`).
//
// ONLY IN A BROWSER ON AN IPHONE OR IPAD, all of which are WebKit
// (`soundMayStand`). Anywhere else every call answers at once and changes
// nothing. The iOS app is not a browser here: one owner starts all of its
// sound (output-keeper.ts).
//
// What each start found is one line of the audio record
// (audio-diagnostics.ts), which the developer console shows on the phone.
//
// No page can know whether it is heard. iOS keeps a second volume for while
// the mic is open, and tells a page neither of the two. The drills say that
// much (features/exercises/unheard-hint.ts).

import { audioReporter } from './audio-diagnostics'
import { soundAnElement, unlockForPlayback } from './audio-unlock'
import { isAppleTouchDevice } from './device-tier'
import { IS_NATIVE_BUILD } from './native-build'
import type { ElementEnd } from './output-keeper'
import { SOUND_START, SOUND_START_ENGLISH } from './sound-start.messages'

/** What is asked of the page's mic (mic-manager.ts). */
interface PageMic {
  getStream(): unknown
  subscribe(listener: () => void): () => void
}

let pageMic: PageMic | null = null

/**
 * Tells of the page's mic, from whoever opens it and asks here
 * (practice-engine.ts, useExerciseCapture.ts). Imported from here instead, it
 * would bring the pitch code into a room that opens none (Drum Night).
 */
export function knowTheMic(mic: PageMic): void {
  pageMic = mic
}

/** The mic as it is now: its stream, or null while it is closed. */
const micNow = (): unknown => pageMic?.getStream() ?? null

/** Said when two tries leave the sound where it was. The website's alone: the
 *  app never comes to it (`soundMayStand`). */
export const soundStandsNotice = (): string =>
  (IS_NATIVE_BUILD ? SOUND_START_ENGLISH : SOUND_START).stands

/** How often a clock is looked at, ms. */
const LOOK_EVERY_MS = 25
/** A clock that has gone further than this moves, in seconds. */
const MOVED_SECONDS = 0.02
/** How long a trusted clock has to move before it counts as standing. */
const FIRST_LOOK_MS = 500
/** The two tries: how long the output rests, and how long it then has to
 *  move. The second is patient, since a speaker can be slow to wake. */
const TRIES = [
  { restMs: 0, lookMs: 700 },
  { restMs: 300, lookMs: 2000 },
] as const
/** The longest wait for the unlock clip to be heard. iOS turns the page's
 *  audio session on first, which took 0.87 s once (25 Dec 2026), and it lets
 *  no clock in before that either. */
const ELEMENT_MS = 3000
/** From the clip heard to iOS letting the page make sound. */
const GRANT_MS = 100
/** WebKit can leave a suspend or a resume unanswered: no longer than this. */
const PARK_LIMIT_MS = 500
const RESUME_LIMIT_MS = 1000
/** A clock in use that has stood this long is looked into. */
const STANDS_MS = 500
/** Looks further apart than this say nothing: the page was away between. */
const LOOKS_APART_MS = 1000

/** Where a clock was last seen to move, and when it was last looked at. */
interface Mark {
  readonly time: number
  readonly since: number
  readonly looked: number
}

const report = audioReporter('start')

/** The looks under way, by clock: two callers share one. */
const looks = new WeakMap<AudioContext, Promise<boolean>>()
const marks = new WeakMap<AudioContext, Mark>()
/** Clocks that came in after the clip was heard and have run ever since in
 *  the same audio session, so what they play is heard (`trust`). */
const trusted = new Set<AudioContext>()
/** Clocks that a start has at rest, each with the end of its rest. */
const resting = new Map<AudioContext, Promise<void>>()
/** Clocks whose `resume` waits for that (`rest`). */
const patient = new WeakSet<AudioContext>()
/** Clocks two tries did not bring back, left in peace until they move. */
const givenUp = new WeakSet<AudioContext>()
/** Whether the last look ended so. */
let pastHelp = false
/** The page's clocks, each from when it was made (`knowEveryClock`). */
const made = new Set<WeakRef<AudioContext>>()

const wait = async (ms: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms)
  })

/** What `asked` comes to, or 'late' where it takes longer than `limitMs`. */
const within = async <T>(
  asked: Promise<T>,
  limitMs: number,
): Promise<T | 'late'> =>
  Promise.race([asked, wait(limitMs).then(() => 'late' as const)])

/** Waits for the answer to `asked`, whatever it is, and `limitMs` at most. */
const answered = async (
  asked: Promise<unknown>,
  limitMs: number,
): Promise<void> => {
  const over = asked.then(
    () => undefined,
    () => undefined,
  )
  await Promise.race([over, wait(limitMs)])
}

/**
 * Whether a clock here can say that it runs and stand still: in a browser on
 * an iPhone or an iPad. A caller asks before it waits for anything, so that
 * everywhere else its first note is struck where it always was.
 */
export const soundMayStand = (): boolean =>
  !IS_NATIVE_BUILD && isAppleTouchDevice()

/** Nothing to look at, or not ours to start: a hidden page, whose clocks iOS
 *  stops, one that a call or another app holds, or one that is closed. */
const leftAlone = (clock: AudioContext): boolean =>
  document.visibilityState === 'hidden' ||
  ['closed', 'interrupted'].includes(String(clock.state))

/** A clock tells the time in steps as long as its buffer, so over less than
 *  two of them a good one can seem to stand (docs/agent/MISTAKES.md). */
const fairMs = (clock: AudioContext, ms: number): number =>
  Math.max(ms, (clock.baseLatency ?? 0) * 2000)

/** Whether the clock moves within `ms`, answered as soon as it does. */
async function moves(clock: AudioContext, ms: number): Promise<boolean> {
  const from = clock.currentTime
  const looksToTake = Math.ceil(fairMs(clock, ms) / LOOK_EVERY_MS)
  for (let look = 0; look < looksToTake; look += 1) {
    await wait(LOOK_EVERY_MS)
    if (clock.currentTime - from > MOVED_SECONDS) return true
  }
  return false
}

/**
 * Lists every AudioContext the page makes from here on, whoever makes it.
 * Asked once, before any is made (src/index.tsx, and Drum Night's main.tsx).
 */
export function knowEveryClock(): void {
  const page = globalThis as { AudioContext?: typeof AudioContext }
  if (!soundMayStand() || page.AudioContext === undefined) return
  const Listed = new Proxy(page.AudioContext, {
    construct(target, args: unknown[], newTarget): object {
      const clock = Reflect.construct(target, args, newTarget) as AudioContext
      made.add(new WeakRef(clock))
      return clock
    },
  })
  try {
    page.AudioContext = Listed
  } catch {
    // A browser that guards its own against a page: only the clock that
    // stands is started over then.
  }
}

/** The clock, and every other one that runs in the same output. */
function clocksToRest(clock: AudioContext): AudioContext[] {
  const clocks = [clock]
  for (const ref of made) {
    const one = ref.deref()
    if (one === undefined || one.state === 'closed') made.delete(ref)
    else if (one !== clock && one.state === 'running') clocks.push(one)
  }
  return clocks
}

/**
 * Trusts a clock that runs, for as long as it does on a page in front, with the
 * mic as it is now. iOS moves the page to another audio session as the mic
 * opens or closes, and can take the session from a page behind and leave its
 * clock saying 'running'.
 */
function trust(clock: AudioContext): void {
  if (trusted.has(clock) || clock.state !== 'running') return
  trusted.add(clock)
  const mic = micNow()
  let leaveTheMic = (): void => undefined
  const look = (): void => {
    const inFront = document.visibilityState !== 'hidden'
    const sameMic = micNow() === mic
    if (clock.state === 'running' && inFront && sameMic) return
    trusted.delete(clock)
    clock.removeEventListener('statechange', look)
    document.removeEventListener('visibilitychange', look)
    leaveTheMic()
  }
  clock.addEventListener('statechange', look)
  document.addEventListener('visibilitychange', look)
  leaveTheMic = pageMic?.subscribe(look) ?? leaveTheMic
}

/** Whether the clock's output is one that a trusted clock plays through. The
 *  clocks of one rate share theirs. */
const joinsTrusted = (clock: AudioContext): boolean =>
  [...trusted].some((one) => one.sampleRate === clock.sampleRate)

/**
 * Has the clocks out for `restMs`. Whoever asks for one meanwhile gets it once
 * the rest is over: a tap, a note, another press of Start. One that came in
 * early would keep the output going that the rest is to end.
 */
async function rest(
  clocks: readonly AudioContext[],
  restMs: number,
): Promise<void> {
  const parked = Promise.all(clocks.map(async (one) => one.suspend()))
  const over = answered(parked, PARK_LIMIT_MS).then(async () => wait(restMs))
  for (const one of clocks) {
    resting.set(one, over)
    if (patient.has(one)) continue
    patient.add(one)
    const resume = one.resume.bind(one)
    // At once where the clock is not at rest: a tap's resume belongs in it.
    one.resume = async () => {
      const itsRest = resting.get(one)
      if (itsRest !== undefined) await itsRest
      return resume()
    }
  }
  await over
  clocks.forEach((one) => resting.delete(one))
}

/** One start made over, and what it found. */
interface StartedOver {
  /** What the clock had done until then, for the record. */
  readonly was: string
  /** What came of the clip, and after how long. */
  readonly element: ElementEnd | 'late'
  readonly elementMs: number
  /** The clocks that rested and came in again. */
  readonly clocks: readonly AudioContext[]
}

/**
 * The sound started in the order that is heard: the unlock clip first, and
 * once that was heard every running clock out and in again. Where the clip is
 * not heard, a clock that moves is left as it is: stopped then, it could only
 * come in dead. No clock stays at rest, whatever became of the page meanwhile.
 */
async function startOver(
  clock: AudioContext,
  restMs: number,
): Promise<StartedOver> {
  const from = clock.currentTime
  const asks = performance.now()
  const element = await within(soundAnElement(false), ELEMENT_MS)
  const elementMs = Math.round(performance.now() - asks)
  await wait(GRANT_MS)
  const moved = clock.currentTime - from > MOVED_SECONDS
  const was =
    clock.state === 'running' ? (moved ? 'moving' : 'standing') : clock.state
  const stays = leftAlone(clock) || (moved && element !== 'heard')
  const clocks = stays ? [] : clocksToRest(clock)
  if (clocks.length > 0) {
    await rest(clocks, restMs)
    await answered(
      Promise.all(clocks.map(async (one) => one.resume())),
      RESUME_LIMIT_MS,
    )
  }
  return { was, element, elementMs, clocks }
}

/** What the clock says, for the record. */
const factsOf = (clock: AudioContext): Record<string, unknown> => ({
  state: String(clock.state),
  clock: Math.round(clock.currentTime * 1000) / 1000,
  rate: clock.sampleRate,
})

/** Whether the clock moves, and may be trusted without a start of its own. */
async function runsTrusted(clock: AudioContext): Promise<boolean> {
  if (!joinsTrusted(clock) || !(await moves(clock, FIRST_LOOK_MS))) return false
  // The mic opening in the middle of that look ended the trust.
  if (!joinsTrusted(clock)) return false
  trust(clock)
  report('moves', factsOf(clock))
  return true
}

async function lookAndStartOver(clock: AudioContext): Promise<boolean> {
  if (await runsTrusted(clock)) return true
  for (const [index, { restMs, lookMs }] of TRIES.entries()) {
    if (leftAlone(clock)) return true
    const mic = micNow()
    const { clocks, ...found } = await startOver(clock, restMs)
    const runs = await moves(clock, lookMs)
    if (leftAlone(clock)) return true
    report(
      'started over',
      {
        attempt: index + 1,
        ...found,
        clocks: clocks.length,
        now: runs ? 'moving' : 'standing',
        ...factsOf(clock),
      },
      !runs,
    )
    if (!runs) continue
    // The mic opened or closed meanwhile, and the page has another audio
    // session: a start made for the one before says nothing of this one.
    if (micNow() !== mic) return lookAndStartOver(clock)
    // With no clip heard it may be silent, and nothing on the page can tell:
    // the next start has the clip played again.
    if (found.element === 'heard') clocks.forEach(trust)
    return true
  }
  report('still stands', factsOf(clock), true)
  return false
}

/**
 * A press of play, inside the tap that made it: the page's audio session
 * first, then the clock, which `ensure` makes if there is none.
 */
export function pressStart(ensure: () => AudioContext | null): void {
  if (soundMayStand()) unlockForPlayback(ensure)
}

/**
 * Whether the sound runs. It is started over first, unless the clock runs
 * trusted. Asked once the mic is open, or before the first note where there is
 * none. False when two tries leave the clock standing: the caller says so
 * (`soundStandsNotice`).
 */
export async function soundRuns(clock: AudioContext | null): Promise<boolean> {
  if (clock === null || !soundMayStand()) return true
  const underWay = looks.get(clock)
  if (underWay !== undefined) return underWay
  const look = lookAndStartOver(clock)
  looks.set(clock, look)
  try {
    const runs = await look
    pastHelp = !runs
    if (runs) givenUp.delete(clock)
    else givenUp.add(clock)
    return runs
  } finally {
    looks.delete(clock)
    marks.delete(clock)
  }
}

/** Whether the last look found the sound past help, so that the page has
 *  said to reload (`soundStandsNotice`). */
export const soundPastHelp = (): boolean => pastHelp

/**
 * Whether a clock in use has stopped moving, for a caller that looks often
 * (the practice engine does, a few times a second while the mic is on). True
 * is the word for `soundRuns`. A clock being seen to is not told of again,
 * nor one that two tries did not bring back, until it moves.
 */
export function soundStands(clock: AudioContext | null): boolean {
  if (clock === null || !soundMayStand()) return false
  if (clock.state !== 'running' || looks.has(clock) || leftAlone(clock)) {
    marks.delete(clock)
    return false
  }
  const at = performance.now()
  const time = clock.currentTime
  const mark = marks.get(clock)
  const moved = mark !== undefined && time - mark.time > MOVED_SECONDS
  if (moved) givenUp.delete(clock)
  if (mark === undefined || moved || at - mark.looked > LOOKS_APART_MS) {
    marks.set(clock, { time, since: at, looked: at })
    return false
  }
  marks.set(clock, { ...mark, looked: at })
  return at - mark.since >= fairMs(clock, STANDS_MS) && !givenUp.has(clock)
}
