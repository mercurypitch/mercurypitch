// ============================================================
// Highway check: how many frames a second the 3D highway makes here
// ============================================================
//
// The Guitar room of the phone app stands on the 3D highway, and nobody had
// read its frame rate off a phone (docs/specs/guitar-night). This screen
// plays a made-up tab of 14,000 notes on it three times: with every effect,
// with fewer, and held to what the app allows this phone. The numbers come
// out as text to copy.
//
// A tester's screen, in two places. In the phone app it opens from the
// Developer screen, which a store build doesn't carry. On the website it is
// the page /highway-check, which only the dev build has: a phone's browser
// draws with the same engine as the app's web view, so a pull request's
// preview gives a first number with no test build. English only, like the
// rest of the Developer screen.

import type { Component } from 'solid-js'
import { createSignal, For, onCleanup, onMount, Show } from 'solid-js'
import { createScreenAwake } from '@/components/room-kit/screen-awake'
import { deviceTier, presentationFps, renderScale } from '@/lib/device-tier'
import { screenRate } from './frame-readings'
import { highwayReport } from './highway-report'
import type { HighwayRunResult } from './highway-run'
import { emptyFrames, HIGHWAY_RUNS, runHighway } from './highway-run'
import styles from './HighwayCheck.module.css'
import type { MadeUpTab } from './made-up-tab'
import { madeUpTab } from './made-up-tab'

const RUN_SECONDS = 10
/** One second on a screen of 60, half of one on a screen of 120. */
const EMPTY_FRAMES = 60

interface HighwayCheckProps {
  /** The way out, where the host has a screen to go back to. */
  onClose?: () => void
}

interface Reading {
  results: readonly HighwayRunResult[]
  report: string
}

export const HighwayCheck: Component<HighwayCheckProps> = (props) => {
  let stage: HTMLDivElement | undefined
  let reportText: HTMLPreElement | undefined
  let tab: MadeUpTab | undefined
  let stopRun: AbortController | null = null
  const [step, setStep] = createSignal<number | null>(null)
  const [reading, setReading] = createSignal<Reading | null>(null)
  const [stopped, setStopped] = createSignal(false)
  const [copied, setCopied] = createSignal(false)
  const [sideways, setSideways] = createSignal(false)

  // Nobody touches the phone for the half minute this takes, which is when
  // one in low power mode locks itself.
  const awake = createScreenAwake()

  const running = (): boolean => step() !== null
  const stop = (): void => stopRun?.abort()

  onMount(() => {
    const measure = (): void => {
      setSideways(window.innerWidth > window.innerHeight)
    }
    // Frames stop for a page nobody sees, which would read as a stutter.
    const leave = (): void => {
      if (document.hidden) stop()
    }
    measure()
    window.addEventListener('resize', measure)
    document.addEventListener('visibilitychange', leave)
    onCleanup(() => {
      window.removeEventListener('resize', measure)
      document.removeEventListener('visibilitychange', leave)
      stop()
      awake.set(false)
    })
  })

  /** A canvas of its own for every run: none starts with another's queue. */
  const freshCanvas = (host: HTMLDivElement): HTMLCanvasElement => {
    const canvas = document.createElement('canvas')
    canvas.className = styles.canvas!
    host.replaceChildren(canvas)
    return canvas
  }

  const start = async (): Promise<void> => {
    const host = stage
    if (host === undefined || running()) return
    const own = new AbortController()
    stopRun = own
    setReading(null)
    setStopped(false)
    setCopied(false)
    setStep(0)
    tab ??= madeUpTab()
    const played = tab
    const today = { fps: presentationFps(), scale: renderScale() }
    const { width, height } = host.getBoundingClientRect()
    awake.set(true)
    const rate = async (): Promise<number> =>
      screenRate(await emptyFrames(EMPTY_FRAMES)) ?? 60
    const results: HighwayRunResult[] = []
    let screen = 60
    let screenAfter = 60
    try {
      screen = await rate()
      for (const [index, settings] of HIGHWAY_RUNS.entries()) {
        if (own.signal.aborted) break
        setStep(index)
        const result = await runHighway({
          canvas: freshCanvas(host),
          width,
          height,
          devicePixelRatio: window.devicePixelRatio,
          tab: played,
          settings,
          seconds: RUN_SECONDS,
          screen,
          today,
          signal: own.signal,
        })
        if (result === null) break
        results.push(result)
      }
      host.replaceChildren()
      if (results.length === HIGHWAY_RUNS.length) screenAfter = await rate()
    } finally {
      // Also after a run that threw: the screen can be started again or left.
      host.replaceChildren()
      awake.set(false)
      setStep(null)
      setStopped(results.length < HIGHWAY_RUNS.length || own.signal.aborted)
    }
    if (stopped()) return
    setReading({
      results,
      report: highwayReport({
        at: new Date(),
        notes: played.notes.length,
        bars: played.bars,
        width: Math.round(width),
        height: Math.round(height),
        devicePixelRatio: window.devicePixelRatio,
        screen,
        screenAfter,
        tier: deviceTier(),
        today,
        userAgent: navigator.userAgent,
        results,
      }),
    })
  }

  const copy = async (): Promise<void> => {
    const report = reading()?.report
    if (report === undefined) return
    try {
      await navigator.clipboard.writeText(report)
      setCopied(true)
    } catch {
      // A phone may refuse the clipboard: the text is selected instead, and
      // its own Copy is one tap away.
      if (reportText !== undefined)
        window.getSelection()?.selectAllChildren(reportText)
    }
  }

  return (
    <section
      class={styles.screen}
      aria-label="3D highway, frames a second"
      data-testid="highway-check"
    >
      <div ref={stage} class={styles.stage} aria-hidden="true" />
      <Show
        when={running()}
        fallback={
          <div class={styles.panel}>
            <h1 class={styles.title}>3D highway, frames a second</h1>
            <Show when={sideways()}>
              <p class={styles.line} data-testid="highway-check-sideways">
                Hold the phone upright first. That's how the Guitar room is
                played, and sideways is another picture.
              </p>
            </Show>
            <Show when={stopped()}>
              <p class={styles.line} role="status">
                Stopped before the end, so there is no reading.
              </p>
            </Show>
            <Show when={reading()}>
              {(done) => (
                <dl class={styles.results}>
                  <For each={done().results}>
                    {(result) => (
                      <div class={styles.result}>
                        <dt>{result.settings.label}</dt>
                        <dd data-testid={`highway-fps-${result.settings.id}`}>
                          {result.reading.fps.toFixed(1)}
                        </dd>
                      </div>
                    )}
                  </For>
                </dl>
              )}
            </Show>
            <div class={styles.actions}>
              <Show when={props.onClose}>
                {(close) => (
                  <button
                    type="button"
                    class={styles.second}
                    onClick={() => close()()}
                  >
                    Close
                  </button>
                )}
              </Show>
              <Show
                when={reading()}
                fallback={
                  <button
                    type="button"
                    class={styles.main}
                    onClick={() => void start()}
                  >
                    Start, half a minute
                  </button>
                }
              >
                <button
                  type="button"
                  class={styles.second}
                  onClick={() => void start()}
                >
                  Again
                </button>
                <button
                  type="button"
                  class={styles.main}
                  onClick={() => void copy()}
                >
                  {copied() ? 'Copied' : 'Copy the numbers'}
                </button>
              </Show>
            </div>
            <Show when={reading()}>
              {(done) => (
                <pre
                  ref={reportText}
                  class={styles.report}
                  data-testid="highway-check-report"
                >
                  {done().report}
                </pre>
              )}
            </Show>
          </div>
        }
      >
        <div class={styles.running}>
          <span role="status">
            {HIGHWAY_RUNS[step() ?? 0]?.label}, {(step() ?? 0) + 1} of{' '}
            {HIGHWAY_RUNS.length}
          </span>
          <button type="button" class={styles.second} onClick={stop}>
            Stop
          </button>
        </div>
      </Show>
    </section>
  )
}
