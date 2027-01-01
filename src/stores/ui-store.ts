// ============================================================
// UI Store — active tab, modal/library visibility, focus mode, first-run flags
// ============================================================
//
// `setActiveTab` is the app's navigation primitive; `onTabTransition` lets
// features clean up (release the mic, stop playback) when the user leaves.
// Register listeners rather than polling the tab signal.
//
// Also owns the first-run gates -- welcome and survey dismissal, keyed by
// APP_VERSION. Headless preview runs must set those localStorage keys and
// reload, or the welcome overlay covers the page under test.

import type { Accessor } from 'solid-js'
import { createSignal, untrack } from 'solid-js'
import type { SignupSource } from '@/db/services/signup-context'
import type { ExerciseType, GuidedPracticeLaunchConfig, } from '@/features/exercises/types'
import type { ActiveTab } from '@/features/tabs/constants'
import { DEFAULT_TAB, TAB_EAR_LAB, TAB_EXERCISES, TAB_SETTINGS, TAB_STUDIO_NIGHT, } from '@/features/tabs/constants'
import type { ZenExerciseDefinition } from '@/features/zen/types'
import { firstLightOpensOn } from '@/lib/first-light-landing'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { createPersistedSignal, storageGet, storageSet } from '@/lib/storage'
import { exposeForE2E } from '@/lib/test-utils'
import { provideTourDetour, provideTourSetting } from '@/lib/tour-screen'
import type { MelodyItem } from '@/types'
import { nativeShellApi } from './native-shell-store'
import { removeNotificationsByChannel, TOUR_OFFER_CHANNEL, } from './notifications-store'
import type { SettingsSection } from './settings-section'

export type { ActiveTab } from '@/features/tabs/constants'
export type { SettingsSection } from './settings-section'

// ── Active tab ───────────────────────────────────────────────

const [activeTabSignal, setActiveTabSignal] =
  createSignal<ActiveTab>(DEFAULT_TAB)

export const activeTab = activeTabSignal

/**
 * Tab-leave cleanup, invoked synchronously on every real tab change with
 * (prev, next) — BEFORE the signal updates. AppShell registers it (it owns
 * the engines/controllers cleanup needs).
 *
 * This used to be a `createEffect(on(activeTab, ...))` reading `on`'s
 * prevInput — but that effect's initial execution can be deferred until the
 * first tab CHANGE (transition/suspense scheduling in production builds), so
 * prevInput was undefined exactly then and the first switch after load
 * escaped cleanup entirely (e.g. singing playback kept sounding under the
 * piano tab). A synchronous listener at the single setter choke point cannot
 * miss a transition.
 */
type TabTransitionListener = (prev: ActiveTab, next: ActiveTab) => void
let tabTransitionListener: TabTransitionListener | null = null

export function onTabTransition(listener: TabTransitionListener): void {
  tabTransitionListener = listener
}

export const setActiveTab = (tab: ActiveTab): ActiveTab => {
  const prev = untrack(activeTabSignal)
  if (prev !== tab && tabTransitionListener !== null) {
    try {
      tabTransitionListener(prev, tab)
    } catch (err) {
      console.error('[ui-store] tab transition cleanup failed:', err)
    }
  }
  return setActiveTabSignal(tab)
}

// ── Settings sub-tab ─────────────────────────────────────────
// Store-backed (not SettingsPanel-local) so deep links (#/settings/account)
// and in-app actions ("Get credits" toasts) can open a specific section.

export const [settingsSection, setSettingsSection] =
  createSignal<SettingsSection>('account')

/**
 * A control inside a settings section to scroll to and flag, or null.
 *
 * Opening the right sub-tab is only half of "take me to that setting" — the
 * Practice tab alone is a long page, and a link that lands somebody at the
 * top of it has handed them a search task. The panel reads this after the
 * section renders, scrolls the matching `[data-settings-anchor]` into view,
 * and clears it so a later visit is not yanked around.
 */
export const [settingsAnchor, setSettingsAnchor] = createSignal<string | null>(
  null,
)

/**
 * A link asked for the credit-cost guide to arrive open and in view:
 * Karaoke Night's "what a song costs", #/settings/credits?open=costs.
 *
 * Not a `settingsAnchor`: the guide renders only once pricing has loaded,
 * and an anchor is given up one frame after it is set. The guide takes this
 * when it renders, and PricingPanel drops one the guide never got to, so a
 * plain visit to Settings › Credits still finds the guide folded.
 */
export const [creditCostGuideRequested, setCreditCostGuideRequested] =
  createSignal(false)

/**
 * Jump to Settings with a specific sub-tab open, optionally at a control.
 *
 * Under the native build there is no Settings tab to switch to: Settings is
 * a screen the shell pushes over the current tab, and the web panel is not
 * in that bundle. Switching tabs there showed an empty page, so the section
 * goes to the shell instead and the tab stays where it is.
 */
export function openSettingsSection(
  section: SettingsSection,
  anchor?: string,
): void {
  if (IS_NATIVE_BUILD) {
    nativeShellApi()?.pushSettings(section)
    return
  }
  setSettingsSection(section)
  setSettingsAnchor(anchor ?? null)
  setActiveTab(TAB_SETTINGS)
}

// Mobile sidebar drawer open state. Store-backed (not AppShell-local) so the
// spotlight tour engine can open it to reach sidebar-anchored steps on mobile.
export const [sidebarOpen, setSidebarOpen] = createSignal(false)

// Desktop sidebar collapse (thin rail; its content is display:none). Store-
// backed for the same reason: the tour must expand it for sidebar-anchored
// steps and restore it afterwards. Persisted under the key (and 'true'/'false'
// format) App.tsx historically used, so existing user prefs carry over.
export const [sidebarCollapsed, setSidebarCollapsed] =
  createPersistedSignal<boolean>('pitchperfect_sidebar_collapsed', false)

/** Where the Studio's sidebar choice is kept on this device. */
export const STUDIO_SIDEBAR_KEY = 'sidebar-studio-rail-open'

// Studio keeps its own rail state, apart from the other tabs': the
// arrangement wants the width, so a first visit starts collapsed. Once the
// person expands or collapses it, that choice is remembered on this device
// (a key without the synced `pitchperfect_` prefix, as the sidebar's
// sections keep theirs: how wide a rail should be is the screen's question,
// not the account's). createPersistedSignal reads and writes inside
// try/catch, so storage that throws or is empty leaves it collapsed.
const [studioRailChoice, setStudioRailChoice] = createPersistedSignal<boolean>(
  STUDIO_SIDEBAR_KEY,
  false,
  { validator: (value): value is boolean => typeof value === 'boolean' },
)
// A tour's sidebar step shows the rail without making that the person's
// choice: null when no tour holds it.
const [studioRailTour, setStudioRailTour] = createSignal<boolean | null>(null)

/** Whether the Studio's sidebar is expanded: a tour's hold, else the person's choice. */
export const studioSidebarExpanded = (): boolean =>
  studioRailTour() ?? studioRailChoice()

/** The person expands or collapses the Studio's sidebar: remembered on this device. */
export function setStudioSidebarExpanded(
  next: boolean | ((expanded: boolean) => boolean),
): void {
  const value =
    typeof next === 'function' ? next(untrack(studioSidebarExpanded)) : next
  setStudioRailTour(null)
  setStudioRailChoice(value)
}

/**
 * A tour step in the Studio's sidebar: show the rail without writing it as
 * the person's choice. True when the tour had to open it.
 */
export function revealStudioSidebarForTour(): boolean {
  if (untrack(studioSidebarExpanded)) return false
  setStudioRailTour(true)
  return true
}

/** The tour is over: the Studio's sidebar is as the person left it. */
export function releaseStudioSidebarFromTour(): void {
  setStudioRailTour(null)
}

/** The rail a tour step opened, so the tour's end can shut that one again. */
export type TourRail = 'studio' | 'sidebar'

/**
 * A desktop tour step anchored in the sidebar: open the rail it needs and say
 * which one, or null when it was open already. The Studio keeps a rail of its
 * own, so its steps open that one, as a hold.
 */
export function openSidebarForTourStep(): TourRail | null {
  if (activeTab() === TAB_STUDIO_NIGHT) {
    return revealStudioSidebarForTour() ? 'studio' : null
  }
  if (!sidebarCollapsed()) return null
  setSidebarCollapsed(false)
  return 'sidebar'
}

// Editor view within the Editor tab. 'split' shows the piano roll and a live
// sheet-music strip together.
export type EditorView =
  | 'piano-roll'
  | 'sheet-music'
  | 'split'
  | 'session-editor'
export const [editorView, setEditorView] =
  createSignal<EditorView>('piano-roll')

// Whether Singing / Piano show the sheet-music view in place of their canvas.
export const [singingSheetView, setSingingSheetView] =
  createSignal<boolean>(false)
export const [pianoSheetView, setPianoSheetView] = createSignal<boolean>(false)

// A tour step about the pitch line, the falling notes or the piano roll sets
// the view it needs, and the view goes back once the tour ends
// (src/lib/tour-screen.ts). Split shows the piano roll too.
// eslint-disable-next-line solid/reactivity -- read once, untracked, as a step shows
provideTourSetting('sing.melody', () => {
  if (!singingSheetView()) return null
  setSingingSheetView(false)
  return () => setSingingSheetView(true)
})
// eslint-disable-next-line solid/reactivity -- read once, untracked, as a step shows
provideTourSetting('piano.melody', () => {
  if (!pianoSheetView()) return null
  setPianoSheetView(false)
  return () => setPianoSheetView(true)
})
// eslint-disable-next-line solid/reactivity -- read once, untracked, as a step shows
provideTourSetting('compose.piano-roll', () => {
  const was = editorView()
  if (was === 'piano-roll' || was === 'split') return null
  setEditorView('piano-roll')
  return () => setEditorView(was)
})

// ── Library Modal ───────────────────────────────────────────

export const [isLibraryModalOpen, setShowLibraryModal] =
  createSignal<boolean>(false)
export const [isSessionLibraryModalOpen, setShowSessionLibraryModal] =
  createSignal<boolean>(false)
export const [showSessionBrowser, setShowSessionBrowser] =
  createSignal<boolean>(false)

export function showLibrary(): void {
  setShowLibraryModal(true)
}
export function hideLibrary(): void {
  setShowLibraryModal(false)
}
export function showSessionLibrary(): void {
  setShowSessionLibraryModal(true)
}
export function hideSessionLibrary(): void {
  setShowSessionLibraryModal(false)
}
export function showSessionPresetsLibrary(): void {
  setShowSessionBrowser(true)
}
export function hideSessionPresetsLibrary(): void {
  setShowSessionBrowser(false)
}

// ── Focus Mode ─────────────────────────────────────────────────

export const [focusMode, _setFocusMode] = createSignal<boolean>(false)

export function setFocusMode(val: boolean): void {
  if (val) {
    setSingingZenLaunch(null)
    setChallengeStageLaunch(null)
  }
  _setFocusMode(val)
}

export function enterFocusMode(): void {
  setFocusMode(true)
}

export function exitFocusMode(): void {
  setFocusMode(false)
}
exposeForE2E('__exitFocusMode', exitFocusMode)

// ── Singing Zen pitch stage ─────────────────────────────────────

export type SingingZenSource = 'singing' | 'exercises' | 'path'

export interface SingingZenLaunch {
  launchId: number
  mode: 'monitor' | 'exercise'
  exerciseId?: string
  exerciseVersion?: number
  /** A launch-scoped exercise not yet present in the shared catalogue. */
  exerciseDefinition?: ZenExerciseDefinition
  source: SingingZenSource
}

export const [singingZenLaunch, setSingingZenLaunch] =
  createSignal<SingingZenLaunch | null>(null)

export function openSingingZen(
  input:
    | { mode: 'monitor'; source: SingingZenSource }
    | {
        mode: 'exercise'
        exerciseId: string
        exerciseVersion?: number
        source: SingingZenSource
      }
    | {
        mode: 'exercise'
        exerciseDefinition: ZenExerciseDefinition
        source: SingingZenSource
      },
): void {
  _setFocusMode(false)
  setChallengeStageLaunch(null)
  removeNotificationsByChannel(TOUR_OFFER_CHANNEL)
  setSingingZenLaunch({
    ...input,
    launchId: Date.now(),
  })
}

export function closeSingingZen(): void {
  setSingingZenLaunch(null)
}

exposeForE2E('__exitSingingZen', closeSingingZen)

// ── Challenge performance stage (weekly Legend) ─────────────────
// The "Sing it" surface: the armed weekly challenge performs on the zen
// canvas instead of the plain exercises engine. Exactly one full-screen
// stage may be open — opening this closes focus mode and the zen stage,
// and vice versa.

export interface ChallengeStageLaunch {
  launchId: number
  challengeId: string
  title: string
  targetScore: number
  targetItems: MelodyItem[]
  /** Ranked weekly take, or an unranked replay from the archive. */
  mode: 'ranked' | 'practice'
}

export const [challengeStageLaunch, setChallengeStageLaunch] =
  createSignal<ChallengeStageLaunch | null>(null)

export function openChallengeStage(
  input: Omit<ChallengeStageLaunch, 'launchId'>,
): void {
  _setFocusMode(false)
  setSingingZenLaunch(null)
  removeNotificationsByChannel(TOUR_OFFER_CHANNEL)
  setChallengeStageLaunch({ ...input, launchId: Date.now() })
}

export function closeChallengeStage(): void {
  setChallengeStageLaunch(null)
}

exposeForE2E('__exitChallengeStage', closeChallengeStage)

// Zen, a challenge stage and focus mode cover every tab's page, so a tour
// asks before it closes the one that is up (src/lib/tour-screen.ts).
// eslint-disable-next-line solid/reactivity -- tracked where the tour offer reads it
provideTourDetour(() => {
  if (singingZenLaunch() !== null)
    return { name: 'Zen', close: closeSingingZen }
  if (challengeStageLaunch() !== null)
    return { name: 'the challenge', close: closeChallengeStage }
  if (focusMode()) return { name: 'focus mode', close: exitFocusMode }
  return null
})

// ── Karaoke Focus Mode (StemMixer fullscreen) ────────────────────

export const [karaokeFocus, setKaraokeFocus] = createSignal<boolean>(false)
exposeForE2E('__exitKaraokeFocus', () => setKaraokeFocus(false))

// Desktop opt-in to the zen karaoke stage — the clean, lyrics-forward
// presentation phones get automatically. Session-scoped (like karaokeFocus)
// so it never traps a returning visitor; a desktop toggle turns it on and the
// stage's Back turns it off. On phones the stage is always shown regardless.
export const [karaokeZen, setKaraokeZen] = createSignal<boolean>(false)
exposeForE2E('__exitKaraokeZen', () => setKaraokeZen(false))

// ── Welcome Screen (GH #131) ────────────────────────────────────
const PITCH_PERFECT_WELCOME_VERSION_KEY = 'pitchperfect_welcome_version'

// A seen flag is a seen flag. This used to store APP_VERSION and show the
// welcome whenever the stored string didn't match — which meant every
// release re-imposed the first-run overlay on people who had been using
// the app for months. Version news belongs in the changelog modal.
//
// The key and its type are unchanged so existing installs still read as
// "seen": anything non-empty (a stored version string, or the '1' we
// write now) suppresses it.
export const [welcomeSeen, setWelcomeSeen] = createPersistedSignal<string>(
  PITCH_PERFECT_WELCOME_VERSION_KEY,
  '',
)

// Whether First Light may open by itself on the document this page loaded
// (first-light-landing.ts). Read once, at load: an entry document that boots
// the studio into a room opens on that room and spends nothing, so the welcome
// waits for a later page load of the home document. Tapping Home inside the
// app is no new landing, and opens no takeover.
const firstLightOpensHere = firstLightOpensOn(
  typeof window === 'undefined' ? '/' : window.location.pathname,
)
const [firstLightDue, setShowWelcome] = createSignal(
  welcomeSeen() === '' && firstLightOpensHere,
)

// A room's document leaves the welcome unoffered, so on a device that only ever
// arrives on rooms nothing said it had been here before: every visit read as
// its first, and the plan and What's New never came. First Light's gate notes
// the room on a key of this device's own (`mp.` keys never sync), and this
// reads it once, before that note is written.
const FIRST_LIGHT_DEFERRED_KEY = 'mp.firstLight.deferred.v1'
const deferredBefore =
  typeof window !== 'undefined' &&
  storageGet<unknown>(FIRST_LIGHT_DEFERRED_KEY) !== null

/**
 * Whether First Light has never been offered on this device, on whichever
 * document: what a lesson's link spends (stepAsideForLesson). Never under the
 * native build, for the reason `showWelcome` gives.
 */
export function firstLightNeverOffered(): boolean {
  return !IS_NATIVE_BUILD && welcomeSeen() === ''
}

/** Did an earlier page load open a room's document before the welcome was offered? (returningVisitor) */
export function firstLightDeferredBefore(): boolean {
  return !IS_NATIVE_BUILD && deferredBefore
}

/**
 * Is this page load the device's first, and on a room's document, where the
 * welcome stays shut? A search that lands on /ear-lab asked for the Ear Lab,
 * so the opening takeover leaves the visit to the room (App.tsx); from the
 * next visit on, the device is an existing user like any other.
 */
export function firstVisitThroughRoom(): boolean {
  return firstLightNeverOffered() && !firstLightOpensHere && !deferredBefore
}

/** First Light's gate, where the welcome stays shut on a room's document: the next page load is not a first visit. */
export function noteFirstLightDeferred(): void {
  if (firstLightNeverOffered() && !firstLightOpensHere) {
    storageSet(FIRST_LIGHT_DEFERRED_KEY, '1')
  }
}

/**
 * Whether the web's first run — First Light — is due.
 *
 * NEVER UNDER THE NATIVE BUILD. There the first run is the alley with its
 * headline (S4, owner decision 10), and it keeps its own flag
 * (`apps/mercurypitch/src/alley/alley-welcome.ts`). This is the one place the
 * web answer is turned off, rather than at each of its readers: App.tsx opens
 * First Light from it, holds the opening curtain on it and defers the survey
 * behind it, and the keyboard shortcuts stand down for it. A setter call on
 * the native side (the web's "Replay the intro") therefore changes nothing a
 * reader can see.
 */
export const showWelcome: Accessor<boolean> = IS_NATIVE_BUILD
  ? () => false
  : firstLightDue
export { setShowWelcome }

export function dismissWelcome(): void {
  setShowWelcome(false)
  setWelcomeSeen('1')
}

// ── Owner-only Content Studio (#/admin/*) ───────────────────────
export type AdminSection =
  | 'exercises'
  | 'ascent'
  | 'weekly'
  | 'achievements'
  | 'demo-song'
  | 'premium-perks'
  | 'lessons'
  | 'features'
  | 'games'
export type AdminContentLeaveIntent =
  | { type: 'section'; section: AdminSection }
  | { type: 'close' }

export const [adminContentSection, setAdminContentSection] =
  createSignal<AdminSection>('exercises')
export const [showAdminContentStudio, setShowAdminContentStudio] =
  createSignal(false)

let adminContentCloseGuard:
  | ((intent: AdminContentLeaveIntent) => boolean)
  | null = null

/**
 * Registers the currently mounted Content Studio's synchronous leave guard.
 * The store owns routing state, so browser history, the close button, and
 * section navigation all consult the same guard before discarding an editor.
 */
export function registerAdminContentCloseGuard(
  guard: (intent: AdminContentLeaveIntent) => boolean,
): () => void {
  adminContentCloseGuard = guard
  return () => {
    if (adminContentCloseGuard === guard) adminContentCloseGuard = null
  }
}

export function requestAdminContentSection(section: AdminSection): boolean {
  if (
    showAdminContentStudio() &&
    section !== adminContentSection() &&
    adminContentCloseGuard?.({ type: 'section', section }) === false
  ) {
    return false
  }
  setAdminContentSection(section)
  setShowAdminContentStudio(true)
  return true
}

export function requestCloseAdminContentStudio(): boolean {
  if (
    showAdminContentStudio() &&
    adminContentCloseGuard?.({ type: 'close' }) === false
  ) {
    return false
  }
  setShowAdminContentStudio(false)
  return true
}

// ── Auth modal (sign in / create account / forgot password) ─────
// One shared dialog, opened from the header pill, the Settings account
// section, or anywhere else that wants a sign-in. The value picks the
// pane it opens on; null = closed.
export type AuthModalMode = 'login' | 'register'

export const [authModalMode, setAuthModalMode] =
  createSignal<AuthModalMode | null>(null)

/** Where a sign-up opened from this dialog started, when that picks the
 *  first mail's picture (signup-context.ts); null for everywhere else. */
export const [authModalSignupSource, setAuthModalSignupSource] =
  createSignal<SignupSource | null>(null)

/** The account whose address a sign-in would confirm: its mailed link was
 *  opened where nobody is signed in to it (confirm-link.ts). */
export interface ConfirmingAccount {
  email: string
  /** False for an account with no password: the window goes to the code. */
  password: boolean
}

/** Set while the dialog asks on behalf of a confirm link; null otherwise. */
export const [authModalConfirming, setAuthModalConfirming] =
  createSignal<ConfirmingAccount | null>(null)

/**
 * Ask the singer to sign in (or to create an account).
 *
 * Under the native build the shell answers with its own sign-in sheet, and
 * the web dialog never opens: the phone's way in is Apple, Google or a mailed
 * code, not the password form, the television's phone row or the passkey
 * button the dialog leads with.
 */
export function openAuthModal(
  mode: AuthModalMode = 'login',
  options: {
    signupSource?: SignupSource
    confirming?: ConfirmingAccount
  } = {},
): void {
  if (IS_NATIVE_BUILD) {
    nativeShellApi()?.openSignIn?.()
    return
  }
  setAuthModalSignupSource(options.signupSource ?? null)
  setAuthModalConfirming(options.confirming ?? null)
  setAuthModalMode(mode)
}

export function closeAuthModal(): void {
  setAuthModalMode(null)
  setAuthModalConfirming(null)
}

// ── Device-link confirmation (#/link:CODE) ──────────────────────
// The phone's half of signing a TV in. Holds the code scanned off the
// television; null = no request on screen. Opening the link only asks —
// the dialog it raises still has to be confirmed, because a link that
// signs a device in by being followed is a link somebody can be sent.
export const [deviceLinkCode, setDeviceLinkCode] = createSignal<string | null>(
  null,
)

export function closeDeviceLink(): void {
  setDeviceLinkCode(null)
}

// ── Password-reset page (#/reset-password[?token=…]) ────────────
// Full-screen overlay reached from the emailed reset link. token = the
// link's token, null for the bare request-a-link form; the object is
// null while the page is closed.
export const [resetPasswordView, setResetPasswordView] = createSignal<{
  token: string | null
} | null>(null)

// ── Onboarding survey (GH #97) ──────────────────────────────────
// Shown once on real deployments after the welcome screen. A non-empty
// stored value means the user has already seen (submitted or skipped) it,
// so it never re-prompts — same dismiss pattern as the welcome screen.
const PITCH_PERFECT_SURVEY_SEEN_KEY = 'pitchperfect_survey_seen'

export const [surveySeen, setSurveySeen] = createPersistedSignal<string>(
  PITCH_PERFECT_SURVEY_SEEN_KEY,
  '',
)

export function dismissSurvey(): void {
  setSurveySeen('1')
}

/**
 * User-initiated feedback survey (Settings → Account).
 *
 * Deliberately NOT gated on surveySeen: the automatic prompt fires once, but
 * this is the standing "I have an idea" channel, so it can be reopened and
 * submitted as often as someone has something to say. It stays anonymous —
 * no account or email is revealed by sending one.
 */
export const [feedbackSurveyOpen, setFeedbackSurveyOpen] = createSignal(false)

export function openFeedbackSurvey(): void {
  setFeedbackSurveyOpen(true)
}

export function closeFeedbackSurvey(): void {
  setFeedbackSurveyOpen(false)
}

// ── User Profile ────────────────────

export function userProfile(): { name: string; email?: string } {
  return {
    name: 'User',
  }
}

// ── Practice Drill Launch ──────────────────────────────────

export interface PendingDrill {
  exercise: ExerciseType
  notes: string[]
  challengeName: string
  /** Pinned numeric scoring difficulty for a comparable targeted run. */
  difficulty?: number
  /** Step-pattern for pattern-driven exercises (warmup blocks). */
  pattern?: string
  /** Reviewed, launch-scoped guided practice prescription. */
  guidedPractice?: GuidedPracticeLaunchConfig
}

export const [pendingDrill, setPendingDrill] =
  createSignal<PendingDrill | null>(null)

export function launchDrill(drill: PendingDrill): void {
  setPendingDrill(drill)
  setActiveTab(TAB_EXERCISES)
}

/** Launch an exercise directly (used by daily routine Start buttons) */
export function startExercise(
  exercise: ExerciseType,
  opts?: {
    notes?: string[]
    challengeName?: string
    pattern?: string
    guidedPractice?: GuidedPracticeLaunchConfig
  },
): void {
  setPendingDrill({
    exercise,
    notes: opts?.notes ?? [],
    challengeName: opts?.challengeName ?? '',
    pattern: opts?.pattern,
    guidedPractice: opts?.guidedPractice,
  })
  setActiveTab(TAB_EXERCISES)
}

/**
 * An Ear Lab drill someone asked for from elsewhere in the app (The
 * Ascent's ear week, for one). The Ear Lab page consumes and clears
 * it on arrival.
 *
 * Deliberately a drill *id* rather than an `ExerciseType`: the Ear
 * Lab owns its own catalogue and its drills are kept out of the vocal
 * exercise union, so the two progression systems cannot tangle.
 */
export const [pendingEarDrill, setPendingEarDrill] = createSignal<
  string | null
>(null)

/**
 * The items a lesson's link narrows that drill to, by the drill's own
 * bank ids (an `ear-drill` slug, src/features/exercises/slug-map.ts); null
 * for the whole drill. The Ear Lab page takes it with the drill, and opens
 * the drill whole when the items do not make a set (lib/ear/subsets.ts).
 */
export const [pendingEarItems, setPendingEarItems] = createSignal<
  readonly string[] | null
>(null)

export function startEarDrill(
  drillId: string,
  items?: readonly string[],
): void {
  setPendingEarItems(items ?? null)
  setPendingEarDrill(drillId)
  setActiveTab(TAB_EAR_LAB)
}

// ── Session Celebration ──────────────────────────────────────

export interface CelebrationData {
  score: number
  exerciseType: string
  metrics: Record<string, number>
  bestWindow?: { startMs: number; endMs: number; score: number }
}

export const [celebrationData, setCelebrationData] =
  createSignal<CelebrationData | null>(null)

export function showCelebration(data: CelebrationData): void {
  setCelebrationData(data)
}

export function dismissCelebration(): void {
  setCelebrationData(null)
}

// ── UI Target Focus Animation ──────────────────────────────────
export const [targetFocusEvent, setTargetFocusEvent] = createSignal<{
  ids: string[]
  timestamp: number
} | null>(null)

export function triggerTargetFocus(id: string | string[]): void {
  const ids = Array.isArray(id) ? id : [id]
  setTargetFocusEvent({ ids, timestamp: Date.now() })
}
