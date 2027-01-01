// ============================================================
// Settings Panel — Pitch detection and accuracy configuration
// ============================================================

import type { Component, JSX } from 'solid-js'
import { createEffect, createMemo, createSignal, For, lazy, Show, Suspense, } from 'solid-js'
import { AccountSection } from '@/components/account/AccountSection'
import { DeleteAccountRow } from '@/components/account/DeleteAccountRow'
import { ChangelogModalSlot, HAS_CHANGELOG, } from '@/components/ChangelogModalSlot'
import { ConsoleLog } from '@/components/ConsoleLog'
import { setupDeveloperConsole } from '@/components/FloatingConsole'
import { FileText, Sparkles } from '@/components/icons'
import { canOfferInstall, InstallAppButton, } from '@/components/InstallAppButton'
import { LanguageSetting } from '@/components/LanguageSetting'
import { LegalLinks } from '@/components/LegalLinks'
import { BusyButton, BusyLink } from '@/components/shared'
import { SafeSelect } from '@/components/shared/SafeSelect'
import { SyncSettings } from '@/components/SyncSettings'
import { ThemePicker } from '@/components/ThemePicker'
import { TierSelector } from '@/components/TierSelector'
import { VocalRangeSelector } from '@/components/VocalRangeSelector'
import { VoiceRangeTestModal } from '@/components/VoiceRangeTestModal'
import { VoiceTypeDetectorModal } from '@/components/VoiceTypeDetectorModal'
import { accountHeld } from '@/db/services/auth-service'
import type { RoomChoice } from '@/features/instrument-room/room-preference'
import { ROOM_INSTRUMENTS, ROOM_LABEL, roomChoice, setRoomChoice, } from '@/features/instrument-room/room-preference'
import { MicLatencyWizard } from '@/features/mic-feedback/MicLatencyWizard'
import { pathFreeRoam, setPathFreeRoam } from '@/features/path/path-progress'
import type { PracticeScope, UiMode } from '@/features/tabs/constants'
import { activeVoiceCommands } from '@/features/voice-control/voice-command-registry'
import { GITHUB_URL } from '@/lib/contact-links'
import { APP_VERSION, COMMIT_SHA, IS_DEV } from '@/lib/defaults'
import type { PerformanceMode } from '@/lib/device-tier'
import { deviceClass, deviceTier, PERFORMANCE_MODE_DESCRIPTIONS, PERFORMANCE_MODE_LABELS, PERFORMANCE_MODES, performanceMode, refreshDeviceTierAttributes, setPerformanceMode, } from '@/lib/device-tier'
import { PAGES_IN_LANGUAGES } from '@/lib/i18n/page-language'
import { DELETE_ACCOUNT_URL, WEBSITE_URL } from '@/lib/legal-links'
import { CAN_TAKE_PAYMENT, IS_NATIVE_BUILD } from '@/lib/native-build'
import type { ResetScope } from '@/lib/reset-app-data'
import { resetAppData } from '@/lib/reset-app-data'
import { isScoreMode, SCORE_MODE_INFO, SCORE_MODES } from '@/lib/score-window'
import { adsr, gridLinesVisible, playbackSpeed, reverbConfig, setAttack, setBand, setDecay, setDetectionThreshold, setGridLinesVisible, setMinAmplitude, setMinConfidence, setPlaybackSpeed, setRelease, setReverbType, setReverbWetness, setSensitivity, setShowFocusBall, setShowHistoryPanel, setShowMascot, setShowPitchDisplay, setShowPlaybackBall, setShowPlaybackSetup, setShowPlayhead, setShowStats, setSustain, settings, setTonicAnchor, showFocusBall, showHistoryPanel, showMascot, showPitchDisplay, showPlaybackBall, showPlaybackSetupInfo, showPlayhead, showStats, } from '@/stores'
import { deleteAllSessionGroups, deleteAllUvrSessions, showNotification, startVoiceTour, } from '@/stores'
import { showConsoleLog, toggleConsoleLog, } from '@/stores/developer-console-store'
import { deleteAllPlaylists } from '@/stores/karaoke-playlist-store'
import { karaokeAutoIndexShazam, karaokeKeyKeepDrums, karaokeStemDenoise, setKaraokeAutoIndexShazam, setKaraokeKeyKeepDrums, setKaraokeStemDenoise, } from '@/stores/karaoke-settings-store'
import { micLatencyMs } from '@/stores/mic-latency-store'
import { BREAK_MIN_RANGE, breakIntervalMin, PRACTICE_MIN_RANGE, practiceIntervalMin, practiceTimerEnabled, setBreakIntervalMin, setPracticeIntervalMin, setPracticeTimerEnabled, } from '@/stores/practice-timer-store'
import type { FontFamily, PitchAlgorithm } from '@/stores/settings-store'
import type { PitchBufferSize, VoiceControlEngine, } from '@/stores/settings-store'
import { setVoiceControlEngine, setVoiceWakeWordWhilePlaying, voiceControlEngine, voiceWakeWordWhilePlaying, } from '@/stores/settings-store'
import { CHARACTER_INFO, characterSounds, colorCodeNotes, flameMode, fontFamily, scoreMode, selectedCharacter, setCharacterSounds, setColorCodeNotes, setFlameMode, setFontFamily, setScoreMode, setShowAccuracyPercent, setShowPracticeResultPopup, setShowSidebarNoteList, showAccuracyPercent, showPracticeResultPopup, showSidebarNoteList, } from '@/stores/settings-store'
import { pitchAlgorithm, setPitchAlgorithm } from '@/stores/settings-store'
import { PITCH_BUFFER_DESCRIPTIONS, PITCH_BUFFER_LABELS, PITCH_BUFFER_SIZES, pitchBufferSize, setPitchBufferSize, } from '@/stores/settings-store'
import { hideControlsWhileSinging, practiceScope, setHideControlsWhileSinging, setPracticeScope, setSwipeNavEnabled, setUiMode, swipeNavEnabled, uiMode, } from '@/stores/settings-store'
import { setSettingsAnchor, setSettingsSection, setShowWelcome, settingsAnchor, settingsSection, } from '@/stores/ui-store'
import { clearUvrProcessingMode, setUvrProcessingMode, uvrProcessingModeChoice, } from '@/stores/uvr-store'
import { HIDE_CONTROLS } from './hide-controls.messages'
import { MicSensitivitySlider } from './MicSensitivitySlider'
import styles from './SettingsPanel.module.css'

/**
 * Credit packs and the supporter tiers, ABSENT from the store binary.
 *
 * `PricingPanel` sells credit packs through Stripe checkout and mounts
 * `DonatePanel`, which links out to Ko-fi. Both are digital goods sold
 * outside in-app purchase: App Store guideline 3.1.1 and Play's billing
 * policy each reject a binary that carries them. Hiding the UI is not enough
 * when the link is still in the bundle, so the guard is a build constant, not
 * a runtime flag: `CAN_TAKE_PAYMENT` folds to a literal, the dynamic import
 * sits in a dead branch, and Rollup emits no chunk for it at all.
 *
 * On the web this is now a lazy chunk fetched when Settings opens rather than
 * part of the main bundle -- an accepted timing change, not a regression.
 * Real native billing arrives later through RevenueCat.
 */
const PricingPanel = CAN_TAKE_PAYMENT
  ? lazy(async () =>
      import('@/components/billing/PricingPanel').then((m) => ({
        default: m.PricingPanel,
      })),
    )
  : null

/**
 * The mic check: a canvas stage, a pitch detector and a device watcher that
 * nobody needs until the Practice tab opens. Settings is in the main bundle,
 * so the check is a chunk of its own, fetched with the tab.
 */
const MicCheckPanel = lazy(async () =>
  import('@/features/mic-check/MicCheckPanel').then((m) => ({
    default: m.MicCheckPanel,
  })),
)

/** One row each in the Danger Zone; 'karaoke' clears in place, the three
 *  ResetScope actions run through resetAppData and reload. */
type DangerAction = 'karaoke' | ResetScope

/** Copy and (stable, e2e-relied-upon) test ids for the shared confirm box. */
const DANGER_ACTIONS: Record<
  DangerAction,
  {
    title: string
    text: string
    /** After the text, to somebody signed in: what their account brings back. */
    account?: string
    /** After both: what stays. */
    kept?: string
    confirmLabel: string
    boxTestId: string
    cancelTestId: string
    confirmTestId: string
  }
> = {
  karaoke: {
    title: 'Clear Karaoke Data?',
    text: 'This permanently deletes every separated song, its stems and lyrics, and all karaoke playlists. Melodies, practice history, and settings are not affected. This cannot be undone.',
    confirmLabel: 'Clear Karaoke Data',
    boxTestId: 'danger-clear-uvr-box',
    cancelTestId: 'danger-clear-uvr-cancel-btn',
    confirmTestId: 'danger-clear-uvr-confirm-btn',
  },
  settings: {
    title: 'Clear Settings & Practice?',
    text: 'This resets every setting and clears your practice history, scores, voiceprints, lesson progress, practice plan, custom scales, annotations, and unfinished lyric timings on this device.',
    // Not the settings: REQ-SET-023.
    account: 'What your account keeps comes back, except the settings.',
    kept: 'Separated songs, melodies, piano projects, and your sign-in are kept. This cannot be undone.',
    confirmLabel: 'Clear Settings',
    boxTestId: 'danger-clear-settings-box',
    cancelTestId: 'danger-clear-settings-cancel-btn',
    confirmTestId: 'danger-clear-settings-confirm-btn',
  },
  database: {
    title: 'Delete Stored Songs & Database?',
    text: "This permanently deletes this device's database: separated songs with their stems and lyrics, karaoke playlists, Studio, piano, and drum projects, guitar recordings, every take kept in Hear Yourself and Zen, and cached models. Settings, melodies, and your sign-in are kept. This cannot be undone.",
    confirmLabel: 'Delete Database',
    boxTestId: 'danger-clear-db-box',
    cancelTestId: 'danger-clear-db-cancel-btn',
    confirmTestId: 'danger-clear-db-confirm-btn',
  },
  factory: {
    title: 'Confirm Reset',
    text: 'Are you sure you want to reset all data? This will clear all stored melodies, presets, sessions, karaoke files, settings, sign-in, and cached app files. This action cannot be undone.',
    confirmLabel: 'Reset All Data',
    boxTestId: 'danger-confirm-box',
    cancelTestId: 'danger-cancel-btn',
    confirmTestId: 'danger-confirm-btn',
  },
}

/** A question's whole text. Reactive: the account's line goes on sign-out. */
function dangerText(action: DangerAction): string {
  const { text, account, kept } = DANGER_ACTIONS[action]
  return [text, accountHeld() ? account : undefined, kept]
    .filter((part) => part !== undefined)
    .join(' ')
}

export interface SettingsPanelProps {
  /**
   * "Your plan", drawn in General after App Mode: given by the host on the web
   * only (src/pages/SettingsPage.tsx), and never in the native build, which
   * has no plan. The plan is a feature and this component may not import
   * one, so the host hands the section over, as App hands GuideSelection its
   * plan row, and gives none where there is no plan.
   */
  plan?: () => JSX.Element
}

export const SettingsPanel: Component<SettingsPanelProps> = (props) => {
  const s = () => settings()
  const [pendingDanger, setPendingDanger] = createSignal<DangerAction | null>(
    null,
  )
  const [resetProgress, setResetProgress] = createSignal<{
    label: string
    index: number
    total: number
  } | null>(null)
  const [resetBlocked, setResetBlocked] = createSignal(false)
  const [showFontReloadConfirm, setShowFontReloadConfirm] = createSignal(false)
  const [dangerOpen, setDangerOpen] = createSignal(false)
  const [pendingFont, setPendingFont] = createSignal<FontFamily | null>(null)
  const [showChangelog, setShowChangelog] = createSignal(false)
  const [showVoiceDetector, setShowVoiceDetector] = createSignal(false)
  const [showRangeTest, setShowRangeTest] = createSignal(false)
  const [latencyWizardOpen, setLatencyWizardOpen] = createSignal(false)
  const bandValues = createMemo(() => {
    const bands = s().bands
    return {
      perfect: bands.find((b) => b.band === 100)?.threshold ?? 0,
      excellent: bands.find((b) => b.band === 90)?.threshold ?? 10,
      good: bands.find((b) => b.band === 75)?.threshold ?? 25,
      okay: bands.find((b) => b.band === 50)?.threshold ?? 50,
    }
  })

  const handleBandChange = (
    band: 'perfect' | 'excellent' | 'good' | 'okay',
    value: string,
  ) => {
    const num = parseInt(value, 10) || 0
    const idx = s().bands.findIndex(
      (b) =>
        b.band ===
        (band === 'perfect'
          ? 100
          : band === 'excellent'
            ? 90
            : band === 'good'
              ? 75
              : 50),
    )
    if (idx >= 0) {
      setBand(idx, num)
    }
  }

  /**
   * Opens the live "what can I say" overlay through the registered
   * nav.voiceHelp command — the same path the spoken phrase takes, so this
   * button cannot drift from what the voice pipeline actually does.
   */
  const openVoiceCommandList = (): void => {
    const help = activeVoiceCommands().find((c) => c.id === 'nav.voiceHelp')
    if (help === undefined || help.available?.() === false) {
      showNotification('Say "what can I say", or press Shift+V.', 'info')
      return
    }
    help.run({})
  }

  /**
   * The scoped resets share one confirm box that becomes a progress view:
   * deleting a stem library takes real time, and the old flow's silent await
   * looked exactly like the hang it sometimes was (see reset-app-data.ts).
   * On success the page reloads — in-memory stores still hold deleted state.
   */
  const runScopedReset = async (scope: ResetScope) => {
    setResetBlocked(false)
    try {
      await resetAppData(scope, {
        onStep: (step, index, total) => {
          setResetBlocked(false)
          setResetProgress({ label: step.label, index, total })
        },
        onBlocked: () => setResetBlocked(true),
      })
      window.location.href = '/'
    } catch {
      setResetProgress(null)
      setResetBlocked(false)
      setPendingDanger(null)
      showNotification(
        'Could not finish clearing data — please try again.',
        'error',
      )
    }
  }

  const confirmDanger = () => {
    const action = pendingDanger()
    if (action === null || resetProgress() !== null) return
    if (action === 'karaoke') {
      setPendingDanger(null)
      void handleClearKaraokeData()
      return
    }
    void runScopedReset(action)
  }

  const handleClearKaraokeData = async () => {
    try {
      // Sessions + their stems, fingerprints, lyrics and transcriptions.
      deleteAllUvrSessions()
      // The groups and saved playlists built from those sessions.
      await deleteAllSessionGroups()
      await deleteAllPlaylists()
      showNotification(
        'Cleared all karaoke & vocal-separation data.',
        'success',
      )
    } catch {
      showNotification(
        'Could not clear karaoke data — please try again.',
        'error',
      )
    }
  }

  const [testCrash, setTestCrash] = createSignal(false)
  // Shared with the hash router / deep links (#/settings/<section>) and
  // in-app jumps (openSettingsSection — e.g. "Get credits" toasts).
  const activeTab = settingsSection
  const setActiveTab = setSettingsSection

  /**
   * The sub-tab strip scrolls horizontally on a phone, and arriving by deep
   * link left it wherever it happened to be. Tapping the header heart opens
   * Credits — the LAST tab — and the strip still showed General, so the
   * selected tab was off screen entirely and nothing looked like it had
   * happened. Same fix, same shape, as the main tab bar in AppNavTabs.
   */
  let tabStripRef: HTMLDivElement | undefined
  createEffect(() => {
    activeTab() // track
    requestAnimationFrame(() => {
      tabStripRef
        ?.querySelector(`.${styles.settingsTabActive}`)
        ?.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
          inline: 'center',
        })
    })
  })

  // "Take me to that setting" is only half-done by opening the right sub-tab:
  // Practice alone is a long page, and landing somebody at the top of it has
  // handed them a search task. Whoever set the anchor (the What's New page,
  // an action toast) also picked the sub-tab, so by the time this runs the
  // control is in the DOM — one frame later, after Solid has rendered it.
  createEffect(() => {
    const anchor = settingsAnchor()
    if (anchor === null) return
    // Read the section too, so switching tabs by hand cannot leave a stale
    // anchor waiting to yank the page on some later render.
    settingsSection()
    requestAnimationFrame(() => {
      const el = document.querySelector<HTMLElement>(
        `[data-settings-anchor="${anchor}"]`,
      )
      setSettingsAnchor(null)
      if (el === null) return
      el.scrollIntoView({ block: 'start', behavior: 'smooth' })
      // A scroll with no landing mark leaves people wondering which control
      // they were sent to. The class removes itself; it is a flash, not a
      // state the panel can get stuck in.
      el.classList.add(styles.settingsAnchorFlash)
      window.setTimeout(
        () => el.classList.remove(styles.settingsAnchorFlash),
        1600,
      )
    })
  })

  return (
    <div class={styles.settingsPanel}>
      <div class={styles.settingsContent}>
        <h2 class={styles.settingsTitle} data-testid="settings-title">
          Settings
        </h2>

        <div class={styles.settingsTabs} role="tablist" ref={tabStripRef}>
          <button
            type="button"
            role="tab"
            class={styles.settingsTab}
            classList={{
              [styles.settingsTabActive]: activeTab() === 'account',
            }}
            aria-selected={activeTab() === 'account'}
            onClick={() => setActiveTab('account')}
            data-testid="settings-tab-account"
          >
            General
          </button>
          <button
            type="button"
            role="tab"
            class={styles.settingsTab}
            classList={{
              [styles.settingsTabActive]: activeTab() === 'singing',
            }}
            aria-selected={activeTab() === 'singing'}
            onClick={() => setActiveTab('singing')}
            data-testid="settings-tab-singing"
          >
            Practice
          </button>
          <button
            type="button"
            role="tab"
            class={styles.settingsTab}
            classList={{
              [styles.settingsTabActive]: activeTab() === 'karaoke',
            }}
            aria-selected={activeTab() === 'karaoke'}
            onClick={() => setActiveTab('karaoke')}
            data-testid="settings-tab-karaoke"
          >
            Karaoke
          </button>
          <button
            type="button"
            role="tab"
            class={styles.settingsTab}
            classList={{
              [styles.settingsTabActive]: activeTab() === 'display',
            }}
            aria-selected={activeTab() === 'display'}
            onClick={() => setActiveTab('display')}
            data-testid="settings-tab-display"
          >
            Display &amp; Controls
          </button>
          <button
            type="button"
            role="tab"
            class={styles.settingsTab}
            classList={{
              [styles.settingsTabActive]: activeTab() === 'sync',
            }}
            aria-selected={activeTab() === 'sync'}
            onClick={() => setActiveTab('sync')}
            data-testid="settings-tab-sync"
          >
            Sync
          </button>
          <button
            type="button"
            role="tab"
            class={styles.settingsTab}
            classList={{
              [styles.settingsTabActive]: activeTab() === 'credits',
            }}
            aria-selected={activeTab() === 'credits'}
            onClick={() => setActiveTab('credits')}
            data-testid="settings-tab-credits"
          >
            Credits
          </button>
        </div>

        <Show when={activeTab() === 'account'}>
          {/* Account Section */}
          <div class={styles.settingsSection} data-tour="settings.account">
            <h3 class={styles.settingsSectionTitle}>Account</h3>
            <div class={styles.settingsDivider} />
            <AccountSection />
          </div>

          {/* Getting started — reopen the welcome overlay + open Voice Mirror.
              (Shipped in #206, silently dropped by the CSS modularization —
              restored with module classes instead of inline styles.) */}
          <div
            class={styles.settingsSection}
            data-tour="settings.getting-started"
          >
            <h3 class={styles.settingsSectionTitle}>Getting started</h3>
            <div class={styles.settingsDivider} />
            {/* The app has no guided intro to replay: its first run is the
                alley, and the Developer screen is what resets that. */}
            {IS_NATIVE_BUILD ? (
              <p class={styles.settingsDesc}>
                Make another voiceprint any time in the Voice Mirror (a free
                60-second run). Every voiceprint stacks in your history above.
              </p>
            ) : (
              <p class={styles.settingsDesc}>
                Replay the guided intro — or make another voiceprint any time in
                the Voice Mirror (a free 60-second run; no need to redo the
                intro). Every voiceprint stacks in your history above.
              </p>
            )}
            <div class={styles.settingsActionRow}>
              {IS_NATIVE_BUILD ? null : (
                <>
                  {/* The intro is a lazily loaded chunk, so the wait here is
                      exactly its fetch — which is what the spinner is timed to.
                      The import is the same module specifier App.tsx lazy-loads,
                      so this resolves against the same chunk rather than adding
                      one. */}
                  <BusyButton
                    class={styles.settingsActionBtn}
                    busyLabel="Loading the intro…"
                    onClick={() => {
                      setShowWelcome(true)
                      return import('@/features/onboarding/FirstLight')
                    }}
                  >
                    Replay the intro
                  </BusyButton>
                </>
              )}
              <BusyLink
                href="/mirror"
                class={styles.settingsActionBtn}
                busyLabel="Opening the Voice Mirror…"
              >
                Create another voiceprint
              </BusyLink>
              <BusyLink
                href="/glass"
                class={styles.settingsActionBtn}
                busyLabel="Opening Glass…"
              >
                Open Glass
              </BusyLink>
            </div>
          </div>

          {/* App Mode Section */}
          <div class={styles.settingsSection} data-tour="settings.app-mode">
            <h3 class={styles.settingsSectionTitle}>App Mode</h3>
            <div class={styles.settingsDivider} />
            <p class={styles.settingsDesc}>
              Scope the app to what you practice, and choose how much interface
              you want. Simple mode shows only the practice tabs for your
              instrument (plus Settings) — a focused, distraction-free view.
            </p>

            <div class={styles.settingsRow}>
              <label for="practice-scope-select">I practice</label>
              <SafeSelect
                id="practice-scope-select"
                value={practiceScope()}
                onChange={(e) => {
                  setPracticeScope(e.currentTarget.value as PracticeScope)
                }}
              >
                <option value="all">Everything</option>
                <option value="singing">Singing</option>
                <option value="guitar">Guitar</option>
                <option value="piano">Piano</option>
              </SafeSelect>
            </div>

            <div class={styles.settingsRow}>
              <label for="ui-mode-select">Interface</label>
              <SafeSelect
                id="ui-mode-select"
                value={uiMode()}
                onChange={(e) => {
                  setUiMode(e.currentTarget.value as UiMode)
                }}
              >
                <option value="advanced">Advanced — the full app</option>
                <option value="simple">Simple — practice only</option>
              </SafeSelect>
            </div>
          </div>

          {/* Your plan: the host's section, on the web only. A ternary, not a
              <Show>, so the constant folds the call out of the native build. */}
          {IS_NATIVE_BUILD ? null : props.plan?.()}

          {/* Guided Path Section */}
          <div class={styles.settingsSection}>
            <h3 class={styles.settingsSectionTitle}>Guided Path</h3>
            <div class={styles.settingsDivider} />
            <p class={styles.settingsDesc}>
              The Ascent normally opens one week at a time as you practice. Turn
              this on to unlock every week now — jump ahead to preview a week or
              try its drills. Your rings and streak are unaffected.
            </p>

            <div class={styles.settingsRow}>
              <label for="set-path-free-roam">Explore all weeks</label>
              <label class={styles.settingsToggle}>
                <input
                  type="checkbox"
                  id="set-path-free-roam"
                  checked={pathFreeRoam()}
                  onChange={(e) => {
                    setPathFreeRoam(e.currentTarget.checked)
                  }}
                />
                <span class={styles.settingsSlider} />
              </label>
              <small>Unlock the whole path instead of week-by-week</small>
            </div>
          </div>
        </Show>

        <Show when={activeTab() === 'sync'}>
          {/* Sync — what this device holds and what the account knows.
              Deliberately not a switch: the transports that move audio are
              still to come, and this reports rather than promises. */}
          <SyncSettings />
        </Show>

        <Show when={activeTab() === 'credits'}>
          {/* Credits — server-side separation top-ups. Deliberately named
              "Credits" (not plans/pricing): on-device stays free and there
              is no subscription to sell. */}
          <div class={styles.settingsSection} data-tour="settings.credits">
            <h3 class={styles.settingsSectionTitle}>Credits</h3>
            <div class={styles.settingsDivider} />
            <p class={styles.settingsDesc}>
              Credits pay only for separating songs on the Cloud GPU. Everything
              that runs on your device is free, forever.
            </p>
            {/* The processing-default picker (tier cards + quality chips)
                lives inside PricingPanel — the Karaoke page toggles use the
                same persisted signals and stay in sync. */}
            <Show
              when={PricingPanel}
              keyed
              fallback={
                <p
                  class={styles.settingsDesc}
                  data-testid="credits-not-for-sale"
                >
                  Credits are not sold in this app. Everything that runs on your
                  device stays free, and the Cloud GPU spends credits your
                  account already holds.
                </p>
              }
            >
              {(Panel) => (
                <Suspense
                  fallback={<p class={styles.settingsDesc}>Loading…</p>}
                >
                  <Panel />
                </Suspense>
              )}
            </Show>
          </div>
        </Show>

        <Show when={activeTab() === 'singing'}>
          {/* Microphone check — first, because every setting below assumes
              the right microphone is reaching us. */}
          {/* The tour rings the check's stage (MicCheckPanel), not this
              section: with its inputs and log it is taller than the tour
              allows a spotlight to be. */}
          <div class={styles.settingsSection}>
            <h3 class={styles.settingsSectionTitle}>Microphone Check</h3>
            <div class={styles.settingsDivider} />
            <p class={styles.settingsDesc}>
              Hear what reaches MercuryPitch, see every connected input and
              which one is in charge, and catch the moment your input switches,
              pauses or drops out.
            </p>
            <Suspense fallback={<p class={styles.settingsDesc}>Loading…</p>}>
              <MicCheckPanel />
            </Suspense>
          </div>

          {/* Sensitivity Presets Section */}
          <div
            class={styles.settingsSection}
            data-settings-anchor="sensitivity-presets"
            data-tour="settings.room-slider"
          >
            <h3 class={styles.settingsSectionTitle}>Sensitivity Presets</h3>
            <div class={styles.settingsDivider} />
            <p class={styles.settingsDesc}>
              How much of the room to ignore. Drag between the named rooms when
              neither one is quite right, and watch the meter to see what is
              reaching us.
            </p>

            {/* The same control the sidebar mic panel shows. Both surfaces
                mount one component so a change made in either reads correctly
                in the other — they used to be a segmented control and a select
                that only happened to agree. */}
            <MicSensitivitySlider />
          </div>

          {/* Vocal Range Preset Section */}
          <div class={styles.settingsSection} data-tour="settings.voice-range">
            <h3 class={styles.settingsSectionTitle}>Singing Voice Range</h3>
            <div class={styles.settingsDivider} />
            <p class={styles.settingsDesc}>
              Set your natural singing voice range. This will automatically
              adjust the default octave for new exercises.
            </p>

            <div style="display: flex; flex-direction: column; gap: 12px; align-items: center; width: 100%;">
              <VocalRangeSelector class={styles.settingsTierSelector} />
              <button
                onClick={() => setShowVoiceDetector(true)}
                style="display: inline-flex; align-items: center; gap: 7px; background: var(--bg-secondary); border: 1px solid var(--accent); color: var(--accent); padding: 9px 18px; border-radius: 999px; font-size: 0.85rem; font-weight: 600; cursor: pointer; transition: all 0.2s;"
                onMouseOver={(e) => {
                  e.currentTarget.style.color = '#fff'
                  e.currentTarget.style.background = 'var(--accent)'
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.color = 'var(--accent)'
                  e.currentTarget.style.background = 'var(--bg-secondary)'
                }}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="15"
                  height="15"
                  stroke="currentColor"
                  fill="none"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                  <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                  <line x1="12" x2="12" y1="19" y2="22" />
                </svg>
                Don't know? Find my voice
              </button>
              <button
                onClick={() => setShowRangeTest(true)}
                style="display: inline-flex; align-items: center; gap: 7px; background: var(--bg-secondary); border: 1px solid var(--border); color: var(--text-secondary); padding: 9px 18px; border-radius: 999px; font-size: 0.85rem; font-weight: 600; cursor: pointer; transition: all 0.2s;"
                onMouseOver={(e) => {
                  e.currentTarget.style.color = 'var(--accent)'
                  e.currentTarget.style.borderColor = 'var(--accent)'
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.color = 'var(--text-secondary)'
                  e.currentTarget.style.borderColor = 'var(--border)'
                }}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="15"
                  height="15"
                  stroke="currentColor"
                  fill="none"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M3 12h2l2-7 3 14 3-10 2 6 2-3h4" />
                </svg>
                Full range test (advanced)
              </button>
            </div>
          </div>

          {/* Accuracy Tier Section */}
          <div class={styles.settingsSection} data-tour="settings.tier">
            <h3 class={styles.settingsSectionTitle}>Accuracy Tier</h3>
            <div class={styles.settingsDivider} />
            <p class={styles.settingsDesc}>
              Choose your skill level. Perfect pitch means being within the
              specified number of cents of the target note.
            </p>

            <TierSelector class={styles.settingsTierSelector} />
          </div>

          {/* Score Window Section */}
          <div class={styles.settingsSection}>
            <h3 class={styles.settingsSectionTitle}>Scoring</h3>
            <div class={styles.settingsDivider} />
            <p class={styles.settingsDesc}>
              How much of each note counts toward its score. Skipping the start
              forgives the slide into a note. Picking an accuracy tier above
              resets this to the tier's own mode.
            </p>

            <div class={styles.settingsRow}>
              <label for="score-mode-select">Score window</label>
              <SafeSelect
                id="score-mode-select"
                value={scoreMode()}
                onChange={(e) => {
                  const v = e.currentTarget.value
                  if (isScoreMode(v)) setScoreMode(v)
                }}
              >
                <For each={SCORE_MODES}>
                  {(mode) => (
                    <option value={mode}>{SCORE_MODE_INFO[mode].label}</option>
                  )}
                </For>
              </SafeSelect>
            </div>
            <p class={styles.settingsDesc}>
              {SCORE_MODE_INFO[scoreMode()].description}
            </p>
          </div>

          {/* Pitch Algorithm Section */}
          <div class={styles.settingsSection} data-tour="settings.algorithm">
            <h3 class={styles.settingsSectionTitle}>Pitch Algorithm</h3>
            <div class={styles.settingsDivider} />
            <p class={styles.settingsDesc}>
              Select the pitch detection algorithm. YIN is the classic,
              well-tested default. MPM (McLeod) offers better harmonic handling
              and fewer octave errors on complex timbres.
            </p>

            <div class={styles.settingsRow}>
              <label for="pitch-algorithm-select">Algorithm</label>
              <SafeSelect
                id="pitch-algorithm-select"
                value={pitchAlgorithm()}
                onChange={(e) => {
                  setPitchAlgorithm(e.currentTarget.value as PitchAlgorithm)
                }}
              >
                <option value="yin">YIN (Classic)</option>
                <option value="mpm">MPM (McLeod)</option>
              </SafeSelect>
            </div>

            <Show when={pitchAlgorithm() === 'mpm'}>
              <div class={styles.settingsRow}>
                <label>Buffer Size</label>
                {/* A radiogroup, as the sidebar's own segmented controls are:
                    the active pill was carried by a tint alone, so nothing
                    was announced and nothing confirmed the change. */}
                <div
                  class={styles.pitchBufferPills}
                  role="radiogroup"
                  aria-label="Buffer size"
                >
                  <For each={PITCH_BUFFER_SIZES}>
                    {(size) => (
                      <button
                        class={
                          pitchBufferSize() === size
                            ? [
                                styles.pitchBufferPill,
                                styles.pitchBufferPillActive,
                              ].join(' ')
                            : styles.pitchBufferPill
                        }
                        role="radio"
                        aria-checked={pitchBufferSize() === size}
                        onClick={() =>
                          setPitchBufferSize(size as PitchBufferSize)
                        }
                        title={PITCH_BUFFER_DESCRIPTIONS[size]}
                      >
                        {PITCH_BUFFER_LABELS[size]}
                      </button>
                    )}
                  </For>
                </div>
              </div>
              <p
                class={styles.settingsDesc}
                style="margin-top: 4px; font-size: 0.7rem;"
              >
                {PITCH_BUFFER_DESCRIPTIONS[pitchBufferSize()]}
              </p>
            </Show>
          </div>

          {/* Microphone Latency Section */}
          <div class={styles.settingsSection} data-tour="settings.mic-latency">
            <h3 class={styles.settingsSectionTitle}>Microphone Latency</h3>
            <div class={styles.settingsDivider} />
            <p class={styles.settingsDesc}>
              How long your device takes to play a sound and capture one. Once
              measured, scoring lines your voice up with the reference instead
              of blaming you for the delay.
            </p>

            <div class={styles.settingsRow}>
              <label>Round-trip offset</label>
              <Show
                when={latencyWizardOpen()}
                fallback={
                  <>
                    <button
                      type="button"
                      class={styles.settingsBtn}
                      onClick={() => {
                        setLatencyWizardOpen(true)
                      }}
                    >
                      {micLatencyMs() > 0 ? 'Measure again' : 'Measure'}
                    </button>
                    <small>
                      {micLatencyMs() > 0
                        ? `Set to ${micLatencyMs()} ms for the current input.`
                        : 'Not measured — scoring is uncompensated.'}
                    </small>
                  </>
                }
              >
                <MicLatencyWizard
                  onClose={() => {
                    setLatencyWizardOpen(false)
                  }}
                />
              </Show>
            </div>
          </div>

          {/* Pitch Detection Section */}
          <div class={styles.settingsSection}>
            <h3 class={styles.settingsSectionTitle}>Pitch Detection</h3>
            <div class={styles.settingsDivider} />

            <div class={styles.settingsRow}>
              <label for="set-threshold">Detection Threshold</label>
              <input
                type="range"
                id="set-threshold"
                min="5"
                max="20"
                step="1"
                value={Math.round(s().detectionThreshold * 100)}
                onInput={(e) => {
                  setDetectionThreshold(parseInt(e.currentTarget.value) / 100)
                }}
              />
              <span class={styles.settingsVal}>
                {s().detectionThreshold.toFixed(2)}
              </span>
              <small>Lower = stricter pitch detection</small>
            </div>

            <div class={styles.settingsRow}>
              <label for="set-sensitivity">Sensitivity</label>
              <input
                type="range"
                id="set-sensitivity"
                min="1"
                max="10"
                step="1"
                value={s().sensitivity}
                onInput={(e) => {
                  setSensitivity(parseInt(e.currentTarget.value))
                }}
              />
              <span class={styles.settingsVal}>{s().sensitivity}</span>
              <small>Higher = more responsive to quiet signals</small>
            </div>

            <div class={styles.settingsRow}>
              <label for="set-min-confidence">Min Confidence</label>
              <input
                type="range"
                id="set-min-confidence"
                min="30"
                max="90"
                step="5"
                value={Math.round(s().minConfidence * 100)}
                onInput={(e) => {
                  setMinConfidence(parseInt(e.currentTarget.value) / 100)
                }}
              />
              <span class={styles.settingsVal}>
                {Math.round(s().minConfidence * 100)}%
              </span>
              <small>Minimum confidence to accept a pitch</small>
            </div>

            <div class={styles.settingsRow}>
              <label for="set-amplitude">Min Amplitude</label>
              <input
                type="range"
                id="set-amplitude"
                min="1"
                max="10"
                step="1"
                value={s().minAmplitude}
                onInput={(e) => {
                  setMinAmplitude(parseInt(e.currentTarget.value))
                }}
              />
              <span class={styles.settingsVal}>{s().minAmplitude}</span>
              <small>
                Minimum signal loudness required (applies to all algorithms).
              </small>
            </div>
          </div>

          {/* Practice Aids Section */}
          <div
            class={styles.settingsSection}
            data-tour="settings.practice-aids"
          >
            <h3 class={styles.settingsSectionTitle}>Practice Aids</h3>
            <div class={styles.settingsDivider} />

            <div class={styles.settingsRow}>
              <label for="set-tonic-anchor">Tonic Anchor Tone</label>
              <label class={styles.settingsToggle}>
                <input
                  type="checkbox"
                  id="set-tonic-anchor"
                  checked={s().tonicAnchor}
                  onChange={(e) => {
                    setTonicAnchor(e.currentTarget.checked)
                  }}
                />
                <span class={styles.settingsSlider} />
              </label>
              <small>
                Play a reference tone at the start of each run to help lock in
                to the key
              </small>
            </div>

            <div class={styles.settingsRow}>
              <label for="set-practice-timer">Break Reminders</label>
              <label class={styles.settingsToggle}>
                <input
                  type="checkbox"
                  id="set-practice-timer"
                  checked={practiceTimerEnabled()}
                  onChange={(e) => {
                    setPracticeTimerEnabled(e.currentTarget.checked)
                  }}
                />
                <span class={styles.settingsSlider} />
              </label>
              <small>
                Count how long you have been singing and prompt you to rest your
                voice. Only mic-on time counts, and the break only counts down
                while the mic is off.
              </small>
            </div>

            <Show when={practiceTimerEnabled()}>
              <div class={styles.settingsRow}>
                <label for="set-practice-interval">Sing For (minutes)</label>
                <input
                  type="number"
                  id="set-practice-interval"
                  min={PRACTICE_MIN_RANGE.min}
                  max={PRACTICE_MIN_RANGE.max}
                  value={practiceIntervalMin()}
                  onChange={(e) => {
                    setPracticeIntervalMin(Number(e.currentTarget.value))
                  }}
                />
                <small>
                  How much singing before a rest is suggested (
                  {PRACTICE_MIN_RANGE.min}-{PRACTICE_MIN_RANGE.max})
                </small>
              </div>

              <div class={styles.settingsRow}>
                <label for="set-break-interval">Rest For (minutes)</label>
                <input
                  type="number"
                  id="set-break-interval"
                  min={BREAK_MIN_RANGE.min}
                  max={BREAK_MIN_RANGE.max}
                  value={breakIntervalMin()}
                  onChange={(e) => {
                    setBreakIntervalMin(Number(e.currentTarget.value))
                  }}
                />
                <small>
                  How long the break runs once it starts ({BREAK_MIN_RANGE.min}-
                  {BREAK_MIN_RANGE.max})
                </small>
              </div>
            </Show>
          </div>

          {/* Voice Control Section. Not in the native app: voice control has
              no place there yet (no pill, and V does nothing), so its
              instructions, command list, tour and engine would all be about
              something the app cannot do. */}
          {IS_NATIVE_BUILD ? null : (
            <div
              class={styles.settingsSection}
              data-settings-anchor="voice-control"
            >
              <h3 class={styles.settingsSectionTitle}>Voice Control</h3>
              <div class={styles.settingsDivider} />
              <p class={styles.settingsDesc} data-tour="voice.what">
                Control playback with your voice: turn on the mic pill
                (bottom-left, or press V), then speak a command — "play",
                "pause", "from the top", "loop off". Navigation works too: "go
                to karaoke", "go to guitar night", "go home". To see every
                phrase, press Shift+V or ask aloud: "what can I say".
              </p>
              <p class={styles.settingsDesc} data-tour="voice.sing">
                Forgotten what a song is called? Say "what song is this" and
                sing a few bars — Mercury Sing listens, matches it against your
                library, and you pick from the results by saying "sing number
                two".
              </p>
              <div class={styles.settingsActionRow}>
                <button
                  type="button"
                  class={styles.settingsActionBtn}
                  data-testid="settings-voice-commands"
                  data-tour="voice.list"
                  onClick={openVoiceCommandList}
                >
                  <FileText size={16} />
                  Command list
                </button>
                <button
                  type="button"
                  class={styles.settingsActionBtn}
                  data-testid="settings-voice-tour"
                  onClick={() => startVoiceTour()}
                >
                  <Sparkles size={16} />
                  Take the tour
                </button>
              </div>

              <div class={styles.settingsRow}>
                <label for="voice-engine-select">Recognition Engine</label>
                <SafeSelect
                  id="voice-engine-select"
                  value={voiceControlEngine()}
                  onChange={(e) => {
                    setVoiceControlEngine(
                      e.currentTarget.value as VoiceControlEngine,
                    )
                  }}
                >
                  <option value="webspeech">Browser (Web Speech API)</option>
                  <option value="local">On-device (Whisper)</option>
                  <option value="moonshine">
                    On-device (Moonshine, experimental)
                  </option>
                </SafeSelect>
                <small>
                  Browser is instant to start but needs Chrome, Edge or Safari
                  and a network. On-device downloads a small model once, then
                  works offline and keeps audio on this machine; the pill shows
                  its speech-to-text time. Moonshine is an alternative on-device
                  model for comparing latency against Whisper.
                </small>
              </div>

              <div class={styles.settingsRow} data-tour="voice.wake-word">
                <label for="voice-wake-word">
                  Require "Mercury" While Playing
                </label>
                <label class={styles.settingsToggle}>
                  <input
                    type="checkbox"
                    id="voice-wake-word"
                    checked={voiceWakeWordWhilePlaying()}
                    onChange={(e) => {
                      setVoiceWakeWordWhilePlaying(e.currentTarget.checked)
                    }}
                  />
                  <span class={styles.settingsSlider} />
                </label>
                <small>
                  While a track is playing, commands must start with "Mercury"
                  ("Mercury, from the top") so backing-track lyrics cannot drive
                  the transport through speakers.
                </small>
              </div>
            </div>
          )}

          {/* Accuracy Bands Section */}
          <div class={styles.settingsSection}>
            <h3 class={styles.settingsSectionTitle}>Accuracy Bands</h3>
            <div class={styles.settingsDivider} />
            <p class={styles.settingsDesc}>
              Define how many cents off is "Perfect", "Good", etc.
            </p>

            <div class={styles.settingsRow}>
              <label for="band-perfect">Perfect (&le; cents)</label>
              <input
                type="number"
                id="band-perfect"
                min="1"
                max="50"
                value={bandValues().perfect}
                onInput={(e) => {
                  handleBandChange('perfect', e.currentTarget.value)
                }}
              />
            </div>

            <div class={styles.settingsRow}>
              <label for="band-excellent">Excellent (&le; cents)</label>
              <input
                type="number"
                id="band-excellent"
                min="1"
                max="100"
                value={bandValues().excellent}
                onInput={(e) => {
                  handleBandChange('excellent', e.currentTarget.value)
                }}
              />
            </div>

            <div class={styles.settingsRow}>
              <label for="band-good">Good (&le; cents)</label>
              <input
                type="number"
                id="band-good"
                min="1"
                max="100"
                value={bandValues().good}
                onInput={(e) => {
                  handleBandChange('good', e.currentTarget.value)
                }}
              />
            </div>

            <div class={styles.settingsRow}>
              <label for="band-okay">Okay (&le; cents)</label>
              <input
                type="number"
                id="band-okay"
                min="1"
                max="200"
                value={bandValues().okay}
                onInput={(e) => {
                  handleBandChange('okay', e.currentTarget.value)
                }}
              />
            </div>
          </div>

          {/* Current Values Section */}
          <div class={styles.settingsSection}>
            <h3 class={styles.settingsSectionTitle}>Current Values</h3>
            <div class={styles.settingsDivider} />
            <div class={styles.settingsInfo}>
              <div>
                Threshold: <span>{s().detectionThreshold.toFixed(2)}</span>
              </div>
              <div>
                Sensitivity: <span>{s().sensitivity}</span>
              </div>
              <div>
                Min Confidence:{' '}
                <span>{Math.round(s().minConfidence * 100)}%</span>
              </div>
              <div>
                Min Amplitude: <span>{s().minAmplitude}</span>
              </div>
            </div>
          </div>

          {/* ADSR Envelope Section */}
          <div class={styles.settingsSection} data-tour="settings.adsr">
            <h3 class={styles.settingsSectionTitle}>Tone Envelope (ADSR)</h3>
            <div class={styles.settingsDivider} />
            <p class={styles.settingsDesc}>
              Adjust the Attack, Decay, Sustain, Release envelope for note
              playback.
            </p>

            <div class={styles.settingsRow}>
              <label for="adsr-attack">Attack</label>
              <input
                type="range"
                id="adsr-attack"
                min="0"
                max="1000"
                step="10"
                value={adsr().attack}
                onInput={(e) => {
                  setAttack(parseInt(e.currentTarget.value))
                }}
              />
              <span class={styles.settingsVal}>{adsr().attack} ms</span>
              <small>Time to reach full volume</small>
            </div>

            <div class={styles.settingsRow}>
              <label for="adsr-decay">Decay</label>
              <input
                type="range"
                id="adsr-decay"
                min="0"
                max="1000"
                step="10"
                value={adsr().decay}
                onInput={(e) => {
                  setDecay(parseInt(e.currentTarget.value))
                }}
              />
              <span class={styles.settingsVal}>{adsr().decay} ms</span>
              <small>Time to fall to sustain level</small>
            </div>

            <div class={styles.settingsRow}>
              <label for="adsr-sustain">Sustain</label>
              <input
                type="range"
                id="adsr-sustain"
                min="0"
                max="100"
                step="5"
                value={adsr().sustain}
                onInput={(e) => {
                  setSustain(parseInt(e.currentTarget.value))
                }}
              />
              <span class={styles.settingsVal}>{adsr().sustain} %</span>
              <small>Volume during note held</small>
            </div>

            <div class={styles.settingsRow}>
              <label for="adsr-release">Release</label>
              <input
                type="range"
                id="adsr-release"
                min="0"
                max="2000"
                step="50"
                value={adsr().release}
                onInput={(e) => {
                  setRelease(parseInt(e.currentTarget.value))
                }}
              />
              <span class={styles.settingsVal}>{adsr().release} ms</span>
              <small>Time to fade after note ends</small>
            </div>
          </div>
        </Show>

        <Show when={activeTab() === 'karaoke'}>
          {/* Song preparation — what happens between "choose a song" and a
              playable stage. These used to sit behind the Karaoke tab's
              cogwheel next to four controls that were wired to nothing. */}
          <div class={styles.settingsSection} data-tour="settings.karaoke-prep">
            <h3 class={styles.settingsSectionTitle}>Song Preparation</h3>
            <div class={styles.settingsDivider} />

            <p class={styles.settingsDesc}>
              How a song is turned into karaoke stems. On-device separation is
              free and private but needs a capable machine. Cloud GPU separation
              uses credits; the Credits tab shows what each song costs.
              Automatic picks the cloud while your account has credits, and this
              device when it has none.
            </p>

            <div class={styles.settingsRow}>
              <label for="karaoke-processing-mode">Separation</label>
              <SafeSelect
                value={uvrProcessingModeChoice() ?? 'auto'}
                onChange={(e) => {
                  const value = e.target.value
                  if (value === 'local' || value === 'server')
                    setUvrProcessingMode(value)
                  else clearUvrProcessingMode()
                }}
                id="karaoke-processing-mode"
                data-testid="karaoke-processing-mode"
              >
                <option value="auto">Automatic</option>
                <option value="local">On this device (free)</option>
                <option value="server">Cloud GPU (uses credits)</option>
              </SafeSelect>
              <small>
                On-device separation is unavailable on low-power hardware such
                as televisions — prepare songs on a phone or computer and open
                them here.
              </small>
            </div>
          </div>

          {/* Shazam & Sing */}
          <div
            class={styles.settingsSection}
            data-tour="settings.karaoke-shazam"
          >
            <h3 class={styles.settingsSectionTitle}>Mercury Sing</h3>
            <div class={styles.settingsDivider} />

            <p class={styles.settingsDesc}>
              Every separated song can be fingerprinted so humming or singing it
              later finds the track in your library.
            </p>

            <div class={styles.settingsRow}>
              <label for="karaoke-auto-index">Index new songs</label>
              <label class={styles.settingsToggle}>
                <input
                  type="checkbox"
                  id="karaoke-auto-index"
                  checked={karaokeAutoIndexShazam()}
                  onChange={(e) => {
                    setKaraokeAutoIndexShazam(e.currentTarget.checked)
                  }}
                  data-testid="karaoke-auto-index-toggle"
                />
                <span class={styles.settingsSlider} />
              </label>
              <small>
                Fingerprint each song's vocal stem after separation. Off skips
                about a second of work per song and leaves new songs
                unsearchable by voice.
              </small>
            </div>

            <div class={styles.settingsRow}>
              <label for="karaoke-stem-denoise">Auto-denoise stems</label>
              <label class={styles.settingsToggle}>
                <input
                  type="checkbox"
                  id="karaoke-stem-denoise"
                  checked={karaokeStemDenoise()}
                  onChange={(e) => {
                    setKaraokeStemDenoise(e.currentTarget.checked)
                  }}
                  data-testid="stem-denoise-toggle"
                />
                <span class={styles.settingsSlider} />
              </label>
              <small>
                Clean the vocal stem before fingerprinting it. Helps on noisy
                separations; turn it off if clean stems are matching poorly.
              </small>
            </div>
          </div>

          {/* Key change */}
          <div class={styles.settingsSection} data-tour="settings.karaoke-key">
            <h3 class={styles.settingsSectionTitle}>Key Change</h3>
            <div class={styles.settingsDivider} />

            <p class={styles.settingsDesc}>
              The key control beside the playback speed moves a song up or down
              to suit your voice. The song keeps its speed.
            </p>

            <div class={styles.settingsRow}>
              <label for="karaoke-key-keep-drums">Leave drums unshifted</label>
              <label class={styles.settingsToggle}>
                <input
                  type="checkbox"
                  id="karaoke-key-keep-drums"
                  checked={karaokeKeyKeepDrums()}
                  onChange={(e) => {
                    setKaraokeKeyKeepDrums(e.currentTarget.checked)
                  }}
                  data-testid="karaoke-key-keep-drums-toggle"
                />
                <span class={styles.settingsSlider} />
              </label>
              <small>
                Drums have no key, and shifting them softens their attack. On
                keeps them crisp and in time; off shifts them with everything
                else.
              </small>
            </div>
          </div>
        </Show>

        <Show when={activeTab() === 'display'}>
          {PAGES_IN_LANGUAGES && <LanguageSetting />}

          <div class={styles.settingsSection}>
            <h3 class={styles.settingsSectionTitle}>{HIDE_CONTROLS.singing}</h3>
            <div class={styles.settingsDivider} />

            <div class={styles.settingsRow}>
              <label for="set-hide-controls-while-singing">
                {HIDE_CONTROLS.hideControls}
              </label>
              <label class={styles.settingsToggle}>
                <input
                  type="checkbox"
                  id="set-hide-controls-while-singing"
                  checked={hideControlsWhileSinging()}
                  onChange={(e) => {
                    setHideControlsWhileSinging(e.currentTarget.checked)
                  }}
                  data-testid="hide-controls-while-singing-toggle"
                />
                <span class={styles.settingsSlider} />
              </label>
            </div>
          </div>

          {/* Graphics quality — the escape hatch for a device the automatic
              detection reads wrong in either direction. */}
          <div class={styles.settingsSection}>
            <h3 class={styles.settingsSectionTitle}>Graphics Quality</h3>
            <div class={styles.settingsDivider} />

            <p class={styles.settingsDesc}>
              Blur, glow and animated backgrounds are the most expensive things
              this app draws. On a television or a low-power machine they also
              compete with audio playback, which is what makes a song stutter.
            </p>

            <div class={styles.settingsRow}>
              <label for="performance-mode">Quality</label>
              <SafeSelect
                value={performanceMode()}
                onChange={(e) => {
                  setPerformanceMode(e.target.value as PerformanceMode)
                  refreshDeviceTierAttributes()
                }}
                id="performance-mode"
                data-testid="performance-mode-select"
              >
                <For each={PERFORMANCE_MODES}>
                  {(mode) => (
                    <option value={mode}>
                      {PERFORMANCE_MODE_LABELS[mode]}
                    </option>
                  )}
                </For>
              </SafeSelect>
              <small>
                {PERFORMANCE_MODE_DESCRIPTIONS[performanceMode()]}
                {performanceMode() === 'auto'
                  ? ` Detected: ${deviceClass()}, running at ${deviceTier()} quality.`
                  : ''}
              </small>
            </div>
          </div>

          {/* Instrument rooms — the other half of the first-visit door in
              features/instrument-room. Whatever was chosen there (or never
              chosen) is changed here, including going back to being asked. */}
          <div class={styles.settingsSection}>
            <h3 class={styles.settingsSectionTitle}>Instrument Rooms</h3>
            <div class={styles.settingsDivider} />

            <p class={styles.settingsDesc}>
              Piano and Guitar each have two rooms: the lit standalone Night
              page, and the in-app workspace with the full set of tools. Choose
              which one the tab opens. On a phone both always open Night.
            </p>

            <For each={ROOM_INSTRUMENTS}>
              {(instrument) => (
                <div class={styles.settingsRow}>
                  <label for={`room-choice-${instrument}`}>
                    {ROOM_LABEL[instrument]} tab opens
                  </label>
                  <SafeSelect
                    value={roomChoice(instrument)}
                    onChange={(e) => {
                      setRoomChoice(instrument, e.target.value as RoomChoice)
                    }}
                    id={`room-choice-${instrument}`}
                    data-testid={`room-choice-${instrument}`}
                  >
                    <option value="night">
                      {ROOM_LABEL[instrument]} Night
                    </option>
                    <option value="workspace">
                      {ROOM_LABEL[instrument]} workspace
                    </option>
                    <option value="ask">Ask me each time</option>
                  </SafeSelect>
                </div>
              )}
            </For>
          </div>

          {/* Appearance */}
          <div class={styles.settingsSection} data-tour="settings.appearance">
            <h3 class={styles.settingsSectionTitle}>Appearance</h3>
            <div class={styles.settingsDivider} />

            <p class={styles.settingsDesc}>
              Choose the application font. Changing this requires a reload.
            </p>
            <div class={styles.settingsRow}>
              <label for="font-select">Font Family</label>
              <SafeSelect
                value={fontFamily()}
                onChange={(e) => {
                  const newFont = e.target.value as FontFamily
                  if (newFont !== fontFamily()) {
                    setPendingFont(newFont)
                    setShowFontReloadConfirm(true)
                  }
                }}
                id="font-select"
              >
                <option value="inter">Inter (Clean & Modern)</option>
                <option value="outfit">Outfit (Creative)</option>
                <option value="plus-jakarta-sans">Plus Jakarta Sans</option>
                <option value="system">System Default</option>
              </SafeSelect>
            </div>
          </div>

          {/* Navigation (gestures) */}
          <div class={styles.settingsSection}>
            <h3 class={styles.settingsSectionTitle}>Navigation</h3>
            <div class={styles.settingsDivider} />

            <div class={styles.settingsRow}>
              <label for="set-swipe-nav">Swipe to change tabs</label>
              <label class={styles.settingsToggle}>
                <input
                  type="checkbox"
                  id="set-swipe-nav"
                  checked={swipeNavEnabled()}
                  onChange={(e) => {
                    setSwipeNavEnabled(e.currentTarget.checked)
                  }}
                />
                <span class={styles.settingsSlider} />
              </label>
              <small>
                Swipe left or right across the screen to move between tabs. Off
                by default so accidental swipes don't switch views — on a phone
                the bottom bar is the quick way to navigate.
              </small>
            </div>
          </div>

          {/* Visibility Toggles */}
          <div class={styles.settingsSection} data-tour="settings.visibility">
            <h3 class={styles.settingsSectionTitle}>Visibility</h3>
            <div class={styles.settingsDivider} />
            <p class={styles.settingsDesc}>Show or hide interface elements.</p>

            <div class={styles.settingsRow}>
              <label for="vis-gridlines">Grid Lines</label>
              <label class={styles.settingsToggle}>
                <input
                  type="checkbox"
                  id="vis-gridlines"
                  checked={gridLinesVisible()}
                  onChange={(e) => {
                    setGridLinesVisible(e.currentTarget.checked)
                  }}
                />
                <span class={styles.settingsSlider} />
              </label>
              <small>Show horizontal and vertical grid lines</small>
            </div>

            <div class={styles.settingsRow}>
              <label for="vis-sidebar-notes">Sidebar Note List</label>
              <label class={styles.settingsToggle}>
                <input
                  type="checkbox"
                  id="vis-sidebar-notes"
                  checked={showSidebarNoteList()}
                  onChange={(e) => {
                    setShowSidebarNoteList(e.currentTarget.checked)
                  }}
                />
                <span class={styles.settingsSlider} />
              </label>
              <small>
                Show the detailed note list in the Practice sidebar. Hidden by
                default for a cleaner playback layout.
              </small>
            </div>

            <div class={styles.settingsRow}>
              <label for="vis-playback-setup">Playback Setup</label>
              <label class={styles.settingsToggle}>
                <input
                  type="checkbox"
                  id="vis-playback-setup"
                  checked={showPlaybackSetupInfo()}
                  onChange={(e) => {
                    setShowPlaybackSetup(e.currentTarget.checked)
                  }}
                />
                <span class={styles.settingsSlider} />
              </label>
              <small>Show Playback setup component in sidebar</small>
            </div>

            <div class={styles.settingsRow}>
              <label for="vis-stats">Stats Panel</label>
              <label class={styles.settingsToggle}>
                <input
                  type="checkbox"
                  id="vis-stats"
                  checked={showStats()}
                  onChange={(e) => {
                    setShowStats(e.currentTarget.checked)
                  }}
                />
                <span class={styles.settingsSlider} />
              </label>
              <small>Show accuracy stats (Practice tab)</small>
            </div>

            <div class={styles.settingsRow}>
              <label for="vis-pitch-display">Pitch Display</label>
              <label class={styles.settingsToggle}>
                <input
                  type="checkbox"
                  id="vis-pitch-display"
                  checked={showPitchDisplay()}
                  onChange={(e) => {
                    setShowPitchDisplay(e.currentTarget.checked)
                  }}
                />
                <span class={styles.settingsSlider} />
              </label>
              <small>Show live pitch tracker (Practice tab)</small>
            </div>

            <div class={styles.settingsRow}>
              <label for="vis-mascot">Mascot</label>
              <label class={styles.settingsToggle}>
                <input
                  type="checkbox"
                  id="vis-mascot"
                  checked={showMascot()}
                  onChange={(e) => {
                    setShowMascot(e.currentTarget.checked)
                  }}
                />
                <span class={styles.settingsSlider} />
              </label>
              <small>Show Merc, the mascot (Practice tab)</small>
            </div>

            <div class={styles.settingsRow}>
              <label for="vis-history">History Panel</label>
              <label class={styles.settingsToggle}>
                <input
                  type="checkbox"
                  id="vis-history"
                  checked={showHistoryPanel()}
                  onChange={(e) => {
                    setShowHistoryPanel(e.currentTarget.checked)
                  }}
                />
                <span class={styles.settingsSlider} />
              </label>
              <small>
                Show the live frequency / waveform history bars below the canvas
                (Practice tab). Off by default.
              </small>
            </div>

            <div class={styles.settingsRow}>
              <label for="vis-practice-result-popup">
                Practice Result Popup
              </label>
              <label class={styles.settingsToggle}>
                <input
                  type="checkbox"
                  id="vis-practice-result-popup"
                  checked={showPracticeResultPopup()}
                  onChange={(e) => {
                    setShowPracticeResultPopup(e.currentTarget.checked)
                  }}
                />
                <span class={styles.settingsSlider} />
              </label>
              <small>
                Show a score overlay after each practice run or session
                completes. When off, results are still recorded in history.
              </small>
            </div>

            <div class={styles.settingsRow}>
              <label for="vis-playback-ball">Jumping Ball (Playback)</label>
              <label class={styles.settingsToggle}>
                <input
                  type="checkbox"
                  id="vis-playback-ball"
                  checked={showPlaybackBall()}
                  onChange={(e) => {
                    const v = e.currentTarget.checked
                    setShowPlaybackBall(v)
                    if (!v && !showPlayhead()) setShowPlayhead(true)
                  }}
                />
                <span class={styles.settingsSlider} />
              </label>
              <small>
                Show the animated jumping ball during playback mode.
              </small>
            </div>

            <div class={styles.settingsRow}>
              <label for="vis-focus-ball">Jumping Ball (Focus Mode)</label>
              <label class={styles.settingsToggle}>
                <input
                  type="checkbox"
                  id="vis-focus-ball"
                  checked={showFocusBall()}
                  onChange={(e) => {
                    setShowFocusBall(e.currentTarget.checked)
                  }}
                />
                <span class={styles.settingsSlider} />
              </label>
              <small>
                Show the animated jumping ball during Focus mode. On by default.
              </small>
            </div>

            <div class={styles.settingsRow}>
              <label for="vis-playhead">Playhead</label>
              <label class={styles.settingsToggle}>
                <input
                  type="checkbox"
                  id="vis-playhead"
                  checked={showPlayhead()}
                  onChange={(e) => {
                    const v = e.currentTarget.checked
                    setShowPlayhead(v)
                    if (!v && !showPlaybackBall()) setShowPlaybackBall(true)
                  }}
                />
                <span class={styles.settingsSlider} />
              </label>
              <small>Show the vertical playhead line during playback</small>
            </div>

            <div class={styles.settingsRow}>
              <label>Theme</label>
              <ThemePicker />
              <small>
                Pick a color theme for the app, or let it follow your system
                setting or the time of day
              </small>
            </div>
          </div>

          {/* Visualization Section */}
          <div
            class={styles.settingsSection}
            data-tour="settings.visualization"
          >
            <h3 class={styles.settingsSectionTitle}>Visualization</h3>
            <div class={styles.settingsDivider} />
            <p class={styles.settingsDesc}>
              Enhance the practice experience with visual feedback effects.
            </p>

            <div class={styles.settingsRow}>
              <label for="vis-flame">Burning Notes</label>
              <label class={styles.settingsToggle}>
                <input
                  type="checkbox"
                  id="vis-flame"
                  checked={flameMode()}
                  onChange={(e) => {
                    setFlameMode(e.currentTarget.checked)
                  }}
                />
                <span class={styles.settingsSlider} />
              </label>
              <small>
                Animate the currently-playing note with a burning fire effect
                synced to playback.
              </small>
            </div>

            <div class={styles.settingsRow}>
              <label for="vis-color-code">Accuracy Color Coding</label>
              <label class={styles.settingsToggle}>
                <input
                  type="checkbox"
                  id="vis-color-code"
                  checked={colorCodeNotes()}
                  onChange={(e) => {
                    setColorCodeNotes(e.currentTarget.checked)
                  }}
                />
                <span class={styles.settingsSlider} />
              </label>
              <small>
                Color-code played notes based on pitch accuracy (Green: Perfect,
                Teal: Excellent, etc).
              </small>
            </div>

            <div class={styles.settingsRow}>
              <label for="vis-accuracy-pct">Show Accuracy Percentage</label>
              <label class={styles.settingsToggle}>
                <input
                  type="checkbox"
                  id="vis-accuracy-pct"
                  checked={showAccuracyPercent()}
                  onChange={(e) => {
                    setShowAccuracyPercent(e.currentTarget.checked)
                  }}
                />
                <span class={styles.settingsSlider} />
              </label>
              <small>
                Display a numeric accuracy percentage on each played note.
              </small>
            </div>

            {/*
            Character Sounds — when on, the playback instrument follows
            the guide character picked in the sidebar so each persona
            sounds different. When off, the user's manual instrument
            choice (set elsewhere via appStoreCore.instrument) wins.
            See EngineContext for the mapping.
          */}
            <div class={styles.settingsRow}>
              <label for="char-sounds">Character Sounds</label>
              <label class={styles.settingsToggle}>
                <input
                  type="checkbox"
                  id="char-sounds"
                  checked={characterSounds()}
                  onChange={(e) => {
                    setCharacterSounds(e.currentTarget.checked)
                  }}
                />
                <span class={styles.settingsSlider} />
              </label>
              <small>
                Play a different timbre per guide character (currently:{' '}
                <strong>
                  {CHARACTER_INFO[selectedCharacter()].displayName}
                </strong>
                ). Disable to use the instrument selected manually.
              </small>
            </div>
          </div>
        </Show>

        <Show when={activeTab() === 'singing'}>
          {/* Playback Speed Section */}
          <div class={styles.settingsSection}>
            <h3 class={styles.settingsSectionTitle}>Playback Speed</h3>
            <div class={styles.settingsDivider} />
            <p class={styles.settingsDesc}>
              Adjust the playback speed of the practice melody.
            </p>

            <div class={styles.settingsRow}>
              <label for="playback-speed">Speed</label>
              <input
                type="range"
                id="playback-speed"
                min="25"
                max="200"
                step="25"
                value={Math.round(playbackSpeed() * 100)}
                onInput={(e) => {
                  setPlaybackSpeed(parseInt(e.currentTarget.value) / 100)
                }}
              />
              <span class={styles.settingsVal}>
                {playbackSpeed().toFixed(2)} x
              </span>
              <small>0.25 x = slowest, 2.0 x = fastest</small>
            </div>
          </div>

          {/* Reverb Section */}
          <div class={styles.settingsSection}>
            <h3 class={styles.settingsSectionTitle}>Reverb</h3>
            <div class={styles.settingsDivider} />
            <p class={styles.settingsDesc}>
              Add reverb (echo) to the practice playback for a richer sound.
            </p>

            <div class={styles.settingsRow}>
              <label for="reverb-type">Type</label>
              <SafeSelect
                id="reverb-type"
                value={reverbConfig().type}
                onChange={(e) => {
                  setReverbType(
                    e.currentTarget.value as
                      | 'off'
                      | 'room'
                      | 'hall'
                      | 'cathedral',
                  )
                }}
              >
                <option value="off">Off</option>
                <option value="room">Room</option>
                <option value="hall">Hall</option>
                <option value="cathedral">Cathedral</option>
              </SafeSelect>
            </div>

            <div class={styles.settingsRow}>
              <label for="reverb-wetness">Wet Mix</label>
              <input
                type="range"
                id="reverb-wetness"
                min="0"
                max="100"
                step="5"
                value={reverbConfig().wetness}
                onInput={(e) => {
                  setReverbWetness(parseInt(e.currentTarget.value))
                }}
              />
              <span class={styles.settingsVal}>{reverbConfig().wetness} %</span>
              <small>How much reverb vs dry signal</small>
            </div>
          </div>
        </Show>

        <Show when={activeTab() === 'display'}>
          {/* Keyboard Shortcuts Section */}
          <div class={styles.settingsSection} data-tour="settings.shortcuts">
            <h3 class={styles.settingsSectionTitle}>Keyboard Shortcuts</h3>
            <div class={styles.settingsDivider} />
            <p class={styles.settingsDesc}>
              Global shortcuts active when not typing in a text field.
            </p>
            <div class={styles.keymapTable}>
              <div class={[styles.keymapRow, styles.keymapHeader].join(' ')}>
                <span>Key</span>
                <span>Action</span>
              </div>
              <div class={styles.keymapRow}>
                <kbd>Space</kbd>
                <span>Play / Pause / Resume (focus mode)</span>
              </div>
              <div class={styles.keymapRow}>
                <kbd>Esc</kbd>
                <span>Exit focus mode / Stop playback</span>
              </div>
              <div class={styles.keymapRow}>
                <kbd>Home</kbd>
                <span>Go to beginning</span>
              </div>
              <div class={styles.keymapRow}>
                <kbd>R</kbd>
                <span>Toggle Repeat mode</span>
              </div>
              <div class={styles.keymapRow}>
                <kbd>P</kbd>
                <span>Toggle Practice mode</span>
              </div>
              <div class={styles.keymapRow}>
                <kbd>O</kbd>
                <span>Toggle Once mode</span>
              </div>
              <div class={styles.keymapRow}>
                <kbd>↑</kbd>
                <span>Increase playback speed</span>
              </div>
              <div class={styles.keymapRow}>
                <kbd>↓</kbd>
                <span>Decrease playback speed</span>
              </div>
            </div>
          </div>
        </Show>

        <Show when={activeTab() === 'account'}>
          {/* Install as an app — the section disappears entirely when there is
              nothing to offer (already installed, or a browser with no install
              path), so it never advertises something that cannot happen. */}
          <Show when={canOfferInstall()}>
            <div
              class={styles.settingsSection}
              data-testid="install-app-section"
            >
              <h3 class={styles.settingsSectionTitle}>Install as an app</h3>
              <div class={styles.settingsDivider} />
              <p class={styles.settingsDesc}>
                Add MercuryPitch to your home screen. It opens in its own
                window, without browser chrome, and keeps working when the
                connection drops.
              </p>
              <InstallAppButton variant="panel" />
            </div>
          </Show>

          {/* Danger Zone Section */}
          <div
            class={[styles.settingsSection, styles.settingsDangerZone].join(
              ' ',
            )}
          >
            {/* Collapsed by default: these are the two buttons in the app
                that can destroy data, and nobody needs them within reach on a
                routine visit to Settings. */}
            <h3 class={styles.settingsSectionTitle}>
              <button
                type="button"
                class={styles.dangerZoneToggle}
                data-testid="danger-zone-toggle"
                aria-expanded={dangerOpen()}
                onClick={() => setDangerOpen(!dangerOpen())}
              >
                <span>Danger Zone</span>
                <svg
                  viewBox="0 0 24 24"
                  width="16"
                  height="16"
                  aria-hidden="true"
                >
                  <path
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="M9 6l6 6-6 6"
                  />
                </svg>
              </button>
            </h3>
            <Show when={dangerOpen()}>
              <div
                class={[styles.settingsDivider, styles.dangerDivider].join(' ')}
              />
              <p class={styles.settingsDesc}>
                Irreversible actions that affect all your data.
              </p>
            </Show>

            <Show when={dangerOpen()}>
              {/* Clear only karaoke / vocal-separation data — keeps melodies,
                  practice history, and settings intact. */}
              <div class={[styles.settingsRow, styles.dangerRow].join(' ')}>
                <div class={styles.dangerContent}>
                  <label class={styles.dangerLabel}>
                    Clear Karaoke &amp; Vocal Separation Data
                  </label>
                  <small class={styles.dangerDesc}>
                    Delete all separated songs, stems, lyrics, and karaoke
                    playlists. Your melodies, practice history, and settings are
                    kept.
                  </small>
                </div>
                <button
                  class={styles.dangerBtn}
                  data-testid="danger-clear-uvr-btn"
                  onClick={() => setPendingDanger('karaoke')}
                >
                  Clear
                </button>
              </div>

              {/* Settings only — the on-device database and the sign-in
                  survive, so the karaoke library and melodies stay put. */}
              <div class={[styles.settingsRow, styles.dangerRow].join(' ')}>
                <div class={styles.dangerContent}>
                  <label class={styles.dangerLabel}>
                    Clear Settings &amp; Practice History
                  </label>
                  <small class={styles.dangerDesc}>
                    Reset every setting and clear practice history, scores,
                    voiceprints, lesson progress, practice plan, custom scales,
                    annotations, and unfinished lyric timings on this device.
                    Separated songs, melodies, piano projects, and your sign-in
                    are kept.
                  </small>
                </div>
                <button
                  class={styles.dangerBtn}
                  data-testid="danger-clear-settings-btn"
                  onClick={() => setPendingDanger('settings')}
                >
                  Clear
                </button>
              </div>

              {/* The whole on-device database, and the cached models. Settings,
                  melodies and the sign-in stay, for they are not in it. */}
              <div class={[styles.settingsRow, styles.dangerRow].join(' ')}>
                <div class={styles.dangerContent}>
                  <label class={styles.dangerLabel}>
                    Delete Stored Songs &amp; Database
                  </label>
                  <small class={styles.dangerDesc}>
                    Delete this device&apos;s database: separated songs with
                    their stems and lyrics, karaoke playlists, Studio, piano,
                    and drum projects, guitar recordings, every take kept in
                    Hear Yourself and Zen, and cached models. Settings,
                    melodies, and your sign-in are kept.
                  </small>
                </div>
                <button
                  class={styles.dangerBtn}
                  data-testid="danger-clear-db-btn"
                  onClick={() => setPendingDanger('database')}
                >
                  Delete
                </button>
              </div>

              <div class={[styles.settingsRow, styles.dangerRow].join(' ')}>
                <div class={styles.dangerContent}>
                  <label class={styles.dangerLabel}>
                    Reset to Factory Defaults
                  </label>
                  <small class={styles.dangerDesc}>
                    Erase everything stored on this device — melodies, sessions,
                    karaoke files, settings, sign-in, and cached app files — and
                    reload the app with factory defaults.
                  </small>
                </div>
                <button
                  class={styles.dangerBtn}
                  data-testid="danger-reset-btn"
                  onClick={() => setPendingDanger('factory')}
                >
                  Reset
                </button>
              </div>

              {/* Server-side erasure last — the only row here that reaches
                  beyond this device. Renders only when a server identity
                  exists (the row gates itself). */}
              <DeleteAccountRow />
            </Show>

            {/* One confirm box for every danger action. While a scoped
                reset runs it turns into a progress view — deleting a stem
                library takes real time, and a silent await is
                indistinguishable from the hang it used to be. */}
            <Show when={pendingDanger()} keyed>
              {(action) => (
                <div class={styles.dangerConfirmOverlay} data-confirm-open>
                  <div
                    class={styles.dangerConfirmBox}
                    data-testid={DANGER_ACTIONS[action].boxTestId}
                  >
                    <h4 class={styles.dangerConfirmTitle}>
                      {DANGER_ACTIONS[action].title}
                    </h4>
                    <Show
                      when={resetProgress()}
                      fallback={
                        <>
                          <p class={styles.dangerConfirmText}>
                            {dangerText(action)}
                          </p>
                          <div class={styles.dangerConfirmActions}>
                            <button
                              class={styles.dangerBtnSecondary}
                              data-testid={DANGER_ACTIONS[action].cancelTestId}
                              onClick={() => setPendingDanger(null)}
                            >
                              Cancel
                            </button>
                            <button
                              class={styles.dangerBtnPrimary}
                              data-testid={DANGER_ACTIONS[action].confirmTestId}
                              onClick={confirmDanger}
                            >
                              {DANGER_ACTIONS[action].confirmLabel}
                            </button>
                          </div>
                        </>
                      }
                    >
                      {(progress) => (
                        <div data-testid="danger-reset-progress">
                          <p class={styles.dangerConfirmText}>
                            {progress().label}
                          </p>
                          <div
                            class={styles.dangerProgressTrack}
                            role="progressbar"
                            aria-valuemin={0}
                            aria-valuemax={progress().total}
                            aria-valuenow={progress().index}
                          >
                            <div
                              class={styles.dangerProgressFill}
                              style={{
                                width: `${Math.round(((progress().index + 1) / progress().total) * 100)}%`,
                              }}
                            />
                          </div>
                          <Show when={resetBlocked()}>
                            <p
                              class={styles.dangerBlockedHint}
                              data-testid="danger-reset-blocked"
                            >
                              Waiting for other MercuryPitch tabs to close —
                              this finishes as soon as the app is open only
                              here.
                            </p>
                          </Show>
                        </div>
                      )}
                    </Show>
                  </div>
                </div>
              )}
            </Show>
          </div>

          {/* Developer Tools Section */}
          <Show when={IS_DEV}>
            {testCrash() &&
              (() => {
                throw new Error('Dev mode injected render crash')
              })()}
            <div
              class={[styles.settingsSection, styles.settingsDangerZone].join(
                ' ',
              )}
            >
              <h3
                class={styles.settingsSectionTitle}
                style="color: var(--yellow);"
              >
                Developer Tools
              </h3>
              <div
                class={styles.settingsDivider}
                style="background: linear-gradient(90deg, var(--yellow), transparent);"
              />
              <p class={styles.settingsDesc}>
                Development-only tools for debugging.
              </p>

              <div class={[styles.settingsRow, styles.dangerRow].join(' ')}>
                <div class={styles.dangerContent}>
                  <label
                    class={styles.dangerLabel}
                    style="color: var(--yellow);"
                  >
                    Test Crash Screen
                  </label>
                  <small class={styles.dangerDesc}>
                    Inject a rendering error to test the global CrashModal
                    boundary.
                  </small>
                </div>
                <button
                  class={styles.dangerBtn}
                  style="background: rgba(220, 160, 0, 0.1); color: var(--yellow); border-color: var(--yellow);"
                  onClick={() => setTestCrash(true)}
                >
                  Trigger Crash
                </button>
              </div>

              <div class={[styles.settingsRow, styles.dangerRow].join(' ')}>
                <div class={styles.dangerContent}>
                  <label
                    class={styles.dangerLabel}
                    style="color: var(--yellow);"
                  >
                    Developer Console Log
                  </label>
                  <small class={styles.dangerDesc}>
                    Toggle the visibility of the developer console log to
                    intercept and view errors/warnings on mobile.
                  </small>
                </div>
                <label class={styles.settingsToggle}>
                  <input
                    type="checkbox"
                    checked={showConsoleLog()}
                    onChange={() => {
                      toggleConsoleLog()
                      // Mount the floating panel on the press that turns it
                      // on, rather than at the next page load. The entries
                      // only read the flag at boot (see developer-console-arming
                      // — a room cannot reach this switch). The native build
                      // folds this panel out, and its Vite config drops
                      // FloatingConsole with it (FLOATING_CONSOLE in
                      // apps/mercurypitch/vite.config.ts).
                      if (showConsoleLog()) setupDeveloperConsole()
                    }}
                  />
                  <span class={styles.settingsSlider}></span>
                </label>
              </div>

              <Show when={showConsoleLog()}>
                <ConsoleLog />
              </Show>
            </div>
          </Show>

          {/* About Section */}
          <div class={styles.settingsSection} data-tour="settings.about">
            <h3 class={styles.settingsSectionTitle}>About MercuryPitch</h3>
            <div class={styles.settingsDivider} />
            <div class={styles.aboutContent}>
              <div class={styles.aboutLogo}>
                <svg viewBox="0 0 64 64" width="44" height="44">
                  <defs>
                    <linearGradient id="mpAboutOrb" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0" stop-color="#58a6ff" />
                      <stop offset="0.52" stop-color="#2dd4bf" />
                      <stop offset="1" stop-color="#bc8cff" />
                    </linearGradient>
                  </defs>
                  <circle cx="32" cy="32" r="30" fill="url(#mpAboutOrb)" />
                  <path
                    d="M12 35C18.5 20 26 20 32 32S45.5 44 52 29"
                    fill="none"
                    stroke="#0b0e14"
                    stroke-width="4.6"
                    stroke-linecap="round"
                  />
                </svg>
              </div>
              <p class={styles.aboutName} data-testid="about-name">
                MercuryPitch
              </p>
              <div style="display: flex; align-items: center; justify-content: center; gap: 0.5rem; margin-bottom: 1rem;">
                <p
                  class={styles.aboutVersion}
                  style="margin: 0;"
                  data-testid="about-version"
                >
                  v{APP_VERSION}-{COMMIT_SHA}
                </p>
                <Show when={IS_DEV}>
                  <span
                    class={[styles.featurePill, styles.pillDetection].join(' ')}
                    style="padding: 2px 6px; font-size: 0.7rem; font-weight: bold; background: var(--purple); color: white; border-radius: 4px; display: inline-flex; align-items: center;"
                  >
                    DEV
                  </span>
                </Show>
              </div>
              {/* No release notes in the store binary -- the store listing
                  says what changed there. See ChangelogModalSlot. */}
              <Show when={HAS_CHANGELOG}>
                <button
                  class={styles.whatsNewBtn}
                  data-testid="whats-new-btn"
                  onClick={() => setShowChangelog(true)}
                >
                  <svg viewBox="0 0 24 24" width="14" height="14">
                    <path
                      fill="currentColor"
                      d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"
                    />
                  </svg>
                  What's New
                </button>
              </Show>
              <p
                class={styles.aboutDesc}
                data-testid="about-desc"
                style="user-select: none; -webkit-user-select: none;"
              >
                Master your voice with MercuryPitch. Compose melodies, extract
                stems from any song, or jam in real-time. Practice with instant
                visual feedback and powerful vocal analysis tools.
              </p>
              <div class={styles.aboutFeatures} data-testid="about-features">
                <span
                  class={[styles.featurePill, styles.pillDetection].join(' ')}
                >
                  <svg viewBox="0 0 24 24" width="14" height="14">
                    <path
                      fill="currentColor"
                      d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zM17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"
                    />
                  </svg>
                  Real-time pitch detection
                </span>
                <span class={[styles.featurePill, styles.pillEditor].join(' ')}>
                  <svg viewBox="0 0 24 24" width="14" height="14">
                    <path
                      fill="currentColor"
                      d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"
                    />
                  </svg>
                  Piano roll editor
                </span>
                <span class={[styles.featurePill, styles.pillJam].join(' ')}>
                  <svg viewBox="0 0 24 24" width="14" height="14">
                    <path
                      fill="currentColor"
                      d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"
                    />
                  </svg>
                  Live Jam Sessions
                </span>
                <span class={[styles.featurePill, styles.pillShazam].join(' ')}>
                  <svg viewBox="0 0 24 24" width="14" height="14">
                    <path
                      fill="currentColor"
                      d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"
                    />
                  </svg>
                  Mercury Sing
                </span>
                <span
                  class={[styles.featurePill, styles.pillKaraoke].join(' ')}
                >
                  <svg viewBox="0 0 24 24" width="14" height="14">
                    <path
                      fill="currentColor"
                      d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6zM10 19.5v-2h4v2h-4z"
                    />
                  </svg>
                  Karaoke Stems
                </span>
                <span class={[styles.featurePill, styles.pillVocal].join(' ')}>
                  <svg viewBox="0 0 24 24" width="14" height="14">
                    <path
                      fill="currentColor"
                      d="M3 22v-2h18v2H3zm6-5H5V5h4v12zm6 0h-4v-7h4v7zm6 0h-4V9h4v8z"
                    />
                  </svg>
                  Vocal Analysis
                </span>
              </div>
              <ChangelogModalSlot
                open={showChangelog()}
                onClose={() => setShowChangelog(false)}
              />
              <p class={styles.aboutCredits}>
                Vocal Pitch Practice — Redefined.
              </p>
              <div class={styles.aboutLinks}>
                <a
                  href={WEBSITE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  class={styles.aboutLink}
                  data-testid="about-website-link"
                >
                  <svg viewBox="0 0 24 24" width="16" height="16">
                    <path
                      fill="currentColor"
                      d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"
                    />
                  </svg>
                  Website
                </a>
                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  class={styles.aboutLink}
                  data-testid="about-link"
                >
                  <svg viewBox="0 0 24 24" width="16" height="16">
                    <path
                      fill="currentColor"
                      d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"
                    />
                  </svg>
                  View on GitHub
                </a>
                {/* It answers the question the privacy notice raises: how to
                    have all of it erased, even without the app. */}
                <a
                  href={DELETE_ACCOUNT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  class={styles.aboutLink}
                  data-testid="about-delete-account-link"
                >
                  <svg viewBox="0 0 24 24" width="16" height="16">
                    <path
                      fill="currentColor"
                      d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"
                    />
                  </svg>
                  Account deletion
                </a>
              </div>
              <LegalLinks class={styles.aboutLegal} />
              {/* PeerPush lists MercuryPitch, and the listing links back here.
                  Their own badge image, at the width their snippet asks for,
                  on its own line: dropped into the row above it would be four
                  times the size of every pill beside it. */}
              <a
                href="https://peerpush.com/p/mercurypitch"
                target="_blank"
                rel="noopener noreferrer"
                class={styles.directoryBadge}
                data-testid="about-peerpush-link"
                title="MercuryPitch on PeerPush"
              >
                <img
                  src="https://peerpush.com/p/mercurypitch/badge.png"
                  alt="MercuryPitch on PeerPush"
                  width="230"
                  height="65"
                  loading="lazy"
                  decoding="async"
                />
              </a>
            </div>
          </div>
        </Show>
      </div>

      {/* Modals live at the panel root: their trigger buttons sit on the
          Practice sub-tab, so mounting them inside a tab-gated section
          (as before) made the buttons silently no-op on other tabs. */}
      <Show when={showVoiceDetector()}>
        <VoiceTypeDetectorModal onClose={() => setShowVoiceDetector(false)} />
      </Show>
      <Show when={showRangeTest()}>
        <VoiceRangeTestModal onClose={() => setShowRangeTest(false)} />
      </Show>
      {/* Font Reload Confirmation Modal — triggered from the font picker
          on the Display tab, so it must render regardless of which subtab is
          active. It used to live inside the account tab and never showed. */}
      <Show when={showFontReloadConfirm()}>
        <div class={styles.dangerConfirmOverlay}>
          <div class={styles.dangerConfirmBox} role="dialog" aria-modal="true">
            <h4 class={styles.dangerConfirmTitle}>Reload Required</h4>
            <p class={styles.dangerConfirmText}>
              Changing the font requires a page reload so the pitch canvases can
              redraw correctly. Do you want to reload now?
            </p>
            <div class={styles.dangerConfirmActions}>
              <button
                class={styles.dangerBtnSecondary}
                onClick={() => setShowFontReloadConfirm(false)}
              >
                Cancel
              </button>
              <button
                class={styles.dangerBtnPrimary}
                onClick={() => {
                  const pf = pendingFont()
                  if (pf) {
                    setFontFamily(pf)
                    window.location.reload()
                  }
                }}
              >
                Yes, Reload
              </button>
            </div>
          </div>
        </div>
      </Show>
    </div>
  )
}
