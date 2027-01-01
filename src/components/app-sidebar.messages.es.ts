// ============================================================
// The panel at the side of the website's pages, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// `Cuadrícula` is the app's word for a grid and two letters too long for its
// switch, so the switch says `Rejilla`. `Datos` is the card with the score:
// `Marcador` is a marker on the timeline in a music program, and `Puntos`
// would read as dots among the things the page draws. The heading over the
// key, the octave and the scale names what stands under it.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { AppSidebarMessages } from './app-sidebar.messages'

export const MESSAGES = registerCatalog('i18n:app-sidebar.es', {
  // ── The panel itself ──
  expand: 'Desplegar la barra lateral',
  collapse: 'Plegar la barra lateral',
  close: 'Cerrar el menú',

  // ── The three buttons that explain the website ──
  learn: 'Aprender',
  learnTip: 'La app, explicada en capítulos cortos',
  guide: 'Guía',
  guideTip: 'Visitas guiadas interactivas',
  tour: 'Visita guiada',
  tourTip: 'Hacer una visita guiada por esta página',

  // ── The voice that sings the notes ──
  character: 'Personaje',
  voiceChosen: '¡Has elegido a {voice}!',

  // ── The key, the octave and the scale ──
  playbackSetup: 'Tonalidad y escala',
  lowerOctave: 'Bajar una octava',
  higherOctave: 'Subir una octava',
  naturalMinor: 'Menor natural',
  customScales: 'Escalas propias',
  custom: 'Escala propia',
  customTip: 'Crear una escala propia',

  // ── Two headings ──
  mic: 'Micrófono',
  activity: 'Actividad',

  // ── What the page draws ──
  display: 'Pantalla',
  ball: 'Bola',
  playhead: 'Cursor',
  grid: 'Rejilla',
  notes: 'Notas',
  stats: 'Datos',
  pitch: 'Tono',
} satisfies Translation<AppSidebarMessages>)
