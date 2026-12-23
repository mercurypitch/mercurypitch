// ============================================================
// desk-store — the mixing desk's source, rendered once.
//
// The desk plays the user's own song when the karaoke library has a
// finished separation (vocal and instrumental summed over an
// excerpt) and the house loop otherwise. Either is rendered once per
// app lifetime and held here; every drill slices it. Nothing here
// touches the Column.
// ============================================================

import { createSignal } from 'solid-js'
import type { WildProgress } from './wild-analysis'

export interface DeskSource {
  buffer: AudioBuffer
  /** "the house loop" or the song's name, in the app's language: read it
   *  where it is drawn. */
  readonly label: string
}

/** How far a song's render is, 0..100, and what it is doing, kept as its kind
 *  and put into words where it is drawn: the song's stems being opened, as a
 *  reading reports them, then the mix made from them. */
export type DeskProgress = WildProgress | { phase: 'mix'; pct: number }

export type DeskSourceState =
  | { status: 'idle'; source: null }
  /**
   * `progress` is null when there is nothing to report: the house loop
   * renders in one step. The song path opens three stems first, which is
   * seconds of silence on a phone unless it says so.
   */
  | { status: 'rendering'; source: null; progress: DeskProgress | null }
  | { status: 'ready'; source: DeskSource }
  /** Neither a song nor the house loop could be rendered. What the browser
   *  said of it goes to the console: the page has a line of its own. */
  | { status: 'error'; source: null }

const IDLE: DeskSourceState = { status: 'idle', source: null }
const [state, setState] = createSignal<DeskSourceState>(IDLE)
let inFlight: Promise<DeskSource> | null = null
/** Bumped by every reset, so a render in flight at the reset cannot
 *  land afterwards. */
let epoch = 0

export function deskSourceState(): DeskSourceState {
  return state()
}

export interface DeskLoaders {
  /** The user's song, or null when the library has none. */
  song: () => Promise<DeskSource | null>
  house: () => Promise<DeskSource>
}

/** What the render is doing, for the loader to call as it goes. Ignored
 *  unless a render is running, so a late report cannot overwrite the
 *  finished state. */
export function reportDeskProgress(progress: DeskProgress): void {
  setState((current) =>
    current.status === 'rendering' ? { ...current, progress } : current,
  )
}

/** The source, rendered on first call; shared by the desk's page and
 *  its drills. A failed song falls back to the house loop. */
export function ensureDeskSource(loaders: DeskLoaders): Promise<DeskSource> {
  if (inFlight) return inFlight
  const renderEpoch = epoch
  setState({ status: 'rendering', source: null, progress: null })
  inFlight = (async () => {
    let source: DeskSource | null = null
    try {
      source = await loaders.song()
    } catch {
      source = null
    }
    return source ?? (await loaders.house())
  })()
    .then((source) => {
      // A reset while this rendered (the lab was left) must win: the
      // render's result would otherwise repopulate the store after it.
      if (renderEpoch !== epoch) return source
      setState({ status: 'ready', source })
      return source
    })
    .catch((error: unknown) => {
      if (renderEpoch !== epoch) throw error
      console.warn('[desk] No source could be rendered:', error)
      inFlight = null
      setState({ status: 'error', source: null })
      throw error
    })
  return inFlight
}

export function primeDeskSource(source: DeskSource): void {
  inFlight = Promise.resolve(source)
  setState({ status: 'ready', source })
}

export function resetDeskStore(): void {
  epoch += 1
  inFlight = null
  setState(IDLE)
}
