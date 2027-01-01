// ============================================================
// Settings, Karaoke: how songs are made ready, the messages
// ============================================================
//
// TRANSLATOR NOTE. The tab Karaoke of the website's Settings. The singer
// brings a song, and the app takes it apart before it can be sung to: the
// voice out of the band. That runs on the singer's own device, or on our
// server for credits. Then the app listens through the voice once, so that
// Mercury Sing can find the song when somebody sings or hums a bit of it.
//
//   stems         a song taken apart, one sound file each for the voice and
//                 the instruments
//   separation    the taking apart
//   Cloud GPU     the name of our server's way to do it
//   credit        what it costs there, one or more for a song
//   fingerprint   to write down the tune of a song's voice, so that it can be
//                 found again; never somebody's finger
//   index         the same thing: to put a song on the list of those that
//                 singing finds
//
// Karaoke and Mercury Sing are names and stay as they are. The heading
// "Mercury Sing" under this tab is `mercurySing` in
// src/lib/karaoke-song-card.messages.ts, and `readySettingText` in
// src/components/karaoke-guide.messages.ts sends a singer to it.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // ── Taking a song apart ──
  preparation: 'Song Preparation',
  // "The Credits tab" is `credits` in settings-panel.messages.ts, and
  // "Automatic" the first choice below.
  preparationText:
    'How a song is turned into karaoke stems. On-device separation is free and private but needs a capable machine. Cloud GPU separation uses credits; the Credits tab shows what each song costs. Automatic picks the cloud while your account has credits, and this device when it has none.',
  // The setting, and its three choices.
  separation: 'Separation',
  automatic: 'Automatic',
  onThisDevice: 'On this device (free)',
  cloud: 'Cloud GPU (uses credits)',
  separationText:
    'On-device separation is unavailable on low-power hardware such as televisions. Prepare songs on a phone or computer and open them here.',

  // ── Mercury Sing ──
  mercurySingText:
    'Every separated song can be fingerprinted so humming or singing it later finds the track in your library.',
  // Two switches, each with a line under it. To denoise is to take the
  // hissing and crackling out of a sound.
  indexNew: 'Get songs ready to find by singing',
  indexNewText:
    "Fingerprint each song's vocal stem after separation. Off skips about a second of work per song and leaves new songs unsearchable by voice.",
  denoise: 'Auto-denoise stems',
  denoiseText:
    'Clean the vocal stem before fingerprinting it. Helps on noisy separations; turn it off if clean stems are matching poorly.',

  // ── The key ──
  // The key a song is in, never one on a keyboard. To shift a song is to move
  // it up or down by semitones.
  keyChange: 'Key Change',
  keyChangeText:
    'The key control beside the playback speed moves a song up or down to suit your voice. The song keeps its speed.',
  // A switch: the drums are left as they are while the rest is moved.
  keepDrums: 'Leave drums unshifted',
  keepDrumsText:
    'Drums have no key, and shifting them softens their attack. On keeps them crisp and in time; off shifts them with everything else.',
} as const

export type SettingsKaraokeMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web build at
 * 390 px. What is not listed wraps, or takes the next line of its row.
 *
 *   the choices   one line in a list, 254 px at every width, Inter 500 at
 *                 13.6 px (6.9 px a letter); a longer one is cut
 *   the switches  at the left of each, 288 px, Inter 400 at 13.6 px (6.7);
 *                 past that the switch goes under its name
 */
const BUDGETS = {
  automatic: 37,
  onThisDevice: 37,
  cloud: 37,
  indexNew: 43,
  denoise: 43,
  keepDrums: 43,
} as const

export const SETTINGS_KARAOKE = /* @__PURE__ */ defineCopy(
  'i18n:settings-karaoke',
  EN,
  {},
  { budgets: BUDGETS },
)
