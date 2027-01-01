// ============================================================
// Settings Store — every persisted user preference, plus its defaults
// ============================================================
//
// `SettingsConfig` is the shape; `DEFAULT_SETTINGS` is the fallback used on
// first run and on reset. Adding a setting means: extend the interface, give
// it a default here, then surface it in SettingsPanel.tsx -- a setting with no
// default silently reads `undefined` for every existing user.
//
// Also owns the pitch-detection tuning knobs (buffer size, sensitivity preset,
// accuracy tier) that the live analysis pipeline reads.

import type { PracticeScope, UiMode } from '@/features/tabs/constants'
import { IS_DEV } from '@/lib/defaults'
import type { PitchAlgorithm } from '@/lib/pitch-detector'
import type { ScoreMode } from '@/lib/score-window'
import { isScoreMode } from '@/lib/score-window'
import { nearestSensitivityPreset, SENSITIVITY_PRESETS, sensitivityConfigAt, sensitivityPositionForConfig, sensitivityPositionOf, } from '@/lib/sensitivity-scale'
import { createPersistedSignal } from '@/lib/storage'

export type { PitchAlgorithm }
export { SENSITIVITY_PRESETS }

export type PitchBufferSize = 512 | 1024 | 2048 | 4096
export const PITCH_BUFFER_SIZES: PitchBufferSize[] = [512, 1024, 2048, 4096]
export const PITCH_BUFFER_LABELS: Record<PitchBufferSize, string> = {
  512: '512',
  1024: '1K',
  2048: '2K',
  4096: '4K',
}
export const PITCH_BUFFER_DESCRIPTIONS: Record<PitchBufferSize, string> = {
  512: 'Lowest latency, less accurate on low notes',
  1024: 'Low latency, good for higher voices',
  2048: 'Balanced (recommended)',
  4096: 'High accuracy, more latency',
}

export type SensitivityPreset = 'quiet' | 'home' | 'noisy'
export type AccuracyTier = 'learning' | 'singer' | 'professional'
export type FontFamily = 'inter' | 'outfit' | 'plus-jakarta-sans' | 'system'
export type VocalRangePreset =
  | 'soprano'
  | 'mezzo-soprano'
  | 'alto'
  | 'tenor'
  | 'baritone'
  | 'bass'

/**
 * What each voice type can sing, and where it should be asked to start.
 *
 * In NOTES, not octaves. This table used to be three octave numbers a voice,
 * and an octave is too blunt an instrument for a voice: baritone and bass
 * were the same row (C2 to B4, start on A2), so a baritone's first scale ran
 * C2 to C3 -- a fourth below the bottom of a baritone's range -- and an alto
 * started on C3, under hers. The note values are the ones the rest of the app
 * already agreed on (`VOICE_MIDI_RANGES`, `VOICE_TYPE_BANDS`, the tooltips in
 * the voice-type selector); this was the one table that said otherwise, and
 * the one every exercise read.
 *
 *   lowMidi / highMidi   the comfortable range: two octaves, the textbook one
 *   anchorMidi           where an exercise starts. A natural note a fourth or
 *                        so above the bottom, so that a one-octave run up
 *                        from it stays clear of BOTH ends -- low in the middle
 *                        rather than dead centre, because a beginner strains
 *                        at the top long before the bottom
 *   defaultOctave        the octave of C-rooted material -- the library's C
 *                        major scales, the jam room's drills, a new melody in
 *                        the editor -- that sits inside the range. Those can
 *                        only move by octaves (their key is C), so this is
 *                        coarser than the anchor: every low voice gets C3 to
 *                        C4, every high one C4 to C5
 *   minOctave/maxOctave  the octaves a piano roll has to SHOW to cover the
 *                        range. Whole octaves because rows come in octaves
 *
 * `src/tests/vocal-range-presets.test.ts` pins the ladder: anchors strictly
 * rising from bass to soprano, every run inside its range, and every row
 * inside the band the voice-type detector uses for the same name.
 */
export interface VocalRange {
  label: string
  lowMidi: number
  highMidi: number
  anchorMidi: number
  minOctave: number
  maxOctave: number
  defaultOctave: number
}

export const VOCAL_RANGES: Record<VocalRangePreset, VocalRange> = {
  // C4 - C6, from E4
  soprano: {
    label: 'Soprano',
    lowMidi: 60,
    highMidi: 84,
    anchorMidi: 64,
    minOctave: 4,
    maxOctave: 6,
    defaultOctave: 4,
  },
  // A3 - A5, from C4
  'mezzo-soprano': {
    label: 'Mezzo-Soprano',
    lowMidi: 57,
    highMidi: 81,
    anchorMidi: 60,
    minOctave: 3,
    maxOctave: 5,
    defaultOctave: 4,
  },
  // F3 - F5, from A3
  alto: {
    label: 'Alto',
    lowMidi: 53,
    highMidi: 77,
    anchorMidi: 57,
    minOctave: 3,
    maxOctave: 5,
    defaultOctave: 4,
  },
  // C3 - C5, from E3
  tenor: {
    label: 'Tenor',
    lowMidi: 48,
    highMidi: 72,
    anchorMidi: 52,
    minOctave: 3,
    maxOctave: 5,
    defaultOctave: 3,
  },
  // G2 - G4, from C3
  baritone: {
    label: 'Baritone',
    lowMidi: 43,
    highMidi: 67,
    anchorMidi: 48,
    minOctave: 2,
    maxOctave: 4,
    defaultOctave: 3,
  },
  // E2 - E4, from A2
  bass: {
    label: 'Bass',
    lowMidi: 40,
    highMidi: 64,
    anchorMidi: 45,
    minOctave: 2,
    maxOctave: 4,
    defaultOctave: 3,
  },
}

export interface SettingsConfig {
  detectionThreshold: number
  sensitivity: number
  minConfidence: number
  minAmplitude: number
  bands: Array<{ threshold: number; band: number; color: string }>
  /** Optional for backwards compatibility with older persisted settings/tests. */
  tonicAnchor?: boolean
}

export interface ADSRConfig {
  attack: number
  decay: number
  sustain: number
  release: number
}

export type ReverbType = 'off' | 'room' | 'hall' | 'cathedral'

export interface ReverbConfig {
  wetness: number
  type: ReverbType
}

const ACCURACY_PRESETS: Record<
  AccuracyTier,
  Array<{ threshold: number; band: number; color: string }>
> = {
  learning: [
    { threshold: 15, band: 100, color: '#3fb950' },
    { threshold: 30, band: 90, color: '#58a6ff' },
    { threshold: 50, band: 75, color: '#2dd4bf' },
    { threshold: 75, band: 50, color: '#d29922' },
    { threshold: 999, band: 0, color: '#f85149' },
  ],
  singer: [
    { threshold: 8, band: 100, color: '#3fb950' },
    { threshold: 15, band: 90, color: '#58a6ff' },
    { threshold: 25, band: 75, color: '#2dd4bf' },
    { threshold: 40, band: 50, color: '#d29922' },
    { threshold: 999, band: 0, color: '#f85149' },
  ],
  professional: [
    // 1, not 0: bands are consumed as `avgCents <= threshold`, so a 0-cent
    // Perfect band is unreachable on a continuous pitch trace — and the
    // Accuracy Bands editor's own Perfect field declares min="1".
    { threshold: 1, band: 100, color: '#3fb950' },
    { threshold: 3, band: 90, color: '#58a6ff' },
    { threshold: 8, band: 75, color: '#2dd4bf' },
    { threshold: 15, band: 50, color: '#d29922' },
    { threshold: 999, band: 0, color: '#f85149' },
  ],
}

export const DEFAULT_SETTINGS: SettingsConfig = {
  // 'quiet' — the most forgiving row in the table, and the right first guess
  // for a profile nothing has measured yet. This literal IS the starting
  // point for every fresh browser, and the failure modes are not symmetric:
  // thresholds set too high read as a dead mic (nothing registers, and there
  // is no feedback to tell you why), while thresholds set too low let a
  // little room noise through — visible, self-explanatory, and fixable.
  // 'noisy' was the original default and produced exactly the first failure.
  // Anyone in a loud room can pick their own row, or run auto-calibrate,
  // which measures and chooses properly.
  ...SENSITIVITY_PRESETS.quiet,
  bands: ACCURACY_PRESETS.learning,
  tonicAnchor: false,
}

export const DEFAULT_ADSR: ADSRConfig = {
  attack: 10,
  decay: 100,
  sustain: 70,
  release: 200,
}

export const DEFAULT_REVERB: ReverbConfig = {
  wetness: 30,
  type: 'room',
}

// ── TODO: Merge custom settings from UVR branch with dev settings ─────────────────────────────
// The dev branch has new settings in the multi-setting form in SettingsPanel.
// We need to add: perfect pitch sensitivity sliders, camera preview toggle,
// and other UVR-specific controls while maintaining backward compatibility.

export const [sensitivityPreset, _setSensitivityPreset] =
  createPersistedSignal<SensitivityPreset>(
    'pitchperfect_sensitivity_preset',
    // Must match DEFAULT_SETTINGS above — the label and the thresholds
    // are two halves of one choice, and disagreeing means the panel
    // shows a preset the numbers do not reflect.
    'quiet',
  )

/**
 * Users who applied the Professional tier before its Perfect threshold was
 * fixed have a 0 persisted — a band `avgCents <= threshold` can never enter.
 * Heal scoring bands (band > 0) to the editor's own floor of 1 on every
 * read; the catch-all row (band 0) keeps its sentinel threshold.
 */
function healBands(parsed: SettingsConfig): SettingsConfig {
  if (!Array.isArray(parsed.bands)) return parsed
  return {
    ...parsed,
    bands: parsed.bands.map((b) =>
      b.band > 0 && b.threshold < 1 ? { ...b, threshold: 1 } : b,
    ),
  }
}

export const [settings, setSettings] = createPersistedSignal<SettingsConfig>(
  'pitchperfect_settings',
  DEFAULT_SETTINGS,
  { deserializer: (item) => healBands(JSON.parse(item) as SettingsConfig) },
)

/**
 * Where the room slider sits, 0 (Quiet) to 100 (Noisy).
 *
 * Seeded from the thresholds already persisted rather than from a constant,
 * so a singer who set Noisy two releases ago opens the slider at Noisy
 * instead of watching it read Quiet and silently rewrite their gate. Declared
 * after `settings` because it reads it.
 */
export const [sensitivityPosition, _setSensitivityPosition] =
  createPersistedSignal<number>(
    'pitchperfect_sensitivity_position',
    sensitivityPositionForConfig(settings()),
  )

export const [adsr, setAdsr] = createPersistedSignal<ADSRConfig>(
  'pitchperfect_adsr',
  DEFAULT_ADSR,
)

export const [reverbConfig, setReverbConfigSignal] =
  createPersistedSignal<ReverbConfig>('pitchperfect_reverb', DEFAULT_REVERB)

export const [fontFamily, setFontFamily] = createPersistedSignal<FontFamily>(
  'pitchperfect_font',
  'inter',
)

export const [vocalRangePreset, setVocalRangePreset] =
  createPersistedSignal<VocalRangePreset>('pitchperfect_vocal_range', 'tenor')

// ── Voice control ──────────────────────────────────────────────
// 'webspeech' is the browser recognizer (instant start, needs Chrome/Edge/
// Safari and network); 'local' runs whisper-tiny on-device via the
// voice-stt worker (one-time model download, offline, audio never leaves
// the machine); 'moonshine' is the experimental on-device alternative for
// latency comparison.
export type VoiceControlEngine = 'webspeech' | 'local' | 'moonshine'

export const [voiceControlEngine, setVoiceControlEngine] =
  createPersistedSignal<VoiceControlEngine>(
    'pitchperfect_voice_engine',
    'webspeech',
  )

/** While music plays, require commands to start with the wake word
 *  ("Mercury, from the top") so backing-track lyrics cannot drive the
 *  transport without headphones. */
export const [voiceWakeWordWhilePlaying, setVoiceWakeWordWhilePlaying] =
  createPersistedSignal<boolean>(
    'pitchperfect_voice_wake_word_while_playing',
    false,
  )

// ── Setters ─────────────────────────────────────────────────────────

export function setSensitivityPresetValue(value: SensitivityPreset): void {
  _setSensitivityPreset(value)
}

export function applySensitivityPreset(preset: SensitivityPreset): void {
  applySensitivityPosition(sensitivityPositionOf(preset))
}

/**
 * Move to any point on the room scale, named stop or not.
 *
 * This is the ONLY writer of the three halves of one choice — the slider
 * position, the thresholds, and the preset label. `applySensitivityPreset`
 * routes through it for the same reason: two writers is how the label ends up
 * describing numbers it does not reflect, which the comment on
 * `sensitivityPreset` above has been warning about for two settings.
 *
 * At a stop the interpolation returns that preset's own numbers, so the
 * three-button path behaves exactly as it did before the slider existed.
 */
export function applySensitivityPosition(position: number): void {
  const config = sensitivityConfigAt(position)
  setSettings((s) => ({ ...s, ...config }))
  _setSensitivityPosition(position)
  _setSensitivityPreset(nearestSensitivityPreset(position))
}

export function setDetectionThreshold(value: number): void {
  setSettings((s) => ({
    ...s,
    detectionThreshold: Math.max(0.05, Math.min(0.2, value)),
  }))
}

export function setSensitivity(value: number): void {
  setSettings((s) => ({
    ...s,
    sensitivity: Math.max(1, Math.min(10, value)),
  }))
}

export function setMinConfidence(value: number): void {
  setSettings((s) => ({
    ...s,
    minConfidence: Math.max(0.3, Math.min(0.9, value)),
  }))
}

export function setMinAmplitude(value: number): void {
  setSettings((s) => ({
    ...s,
    minAmplitude: Math.max(1, Math.min(10, value)),
  }))
}

export function setTonicAnchor(enabled: boolean): void {
  setSettings((s) => ({ ...s, tonicAnchor: enabled }))
}

export function setBand(index: number, threshold: number): void {
  // Floor at 1: the editor's fields declare min="1", but its handler parses
  // a cleared field to 0 — and a 0-cent band is unreachable (`<=` on an
  // absolute deviation). Non-finite input lands on the floor too.
  const safe = Number.isFinite(threshold)
    ? Math.max(1, Math.round(threshold))
    : 1
  setSettings((s) => {
    const bands = [...s.bands]
    bands[index] = { ...bands[index], threshold: safe }
    bands.sort((a, b) => a.threshold - b.threshold)
    return { ...s, bands }
  })
}

export function getBandRating(avgCents: number | null): number {
  if (avgCents === null) return 0
  const currentBands = settings().bands
  for (const b of currentBands) {
    if (avgCents <= b.threshold) return b.band
  }
  return 0
}

export function setAttack(value: number): void {
  setAdsr((a) => ({ ...a, attack: Math.max(0, Math.min(1000, value)) }))
}

export function setDecay(value: number): void {
  setAdsr((a) => ({ ...a, decay: Math.max(0, Math.min(1000, value)) }))
}

export function setSustain(value: number): void {
  setAdsr((a) => ({ ...a, sustain: Math.max(0, Math.min(100, value)) }))
}

export function setRelease(value: number): void {
  setAdsr((a) => ({ ...a, release: Math.max(0, Math.min(2000, value)) }))
}

export function setReverbWetness(value: number): void {
  setReverbConfigSignal((c) => ({
    ...c,
    wetness: Math.max(0, Math.min(100, value)),
  }))
}

export function setReverbType(type: ReverbType): void {
  setReverbConfigSignal((c) => ({ ...c, type }))
}

// ── Grid Lines ──────────────────────────────────────────────────────
export const [gridLinesVisible, setGridLinesVisible] =
  createPersistedSignal<boolean>('pitchperfect_grid', true)

// ── Compose hover hints ─────────────────────────────────────────────
// Floating tooltip near the cursor in the piano roll naming the hovered
// note (or drum piece, which it also auditions). Toolbar View group toggle.
export const [composeHintsVisible, setComposeHintsVisible] =
  createPersistedSignal<boolean>('pitchperfect_compose_hints', true)

// ── Sheet interaction mode ──────────────────────────────────────────
// The score's pointer behavior when editing is available: 'edit' places
// notes on click (with the hover ghost), 'scrub' turns clicks and drags
// into transport seeking, Guitar-Pro style. Toggled in the sheet header.
export type SheetInteractionMode = 'edit' | 'scrub'
export const [sheetInteractionMode, setSheetInteractionMode] =
  createPersistedSignal<SheetInteractionMode>('pitchperfect_sheet_mode', 'edit')

// ── Swipe-to-change-tabs (mobile) ───────────────────────────────────
// Opt-in and OFF by default: with the bottom tab bar now the primary way
// to move between views on a phone, a half-screen horizontal swipe was
// firing accidental tab changes. Users who want the gesture can re-enable
// it in Settings → Display & Controls.
export const [swipeNavEnabled, setSwipeNavEnabled] =
  createPersistedSignal<boolean>('pitchperfect_swipe_nav', false)

/**
 * "Flame mode" — visual fire effect on the currently-playing note
 * during practice/playback. Persisted so it survives reloads. Toggleable
 * from the Settings panel and (in v3+) the practice toolbar.
 */
export const [flameMode, setFlameMode] = createPersistedSignal<boolean>(
  'pitchperfect_flame_mode',
  false,
)

/**
 * Color-code already-played notes by their pitch-accuracy rating
 * (perfect → green, off → red, with a smooth ramp in between).
 * Practice tab only. Persisted so it survives reloads.
 */
export const [colorCodeNotes, setColorCodeNotes] =
  createPersistedSignal<boolean>('pitchperfect_color_code_notes', true)

/** Show the Practice sidebar note list. Hidden by default to reduce clutter. */
export const [showSidebarNoteList, setShowSidebarNoteList] =
  createPersistedSignal<boolean>(
    'pitchperfect_sidebar_note_list_visible_v2',
    false,
  )

/**
 * Show a numeric accuracy percentage (0-100%) on each played note
 * in the PitchCanvas and NoteList. Defaults on so the user sees the
 * new behavior immediately.
 */
export const [showAccuracyPercent, setShowAccuracyPercent] =
  createPersistedSignal<boolean>('pitchperfect_accuracy_percent', IS_DEV)

// ── Pitch Detection Algorithm ─────────────────────────────────────
//
// Choose between YIN (classic, well-tested) and McLeod Pitch Method
// (MPM — better harmonic handling, fewer octave errors on complex
// timbres). Default: MPM.
export const [pitchAlgorithm, setPitchAlgorithm] =
  createPersistedSignal<PitchAlgorithm>('pitchperfect_pitch_algorithm', 'mpm')

export const [pitchBufferSize, setPitchBufferSize] =
  createPersistedSignal<PitchBufferSize>('pitchperfect_pitch_buffer_size', 2048)

// ── Custom Scales ─────────────────────────────────────────────────
//
// Persisted map of user-created scales: { "My Scale": ["C","D","E",...] }
// Reactive so the sidebar dropdown auto-updates when scales are
// saved/deleted from the ScaleBuilder.
export type CustomScalesMap = Record<string, string[]>

export const [customScales, setCustomScales] =
  createPersistedSignal<CustomScalesMap>('pitchperfect_custom_scales', {})

/** Save (or overwrite) a named custom scale. */
export function saveCustomScale(name: string, notes: string[]): void {
  setCustomScales((prev) => ({ ...prev, [name]: notes }))
}

/** Delete a named custom scale. */
export function deleteCustomScale(name: string): void {
  setCustomScales((prev) => {
    const next = { ...prev }
    delete next[name]
    return next
  })
}

/** Restore a previously deleted custom scale (undo support). */
export function restoreCustomScale(name: string, notes: string[]): void {
  setCustomScales((prev) => ({ ...prev, [name]: notes }))
}

/** Encode a custom scale as the scale-type string used by the dropdown. */
export function customScaleTypeId(name: string, notes: string[]): string {
  return `custom:${name}:${notes.join(',')}`
}

/** Check whether a scale-type string represents a custom scale. */
export function isCustomScaleType(st: string): boolean {
  return st.startsWith('custom:')
}

/** Parse a custom scale-type string into { name, notes }. */
export function parseCustomScaleType(
  st: string,
): { name: string; notes: string[] } | null {
  if (!st.startsWith('custom:')) return null
  const parts = st.split(':')
  if (parts.length < 3) return null
  return { name: parts[1], notes: parts[2].split(',') }
}

// ── Character-themed playback sounds ───────────────────────────────
//
// Each guide character maps to a different timbre + small detune /
// volume nudge so the practice tab "feels" different per persona.
// The user picks a character via <CharacterIcons> in the sidebar; the
// EngineContext effect listens to `selectedCharacter` and (when
// `characterSounds` is enabled) calls `audioEngine.setInstrument(...)`
// with the mapped instrument. Disabling the toggle restores the
// instrument the user picked from the dropdown in Settings.
export type CharacterName =
  | 'blaze'
  | 'aria'
  | 'flux'
  | 'luna'
  | 'glint'
  | 'echo'
  | 'harmony'
  | 'nova'
  | 'spark'

export interface CharacterInfo {
  name: CharacterName
  displayName: string
  title: string
  description: string
}

export const CHARACTER_INFO: Record<CharacterName, CharacterInfo> = {
  aria: {
    name: 'aria',
    displayName: 'Aria',
    title: 'Loud Guide',
    description:
      'Boosted piano guide to help you stay on track and hear notes clearly over your own voice.',
  },
  echo: {
    name: 'echo',
    displayName: 'Echo',
    title: 'Quiet Whisper',
    description:
      'Low-volume piano backdrop that stays out of your way, perfect if you already know the melody.',
  },
  harmony: {
    name: 'harmony',
    displayName: 'Harmony',
    title: 'Harmonic Blend',
    description:
      'Plays a matching third on top of your target note, making singing exercises feel like a duet!',
  },
  nova: {
    name: 'nova',
    displayName: 'Nova',
    title: 'Octave Anchor',
    description:
      'Plays a sub-octave double to provide a deep harmonic foundation, ideal for lower registers.',
  },
  spark: {
    name: 'spark',
    displayName: 'Spark',
    title: 'Percussive Tap',
    description:
      'Plays short, staccato plucked notes to help you practice rhythmic timing and precise pitch onset.',
  },
  blaze: {
    name: 'blaze',
    displayName: 'Blaze',
    title: 'Playful Synth',
    description:
      'A fun, energetic retro synthesizer voice with a lively wobble to keep practice engaging.',
  },
  flux: {
    name: 'flux',
    displayName: 'Flux',
    title: 'Retro Organ',
    description:
      'A steady, sustained organ tone that provides solid pitch guidance.',
  },
  luna: {
    name: 'luna',
    displayName: 'Luna',
    title: 'Lush Strings',
    description:
      'A rich, warm ensemble that pads the background with sustained harmony.',
  },
  glint: {
    name: 'glint',
    displayName: 'Glint',
    title: 'Pure Tone',
    description:
      'A clean, simple sine wave with no harmonics for precise, undistracted pitch matching.',
  },
}

export const [selectedCharacter, setSelectedCharacter] =
  createPersistedSignal<CharacterName>('pitchperfect_character', 'aria')

export const [characterSounds, setCharacterSounds] =
  createPersistedSignal<boolean>('pitchperfect_character_sounds', true)

// ── App scope & UI mode ─────────────────────────────────────────
// practiceScope filters the app to one instrument's surface; uiMode picks
// between the full app ('advanced') and a practice-first UI ('simple').
// Tab visibility itself is derived in features/tabs/constants.ts.

export const [practiceScope, setPracticeScope] =
  createPersistedSignal<PracticeScope>('pitchperfect_practice_scope', 'all', {
    validator: (v): v is PracticeScope =>
      v === 'all' || v === 'singing' || v === 'guitar' || v === 'piano',
  })

export const [uiMode, setUiMode] = createPersistedSignal<UiMode>(
  'pitchperfect_ui_mode',
  'advanced',
  {
    validator: (v): v is UiMode => v === 'advanced' || v === 'simple',
  },
)

const SHOW_PLAYBACK_SETUP_KEY = 'pitchperfect_show_playback_setup_label'
const SHOW_STATS_KEY = 'pitchperfect_show_stats'
const SHOW_PITCH_DISPLAY_KEY = 'pitchperfect_show_pitch_display'

export const [showPlaybackSetupInfo, setShowPlaybackSetup] =
  createPersistedSignal<boolean>(SHOW_PLAYBACK_SETUP_KEY, true)
export const [showStats, setShowStats] = createPersistedSignal<boolean>(
  SHOW_STATS_KEY,
  true,
)
export const [showPitchDisplay, setShowPitchDisplay] =
  createPersistedSignal<boolean>(SHOW_PITCH_DISPLAY_KEY, true)

const SHOW_MASCOT_KEY = 'pitchperfect_show_mascot'
// Merc, the singing-page mascot dock. Shown by default; users who prefer a
// distraction-free canvas can hide it. Affects the Practice/singing HUD dock
// only — not the welcome or session-celebration Mercs.
export const [showMascot, setShowMascot] = createPersistedSignal<boolean>(
  SHOW_MASCOT_KEY,
  true,
)

/**
 * On phones the singing HUD cards (accuracy / sessions / pitch monitor) are
 * large enough to crowd the canvas, so they're hidden by default — only the
 * compact status chip and the live on-canvas pitch line stay. This toggle lets
 * the user reveal them; it has no effect on desktop, where the cards follow
 * showStats / showPitchDisplay as before. Persisted per device.
 */
export const [singingHudMobileOpen, setSingingHudMobileOpen] =
  createPersistedSignal<boolean>('pitchperfect_singing_hud_mobile', false)

/**
 * Show the legacy live-history panel (frequency / waveform bars) below the
 * practice canvas. Off by default — the in-canvas pitch monitor covers this
 * now, and hiding it reclaims vertical space.
 */
export const [showHistoryPanel, setShowHistoryPanel] =
  createPersistedSignal<boolean>('pitchperfect_show_history_panel', false)

/**
 * Show the practice-result popup modal after a run completes
 * (once mode, repeat mode, or session). Off by default so the
 * overlay doesn't interrupt the user after every run.
 */
const SHOW_PRACTICE_RESULT_POPUP_KEY = 'pitchperfect_show_practice_result_popup'
export const [showPracticeResultPopup, setShowPracticeResultPopup] =
  createPersistedSignal<boolean>(SHOW_PRACTICE_RESULT_POPUP_KEY, false)

/**
 * Show the jumping ball during playback mode. On by default.
 */
const SHOW_PLAYBACK_BALL_KEY = 'pitchperfect_show_playback_ball'
export const [showPlaybackBall, setShowPlaybackBall] =
  createPersistedSignal<boolean>(SHOW_PLAYBACK_BALL_KEY, true)

/**
 * Show the jumping ball during Focus mode. On by default — Focus mode
 * is explicitly for visual pitch tracking.
 */
const SHOW_FOCUS_BALL_KEY = 'pitchperfect_show_focus_ball'
export const [showFocusBall, setShowFocusBall] = createPersistedSignal<boolean>(
  SHOW_FOCUS_BALL_KEY,
  true,
)

/**
 * Show the playhead vertical line during playback/pause. Off by default.
 * When off, users rely solely on the jumping ball for position tracking.
 */
const SHOW_PLAYHEAD_KEY = 'pitchperfect_show_playhead'
export const [showPlayhead, setShowPlayhead] = createPersistedSignal<boolean>(
  SHOW_PLAYHEAD_KEY,
  false,
)

/**
 * Hide non-essential stage controls while singing or playing a song.
 * On from the start; shared by Preferences -> Display, Karaoke Night's
 * More drawer, and the app's Settings -> Rooms.
 */
const HIDE_CONTROLS_WHILE_SINGING_KEY =
  'pitchperfect_hide_controls_while_singing'
export const [hideControlsWhileSinging, setHideControlsWhileSinging] =
  createPersistedSignal<boolean>(HIDE_CONTROLS_WHILE_SINGING_KEY, true)

// ── Score mode ─────────────────────────────────────────────────────────
// Which part of a sung note counts toward its score; the window itself is
// defined in @/lib/score-window. Default 'settled' (skip the slide-in) —
// the engine's own default must match.

export const [scoreMode, setScoreMode] = createPersistedSignal<ScoreMode>(
  'pitchperfect_score_mode',
  'settled',
  { validator: isScoreMode },
)

// ── Accuracy Presets ───────────────────────────────────────────────────

export const [accuracyTier, _setAccuracyTier] =
  createPersistedSignal<AccuracyTier>('pitchperfect_accuracy_tier', 'singer')

// Each accuracy tier implies a different mic sensitivity.
// "quiet" has the LOWEST thresholds (most forgiving, easiest to trigger) —
// perfect for beginners who need the tracker to pick up anything.
// "noisy" has the HIGHEST thresholds (requires strong, clean signal) —
// suited for pros who want to filter out everything but precise singing.
const TIER_SENSITIVITY: Record<AccuracyTier, SensitivityPreset> = {
  learning: 'quiet',
  singer: 'home',
  professional: 'noisy',
}

// Each tier also implies how much of a note is scored, one rung apart:
// a learner is still finding notes (trim the slide in and the release out),
// a singer is judged once the note has settled, a professional on all of it.
// Picking a mode by hand in Settings afterwards still overrides this.
const TIER_SCORE_MODE: Record<AccuracyTier, ScoreMode> = {
  learning: 'core',
  singer: 'settled',
  professional: 'full',
}

/** Apply accuracy tier preset to current settings */
export function applyAccuracyTier(tier: AccuracyTier): void {
  const bands = ACCURACY_PRESETS[tier]
  const base = SENSITIVITY_PRESETS[TIER_SENSITIVITY[tier]]
  setSettings((s) => ({
    ...base,
    bands,
    tonicAnchor: s.tonicAnchor,
  }))
  _setSensitivityPreset(TIER_SENSITIVITY[tier])
  setScoreMode(TIER_SCORE_MODE[tier])
  _setAccuracyTier(tier)
}

/** Get current accuracy tier preset information */
export function getAccuracyTierInfo(tier: AccuracyTier): {
  label: string
  description: string
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced'
} {
  const info = {
    learning: {
      label: 'Learning',
      description:
        'Perfect pitch means being within 15 cents of the target note. Great for beginners.',
      difficulty: 'Beginner',
    },
    singer: {
      label: 'Singer',
      description:
        'Perfect pitch means being within 8 cents of the target note. For intermediate singers.',
      difficulty: 'Intermediate',
    },
    professional: {
      label: 'Professional',
      description:
        'Perfect pitch means being within 1 cent of the target note. For advanced virtuosos.',
      difficulty: 'Advanced',
    },
  } as const
  return info[tier]
}
