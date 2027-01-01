// ============================================================
// How the microphone is doing, the messages
// ============================================================
//
// TRANSLATOR NOTE. In Settings, under Singing, one can check the microphone.
// Under the picture of the sound stands one card that says how the microphone
// is doing right now: a short title in bold, and under it a line or two that
// say what to do. The card changes as things happen, and a screen reader reads
// it out each time, so a title says the news by itself. A title has no full
// stop, the line under it has.
//
// A message `x` is a title and `xMore` the line under it. Some titles are in
// mic-changes.messages.ts, where a list says the same thing (`listening`,
// `paused`, `taken`, `gone`), and "Opening the microphone" is `micOpening` in
// room-kit.messages.ts.
//
// {name} is an input's own name, as the computer writes it: "Scarlett 4i4
// USB", "AirPods", "HDMI". Nobody knows its gender or whether it is one thing
// or several, so build the sentence so that it need not agree with it. A
// computer does not always give a name: `this` is the text for the input one
// is singing into when it has none. Its English starts with a small letter;
// yours may start as a title does in your language.
//
// "MercuryPitch" is the website and stays as it is.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── Before a check ──
  idle: 'Check your microphone',
  idleMore:
    'Start a check and say something, or sing. You will see what reaches MercuryPitch, which input it came through, and anything that changes while you watch.',
  // Under "Opening the microphone", after the press on the button.
  openingMore: 'Your browser may ask for permission first.',

  // ── It did not open ──
  // The browser asked and was closed without a yes or a no. "Allow" is the
  // browser's own button: use the word browsers have on it in your language.
  unanswered: 'The microphone prompt closed without an answer',
  unansweredMore: 'Start again, and choose Allow when your browser asks.',
  // The browser says no for this website.
  blocked: 'The microphone is blocked for this site',
  blockedMore:
    "Allow it in your browser's site settings (the icon at the left of the address bar), then start again.",
  // Another tab of the browser has this website open, and the microphone with
  // it. {what} is that tab's title, as the browser shows it on the tab; `plain`
  // is for a tab that did not say. "Here" is this tab. The button beside it is
  // `useHere` in mic-handoff.messages.ts.
  otherTab: 'Another MercuryPitch tab has the microphone',
  otherTabMore: select({
    known: 'It is in use for {what}. Move it here to check it.',
    plain: 'Move it here to check it.',
  }),
  // Another program has it.
  busy: 'Another app is holding the microphone',
  busyMore:
    'The system would not open it. Close recording, meeting and streaming apps, or anything that takes the mic for itself, then try again.',
  // The line under these two is a sentence of src/lib/mic-errors.messages.ts
  // ("No microphone was found."), or the browser's own words.
  none: 'No microphone found',
  failed: 'The microphone would not open',

  // ── It was open and stopped by itself ──
  // Under "Another MercuryPitch tab took the microphone"; {what} and `plain`
  // are as above.
  takenMore: select({
    known:
      'It is in use for {what}. Start the check again to bring it back here.',
    plain: 'Start the check again to bring it back here.',
  }),
  // Under "The microphone went away".
  goneMore:
    'It was unplugged or switched off, or the system took it back. Plug it back in or pick another input, then start again.',
  closed: 'The microphone was closed',
  closedMore:
    'Something in MercuryPitch let go of it while the check was running. Start again to reopen it.',

  // ── It is open, and something is wrong ──
  // Somebody took the permission away in the browser.
  permissionOff: 'Microphone permission was turned off',
  permissionOffMore:
    "Allow it again in your browser's site settings, then restart the check.",
  ended: select({
    named: '{name} went away',
    this: 'This input went away',
  }),
  // "Below" is the list of inputs under this card.
  endedMore:
    'It was unplugged or switched off, or the system took it back. Pick another input below, or plug it back in and restart.',
  // Under "Your system paused {name}". "A system mute" is the computer's own
  // switch that turns every microphone off.
  pausedMore:
    'It is still connected, but nothing comes through: a call, another app or a system mute has it. It comes back by itself when that lets go.',
  interrupted: 'Audio was interrupted',
  interruptedMore:
    'A call or another app interrupted audio on this device. Restart the check once it is over.',
  // Nothing at all comes out of it, which a quiet room never does.
  dead: select({
    named: '{name} is sending pure silence',
    this: 'This input is sending pure silence',
  }),
  deadMore:
    'Not a quiet room: nothing at all. It is muted in your system or on the device, or another app has taken exclusive control of it.',
  // Six seconds without a voice, in a room that does make some noise. "Gain"
  // is how much the device amplifies the microphone.
  silent: select({
    named: 'Nothing is reaching us from {name}',
    this: 'Nothing is reaching us from this input',
  }),
  silentMore:
    'Six seconds without a sound. Check that this is the input you are singing into, that it is not muted, and that its gain is up.',
  // The computer made another input the default, and the check still listens to
  // the one from before. {next} is the new default and {name} the one it
  // hears; `another` is for a new one without a name, `this` for an old one
  // without, and `neither` for both.
  moved: select({
    named: 'Your system switched its default to {next}',
    another: 'Your system switched its default to another input',
  }),
  movedMore: select({
    named:
      'MercuryPitch is still hearing {name}. Listen to {next} instead, or make {name} the default again in your sound settings.',
    another:
      'MercuryPitch is still hearing {name}. Listen to another input instead, or make {name} the default again in your sound settings.',
    this: 'MercuryPitch is still hearing this input. Listen to {next} instead, or make this input the default again in your sound settings.',
    neither:
      'MercuryPitch is still hearing this input. Listen to another input instead, or make this input the default again in your sound settings.',
  }),

  // ── It works ──
  // Under "Listening on {name}", before any sound.
  listeningMore: 'Say something, or sing a note.',
  // It hears a voice. Then it hears a note held. The note falls as a small
  // picture onto its key on the piano that is drawn over this card.
  hearing: select({
    named: 'We hear you on {name}',
    this: 'We hear you on this input',
  }),
  hearingMore: 'Now hold a note, and watch it land on its key.',
  singing: select({
    named: 'Hearing you sing on {name}',
    this: 'Hearing you sing on this input',
  }),
  singingMore: 'Each note you hold lands on its key.',
} as const

export type MicVerdictMessages = typeof EN

export const MIC_VERDICT = /* @__PURE__ */ defineCopy('i18n:mic-verdict', EN)
