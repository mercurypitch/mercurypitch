// ============================================================
// Sharing a moment: the sheet, and the figures of the card, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// The pressing of a record has no image as quick in Spanish, so the card is
// developed like a photograph: `Revelando tu tarjeta…`. A handle is a
// `nombre de usuario`, and the words under a figure are a caption, so they
// begin with a small letter as in English.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { ProgressShareMessages } from './progress-share.messages'

export const MESSAGES = registerCatalog('i18n:progress-share.es', {
  // ── The sheet, from the top ──
  studio: 'Estudio para compartir',
  title: 'Dale a un momento una forma que dure.',
  close: 'Cerrar el estudio para compartir',
  intro:
    'Los datos reales de tu práctica se convierten en una tarjeta de Mercury Pitch. Revisa todo lo que incluye antes de que algo salga de este dispositivo.',
  preview: 'Vista previa de la tarjeta',
  previewDrawing: 'Revelando tu tarjeta…',
  previewFailed:
    'No se ha podido preparar la vista previa de la tarjeta. Tus datos de práctica no han cambiado.',
  previewAgain: 'Reintentar',
  previewSize: 'Vista previa exacta del PNG · {width} × {height}',

  // ── The shape ──
  frames: 'Elige un formato',
  frame: select({
    feed: 'Publicación',
    story: 'Historia',
    square: 'Cuadrado',
  }),
  frameUse: select({
    feed: 'Sugerencia',
    story: 'Pantalla completa',
    square: 'Vale para todo',
  }),

  // ── What the card says ──
  evidence: 'Datos no editables',
  includes: 'Qué incluye la tarjeta',
  review: 'Revísalo',
  period: 'Periodo',
  trace: 'Línea de tono',

  // ── The singer's name ──
  handle: 'Añadir mi nombre de usuario',
  handleOff:
    'Solo aparece en la tarjeta si lo activas. Tu nombre sigue siendo privado.',
  handleField: 'Nombre de usuario en la tarjeta',
  handleExample: '@tunombre',

  // ── The foot of the sheet ──
  delivery:
    'Se abre el menú para compartir si está disponible; si no, se guarda un PNG.',
  generating: 'Creando la tarjeta a resolución completa…',
  notNow: 'Ahora no',
  send: select({
    ready: 'Crear y compartir',
    generating: 'Creando tarjeta…',
    shared: 'Compartir otra vez',
    downloaded: 'Descargar otra vez',
    dismissed: 'Reintentar',
    failed: 'Reintentar',
  }),

  // ── The card's figures ──
  score: 'puntuación',
  challengeScore: 'puntuación del reto',
  returnScore: 'puntuación al volver',
  pitchAccuracy: 'precisión del tono',
  notesHit: 'notas logradas',
  practiceSource: 'tipo de práctica',
  milestone: 'hito conseguido',
  badgeTier: 'nivel de la insignia',
  tier: select({
    bronze: 'Bronce',
    silver: 'Plata',
    gold: 'Oro',
    platinum: 'Platino',
  }),
  best: 'nueva mejor marca comparable',
  previousBest: 'mejor marca comparable anterior',
  pointsOver: plural({
    one: 'punto sobre la marca anterior',
    many: 'de puntos sobre la marca anterior',
    other: 'puntos sobre la marca anterior',
  }),
  rangeChange: 'cambio de rango',
  accuracyChange: 'cambio de precisión',
  steadinessChange: 'cambio de estabilidad',
  // Signs of a unit, so the three forms are one.
  semitones: plural({
    one: '{n}\u00a0st',
    many: '{n}\u00a0st',
    other: '{n}\u00a0st',
  }),
  points: plural({
    one: '{n}\u00a0pt',
    many: '{n}\u00a0pts',
    other: '{n}\u00a0pts',
  }),
  voiceprints: plural({
    one: 'huella vocal medida',
    many: 'de huellas vocales medidas',
    other: 'huellas vocales medidas',
  }),
  range: 'rango medido',
  accuracy: 'precisión',
  steadiness: 'estabilidad',
  streakDays: plural({
    one: 'día de racha actual',
    many: 'de días de racha actual',
    other: 'días de racha actual',
  }),
  weekAttempts: plural({
    one: 'ronda en los últimos 7\u00a0días',
    many: 'de rondas en los últimos 7\u00a0días',
    other: 'rondas en los últimos 7\u00a0días',
  }),
  longestStreak: plural({
    one: 'día en la racha más larga',
    many: 'de días en la racha más larga',
    other: 'días en la racha más larga',
  }),
  longestLoaded: plural({
    one: 'día en la mejor racha reciente',
    many: 'de días en la mejor racha reciente',
    other: 'días en la mejor racha reciente',
  }),
  daysAway: plural({
    one: 'día entre prácticas',
    many: 'de días entre prácticas',
    other: 'días entre prácticas',
  }),
  league: 'liga',
  leagueRank: 'puesto semanal',
  leaguePoints: plural({
    one: 'punto de la liga',
    many: 'de puntos de la liga',
    other: 'puntos de la liga',
  }),

  // ── The caption and the date ──
  contour: select({
    weekly: 'Mejor línea de tono guardada de este intento en Legend',
    challenge: 'Mejor línea de tono guardada de este reto',
  }),
  dates: 'Del {first} al {latest}',
} satisfies Translation<ProgressShareMessages>)
