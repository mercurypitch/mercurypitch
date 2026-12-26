// ============================================================
// Echo, in Italian (it-IT): the room, its result and its level
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { EchoMessages } from './echo.messages'

export const MESSAGES = registerCatalog('i18n:echo.it', {
  // ── The mic, by its name to a screen reader ──
  start: 'Inizia: Merc canta una frase e tu la ripeti cantando',

  // ── The result ──
  landedOf: plural({
    one: '{landed}\u00a0su\u00a0{n}',
    many: '{landed}\u00a0su\u00a0{n}',
    other: '{landed}\u00a0su\u00a0{n}',
  }),
  // It goes on from the count over it: "8 su 9", "note intonate".
  notesOnPitch: 'note intonate',
  accuracy: 'Precisione:\u00a0{accuracy}%',
  inTime: plural({
    one: 'A tempo:\u00a0{inTime}\u00a0su\u00a0{n}',
    many: 'A tempo:\u00a0{inTime}\u00a0su\u00a0{n}',
    other: 'A tempo:\u00a0{inTime}\u00a0su\u00a0{n}',
  }),
  // The glossary's short form (its section 4.6).
  accuracyInTime: plural({
    one: 'Precisione:\u00a0{accuracy}% · Ritmo:\u00a0{inTime}/{n}',
    many: 'Precisione:\u00a0{accuracy}% · Ritmo:\u00a0{inTime}/{n}',
    other: 'Precisione:\u00a0{accuracy}% · Ritmo:\u00a0{inTime}/{n}',
  }),

  // ── What a screen reader hears at the result, from the room's one live region ──
  landedSaid: plural({
    one: 'Note intonate: {landed} su {n}.',
    many: 'Note intonate: {landed} su {n}.',
    other: 'Note intonate: {landed} su {n}.',
  }),
  accuracySaid: 'Precisione: {accuracy}%.',
  inTimeSaid: plural({
    one: 'A tempo: {inTime} su {n}.',
    many: 'A tempo: {inTime} su {n}.',
    other: 'A tempo: {inTime} su {n}.',
  }),
  accuracyInTimeSaid: plural({
    one: 'Precisione: {accuracy}%. A tempo: {inTime} su {n}.',
    many: 'Precisione: {accuracy}%. A tempo: {inTime} su {n}.',
    other: 'Precisione: {accuracy}%. A tempo: {inTime} su {n}.',
  }),

  // ── In the Warm-up ──
  // In one piece: on the Warm-up's card a row breaks before it.
  stopLine: plural({
    one: 'Intonate:\u00a0{landed}\u00a0su\u00a0{n}',
    many: 'Intonate:\u00a0{landed}\u00a0su\u00a0{n}',
    other: 'Intonate:\u00a0{landed}\u00a0su\u00a0{n}',
  }),

  hearAgain: 'Riascolta',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Tre note lente per frase. Un’ottava più su o più giù vale lo stesso, e Merc canta di nuovo la frase ogni volta che glielo\u00a0chiedi.',
  levelSinger:
    'Quattro note per frase, nell’ottava in cui canta Merc. Se glielo chiedi, canta ogni frase ancora una\u00a0volta.',
  levelProfessional:
    'Cinque note veloci, con meno margine intorno a ognuna. Niente riascolto, e anche il ritmo\u00a0conta.',
} satisfies Translation<EchoMessages>)
