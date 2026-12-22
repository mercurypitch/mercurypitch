// ============================================================
// The phone's Progress page, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// A badge or an achievement is a `distinción`, together the `hitos`, and a run a
// `ronda`. The dates of a week are a line of their own ("Del 3 al 9 de ago"),
// so the two messages that hold them begin with them, or a sentence does.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { ProgressPageMessages } from './progress-page.messages'

export const MESSAGES = registerCatalog('i18n:progress-page.es', {
  // ── The top of the page ──
  whatCounts: 'Qué cuenta',
  share: 'Compartir tu progreso',
  period: 'Periodo del progreso',

  // ── The moments: the card at the top ──
  moments: 'Momentos',
  carousel: 'carrusel',
  slide: 'tarjeta',
  chooseMoment: 'Elegir un momento',
  momentDot: plural({
    one: 'Momento {index} de {n}: {title}',
    many: 'Momento {index} de {n}: {title}',
    other: 'Momento {index} de {n}: {title}',
  }),
  shareMoment: 'Compartir este momento',

  // ── The rhythm: the last weeks, a bar each ──
  rhythm: 'Ritmo',
  tapAWeek: 'Toca una semana',
  weeksTrace: 'Práctica por semana',
  milestonePin: 'Hito conseguido esa semana',

  weekBar: plural({
    one: 'Semana {index} de {n}. {dates}.',
    many: 'Semana {index} de {n}. {dates}.',
    other: 'Semana {index} de {n}. {dates}.',
  }),
  weekKinds: '{kinds}.',
  weekNoKinds: 'Ningún tipo de ronda registrado.',
  weekLoaded: 'Solo del historial cargado.',
  weekMilestone: 'Hito: {name}.',

  // ── A week, in the sheet its bar opens ──
  weekOf: '{dates}. Resumen de la semana',
  week: plural({
    one: 'Semana {index} de {n}',
    many: 'Semana {index} de {n}',
    other: 'Semana {index} de {n}',
  }),
  weekDays: plural({
    one: 'día activo',
    many: 'de días activos',
    other: 'días activos',
  }),
  weekAttempts: plural({ one: 'ronda', many: 'de rondas', other: 'rondas' }),
  weekKindsList: 'Tipos de ronda de esta semana',
  weekMark: 'Hito: {name}',
  weekRead: 'Los datos de esta semana salen solo del historial cargado.',

  // ── The skill threads ──
  threads: 'Evolución',
  likeWithLike: 'Entre rondas comparables',
  threadsNone: 'Aún no hay rondas comparables.',
  threadsNoneText: 'Repite el mismo ejercicio para ver un antes y un después.',
  threadPoints: '{name}, {measure}',
  threadPoint: '{label}: {value}',

  // ── The voice ──
  voice: 'Tu voz',
  notMapped: 'Aún sin medir',
  voiceNone: 'Tu voz empieza con una huella vocal.',
  voiceNoneText:
    'Mide tu rango una vez para ver tu voz junto a tu registro de práctica.',
  rangeKeys: 'Rango medido: de {low} a {high}, en un teclado de {from} a {to}.',
  range: 'De {low} a {high}',
  closestVoice: 'La voz más cercana: {singer}',

  // ── The practice paths ──
  paths: 'Caminos de práctica',
  mostRecent: 'Lo más reciente.',

  // ── The milestones: the badges and achievements earned ──
  milestones: 'Hitos',
  earnedNotEstimated: 'Conseguidos, no estimados',
  marksUnread:
    'Tus distinciones no están disponibles. Vuelve a conectarte para cargar tus insignias y logros guardados. No se ha eliminado nada.',
  marksNone:
    'Aquí quedará tu primera distinción. Los hitos solo aparecen cuando se cumple de verdad lo que piden.',
  marksShelf: 'Hitos conseguidos',

  // ── Every badge and achievement there is, in a sheet ──
  cabinet: 'Insignias y logros',
  cabinetUnread:
    'Vuelve a conectarte para cargar tus insignias y logros. No se ha eliminado nada.',
  badges: 'Insignias',
  achievements: 'Logros',
  goalCount: '{name}: {count}',

  // ── The history: one row a run ──
  history: 'Historial',
  filterHistory: 'Filtrar el historial',
  historyNone: 'Ninguna práctica registrada coincide con este filtro.',
  runKind: '{kind}:',

  // ── Before there is a record, and without one ──
  opening: 'Abriendo tu registro de progreso.',
  emptyTitle: 'Tu progreso empieza con una ronda.',
  emptyText: 'Termina una ronda puntuada y aparecerá aquí, semana a semana.',
  whatCountsAsProgress: 'Qué cuenta como progreso',
  failedTitle: 'Tu registro guardado sigue donde lo dejaste.',
  failedText: 'Prueba a abrir Progreso otra vez.',
  tryAgain: 'Reintentar',
  partTitle: 'No se han podido cargar algunos datos.',
  partText: 'Se muestra el último registro disponible.',
  retry: 'Reintentar',
} satisfies Translation<ProgressPageMessages>)
