// ============================================================
// The website's Settings, in English: General to Credits
// ============================================================
//
// Every state of settings-panel.fixture.tsx, line by line, and the word over
// the page where nothing can open the list of commands. Written on the code
// as it was before its words became messages.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('./account/AccountSection', () => ({ AccountSection: () => null }))
vi.mock('./billing/PricingPanel', async () => {
  const { late, PRICES } = await import('./settings-panel.fixture')
  return { PricingPanel: late(PRICES) }
})
vi.mock('./MicSensitivitySlider', () => ({ MicSensitivitySlider: () => null }))
vi.mock('./VocalRangeSelector', () => ({ VocalRangeSelector: () => null }))
vi.mock('@/features/mic-check/MicCheckPanel', async () => {
  const { late, MIC_CHECK } = await import('./settings-panel.fixture')
  return { MicCheckPanel: late(MIC_CHECK) }
})
vi.mock('@/features/onboarding/FirstLight', () => ({ FirstLight: () => null }))

import { notifications, resetNotifications } from '@/stores/notifications-store'
import { saidIn } from '@/tests/helpers/said-in'
import type { PanelState } from './settings-panel.fixture'
import { askForTheCommands, clearAway, MIC_CHECK, PANEL_STATES, PRICES, setOut, } from './settings-panel.fixture'

const TABS = [
  'Settings',
  'General',
  'Practice',
  'Karaoke',
  'Display & Controls',
  'Sync',
  'Credits',
]

// ── General ──

const ACCOUNT = ['Account']
const STARTED = [
  'Getting started',
  'Replay the guided intro, or make another voiceprint any time in the Voice Mirror (a free 60-second run; no need to redo the intro). Every voiceprint stacks in your history above.',
]
const APP_MODE = [
  'App Mode',
  'Scope the app to what you practice, and choose how much interface you want. Simple mode shows only the practice tabs for your instrument (plus Settings): a focused, distraction-free view.',
  'I practice',
  'Everything',
  'Singing',
  'Guitar',
  'Piano',
  'Interface',
  'Advanced: the full app',
  'Simple: practice only',
]
const GUIDED_PATH = [
  'Guided Path',
  'The Ascent normally opens one week at a time as you practice. Turn this on to unlock every week now. Jump ahead to preview a week or try its drills. Your rings and streak are unaffected.',
  'Explore all weeks',
  'Unlock the whole path instead of week-by-week',
]
const general = (...buttons: string[]): string[] => [
  ...TABS,
  ...ACCOUNT,
  ...STARTED,
  ...buttons,
  ...APP_MODE,
  ...GUIDED_PATH,
]

// ── Practice ──

const CHECK = [
  'Microphone Check',
  'Hear what reaches MercuryPitch, see every connected input and which one is in charge, and catch the moment your input switches, pauses or drops out.',
]
const ROOM = [
  'Sensitivity Presets',
  'How much of the room to ignore. Drag between the named rooms when neither one is quite right, and watch the meter to see what is reaching us.',
]
const VOICE_RANGE = [
  'Singing Voice Range',
  'Set your natural singing voice range. This will automatically adjust the default octave for new exercises.',
  "Don't know? Find my voice",
  'Full range test (advanced)',
]
const TIER = [
  'Accuracy Tier',
  'Choose your skill level. Perfect pitch means being within the specified number of cents of the target note.',
  'name: Accuracy tier',
  'tip: Perfect within 15 cents. Great for beginners starting out.',
  'Learning',
  '±15 cents',
  'tip: Perfect within 8 cents. Good for intermediate singers.',
  'Singer',
  '±8 cents',
  'tip: Perfect within 1 cent. Advanced virtuoso level.',
  'Professional',
  '±1 cent',
]
const SCORING = [
  'Scoring',
  "How much of each note counts toward its score. Skipping the start forgives the slide into a note. Picking an accuracy tier above resets this to the tier's own mode.",
  'Score window',
  'Strict',
  'Standard',
  'Relaxed',
]
const STRICT = 'The whole note counts, the slide into it included.'
const STANDARD = 'The first 15% of each note (the slide in) is not scored.'
const RELAXED = 'The first and last 15% of each note are not scored.'

const ALGORITHM = [
  'Pitch Algorithm',
  'Select the pitch detection algorithm. YIN is the classic, well-tested choice. MPM (McLeod), the default, handles harmonics better and makes fewer octave errors on complex timbres.',
  'Algorithm',
  'YIN (Classic)',
  'MPM (McLeod)',
]
const buffer = (chosen: string): string[] => [
  'Buffer Size',
  'name: Buffer size',
  'tip: Lowest latency, less accurate on low notes',
  '512',
  'tip: Low latency, good for higher voices',
  '1K',
  'tip: Balanced (recommended)',
  '2K',
  'tip: High accuracy, more latency',
  '4K',
  chosen,
]

const LATENCY = [
  'Microphone Latency',
  'How long your device takes to play a sound and capture one. Once measured, scoring lines your voice up with the reference instead of blaming you for the delay.',
  'Round-trip offset',
]
const NOT_MEASURED = ['Measure', 'Not measured. Scoring is uncompensated.']

interface Values {
  threshold: string
  sensitivity: string
  confidence: string
  amplitude: string
  attack: string
  decay: string
  sustain: string
  release: string
  speed: string
  wet: string
}
/** As a browser that is new to the app has them. */
const NEW: Values = {
  threshold: '0.05',
  sensitivity: '7',
  confidence: '30%',
  amplitude: '1',
  attack: '10 ms',
  decay: '100 ms',
  sustain: '70 %',
  release: '200 ms',
  speed: '1.00 x',
  wet: '30 %',
}

const detection = (at: Values): string[] => [
  'Pitch Detection',
  'Detection Threshold',
  at.threshold,
  'Lower = stricter pitch detection',
  'Sensitivity',
  at.sensitivity,
  'Higher = more responsive to quiet signals',
  'Min Confidence',
  at.confidence,
  'Minimum confidence to accept a pitch',
  'Min Amplitude',
  at.amplitude,
  'Minimum signal loudness required (applies to all algorithms).',
]
const AIDS = [
  'Practice Aids',
  'Tonic Anchor Tone',
  'Play a reference tone at the start of each run to help lock in to the key',
  'Break Reminders',
  'Count how long you have been singing and prompt you to rest your voice. Only mic-on time counts, and the break only counts down while the mic is off.',
]
const BREAKS = [
  'Sing For (minutes)',
  'How much singing before a rest is suggested (5-120)',
  'Rest For (minutes)',
  'How long the break runs once it starts (1-30)',
]
const VOICE_CONTROL = [
  'Voice Control',
  'Control playback with your voice. Turn on the mic pill (bottom-left, or press V), then speak a command: "play", "pause", "from the top", "loop off". Navigation works too: "go to karaoke", "go to guitar night", "go home". To see every phrase, press Shift+V or ask aloud: "what can I say".',
  'Forgotten what a song is called? Say "what song is this" and sing a few bars. Mercury Sing listens and matches it against your library, and you pick from the results by saying "sing number two".',
  'Command list',
  'Take the tour',
  'Recognition Engine',
  'Browser (Web Speech API)',
  'On-device (Whisper)',
  'On-device (Moonshine, experimental)',
  'Browser is instant to start but needs Chrome, Edge or Safari and a network. On-device downloads a small model once, then works offline and keeps audio on this machine; the pill shows its speech-to-text time. Moonshine is an alternative on-device model for comparing latency against Whisper.',
  'Require "Mercury" While Playing',
  'While a track is playing, commands must start with "Mercury" ("Mercury, from the top") so backing-track lyrics cannot drive the transport through speakers.',
]
const BANDS = [
  'Accuracy Bands',
  'Define how many cents off is "Perfect", "Good", etc.',
  'Perfect (≤ cents)',
  'Excellent (≤ cents)',
  'Good (≤ cents)',
  'Okay (≤ cents)',
]
const current = (at: Values): string[] => [
  'Current Values',
  `Threshold: ${at.threshold}`,
  `Sensitivity: ${at.sensitivity}`,
  `Min Confidence: ${at.confidence}`,
  `Min Amplitude: ${at.amplitude}`,
]
const envelope = (at: Values): string[] => [
  'Tone Envelope (ADSR)',
  'Adjust the Attack, Decay, Sustain, Release envelope for note playback.',
  'Attack',
  at.attack,
  'Time to reach full volume',
  'Decay',
  at.decay,
  'Time to fall to sustain level',
  'Sustain',
  at.sustain,
  'Volume during note held',
  'Release',
  at.release,
  'Time to fade after note ends',
]
const playback = (at: Values): string[] => [
  'Playback Speed',
  'Adjust the playback speed of the practice melody.',
  'Speed',
  at.speed,
  '0.25 x = slowest, 2.0 x = fastest',
  'Reverb',
  'Add reverb (echo) to the practice playback for a richer sound.',
  'Type',
  'Off',
  'Room',
  'Hall',
  'Cathedral',
  'Wet Mix',
  at.wet,
  'How much reverb vs dry signal',
]

const practice = (
  own: {
    check?: string
    scored?: string
    buffer?: string[]
    delay?: string[]
    breaks?: string[]
    at?: Values
  } = {},
): string[] => [
  ...TABS,
  ...CHECK,
  own.check ?? MIC_CHECK,
  ...ROOM,
  ...VOICE_RANGE,
  ...TIER,
  ...SCORING,
  own.scored ?? RELAXED,
  ...ALGORITHM,
  ...(own.buffer ?? []),
  ...LATENCY,
  ...(own.delay ?? NOT_MEASURED),
  ...detection(own.at ?? NEW),
  ...AIDS,
  ...(own.breaks ?? []),
  ...VOICE_CONTROL,
  ...BANDS,
  ...current(own.at ?? NEW),
  ...envelope(own.at ?? NEW),
  ...playback(own.at ?? NEW),
]

// ── Karaoke and Credits ──

const KARAOKE = [
  ...TABS,
  'Song Preparation',
  'How a song is turned into karaoke stems. On-device separation is free and private but needs a capable machine. Cloud GPU separation uses credits; the Credits tab shows what each song costs. Automatic picks the cloud while your account has credits, and this device when it has none.',
  'Separation',
  'Automatic',
  'On this device (free)',
  'Cloud GPU (uses credits)',
  'On-device separation is unavailable on low-power hardware such as televisions. Prepare songs on a phone or computer and open them here.',
  'Mercury Sing',
  'Every separated song can be fingerprinted so humming or singing it later finds the track in your library.',
  'Get songs ready to find by singing',
  "Fingerprint each song's vocal stem after separation. Off skips about a second of work per song and leaves new songs unsearchable by voice.",
  'Auto-denoise stems',
  'Clean the vocal stem before fingerprinting it. Helps on noisy separations; turn it off if clean stems are matching poorly.',
  'Key Change',
  'The key control beside the playback speed moves a song up or down to suit your voice. The song keeps its speed.',
  'Leave drums unshifted',
  'Drums have no key, and shifting them softens their attack. On keeps them crisp and in time; off shifts them with everything else.',
]
const CREDITS = [
  ...TABS,
  'Credits',
  'Credits pay only for separating songs on the Cloud GPU. Everything that runs on your device is free, forever.',
]
const LOADING = 'Loading…'

const SAYS: Record<PanelState, string[]> = {
  General: general(
    'Replay the intro',
    'Create another voiceprint',
    'Open Glass',
  ),
  // The wait's own words stand in the button, after its name.
  'General, each button pressed': general(
    'Replay the introLoading the intro…',
    'Create another voiceprintOpening the Voice Mirror…',
    'Open GlassOpening Glass…',
  ),
  Practice: practice(),
  'Practice, its mic check on the way': practice({ check: LOADING }),
  'Practice, scored without the slide in': practice({ scored: STANDARD }),
  'Practice, the whole note scored': practice({ scored: STRICT }),
  'Practice, a buffer of 512': practice({
    buffer: buffer('Lowest latency, less accurate on low notes'),
  }),
  'Practice, a buffer of 1024': practice({
    buffer: buffer('Low latency, good for higher voices'),
  }),
  'Practice, a buffer of 2048': practice({
    buffer: buffer('Balanced (recommended)'),
  }),
  'Practice, a buffer of 4096': practice({
    buffer: buffer('High accuracy, more latency'),
  }),
  'Practice, its delay measured': practice({
    delay: ['Measure again', 'Set to 120 ms for the current input.'],
  }),
  'Practice, with break reminders': practice({ breaks: BREAKS }),
  'Practice, every value moved': practice({
    at: {
      threshold: '0.15',
      sensitivity: '8',
      confidence: '65%',
      amplitude: '6',
      attack: '250 ms',
      decay: '40 ms',
      sustain: '85 %',
      release: '1500 ms',
      speed: '0.75 x',
      wet: '45 %',
    },
  }),
  Karaoke: KARAOKE,
  Credits: [...CREDITS, PRICES],
  'Credits, its prices on the way': [...CREDITS, LOADING],
}

beforeEach(setOut)
afterEach(clearAway)

describe('Settings, in English', () => {
  it.each(Object.keys(SAYS) as PanelState[])('says this: %s', async (state) => {
    expect(saidIn(await PANEL_STATES[state]())).toEqual(SAYS[state])
  })

  it('says how to ask for the commands where nothing can open the list', async () => {
    resetNotifications()
    await askForTheCommands()
    expect(notifications().map((notice) => notice.message)).toEqual([
      'Say "what can I say", or press Shift+V.',
    ])
  })
})
