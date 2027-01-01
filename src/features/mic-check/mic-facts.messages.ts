// ============================================================
// What is known of a microphone, the messages
// ============================================================
//
// TRANSLATOR NOTE. In Settings, under Singing, one can check the microphone.
// These are the facts shown about it: what to know about a kind of
// microphone, what the browser does to the sound, whether this site may
// listen, and which other part of the website has the microphone open. The
// welcome a new singer walks through ("First Light") shows some of them too,
// so a line here names neither place.
//
// An input is whatever sends sound to the computer: a microphone, a webcam,
// a box for a guitar. "MercuryPitch" is the website and stays as it is.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── What to know about a kind of input ──
  // In small letters under an input of that kind. Each says why singing into
  // it may go badly. "Call mode" is what a Bluetooth headset does on the
  // telephone: it sends the voice with most of its sound left out. A virtual
  // input is no device: a program makes it. A loopback gives back what the
  // loudspeakers play.
  hint: select({
    bluetooth:
      'Bluetooth headsets drop into a low-quality call mode while their microphone is open, which makes pitch noisier. A wired or built-in mic hears more.',
    camera:
      'A webcam microphone usually sits far from your mouth, so it hears the room more than you.',
    display:
      'Monitors and TVs rarely have a real microphone, so this input may carry nothing at all.',
    virtual:
      'A virtual input is made by an app (meeting, streaming or voice software) and passes on only what that app sends it, which is often nothing.',
    loopback: 'This input records what your computer plays, not your voice.',
  }),

  // ── What the browser does to the sound ──
  // Three things a browser does to a voice so that it suits a telephone call,
  // in the words of a computer's sound settings. They stand in a list with
  // commas between them, inside the next message and inside `processedBy`.
  processing: select({
    echo: 'echo cancellation',
    noise: 'noise suppression',
    gain: 'automatic gain',
  }),
  // Two warnings, in amber under the facts. {names} is one of the three
  // above, or a few of them: "noise suppression, automatic gain".
  processed:
    'The browser is processing this input ({names}), which smooths a voice for calls and blurs its pitch.',
  callGrade:
    'This input runs at call quality. A Bluetooth headset does that while its microphone is open.',

  // ── The sound's format ──
  // Two or three facts on one line, with a dot between them: "48 kHz · mono ·
  // no processing", "44.1 kHz · stereo · noise suppression, automatic gain
  // on". `mono` is one channel and `stereo` two; `channels` counts from
  // three. The phone app's Microphone screen has both words in five languages
  // (`mono` and `stereo` in microphone.messages.ts): the same here.
  rate: '{khz} kHz',
  mono: 'mono',
  stereo: 'stereo',
  channels: plural({ other: '{n} channels' }),
  // The last of them: the browser leaves the sound as it is, or does what
  // {names} says.
  unprocessed: 'no processing',
  processedBy: '{names} on',

  // ── Whether this site may listen ──
  // Beside the word "Permission", what the browser answers this site when it
  // asks for the microphone: yes, no, or it would ask the singer first. Some
  // browsers do not say.
  permission: select({
    granted: 'allowed',
    denied: 'blocked',
    prompt: 'set to ask',
    unknown: 'not reported by this browser',
  }),

  // ── What else has the microphone open ──
  // Parts of the website that can hold it while one checks it. Each is a name:
  // in a list with commas ("Karaoke, Voice control"), and at the start of a
  // line in mic-changes.messages.ts ("Voice control started using the
  // microphone"). The pages with a tab of their own are named by it, from
  // tab-names.messages.ts: Studio, Karaoke, Guitar, Hear Yourself, Ear Lab,
  // Challenges and Singing practice. Of these, Voice Mirror stays as it is;
  // Glass is the mark of the page where a voice breaks a pane of glass (`name`
  // in glass-landing.messages.ts); First Light is the welcome.
  holder: select({
    studioInputs: "Studio's Inputs view",
    stage: 'The singing stage',
    voiceControl: 'Voice control',
    routine: 'Your routine, between exercises',
    latency: 'The latency check',
    mirror: 'Voice Mirror',
    glass: 'Glass',
    firstLight: 'First Light',
    other: 'Another part of MercuryPitch',
  }),
} as const

export type MicFactsMessages = typeof EN

export const MIC_FACTS = /* @__PURE__ */ defineCopy('i18n:mic-facts', EN)
