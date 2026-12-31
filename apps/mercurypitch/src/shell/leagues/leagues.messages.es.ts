// ============================================================
// The Leagues screen, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// Who moves up and who drops are `puestos`, places, so that no word gives the
// singers a gender. The rungs keep their English names.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LeaguesMessages } from './leagues.messages'

export const MESSAGES = registerCatalog('i18n:leagues.es', {
  // ── With no account ──
  invite: 'Sube un peldaño cada semana',
  inviteBody:
    'Las ligas son para cantantes con cuenta. Practicar da puntos durante la semana y, cada lunes, los primeros puestos de cada liga suben un peldaño.',
  signIn: 'Iniciar sesión',

  // ── No league to show, and why ──
  unavailable: 'Las ligas aún no están en este servidor.',
  registeredOnly: 'Las ligas son para cantantes con cuenta.',
  loading: 'Cargando tu liga',
  failedLead: 'No se ha podido cargar tu liga.',
  failedRest: 'Comprueba la conexión y vuelve a intentarlo.',
  tryAgain: 'Reintentar',

  // ── The singer's league ──
  yours: 'Tu liga',
  place: '{place} de {size} esta semana, {points}',
  // A row of the standings has 12 characters, so the form for a million
  // leaves its `de` out.
  points: plural({
    one: '{n}\u00a0punto',
    many: '{n}\u00a0puntos',
    other: '{n}\u00a0puntos',
  }),
  noPoints: 'Aún sin puntos esta semana',

  // ── This week ──
  thisWeek: 'Esta semana',
  movingUp: 'Vas camino de subir un peldaño',
  movingUpTo: 'Vas camino de subir a {rung}',
  dropping: 'Vas camino de bajar un peldaño',
  droppingTo: 'Vas camino de bajar a {rung}',
  holding: 'Conservas tu peldaño',
  topMove: plural({
    one: '{n} puesto sube un peldaño: el primero con puntos.',
    many: 'Suben un peldaño los {n} de primeros puestos con puntos.',
    other: 'Suben un peldaño los {n} primeros puestos con puntos.',
  }),
  topMoveTo: plural({
    one: '{n} puesto sube a {rung}: el primero con puntos.',
    many: 'Suben a {rung} los {n} de primeros puestos con puntos.',
    other: 'Suben a {rung} los {n} primeros puestos con puntos.',
  }),
  highest: 'Es el peldaño más alto al que puedes llegar: consérvalo.',
  bottomDrop: plural({
    one: '{n} puesto baja un peldaño: el último.',
    many: 'Bajan un peldaño los {n} de últimos puestos.',
    other: 'Bajan un peldaño los {n} últimos puestos.',
  }),
  bottomDropTo: plural({
    one: '{n} puesto baja a {rung}: el último.',
    many: 'Bajan a {rung} los {n} de últimos puestos.',
    other: 'Bajan a {rung} los {n} últimos puestos.',
  }),
  nobodyDrops: 'De este peldaño no baja nadie.',
  nextCut: 'El próximo corte es dentro de {time}',

  // ── The standings ──
  standings: 'Clasificación',
  you: 'Tú',
  aboveLine: 'Por encima de esta línea, se sube un peldaño',
  aboveLineTo: 'Por encima de esta línea, se sube a {rung}',
  belowLine: 'Por debajo de esta línea, se baja un peldaño',
  belowLineTo: 'Por debajo de esta línea, se baja a {rung}',
  loadingStandings: 'Cargando la clasificación',
  standingsLater: 'La clasificación aparecerá aquí en cuanto se cargue.',
  nobodyYet:
    'Nadie ha puntuado aún esta semana. Termina un ejercicio o un reto para estrenar la clasificación.',

  // ── The ladder, highest rung first ──
  ladder: 'La escalera',
  nobodyMovesUp: 'A este peldaño no sube nadie',
  reach: 'Llega a {rung} para descubrir su trofeo',
} satisfies Translation<LeaguesMessages>)
