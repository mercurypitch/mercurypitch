// ============================================================
// Merc's lines in Ng slides, the messages
// ============================================================
//
// TRANSLATOR NOTE. What Merc says in his bubble in Ng slides: a room where
// the singer hums "ng" (the sound at the end of "sing") and slides up to a
// top note and back down, five times, over the arches of a glass bridge.
// Wherever the voice follows the line along an arch, the glass lights.
// Merc speaks between slides only, never while the singer slides. He
// speaks English only: where he says a line aloud (the room's opening
// lines), his English recording plays while his bubble shows your
// translation, like a subtitle. So keep each line close to its English: a
// singer may hear one and read the other.
//
// His rule for every line: plain words, one register, each line says what
// the voice did and what to do about it. Never about the singer: the lines
// are about the sound.
//
//   ng           the hummed sound at the end of "sing": keep it as "ng"
//   a slide      one glide up to a top note and back down, over an arch
//   the line     the line along each arch the voice follows
//   the top      a slide's highest note
//   a jump       the voice stepping across notes instead of sliding
//
// `{note}` and `{top}` are notes' names ("E3", "C#4"), never translated.
// `{pct}` is a share with its per cent sign, as the result writes it
// ("84%").

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // ── As the room opens, and after a run is stopped (said aloud) ──
  introSing: 'Hum ng, like the end of sing. Slide up and back.',
  introFollow: 'Hum ng and follow the arch up and down.',
  // In the Warm-up: the opening line in fewer words (said aloud).
  routineSlide: 'Hum ng and slide over the arch.',
  // No note to start from yet: the singer's own note fits the slides (said
  // aloud).
  anyBuild: "Hum any easy note first. I'll build the slides from there.",
  // Merc caught the singer's note.
  foundStart: 'Got it. The first slide starts on {note}.',

  // ── Before the first slide: the first note plays, then the arch rolls in ──
  listenReach: "Here's {note}. Hum it as the arch reaches me.",
  listenStart: "That's {note}. Start humming when the arch reaches me.",

  // ── Between slides: about the slide just sung ──
  onKeep: 'On the line. Keep sliding.',
  behind: 'A little behind. Start the slide sooner.',
  ahead: 'Ahead of the line. Slow the slide down.',
  topFlat: 'Short of {top}. Reach a little higher.',
  topSharp: 'Past {top}. Turn around sooner.',
  jump: 'That jumped near {note}. Slide through it slowly.',
  break: 'The hum stopped. Keep it going to the end of the slide.',
  // Before the next slide.
  breath: 'Breathe. The next slide starts on {note}.',
  // A slide with no voice on it.
  silent: 'I heard no hum on that one. The next starts on {note}.',
  cleanSmooth: 'Smooth slide.',
  cleanJumps: 'No jumps on that one.',

  // ── At the result: about the whole run ──
  resultClean: 'Five slides, no jumps.',
  resultFlip: 'It jumps near {note} every time. Slow down through that spot.',
  resultTops: 'The tops sat flat. Reach the top note fully.',
  resultLate: 'You trailed the line. Start each slide a little sooner.',
  result: 'On the line {pct} of the time.',
  newBest: 'New best: on the line {pct} of the time.',
  // Again, after a result.
  again: 'Same slides, fresh breath.',

  // ── The mic closed by itself ──
  // A minute with no hum.
  restOff: 'No hum for a minute, so the mic is off. Tap it to start again.',
  // The singer left the app mid-run.
  leftStopped: 'That run stopped when you left. Tap the mic to start again.',
} as const

export type NgSlidesMercMessages = typeof EN

export const NG_SLIDES_MERC = /* @__PURE__ */ defineCopy(
  'i18n:ng-slides-merc',
  EN,
  {
    es: () => import('./merc-lines.messages.es'),
    de: () => import('./merc-lines.messages.de'),
    fr: () => import('./merc-lines.messages.fr'),
    it: () => import('./merc-lines.messages.it'),
    hr: () => import('./merc-lines.messages.hr'),
  },
)
