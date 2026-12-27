// ============================================================
// What the Progress record could read, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
//
// Of two numbers the total picks the plural form, so the noun comes first,
// with a colon. `Disponibile` never follows `con un punteggio`: it would be
// the score that is there.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { ProgressCoverageMessages } from './progress-coverage.messages'

export const MESSAGES = registerCatalog('i18n:progress-coverage.it', {
  // ── The scored sessions ──
  sessions: 'Tutte le sessioni disponibili con un\u00a0punteggio',
  sessionsLatestOf: plural({
    one: 'Ultime sessioni con un punteggio: {loaded}\u00a0su\u00a0{n}',
    many: 'Ultime sessioni con un punteggio: {loaded}\u00a0su\u00a0{n}',
    other: 'Ultime sessioni con un punteggio: {loaded}\u00a0su\u00a0{n}',
  }),
  sessionsLatest: plural({
    one: 'Ultima sessione con un punteggio: {n}',
    many: 'Ultime sessioni con un punteggio: {n}',
    other: 'Ultime {n}\u00a0sessioni con un punteggio',
  }),
  sessionsUnavailable: 'Cronologia delle sessioni non disponibile',
  sessionsSource:
    'Canto libero, esercizi, sfide e tentativi Legend vengono tutti da questa\u00a0cronologia.',

  weeks: '13\u00a0settimane, da lunedì a\u00a0domenica',

  // ── The parts that could not be read ──
  voiceprintsUnavailable: 'Cronologia delle impronte vocali non disponibile',
  activityUnavailable: 'Attività dell’account non disponibili',
  marksUnavailable: 'Riconoscimenti non disponibili',
  minutesNotShown: 'Minuti di pratica non mostrati',
} satisfies Translation<ProgressCoverageMessages>)
