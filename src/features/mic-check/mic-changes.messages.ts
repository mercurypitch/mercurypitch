// ============================================================
// What happened to the microphone, the messages
// ============================================================
//
// TRANSLATOR NOTE. In Settings, under Singing, one can check the microphone.
// At the foot of the check is a list, "What changed": whenever something
// happens to the microphone it gets a line there, the newest on top, with the
// time before it. Each message here is such a line: it says what happened, in
// a few words, and ends without a full stop.
//
// {name} is an input's own name, as the computer writes it: "Scarlett 4i4
// USB", "AirPods", "HDMI". Nobody knows its gender or whether it is one thing
// or several, so build the line so that it need not agree with it. A computer
// gives no names before the browser may use the microphone, hence two texts
// for most lines: `named`, and `unnamed` where there is no name. The English
// of some `unnamed` starts with a small letter; yours may start as a line does
// in your language.
//
// "MercuryPitch" is the website and stays as it is.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── An input comes, goes, or becomes the default ──
  // The computer sets one input as the default, which every program takes
  // unless it is told otherwise, and some computers have a second one for
  // calls.
  connected: select({
    named: '{name} connected',
    unnamed: 'an unnamed input connected',
  }),
  disconnected: select({
    named: '{name} disconnected',
    unnamed: 'an unnamed input disconnected',
  }),
  nowDefault: select({
    named: '{name} is now the system default',
    unnamed: 'an unnamed input is now the system default',
  }),
  // {from} is the input that was the default until now, {to} the one that is.
  // Either may have no name, or both.
  defaultMoved: select({
    named: 'System default moved from {from} to {to}',
    fromUnnamed: 'System default moved from an unnamed input to {to}',
    toUnnamed: 'System default moved from {from} to an unnamed input',
    unnamed: 'System default moved from an unnamed input to an unnamed input',
  }),
  nowCallsDefault: select({
    named: '{name} is now the default for calls',
    unnamed: 'an unnamed input is now the default for calls',
  }),

  // ── The singer picks another input to listen to ──
  switched: select({
    named: 'Switched to {name}',
    unnamed: 'Switched to an unnamed input',
  }),
  // They went back to the default, which is {name}.
  backOnDefault: select({
    named: 'Back on the system default, {name}',
    unnamed: 'Back on the system default, an unnamed input',
  }),
  // {asked} is the one they picked, {name} the default. Either may have no
  // name, or both.
  wouldNotOpen: select({
    named:
      '{asked} would not open, so MercuryPitch went back to the system default, {name}',
    askedUnnamed:
      'an unnamed input would not open, so MercuryPitch went back to the system default, {name}',
    defaultUnnamed:
      '{asked} would not open, so MercuryPitch went back to the system default, an unnamed input',
    unnamed:
      'an unnamed input would not open, so MercuryPitch went back to the system default, an unnamed input',
  }),
  openedSilent: select({
    named: '{name} opened, but sent no sound at all',
    unnamed: 'an unnamed input opened, but sent no sound at all',
  }),

  // ── What the microphone does as one sings ──
  // It is open. The check says this above the list as well, where it is the
  // state of the moment, and there `this` is its text for an input without a
  // name.
  listening: select({
    named: 'Listening on {name}',
    unnamed: 'Listening on an unnamed input',
    this: 'Listening on this input',
  }),
  heard: select({
    named: 'Heard you on {name}',
    unnamed: 'Heard you on an unnamed input',
  }),
  // Six seconds went by without a sound.
  nothing: select({
    named: 'Nothing has reached us from {name}',
    unnamed: 'Nothing has reached us from an unnamed input',
  }),
  // It is open and sends nothing at all, not even the noise of a quiet room;
  // and then sound comes again.
  silent: select({
    named: '{name} went completely silent',
    unnamed: 'an unnamed input went completely silent',
  }),
  soundAgain: select({
    named: 'Sound is coming from {name} again',
    unnamed: 'Sound is coming from an unnamed input again',
  }),

  // ── The computer takes the microphone away ──
  // For a call, or for another program; and then gives it back. The first
  // stands above the list as well, with `this` for an input without a name.
  paused: select({
    named: 'Your system paused {name}',
    unnamed: 'Your system paused an unnamed input',
    this: 'Your system paused this input',
  }),
  resumed: select({
    named: '{name} is coming through again',
    unnamed: 'an unnamed input is coming through again',
  }),
  interrupted: 'A call or another app interrupted audio',
  // Somebody pulled its plug or switched it off, or the computer took it back.
  stopped: select({
    named: '{name} stopped: unplugged, off or taken back',
    unnamed: 'an unnamed input stopped: unplugged, off or taken back',
  }),

  // ── The check stopped by itself ──
  // The first two stand above the list as well.
  taken: 'Another MercuryPitch tab took the microphone',
  gone: 'The microphone went away',
  // "Under the check" is while it ran.
  closed: 'The microphone was closed under the check',
  // The singer asked for the microphone that another tab of this website has,
  // and nothing came back.
  noAnswer:
    'The other tab did not answer. Close it, or turn its microphone off there.',

  // ── The browser's permission ──
  // Somebody changed it in the browser: it may listen, it may not, or it asks
  // first. The states are those of `permission` in mic-facts.messages.ts.
  permission: select({
    granted: 'Microphone permission is now allowed',
    denied: 'Microphone permission is now blocked',
    prompt: 'Microphone permission is now set to ask',
  }),

  // ── Another part of the website ──
  // {holder} is its name, one of `holder` in mic-facts.messages.ts or of a
  // page: "Karaoke", "Voice control", "Your routine, between exercises".
  holderStarted: '{holder} started using the microphone',
  holderStopped: '{holder} let go of the microphone',
} as const

export type MicChangesMessages = typeof EN

export const MIC_CHANGES = /* @__PURE__ */ defineCopy('i18n:mic-changes', EN)
