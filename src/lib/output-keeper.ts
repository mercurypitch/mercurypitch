// ============================================================
// Output keeper: the app's sound, after a trip to another app
// ============================================================
//
// On an iPhone every AudioContext of a page plays through ONE output, started
// for real as the first of them starts and stopped as the last stops. iOS
// lets it start only while the page may make sound, and the page loses that a
// few seconds after its last sound, or at once behind another app. Started
// without it, the output says that it runs and does not: every context is
// 'running', and no `currentTime` moves. A context that starts beside it
// joins the same dead output, and one that is stopped and started again
// changes nothing while another keeps the output in. So after a trip to the
// file picker the exercises were silent, the microphone was open and its
// analysis heard nothing, and Karaoke's "Play again" did not help, until the
// app was closed (the owner's audio record, 24 Dec 2026, iOS 27.3; the page
// losing its right to sound is read from WebKit's source, and what fits the
// ten starts in that record. docs/plans/mobile-native/ios-audio-handoff.md).
//
// So in the iOS app one owner starts the output, whoever asks:
//
//   - leaving parks every context, in the page's own word, so that WebKit
//     does not start them on the way back, which is the start that dies. The
//     way back starts nothing either: another app may be playing;
//   - the first start after that (a tap, a press of play, the next note of a
//     run) is a whole one. Every context stops; an element is heard (a moment
//     of silence, audio-unlock.ts), which gives the page its right to sound;
//     then all that the app wants start together. It takes a fifth of a
//     second or so. The first start after the app opens is a whole one too,
//     and so is the start of an output that rested a while;
//   - a context made meanwhile waits for that start, where WebKit would start
//     it by itself a moment after it is made, with nothing heard. One whose
//     owner asks for nothing comes in with the next touch, or, while the lock
//     screen has a song of the app's, with the next press of play;
//   - every start is looked at: a clock has to move. One that stands has the
//     whole start made again. Standing after two, every context is closed,
//     those at rest too: WebKit lets the output go with the last of them, and
//     builds another for the next. If that one stands as well, the app says so;
//   - a clock that moves is not yet a sound. iOS turns the page's audio
//     session on first, and WebKit then lets in all that waits at once. Clocks
//     let in with the element, and not after it was heard, ran for minutes and
//     nobody heard them (the owner's record, 25 Dec 2026: the session took
//     0.87 s, where a start gave the element 0.8; why iOS did so is not
//     known). So a start waits for its element for as long as iOS may take,
//     and one that had none heard is made a second time, before whoever asked
//     for sound hears that it is there. With none heard then either, the
//     clocks run on: only Karaoke's press of play has it tried again
//     (`hearOutput`), as other rooms end a take whose clock stops;
//   - every touch of the screen looks at the clocks that run, so an output
//     that died in any other way comes back with the next tap or two. A clock
//     that stands while the sound moves to another output is given its time.
//
// So whoever keeps an AudioContext for longer than one sound looks at its
// `state` before the next, and makes another where it is 'closed'.
//
// A context iOS interrupted (a call, Siri, another app's sound) comes back
// with a press that is for it, never with a tap elsewhere, as audio-unlock.ts
// has it.
//
// The iOS app installs this before anything makes a context
// (apps/mercurypitch/src/infrastructure/keep-output.ts). The web and Android
// do not, and every function here does nothing there.

import type { AudioReport } from './audio-diagnostics'

/** What came of the element a start wants heard: it is heard, iOS refused it,
 *  or the clocks are to start alone (AirPlay). */
export type ElementEnd = 'heard' | 'refused' | 'alone'

export interface OutputKeeperOptions {
  /**
   * Has something the page plays be heard, silence too, and resolves once it
   * is, or is not to be. `again` is the second try, after a start that left
   * the clocks standing.
   */
  readonly element: (again: boolean) => Promise<ElementEnd>
  /** Whether the singer keeps the sound playing behind another app. */
  readonly held: () => boolean
  /** Whether a press of play alone may start the output, and no mere touch:
   *  the lock screen has a song of the app's, and what plays while that one
   *  rests may be another app's. */
  readonly pressOnly?: () => boolean
  /** Whether the sound is moving to another output, headphones say: a clock
   *  may stand for a while then, and is not dead. */
  readonly moving?: () => boolean
  /** A new output stands as well: only opening the app again helps. */
  readonly onStuck?: () => void
  readonly report?: AudioReport
}

/** How a start of the output ended. */
type End =
  /** The clocks move, and came in after the element was heard, or alone on
   *  AirPlay. */
  | 'sounds'
  /** The clocks move, and no element was heard before them: they may be
   *  silent, and nothing on the page can tell. */
  | 'unheard'
  /** None would run: a call or another app has the sound. */
  | 'refused'
  /** They say that they run, and stand. */
  | 'stands'
  /** The app went behind another one meanwhile, or wants no sound now. */
  | 'left'

interface Keeper {
  readonly starting: () => boolean
  /** A touch of the screen. */
  readonly touched: () => void
  /** A press of play. */
  readonly pressed: () => void
  readonly wake: () => Promise<void>
  readonly restart: (why: string) => Promise<void>
  /** Has an output that was started with nothing heard started again. */
  readonly hear: () => Promise<void>
}

/** A context the keeper has, and what it knows of it. */
interface One {
  readonly of: Kept
  readonly context: AudioContext
}

interface Kept {
  readonly ref: WeakRef<AudioContext>
  /** The app wants it running, or lets WebKit start it. */
  wanted: boolean
  /** Made while no start was safe, and kept from WebKit's own since. */
  heldBack: boolean
  /** When the app last asked for it. */
  askedAt: number
  /** Whether it ran, when it last said its state. */
  ran: boolean
  /** WebKit's own, which the app's calls come to after the keeper. */
  readonly resume: () => Promise<void>
  readonly suspend: () => Promise<void>
  readonly close: () => Promise<void>
}

/** What a start of the output is for, as it was when it began. */
interface Asked {
  readonly why: string
  readonly at: number
  /** The app's departures until then: one more, and the start is over. */
  readonly departure: number
  /** From a press, which may take the sound from another app. */
  readonly pressed: boolean
}

/** A look at the clocks that run, and the start that may come of it. */
interface Look {
  /** Somebody asked for sound, as it began or while it went on. */
  asked: boolean
  over: Promise<void>
}

/** A touch, a press of play or the app's word for a clock counts this long. */
const PRESS_MS = 1500
/** With no context running for this long, the page may have lost its right to
 *  sound: WebKit takes it ten seconds after the last sound, which can have
 *  been a while before the last context stopped. */
const RESTED_MS = 5000
/** The longest wait for an element to be heard. iOS turns the audio session on
 *  first, 0.87 s in the record, and no clock comes in before that either. */
const ELEMENT_MS = 3000
/** The same with clocks running, so with the audio session on. */
const HEARD_MS = 500
/** How much longer the clocks may take where the element was late. */
const LATE_MS = 5000
/** From an element heard to iOS letting the page make sound. */
const GRANT_MS = 100
/** The longest wait for the contexts to stop, for the first to start, and for
 *  all of them to close. */
const PARK_MS = 500
const START_MS = 1000
const CLOSE_MS = 2000
/** The second try leaves the output stopped this much longer. */
const REST_MS = 300
/** How long a clock may stand before it counts as dead: found standing, as
 *  long as Karaoke gives its song's (clock-watchdog.ts), or found so by a
 *  press with the output in doubt already; at the first start; and at the
 *  second. A start waits as long again for the first context to run at all,
 *  which a sleeping Bluetooth speaker takes its time for. */
const LOOK_MS = 1500
const DOUBT_LOOK_MS = 250
const FIRST_LOOK_MS = 700
const LAST_LOOK_MS = 2000
const LOOK_EVERY_MS = 50
/** A dead clock stands exactly still, in every reading of the record. */
const MOVED_SECONDS = 0.02

const now = (): number => performance.now()

const wait = async (ms: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms)
  })

/** What `work` comes to within `ms`, or `late`. */
const within = async <T>(work: Promise<T>, ms: number, late: T): Promise<T> =>
  Promise.race([work.catch(() => late), wait(ms).then(() => late)])

const hidden = (): boolean => document.visibilityState === 'hidden'

/** iOS's own state, which the DOM's AudioContextState does not name. */
const interrupted = (context: AudioContext): boolean =>
  String(context.state) === 'interrupted'

function createKeeper(options: OutputKeeperOptions): {
  readonly keeper: Keeper
  readonly keep: (context: AudioContext) => void
  readonly onVisibility: () => void
} {
  const report: AudioReport = options.report ?? (() => undefined)
  const clocks = new Set<Kept>()
  /** The closes under way: WebKit has the old output for as long. */
  const closing = new Set<Promise<void>>()
  /** Whether the output may be dead, or be started dead by the next start,
   *  as it may at launch, when the page has not been heard yet. */
  let inDoubt = true
  /** When the last context to run stopped. */
  let restingSince = Number.NEGATIVE_INFINITY
  /** A start that failed: the next one waits for the singer. */
  let waitsForPress = false
  /** The last touch or press of play, and the last press of play. */
  let pressedAt = Number.NEGATIVE_INFINITY
  let playedAt = Number.NEGATIVE_INFINITY
  /** Goes up as the app goes: a start under way hears it by that. */
  let departures = 0
  let starting: Promise<End> | null = null
  /** The departures there had been as that start began. */
  let startedIn = 0
  /** Settles as the app goes, for a start that waits. */
  let gone: Promise<'late'>
  let goes = (): void => undefined
  const awaitDeparture = (): void => {
    gone = new Promise((resolve) => {
      goes = () => {
        resolve('late')
      }
    })
  }
  awaitDeparture()
  let looking: Look | null = null
  /** Every context was closed for a new output, and none has moved since. */
  let builtNew = false
  /** Whether the output was started with no element heard: it may be silent,
   *  though its clocks move. */
  let unheard = false

  const pressedNow = (): boolean => now() - pressedAt < PRESS_MS
  const moving = (): boolean => options.moving?.() === true

  /** Whether what waits may start, though its owner has not asked. */
  const mayBringIn = (): boolean =>
    pressedNow() &&
    (options.pressOnly?.() !== true || now() - playedAt < PRESS_MS)

  /** The contexts there are, without those closed or collected. */
  const kept = (): One[] => {
    const there: One[] = []
    for (const of of clocks) {
      const context = of.ref.deref()
      if (context === undefined || context.state === 'closed') clocks.delete(of)
      else there.push({ of, context })
    }
    return there
  }

  const running = () => kept().filter((one) => one.context.state === 'running')

  /** Those the app wants that are at rest all the same: the keeper stopped
   *  them, kept them from WebKit's own start, or a call did. */
  const waiting = () =>
    kept().filter(
      ({ of, context }) => of.wanted && context.state === 'suspended',
    )

  /** Whether the next start has to be a whole one. */
  const doubtful = (): boolean =>
    inDoubt ||
    (running().length === 0 && (unheard || now() - restingSince > RESTED_MS))

  /** Whether a start of its own may take the sound for `context` now. */
  const mayStart = (context: AudioContext): boolean =>
    pressedNow() || (!waitsForPress && !interrupted(context))

  /** Whether each of `ones` that runs moves, `ms` at the longest. */
  const watch = async (
    ones: readonly One[],
    ms: number,
    departure: number,
  ): Promise<End> => {
    const from = ones.map(({ context }) => ({
      context,
      at: context.currentTime,
    }))
    const until = now() + ms
    for (;;) {
      const still = from.filter(({ context }) => context.state === 'running')
      if (still.length === 0) return 'refused'
      const moved = still.every(
        ({ context, at }) => context.currentTime - at > MOVED_SECONDS,
      )
      if (moved) return 'sounds'
      if (now() >= until && !moving()) return 'stands'
      await wait(LOOK_EVERY_MS)
      if (departure !== departures) return 'left'
    }
  }

  /** Whether every clock that runs moves, `ms` at the longest, once one of
   *  them does run, which may take `longer`. */
  const look = async (
    ms: number,
    departure: number,
    longer = 0,
  ): Promise<End> => {
    const runsBy = now() + ms + longer
    while (running().length === 0) {
      if (now() >= runsBy && !moving()) return 'refused'
      await wait(LOOK_EVERY_MS)
      if (departure !== departures) return 'left'
    }
    return watch(running(), ms, departure)
  }

  /**
   * Whether a context comes in with this start. The one a press is for always
   * does, from an interruption too. The others stay out while iOS has them
   * interrupted, and behind another app unless they ran there.
   */
  const joins = (
    { of, context }: One,
    ranBefore: readonly One[],
    { at, pressed }: Asked,
  ): boolean => {
    if (!of.wanted) return false
    if (pressed && of.askedAt >= at - PRESS_MS) return true
    return hidden()
      ? ranBefore.some((one) => one.of === of)
      : !interrupted(context)
  }

  /** Stops every context that runs, and says which did. */
  const allOut = async (): Promise<readonly One[]> => {
    const out = running()
    // One closed meanwhile rejects, and holds nobody up.
    const stops = out.map(async ({ of }) => of.suspend().catch(() => undefined))
    await within(Promise.all(stops), PARK_MS, [])
    return out
  }

  const ask = async (again: boolean): Promise<ElementEnd> =>
    options.element(again).catch(() => 'refused')

  /** Whether an element is heard beside clocks that move. Stopped without
   *  that, they would only be started dead. */
  const hearsNow = async (): Promise<boolean> =>
    (await within(ask(false), HEARD_MS, 'refused')) === 'heard'

  /** One start of the output, from nothing: all out, one heard, all in. */
  const startOnce = async (
    asked: Asked,
    attempt: number,
    after: End | null,
  ): Promise<End> => {
    const again = after === 'stands'
    const left = (): boolean => asked.departure !== departures
    const since = now()
    // Out before anything is heard: on AirPlay alone no element may play
    // beside a context.
    const out = await allOut()
    if (again && !left()) await wait(REST_MS)
    if (left()) return 'left'

    const asks = now()
    const took = (): number => Math.round(now() - asks)
    const sounding = ask(again)
    const element = await within<ElementEnd | 'late'>(
      Promise.race([sounding, gone]),
      after === 'unheard' ? HEARD_MS : ELEMENT_MS,
      'late',
    )
    const elementMs = took()
    if (element === 'heard' && !left()) await wait(GRANT_MS)
    // One made meanwhile has been started by WebKit, too early.
    const early = await allOut()
    if (left()) return 'left'
    unheard = element === 'late' || element === 'refused'
    if (element === 'late') {
      void sounding.then((end) => report('element', { end, ms: took() }))
    }

    // The first to run is enough to look at: the rest join it, and one that
    // a call keeps interrupted holds nobody up.
    const into = kept().filter((one) => joins(one, [...out, ...early], asked))
    if (into.length === 0) {
      return kept().some(({ of }) => of.wanted) ? 'refused' : 'left'
    }
    await within(
      Promise.race(into.map(async ({ of }) => of.resume())),
      START_MS,
      undefined,
    )
    if (left()) return 'left'

    // Late with the element, iOS is late with the clocks as well.
    const held = into.some(({ context }) => interrupted(context))
    const moved = await look(
      again ? LAST_LOOK_MS : FIRST_LOOK_MS,
      asked.departure,
      element === 'late' && !held ? LATE_MS : 0,
    )
    const end = unheard && moved === 'sounds' ? 'unheard' : moved
    report(
      'start',
      {
        why: asked.why,
        attempt,
        element,
        elementMs,
        clocks: into.length,
        end,
        ms: Math.round(now() - since),
      },
      end === 'stands' || end === 'unheard',
    )
    return end
  }

  /** One closed, by its owner or for a new output. */
  const close = async (of: Kept): Promise<void> => {
    of.wanted = false
    clocks.delete(of)
    const closed = of.close()
    const settled = closed.then(
      () => undefined,
      () => undefined,
    )
    closing.add(settled)
    void settled.then(() => closing.delete(settled))
    return closed
  }

  /** Closes every context, at rest or not: WebKit keeps the old output for as
   *  long as one of them is there. Done once they say that they are closed,
   *  which whoever waits for this start then reads. */
  const buildNew = async (): Promise<void> => {
    report('built-new', { clocks: kept().length, before: builtNew }, true)
    if (builtNew) options.onStuck?.()
    builtNew = true
    unheard = false
    // One made meanwhile has joined the old output as well: another round.
    for (let done = true; done; ) {
      for (const { of, context } of kept()) {
        // Its owner may still start it or close it, and hears of no error.
        context.resume = async () => undefined
        context.close = async () => undefined
        void close(of).catch(() => undefined)
      }
      if (closing.size === 0) return
      const all = Promise.all(closing).then(() => true)
      done = await within(all, CLOSE_MS, false)
    }
  }

  /** The clocks were seen to move: whatever waits may join them. */
  const alive = (): void => {
    inDoubt = false
    waitsForPress = false
    builtNew = false
    if (hidden()) return
    for (const { of } of waiting()) void of.resume().catch(() => undefined)
  }

  const run = async (why: string): Promise<End> => {
    const asked: Asked = {
      why,
      at: now(),
      departure: departures,
      pressed: pressedNow(),
    }
    let attempts = 1
    let end = await startOnce(asked, attempts, null)
    // Once more, now that the session is on. Whoever asked for sound waits for
    // this start, so nothing they play is cut.
    if (end === 'unheard' && (await hearsNow())) {
      end = await startOnce(asked, ++attempts, end)
    }
    if (end === 'stands') end = await startOnce(asked, ++attempts, end)
    if (end === 'sounds' || end === 'unheard') {
      alive()
      return end
    }
    inDoubt = true
    waitsForPress = end !== 'left'
    if (end === 'stands') await buildNew()
    return end
  }

  /** Starts the output, or joins the start that is under way. */
  const start = async (why: string): Promise<End> => {
    // One that the app left is only on its way out, and brings nothing in.
    while (starting !== null && startedIn !== departures) await starting
    if (starting === null) {
      startedIn = departures
      starting = run(why).finally(() => {
        starting = null
      })
    }
    return starting
  }

  /** Looks at the clocks that run, and starts the output again if they
   *  stand, unless nobody asked for sound: then the next press does. Sound
   *  asked for while they are looked at waits for that look, and has the
   *  start made: a room whose microphone was allowed as the app came back
   *  asks a moment after WebKit has started the clocks by itself. */
  const lookAfter = async (
    why: string,
    asked: boolean,
    ms = LOOK_MS,
  ): Promise<void> => {
    if (looking !== null) {
      looking.asked ||= asked
      return looking.over
    }
    if (starting !== null || running().length === 0) return
    const one: Look = { asked, over: Promise.resolve() }
    looking = one
    one.over = lookOnce(why, one, ms)
    return one.over
  }

  const lookOnce = async (
    why: string,
    one: Look,
    ms: number,
  ): Promise<void> => {
    const end = await look(ms, departures).finally(() => {
      looking = null
    })
    if (end === 'sounds') alive()
    if (end !== 'stands' || starting !== null) return
    const { asked } = one
    report('stands', { why, asked, clocks: running().length }, true)
    inDoubt = true
    if (pressedNow() || (asked && !waitsForPress)) await start(why)
  }

  /** Has what waits come in. Clocks that run may well be playing: they are
   *  looked at first, and stopped only if they stand. */
  const bringIn = async (why: string): Promise<void> => {
    if (running().length > 0) await lookAfter(why, true, DOUBT_LOOK_MS)
    else await start(why)
  }

  /**
   * Keeps a new context from starting by itself, as WebKit has each do a
   * moment after it is made: with the output in doubt, that is the start with
   * nothing heard. It comes in with the next whole one, which a press brings,
   * this one or the next, even where its owner asks for nothing.
   */
  const holdBack = (of: Kept, context: AudioContext): void => {
    of.heldBack = true
    void of.suspend().catch(() => undefined)
    setTimeout(() => {
      if (!of.wanted || context.state !== 'suspended') return
      if (starting !== null || !doubtful() || hidden()) return
      if (mayBringIn()) void bringIn('made')
    }, 0)
  }

  /** The app's own resume(), for any context it has. */
  const resume = async (of: Kept, context: AudioContext): Promise<void> => {
    // Rejects, as it always has.
    if (context.state === 'closed') return of.resume()
    of.wanted = true
    of.askedAt = now()
    if (hidden()) {
      // Behind another app nothing starts but the song the singer keeps
      // there, or starts from the lock screen, whose carrier is heard first.
      if (options.held() || pressedNow()) await of.resume()
      return
    }
    const departure = departures
    if (starting !== null) {
      if (startedIn === departures) await starting
      else if (mayStart(context)) await start('asked')
    } else if (doubtful()) {
      if (mayStart(context)) await bringIn('asked')
    }
    // The app went meanwhile, and may be back: the next start has it.
    if (departure !== departures || hidden()) return
    // Parked again, or closed for a new output, which its owner builds. Said
    // to one that runs as well: a stop may still be on its way.
    if (!of.wanted || String(context.state) === 'closed') return
    await of.resume().catch((error: unknown) => {
      // Closed under it for a new output, no fault of its owner's.
      if (of.wanted) throw error
    })
  }

  const onState = (of: Kept, context: AudioContext): void => {
    const state = String(context.state)
    if (state === 'closed') clocks.delete(of)
    if (state === 'interrupted') inDoubt = true
    const ran = of.ran
    of.ran = state === 'running'
    if (of.ran) of.heldBack = false
    if (!of.ran) {
      if (ran && running().length === 0) restingSince = now()
      return
    }
    // WebKit starts a context by itself too, one just made or as a call ends.
    // Nobody asked for that one's sound: standing, it waits for a press.
    const asked = now() - of.askedAt < PRESS_MS
    void lookAfter('started', asked, inDoubt ? FIRST_LOOK_MS : LOOK_MS)
  }

  const press = (): void => {
    pressedAt = now()
    if (running().length > 0) {
      void lookAfter('press', true, inDoubt ? DOUBT_LOOK_MS : LOOK_MS)
      return
    }
    // One held back, or left out by a start that failed: its owner may never
    // ask for it, having left that to WebKit.
    const waits = waiting().some(({ of }) => of.heldBack || waitsForPress)
    if (waits && !hidden() && mayBringIn()) void start('press')
  }

  /** Parks what runs, or would run, in the page's own word. */
  const park = (): void => {
    const all = kept().filter((one) => one.of.wanted)
    for (const { of } of all) void of.suspend().catch(() => undefined)
    if (all.length > 0) report('parked', { clocks: all.length })
  }

  return {
    keep: (context) => {
      const ref = new WeakRef(context)
      const { resume: toResume, suspend: toSuspend, close: toClose } = context
      const of: Kept = {
        ref,
        wanted: true,
        heldBack: false,
        askedAt: Number.NEGATIVE_INFINITY,
        ran: context.state === 'running',
        resume: async () => toResume.call(ref.deref()),
        suspend: async () => toSuspend.call(ref.deref()),
        close: async () => toClose.call(ref.deref()),
      }
      clocks.add(of)
      context.resume = async () => resume(of, context)
      context.suspend = async () => {
        of.wanted = false
        return of.suspend()
      }
      context.close = async () => close(of)
      context.addEventListener('statechange', () => {
        onState(of, context)
      })
      if (starting !== null || doubtful()) holdBack(of, context)
    },
    onVisibility: () => {
      if (hidden()) {
        if (options.held()) return
        departures += 1
        goes()
        awaitDeparture()
        unheard = false
        // The last touch in the app is no press of play behind another one.
        pressedAt = Number.NEGATIVE_INFINITY
        playedAt = Number.NEGATIVE_INFINITY
      }
      inDoubt = true
      waitsForPress = false
      // Kept playing behind another app, the song's clock says whether it
      // still does. WebKit may have started the others on the way back.
      if (options.held()) void lookAfter('return', true)
      else park()
    },
    keeper: {
      starting: () => starting !== null || moving(),
      touched: press,
      pressed: () => {
        playedAt = now()
        press()
      },
      hear: async () => {
        if (!unheard || running().length === 0 || hidden()) return
        if (starting !== null) return
        if ((await hearsNow()) && unheard && !hidden()) await start('unheard')
      },
      wake: async () => {
        // The press itself looks at what runs.
        if (!doubtful() || hidden() || running().length > 0) return
        if (waiting().length > 0) await start('tap')
      },
      restart: async (why) => {
        // It may only be on its way to another output, and go on there.
        if (moving() && (await look(0, departures)) === 'sounds') return
        await start(why)
      },
    },
  }
}

let current: Keeper | null = null

/** Whether the iOS app keeps its output here: the web and Android do not. */
export const outputKept = (): boolean => current !== null

/** Whether the output is being started, or the sound moves to another one:
 *  a watch on a clock waits for both. */
export const outputStarting = (): boolean => current?.starting() ?? false

/** A press of play that the page did not feel: the lock screen's. */
export function pressedPlay(): void {
  current?.pressed()
}

/**
 * For a press of play. An output started with nothing heard may be silent: it
 * is started again, once an element is heard. That stops every clock for a
 * moment, so it is for an owner whose sound goes on after one (Karaoke's).
 */
export async function hearOutput(): Promise<void> {
  await current?.hear()
}

/** A tap: what ran before a trip to another app comes back with it. */
export async function wakeOutput(): Promise<void> {
  await current?.wake()
}

/**
 * Starts the output again, from nothing and for every context, or waits for
 * the start that is under way. For an owner that saw its clock stand.
 */
export async function restartOutput(why: string): Promise<void> {
  await current?.restart(why)
}

/**
 * Keeps the output of every AudioContext made from here on. Once, before the
 * app makes any. The stop is a test's: contexts made meanwhile stay kept.
 */
export function keepOutputAlive(options: OutputKeeperOptions): () => void {
  const { keeper, keep, onVisibility } = createKeeper(options)
  current = keeper
  const page = globalThis as unknown as Record<string, unknown>
  const originals = new Map<string, unknown>()
  for (const name of ['AudioContext', 'webkitAudioContext']) {
    const Original = page[name]
    if (typeof Original !== 'function') continue
    originals.set(name, Original)
    page[name] = new Proxy(Original, {
      construct(target, args: unknown[], newTarget): object {
        const context = Reflect.construct(
          target,
          args,
          newTarget,
        ) as AudioContext
        keep(context)
        return context
      },
    })
  }
  const onPress = (): void => {
    keeper.touched()
  }
  const heard = { capture: true, passive: true }
  document.addEventListener('visibilitychange', onVisibility)
  document.addEventListener('pointerdown', onPress, heard)
  document.addEventListener('touchend', onPress, heard)
  return () => {
    document.removeEventListener('visibilitychange', onVisibility)
    document.removeEventListener('pointerdown', onPress, heard)
    document.removeEventListener('touchend', onPress, heard)
    for (const [name, Original] of originals) page[name] = Original
    if (current === keeper) current = null
  }
}
