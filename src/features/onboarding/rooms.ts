// ============================================================
// First Light — the Map's rooms (data, not code)
// ============================================================
//
// What a new singer can actually do here, in the order we want them
// to meet it. Deliberately a flat list: the Map grid is auto-fit, so
// adding the two Home cards from PR #359 (Jam Rooms, Hear Yourself)
// is a data change here plus a cover in public/onboarding/rooms/.
//
// The line is the whole point, and it has one job: say what the room IS
// before saying what you do in it. A title alone ("Analysis") names a
// noun the visitor has no picture of; "A plain-language read of your
// voice — where your pitch went, how steady you held it" gives them the
// picture first and the activity second. Write every line that way round,
// and in words a first-timer already owns: no "harmonics", no "orbs".

import type { ActiveTab, PracticeScope, UiMode, } from '@/features/tabs/constants'
import { isTabVisible, TAB_ANALYSIS, TAB_EAR_LAB, TAB_EXERCISES, TAB_JAM, TAB_PATH, TAB_SINGING, TAB_STUDIO_NIGHT, } from '@/features/tabs/constants'
import { currentLessonHref } from '@/lib/current-lesson'
import type { ExerciseType } from '@/lib/domain/exercise-contracts'
import type { OnboardingFunnelEvent } from '@/lib/funnel-event-catalog'
import { IS_NATIVE_BUILD } from '@/lib/native-build'

export type RoomId =
  | 'practice'
  | 'exercises'
  | 'ascent'
  | 'karaoke'
  | 'jam'
  | 'analysis'

/** A tab, which Exercises can open on one drill of its own, or a page. */
export type RoomTarget =
  | { kind: 'tab'; tab: ActiveTab; drill?: ExerciseType }
  | { kind: 'page'; href: string }

/**
 * A room's cover: Merc in that room, painted for the Map with Codex
 * imagegen on 11 Oct 2026 (owner decision V5). `src` is the full
 * 1672x941 master as webp, `medium` the 800x450 cut a desktop card needs
 * at twice the density (the widest card is under 400 px), `small` the
 * 560x315 cut for small boxes, and `focus` is where Merc stands, as an
 * object-position, so the phone's square thumbnail and the desktop's wide
 * band both keep him in frame.
 */
export interface RoomCover {
  src: string
  medium: string
  small: string
  focus: string
}

export interface Room {
  id: RoomId
  title: string
  /** One line: what the room is, then what you do there. */
  line: string
  target: RoomTarget
  /**
   * The tab whose tour this room can offer, when one exists (hasTabTour in
   * src/lib/room-tour-door.ts: the tab's Merc tour, else its page tour, or
   * for Singing the Guide's Singing section). Absent for rooms that are
   * a separate page rather than a tab — a tour cannot spotlight
   * something the app isn't rendering.
   */
  tourTab?: ActiveTab
  /**
   * Cover art at the top of the card. Required, not optional: two rooms
   * once shipped without a picture, and a card with no picture beside
   * five that have one reads as a rendering fault rather than as a
   * different kind of room. Making it required means the next room added
   * here cannot quietly repeat that.
   */
  cover: RoomCover
}

function cover(id: RoomId, focus: string): RoomCover {
  return {
    src: `/onboarding/rooms/${id}.webp`,
    medium: `/onboarding/rooms/${id}-800.webp`,
    small: `/onboarding/rooms/${id}-560.webp`,
    focus,
  }
}

export const ROOMS: readonly Room[] = [
  {
    id: 'practice',
    title: 'Practice',
    line: 'The live singing stage: every note you sing, drawn and scored as it happens.',
    target: { kind: 'tab', tab: TAB_SINGING },
    tourTab: TAB_SINGING,
    cover: cover('practice', '26% 55%'),
  },
  {
    id: 'exercises',
    title: 'Exercises',
    // The count is real and pinned by a test against the library's own
    // cards (LIBRARY_EXERCISE_COUNT in ExerciseMenu.tsx), so adding a drill
    // without updating this line fails. It said "fourteen" through four
    // additions before that.
    line: 'A library of twenty-one short drills for range, agility, intervals and control.',
    target: { kind: 'tab', tab: TAB_EXERCISES },
    tourTab: TAB_EXERCISES,
    cover: cover('exercises', '50% 35%'),
  },
  {
    id: 'ascent',
    title: 'The Ascent',
    line: 'A seven-week guided course: one themed week at a time.',
    target: { kind: 'tab', tab: TAB_PATH },
    tourTab: TAB_PATH,
    cover: cover('ascent', '54% 45%'),
  },
  {
    id: 'karaoke',
    title: 'Karaoke',
    line: 'Your own songs turned into karaoke: the vocal split out, with lyrics and scoring.',
    target: { kind: 'page', href: '/karaoke-night' },
    cover: cover('karaoke', '52% 50%'),
  },
  {
    id: 'jam',
    title: 'Jam',
    line: 'A shared room for singing together in real time. Send someone the code.',
    target: { kind: 'tab', tab: TAB_JAM },
    tourTab: TAB_JAM,
    cover: cover('jam', '46% 52%'),
  },
  {
    id: 'analysis',
    title: 'Analysis',
    line: 'A plain-language read of your voice: where your pitch went, how steady you held it, and what your tone is made of.',
    target: { kind: 'tab', tab: TAB_ANALYSIS },
    tourTab: TAB_ANALYSIS,
    cover: cover('analysis', '50% 45%'),
  },
]

/**
 * A door's id, never one of the RoomIds above: the Map hands either kind to
 * the flow as the room entered, and the flow finds the door by it, so a door
 * named like a room would count every tap on that room as a door tap.
 * `Exclude` makes that a compile error rather than a convention: a door
 * named like a room (or a room renamed like a door) drops out of this union,
 * and its entry in SIDE_DOORS no longer type-checks.
 */
export type SideDoorId = Exclude<
  'challenges' | 'guitar' | 'piano' | 'mirror' | 'lessons',
  RoomId
>

/** What the Map hands the flow when a room or a door is entered. */
export type EnteredRoomId = RoomId | SideDoorId

/** A few more rooms, as one quiet strip under the grid. */
export interface SideDoor {
  id: SideDoorId
  label: string
  target: RoomTarget
  /** The tap's own funnel event, sent beside `onboarding_map_room`. */
  event: OnboardingFunnelEvent
  /** A web page the native build does not carry, so its Map has no such door. */
  webOnly?: true
}

/**
 * Four doors, one row on a phone (owner testing, 11 Oct 2026: eight
 * wrapped to three rows), and Lessons. The Voice Mirror stays by the
 * owner's call. Three are the rooms the welcome mail names under "Also
 * waiting for you" (Community Challenges, Piano, Guitar; Drums has no door
 * here). Lessons, which lead the 0.9.22 release, joined on the owner's
 * word: "see all rooms opens the chips with rooms but without lessons".
 * It is the fifth, so on a phone the row takes a second line. Until the
 * follow-up to PR 977 no tap on a door was counted per door
 * (`onboarding_map_room` carries no room), so there was no usage to rank
 * them by; each now sends its own event. Leaderboard, Community, Compose
 * and Glass stay in the app's own navigation.
 */
export const SIDE_DOORS: readonly SideDoor[] = [
  {
    id: 'challenges',
    label: 'Challenges',
    target: { kind: 'tab', tab: 'challenges' },
    event: 'onboarding_map_door_challenges',
  },
  {
    id: 'guitar',
    label: 'Guitar',
    target: { kind: 'tab', tab: 'guitar' },
    event: 'onboarding_map_door_guitar',
  },
  {
    id: 'piano',
    label: 'Piano',
    target: { kind: 'tab', tab: 'piano' },
    event: 'onboarding_map_door_piano',
  },
  {
    id: 'mirror',
    label: 'Voice Mirror',
    target: { kind: 'page', href: '/mirror' },
    event: 'onboarding_map_door_mirror',
  },
  {
    id: 'lessons',
    label: 'Lessons',
    // The visitor's current lesson, read when the door is drawn or tapped:
    // the first released one not marked done, or the hub once all are. The
    // lessons are web pages, which the native build does not carry.
    get target(): RoomTarget {
      return { kind: 'page', href: currentLessonHref() }
    },
    event: 'onboarding_map_door_lessons',
    webOnly: true,
  },
]

export interface SkyDoor {
  id:
    | 'piano'
    | 'guitar'
    | 'drums'
    | 'karaoke'
    | 'ear-lab'
    | 'jam'
    | 'studio'
    | 'lessons'
  label: string
  target: RoomTarget
  /** Web-only standalone pages omitted in the native build. */
  webOnly?: true
}

/**
 * Direct doors offered under Beat 1's "Pick a room" link for visitors who
 * landed on the root URL looking for instruments, Ear Lab, Jam, Studio or
 * Free Lessons rather than the 60-second voice check.
 */
export const SKY_DOORS: readonly SkyDoor[] = [
  {
    id: 'piano',
    label: 'Piano',
    target: { kind: 'page', href: '/piano-night' },
    webOnly: true,
  },
  {
    id: 'guitar',
    label: 'Guitar',
    target: { kind: 'page', href: '/guitar-night' },
    webOnly: true,
  },
  {
    id: 'drums',
    label: 'Drums',
    target: { kind: 'page', href: '/drum-night' },
    webOnly: true,
  },
  {
    id: 'karaoke',
    label: 'Karaoke',
    target: { kind: 'page', href: '/karaoke-night' },
    webOnly: true,
  },
  {
    id: 'ear-lab',
    label: 'Ear Lab',
    target: { kind: 'tab', tab: TAB_EAR_LAB },
  },
  {
    id: 'jam',
    label: 'Jam Rooms',
    target: { kind: 'tab', tab: TAB_JAM },
  },
  {
    id: 'studio',
    label: 'Studio',
    target: { kind: 'tab', tab: TAB_STUDIO_NIGHT },
  },
  {
    id: 'lessons',
    label: 'Free Lessons',
    get target(): RoomTarget {
      return { kind: 'page', href: currentLessonHref() }
    },
    webOnly: true,
  },
]

export function visibleSkyDoors(
  scope: PracticeScope,
  mode: UiMode,
): readonly SkyDoor[] {
  return SKY_DOORS.filter((door) => {
    if (door.webOnly === true && IS_NATIVE_BUILD) return false
    if (door.target.kind === 'tab') {
      return isTabVisible(door.target.tab, scope, mode)
    }
    return true
  })
}

export function isMuseumTabVisible(
  tab: ActiveTab,
  scope: PracticeScope,
  mode: UiMode,
): boolean {
  return isTabVisible(tab, scope, mode)
}

export function roomById(id: RoomId): Room {
  const room = ROOMS.find((r) => r.id === id)
  // Every RoomId in the union has an entry above; the fallback exists
  // so a future id added to the type without a row can't throw at the
  // visitor — they just land on Practice.
  return room ?? ROOMS[0]
}
