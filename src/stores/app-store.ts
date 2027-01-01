// ============================================================
// App Store — audio-engine singleton, key/scale, and ALL guided-tour content
// ============================================================
//
// Two unrelated things share this file for historical reasons:
//
//   1. Global musical context (key, scale, instrument) and the lazily
//      constructed AudioEngine singleton -- `initAudioEngine()` is the only
//      sanctioned way to get it.
//   2. Every guided tour in the app: WALKTHROUGH_STEPS, PAGE_TOURS,
//      PAGE_TOUR_CATALOG, GUIDE_SECTIONS.
//
// Tour steps address the DOM by `targetSelector`, so renaming a `data-tour`
// hook or restructuring a control bar breaks a tour with no type error. After
// editing tours, verify the affected selectors still resolve; the full
// `pnpm test:tours` walk is a release gate, not a per-change gate (20+ min).
//
// This file re-exports all of ./uvr-store, so importing from '@/stores' pulls
// that in too. Prefer importing the specific store module directly.

import { createSignal, untrack } from 'solid-js'
import type { FeatureFlag } from '@/db'
import { getDb } from '@/db'
import { isTabAvailable, TAB_ANALYSIS, TAB_CHALLENGES, TAB_COMMUNITY, TAB_COMPOSE, TAB_EAR_LAB, TAB_EXERCISES, TAB_GUITAR, TAB_HOME, TAB_JAM, TAB_KARAOKE, TAB_LEADERBOARD, TAB_PATH, TAB_PIANO, TAB_PROGRESS, TAB_SETTINGS, TAB_SINGING, TAB_STUDIO_NIGHT, } from '@/features/tabs/constants'
import type { InstrumentType } from '@/lib/audio-engine'
import { AudioEngine } from '@/lib/audio-engine'
import { IS_DEV } from '@/lib/defaults'
import { GLASSWORKS_LISTED } from '@/lib/glassworks-listing'
import { trackTour } from '@/lib/guide-funnel'
import { jamPhoneLayout } from '@/lib/jam/jam-phone-layout'
import { jamRoomIsOpen } from '@/lib/jam/jam-room-presence'
import { keyNameFor } from '@/lib/key-names'
import { CAN_TAKE_PAYMENT, IS_NATIVE_BUILD } from '@/lib/native-build'
import { splitsHere } from '@/lib/splits-here'
import { STUDIO_LIBRARY_TOUR_STEPS, studioTourSteps } from '@/lib/studio-tour'
import { tabName } from '@/lib/tab-names'
import type { TourKey } from '@/lib/tour-ids'
import type { TourSettingName } from '@/lib/tour-screen'
import { startWhenClear } from '@/lib/tour-screen'
import { isNarrow, isPhoneStage } from '@/lib/use-viewport'
import { getCompletedCount, getRemainingWalkthroughs, } from '@/stores/walkthrough-store'
import type { ActiveTab } from './ui-store'
import { activeTab } from './ui-store'

// ── Key / Scale / Presets ──────────────────────────────────

// The key is stored as its do's name was last written (a picker's choice, a
// melody's own, a share link's), and read as the twelve keys of the scale
// type name that pitch (lib/key-names.ts): an old melody's "A#" reads "Bb",
// and a do picked under a major scale reads from the minor list once the
// scale is minor, "Ab" as "G#". So every reader gets one of twelve names.
const [storedKeyName, setKeyName] = createSignal<string>('C')
export { setKeyName }
export const [scaleType, setScaleType] = createSignal<string>('major')
export const keyName = (): string => keyNameFor(storedKeyName(), scaleType())
export const [instrument, setInstrument] = createSignal<InstrumentType>('sine')

export type { InstrumentType } from '@/lib/audio-engine'

// ── UVR (settings + sessions) — extracted to uvr-store ─────────
// Re-exported for back-compat: UvrPanel and friends keep importing from
// app-store; standalone entries import uvr-store directly and skip this
// module entirely.

export * from './uvr-store'

// ── Audio Engine (single instance) ─────────────────────────────

let _audioEngineInstance: AudioEngine | null = null

export async function initAudioEngine(): Promise<AudioEngine> {
  if (_audioEngineInstance != null) {
    return _audioEngineInstance
  }

  _audioEngineInstance = new AudioEngine()
  return _audioEngineInstance
}

// ── Walkthrough Tutorial (GH #140, GH #199) ────────────────────
export interface WalkthroughStep {
  title: string
  targetSelector: string
  description: string
  placement?: 'top' | 'bottom' | 'left' | 'right'
  /** Section this step belongs to (for grouping/skipping) */
  section?: string
  /** If set, switch to this tab before showing the step */
  requiredTab?: ActiveTab
  /**
   * Selectors to click, in order, to reveal the target before highlighting it —
   * e.g. switch a sub-tab, open a sub-view, expand a panel, open a dropdown.
   * Each is polled until present, clicked, then the next runs. Lets a single
   * tour walk through nested UI to reach any element seamlessly.
   */
  navigate?: string[]
  /**
   * Selector of a collapse toggle (with aria-expanded) to expand before the
   * step shows — e.g. the control-bar "more" toggle that hides BPM/volume.
   * Idempotent: only clicked when currently collapsed, and collapsed back when
   * the tour ends. Use this (not navigate) for stateful toggles so re-visiting
   * a step doesn't toggle the group shut.
   */
  reveal?: string
  /**
   * Ensure the (mobile, off-canvas) sidebar drawer is open for this step, so
   * sidebar-anchored targets are on-screen. No-op on desktop.
   */
  inSidebar?: boolean
  /**
   * Restrict a step to one layout. Omitted = every layout. 'desktop' steps
   * target chrome that only exists on the desk's layout (the control bar /
   * toolbar); 'mobile' steps walk the phone stages instead. Filtered at
   * tour-build time against the layout the screen shows, `isPhoneStage()`:
   * narrow, or a phone on its side, as the Singing tab and the header's
   * voice pill ask it. A target that changes at the width breakpoint alone
   * names that instead, 'narrow' or 'wide' against `isNarrow()`: the bottom
   * tab bar, the Guitar and Piano pages. A phone on its side wider than
   * 768 px has the phone stages and the top tab bar, so there the two
   * answers differ. The jam room's header folds its actions behind a menu
   * at its own width, 640 px (`jamPhoneLayout()`): 'jam-phone' or
   * 'jam-wide'. Between 641 and 768 px it is narrow and has the whole row.
   */
  viewport?: 'mobile' | 'desktop' | 'narrow' | 'wide' | 'jam-phone' | 'jam-wide'
  /**
   * A control some hosts leave out (the mixer's Open in Karaoke Night is
   * not drawn in the native app, the Karaoke room or Karaoke Night itself).
   * The step drops out of the tour when its target is not on the page as the
   * tour starts, rather than showing its words about nothing.
   */
  whenPresent?: boolean
  /**
   * How the page has to be set for the step: Compose's Piano Roll rather
   * than Sheet Music, Path's Ascent rather than the plain list. Set as the
   * step shows and put back the way the singer had it once the tour ends
   * (src/lib/tour-screen.ts). For a view a click reaches, `navigate` does
   * the same without putting it back.
   */
  screen?: readonly TourSettingName[]
}
export interface WalkthroughSection {
  id: string
  title: string
  description: string
}

/** Check if there are remaining walkthroughs (not yet completed) */
export function hasRemainingWalkthroughs(): boolean {
  const remaining = getRemainingWalkthroughs()
  return remaining.length > 0
}

/** Check how many walkthroughs are completed */
export function getCompletedWalkthroughCount(): number {
  return getCompletedCount()
}

export const GUIDE_SECTIONS: WalkthroughSection[] = [
  {
    id: 'practice',
    title: 'Singing',
    description: 'Mic, playback controls, pitch display, and scoring',
  },
  {
    id: 'toolbar',
    title: 'Toolbar',
    description: 'BPM, volume, play modes, and more',
  },
  {
    id: 'editor',
    title: 'Compose',
    description: 'Build and edit melodies note by note',
  },
  {
    id: 'effects',
    title: 'Effects & Slides',
    description: 'Create slides, vibrato, and note transitions',
  },
  {
    id: 'settings-general',
    title: 'Settings: General',
    description: 'Your account, sync, and resetting your data',
  },
  {
    id: 'settings-practice',
    title: 'Settings: Practice',
    description: 'Mic presets, pitch detection, accuracy bands, and sound',
  },
  {
    id: 'settings-display',
    title: 'Settings: Display & Controls',
    description: 'Theme, visibility, visual effects, and shortcuts',
  },
]

export const WALKTHROUGH_STEPS: WalkthroughStep[] = [
  // ── Practice Section ──
  {
    title: 'Welcome to Mercury Pitch',
    targetSelector: '#app-title',
    description:
      "Mercury Pitch helps you practice and improve your musical pitch. Let's take a quick tour of the main features!",
    placement: 'bottom',
    section: 'practice',
    requiredTab: TAB_SINGING,
  },
  {
    title: 'Learn & Guide',
    targetSelector: '[data-tour="singing.guides"]',
    description:
      'Come back any time: Learn opens read-along tutorials, Guide restarts these spotlight tours (including the one for voice control), and Tour appears on pages that have their own quick tour.',
    placement: 'right',
    section: 'practice',
    requiredTab: TAB_SINGING,
    inSidebar: true,
  },
  {
    title: 'Choose your character!',
    targetSelector: '#character-icons',
    description:
      'Connect with your inner singer by choosing what suits you best! With Character Sounds enabled in Settings, each one plays with its own instrument timbre.',
    placement: 'right',
    section: 'practice',
    requiredTab: TAB_SINGING,
    // Character picker lives in the sidebar — open the mobile drawer to reach
    // it, and expand the section if the user collapsed it earlier.
    inSidebar: true,
    reveal: '[data-collapsible="sidebar-character-open"]',
  },
  {
    title: 'Load a Melody',
    targetSelector: '[data-tour="singing.library"]',
    description:
      'Load a preset melody from the library, import a MIDI file (or drop one on the canvas: the status bar lets you pick which track to sing against while the rest play as karaoke backing), or record your own. Presets give you a great head start.',
    placement: 'right',
    section: 'practice',
    requiredTab: TAB_SINGING,
    inSidebar: true,
  },
  {
    title: 'Scale & Key',
    targetSelector: '[data-tour="singing.key-scale"]',
    description:
      'Pick your key, scale (major, minors, modes, pentatonic, blues…) and octave. The piano roll follows automatically, and Custom lets you build your own scale.',
    placement: 'right',
    section: 'practice',
    requiredTab: TAB_SINGING,
    inSidebar: true,
    reveal: '[data-collapsible="sidebar-playback-open"]',
  },
  {
    title: 'Mic & Sensitivity',
    targetSelector: '[data-tour="singing.mic-sensitivity"]',
    description:
      'Tune how the app hears you: adjust mic sensitivity by hand, or hit auto-calibrate and let it measure your room for you.',
    placement: 'right',
    section: 'practice',
    requiredTab: TAB_SINGING,
    inSidebar: true,
    reveal: '[data-collapsible="sidebar-mic-open"]',
  },
  {
    title: 'Daily Routine',
    targetSelector: '[data-tour="singing.daily-routine"]',
    description:
      'A guided warm-up → practice → cool-down plan for the day. Follow it to build a healthy, consistent singing habit.',
    placement: 'right',
    section: 'practice',
    requiredTab: TAB_SINGING,
    inSidebar: true,
  },
  {
    title: 'Your activity',
    targetSelector: '[data-tour="singing.activity"]',
    description:
      'Your streak calendar and practice heatmap live here: a quick glance shows how consistently you have been singing.',
    placement: 'right',
    section: 'practice',
    requiredTab: TAB_SINGING,
    inSidebar: true,
    reveal: '[data-collapsible="sidebar-activity-open"]',
  },
  {
    title: 'Quick display toggles',
    targetSelector: '[data-tour="singing.display"]',
    description:
      'Flip the canvas essentials without opening Settings: the jumping ball, playhead, grid lines, note list, stats and pitch display.',
    placement: 'right',
    section: 'practice',
    requiredTab: TAB_SINGING,
    inSidebar: true,
    reveal: '[data-collapsible="sidebar-display-open"]',
  },
  {
    title: 'Mic Button',
    targetSelector: '#btn-mic',
    description:
      'Tap to activate your microphone. The app detects your pitch in real time as you sing.',
    placement: 'bottom',
    section: 'practice',
    requiredTab: TAB_SINGING,
    viewport: 'desktop',
  },
  {
    title: 'Play / Pause / Stop',
    targetSelector: '[data-tour="transport.essential"]',
    description:
      'Play starts the backing track, Pause halts it temporarily, and Stop returns to the beginning.',
    placement: 'bottom',
    section: 'practice',
    requiredTab: TAB_SINGING,
    viewport: 'desktop',
  },
  {
    title: 'Practice Mode',
    targetSelector: '#practice-panel',
    description:
      'In Practice mode, play a melody and sing along. The app detects your pitch in real time and scores your accuracy.',
    placement: 'right',
    section: 'practice',
    requiredTab: TAB_SINGING,
    viewport: 'desktop',
  },

  // ── Mobile stage steps (phone-width Singing surface) ──
  {
    title: 'Your practice bar',
    targetSelector: '[data-tour="singing-transport"]',
    description:
      'Everything you need mid-practice sits here: tap the mic to let the app hear you, play/pause the melody, and switch between Once, Repeat and Session.',
    placement: 'top',
    section: 'practice',
    requiredTab: TAB_SINGING,
    viewport: 'mobile',
  },
  {
    title: 'Pick a song',
    targetSelector: '[data-tour="singing-songs"]',
    description:
      'Load a preset melody or import your own. The current song shows here, tap to change it.',
    placement: 'bottom',
    section: 'practice',
    requiredTab: TAB_SINGING,
    viewport: 'mobile',
  },
  {
    title: 'Move around',
    targetSelector: '[data-tour="mobile-tabbar"]',
    description:
      'Jump between Singing, Piano, Exercises and more from this bar. Tap More for everything else.',
    placement: 'top',
    section: 'practice',
    requiredTab: TAB_SINGING,
    // The bar at the foot is a narrow screen's (BottomTabBar): a phone on
    // its side wider than 768 px keeps the top bar, as a desk does.
    viewport: 'narrow',
  },

  // ── Toolbar Section (desktop) ──
  {
    title: 'BPM Control',
    targetSelector: '#bpm-input',
    description:
      'Adjust the tempo with the number input or slider. Faster or slower practice speeds suit different comfort levels.',
    placement: 'bottom',
    section: 'toolbar',
    requiredTab: TAB_SINGING,
    reveal: '[data-testid="singing-more-toggle"]',
    viewport: 'desktop',
  },
  {
    title: 'Volume',
    targetSelector: '#volume',
    description:
      'Balance the backing track against your voice: turn it down if it drowns out your singing.',
    placement: 'bottom',
    section: 'toolbar',
    requiredTab: TAB_SINGING,
    reveal: '[data-testid="singing-more-toggle"]',
    viewport: 'desktop',
  },
  {
    title: 'Playback Speed',
    targetSelector: '#speed-select',
    description:
      'Slow the melody down (to 0.25x) to nail difficult passages, then work back up to full speed.',
    placement: 'bottom',
    section: 'toolbar',
    requiredTab: TAB_SINGING,
    reveal: '[data-testid="singing-more-toggle"]',
    viewport: 'desktop',
  },
  {
    title: 'Play Modes: Once',
    targetSelector: '#btn-once',
    description:
      'Play the melody through a single time. A rest selector appears beside it so you can add breathing space between notes.',
    placement: 'bottom',
    section: 'toolbar',
    requiredTab: TAB_SINGING,
    viewport: 'desktop',
  },
  {
    title: 'Play Modes: Repeat',
    targetSelector: '#btn-repeat',
    description:
      'Loop the melody for a set number of cycles. The count appears next to the button when this mode is active.',
    placement: 'bottom',
    section: 'toolbar',
    requiredTab: TAB_SINGING,
    viewport: 'desktop',
  },
  {
    title: 'Play Modes: Session',
    targetSelector: '#btn-session',
    description:
      'Run your saved practice session in sequence. A sub-mode selector appears to order the notes: all, random, focus-errors, or reverse.',
    placement: 'bottom',
    section: 'toolbar',
    requiredTab: TAB_SINGING,
    viewport: 'desktop',
  },
  {
    title: 'Pre-count',
    targetSelector: '#btn-precount',
    description:
      'Get a few metronome beats before playback starts so you can find the tempo and take a breath first.',
    placement: 'bottom',
    section: 'toolbar',
    requiredTab: TAB_SINGING,
    viewport: 'desktop',
  },
  {
    title: 'Anchor tone',
    targetSelector: '#btn-anchor-tone',
    description:
      'Plays a short reference tone of the key before each run, helping you lock into the tonic before you sing.',
    placement: 'bottom',
    section: 'toolbar',
    requiredTab: TAB_SINGING,
    viewport: 'desktop',
  },
  {
    title: 'Metronome',
    targetSelector: '[data-testid="metronome-btn"]',
    description:
      'Add a click on every beat to keep your timing honest while you practice.',
    placement: 'bottom',
    section: 'toolbar',
    requiredTab: TAB_SINGING,
    viewport: 'desktop',
  },
  {
    title: 'Mic waveform',
    targetSelector: '[data-testid="wave-btn"]',
    description:
      'Show a live waveform of your microphone input, handy for checking that the app hears you clearly.',
    placement: 'bottom',
    section: 'toolbar',
    requiredTab: TAB_SINGING,
    viewport: 'desktop',
  },
  {
    title: 'Focus Mode',
    targetSelector: '[data-testid="focus-btn"]',
    description:
      'Strip the UI down to just the canvas and essentials for distraction-free practice. Press Esc to come back.',
    placement: 'bottom',
    section: 'toolbar',
    requiredTab: TAB_SINGING,
    viewport: 'desktop',
  },
  // Mobile: the toolbar's controls all live in one sheet.
  {
    title: 'Practice options',
    targetSelector: '[data-tour="singing-options"]',
    description:
      'Tempo, speed, key & scale, precount and the metronome all live in this sheet. Tap to open it any time.',
    placement: 'top',
    section: 'toolbar',
    requiredTab: TAB_SINGING,
    viewport: 'mobile',
  },

  // ── Editor Section ──
  {
    title: 'Compose tab',
    targetSelector: '[data-tour="compose.editor"]',
    description:
      'The Compose tab lets you build and modify melodies. Click to switch here to explore.',
    placement: 'bottom',
    section: 'editor',
    requiredTab: TAB_COMPOSE,
  },
  {
    title: 'Piano Roll',
    targetSelector: '[data-tour="compose.piano-roll"]',
    screen: ['compose.piano-roll'],
    description:
      'Click on the grid to add notes. Drag them to adjust pitch or timing. Right-click a note to delete it.',
    placement: 'bottom',
    section: 'editor',
    requiredTab: TAB_COMPOSE,
  },
  {
    title: 'Play the keys',
    targetSelector: '.roll-piano',
    screen: ['compose.piano-roll'],
    description:
      'The left keyboard is playable: press a key to hear its lane, or drag across keys for a glissando. In the Drums preset every key auditions its kit piece.',
    placement: 'right',
    section: 'editor',
    requiredTab: TAB_COMPOSE,
  },
  {
    title: 'Edit tools',
    targetSelector: '.roll-group[data-name="Edit"]',
    screen: ['compose.piano-roll'],
    description:
      'Three ways to touch the grid: Place adds notes, Erase removes them, and Select picks notes for moving, copying, or applying effects.',
    placement: 'bottom',
    section: 'editor',
    requiredTab: TAB_COMPOSE,
  },
  {
    title: 'Notes & rows',
    targetSelector: '.roll-group[data-name="Notes"]',
    screen: ['compose.piano-roll'],
    description:
      'Choose the note length you place, add or trim rows to widen the pitch range, and shift the whole melody up or down.',
    placement: 'bottom',
    section: 'editor',
    requiredTab: TAB_COMPOSE,
  },
  {
    title: 'Instrument',
    targetSelector: '.roll-group[data-name="Instrument"]',
    screen: ['compose.piano-roll'],
    description:
      'Pick the sound your melody plays back with, from clean synth tones to piano and beyond.',
    placement: 'bottom',
    section: 'editor',
    requiredTab: TAB_COMPOSE,
  },
  {
    title: 'Import & export',
    targetSelector: '.roll-group[data-name="I/O"]',
    screen: ['compose.piano-roll'],
    description:
      'Bring a MIDI file into the editor, export your melody as MIDI, or clear the grid and start fresh.',
    placement: 'bottom',
    section: 'editor',
    requiredTab: TAB_COMPOSE,
  },
  {
    title: 'Record to Piano Roll',
    targetSelector: '#record-btn',
    // The whole control bar moved into Compose's "more" drawer on a phone
    // when the header became one row, so the button is in the DOM but behind
    // a closed sheet. Same reveal as the preset toggle below; a no-op on
    // desktop, where the trigger does not exist.
    reveal: '[data-testid="compose-mobile-more"]',
    description:
      'Hit Record, sing into your mic, and your pitch gets captured as notes on the piano roll. When you stop, a review slider lets you keep it raw or clean it up.',
    placement: 'bottom',
    section: 'editor',
    requiredTab: TAB_COMPOSE,
  },
  {
    title: 'Editor Toolbar',
    targetSelector: '#key-select',
    description:
      'Change key, scale, BPM, and sensitivity directly from the editor toolbar before recording or editing.',
    placement: 'right',
    section: 'editor',
    requiredTab: TAB_COMPOSE,
    inSidebar: true,
    // Lives in the sidebar's collapsible "Playback Setup" section.
    reveal: '[data-collapsible="sidebar-playback-open"]',
  },
  {
    title: 'Sheet Music',
    targetSelector: '[data-testid="view-sheet-music"]',
    description:
      'See your melody as standard notation. A cursor follows playback, clicking a note seeks to it, and you can click the staff to add notes or right-click to remove them. Use Split to show the piano roll and sheet together.',
    placement: 'bottom',
    section: 'editor',
    requiredTab: TAB_COMPOSE,
  },
  {
    title: 'Session Editor',
    targetSelector: '[data-testid="view-session-editor"]',
    description:
      'Switch to the Session Editor to line up a whole practice session (several melodies in sequence) instead of a single tune.',
    placement: 'bottom',
    section: 'editor',
    requiredTab: TAB_COMPOSE,
  },
  {
    title: 'Share your melody',
    targetSelector: '[data-tour="compose.share"]',
    // Also in the control bar, so also behind the phone's "more" drawer.
    reveal: '[data-testid="compose-mobile-more"]',
    description:
      'Copy a shareable link to your melody: anyone who opens it can listen and load it straight into their own editor.',
    placement: 'bottom',
    section: 'editor',
    requiredTab: TAB_COMPOSE,
  },
  {
    title: 'Melody or Drums',
    targetSelector: '[data-tour="compose.kind"]',
    // On a phone the preset toggle lives in Compose's "more" drawer, so the
    // step has to open it before there is anything to point at. Harmless on
    // desktop, where the trigger does not exist and the toggle is already in
    // the toolbar.
    reveal: '[data-testid="compose-mobile-more"]',
    description:
      'Switch the editor preset: Melody gives you pitched note rows, while Drums swaps in a 12-lane General MIDI kit (kick, snare, hats, toms and cymbals) with synthesized drum sounds.',
    placement: 'bottom',
    section: 'editor',
    requiredTab: TAB_COMPOSE,
  },
  {
    title: 'Hover hints',
    targetSelector: '#roll-hint-toggle',
    screen: ['compose.piano-roll'],
    description:
      'With Hints on, hovering a placed note names it right at the cursor: the note, or the drum piece (with a preview hit while stopped). Toggle them here in the View group.',
    placement: 'bottom',
    section: 'editor',
    requiredTab: TAB_COMPOSE,
  },

  // ── Effects & Slides Section ──
  {
    title: 'Expressive effects',
    targetSelector: '.roll-group[data-name="Effects"]',
    screen: ['compose.piano-roll'],
    description:
      'Bring a melody to life with effects. The recipe is always the same: pick a note (or two) with the Select tool, then click an effect, or press its keyboard shortcut.',
    placement: 'bottom',
    section: 'effects',
    requiredTab: TAB_COMPOSE,
  },
  {
    title: 'Select notes first',
    targetSelector: '.roll-tool-btn[data-tool="select"]',
    screen: ['compose.piano-roll'],
    description:
      'Switch to the Select tool, click a note, and Shift+click a second one for two-note effects. The status bar always tells you how many notes the current effect needs.',
    placement: 'bottom',
    section: 'effects',
    requiredTab: TAB_COMPOSE,
  },
  {
    title: 'Slides',
    targetSelector: '#roll-action-slide-up',
    screen: ['compose.piano-roll'],
    description:
      'With two notes selected, Slide bends the pitch from one into the next, perfect for glides and scoops. Slide up or down with the S and Shift+S shortcuts.',
    placement: 'bottom',
    section: 'effects',
    requiredTab: TAB_COMPOSE,
  },
  {
    title: 'Ease in & out',
    targetSelector: '#roll-action-ease-in',
    screen: ['compose.piano-roll'],
    description:
      'Ease is a gentler glide that stays level at one end instead of sliding the whole way, a softer alternative to a slide. Shortcuts: E and Shift+E.',
    placement: 'bottom',
    section: 'effects',
    requiredTab: TAB_COMPOSE,
  },
  {
    title: 'Vibrato, tremolo & trill',
    targetSelector: '#roll-action-vibrato',
    screen: ['compose.piano-roll'],
    description:
      'These animate a single note: vibrato wavers the pitch, tremolo pulses the volume, and trill flutters between two pitches. After you apply one, a small popover lets you set its depth, rate or interval. Shortcuts: V, T and Shift+T.',
    placement: 'bottom',
    section: 'effects',
    requiredTab: TAB_COMPOSE,
  },
  {
    title: 'Staccato',
    targetSelector: '#roll-action-staccato',
    screen: ['compose.piano-roll'],
    description:
      'Staccato clips a note short for a crisp, detached feel. The popover controls just how short. Shortcut: Shift+K.',
    placement: 'bottom',
    section: 'effects',
    requiredTab: TAB_COMPOSE,
  },
  {
    title: 'Chords',
    targetSelector: '#roll-action-chord',
    screen: ['compose.piano-roll'],
    description:
      'Turn a single note into a full chord (power, major, minor, sus and more), then choose the type from the popover. Shortcut: C.',
    placement: 'bottom',
    section: 'effects',
    requiredTab: TAB_COMPOSE,
  },

  // ── Settings · General Section ──
  {
    title: 'The General tab',
    targetSelector: '#settings-panel',
    description:
      'Three of the tabs here have a short tour of their own: General, Practice, and Display & Controls. This one covers General: your account and data.',
    placement: 'bottom',
    section: 'settings-general',
    requiredTab: TAB_SETTINGS,
  },
  {
    title: 'Account & sync',
    targetSelector: '[data-tour="settings.account"]',
    description:
      'Sign in to keep your scores, progress, voiceprints and settings on every device you use. Melodies and song audio stay on this device. You can practice signed out too.',
    placement: 'bottom',
    section: 'settings-general',
    requiredTab: TAB_SETTINGS,
    navigate: ['[data-testid="settings-tab-account"]'],
  },
  {
    title: 'Your voice constellation',
    targetSelector: '[data-tour="settings.voice-constellation"]',
    description:
      'Your saved voiceprints keep your latest range, current twin and earlier matches together. Once you have one, Explore constellation opens the full map without changing your history.',
    placement: 'bottom',
    section: 'settings-general',
    requiredTab: TAB_SETTINGS,
    navigate: ['[data-testid="settings-tab-account"]'],
  },
  {
    title: 'Getting started, again',
    targetSelector: '[data-tour="settings.getting-started"]',
    description:
      'Reopen the welcome screen any time (voice-range setup, the tour and more), or jump to the Voice Mirror for a free 60-second voiceprint of your range.',
    placement: 'bottom',
    section: 'settings-general',
    requiredTab: TAB_SETTINGS,
    navigate: ['[data-testid="settings-tab-account"]'],
  },
  {
    title: 'App mode',
    targetSelector: '[data-tour="settings.app-mode"]',
    description:
      'Scope the app to what you practice (singing, guitar, or piano) and pick your interface: Advanced shows the whole app, Simple keeps only the practice tabs for a focused, distraction-free view.',
    placement: 'bottom',
    section: 'settings-general',
    requiredTab: TAB_SETTINGS,
    navigate: ['[data-testid="settings-tab-account"]'],
  },
  {
    title: 'Credits',
    targetSelector: '[data-tour="settings.credits"]',
    // "top up here" is only true where there is a top-up to reach; a build
    // that cannot take payment shows the same tab without the packs.
    description: `Credits pay for separating songs on the Cloud GPU. Everything that runs on your device is free. ${
      splitsHere() ? 'Pick where songs get separated, see' : 'See'
    } what each one costs${
      CAN_TAKE_PAYMENT
        ? ', check your balance and top up here.'
        : ' and check your balance here.'
    }`,
    placement: 'bottom',
    section: 'settings-general',
    requiredTab: TAB_SETTINGS,
    navigate: ['[data-testid="settings-tab-credits"]'],
  },
  {
    title: 'Karaoke preferences',
    targetSelector: '[data-tour="settings.karaoke-prep"]',
    description:
      'Everything the Karaoke tab honors lives here: where songs are separated (on this device, or the studio GPU for a credit), and whether Mercury Sing gets each new song ready to find.',
    placement: 'bottom',
    section: 'settings-general',
    requiredTab: TAB_SETTINGS,
    navigate: ['[data-testid="settings-tab-karaoke"]'],
  },
  {
    title: 'Reset & danger zone',
    targetSelector: '[data-testid="danger-reset-btn"]',
    description:
      'Clear just your karaoke data, or reset everything to factory defaults. Both ask you to confirm first, so nothing happens by accident.',
    placement: 'top',
    section: 'settings-general',
    requiredTab: TAB_SETTINGS,
    navigate: ['[data-testid="settings-tab-account"]'],
    // The Danger Zone ships collapsed, and its buttons are not in the DOM
    // until it opens — so the step has to expand it (and the engine collapses
    // it again afterwards) or it spotlights nothing.
    reveal: '[data-testid="danger-zone-toggle"]',
  },
  {
    title: 'About & What’s New',
    targetSelector: '[data-tour="settings.about"]',
    description:
      'Your app version lives here, along with the What’s New changelog and a quick map of everything Mercury Pitch can do.',
    placement: 'top',
    section: 'settings-general',
    requiredTab: TAB_SETTINGS,
    navigate: ['[data-testid="settings-tab-account"]'],
  },
  // ── Settings · Practice Section ──
  {
    title: 'Check your microphone',
    targetSelector: '[data-tour="settings.mic-check"]',
    description:
      'Start here on the Practice tab. Sing into the check and watch your notes land on their keys. It lists every connected input, marks the system default and the one Mercury Pitch is hearing, and logs whatever changes what it hears: a headset that just connected, a default that moved, an input your system paused.',
    placement: 'left',
    section: 'settings-practice',
    requiredTab: TAB_SETTINGS,
    // The Practice sub-tab; the panel defaults to General.
    navigate: ['[data-testid="settings-tab-singing"]'],
  },
  {
    title: 'How much of the room to ignore',
    targetSelector: '[data-tour="settings.room-slider"]',
    description:
      'Once the right microphone is in, drag between Quiet and Noisy until the meter shows your voice getting through and the room does not. The named rooms are still one tap away on the ticks.',
    placement: 'left',
    section: 'settings-practice',
    requiredTab: TAB_SETTINGS,
    navigate: ['[data-testid="settings-tab-singing"]'],
  },
  {
    title: 'Your voice range',
    targetSelector: '[data-tour="settings.voice-range"]',
    description:
      'Tell the app your natural range (soprano to bass), and new exercises start in a comfortable octave. Not sure? "Find my voice" listens and works it out for you.',
    placement: 'left',
    section: 'settings-practice',
    requiredTab: TAB_SETTINGS,
    navigate: ['[data-testid="settings-tab-singing"]'],
  },
  {
    title: 'Accuracy tier',
    targetSelector: '[data-tour="settings.tier"]',
    description:
      'Set your skill level: it decides how close to the target note (in cents) counts as a hit. Start friendly, tighten it as you improve.',
    placement: 'left',
    section: 'settings-practice',
    requiredTab: TAB_SETTINGS,
    navigate: ['[data-testid="settings-tab-singing"]'],
  },
  {
    title: 'Pitch algorithm',
    targetSelector: '[data-tour="settings.algorithm"]',
    description:
      'Two detection engines: YIN is the well-tested classic; MPM handles rich harmonics with fewer octave errors. MPM also unlocks a buffer-size choice: smaller is snappier, larger is steadier.',
    placement: 'left',
    section: 'settings-practice',
    requiredTab: TAB_SETTINGS,
    navigate: ['[data-testid="settings-tab-singing"]'],
  },
  {
    title: 'Microphone latency',
    targetSelector: '[data-tour="settings.mic-latency"]',
    description:
      'Every device takes a moment to play a sound and another to capture one, and over that gap your voice lands late against the reference. Measure it once (clicks out through the speakers, listened for coming back) and scoring lines the two up instead of blaming you for the delay. Each input keeps its own number.',
    placement: 'left',
    section: 'settings-practice',
    requiredTab: TAB_SETTINGS,
    navigate: ['[data-testid="settings-tab-singing"]'],
  },
  {
    title: 'Pitch detection',
    targetSelector: '#set-sensitivity',
    description:
      'Fine-tune how the app hears you: threshold and sensitivity control what counts as singing (lower sensitivity cuts false triggers in noisy rooms), while confidence and amplitude filter out uncertain readings.',
    placement: 'left',
    section: 'settings-practice',
    requiredTab: TAB_SETTINGS,
    navigate: ['[data-testid="settings-tab-singing"]'],
  },
  {
    title: 'Practice aids',
    targetSelector: '[data-tour="settings.practice-aids"]',
    description:
      'Tonic anchor plays a short reference tone before each run so you can lock into the key before you sing. Break reminders count your singing time, not your screen time, and prompt you to rest your voice after the interval you set here.',
    placement: 'left',
    section: 'settings-practice',
    requiredTab: TAB_SETTINGS,
    navigate: ['[data-testid="settings-tab-singing"]'],
  },
  {
    title: 'Accuracy bands',
    targetSelector: '#band-perfect',
    description:
      'Decide how many cents count as Perfect, Excellent, Good, and Okay. The live values panel below shows exactly what your current setup means. Tighten the bands as you improve.',
    placement: 'left',
    section: 'settings-practice',
    requiredTab: TAB_SETTINGS,
    navigate: ['[data-testid="settings-tab-singing"]'],
  },
  {
    title: 'Tone envelope (ADSR)',
    targetSelector: '[data-tour="settings.adsr"]',
    description:
      'Shape how each played note sounds: attack and decay for the start, sustain for the body, release for the tail. Softer envelopes feel more natural to sing along with.',
    placement: 'left',
    section: 'settings-practice',
    requiredTab: TAB_SETTINGS,
    navigate: ['[data-testid="settings-tab-singing"]'],
  },
  {
    title: 'Default speed',
    targetSelector: '#playback-speed',
    description:
      'Set the playback speed every practice session starts at: keep it below 1x while you learn a piece, then bring it back up.',
    placement: 'left',
    section: 'settings-practice',
    requiredTab: TAB_SETTINGS,
    navigate: ['[data-testid="settings-tab-singing"]'],
  },
  {
    title: 'Reverb',
    targetSelector: '#reverb-type',
    description:
      'Add room, hall, or cathedral reverb for a fuller playback sound, and control how much of it you hear with the wet mix.',
    placement: 'left',
    section: 'settings-practice',
    requiredTab: TAB_SETTINGS,
    navigate: ['[data-testid="settings-tab-singing"]'],
  },
  // ── Settings · Display & Controls Section ──
  {
    title: 'Appearance',
    targetSelector: '[data-tour="settings.appearance"]',
    description:
      'Pick the app font here on Display & Controls. A reload applies it everywhere.',
    placement: 'left',
    section: 'settings-display',
    requiredTab: TAB_SETTINGS,
    navigate: ['[data-testid="settings-tab-display"]'],
  },
  {
    title: 'Theme',
    targetSelector: '[data-tour="settings.theme"]',
    description:
      'Pick from nine color themes with live preview swatches. The whole app, canvases included, follows instantly. Or let it switch itself: System follows your device’s light/dark mode, Time of day swaps at 07:00 and 19:00, and you choose which preset each one uses. Picking a theme by hand always wins.',
    placement: 'left',
    section: 'settings-display',
    requiredTab: TAB_SETTINGS,
    navigate: ['[data-testid="settings-tab-display"]'],
  },
  {
    title: 'Show or hide panels',
    targetSelector: '[data-tour="settings.visibility"]',
    description:
      'Pick what stays on screen while you sing: the live pitch tracker (the green line), the stats panel, the jumping ball and playhead, the history bars. Hide whatever distracts you; most are off by default.',
    placement: 'left',
    section: 'settings-display',
    requiredTab: TAB_SETTINGS,
    navigate: ['[data-testid="settings-tab-display"]'],
  },
  {
    title: 'Visual effects',
    targetSelector: '[data-tour="settings.visualization"]',
    description:
      'Add flair to playback: color-code each note by accuracy, print a numeric accuracy %, set the active note on fire, and give every guide character its own instrument timbre.',
    placement: 'left',
    section: 'settings-display',
    requiredTab: TAB_SETTINGS,
    navigate: ['[data-testid="settings-tab-display"]'],
  },
  {
    title: 'Keyboard shortcuts',
    targetSelector: '[data-tour="settings.shortcuts"]',
    description:
      'Every global shortcut is listed here: Space to play/pause, Esc to stop, Home to jump to the start, and arrow keys for speed. They work anywhere except while you are typing in a field.',
    placement: 'top',
    section: 'settings-display',
    requiredTab: TAB_SETTINGS,
    navigate: ['[data-testid="settings-tab-display"]'],
  },
]

const WALKTHROUGH_KEY = 'pitchperfect_walkthrough_done'
const GUIDE_SECTIONS_KEY = 'pitchperfect_guide_sections'
export const [showSelection, setShowSelection] = createSignal(false)
export const [selectedWalkthrough, setSelectedWalkthrough] = createSignal<
  string | null
>(null)

/** Whether the WalkthroughModal (reading a specific chapter) is open */
export const [walkthroughModalOpen, setWalkthroughModalOpen] =
  createSignal(false)

/** Close the walkthrough chapter modal */
export function closeWalkthroughChapter(): void {
  setWalkthroughModalOpen(false)
  setSelectedWalkthrough(null)
}

/** Open a specific walkthrough chapter by ID (for hash-based deep linking) */
export function openWalkthroughChapter(chapterId: string): void {
  setSelectedWalkthrough(chapterId)
  setShowSelection(false)
  setWalkthroughModalOpen(true)
}

export const openLearningWalkthrough = () => {
  setShowSelection(true)
  setSelectedWalkthrough(null)
}
export const [walkthroughActive, setWalkthroughActive] = createSignal(false)
export const [walkthroughStep, setWalkthroughStep] = createSignal(0)

/** Loaded steps for the current tour (may be all or a subset) */
export const [tourSteps, setTourSteps] =
  createSignal<WalkthroughStep[]>(WALKTHROUGH_STEPS)

/** Which sections have been completed */
function loadGuideSections(): Record<string, boolean> {
  try {
    const stored = localStorage.getItem(GUIDE_SECTIONS_KEY)
    if (stored !== null) return JSON.parse(stored)
  } catch {
    /* */
  }
  return {}
}

function saveGuideSections(secs: Record<string, boolean>): void {
  try {
    localStorage.setItem(GUIDE_SECTIONS_KEY, JSON.stringify(secs))
  } catch {
    /* */
  }
}

export function isGuideSectionCompleted(sectionId: string): boolean {
  return loadGuideSections()[sectionId] || false
}

export function getIncompleteGuideSections(): WalkthroughSection[] {
  const completed = loadGuideSections()
  return GUIDE_SECTIONS.filter((s) => !completed[s.id])
}

function markGuideSectionCompleted(sectionId: string): void {
  const completed = loadGuideSections()
  completed[sectionId] = true
  saveGuideSections(completed)
}

/** Whether a step's layout is the one the screen shows (see
 *  WalkthroughStep.viewport). */
function showsLayout(viewport: WalkthroughStep['viewport']): boolean {
  switch (viewport) {
    case undefined:
      return true
    case 'mobile':
      return isPhoneStage()
    case 'desktop':
      return !isPhoneStage()
    case 'narrow':
      return isNarrow()
    case 'wide':
      return !isNarrow()
    case 'jam-phone':
      return jamPhoneLayout()
    case 'jam-wide':
      return !jamPhoneLayout()
  }
}

/** Drop steps that don't apply to the current layout (see WalkthroughStep
 *  .viewport). Evaluated once at tour-build time — a mid-tour rotation keeps
 *  the run it started with, which is fine for a guided walk. */
function forThisViewport(steps: WalkthroughStep[]): WalkthroughStep[] {
  return steps.filter((s) => showsLayout(s.viewport))
}

/** Build step list from given section IDs */
function buildStepsFromSections(sectionIds: string[]): WalkthroughStep[] {
  return forThisViewport(
    WALKTHROUGH_STEPS.filter((step) => sectionIds.includes(step.section ?? '')),
  )
}

/**
 * Start the full guide tour, or specific sections.
 *
 * Through `startTour` rather than writing the three signals itself, so the one
 * rule about whether this build runs spotlights at all is read here too — it
 * used to be the single launcher that went straight to the signals, and a
 * guard anywhere else would have missed it.
 */
export function startWalkthrough(sectionIds?: string[]): void {
  const sections = sectionIds ?? GUIDE_SECTIONS.map((s) => s.id)
  startTour(buildStepsFromSections(sections), 'guide')
}

// Focused "practice modes" tour for the Singing toolbar — distinct from the
// broader Toolbar tour. Launched from the "Understanding Practice Modes" Learn
// tutorial's "Take the tour" bridge.
export const PRACTICE_MODES_TOUR_STEPS: WalkthroughStep[] = [
  {
    title: 'Once',
    targetSelector: '#btn-once',
    description:
      'Play the melody through a single time, best for first learning and memorizing it.',
    placement: 'bottom',
    requiredTab: TAB_SINGING,
  },
  {
    title: 'Repeat',
    targetSelector: '#btn-repeat',
    description:
      'Loop the melody for a set number of cycles (set the count beside it), great for drilling a tricky passage.',
    placement: 'bottom',
    requiredTab: TAB_SINGING,
  },
  {
    title: 'Practice session',
    targetSelector: '#btn-session',
    description:
      'Run your saved session in sequence. In this mode a sub-mode selector appears so you can choose how the notes are ordered.',
    placement: 'bottom',
    requiredTab: TAB_SINGING,
  },
]

// ── Per-page spotlight tours ─────────────────────────────────────────
// Page-scoped tours that target stable [data-tour="<page>.<thing>"] hooks
// (decoupled from CSS/test ids so refactors don't break them). Started via
// startPageTour(tab); offered per page by TourChipHost.

// The Guitar and Piano pages draw their phone layouts at the width
// breakpoint alone (isNarrow in GuitarPage and PianoPage), so their steps
// are 'narrow' and 'wide': a phone on its side wider than 768 px has their
// desk layouts.
const GUITAR_TOUR_STEPS: WalkthroughStep[] = [
  {
    title: 'Three ways to play',
    description:
      'Switch between Fretboard (interactive learning), Practice (play along with falling notes), and an immersive 3D view with its own transpose, A-B loop, and speed-ramp tools.',
    targetSelector: '[data-tour="guitar.view-toggle"]',
    placement: 'bottom',
    requiredTab: TAB_GUITAR,
    viewport: 'wide',
  },
  {
    title: 'Pick your sound',
    description:
      'Choose acoustic, electric, or bass. The guitar synth switches instantly.',
    targetSelector: '[data-tour="guitar.instruments"]',
    placement: 'bottom',
    requiredTab: TAB_GUITAR,
    viewport: 'wide',
  },
  // Mobile: instrument sound, the view switch, Guitar Pro import and audio
  // devices all collapse behind one Options button.
  {
    title: 'Sound, view & more',
    description:
      'On a phone the instrument sound, the Fretboard / Practice / 3D view, Guitar Pro import and audio devices all live here. Tap Options.',
    targetSelector: '[data-tour="guitar.options"]',
    placement: 'bottom',
    requiredTab: TAB_GUITAR,
    viewport: 'narrow',
  },
  {
    title: 'Load a song',
    description:
      'The status bar keeps the loaded song, its seek timeline and the compact track mixer at hand. Import a MIDI or Guitar Pro file from here, or just drop one anywhere on the canvas.',
    targetSelector: '[data-tour="guitar.song-picker"]',
    placement: 'bottom',
    requiredTab: TAB_GUITAR,
  },
  {
    title: 'Transport & controls',
    description:
      'Mic, play/stop, tempo and volume float over the canvas. Drag the grip to slide the bar anywhere along the top or bottom edge, or click it to flip sides. Toggles for a MIDI guitar, note-name labels, and showing the notes you played live here too.',
    targetSelector: '[data-testid="guitar-control-bar"]',
    placement: 'bottom',
    requiredTab: TAB_GUITAR,
    navigate: ['[data-tour="guitar.view-fretboard"]'],
    viewport: 'wide',
  },
  // Mobile: same transport, but the view lives in the Options sheet, so no
  // fretboard navigation here.
  {
    title: 'Transport & controls',
    description:
      'Mic, play/stop, tempo and volume float over the canvas. Drag the grip to move the bar, or tap it to flip sides.',
    targetSelector: '[data-testid="guitar-control-bar"]',
    placement: 'bottom',
    requiredTab: TAB_GUITAR,
    viewport: 'narrow',
  },
  {
    title: 'Key & scale',
    description:
      'Pick a root key and scale to light up its notes across the neck, the fastest way to learn where a scale lives.',
    targetSelector: '.gp-key-scale-select',
    placement: 'bottom',
    requiredTab: TAB_GUITAR,
    navigate: ['[data-tour="guitar.view-fretboard"]'],
    // Fretboard-view internals — reached on mobile via the Options sheet, so
    // these deeper steps are desktop-only.
    viewport: 'wide',
  },
  {
    title: 'The fretboard',
    description:
      'Play notes on the interactive neck (or your real guitar via mic / MIDI).',
    targetSelector: '[data-tour="guitar.fretboard"]',
    placement: 'top',
    requiredTab: TAB_GUITAR,
    // Make sure we're in Fretboard view (not Practice) before pointing at it.
    navigate: ['[data-tour="guitar.view-fretboard"]'],
    viewport: 'wide',
  },
  {
    title: 'Practice modes',
    description:
      'Switch the Mode dropdown to turn the fretboard into a focused drill: note quiz, ear training, melody transcription, CAGED shapes, chord progressions, sing-to-fret and more. Each mode brings its own HUD.',
    targetSelector: '[data-tour="guitar.mode-select"]',
    placement: 'bottom',
    requiredTab: TAB_GUITAR,
    navigate: ['[data-tour="guitar.view-fretboard"]'],
    viewport: 'wide',
  },
]

const PIANO_TOUR_STEPS: WalkthroughStep[] = [
  {
    title: 'Load a song',
    description:
      'The status bar shows the loaded song with its seek timeline and compact track mixer. Pick or import a MIDI song from here, or drop a .mid file anywhere on the canvas.',
    targetSelector: '[data-tour="piano.song-picker"]',
    placement: 'bottom',
    requiredTab: TAB_PIANO,
    viewport: 'wide',
  },
  {
    title: 'Open Piano Night',
    description:
      'Open the dedicated Piano Night performance room from here. The current Piano guide stays available while the new room is introduced.',
    targetSelector: '[data-tour="piano-night-launch"]',
    placement: 'bottom',
    requiredTab: TAB_PIANO,
    viewport: 'wide',
  },
  {
    title: 'Play the falling notes',
    description:
      'Notes fall toward the keyboard. Sing or play them in time. Your pitch (via mic) is matched against each note for scoring, and you can tap the on-screen keys too.',
    targetSelector: '[data-tour="piano.canvas"]',
    screen: ['piano.melody'],
    placement: 'top',
    requiredTab: TAB_PIANO,
    viewport: 'wide',
  },
  {
    title: 'Sing it or play it',
    description:
      'Turn on your mic to sing the falling notes, or connect a MIDI keyboard. When several inputs are available, expand the controls to choose the keyboard you want; note-name labels help you learn the keys as you go.',
    targetSelector: '#btn-mic',
    placement: 'bottom',
    requiredTab: TAB_PIANO,
    viewport: 'wide',
  },
  {
    title: 'Transport',
    description:
      'Start, pause, and reset the run from here, and at the end of a song a score card grades your accuracy.',
    targetSelector: '[data-testid="piano-control-bar"]',
    placement: 'bottom',
    requiredTab: TAB_PIANO,
    viewport: 'wide',
  },
  {
    title: 'Once or on repeat',
    description:
      'Play a song through once, or loop it for a set number of cycles. The cycle counter appears when Repeat is active.',
    targetSelector: '#btn-once',
    placement: 'bottom',
    requiredTab: TAB_PIANO,
    viewport: 'wide',
  },
  {
    title: 'Tempo, volume & zoom',
    description:
      'The sliders button expands BPM, volume, playback speed, and note-lane zoom. Slow a song down and zoom in while you learn it.',
    targetSelector: '[data-testid="tempo-group"]',
    placement: 'bottom',
    requiredTab: TAB_PIANO,
    reveal: '[data-testid="piano-more-toggle"]',
    viewport: 'wide',
  },
  // ── Mobile stage steps ──
  {
    title: 'Pick a song',
    description:
      'Load a preset or import a MIDI song here. The current song shows in this chip.',
    targetSelector: '[data-tour="piano-songs"]',
    placement: 'bottom',
    requiredTab: TAB_PIANO,
    viewport: 'narrow',
  },
  {
    title: 'Play the falling notes',
    description:
      'Notes fall toward the on-screen keyboard. Tap the keys or sing them in time. Pinch to zoom the lanes in or out.',
    targetSelector: '[data-tour="piano-canvas"]',
    screen: ['piano.melody'],
    placement: 'top',
    requiredTab: TAB_PIANO,
    viewport: 'narrow',
  },
  {
    title: 'Your practice bar',
    description:
      'Turn on the mic to sing the notes, play or pause the run, and toggle note-name labels, all from here.',
    targetSelector: '[data-tour="piano-transport"]',
    placement: 'top',
    requiredTab: TAB_PIANO,
    viewport: 'narrow',
  },
  {
    title: 'Practice options',
    description:
      'Open Piano Night from this sheet, alongside tempo, speed, play mode, zoom and MIDI input. Connected keyboards appear here so you can choose the active device.',
    targetSelector: '[data-tour="piano-options"]',
    placement: 'top',
    requiredTab: TAB_PIANO,
    viewport: 'narrow',
  },
]

// Voice control tour. Not tab-keyed: voice belongs to no single tab, which is
// exactly why it had no tour at all — the pill sits in every view and every
// catalogue here is a list of tabs. Offered from the Guide modal and from
// Settings, and deliberately short: five steps, and the last three are the
// only three facts a person cannot work out by opening the command list.
export const VOICE_TOUR_STEPS: WalkthroughStep[] = [
  // The pill lives in two places (`bottomHudVisible`): bottom-left with room
  // above it on desktop, docked into the header on a phone. One step each,
  // because a tooltip placed above a header pill opens off the top.
  {
    title: 'The mic pill',
    description:
      'Voice control lives here, and it starts off. Click the pill (or press V) and it listens; click it again and it stops. Dimmed means it is resting between phrases, not broken.',
    targetSelector: '[data-voice-control-hud]',
    placement: 'top',
    viewport: 'desktop',
  },
  {
    title: 'The mic pill',
    description:
      'Voice control lives here, and it starts off. Tap the pill to make it listen, and tap it again to stop. Dimmed means it is resting between phrases, not broken.',
    targetSelector: '[data-voice-control-hud]',
    placement: 'bottom',
    viewport: 'mobile',
  },
  {
    title: 'What to say',
    description:
      '"Play", "pause", "from the top" and "loop off" drive whatever is playing. "Go to karaoke", "go to guitar night" and "go home" move you around, including into the standalone rooms, which are a different page.',
    targetSelector: '[data-tour="voice.what"]',
    placement: 'bottom',
    requiredTab: TAB_SETTINGS,
    // Settings' own tabs are a switch, not a scroll: without this the step
    // points into a panel that is not rendered. The release walk caught all
    // four of these as `no-highlight` on the first run.
    navigate: ['[data-testid="settings-tab-singing"]'],
  },
  {
    title: 'Name the song you are humming',
    description:
      'Say "what song is this" and sing a few bars. Mercury Sing listens, matches what you sang against your library, and you choose from the results out loud: "sing number two".',
    targetSelector: '[data-tour="voice.sing"]',
    placement: 'bottom',
    requiredTab: TAB_SETTINGS,
    navigate: ['[data-testid="settings-tab-singing"]'],
  },
  {
    title: 'The whole list, any time',
    description:
      'Shift+V anywhere opens every phrase this view answers to, and so does asking "what can I say". Every row in that list is also a button, for a room too loud to talk in.',
    targetSelector: '[data-tour="voice.list"]',
    placement: 'bottom',
    requiredTab: TAB_SETTINGS,
    navigate: ['[data-testid="settings-tab-singing"]'],
  },
  {
    title: 'Mercury, once the music starts',
    description:
      'While a track is playing, commands begin with "Mercury" ("Mercury, from the top"), so a backing track singing the word "stop" cannot stop your take. Turn it off here if you practice on headphones.',
    targetSelector: '[data-tour="voice.wake-word"]',
    placement: 'top',
    requiredTab: TAB_SETTINGS,
    navigate: ['[data-testid="settings-tab-singing"]'],
  },
]

// Karaoke stem-mixer tour. Contextual (not tab-keyed): the targets only exist
// while a session is loaded in the mixer, so it is offered from StemMixer itself
// (auto-once on mount + a manual "Tour" button) rather than via PAGE_TOURS.
export const STEM_MIXER_TOUR_STEPS: WalkthroughStep[] = [
  {
    title: 'Mix the stems',
    description:
      'Separate vocal and instrumental tracks. Drag a fader to balance them, or mute / solo a stem to isolate it.',
    targetSelector: '[data-tour="mixer.stems"]',
    placement: 'left',
    requiredTab: TAB_KARAOKE,
    // Several tour targets only exist in the fixed-2col workspace (the
    // lyrics-panel action buttons and the pitch lane only render there), so
    // the tour standardizes on that layout up front. The mixer switches to
    // it itself as this tour starts (its tourRunning prop): the tour used to
    // open the header's Layout menu and pick the row, and the menu flashed
    // open over this step. The singer's own layout is back when it ends.
  },
  {
    title: 'Transport & seek',
    description:
      'Play / pause (or hit Space) and drag the timeline, or step it with the arrow keys. The speed and key chips live here too, and the skip-back button plays from the start. Hands on the guitar? "Mercury, from the top" does the same thing out loud.',
    targetSelector: '[data-tour="mixer.transport"]',
    placement: 'top',
    requiredTab: TAB_KARAOKE,
  },
  {
    title: 'A-B loop',
    description:
      'Set a loop start and end (or press the A and B keys) to drill a tricky phrase over and over, then drag their marks on the timeline to fine-tune. L toggles the loop, S jumps to its start.',
    targetSelector: '[data-tour="mixer.loop"]',
    placement: 'top',
    requiredTab: TAB_KARAOKE,
  },
  {
    title: 'Playback speed',
    description:
      'Slow the whole mix down (to 0.5x) while you learn a part, then bring it back to full speed.',
    targetSelector: '[data-tour="mixer.speed"]',
    placement: 'top',
    requiredTab: TAB_KARAOKE,
  },
  {
    title: 'Sing along, get scored',
    description:
      'Enable the mic to compare your voice against the vocal line and monitor yourself over the track. After a scored run, replay the dry take and explicitly keep it in Hear Yourself; nothing is saved automatically.',
    targetSelector: '[data-tour="mixer.mic"]',
    placement: 'top',
    requiredTab: TAB_KARAOKE,
  },
  {
    title: 'Song overview',
    description:
      'The waveform overview maps the whole song. Click anywhere on it to jump there.',
    targetSelector: '.sm-canvas-overview',
    placement: 'bottom',
    requiredTab: TAB_KARAOKE,
  },
  {
    title: 'Synced lyrics',
    description:
      'Lyrics scroll and highlight in time with the song. Click any line to jump there.',
    targetSelector: '[data-tour="mixer.lyrics"]',
    placement: 'right',
    requiredTab: TAB_KARAOKE,
  },
  {
    title: 'Get lyrics in',
    description:
      'Start here to get lyrics: search online, or load an .lrc/.txt file (you can also paste from the clipboard).',
    targetSelector: '[data-tour="mixer.lyric-source"]',
    placement: 'bottom',
    requiredTab: TAB_KARAOKE,
  },
  {
    title: 'Sync the timing',
    description:
      'Generate an LRC live by tapping along as the song plays (the pencil beside it edits word timings by hand).',
    targetSelector: '[data-tour="mixer.lyric-sync"]',
    placement: 'bottom',
    requiredTab: TAB_KARAOKE,
    // Drawn once the song has lyrics; without them the step drops out.
    whenPresent: true,
  },
  {
    title: 'Organize & export',
    description:
      'Download the finished .lrc file. The note beside it makes one for music players. The list icon marks repeat blocks like chorus/verse and reuses their timings.',
    targetSelector: '[data-tour="mixer.lyric-export"]',
    placement: 'bottom',
    requiredTab: TAB_KARAOKE,
    // Drawn once the song has lyrics; without them the step drops out.
    whenPresent: true,
  },
  {
    title: 'See your pitch',
    description:
      'The vocal pitch contour is drawn here. Enable the mic to overlay your live pitch and get a sung-accuracy score.',
    targetSelector: '[data-tour="mixer.pitch"]',
    placement: 'top',
    requiredTab: TAB_KARAOKE,
  },
  {
    title: 'The melody as notes',
    description:
      'Switch the MIDI Melody panel from Roll to Notes to read the vocal line on a staff. Download MIDI saves the same notes, edits included.',
    targetSelector: '[data-tour="mixer.midi-view"]',
    placement: 'bottom',
    requiredTab: TAB_KARAOKE,
    // The panel is drawn only for a song opened with its MIDI track.
    whenPresent: true,
  },
  {
    title: 'Songs and playlists',
    description:
      'Switch straight to another processed song, choose a play-along role, or build a set to sing back-to-back.',
    targetSelector: '[data-tour="mixer.playlist"]',
    placement: 'bottom',
    requiredTab: TAB_KARAOKE,
  },
  {
    title: 'Pitch analysis',
    description:
      'Open detection settings, offline denoising, and melody cleanup (key / scale / tempo snapping). You can even hand-edit the detected notes from here.',
    targetSelector: '.sm-pitch-debug-btn',
    placement: 'bottom',
    requiredTab: TAB_KARAOKE,
  },
  {
    title: 'Full-screen focus',
    description:
      'Enter a distraction-free, full-screen karaoke view: just the lyrics and your pitch. Press Esc to exit.',
    targetSelector: '[data-tour="mixer.focus"]',
    placement: 'bottom',
    requiredTab: TAB_KARAOKE,
  },
  {
    title: 'Karaoke Night',
    description:
      'Sing this song on the Karaoke Night stage, in the key you set here. It opens paused, where you left off.',
    targetSelector: '[data-tour="mixer.karaoke-night"]',
    placement: 'bottom',
    requiredTab: TAB_KARAOKE,
    whenPresent: true,
  },
]

const ANALYSIS_TOUR_STEPS: WalkthroughStep[] = [
  {
    title: 'Pick a take',
    description:
      'Everything analyzable in one place: your mic right now, songs you separated in Karaoke, and past practice sessions. Each card says what depth of analysis its data supports.',
    targetSelector: '[data-tour="analysis.takes"]',
    placement: 'bottom',
    requiredTab: TAB_ANALYSIS,
  },
  {
    title: 'Sing and watch',
    description:
      'Start listening and your note, tuning and spectrogram update live as you sing. Stop whenever. The reading stays on screen.',
    targetSelector: '[data-tour="analysis.live"]',
    placement: 'top',
    requiredTab: TAB_ANALYSIS,
    // The live panel only renders while the live take is selected; if the
    // tour starts with a session or song take open, select live first.
    navigate: ['[data-testid="take-live"]'],
  },
  {
    title: 'What your voice is doing',
    description:
      'Once a few seconds are captured: intensity, breathiness, resonance, harmonics, vibrato and pitch steadiness (measured from the real spectrum, not estimated).',
    targetSelector: '[data-testid="live-start"]',
    placement: 'top',
    requiredTab: TAB_ANALYSIS,
    navigate: ['[data-testid="take-live"]'],
  },
  {
    title: 'Your pitch, plotted',
    description:
      'Every take gets a pitch plot: your live contour here, the detected notes of a separated song, or a practice run colored by how close each note landed. On a phone the deeper sections start folded; tap a heading to open one.',
    targetSelector: '[data-tour="analysis.trace"]',
    placement: 'top',
    requiredTab: TAB_ANALYSIS,
    reveal: '[data-collapsible="analysis_open_trace"]',
  },
  {
    title: 'Progress over time',
    description:
      'Your streak and score trend across practice sessions. Pick a past session or a separated song above and this page fills in with its accuracy, tuning bias, range, and for a real vocal, a full spectrogram.',
    targetSelector: '[data-tour="analysis.trends"]',
    placement: 'top',
    requiredTab: TAB_ANALYSIS,
  },
]

const EXERCISES_TOUR_STEPS: WalkthroughStep[] = [
  {
    title: 'Singing exercises',
    description:
      'Focused drills for breath control, intervals, agility, range and more. Each builds a specific skill. A practice-intel panel up here suggests what to work on next.',
    targetSelector: '.exercises-header',
    placement: 'bottom',
    requiredTab: TAB_EXERCISES,
  },
  {
    title: 'Filter by difficulty',
    description:
      'Narrow the library to Easy, Medium, or Hard drills so you always find something at your level.',
    targetSelector: '.exercise-filter',
    placement: 'bottom',
    requiredTab: TAB_EXERCISES,
  },
  {
    title: 'Pick a drill',
    description:
      'Browse the exercise library. Cards are grouped by skill. Tap one to start.',
    targetSelector: '.exercises-grid',
    placement: 'top',
    requiredTab: TAB_EXERCISES,
  },
  {
    title: 'Start an exercise',
    description:
      'Each card shows the drill, its difficulty, and your past results. Start for live pitch feedback; after a completed run, replay the temporary recording and explicitly keep it in Hear Yourself.',
    targetSelector: '.exercise-card',
    placement: 'bottom',
    requiredTab: TAB_EXERCISES,
  },
]

const JAM_TOUR_STEPS: WalkthroughStep[] = [
  {
    title: 'Pick a name',
    description:
      'Set the display name other singers will see when you jam together in real time.',
    targetSelector: '#jam-display-name',
    placement: 'bottom',
    requiredTab: TAB_JAM,
  },
  {
    title: 'Create a room',
    description:
      'Start a new jam room and share the code, then practice or perform together with synced playback.',
    targetSelector: '[data-tour="jam.actions"]',
    placement: 'bottom',
    requiredTab: TAB_JAM,
  },
  {
    title: 'Join a room',
    description:
      'Already have a room code from a friend? Enter it here to hop into their session.',
    targetSelector: '#jam-room-id',
    placement: 'bottom',
    requiredTab: TAB_JAM,
  },
  {
    title: 'Inside a room',
    description:
      'Once you are in, everyone shares one stage: the same moment of the song, each singer’s live pitch, chat and cameras. The room has a tour of its own. Press Tour again when you get there.',
    targetSelector: '[data-tour="jam.actions"]',
    placement: 'top',
    requiredTab: TAB_JAM,
  },
]

/**
 * The room's own tour.
 *
 * The Jam tab is two screens under one tab, and the four steps above are the
 * lobby's: a name, a room to make, a code to type. Inside a room none of
 * those exist, and Tour used to play them anyway -- four tooltips pointing
 * at nothing. `pageTourSteps` picks between the two.
 *
 * Every target is there for a host and a guest alike, and with or without
 * something loaded. The one exception is the playback capsule, which a guest
 * on a phone does not have; that step is then read without a spotlight, and
 * says whose buttons they are. What only exists once a song is loaded (the
 * Parts bar, the word controls) is told from the stage's step rather than
 * given steps that would miss in an empty room.
 */
export const JAM_ROOM_TOUR_STEPS: WalkthroughStep[] = [
  {
    title: 'Your room',
    description:
      'The top line is the room at a glance: what it is singing, its code, and everyone who is in it.',
    // The whole header, not the block with the name and the strip in it:
    // under 900px that block is `display: contents`, which has no box for a
    // spotlight to land on.
    targetSelector: '[data-testid="jam-room-header"]',
    placement: 'bottom',
    requiredTab: TAB_JAM,
  },
  {
    title: 'Bring people in',
    description:
      'The code is a button. Press it and the link to this room is copied, and whoever opens the link lands here. They can also type the code on the Jam page.',
    targetSelector: '[data-testid="jam-room-code"]',
    placement: 'bottom',
    requiredTab: TAB_JAM,
  },
  {
    title: 'Your side of the room',
    description:
      'Mute or unmute yourself, turn your camera on, set how much of the backdrop shows through, open the invite with its QR code, or leave.',
    targetSelector: '[data-tour="jam.room-actions"]',
    placement: 'bottom',
    requiredTab: TAB_JAM,
    // The room's header folds its actions behind a menu at its own width,
    // 640 px (JamPanel.module.css), not at the breakpoint nor by a phone's
    // layout: from 641 px up, a tablet upright or a phone on its side, it
    // has the whole row, and no menu button.
    viewport: 'jam-wide',
  },
  {
    title: 'Your side of the room',
    description:
      'Your microphone and the way out stay in reach. The menu button holds the rest: your camera, the live pitch, and the invite with its QR code.',
    targetSelector: '[data-tour="jam.room-actions"]',
    placement: 'bottom',
    requiredTab: TAB_JAM,
    viewport: 'jam-phone',
  },
  {
    title: 'Who is here',
    description:
      'Everyone in the room, who is muted, and the note you are singing right now.',
    targetSelector: '[data-tour="jam.rail-room"]',
    placement: 'right',
    requiredTab: TAB_JAM,
    inSidebar: true,
    reveal: '[data-collapsible="sidebar-jam-room-open"]',
  },
  {
    title: 'Choose what to sing',
    description:
      'The host chooses for everyone: a drill, or a song from their library. The first of the playback buttons opens the same list.',
    targetSelector: '[data-tour="jam.rail-picker"]',
    placement: 'right',
    requiredTab: TAB_JAM,
    inSidebar: true,
    reveal: '[data-collapsible="sidebar-jam-picker-open"]',
  },
  {
    title: 'Play it for the room',
    description:
      'Play, pause and stop move the whole room together, so everyone is at the same moment of the song. They are the host’s buttons; a guest follows along.',
    targetSelector: '[data-testid="jam-controls"]',
    placement: 'bottom',
    requiredTab: TAB_JAM,
  },
  {
    title: 'The stage',
    description:
      'What the room is singing moves through here, with every singer’s pitch drawn live in their own color. With a song loaded the words sit beside it: drag them to read ahead, and the host can hand lines to singers from the Parts bar.',
    targetSelector: '[data-tour="jam.stage"]',
    placement: 'top',
    requiredTab: TAB_JAM,
  },
  {
    title: 'Talk to the room',
    description:
      'Chat with everyone here. When cameras are on, their pictures sit beside it.',
    targetSelector: '[data-tour="jam.chat"]',
    // Beside it, not above: the bubble is in the corner, and a card above a
    // corner is pulled back inside the screen until its pointer aims a
    // hand's width off the button.
    placement: 'left',
    requiredTab: TAB_JAM,
  },
]

const COMMUNITY_TOUR_STEPS: WalkthroughStep[] = [
  {
    title: 'Share your work',
    description:
      'Publish a melody or practice session so other singers can try it. The share buttons up here start a share.',
    targetSelector: '.community-actions',
    placement: 'bottom',
    requiredTab: TAB_COMMUNITY,
  },
  {
    title: 'Search & sort',
    description:
      'Find shared content by name, and sort the feed by most recent, most popular, or highest rated.',
    targetSelector: '.search-filter-bar',
    screen: ['community.feed'],
    placement: 'bottom',
    requiredTab: TAB_COMMUNITY,
  },
  {
    title: 'Browse the community',
    description:
      'Switch between shared melodies, practice sessions, and your profile, with stats, progress charts, personal records and a private link to your saved voice constellation.',
    targetSelector: '.community-tabs',
    placement: 'bottom',
    requiredTab: TAB_COMMUNITY,
  },
  {
    title: 'The feed',
    description:
      'Load and play what others have shared, copy a link to pass along, or open a melody straight into practice.',
    targetSelector: '.community-content',
    screen: ['community.feed'],
    placement: 'top',
    requiredTab: TAB_COMMUNITY,
  },
]

const LEADERBOARD_TOUR_STEPS: WalkthroughStep[] = [
  {
    title: 'Global, friends, weekly',
    description:
      "Compare yourself against everyone, just your friends, or this week's challenges. Weekly swaps the board for challenge cards you can join.",
    targetSelector: '.leaderboard-tabs',
    placement: 'bottom',
    requiredTab: TAB_LEADERBOARD,
  },
  {
    title: 'Weekly leagues',
    description:
      'Climb a seven-league ladder: exercises and challenges earn weekly points, and every Monday the top of each league advances while the bottom drops down.',
    targetSelector: '[data-testid="league-tab"]',
    placement: 'bottom',
    requiredTab: TAB_LEADERBOARD,
  },
  // Everything from here on lives on a board view, and the page opens on
  // League — where the metric tabs, the search box, the podium and the table
  // are all unrendered. Without `navigate` these four steps spotlighted
  // nothing at all for anyone who had not already switched tabs by hand.
  {
    title: 'Rank by metric',
    description:
      'Sort the board by overall score, best score, accuracy or sessions, and by streak when you are viewing friends.',
    targetSelector: '.category-tabs',
    navigate: ['[data-testid="global-tab"]'],
    placement: 'bottom',
    requiredTab: TAB_LEADERBOARD,
  },
  {
    title: 'Find a singer',
    description:
      'Search players by name to jump straight to their row on the board.',
    targetSelector: '.search-container',
    navigate: ['[data-testid="global-tab"]'],
    placement: 'bottom',
    requiredTab: TAB_LEADERBOARD,
  },
  {
    title: 'Top of the board',
    description: 'The current top three singers for the selected metric.',
    targetSelector: '.podium-section',
    navigate: ['[data-testid="global-tab"]'],
    placement: 'bottom',
    requiredTab: TAB_LEADERBOARD,
  },
  {
    title: 'Full rankings',
    description:
      'The complete table: find your row and see what it takes to climb. Tap any player to open their profile and follow them.',
    targetSelector: '.leaderboard-table',
    navigate: ['[data-testid="global-tab"]'],
    placement: 'top',
    requiredTab: TAB_LEADERBOARD,
  },
]

const HOME_TOUR_STEPS: WalkthroughStep[] = [
  {
    title: 'Your plan',
    description:
      'For a week, Merc’s plan sits here: the stops picked from your answers, each ticked once you’ve done it. Skipped the questions? Start asks them.',
    targetSelector: '[data-testid="home-plan-card"]',
    placement: 'bottom',
    requiredTab: TAB_HOME,
    // Drawn in the week after the plan, above the streak, and never in the
    // native app; without it the step drops out.
    whenPresent: true,
  },
  {
    title: 'Your weekly Check-up',
    description:
      'A week after your last voiceprint, the same 90 seconds again: glide up, glide down, hold, match five notes. The Voice Mirror then sets your first week beside your latest and says what moved.',
    targetSelector: '[data-testid="home-checkup-card"]',
    placement: 'bottom',
    requiredTab: TAB_HOME,
    // Drawn only while a Check-up is due, and never in the native app.
    whenPresent: true,
  },
  {
    title: 'Your daily home',
    description:
      'Home is your launchpad every day: your streak, one guided session picked for you, and this week’s challenge, all in one place.',
    targetSelector: '.home-streak-card:not([hidden])',
    placement: 'bottom',
    requiredTab: TAB_HOME,
    // Not before the first practice (features/home/new-here.ts).
    whenPresent: true,
  },
  {
    title: 'Keep your streak',
    description:
      'Practice ~5 minutes to keep your streak. Earn freezes that cover a missed day automatically, and if life happens you can repair a broken streak once, free. This week’s drills, average score and best streak read out on the same card.',
    targetSelector: '.home-streak-card:not([hidden])',
    placement: 'bottom',
    requiredTab: TAB_HOME,
    // Not before the first practice (features/home/new-here.ts).
    whenPresent: true,
  },
  {
    title: 'Today’s session',
    description:
      'A short, guided workout: warm up, sharpen a weak spot, grow a skill, then sing a real phrase. Start it here and it picks up where you left off.',
    targetSelector: '.home-streak-card:not([hidden]) .home-session-card',
    placement: 'top',
    requiredTab: TAB_HOME,
    whenPresent: true,
  },
  {
    title: 'Legend Attempt',
    description:
      'A community vocal challenge lands here. The card counts down the days it has left. Keep an eye out and take on the feat.',
    targetSelector: '.home-legend-card',
    placement: 'bottom',
    requiredTab: TAB_HOME,
  },
  {
    title: 'The Ascent',
    description:
      'Your guided path: seven themed weeks of practice, one glowing orb each. Every day you meet your practice goal lights another segment.',
    targetSelector: '.home-ascent-card',
    placement: 'top',
    requiredTab: TAB_HOME,
  },
  // No separate "week at a glance" step any more: `.home-progress` was its own
  // card until this week's numbers were folded into the streak card, and the
  // step then spotlighted a selector that matches nothing. A third stop on
  // `.home-streak-card` would only repeat the two above it, so the sentence
  // moved into "Keep your streak" instead.
  {
    title: 'Choose your next room',
    description: GLASSWORKS_LISTED
      ? 'Jump straight into Glassworks, live practice, Karaoke, Piano Night, Guitar Night, Drum Night, focused drills, the voice lab, or a shared Jam room.'
      : 'Jump straight into live practice, Karaoke, Piano Night, Guitar Night, Drum Night, focused drills, the voice lab, or a shared Jam room.',
    targetSelector: '.home-destinations',
    placement: 'top',
    requiredTab: TAB_HOME,
  },
  // Only where the Home card exists to be spotlit: dev and `pnpm dev`, not
  // mercurypitch.com (src/lib/glassworks-listing.ts).
  ...(GLASSWORKS_LISTED
    ? [
        {
          title: 'A museum that listens',
          description:
            'Enter Glassworks with Merc, explore four galleries, and use the comfortable notes in your voice to sing each glass exhibit open.',
          targetSelector: '[data-tour="home.glassworks"]',
          placement: 'top',
          requiredTab: TAB_HOME,
        } satisfies WalkthroughStep,
      ]
    : []),
]

const PATH_TOUR_STEPS: WalkthroughStep[] = [
  {
    title: 'The Ascent',
    description:
      'A guided path through the craft of singing: seven themed weeks, from foundations and breath to range, ear, agility, tone and recovery.',
    targetSelector: '.path-trail',
    screen: ['path.ascent'],
    placement: 'bottom',
    requiredTab: TAB_PATH,
  },
  {
    title: 'One orb, one week',
    description:
      'Each orb is a week. Its ring has seven segments: one lights for every day you meet your ~5-minute practice goal. Seven days completes the week and unlocks the next orb.',
    targetSelector: '.path-orb-current',
    screen: ['path.ascent'],
    placement: 'bottom',
    requiredTab: TAB_PATH,
  },
  {
    title: 'The week card',
    description:
      'Tap any orb to open its guidebook: what to focus on, the goals, and the drills this week leans into. Completed weeks stay open. Replay them any time.',
    targetSelector: '.path-week-card',
    screen: ['path.ascent'],
    // The guide only mounts once an orb is expanded. The class sits on the
    // orb's wrapper; the CLICKABLE toggle is the inner button, and its
    // aria-expanded is what makes the reveal click idempotent.
    reveal: '.path-orb-current button[aria-expanded]',
    placement: 'top',
    requiredTab: TAB_PATH,
  },
  {
    title: 'Practice today',
    description:
      'One tap starts today’s session, themed to the active week. Any practice that meets your daily goal counts, freeform singing included.',
    targetSelector: '.path-cta',
    screen: ['path.ascent'],
    reveal: '.path-orb-current button[aria-expanded]',
    placement: 'top',
    requiredTab: TAB_PATH,
  },
]

const CHALLENGES_TOUR_STEPS: WalkthroughStep[] = [
  {
    title: 'Vocal challenges',
    description:
      'Structured goals to push your voice, and your current challenge streak, right up top.',
    targetSelector: '.challenges-header',
    placement: 'bottom',
    requiredTab: TAB_CHALLENGES,
  },
  {
    title: 'Challenge categories',
    description:
      'Start with the Basics warm-ups, then explore high notes, low notes, speed, perfect pitch, scales, intervals, harmony, dynamics and more. Each category has its own set of drill-backed goals.',
    targetSelector: '.category-tabs',
    placement: 'bottom',
    requiredTab: TAB_CHALLENGES,
  },
  {
    title: 'Take on a challenge',
    description:
      'Practice launches the matching drill, and its score counts as an attempt automatically. Meet the target on a single run to complete the challenge and earn its badge.',
    targetSelector: '.challenges-grid',
    placement: 'top',
    requiredTab: TAB_CHALLENGES,
  },
  {
    // Badges and achievements left the Challenges tab for the Progress
    // cabinet, so these two steps follow them rather than pointing at
    // sections that no longer render. The walk catches this: `.badges-section`
    // and `.achievements-section` were both MISS on desktop and mobile.
    title: 'Earn badges',
    description:
      'Completing challenges unlocks badges. They live in Progress, with everything else you have earned.',
    targetSelector: '[data-tour="progress.badges"]',
    placement: 'top',
    requiredTab: TAB_PROGRESS,
  },
  {
    title: 'Achievements',
    description:
      'Long-term milestones tracked across everything you do in the app. See which are earned and what is still ahead.',
    targetSelector: '[data-tour="progress.achievements"]',
    placement: 'top',
    requiredTab: TAB_PROGRESS,
  },
]

/** The Ear Lab's tour walks Merc's bench (features/ear-lab/merc/
 *  MercBench.tsx), the web's face of the tab since the owner's decision of
 *  15 Nov 2026. A native build shows no tours (`TOURS_AVAILABLE`), so no
 *  build walks the older bench. */
const EAR_LAB_TOUR_STEPS: WalkthroughStep[] = [
  {
    title: 'The Mercury Index',
    description:
      'Your ear as one number, read off the glass. The solid fill is what a sealed Calibration proved; a faint line above it is what practice suggests, and it says so. One score over faculties measured in different units, cents, milliseconds and chord qualities, and it moves only when a Calibration seals it.',
    targetSelector: '[data-tour="ear.index"]',
    placement: 'bottom',
    requiredTab: TAB_EAR_LAB,
  },
  {
    title: 'Calibration seals the glass',
    description:
      'About three minutes. Three separate measurements run interleaved and are pooled, which is what makes the reading precise enough to seal. Practice runs never mark the glass, and a seal comes due again after fourteen days.',
    targetSelector: '[data-tour="ear.actions"]',
    placement: 'bottom',
    requiredTab: TAB_EAR_LAB,
  },
  {
    title: "Today's three",
    description:
      "Three drills, about three minutes, chosen from your own readings. Start opens the next one in Merc's room, and when it is done you come back here with it ticked. Finish all three and Merc shows you the day.",
    targetSelector: '[data-tour="ear.sprint"]',
    placement: 'top',
    requiredTab: TAB_EAR_LAB,
  },
  {
    title: 'The Ear rooms',
    description:
      'Home note, Leap and Harmony: the rooms where you sing with Merc, the same ones the Exercises tab opens. Back brings you here.',
    targetSelector: '[data-tour="ear.rooms"]',
    placement: 'top',
    requiredTab: TAB_EAR_LAB,
  },
  {
    title: 'Six stations',
    description:
      'Resolution, Function, Shape, Color, Time and the Wild, each with its number, where it comes from and which way is better. Tap one for its instruments and start any of them. Anything never measured says Unmeasured rather than pretending to be a zero: missing data is not a bad ear.',
    targetSelector: '[data-tour="ear.faculties"]',
    placement: 'top',
    requiredTab: TAB_EAR_LAB,
  },
  {
    title: 'The Ear Path',
    description:
      'A train of milestones: the first reading, the first seal, each faculty sealed, the first rhythm take, the Field Book, the desk, thirty days of regulation. The line under the orbs names the next one. Nothing here is locked.',
    targetSelector: '[data-tour="ear.path"]',
    placement: 'top',
    requiredTab: TAB_EAR_LAB,
  },
  {
    title: 'The Ear Report',
    description:
      'Which sounds your ear mixes up, and how each faculty has moved, from the runs you have done.',
    targetSelector: '[data-tour="ear.report"]',
    placement: 'top',
    requiredTab: TAB_EAR_LAB,
  },
  {
    title: 'Why there is no percent',
    description:
      'Every other trainer holds you near 75% correct forever, so the score can never show growth. Here the units are real and the item difficulties are frozen: the number moves only when your ear does. The "?" says more, and sets how loud the bench plays.',
    targetSelector: '[data-tour="ear.rulers"]',
    placement: 'bottom',
    requiredTab: TAB_EAR_LAB,
  },
]

export const PAGE_TOURS: Partial<Record<ActiveTab, WalkthroughStep[]>> = {
  [TAB_HOME]: HOME_TOUR_STEPS,
  [TAB_EAR_LAB]: EAR_LAB_TOUR_STEPS,
  [TAB_PATH]: PATH_TOUR_STEPS,
  [TAB_GUITAR]: GUITAR_TOUR_STEPS,
  [TAB_PIANO]: PIANO_TOUR_STEPS,
  [TAB_ANALYSIS]: ANALYSIS_TOUR_STEPS,
  [TAB_EXERCISES]: EXERCISES_TOUR_STEPS,
  [TAB_JAM]: JAM_TOUR_STEPS,
  [TAB_STUDIO_NIGHT]: STUDIO_LIBRARY_TOUR_STEPS.map((step) => ({
    ...step,
    requiredTab: TAB_STUDIO_NIGHT,
  })),
  [TAB_COMMUNITY]: COMMUNITY_TOUR_STEPS,
  [TAB_LEADERBOARD]: LEADERBOARD_TOUR_STEPS,
  [TAB_CHALLENGES]: CHALLENGES_TOUR_STEPS,
}

/**
 * Catalog of page tours for the Guide modal — title + one-line blurb per tab.
 * Order matches PAGE_TOURS; the modal launches each via startPageTour(tab).
 */
export const PAGE_TOUR_CATALOG: {
  tab: ActiveTab
  title: string
  description: string
}[] = [
  {
    tab: TAB_HOME,
    title: 'Home',
    description:
      'Your daily hub: streak, today’s guided session, this week’s challenge, and progress',
  },
  {
    tab: TAB_PATH,
    title: 'Path',
    description:
      'The Ascent: the guided seven-week path whose orbs fill as you practice',
  },
  {
    tab: TAB_EAR_LAB,
    title: 'Ear Lab',
    description:
      'Measure your ear in cents and milliseconds, and prove the number moved',
  },
  {
    tab: TAB_GUITAR,
    title: 'Guitar',
    description:
      'Practice & Fretboard views, instruments, song play-along, and training modes',
  },
  {
    tab: TAB_PIANO,
    title: 'Piano',
    description:
      'Falling-notes play-along: load a song, sing or play, and get scored',
  },
  {
    tab: TAB_ANALYSIS,
    title: 'Analysis',
    description:
      'Analyze a take: live mic, a separated song, or a past practice session',
  },
  {
    tab: TAB_EXERCISES,
    title: 'Exercises',
    description: 'Targeted singing drills with live pitch feedback',
  },
  {
    tab: TAB_JAM,
    title: 'Jam',
    description:
      'Create or join a jam room and sing together; inside a room, a tour of the room',
  },
  {
    tab: TAB_STUDIO_NIGHT,
    title: 'Studio',
    description:
      'Arrange your recorded takes, shape the sound and export a song',
  },
  {
    tab: TAB_COMMUNITY,
    title: 'Community',
    description: 'Share your work and browse the community feed',
  },
  {
    tab: TAB_LEADERBOARD,
    title: 'Leaderboard',
    description: 'Global, friends, and weekly rankings by metric',
  },
  {
    tab: TAB_CHALLENGES,
    title: 'Challenges',
    description: 'Vocal challenges and the badges you earn',
  },
]

/**
 * Whether this build runs spotlight tours at all.
 *
 * It does not under the native shell, and that is a decision rather than an
 * omission. Every tour in this file points at web chrome — the header, the
 * sidebar, the bottom bar, a page band — and the shell replaced all of it, so
 * a spotlight there lands on nothing or on the wrong thing. Device round 1
 * turned that from theory into a list: hiding the Ear Lab's prose band alone
 * orphaned two steps that aimed at it. Native onboarding is Phase 2, and coach
 * marks rather than spotlights are the pattern it will use.
 *
 * Read at the two places every tour has to pass: `hasPageTour`, which is what
 * anything ASKS before offering one, and `startTour`, which is what every
 * launcher — the walkthrough, a page tour, the voice tour, a contextual offer
 * — goes through to RUN one. A build with neither cannot show a spotlight by
 * any route, and no caller has to remember the rule.
 */
export const TOURS_AVAILABLE = !IS_NATIVE_BUILD

/**
 * The tour for the screen a tab is showing right now.
 *
 * Studio uses the mounted library or workspace; conditional workspace steps
 * follow its own phone/tablet layout instead of the app's narrow breakpoint.
 * Jam is the lobby until a room
 * opens and the room after that. The room outlives a tab switch (the panel
 * unmounts, the store does not), so this asks the store and not the panel:
 * started from the Guide on another tab, the tour still gets the screen the
 * Jam tab is about to show.
 */
export function pageTourSteps(tab: ActiveTab): WalkthroughStep[] | undefined {
  // An experimental tab whose feature is off has no room, so no tour of one:
  // the Guide drops it and nothing can start it.
  if (!isTabAvailable(tab)) return undefined
  if (tab === TAB_JAM && jamRoomIsOpen()) return JAM_ROOM_TOUR_STEPS
  if (tab === TAB_STUDIO_NIGHT) {
    const hasWorkspace =
      typeof document !== 'undefined' &&
      document.querySelector('[data-tour="studio.workspace"]') !== null
    return studioTourSteps(hasWorkspace).map((step) => ({
      ...step,
      requiredTab: TAB_STUDIO_NIGHT,
    }))
  }
  return PAGE_TOURS[tab]
}

const PAGE_TOUR_KEYS: Partial<Record<ActiveTab, TourKey>> = {
  [TAB_HOME]: 'home',
  [TAB_PATH]: 'path',
  [TAB_EAR_LAB]: 'ear-lab',
  [TAB_GUITAR]: 'guitar',
  [TAB_PIANO]: 'piano',
  [TAB_ANALYSIS]: 'analysis',
  [TAB_EXERCISES]: 'exercises',
  [TAB_JAM]: 'jam',
  [TAB_STUDIO_NIGHT]: 'studio',
  [TAB_COMMUNITY]: 'community',
  [TAB_LEADERBOARD]: 'leaderboard',
  [TAB_CHALLENGES]: 'challenges',
}

/**
 * The tour key for the screen a tab is showing, or null when it has no tour.
 * Follows `pageTourSteps`: the Jam tab is `'jam-room'` once a room is open.
 */
export function pageTourKey(tab: ActiveTab): TourKey | null {
  if (tab === TAB_JAM && jamRoomIsOpen()) return 'jam-room'
  return PAGE_TOUR_KEYS[tab] ?? null
}

export function hasPageTour(tab: ActiveTab): boolean {
  if (!TOURS_AVAILABLE) return false
  const steps = pageTourSteps(tab)
  return steps !== undefined && forThisViewport(steps).length > 0
}

/**
 * True while the mixer's own tour runs. The studio host hands it to the
 * mixer (StemMixer's tourRunning), which takes the layout the tour's steps
 * point at, so the tour never has to open the Layout menu.
 */
export function stemMixerTourRunning(): boolean {
  return (
    walkthroughActive() &&
    tourSteps().some((step) => STEM_MIXER_TOUR_STEPS.includes(step))
  )
}

/**
 * The tour that is running, for the funnel. Set in `startTour`; cleared by
 * `endWalkthrough` and by `closeRunningTour` (a handover), so a set key means
 * a tour is on screen.
 */
let runningTourKey: TourKey | null = null

/**
 * Close the running tour in the funnel, for a tour that is about to replace
 * it. Reports through the funnel only: `endWalkthrough` would also mark a
 * guide section completed and write the walkthrough-seen key, which a tour
 * handing over to the next one has never done.
 *
 * A tour found on its last step finished: "Continue to <next section>" chains
 * guide sections through `startTour`, and a section the singer read to the end
 * must not count as one they left.
 */
function closeRunningTour(): void {
  if (runningTourKey === null) return
  // Untracked: `startTour` writes both signals right after this, and a caller
  // inside a tracked scope must not subscribe to what it is about to write.
  const step = untrack(walkthroughStep)
  const shown = untrack(tourSteps).length
  const onLast = step >= shown - 1
  trackTour(onLast ? 'tour_done' : 'tour_exit', runningTourKey, {
    step: step + 1,
    of: shown,
  })
  runningTourKey = null
}

/** Tours that are not one tab's, as the question before them names them. */
const TOUR_NAMES: Partial<Record<TourKey, string>> = {
  voice: 'voice control',
  mixer: 'mixer',
  'practice-modes': 'practice modes',
}

/** The tour, as the question before it names it: "the Exercises tour". */
function tourName(key: TourKey, [first]: readonly WalkthroughStep[]): string {
  const named =
    TOUR_NAMES[key] ??
    (key === 'guide'
      ? GUIDE_SECTIONS.find((section) => section.id === first?.section)?.title
      : first?.requiredTab === undefined
        ? undefined
        : tabName(first.requiredTab))
  return named === undefined ? 'the tour' : `the ${named} tour`
}

/**
 * Start an arbitrary spotlight tour from a list of steps (no-op if none is
 * left to show).
 *
 * `key` names the tour for the funnel and is required, so a launcher that
 * forgets one fails typecheck. A tour already running is closed first, and
 * only when this one will really start: it is reported through the funnel
 * (done on its last step, exit on any other) and nothing else, so no guide
 * section is marked completed and the walkthrough-seen key is not written.
 *
 * Something open over a page the tour shows (a drill, Zen) would hide what
 * its steps point at, so the tour asks to close it first and starts on a
 * yes (src/lib/tour-screen.ts). With nothing open it starts at once.
 */
export function startTour(steps: WalkthroughStep[], key: TourKey): void {
  if (!TOURS_AVAILABLE) return
  const here = untrack(activeTab)
  const tabs = [...new Set(steps.map((step) => step.requiredTab ?? here))]
  startWhenClear(tabs, tourName(key, steps), () => runTour(steps, key))
}

/** Starts the tour `startTour` was asked for, with nothing open over it. */
function runTour(steps: WalkthroughStep[], key: TourKey): void {
  const shown = steps.filter(
    (step) =>
      step.whenPresent !== true ||
      (typeof document !== 'undefined' &&
        document.querySelector(step.targetSelector) !== null),
  )
  if (shown.length === 0) return
  closeRunningTour()
  setTourSteps(shown)
  setWalkthroughActive(true)
  setWalkthroughStep(0)
  runningTourKey = key
  trackTour('tour_start', key, { of: shown.length })
}

/** Start the spotlight tour for a given tab (no-op if it has none). */
export function startPageTour(tab: ActiveTab): void {
  const steps = pageTourSteps(tab)
  if (steps === undefined) return
  const key = pageTourKey(tab)
  if (key === null) return
  const forView = forThisViewport(steps)
  if (forView.length === 0) return
  startTour(forView, key)
}

/**
 * The Guide section that tours a room whose tab has no page tour.
 *
 * Singing is the Guide's own subject: its first section, 'practice', has
 * always walked the singing stage, so the tab never had a page tour. The ways
 * into a room that ask for its tour (the plan's "Show me around" and the
 * Map's "Take the tour") ask the room tour door (src/lib/room-tour-door.ts),
 * which starts the tab's Merc tour where it has one and these otherwise
 * (startRoomTour in src/features/tours/room-tour.ts). Only those ways read
 * this: the page-tour offer, the sidebar's Tour button and the Guide still
 * ask `hasPageTour`, so Singing gains no first-visit offer and no second Tour
 * button from it.
 */
const ROOM_GUIDE_SECTIONS: Partial<Record<ActiveTab, string>> = {
  [TAB_SINGING]: 'practice',
}

/** The Guide section's steps for a room, for this viewport, or none. */
function roomSectionSteps(tab: ActiveTab): WalkthroughStep[] {
  const section = ROOM_GUIDE_SECTIONS[tab]
  return section === undefined ? [] : buildStepsFromSections([section])
}

/**
 * Whether a room has a tour of the Guide's kind: the tab's page tour when it
 * has one, else the Guide section that tours it (Singing's). False on the
 * native build, as `hasPageTour` is.
 */
export function hasGuideRoomTour(tab: ActiveTab): boolean {
  if (!TOURS_AVAILABLE) return false
  return hasPageTour(tab) || roomSectionSteps(tab).length > 0
}

/**
 * Start a room's tour of the Guide's kind: the tab's page tour when it has
 * one, else the Guide section that tours it, under the Guide's own 'guide'
 * key, as the Guide starts it. A no-op on the native build and for a room
 * with neither.
 */
export function startGuideRoomTour(tab: ActiveTab): void {
  if (!TOURS_AVAILABLE) return
  if (hasPageTour(tab)) {
    startPageTour(tab)
    return
  }
  const section = ROOM_GUIDE_SECTIONS[tab]
  if (section !== undefined) startWalkthrough([section])
}

/**
 * Start the voice-control tour.
 *
 * Its own starter rather than a bare `startTour(VOICE_TOUR_STEPS)`: the pill
 * step exists twice, once per viewport, and only `forThisViewport` knows to
 * drop the wrong one. Called that way it would spotlight a header pill that
 * is not there and then the same pill again.
 */
export function startVoiceTour(): void {
  startTour(forThisViewport(VOICE_TOUR_STEPS), 'voice')
}

export function nextWalkthroughStep(): void {
  const steps = tourSteps()
  if (walkthroughStep() < steps.length - 1) {
    setWalkthroughStep((s) => s + 1)
  } else {
    endWalkthrough('done')
  }
}

/** Skip to the next section, or end if last */
export function skipSection(): void {
  const steps = tourSteps()
  const current = steps[walkthroughStep()]
  if (current == null) {
    endWalkthrough()
    return
  }
  const currentSection = current.section
  if (
    currentSection === null ||
    currentSection === undefined ||
    currentSection === ''
  ) {
    endWalkthrough()
    return
  }
  markGuideSectionCompleted(currentSection)
  // Find first step in a later section
  const nextIdx = steps.findIndex(
    (s, i) => i > walkthroughStep() && s.section !== currentSection,
  )
  if (nextIdx >= 0) {
    setWalkthroughStep(nextIdx)
  } else {
    endWalkthrough()
  }
}

export function prevWalkthroughStep(): void {
  if (walkthroughStep() > 0) {
    setWalkthroughStep((s) => s - 1)
  }
}

/**
 * Close the tour. `reason` is what the funnel hears: `'done'` when the singer
 * reached the end, `'exit'` (the default) for every other way out. Nothing is
 * sent when no tour is running, and the key is cleared either way.
 */
export function endWalkthrough(reason: 'done' | 'exit' = 'exit'): void {
  if (runningTourKey !== null) {
    trackTour(reason === 'done' ? 'tour_done' : 'tour_exit', runningTourKey, {
      step: walkthroughStep() + 1,
      of: tourSteps().length,
    })
  }
  runningTourKey = null
  // Mark the guide section of the step the tour ends on as completed
  const steps = tourSteps()
  if (steps.length > 0 && walkthroughStep() >= 0) {
    const current = steps[walkthroughStep()]
    const sec = current?.section
    if (sec !== undefined && sec !== '') {
      markGuideSectionCompleted(sec)
    }
  }
  setWalkthroughActive(false)
  setWalkthroughStep(0)
  setTourSteps(WALKTHROUGH_STEPS)
  try {
    localStorage.setItem(WALKTHROUGH_KEY, '1')
  } catch {
    /* empty */
  }
}

// ── Feature Flags ───────────────────────────────────────────────────

const ADVANCED_FEATURES_KEY = 'pitchperfect_advanced_features'
const DEV_FEATURES_KEY = 'pitchperfect_dev_features'

// Initialize to IS_DEV defaults — initFeatureFlagsFromDb() overrides
// with persisted DB values on startup, eliminating the localStorage race.
// Also check localStorage so E2E tests can pre-seed flags via addInitScript.
const initialAdvanced =
  IS_DEV ||
  (typeof localStorage !== 'undefined' &&
    localStorage.getItem(ADVANCED_FEATURES_KEY) === 'true')
const initialDev =
  IS_DEV ||
  (typeof localStorage !== 'undefined' &&
    localStorage.getItem(DEV_FEATURES_KEY) === 'true')

const [advancedFeaturesEnabledState, setAdvancedFeaturesEnabledState] =
  createSignal(initialAdvanced)
const [devFeaturesEnabledState, setDevFeaturesEnabledState] =
  createSignal(initialDev)

export const advancedFeaturesEnabled = (): boolean =>
  advancedFeaturesEnabledState()

export const devFeaturesEnabled = (): boolean => devFeaturesEnabledState()

/** Persist a feature flag to the database layer (falls back to localStorage). */
async function persistFeatureFlag(key: string, value: boolean): Promise<void> {
  try {
    const db = await getDb()
    const repo = db.getRepository<FeatureFlag>('featureFlags')
    const existing = await repo.findAll({
      where: { key } as Partial<FeatureFlag>,
    })
    if (existing.length > 0) {
      await repo.update(existing[0].id, { value })
    } else {
      await repo.create({ key, value })
    }
  } catch {
    try {
      localStorage.setItem(key, String(value))
    } catch {
      /* empty */
    }
  }
}

export const setAdvancedFeaturesEnabled = (enabled: boolean): void => {
  setAdvancedFeaturesEnabledState(enabled)
  persistFeatureFlag(ADVANCED_FEATURES_KEY, enabled)
}

export const setDevFeaturesEnabled = (enabled: boolean): void => {
  setDevFeaturesEnabledState(enabled)
  persistFeatureFlag(DEV_FEATURES_KEY, enabled)
}

/** Sync feature flags from DB on startup. Call once after DB is ready. */
export async function initFeatureFlagsFromDb(): Promise<void> {
  try {
    const db = await getDb()
    const repo = db.getRepository<FeatureFlag>('featureFlags')
    const flags = await repo.findAll()
    for (const flag of flags) {
      if (flag.key === ADVANCED_FEATURES_KEY)
        setAdvancedFeaturesEnabledState(flag.value)
      if (flag.key === DEV_FEATURES_KEY) setDevFeaturesEnabledState(flag.value)
    }
  } catch {
    // DB not available, keep current signal values
  }
}

// ── App Crash / Error Handling ────────────────────────────────────────
export interface AppError {
  error: Error
  time: number
}

export const [appError, setAppError] = createSignal<AppError | null>(null)

export function setError(err: AppError | null): void {
  setAppError(err)
}
