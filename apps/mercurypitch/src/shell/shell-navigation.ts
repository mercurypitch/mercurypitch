// ============================================================
// Where the rail goes, and what Back means
// ============================================================
//
// Two things the shell has to answer and no component should answer twice:
// which five destinations the rail offers, and what happens when somebody
// presses Back — the header's, or Android's, which are the same press.
//
// THE RAIL IS FIXED ON PURPOSE. `mobileBarTabs()` / `isTabVisible()` are the
// web bar's policy and can hide the Ear Lab under a practice scope. The
// native rail is composition C from the gate-1 answers (Rooms · Sing · Ear
// Lab · Progress · More) and does not consult them: a destination that
// appears and disappears is not a rail, it is a menu.
//
// NAVIGATION IS THE HASH ROUTER. `navigateTo` is the app's own primitive; the
// shell adds no router and keeps no route state of its own. Nothing here
// fires a haptic: that belongs to the control that was pressed, so a
// programmatic move (the pill, a back press) does not buzz.

import { dismissProgressNotice, progressNoticeUp, } from '@/features/account/progress-notice-state'
import { closeCloudOffer, cloudOfferOpen, } from '@/features/karaoke-room/cloud-offer-store'
import type { ActiveTab, PracticeScope } from '@/features/tabs/constants'
import { isTabAvailable, TAB_EAR_LAB, TAB_GUITAR, TAB_HOME, TAB_PIANO, TAB_PROGRESS, TAB_SINGING, } from '@/features/tabs/constants'
import { closeBackDialog } from '@/lib/back-dialogs'
import { navigateTo } from '@/lib/hash-router'
import { KARAOKE_IMPORT } from '@/lib/native-build'
import { askRoomBack, nativeRunControls } from '@/stores/native-shell-store'
import { closeSingerSheet, singerSheetOpen } from '@/stores/singer-sheet-store'
import { canGoBack } from './history-depth'
import { clearScreens, closeColumn, closeMore, columnOpen, currentTab, dismissKeepAlert, keepAlertOpen, moreOpen, parkRun, popScreen, pushed, roomOwnsTransport, runOwner, runState, } from './run-shell-store'
import { declineOffer, offerOpen } from './settings/account-offer'
import { closeLatencySheet, latencySheetOpen } from './settings/latency-sheet'
import { dismissSettingsAlert, settingsAlertOpen, } from './settings/settings-alert'
import { signInBack, signInOpen } from './settings/sign-in-state'
import { voiceprintAskNotNow, voiceprintAskUp } from './settings/voiceprint-ask'
import { SHELL } from './shell.messages'
import { notNowTv, tvChoiceUp } from './tv/tv-choice'
import { updateScreenUp } from './update/update-block'

export type RailItemId = 'rooms' | 'stage' | 'ear' | 'progress' | 'more'

export interface RailItem {
  readonly id: RailItemId
  readonly label: string
  /** The destination, or null for More — which opens the sheet instead. */
  readonly tab: ActiveTab | null
}

/** The room behind slot two, and the picture the slot draws for it. */
export type StageRoom = 'sing' | 'guitar' | 'piano'

/**
 * Slot two is the scope's instrument (kit contract §9), where this build has
 * its room. The scope comes with the account, so a phone without the Piano
 * and Guitar rooms can still be told it practices one: it gets Sing.
 */
export function stageFor(scope: PracticeScope): StageRoom {
  if (scope === 'guitar' && isTabAvailable(TAB_GUITAR)) return 'guitar'
  if (scope === 'piano' && isTabAvailable(TAB_PIANO)) return 'piano'
  return 'sing'
}

const STAGE_TAB: Readonly<Record<StageRoom, ActiveTab>> = {
  sing: TAB_SINGING,
  guitar: TAB_GUITAR,
  piano: TAB_PIANO,
}

export function stageTabFor(scope: PracticeScope): ActiveTab {
  return STAGE_TAB[stageFor(scope)]
}

/** The second tab's label, the room's name, in the app's language. */
export function stageLabelFor(scope: PracticeScope): string {
  return SHELL[stageFor(scope)]
}

export function railItems(scope: PracticeScope): RailItem[] {
  return [
    { id: 'rooms', label: SHELL.rooms, tab: TAB_HOME },
    { id: 'stage', label: stageLabelFor(scope), tab: stageTabFor(scope) },
    { id: 'ear', label: SHELL.earLab, tab: TAB_EAR_LAB },
    { id: 'progress', label: SHELL.progress, tab: TAB_PROGRESS },
    { id: 'more', label: SHELL.more, tab: null },
  ]
}

/**
 * Which item wears the selected mark. Everything that is not one of the four
 * destinations lives behind More, so More is where the mark goes for it.
 */
export function selectedRailItem(
  tab: ActiveTab,
  scope: PracticeScope,
): RailItemId {
  const match = railItems(scope).find((item) => item.tab === tab)
  return match?.id ?? 'more'
}

// ── A door open in flight ────────────────────────────────────
//
// The alley's open is a clone growing over the screen for about 420 ms, and
// at the end of it the door's room is navigated to. Anything the user does
// in that window wins over the door: Back puts the alley back at rest, a
// rail tab goes where it was pointed. Both have to call the open off FIRST,
// or the grow finishes under them and navigates away from where they went.

let doorOpenCancel: (() => boolean) | null = null

/**
 * Register the open's cancel for as long as it can be called off. The
 * returned function unregisters it (the open does, once it has covered).
 */
export function registerDoorOpen(cancel: () => boolean): () => void {
  doorOpenCancel = cancel
  return () => {
    if (doorOpenCancel === cancel) doorOpenCancel = null
  }
}

/** Call off an open in flight. True when there was one and it stopped. */
export function cancelDoorOpen(): boolean {
  const cancel = doorOpenCancel
  doorOpenCancel = null
  return cancel?.() === true
}

// ── A door picked ────────────────────────────────────────────
//
// A door selected on the alley puts up its card, its Enter and a dim over
// everything else: the alley's own overlay. Back puts the door back into the
// plate, exactly as Escape does. Without this the press fell through to
// 'history' (leaving Rooms) or, at the root, 'minimize' (backgrounding the
// app) — with the card still up.

let doorClear: (() => boolean) | null = null

/**
 * Register the alley's "put the picked door back". It answers true when a
 * door was picked and is now back; the returned function unregisters it.
 */
export function registerDoorClear(clear: () => boolean): () => void {
  doorClear = clear
  return () => {
    if (doorClear === clear) doorClear = null
  }
}

// ── The onboarding ───────────────────────────────────────────
//
// The native onboarding covers the screen above the rail and under the
// sheets (src/onboarding/onboarding-layer.ts), and its one exit is Not now.
// Back is that Not now, once no sheet or alert over it wants the press.

let onboardingBack: (() => boolean) | null = null

/**
 * Register the onboarding's Back. It answers true when the onboarding was
 * up and is now leaving; the returned function unregisters it.
 */
export function registerOnboardingBack(back: () => boolean): () => void {
  onboardingBack = back
  return () => {
    if (onboardingBack === back) onboardingBack = null
  }
}

// ── A pushed screen's own overlay ────────────────────────────
//
// A screen pushed over the tab can lay something of its own over itself:
// Voice Constellation opens a portrait's details over the map. Back closes
// that first and leaves the screen up, as Close does; only the next press
// pops the screen. Without this the press popped the screen from under its
// own dialog.

let pushedBack: (() => boolean) | null = null

/**
 * Register the pushed screen's own Back. It answers true when it had
 * something open and has closed it; the returned function unregisters it.
 */
export function registerPushedBack(back: () => boolean): () => void {
  pushedBack = back
  return () => {
    if (pushedBack === back) pushedBack = null
  }
}

/**
 * The Back in a pushed screen's own bar, and the swipe that stands for it.
 * The screen is asked first, as the phone's Back asks it: an iPhone has no
 * other, and there it took a Legend's take off with the whole room.
 */
export function backFromPushed(): void {
  if (pushedBack?.() !== true) popScreen()
}

/**
 * Go to a tab, parking a run on the way out if this is the room it belongs
 * to. Sound stops and the microphone is released on the same frame, with
 * nothing asked (REQ-NHR-017).
 */
export function goToTab(tab: ActiveTab): void {
  // A door still growing would otherwise navigate on top of this one.
  cancelDoorOpen()
  closeColumn()
  closeMore()
  // A pushed screen covers the whole viewport. Leaving it up while the hash
  // and the rail's mark both moved is a tab change nobody can see — and
  // Settings is a stack, so every level of it goes, not only the top one.
  clearScreens()
  const state = runState()
  const owner = runOwner()
  // A room with a bar of its own has the tabs under a screen opened over it
  // (railVisible). The tab one is on leads back to the room there, and its
  // song goes on as it was.
  const leaves = tab !== currentTab() || !roomOwnsTransport()
  if (
    leaves &&
    (state === 'active' || state === 'paused') &&
    owner === currentTab()
  ) {
    parkRun()
  }
  navigateTo({ type: 'tab', tab })
}

/** The one control on the session pill: back to the room, still paused. */
export function returnToRun(): void {
  const owner = runOwner()
  if (owner === null) return
  // As for a rail tab: a door still growing would navigate on top of this.
  cancelDoorOpen()
  closeColumn()
  closeMore()
  clearScreens()
  navigateTo({ type: 'tab', tab: owner })
}

export type BackOutcome =
  | 'door-open'
  | 'onboarding'
  | 'door-cleared'
  | 'column'
  | 'sheet'
  | 'alert'
  | 'room-overlay'
  | 'pushed'
  | 'history'
  | 'minimize'

/**
 * The Cloud offer's sheet, in a build that imports songs. A plain
 * conditional on KARAOKE_IMPORT, so a build without Import folds the offer
 * away.
 */
function cloudOfferUp(): boolean {
  return KARAOKE_IMPORT ? cloudOfferOpen() : false
}

/** Everything the SHELL owns that outranks the room's own overlay. */
export function shellOverlayOpen(): boolean {
  return (
    columnOpen() ||
    keepAlertOpen() ||
    settingsAlertOpen() ||
    moreOpen() ||
    signInOpen() ||
    singerSheetOpen() ||
    latencySheetOpen() ||
    cloudOfferUp() ||
    offerOpen() ||
    voiceprintAskUp() ||
    tvChoiceUp()
  )
}

/**
 * The order, top to bottom, for every Back there is — the room header's, the
 * keyboard's, and Android's hardware button.
 *
 * The pushed screen sits under the sheet because a sheet opens OVER one
 * (More is reachable while Settings is up, and the sign-in sheet opens over
 * Account); an alert (the run's Keep, or a question Settings asks) is above
 * both because a modal question has to be answerable. Pushed screens are a stack (Settings
 * and the screens its rows push), and one press pops one level of it.
 *
 * The room's own overlay sits between the sheet and a pushed screen, and it
 * is NOT resolved here: the only way to ask a room whether it has one is to
 * ask it to close it, so `performBack` does that and this answers what
 * happens when no room claims the press.
 */
export function resolveBack(hasSomewhereToGo: boolean): BackOutcome {
  if (columnOpen()) return 'column'
  if (keepAlertOpen() || settingsAlertOpen()) return 'alert'
  if (
    moreOpen() ||
    signInOpen() ||
    singerSheetOpen() ||
    latencySheetOpen() ||
    cloudOfferUp() ||
    offerOpen() ||
    voiceprintAskUp() ||
    tvChoiceUp()
  ) {
    return 'sheet'
  }
  if (pushed() !== null) return 'pushed'
  if (hasSomewhereToGo) return 'history'
  return 'minimize'
}

export interface BackHost {
  /** Whether an entry of this app's own is behind us — never `history.length`. */
  readonly canGoBack: boolean
  back: () => void
  minimize: () => void
}

/**
 * The real host: what every Back in the app is answered against. Exported so
 * a test drives the same thing production does rather than a number it made
 * up — the bug this replaced was invisible to a suite that injected depths.
 */
export function shellBackHost(): BackHost {
  return {
    canGoBack: canGoBack(),
    back: () => {
      window.history.back()
    },
    minimize: () => {
      // Nothing to minimize to in a browser. `infrastructure/native-shell.ts`
      // owns that half: a press this declines becomes `minimizeApp()` there.
    },
  }
}

/** Performs `resolveBack`'s answer and reports which one it was. */
export function performBack(host: BackHost): BackOutcome {
  // The update screen covers everything and has no way out but the store
  // (update/UpdateRequired.tsx): the press leaves the app, as at the root,
  // and nothing under the screen moves.
  if (updateScreenUp()) {
    host.minimize()
    return 'minimize'
  }
  // A door mid-open is the topmost thing there is: the press calls it off and
  // the alley stays. Never 'minimize' — the app is not at its root, it is
  // half-way into a room.
  if (cancelDoorOpen()) return 'door-open'
  // The earlier-practice notice, a modal the page draws over everything. It
  // comes up only with nothing of the shell's over it (progress-notice-hold.ts),
  // so it is the topmost thing there is, and Back is its OK.
  if (progressNoticeUp()) {
    dismissProgressNotice()
    return 'alert'
  }
  // The onboarding, which nothing but a sheet or an alert is drawn over:
  // the press is its Not now. Never 'history' or 'minimize' while it is up.
  if (!shellOverlayOpen() && onboardingBack?.() === true) return 'onboarding'
  // A door picked is the alley's overlay: the press puts it back. Never
  // 'history' or 'minimize' while the card is up. Only with nothing of the
  // shell's over it — a sheet or a pushed screen covering the alley has
  // already put the door back (`shellCovered`), and outranks it anyway.
  if (!shellOverlayOpen() && pushed() === null && doorClear?.() === true) {
    return 'door-cleared'
  }
  // A question over the screen in view ("Delete this song?"), before the
  // list it was asked over, which the room closes itself.
  if (!shellOverlayOpen() && closeBackDialog('question')) return 'room-overlay'
  // The room's overlay, between the More sheet and a pushed screen. Asked
  // only once nothing the shell owns wants the press, and asking is closing.
  if (
    !shellOverlayOpen() &&
    nativeRunControls()?.closeRoomOverlay?.() === true
  ) {
    return 'room-overlay'
  }
  // A room drawn over its tab (the Ear Lab's drill room, or a sheet the
  // tab laid over itself): its own Close. Only with nothing of the
  // shell's over it, as for the door: a screen pushed over the tab is
  // what the press is for, not the sheet it hides.
  if (!shellOverlayOpen() && pushed() === null && askRoomBack()) {
    return 'room-overlay'
  }
  // The pushed screen's own overlay, over the screen and under every sheet
  // of the shell's: the press closes it, and the screen stays.
  if (!shellOverlayOpen() && pushed() !== null && pushedBack?.() === true) {
    return 'room-overlay'
  }
  // Any other dialog the screen in view opened for itself (a room's Level
  // sheet, the studio's options, a question over either): the press closes
  // it, as Escape does.
  if (!shellOverlayOpen() && closeBackDialog()) return 'room-overlay'
  const outcome = resolveBack(host.canGoBack)
  switch (outcome) {
    case 'column':
      closeColumn()
      break
    case 'alert':
      // Back is Cancel, for the run's Keep question and for Settings' own.
      if (settingsAlertOpen()) dismissSettingsAlert()
      else dismissKeepAlert()
      break
    case 'sheet':
      // The sign-in and latency sheets open over More's screens, and Keep,
      // the account offer, over the Sing room or Settings, never beside
      // the More sheet itself, so whichever is up is the one this press is
      // for. The voiceprint ask rises over whatever a sign-in landed on,
      // once the sheet that signed in has gone, and is drawn over every
      // other sheet, so it is first. The sign-in sheet steps back a pane
      // before it closes; closing the latency sheet ends a run in flight;
      // Keep, the Cloud offer and the voiceprint ask take Back as Not now.
      // The singer sheet, over a board, closes whatever pane it is on: it
      // hands over to the sign-in sheet by closing first, so the two are
      // never up together. The TV's question rises over every other sheet
      // as a TV connects, so it comes before all of them, and Back is its
      // Not now: the mirror, for this connection only.
      if (tvChoiceUp()) notNowTv()
      else if (voiceprintAskUp()) voiceprintAskNotNow()
      else if (singerSheetOpen()) closeSingerSheet()
      else if (signInOpen()) signInBack()
      else if (latencySheetOpen()) closeLatencySheet()
      else if (cloudOfferUp()) closeCloudOffer('not-now')
      else if (offerOpen()) declineOffer()
      else closeMore()
      break
    case 'room-overlay':
      // Already closed by the ask above.
      break
    case 'pushed':
      popScreen()
      break
    case 'history':
      // Leaving a room mid-run parks it, exactly as a tab tap does.
      if (runOwner() === currentTab()) parkRun()
      host.back()
      break
    case 'minimize':
      host.minimize()
      break
  }
  return outcome
}
