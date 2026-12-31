// ============================================================
// Merc's lines in Lip roll, the messages
// ============================================================
//
// TRANSLATOR NOTE. What Merc says in his bubble in Lip roll: a room where
// the singer buzzes their lips ("brrr", a lip trill) and glides up three
// waves over a night bay and back down. Wherever the voice follows a wave,
// the wave lights. Merc speaks between waves only, never while the singer
// rides one. He speaks English only: where he says a line aloud (the
// room's opening lines), his English recording plays while his bubble
// shows your translation, like a subtitle. So keep each line close to its
// English: a singer may hear one and read the other.
//
// His rule for every line: plain words, one register, each line says what
// the voice did and what to do about it. Never about the singer: the lines
// are about the sound. The room follows the pitch, not the lips, so no
// line claims to hear the buzz.
//
//   a wave       one glide up to a top note and back down
//   the top      a wave's highest note
//   a jump       the voice flipping across notes instead of gliding
//   a break      the sound stopping partway through a wave
//   oo           the vowel in "moon", sung in place of the buzz
//
// `{note}` and `{top}` are notes' names ("G3", "C#4"), never translated.
// `{pct}` is a share with its per cent sign, as the result writes it
// ("88%").

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // ── As the room opens, and after a run is stopped (said aloud) ──
  introRoll: 'Roll your lips, brrr, and ride the wave up and back.',
  introFollow: 'Buzz your lips, then follow the wave up and down.',
  // In the Warm-up: the opening line in fewer words (said aloud).
  routineRoll: 'Roll your lips, brrr, and ride the wave.',
  // No note to start from yet: the singer's own note sets the waves (said
  // aloud).
  anySet: "Sing any easy note first. I'll set the waves from there.",
  // Merc caught the singer's note.
  foundStart: 'Got it. The first wave starts on {note}.',

  // ── Before the first wave: the first note plays, then the wave rolls in ──
  listenReach: "Here's {note}. Start the buzz as the wave reaches me.",
  listenRide: "That's {note}. Buzz it, then ride up with the wave.",

  // ── Between waves: about the wave just sung ──
  onAir: 'On the wave. Keep the air going.',
  cleanLit: 'The whole wave lit.',
  cleanBreaks: 'Up and back with no breaks.',
  behind: 'Behind the wave. Go up sooner.',
  ahead: 'Ahead of the wave. Slow down.',
  shortTop: 'Short of {top}. Ride all the way up.',
  pastTop: 'Past {top}. Turn around sooner.',
  jump: 'A jump near {note}. Go through it slowly.',
  break: 'The sound stopped near {note}. Keep the air going through it.',
  // Before the next wave.
  breath: 'Breathe. The next wave starts on {note}.',
  // A wave with no voice on it.
  tipCheeks:
    "I heard nothing on that one. Lips loose, and if they won't buzz, press a finger lightly on each cheek.",

  // ── At the result: about the whole run ──
  resultClean: 'Three waves, no breaks.',
  resultFlip: 'It jumps near {note} every time. Slow down through that spot.',
  resultBreaks:
    'The sound stops near {note}. Take a bigger breath and keep the air going.',
  // A run whose voice kept stopping.
  tipOo: "If your lips won't buzz, an oo works too. I follow the pitch.",
  resultShort: 'The tops fell short. Ride each wave all the way up.',
  result: 'On the wave {pct} of the time.',
  newBest: 'New best: on the wave {pct} of the time.',
  // Again, after a result.
  again: 'Same waves, fresh breath.',

  // ── The mic closed by itself ──
  // A minute with no sound.
  restOff: 'No sound for a minute, so the mic is off. Tap it to start again.',
  // The singer left the app mid-run.
  leftStopped: 'That run stopped when you left. Tap the mic to start again.',
} as const

export type LipRollMercMessages = typeof EN

export const LIP_ROLL_MERC = /* @__PURE__ */ defineCopy(
  'i18n:lip-roll-merc',
  EN,
  {
    es: () => import('./merc-lines.messages.es'),
    de: () => import('./merc-lines.messages.de'),
    fr: () => import('./merc-lines.messages.fr'),
    it: () => import('./merc-lines.messages.it'),
    hr: () => import('./merc-lines.messages.hr'),
  },
)
