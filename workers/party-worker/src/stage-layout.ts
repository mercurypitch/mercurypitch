// ============================================================
// Party stage layout — which balance of pitch and lyrics the TV shows
// ============================================================
//
// Three layouts for our own songs: Both (as today), Big lyrics, and Big pitch.
// The host sets a party default and can switch the current song on its own;
// the next song goes back to the party default. Any unknown value from an
// older or newer screen falls back to Both.

export type StageLayout = 'both' | 'big-lyrics' | 'big-pitch'

export interface StageLayoutState {
  /** Default layout for the whole party. */
  party: StageLayout
  /** Override for the current song only; absent while following the party. */
  song?: StageLayout
}

export const STAGE_LAYOUTS: readonly StageLayout[] = [
  'both',
  'big-lyrics',
  'big-pitch',
]

export const STAGE_LAYOUT_AT_FIRST: StageLayoutState = { party: 'both' }

/** Any unknown value falls back to Both so older and newer screens stay in step. */
export function readStageLayout(value: unknown): StageLayout {
  if (value === 'big-lyrics' || value === 'big-pitch') return value
  return 'both'
}

/** The layout the TV draws for the current song right now. */
export function activeStageLayout(
  layout: StageLayoutState | undefined,
): StageLayout {
  if (layout === undefined) return 'both'
  return readStageLayout(layout.song ?? layout.party)
}
