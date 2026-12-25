// ============================================================
// The Ear Lab's day, done, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// An orb on the path is a `luz`, which is lit (`encendida`).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { DayDoneMessages } from './day-done.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-day-done.es',
  {
    // ── The head ──
    headline: 'Las tres, hechas.',
    merc: 'Ya tienes tres lecturas más. ¿Mañana a la misma hora?',
    close: 'Cerrar y volver a la sala Ear Lab',

    // ── What each drill moved, a row for each ──
    moves: 'Qué ha cambiado hoy',
    firstReading: '· primera lectura',
    moveKind: select({
      practice: 'práctica',
      provisional: 'provisional',
      rating: 'índice',
      'rating, settling': 'índice, en ajuste',
    }),
    moved: '{before}, ahora {after}',
    done: 'hecha',

    // ── The orb the day lit ──
    orbLit: select({
      '1': 'Primera luz encendida: {orb}.',
      '2': 'Segunda luz encendida: {orb}.',
      '3': 'Tercera luz encendida: {orb}.',
      '4': 'Cuarta luz encendida: {orb}.',
      '5': 'Quinta luz encendida: {orb}.',
      '6': 'Sexta luz encendida: {orb}.',
      '7': 'Séptima luz encendida: {orb}.',
      '8': 'Octava luz encendida: {orb}.',
      '9': 'Novena luz encendida: {orb}.',
      '10': 'Décima luz encendida: {orb}.',
      '11': 'Undécima luz encendida: {orb}.',
    }),
    orbLitMany: 'Luz {place} encendida: {orb}.',

    // ── The morning reminder, on a phone ──
    remind: 'Recordármelo mañana a\u00a0las\u00a08:30',
    reminderTitle: 'Merc',
    reminder: 'Las tres de hoy te esperan en la sala Ear Lab.',
    refused:
      'Las notificaciones de Mercury Pitch están desactivadas en Ajustes.',
    unavailable:
      'Este dispositivo no puede mostrar recordatorios de Mercury Pitch.',
    failed:
      'No se han podido programar los recordatorios. Vuelve a intentarlo.',
  } satisfies Translation<DayDoneMessages>,
  { sameAsEnglish: ['reminderTitle'] },
)
