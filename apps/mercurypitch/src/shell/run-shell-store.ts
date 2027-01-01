// ============================================================
// RunShell — the shell's state machine, and nothing that draws
// ============================================================
//
// One module for the five moments the bottom edge has to tell apart
// (S1 build brief §4, §6): browsing a room, a run active, a run paused, a run
// ended with the take still on screen, and a run parked because the singer
// left the room. Every component below reads from here; none of them keeps a
// second copy.
//
// WHERE THE TRUTH COMES FROM. The ROOM, through the bridge it fills on mount
// (`src/stores/native-shell-store.ts`). Not `playbackState()`: that signal
// reads like the app's transport and is not one — its only production writer
// sets 'stopped', and a practice run's real state lives in
// `usePlaybackController`'s own signals, which reach the stage as props. A
// shell derived from the store alone stayed in `browsing` through an entire
// run, with the transport, the chip, the column, the pill and the Keep alert
// all unreachable. The store is kept as the fallback for a surface that has
// registered no controls.
//
// The other fact no signal carries is WHICH tab the run belongs to. Every run
// store in this app is a module-level global, so without an owner the session
// pill lights up in Progress and in the Ear Lab as well.
//
// THE CLOCK IS OURS. There is no elapsed-time source on a phone —
// `SingingStatusBar` computes one and never mounts on a narrow viewport — so
// the transport's mm:ss is a start timestamp plus the paused accumulations,
// kept here.
//
// PARK PAUSES, IT DOES NOT END. A room's `park()` pauses playback and
// releases the microphone on the same frame (REQ-NHR-017). It must not stop:
// a parked run comes back paused, with the singer's place kept, and a stop
// would put the shell in `ended` the moment somebody tapped Progress.
//
// A ROOM'S OWN RUN COMES FIRST. Sing and Karaoke each have a run, and the
// shell holds one. A room with a run of its own that comes on screen (it
// registers controls) lets go of a run the shell holds for ANOTHER room: the
// pill goes, and the transport, the rail and the next run are that room's.
// Holding on is what TestFlight 0.7.0 walked into: the Karaoke pill sat over
// the Sing room's Sing a note and took its tap, a Sing run that did start
// was taken for the parked song (so no transport), and the Sing pill sat on
// Karaoke's own bar and took its Play (probe-room-handover.mjs).
// Letting go ends nothing. The parked room was paused and never stopped, and
// it keeps its own place at module scope (the Karaoke song and where it was,
// the Sing take); going back to it brings that run back paused, and the
// shell takes it up from there, with its time.
//
// The Ear Lab, Piano and Guitar have runs of their own that the shell does
// not drive: they register no controls, so there is nothing of theirs to
// read, but they come first all the same. The pill sat on the Ear Lab's
// Today, Calibrate, Instruments and Ear Report and took their taps
// (TestFlight 0.7.1), and on Piano's Start the mic and Play; and each of them
// takes the microphone or the speaker for a run of its own. They let go of
// the parked run the same way, and it comes back paused, with its time, when
// its own room does. The pill still sits on every tab without a run of its
// own: the alley, Progress, and the screens pushed over them.

import { createEffect, createMemo, createRoot, createSignal, on, untrack, } from 'solid-js'
import type { ActiveTab } from '@/features/tabs/constants'
import { TAB_EAR_LAB, TAB_GUITAR, TAB_PIANO } from '@/features/tabs/constants'
import { setScreensPushed } from '@/lib/back-dialogs'
import { LANGUAGE_CHOICE } from '@/lib/i18n/locale'
import { NATIVE_COMMUNITY, NATIVE_LEAGUES, NATIVE_PROGRESS, PARTY_HOST, } from '@/lib/native-build'
import { exerciseHoldsFocus, markRunParked, nativeRunControls, roomArrivalHeld, setTabCoveredByShell, } from '@/stores/native-shell-store'
import { playbackState } from '@/stores/playback-state-store'
import type { SettingsSection } from '@/stores/settings-section'
import { activeTab } from '@/stores/ui-store'
import { isFullBleed } from './premium-rooms'
import type { PushedScreen, SettingsChild } from './pushed-screen-ids'
import { SHELL } from './shell.messages'

export type RunState = 'browsing' | 'active' | 'paused' | 'ended'

/**
 * Which behaviour the bottom edge has while a run is going. R2 is what the
 * owner locked (band swap plus a corner chip that opens the tabs upward) and
 * the only one implemented. It is a runtime value rather than a constant so a
 * second behaviour can be added without unpicking the components — there is
 * deliberately no UI that changes it.
 */
export type RailVariant = 'r1' | 'r2'

export type { PushedScreen, SettingsChild } from './pushed-screen-ids'

/** How long an untouched tab column stays open (brief §6). */
export const COLUMN_IDLE_MS = 4000

const CLOCK_INTERVAL_MS = 500

const [runOwner, setRunOwner] = createSignal<ActiveTab | null>(null)
// The room's name, taken when the run starts and kept in step with the room
// while it is on screen (the machine below): a room can rename itself mid-run
// (the Sing room is named for the cover it draws). The pill outlives the room
// that registered the controls — leaving the tab unmounts it — so the label
// cannot be read back off them at the moment it is needed; it keeps the last
// name the room had.
const [runLabel, setRunLabel] = createSignal('')
const [takeOnScreen, setTakeOnScreen] = createSignal(false)
const [locked, setLocked] = createSignal(false)
const [columnOpen, setColumnOpen] = createSignal(false)
const [moreOpen, setMoreOpen] = createSignal(false)
// The whole stack, bottom first. Never mutated in place: a new array per
// change is what tells every reader that something moved.
const [pushedStack, setPushedStack] = createSignal<readonly PushedScreen[]>([])
setScreensPushed(() => pushedStack().length)
const [keepAlertOpen, setKeepAlertOpen] = createSignal(false)
const [variant, setVariant] = createSignal<RailVariant>('r2')
const [announcement, setAnnouncement] = createSignal('')
const [tick, setTick] = createSignal(0)

let startedAt: number | null = null
let accumulatedMs = 0
let clockTimer: ReturnType<typeof setInterval> | null = null
let idleTimer: ReturnType<typeof setTimeout> | null = null
let announcedThisRun = false
/**
 * What a parked run is, for as long as its room is not mounted. See liveRun.
 * A signal, so that letting go of the run (releaseRun) is read at once by a
 * tab that registered nothing: a plain value left liveRun answering 'paused'
 * for a run the shell no longer held.
 */
const [parkedLatch, setParkedLatch] = createSignal<'paused' | null>(null)
/**
 * The time of a run the shell let go of, by the room it belongs to, until
 * that room brings it back (releaseRun, adoptRun).
 */
const releasedClocks = new Map<ActiveTab, number>()

function stopClockTimer(): void {
  if (clockTimer !== null) clearInterval(clockTimer)
  clockTimer = null
}

function startClockTimer(): void {
  stopClockTimer()
  clockTimer = setInterval(() => {
    setTick((n) => n + 1)
  }, CLOCK_INTERVAL_MS)
}

function beginClock(): void {
  accumulatedMs = 0
  startedAt = Date.now()
  setTick((n) => n + 1)
  startClockTimer()
}

function resumeClock(): void {
  if (startedAt === null) startedAt = Date.now()
  startClockTimer()
}

function holdClock(): void {
  if (startedAt !== null) {
    accumulatedMs += Date.now() - startedAt
    startedAt = null
  }
  stopClockTimer()
  setTick((n) => n + 1)
}

function clearIdleTimer(): void {
  if (idleTimer !== null) clearTimeout(idleTimer)
  idleTimer = null
}

// ── Reads ────────────────────────────────────────────────────

export {
  columnOpen,
  keepAlertOpen,
  locked,
  moreOpen,
  pushedStack,
  runLabel,
  runOwner,
  variant,
}

/**
 * The screen on top of the stack, or null. Everything that only needs to
 * know WHETHER something is pushed, or which screen is showing, reads this;
 * the stack itself is for the few that walk it.
 */
export function pushed(): PushedScreen | null {
  const stack = pushedStack()
  return stack.length === 0 ? null : stack[stack.length - 1]
}

/** The announcement the shell's live region reads out, or ''. */
export const shellAnnouncement = announcement

export const currentTab = (): ActiveTab => activeTab()

/**
 * Is a run going, and is it moving? The room answers where there is one; the
 * global store answers for anything that registered nothing.
 *
 * Deliberately separate from `runState`: `ended` is a fact about the SHELL
 * (a take still on screen), and folding it in here would make the effect
 * below watch a value it also writes.
 */
const liveRun = createMemo<'active' | 'paused' | 'idle'>(() => {
  const controls = nativeRunControls()
  if (controls !== null) {
    if (controls.isPlaying()) return 'active'
    if (controls.isPaused()) return 'paused'
    return 'idle'
  }

  // NOBODY REGISTERED IS NOT THE SAME AS NOBODY RUNNING. Leaving a room
  // unmounts it, so a parked run has no controls to read — and reading the
  // global store there answers 'stopped', which the machine settles as an
  // ended run. Measured: the pill appeared on the first tab after parking and
  // was gone by the second, while the room's own controller sat paused
  // mid-run. Brief §6: the pill sits in the dock on every other tab.
  //
  // So parking latches. The latch is only ever consulted while no room is
  // registered, and it is dropped the moment the run's owner is let go of.
  const latch = parkedLatch()
  if (latch !== null && untrack(runOwner) !== null) return latch

  const state = playbackState()
  if (state === 'playing') return 'active'
  if (state === 'paused') return 'paused'
  return 'idle'
})

/**
 * The rooms with a run of their own that register no controls (the header,
 * "A room's own run comes first"). A tab, not a component, is what says so:
 * nothing of theirs reaches the shell.
 */
const ROOMS_THE_SHELL_DOES_NOT_DRIVE: ReadonlySet<ActiveTab> = new Set([
  TAB_EAR_LAB,
  TAB_PIANO,
  TAB_GUITAR,
])

/**
 * The room on screen with a run of its own, or null on a tab without one.
 * Controls first: a room that registered them is the one on screen, whatever
 * the tab says in the moment between the tab moving and the last room going.
 */
const roomWithItsOwnRun = (): ActiveTab | null => {
  const controlled = nativeRunControls()?.tab
  if (controlled !== undefined) return controlled
  const tab = activeTab()
  return ROOMS_THE_SHELL_DOES_NOT_DRIVE.has(tab) ? tab : null
}

export const runState = createMemo<RunState>(() => {
  const live = liveRun()
  if (live !== 'idle') return live
  return takeOnScreen() ? 'ended' : 'browsing'
})

/** The bars before the first note, from the room that is counting them. */
export const countingIn = (): boolean =>
  nativeRunControls()?.isCountingIn?.() ?? false

export const countInBeat = (): number =>
  nativeRunControls()?.countInBeat?.() ?? 0

/** True while a run belongs to a tab the singer is not looking at. */
export const parked = createMemo<boolean>(() => {
  const owner = runOwner()
  return owner !== null && owner !== currentTab()
})

/** Is a run going on the screen the singer is looking at? */
const runOnScreen = createMemo<boolean>(() => {
  const state = runState()
  return (state === 'active' || state === 'paused') && !parked()
})

/**
 * Does the room on screen draw its own transport? The Karaoke room's zen bar
 * is one (S8 D2 A): the shell then draws nothing in the rail's place.
 */
export const roomOwnsTransport = (): boolean =>
  nativeRunControls()?.ownsTransport === true

/**
 * A premium room drawn full-bleed is on top of the stack (premium-rooms.ts,
 * decision D1): its art fills the screen, and the dock steps aside for the
 * whole of it.
 */
export const fullBleedOnTop = createMemo<boolean>(() => isFullBleed(pushed()))

/**
 * Is there a run on this screen that the shell's transport should drive?
 * Not under a full-bleed room: the dock steps aside for the whole of it, the
 * transport with the rail (the Legend room parks a run as it opens).
 */
export const transportVisible = createMemo<boolean>(
  () => runOnScreen() && !roomOwnsTransport() && !fullBleedOnTop(),
)

/**
 * The native onboarding is over the tab (src/onboarding/onboarding-layer.ts).
 * It is a full-screen takeover with one exit of its own, Not now, so the
 * rail steps aside for it as for a full-bleed room. Here rather than in the
 * onboarding's module because this store reads it: the other way round
 * would be an import cycle.
 */
const [onboardingOver, setOnboardingOver] = createSignal(false)

export const onboardingShown = onboardingOver

export function setOnboardingShown(on: boolean): void {
  setOnboardingOver(on)
}

/**
 * The full rail is gone exactly while a run is on screen: the shell's
 * transport has its slot, or the room is its own transport. And while an
 * exercise pushed over the tab holds a note (`exerciseHoldsFocus`): nothing
 * takes the rail's place then, it only steps aside until the note ends.
 * And for as long as a full-bleed room is on top, or the onboarding is up.
 *
 * A screen opened over a room that is its own transport covers the room's bar
 * with it (the studio and Settings over a paused song). The rail is there
 * then: with neither, the foot of the screen was an empty strip.
 */
export const railVisible = createMemo<boolean>(
  () =>
    (!runOnScreen() || (roomOwnsTransport() && pushed() !== null)) &&
    !exerciseHoldsFocus() &&
    !fullBleedOnTop() &&
    !onboardingOver(),
)

/** R2's corner chip: present whenever the transport took the rail's place. */
export const chipVisible = createMemo<boolean>(
  () => variant() === 'r2' && transportVisible(),
)

/**
 * Whether the room's header belongs on screen, for a room that has one.
 *
 * It does not while a screen is pushed. The header is the ROOM's chrome —
 * its name, its gear, and a Back that leaves it — and a pushed screen is a
 * navigation level over the top of that room with a Back of its own. Two
 * Backs at the same corner is the least of it: the header sits one step
 * ABOVE the pushed screen in the z order (`--z-rail` against
 * `--z-rail - 1`), so it took the tap meant for the screen's own Back and
 * floated its chip and gear over a page they have nothing to do with.
 *
 * Nor while a door is still opening onto the room. The alley's clone covers
 * the screen and holds the room's arrival until it has faded; a header that
 * came up at once was drawn over the clone, a Back and a gear floating on the
 * plate before the room behind them existed. The rail stays: it is the
 * shell's, and the door opened from it.
 *
 * Not "is there a header" — that is the shell's question, and it answers it
 * by whether a room registered controls at all. This is only "should the one
 * we have be showing".
 */
export const roomHeaderVisible = createMemo<boolean>(
  () => pushed() === null && !roomArrivalHeld(),
)

/**
 * Whether the shell has drawn something over the tab: the More sheet, a
 * pushed screen, the chip's column or the Keep alert. The tab stays mounted
 * under every one of them, so a tab that makes sound of its own (the alley's
 * door ambient) reads this to fall silent — only a tab change unmounts it.
 */
export const shellCovered = createMemo<boolean>(
  () => moreOpen() || pushed() !== null || columnOpen() || keepAlertOpen(),
)

export function elapsedMs(): number {
  tick()
  const running = startedAt === null ? 0 : Date.now() - startedAt
  return accumulatedMs + running
}

export { formatElapsed } from './elapsed-time'

// ── Commands ─────────────────────────────────────────────────

function armColumnIdle(): void {
  clearIdleTimer()
  idleTimer = setTimeout(() => {
    setColumnOpen(false)
  }, COLUMN_IDLE_MS)
}

export function openColumn(): void {
  if (!chipVisible()) return
  setColumnOpen(true)
  armColumnIdle()
}

/**
 * Keep an open column open: four seconds is a timer for a column nobody is
 * using, not a deadline for reading it.
 */
export function touchColumn(): void {
  if (!untrack(columnOpen)) return
  armColumnIdle()
}

export function closeColumn(): void {
  clearIdleTimer()
  setColumnOpen(false)
}

export function toggleColumn(): void {
  if (untrack(columnOpen)) closeColumn()
  else openColumn()
}

export function openMore(): void {
  closeColumn()
  setMoreOpen(true)
}

export function closeMore(): void {
  setMoreOpen(false)
}

/**
 * A build that has no developer screen must not be able to push one.
 *
 * The tile that opens it is already behind this constant and so is the screen
 * itself, so nothing in a store build can reach this — but a `pushed` state
 * whose screen renders nothing is a Back press that pops something invisible,
 * which is the same class of bug as the tile that did nothing. Cheaper to
 * refuse here than to trust every future caller.
 */
const DEVELOPER_AVAILABLE = import.meta.env.VITE_PORTABLE_CONSOLE === 'true'

/**
 * Push a screen over whatever is showing.
 *
 * A screen already in the stack is gone back down to rather than pushed a
 * second time: More stays reachable while a sub-screen is up, and its
 * Settings tile has to land on the one Settings there is, not on a copy
 * whose Back leads to itself.
 */
export function pushScreen(screen: PushedScreen): void {
  if (screen === 'developer' && !DEVELOPER_AVAILABLE) return
  // Leagues and the Legend the same way, on a build without them
  // (NATIVE_LEAGUES), Community's two screens (NATIVE_COMMUNITY), the party
  // on a TV (PARTY_HOST), Voice Constellation, which only the native Progress page opens
  // (NATIVE_PROGRESS), and Language, with no language to choose.
  if ((screen === 'leagues' || screen === 'legend') && !NATIVE_LEAGUES) return
  if (screen.startsWith('community') && !NATIVE_COMMUNITY) return
  if (screen === 'party' && !PARTY_HOST) return
  if (screen === 'voice-constellation' && !NATIVE_PROGRESS) return
  if (screen === 'language' && !LANGUAGE_CHOICE) return
  closeColumn()
  closeMore()
  setPushedStack((stack) => {
    const at = stack.indexOf(screen)
    if (at === stack.length - 1 && at !== -1) return stack
    if (at !== -1) return stack.slice(0, at + 1)
    return [...stack, screen]
  })
}

/**
 * Settings, with one of its own screens over it when the caller names one.
 *
 * More's Account tile and a room's "Sign in" both land on Account, but with
 * Settings under it: Back from there goes to Settings, which is where the
 * Account screen lives.
 */
export function pushSettingsScreen(screen?: SettingsChild): void {
  pushScreen('settings')
  if (screen !== undefined) pushScreen(screen)
}

/** The web Settings sections that have a screen of their own here. */
const SECTION_SCREENS: Partial<Record<SettingsSection, SettingsChild>> = {
  account: 'account',
  karaoke: 'karaoke',
}

/**
 * Settings at one of the web panel's sections: what ui-store's
 * `openSettingsSection` means natively. A section with a screen of its own
 * opens on it (the studio's Settings button lands on Karaoke's); any other
 * section, or none, is Settings itself.
 */
export function pushSettingsSection(section?: SettingsSection): void {
  pushSettingsScreen(
    section === undefined ? undefined : SECTION_SCREENS[section],
  )
}

/** One level down: what Back does to a pushed screen. */
export function popScreen(): void {
  setPushedStack((stack) =>
    stack.length === 0 ? stack : stack.slice(0, stack.length - 1),
  )
}

/**
 * Every level at once. For leaving: a rail tab or the session pill changes
 * the tab under the stack, and a screen left standing over it would be a tab
 * change nobody could see.
 */
export function clearScreens(): void {
  setPushedStack((stack) => (stack.length === 0 ? stack : []))
}

export function toggleLock(): void {
  setLocked((on) => !on)
}

/** Stop sound and release the mic without ending the run (brief §6, Park). */
export function parkRun(): void {
  const state = untrack(runState)
  if (state !== 'active' && state !== 'paused') return
  const owner = untrack(runOwner)
  // Tell the room's tab-transition cleanup that this leave is a park, so it
  // skips the reset that would end the run — and only for THIS tab, so a park
  // that never led anywhere cannot silence an unrelated leave later.
  if (owner !== null) markRunParked(owner)
  nativeRunControls()?.park()
  // What the run is once the room that owns it unmounts. Held until the
  // singer comes back to it, or until the owner is let go of.
  setParkedLatch('paused')
}

/**
 * Let a run on this screen go quiet for a room pushed over it: its sound
 * stops and its mic is let go, as a park does, and it comes back paused.
 * No tab changes, so no park mark is left for the run's room to spend on
 * its next, unrelated leave (`consumeRunParked`).
 */
export function quietRunForRoom(): void {
  const state = untrack(runState)
  if (state !== 'active' && state !== 'paused') return
  nativeRunControls()?.park()
  setParkedLatch('paused')
}

export function pauseRun(): void {
  if (untrack(locked)) return
  nativeRunControls()?.pause()
}

export function resumeRun(): void {
  if (untrack(locked)) return
  nativeRunControls()?.resume()
}

export function togglePlayPause(): void {
  if (untrack(runState) === 'active') pauseRun()
  else resumeRun()
}

/**
 * Stop asks first, but only when there is something to lose.
 *
 * Absent means no. Today no room can answer, so no alert appears — an alert
 * on every Stop whose two answers do the same thing teaches a promise the app
 * does not keep. The component and the hook stay for the room that gains a
 * real take.
 */
export function requestEnd(): void {
  if (untrack(locked)) return
  const state = untrack(runState)
  if (state !== 'active' && state !== 'paused') return
  const controls = nativeRunControls()
  const unsaved = controls?.hasUnsavedTake?.() ?? false
  if (unsaved) {
    setKeepAlertOpen(true)
    return
  }
  finishRun()
}

/** Both answers to the Keep alert end the run; only the copy differs today. */
export function finishRun(): void {
  setKeepAlertOpen(false)
  closeColumn()
  nativeRunControls()?.stop()
}

export function dismissKeepAlert(): void {
  setKeepAlertOpen(false)
}

/** The pill's one control: back to the room the run is in, still paused. */
export function returnTarget(): ActiveTab | null {
  return runOwner()
}

/** Test seam. Production never calls this; a suite between cases does. */
export function resetRunShell(): void {
  clearIdleTimer()
  stopClockTimer()
  settled = 'idle'
  idlePending = false
  setParkedLatch(null)
  releasedClocks.clear()
  startedAt = null
  accumulatedMs = 0
  announcedThisRun = false
  setRunOwner(null)
  setRunLabel('')
  setTakeOnScreen(false)
  setLocked(false)
  setColumnOpen(false)
  setMoreOpen(false)
  setPushedStack([])
  setKeepAlertOpen(false)
  setVariant('r2')
  setAnnouncement('')
  setTick(0)
}

// ── The machine ──────────────────────────────────────────────
//
// One root, created when the module is first imported. Solid warns about a
// computation with no owner, and the shell's state outlives every component
// that reads it, so the root is the module rather than a component.
//
// WHY IDLE IS SETTLED AND NOT ACTED ON AT ONCE. A room's play state is two
// signals, and every transition writes both: pausing is `isPlaying(false)`
// then `isPaused(true)`, and resuming is the same pair the other way round.
// Between those two writes the room reports neither — indistinguishable, for
// one synchronous moment, from a run that just ended. Acting on it there
// cleared the run's owner (losing the session pill), unlocked a locked
// transport, and restarted the elapsed clock at zero on every resume. So an
// idle report waits a microtask: if the other half of the pair arrives in the
// same turn, as it always does for a pause or a resume, nothing happened.

type LiveRun = 'active' | 'paused' | 'idle'

let settled: LiveRun = 'idle'
let idlePending = false

/**
 * A run with no owner is the room's that reports it: the room on screen, or
 * the tab where nothing registered. `resumed` is a run that was already going
 * when the shell took it up (a room brought back after `releaseRun`), and it
 * keeps the time it had.
 */
function adoptRun(resumed: boolean): void {
  if (untrack(runOwner) !== null) return
  const controls = nativeRunControls()
  const tab = controls?.tab ?? untrack(activeTab)
  const kept = releasedClocks.get(tab)
  releasedClocks.delete(tab)
  if (resumed && kept !== undefined) accumulatedMs = kept
  setRunOwner(tab)
  setRunLabel(controls?.roomLabel ?? SHELL.practice)
}

/**
 * Let go of the run held for `owner`, because another room with a run of
 * its own is on screen (the header, "A room's own run comes first"). Nothing
 * is asked of the owner's room: it was parked, and it keeps its own place.
 * Only its time is kept here, for the return.
 */
function releaseRun(owner: ActiveTab): void {
  const running = startedAt === null ? 0 : Date.now() - startedAt
  releasedClocks.set(owner, accumulatedMs + running)
  settled = 'idle'
  idlePending = false
  setParkedLatch(null)
  startedAt = null
  accumulatedMs = 0
  stopClockTimer()
  setTick((n) => n + 1)
  announcedThisRun = false
  setAnnouncement('')
  setRunOwner(null)
  setRunLabel('')
  setTakeOnScreen(false)
  setLocked(false)
  closeColumn()
  setKeepAlertOpen(false)
}

/** Before a redraw (app-language.ts): Stop, and let go of any run held. */
export function endRunsForRedraw(): void {
  if (untrack(runOnScreen)) finishRun()
  const owner = untrack(runOwner)
  if (owner !== null) releaseRun(owner)
}

function applyTransition(previous: LiveRun, next: LiveRun): void {
  if (next === 'active') {
    if (previous === 'paused') {
      resumeClock()
    } else {
      beginClock()
      // A fresh run always starts unlocked. Resuming does not touch it: a
      // locked transport refuses the press that would have resumed it anyway.
      setLocked(false)
    }
    setTakeOnScreen(false)
    setParkedLatch(null)
    adoptRun(false)
    if (!announcedThisRun) {
      announcedThisRun = true
      setAnnouncement(SHELL.tabsHidden)
    }
    return
  }

  if (next === 'paused') {
    // Paused with no owner: a room brought back after the shell let go of
    // its run. It is that room's run again, with the time it had.
    adoptRun(previous === 'idle')
    holdClock()
    closeColumn()
    return
  }

  // Settled idle: the run is over. The owner is NOT cleared here — `ended`
  // means the take is still on screen, in the room it happened in, and the
  // effect below lets go of it when the singer leaves.
  setParkedLatch(null)
  holdClock()
  if (previous === 'active' || previous === 'paused') setTakeOnScreen(true)
  setLocked(false)
  closeColumn()
  setKeepAlertOpen(false)
  announcedThisRun = false
  setAnnouncement('')
}

function settle(next: LiveRun): void {
  if (next === settled) return
  const previous = settled
  settled = next
  applyTransition(previous, next)
}

createRoot(() => {
  // The tab under the chrome is told it is covered: a room working at rest
  // waits while the singer is busy over it (native-shell-store.ts).
  createEffect(() => {
    setTabCoveredByShell(shellCovered())
  })

  createEffect(
    on([roomWithItsOwnRun, liveRun], ([room, live]) => {
      // A room with a run of its own is on screen, and the run held is
      // another room's: let go of it before reading this room's own.
      const owner = untrack(runOwner)
      if (room !== null && owner !== null && owner !== room) {
        releaseRun(owner)
        // With no controls on screen, `live` was the parked run's latch,
        // read before the release. A room the shell does not drive has no
        // run for it to take up, so this pass ends here; the release clears
        // the latch, and the next pass reads the tab afresh.
        if (untrack(nativeRunControls) === null) return
      }
      if (live !== 'idle') {
        idlePending = false
        settle(live)
        return
      }
      if (settled === 'idle') return
      idlePending = true
      queueMicrotask(() => {
        if (!idlePending) return
        idlePending = false
        settle('idle')
      })
    }),
  )

  // The pill names the room the run is in, as it is when the singer leaves
  // it. The Sing room is named for the cover it draws, and its picker stays
  // open over a live run, so a new cover picked mid-run renames the room the
  // pill is about to stand for. While the run's own room is registered its
  // name is followed here; once the room unmounts, the last name stays.
  createEffect(() => {
    const controls = nativeRunControls()
    const owner = runOwner()
    if (controls === null || owner === null || controls.tab !== owner) return
    setRunLabel(controls.roomLabel)
  })

  // Leaving the room an ended run belongs to closes the book on it: there is
  // no take to come back to, so neither the pill nor the `ended` state may
  // follow the singer into Progress.
  createEffect(
    on(activeTab, (tab) => {
      if (untrack(runState) !== 'ended') return
      if (untrack(runOwner) === tab) return
      setTakeOnScreen(false)
      setRunOwner(null)
      setRunLabel('')
      setParkedLatch(null)
    }),
  )
})

export { setVariant }
