// ============================================================
// Settings, Practice: Voice Control, the messages
// ============================================================
//
// TRANSLATOR NOTE. The website can be steered by voice: somebody says "play"
// and the song plays. This group under Settings, Practice says how, and picks
// what listens.
//
// It understands English alone, in every language of the website. So whatever
// one says to it stays in English here, in the quotation marks of your
// language: "play", "pause", "from the top", "loop off", "go to karaoke", "go
// to guitar night", "go home", "what can I say", "what song is this", "sing
// number two", and "Mercury", the word that calls it. Where the meaning is not
// plain, a word or two in your language may follow in brackets.
//
//   the mic pill   the small round microphone at the lower left of the page;
//                  the key V switches it on and off
//   Mercury Sing   the search for a song by singing a bit of it, a name that
//                  stays as it is
//   lyrics         the words of a song
//   a transport    the controls that play, pause and move a song
//
// Web Speech API, Whisper and Moonshine are names of what listens, and Chrome,
// Edge and Safari are browsers: they stay. V and Shift are keys: write Shift
// as it stands on a keyboard of your language.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // The heading. `voiceControl` in src/features/mic-check/mic-facts.messages.ts
  // names it where the microphone is in use.
  voiceControl: 'Voice Control',
  playbackText:
    'Control playback with your voice. Turn on the mic pill (bottom-left, or press V), then speak a command: "play", "pause", "from the top", "loop off". Navigation works too: "go to karaoke", "go to guitar night", "go home". To see every phrase, press Shift+V or ask aloud: "what can I say".',
  songText:
    'Forgotten what a song is called? Say "what song is this" and sing a few bars. Mercury Sing listens and matches it against your library, and you pick from the results by saying "sing number two".',

  // ── Two buttons ──
  // A list of everything one can say, and a tour that shows the pill.
  commandList: 'Command list',
  takeTour: 'Take the tour',
  // A notice after the first, where the list cannot be opened from the page.
  // It is opened by what one says, or by the keys.
  sayOrPress: 'Say "what can I say", or press Shift+V.',

  // ── What listens ──
  // The setting, and its three choices: the browser itself, or one of two
  // programs that run on the singer's own device.
  engine: 'Recognition Engine',
  inBrowser: 'Browser (Web Speech API)',
  whisper: 'On-device (Whisper)',
  moonshine: 'On-device (Moonshine, experimental)',
  // "Model" is what such a program has learned to hear words with, and it is
  // loaded once. "Its speech-to-text time" is how long it took to understand.
  engineText:
    'Browser is instant to start but needs Chrome, Edge or Safari and a network. On-device downloads a small model once, then works offline and keeps audio on this machine; the pill shows its speech-to-text time. Moonshine is an alternative on-device model for comparing latency against Whisper.',

  // ── The word that calls it ──
  // A switch. The song's own words come out of the speakers and into the
  // microphone, and would be taken for commands.
  wakeWord: 'Require "Mercury" While Playing',
  wakeWordText:
    'While a track is playing, commands must start with "Mercury" ("Mercury, from the top") so backing-track lyrics cannot drive the transport through speakers.',
} as const

export type SettingsVoiceControlMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web build at
 * 390 px. What is not listed wraps, or takes the next line of its row.
 *
 *   the choices   one line in a list, 254 px at every width, Inter 500 at
 *                 13.6 px (6.9 px a letter); a longer one is cut
 *   wakeWord      at the left of its switch, 288 px, Inter 400 at 13.6 px
 *                 (6.7); past that the switch goes under it
 */
const BUDGETS = {
  inBrowser: 37,
  whisper: 37,
  moonshine: 37,
  wakeWord: 43,
} as const

export const SETTINGS_VOICE_CONTROL = /* @__PURE__ */ defineCopy(
  'i18n:settings-voice-control',
  EN,
  {},
  { budgets: BUDGETS },
)
