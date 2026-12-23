// ============================================================
// The boot watchdog in index.html: it reports a failed start, and stops there
// ============================================================
//
// index.html runs a plain script before the module. An error or an unhandled
// rejection is painted as "Mercury Pitch did not start" with the reason,
// instead of a black screen nobody can read. Ten seconds without a frame are
// no failure yet, so they are painted as a start that is still going.
//
// It used to keep listening for the life of the app, so an error long after a
// good start was painted as a start that failed, over an app that was running
// (alley/alley-audio.ts names one). And what it had painted stayed when the
// app came up after all: an iPad simulator that took longer than ten seconds
// showed "did not start (timeout)" over the Rooms (23 Dec 2026). Up is the
// class `loaded` on #root: main.tsx adds it once <App /> has mounted, and
// app.css keeps the root hidden until then.
//
// Each case parses the shipped index.html in a window of its own and lets the
// parser run the script, so no test can pass against a copy of it. The module
// script is never loaded: jsdom fetches nothing it is not asked to.

import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const APP_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const INDEX_HTML = readFileSync(resolve(APP_DIR, 'index.html'), 'utf8')

/** The page's own globals: an event dispatched on it must be made by it. */
type PageWindow = Window & {
  Event: typeof Event
  ErrorEvent: typeof ErrorEvent
}

// jsdom has no types in this package, so it is loaded the way
// native-font-aliases.test.ts loads PostCSS, and given the shape used here.
const { JSDOM, VirtualConsole } = createRequire(import.meta.url)('jsdom') as {
  JSDOM: new (
    html: string,
    options: {
      runScripts: 'dangerously'
      virtualConsole: unknown
      beforeParse: (window: PageWindow) => void
    },
  ) => { window: PageWindow }
  VirtualConsole: new () => unknown
}

interface Page {
  window: PageWindow
  /** The types of the listeners the page's scripts still hold on window. */
  listening: () => string[]
  /** The delays of the page's timers that have not run or been cleared. */
  pending: () => number[]
  /** Runs every pending timer, as if its delay had passed. */
  elapse: () => void
  /** The text of every alert painted on the page. */
  painted: () => string[]
}

/**
 * index.html, parsed with its scripts running. The window's clock is a fake
 * one the test runs by hand, and its listeners are counted on the way in and
 * out, both installed before the parser reaches the watchdog.
 */
function openPage(): Page {
  const timers = new Map<number, { run: TimerHandler; delay: number }>()
  const held: { type: string; listener: unknown }[] = []
  let lastTimer = 0
  const { window } = new JSDOM(INDEX_HTML, {
    runScripts: 'dangerously',
    // jsdom reports an error no listener took to its console; nothing reads it.
    virtualConsole: new VirtualConsole(),
    beforeParse(page) {
      page.setTimeout = (run: TimerHandler, delay = 0): number => {
        lastTimer += 1
        timers.set(lastTimer, { run, delay })
        return lastTimer
      }
      page.clearTimeout = (id?: number): void => {
        if (id !== undefined) timers.delete(id)
      }
      const add = page.addEventListener.bind(page)
      const remove = page.removeEventListener.bind(page)
      page.addEventListener = (
        type: string,
        listener: EventListenerOrEventListenerObject,
        options?: boolean | AddEventListenerOptions,
      ): void => {
        held.push({ type, listener })
        add(type, listener, options)
      }
      page.removeEventListener = (
        type: string,
        listener: EventListenerOrEventListenerObject,
        options?: boolean | EventListenerOptions,
      ): void => {
        const at = held.findIndex(
          (entry) => entry.type === type && entry.listener === listener,
        )
        if (at !== -1) held.splice(at, 1)
        remove(type, listener, options)
      }
    },
  })
  return {
    window,
    listening: () => held.map((entry) => entry.type),
    pending: () => [...timers.values()].map((timer) => timer.delay),
    elapse: () => {
      const due = [...timers.entries()]
      timers.clear()
      for (const [, timer] of due) {
        if (typeof timer.run === 'function') timer.run()
      }
    },
    painted: () =>
      [...window.document.querySelectorAll('[role="alert"]')].map(
        (alert) => alert.textContent ?? '',
      ),
  }
}

/** Lets the page's microtasks run: a MutationObserver reports in one. */
async function settle(): Promise<void> {
  await new Promise<void>((resolve) => setTimeout(resolve, 0))
}

/** What main.tsx does once <App /> has mounted. */
async function comeUp(page: Page): Promise<void> {
  page.window.document.getElementById('root')!.classList.add('loaded')
  await settle()
}

/** An uncaught error in a script of the page, reported the way jsdom does. */
function throwInPage(page: Page, message: string): void {
  const script = page.window.document.createElement('script')
  script.textContent = `throw new Error(${JSON.stringify(message)})`
  page.window.document.body.append(script)
}

/** An unhandled rejection: jsdom raises none, so it is raised here. */
function rejectInPage(page: Page, reason: Error): void {
  const event = new page.window.Event('unhandledrejection')
  Object.defineProperty(event, 'reason', { value: reason })
  page.window.dispatchEvent(event)
}

const STILL_STARTING =
  'Mercury Pitch is still starting\n\nThis is taking longer than usual. If nothing changes, close the app and open it again.\n\nTap to dismiss.'

describe('the boot watchdog, while the app starts', () => {
  it('paints an error the start throws, with its stack', () => {
    const page = openPage()

    throwInPage(page, 'main.tsx did not evaluate')

    expect(page.painted()).toEqual([
      expect.stringMatching(
        /^Mercury Pitch did not start \(error\)\n\nClose the app and open it again\.\n\nError: main\.tsx did not evaluate\n {4}at [\s\S]+\n\nTap to dismiss\.$/u,
      ),
    ])
  })

  it('paints a promise the start left rejected, with its stack', () => {
    const page = openPage()
    const reason = new Error('Preferences did not answer')

    rejectInPage(page, reason)

    expect(page.painted()).toEqual([
      `Mercury Pitch did not start (unhandled rejection)\n\nClose the app and open it again.\n\n${reason.stack}\n\nTap to dismiss.`,
    ])
  })

  it('says ten seconds in that the start is slow, not that it failed', () => {
    const page = openPage()
    expect(page.pending()).toEqual([10_000])

    page.elapse()

    expect(page.painted()).toEqual([STILL_STARTING])
  })

  it('lets the error that ends a slow start take the place of "still starting"', () => {
    const page = openPage()
    page.elapse()

    throwInPage(page, 'main.tsx did not evaluate')

    expect(page.painted()).toEqual([
      expect.stringMatching(/^Mercury Pitch did not start \(error\)/u),
    ])
  })

  it('paints that error over a "still starting" the singer has tapped away', () => {
    const page = openPage()
    page.elapse()
    page.window.document
      .querySelector('[role="alert"]')!
      .dispatchEvent(new page.window.Event('click'))
    expect(page.painted()).toEqual([])

    rejectInPage(page, new Error('Preferences did not answer'))

    expect(page.painted()).toEqual([
      expect.stringMatching(
        /^Mercury Pitch did not start \(unhandled rejection\)/u,
      ),
    ])
  })

  it('keeps the first error: what follows it follows from it, the ten seconds too', () => {
    const page = openPage()
    throwInPage(page, 'the first')

    throwInPage(page, 'the second')
    page.elapse()

    expect(page.painted()).toEqual([expect.stringContaining('the first')])
  })

  it('paints nothing for the ResizeObserver notice, which is not a failure', () => {
    const page = openPage()

    page.window.dispatchEvent(
      new page.window.ErrorEvent('error', {
        message:
          'ResizeObserver loop completed with undelivered notifications.',
      }),
    )

    expect(page.painted()).toEqual([])
  })

  it('keeps watching through a class on #root that is not `loaded`', async () => {
    const page = openPage()

    page.window.document.getElementById('root')!.classList.add('mp-native')
    await settle()

    expect({ listening: page.listening(), pending: page.pending() }).toEqual({
      listening: ['error', 'unhandledrejection'],
      pending: [10_000],
    })
  })
})

describe('the boot watchdog, once the app is up', () => {
  it.each([
    ['a start that was only slow', (page: Page) => page.elapse()],
    [
      'an error the app started in spite of',
      (page: Page) => throwInPage(page, 'A font did not load'),
    ],
    [
      'a rejection the app started in spite of',
      (page: Page) => rejectInPage(page, new Error('A font did not load')),
    ],
  ])('takes down what it had painted for %s', async (_early, act) => {
    const page = openPage()
    act(page)
    expect(page.painted()).toHaveLength(1)

    await comeUp(page)

    expect(page.painted()).toEqual([])
  })

  it('holds neither listener nor its clock any longer', async () => {
    const page = openPage()
    expect({ listening: page.listening(), pending: page.pending() }).toEqual({
      listening: ['error', 'unhandledrejection'],
      pending: [10_000],
    })

    await comeUp(page)

    expect({ listening: page.listening(), pending: page.pending() }).toEqual({
      listening: [],
      pending: [],
    })
  })

  it.each([
    [
      'an error the running app throws',
      (page: Page) => throwInPage(page, 'The audio context was refused'),
    ],
    [
      'a promise the running app leaves rejected',
      (page: Page) => rejectInPage(page, new Error('No AudioContext')),
    ],
    ['the ten seconds running out', (page: Page) => page.elapse()],
  ])('paints nothing for %s', async (_late, act) => {
    const page = openPage()
    await comeUp(page)

    act(page)

    expect(page.painted()).toEqual([])
  })
})
