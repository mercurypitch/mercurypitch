// ============================================================
// Echo, in Croatian (hr-HR): the room, its result and its level
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// A sung note is a `ton`, and one on pitch is `čist`. The noun stands
// before its count, so it agrees with no number.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { EchoMessages } from './echo.messages'

export const MESSAGES = registerCatalog('i18n:echo.hr', {
  // ── The mic, by its name to a screen reader ──
  start: 'Kreni: Merc pjeva, a ti ponovi',

  // ── The result ──
  landedOf: plural({
    one: '{landed}\u00a0od\u00a0{n}',
    few: '{landed}\u00a0od\u00a0{n}',
    other: '{landed}\u00a0od\u00a0{n}',
  }),
  notesOnPitch: 'čisti tonovi',
  accuracy: 'Točnost {accuracy}\u00a0%',
  inTime: plural({
    one: 'U\u00a0ritmu: {inTime}\u00a0od\u00a0{n}',
    few: 'U\u00a0ritmu: {inTime}\u00a0od\u00a0{n}',
    other: 'U\u00a0ritmu: {inTime}\u00a0od\u00a0{n}',
  }),
  accuracyInTime: plural({
    one: 'Točnost {accuracy}\u00a0%, u\u00a0ritmu {inTime}\u00a0od\u00a0{n}',
    few: 'Točnost {accuracy}\u00a0%, u\u00a0ritmu {inTime}\u00a0od\u00a0{n}',
    other: 'Točnost {accuracy}\u00a0%, u\u00a0ritmu {inTime}\u00a0od\u00a0{n}',
  }),

  // ── What a screen reader hears at the result, from the room's one live region ──
  landedSaid: plural({
    one: 'Čisti tonovi: {landed} od {n}.',
    few: 'Čisti tonovi: {landed} od {n}.',
    other: 'Čisti tonovi: {landed} od {n}.',
  }),
  accuracySaid: 'Točnost {accuracy}\u00a0%.',
  inTimeSaid: plural({
    one: 'U ritmu: {inTime} od {n}.',
    few: 'U ritmu: {inTime} od {n}.',
    other: 'U ritmu: {inTime} od {n}.',
  }),
  accuracyInTimeSaid: plural({
    one: 'Točnost {accuracy}\u00a0%, u ritmu {inTime} od {n}.',
    few: 'Točnost {accuracy}\u00a0%, u ritmu {inTime} od {n}.',
    other: 'Točnost {accuracy}\u00a0%, u ritmu {inTime} od {n}.',
  }),

  // ── In the Warm-up ──
  stopLine: plural({
    one: 'Čisto:\u00a0{landed}\u00a0od\u00a0{n}',
    few: 'Čisto:\u00a0{landed}\u00a0od\u00a0{n}',
    other: 'Čisto:\u00a0{landed}\u00a0od\u00a0{n}',
  }),

  hearAgain: 'Poslušaj opet',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Tri spora tona po frazi. Vrijedi i oktava više ili niže, a Merc ponovo otpjeva frazu kad god to\u00a0zatražiš.',
  levelSinger:
    'Četiri tona po frazi, u oktavi u kojoj pjeva Merc. Ako zatražiš, svaku frazu otpjeva još\u00a0jednom.',
  levelProfessional:
    'Pet brzih tonova, s manje prostora oko svakog. Nema ponavljanja, a broji se i\u00a0ritam.',
} satisfies Translation<EchoMessages>)
