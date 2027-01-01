// ============================================================
// Museum onboarding data — six arched studio rooms and atmosphere modes
// ============================================================
//
// Coordinates live in normalized 0..100 percentages of the 1344x756 B3-B
// white-marble cloister plate (public/onboarding/museum/cloister-*.webp).
// The stage renders both the architectural plates and these overlays inside
// one cover-fitted box so every arch rim, floor glow spill, crystal sparkle
// and Merc's feet stay pixel-locked across every viewport aspect ratio.

import { currentLessonHref } from '@/lib/current-lesson'
import type { MercState } from '@/lib/merc/constants'
import type { ThemeMode, ThemeSource } from '@/stores/theme-store'
import type { RoomTarget } from '../rooms'
import { MUSEUM_ROOMS } from './museum-rooms.messages'

export type MuseumRoomKey =
  | 'ear'
  | 'piano'
  | 'drums'
  | 'karaoke'
  | 'sing'
  | 'guitar'

export type MuseumDockKey = 'jam' | 'studio' | 'lessons'
export type MuseumSelectionKey = MuseumRoomKey | MuseumDockKey

export type AtmosphereChoice = 'auto' | 'day' | 'night'
export type ResolvedAtmosphere = 'day' | 'night'

export interface MuseumBay {
  readonly key: MuseumRoomKey
  readonly label: string
  readonly venue: string
  readonly kicker: string
  readonly line: string
  readonly cta: string
  readonly accent: string
  readonly spillRgb: string
  /** Arch bounding box in plate percentages (1344x756 master). */
  readonly left: number
  readonly top: number
  readonly width: number
  readonly height: number
  /** Perspective arch geometry inside the bay's 0..100 SVG box. */
  readonly archCrownX: number
  readonly archSpringLeftY: number
  readonly archSpringRightY: number
  readonly archBottomLeftY: number
  /** How strongly Merc leans/looks right toward this arch (0..1). */
  readonly gazeBias: number
  readonly mercHoverState: MercState
  readonly target: RoomTarget
}

export interface MuseumDockRoom {
  readonly key: MuseumDockKey
  readonly label: string
  readonly venue: string
  readonly kicker: string
  readonly line: string
  readonly cta: string
  readonly accent: string
  readonly getTarget: () => RoomTarget
}

export const MUSEUM_PLATE_ASPECT = 1344 / 756

// A room's name is a getter: it is read where it is drawn, in the language of
// that moment. The venue behind an arch is a name that stays in English in
// every language, as a room's own does (src/features/rooms/room-names.ts).
export const MUSEUM_BAYS: readonly MuseumBay[] = [
  {
    key: 'ear',
    get label() {
      return MUSEUM_ROOMS.ear
    },
    venue: 'Chronometer Workshop',
    kicker: 'Train your ear',
    line: 'Cents, milliseconds and chords. Measured in real units.',
    cta: 'Open Ear Lab',
    accent: '#f5b041',
    spillRgb: '245, 176, 65',
    left: 38.6,
    top: 39.3,
    width: 4.7,
    height: 21.9,
    archCrownX: 51.1,
    archSpringLeftY: 23.7,
    archSpringRightY: 21.9,
    archBottomLeftY: 96.8,
    gazeBias: 0.25,
    mercHoverState: 'listen',
    target: { kind: 'tab', tab: 'ear-lab' },
  },
  {
    key: 'piano',
    get label() {
      return MUSEUM_ROOMS.piano
    },
    venue: 'Afterglow Studio',
    kicker: 'Play piano',
    line: 'Falling notes, staff or keys. Connect a MIDI keyboard or play on screen.',
    cta: 'Enter Piano Night',
    accent: '#f39c4b',
    spillRgb: '243, 156, 75',
    left: 44.7,
    top: 37.8,
    width: 5.4,
    height: 24.5,
    archCrownX: 53.7,
    archSpringLeftY: 25.3,
    archSpringRightY: 22.9,
    archBottomLeftY: 96.3,
    gazeBias: 0.42,
    mercHoverState: 'point',
    target: { kind: 'page', href: '/piano-night' },
  },
  {
    key: 'drums',
    get label() {
      return MUSEUM_ROOMS.drums
    },
    venue: 'Tracking Room',
    kicker: 'Play drums',
    line: 'Touch, keys or an e-kit. See every hit timed in milliseconds.',
    cta: 'Enter Drum Night',
    accent: '#e86850',
    spillRgb: '232, 104, 80',
    left: 51.6,
    top: 35.8,
    width: 6.0,
    height: 27.9,
    archCrownX: 53.3,
    archSpringLeftY: 25.4,
    archSpringRightY: 22.9,
    archBottomLeftY: 96.1,
    gazeBias: 0.58,
    mercHoverState: 'hop',
    target: { kind: 'page', href: '/drum-night' },
  },
  {
    key: 'karaoke',
    get label() {
      return MUSEUM_ROOMS.karaoke
    },
    venue: 'Mercury Theater',
    kicker: 'Sing songs',
    line: 'Lift the vocal from your songs, sing with synced lyrics and live pitch.',
    cta: 'Enter Karaoke Night',
    accent: '#ff5c6c',
    spillRgb: '255, 92, 108',
    left: 59.5,
    top: 33.0,
    width: 7.3,
    height: 32.4,
    archCrownX: 53.4,
    archSpringLeftY: 27.2,
    archSpringRightY: 24.4,
    archBottomLeftY: 95.7,
    gazeBias: 0.72,
    mercHoverState: 'celebrate',
    target: { kind: 'page', href: '/karaoke-night' },
  },
  {
    key: 'sing',
    get label() {
      return MUSEUM_ROOMS.sing
    },
    venue: 'Vocal Sanctuary',
    kicker: 'Voice & pitch',
    line: 'Live pitch stage, 21 vocal drills and a 60-second Voice Mirror check.',
    cta: 'Start singing',
    accent: '#58a6ff',
    spillRgb: '88, 166, 255',
    left: 69.2,
    top: 29.4,
    width: 9.0,
    height: 38.4,
    archCrownX: 54.4,
    archSpringLeftY: 27.1,
    archSpringRightY: 22.9,
    archBottomLeftY: 95.1,
    gazeBias: 0.86,
    mercHoverState: 'hum',
    target: { kind: 'tab', tab: 'singing' },
  },
  {
    key: 'guitar',
    get label() {
      return MUSEUM_ROOMS.guitar
    },
    venue: 'Rehearsal Hall',
    kicker: 'Play guitar',
    line: 'Guitar Pro and MIDI tabs on a highway, tuner and phrase listening.',
    cta: 'Enter Guitar Night',
    accent: '#f6b95b',
    spillRgb: '246, 185, 91',
    left: 81.6,
    top: 24.3,
    width: 12.1,
    height: 46.9,
    archCrownX: 54.5,
    archSpringLeftY: 26.7,
    archSpringRightY: 19.2,
    archBottomLeftY: 94.2,
    gazeBias: 1.0,
    mercHoverState: 'point',
    target: { kind: 'page', href: '/guitar-night' },
  },
]

export const MUSEUM_DOCK_ROOMS: readonly MuseumDockRoom[] = [
  {
    key: 'jam',
    get label() {
      return MUSEUM_ROOMS.jam
    },
    venue: 'Live P2P Session',
    kicker: 'Play together',
    line: 'Sing or plug in guitar, keys, bass or drums with live audio and video.',
    cta: 'Open Jam Rooms',
    accent: '#2dd4bf',
    getTarget: () => ({ kind: 'tab', tab: 'jam' }),
  },
  {
    key: 'studio',
    get label() {
      return MUSEUM_ROOMS.studio
    },
    venue: 'Local Multitrack',
    kicker: 'Record & mix',
    line: 'Layer kept takes and audio files, mix tracks and export WAV locally.',
    cta: 'Open Studio',
    accent: '#bc8cff',
    getTarget: () => ({ kind: 'tab', tab: 'studio-night' }),
  },
  {
    key: 'lessons',
    get label() {
      return MUSEUM_ROOMS.lessons
    },
    venue: 'Find Your Pitch',
    kicker: 'Learn fundamentals',
    line: 'Short interactive lessons in music theory and singing with sound toys.',
    cta: 'Start Lesson 1',
    accent: '#58a6ff',
    getTarget: () => ({ kind: 'page', href: currentLessonHref() }),
  },
]

/** Balustrade crystal cluster anchors (plate %) for subtle living sparkle motes. */
export const CRYSTAL_ANCHORS: readonly {
  readonly x: number
  readonly y: number
  readonly scale: number
}[] = [
  { x: 26.8, y: 65.5, scale: 1.0 },
  { x: 23.8, y: 55.2, scale: 0.72 },
  { x: 35.4, y: 54.0, scale: 0.52 },
]

/**
 * Resolve Day vs Night atmosphere from the user's explicit preview choice,
 * the app's active light/dark theme, and the local clock (07:00..19:00 = day).
 */
export function resolveAtmosphere(
  choice: AtmosphereChoice,
  activeTheme: ThemeMode,
  source: ThemeSource,
  hour: number = new Date().getHours(),
): ResolvedAtmosphere {
  if (choice === 'day' || choice === 'night') return choice
  if (activeTheme === 'light') return 'day'
  if (source === 'manual' && activeTheme !== 'dark') return 'night'
  return hour >= 7 && hour < 19 ? 'day' : 'night'
}

export function selectionDetail(key: MuseumSelectionKey): {
  readonly label: string
  readonly venue: string
  readonly kicker: string
  readonly line: string
  readonly cta: string
  readonly accent: string
  readonly target: RoomTarget
} {
  const bay = MUSEUM_BAYS.find((b) => b.key === key)
  if (bay !== undefined) {
    return {
      label: bay.label,
      venue: bay.venue,
      kicker: bay.kicker,
      line: bay.line,
      cta: bay.cta,
      accent: bay.accent,
      target: bay.target,
    }
  }
  const dock =
    MUSEUM_DOCK_ROOMS.find((d) => d.key === key) ?? MUSEUM_DOCK_ROOMS[0]
  return {
    label: dock.label,
    venue: dock.venue,
    kicker: dock.kicker,
    line: dock.line,
    cta: dock.cta,
    accent: dock.accent,
    target: dock.getTarget(),
  }
}
