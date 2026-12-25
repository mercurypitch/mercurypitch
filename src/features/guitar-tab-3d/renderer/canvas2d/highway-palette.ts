// ============================================================
// Highway palettes: what each theme paints around the notes
// ============================================================
//
// The notes have the colours of their strings (DisplaySettings). Everything
// else the renderer paints takes its colour here, so a surface with a look of
// its own adds a row and no branch.

export interface HighwayPalette {
  /** Top to bottom behind everything, or null where the host's picture is. */
  readonly background: readonly (readonly [number, string])[] | null
  readonly lane: string
  /** Lanes in the colours of their strings instead. */
  readonly lanesByString: boolean
  /** The floor under the lanes: far end, near end, and one flat tone. */
  readonly runway: readonly [string, string]
  readonly flatRunway: string
  readonly downbeat: string
  readonly beat: string
  /** The line the notes land on, and whether it says NOW over it. */
  readonly landing: { readonly line: string; readonly word: boolean } | null
  /** The next notes to play stand out, in this colour and larger. */
  readonly next: string | null
  /** A played note's number goes with it; else it stays till it leaves. */
  readonly numberAlpha: (noteAlpha: number) => number
  readonly fretMarker: string
  /** The strings' names under that line; null for each string's colour. */
  readonly stringName: string | null
  /** A note that landed flashes in this; null grades it by its timing. */
  readonly landed: string | null
  /** The plate a chord's name stands on, and a technique's mark. */
  readonly plateLine: string
  readonly markLine: string
}

const MIDNIGHT: HighwayPalette = {
  background: [
    [0, '#05050a'],
    [1, '#0e0e17'],
  ],
  lane: 'rgba(120,150,220,0.1)',
  lanesByString: false,
  runway: ['rgba(26, 22, 18, 0.08)', 'rgba(31, 24, 19, 0.54)'],
  flatRunway: 'rgba(31, 24, 19, 0.34)',
  downbeat: 'rgba(140,170,235,0.22)',
  beat: 'rgba(120,150,220,0.07)',
  landing: null,
  next: null,
  numberAlpha: () => 1,
  fretMarker: 'rgba(120,170,255,0.9)',
  stringName: null,
  landed: null,
  plateLine: 'rgba(242,201,143,0.42)',
  markLine: 'rgba(242,201,143,0.72)',
}

const VELVET: HighwayPalette = {
  // The room owns the photographic world. Keep the highway legible while
  // allowing that environment to breathe through the canvas.
  background: [
    [0, 'rgba(9, 8, 6, 0.18)'],
    [0.62, 'rgba(23, 17, 13, 0.3)'],
    [1, 'rgba(13, 11, 9, 0.5)'],
  ],
  lane: 'rgba(224,164,93,0.16)',
  lanesByString: true,
  runway: MIDNIGHT.runway,
  flatRunway: MIDNIGHT.flatRunway,
  downbeat: 'rgba(106,202,189,0.32)',
  beat: 'rgba(224,164,93,0.1)',
  landing: { line: 'rgba(242,201,143,0.86)', word: true },
  next: '#f2c98f',
  numberAlpha: () => 1,
  fretMarker: 'rgba(242,201,143,0.9)',
  stringName: null,
  landed: null,
  plateLine: MIDNIGHT.plateLine,
  markLine: MIDNIGHT.markLine,
}

/** The phone app's Guitar room, over the room's own veil. */
const CLEAR: HighwayPalette = {
  background: null,
  lane: 'rgba(230,237,243,0.2)',
  lanesByString: false,
  runway: ['rgba(88,166,255,0)', 'rgba(88,166,255,0.14)'],
  flatRunway: 'rgba(88,166,255,0.07)',
  downbeat: 'rgba(230,237,243,0.26)',
  beat: 'rgba(230,237,243,0.08)',
  landing: { line: 'rgba(230,237,243,0.72)', word: false },
  next: '#56d364',
  numberAlpha: (noteAlpha) => noteAlpha,
  fretMarker: 'rgba(230,237,243,0.9)',
  stringName: 'rgba(230,237,243,0.66)',
  landed: '#f3f5f8',
  plateLine: 'rgba(230,237,243,0.32)',
  markLine: 'rgba(230,237,243,0.72)',
}

/** A note that landed, by how close it was, where the palette grades it. */
export const HIT_COLORS = {
  perfect: '#22c55e',
  great: '#4ade80',
  good: '#eab308',
} as const

export const HIGHWAY_PALETTES = {
  midnight: MIDNIGHT,
  velvet: VELVET,
  clear: CLEAR,
} as const

export type HighwayTheme = keyof typeof HIGHWAY_PALETTES

export const highwayPalette = (theme?: HighwayTheme): HighwayPalette =>
  HIGHWAY_PALETTES[theme ?? 'midnight']
