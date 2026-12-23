// ============================================================
// The Ear Lab's instruments, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// A tone a drill plays is a `sonido`, a note of the key a `nota`: `tono` is
// pitch.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { EarInstrumentsMessages } from './instruments.messages'

export const MESSAGES = registerCatalog('i18n:ear-instruments.es', {
  // ── The Desk ──
  desk: 'La mesa',
  deskOnRow: 'La mesa',

  // ── After a rating ──
  voice: '· voz {rating}',
  cleared: '· {value}',
  clearedValue: select({
    quarters: 'negras',
    eighths: 'corcheas',
    triplets: 'tresillos',
    sixteenths: 'semicorcheas',
  }),

  // ── How each drill is answered ──
  answerHairline: 'Dos sonidos: cuál era más agudo',
  answerBeatHunt: 'Dos pares de sonidos: en cuál había batimientos',
  answerHome: 'Una cadencia y una nota: di el grado, en pantalla o cantando',
  answerGravity: 'Una de las doce notas sobre una tonalidad fijada: di cuál es',
  answerThePull: 'Dos grados: cuál tira con más fuerza',
  answerCadence: 'Una progresión a la guitarra: dila en números romanos',
  answerBassline:
    'Cuatro fundamentales en el bajo sobre una tónica mantenida: repítelas',
  answerTheGrid: 'Seis clics: cuál se salió de la cuadrícula',
  answerDrift: 'Una serie de clics: si el tempo se mantuvo, subió o bajó',
  answerLeap: 'Dos notas: di el intervalo',
  answerStack:
    'Un acorde, con una fundamental distinta cada vez: di de qué tipo es',
  answerDesk:
    'Una mezcla: qué banda está realzada, qué versión pesa más o qué defecto tiene',
  answerContour: 'Dos sonidos rápidos: si sube, baja o sigue igual',
  answerEcho: 'Una frase en una tonalidad fijada: repítela en orden',
  answerSpan: 'La frase crece nota a nota: ¿cuántas recuerdas?',
  answerPulse: 'Un compás de golpes: tu primer toque inicia el tuyo',
  answerTheChart: 'Un compás escrito sobre el clic: tócalo a primera vista',
  answerSubdivide: 'Dos compases a la batería: di qué compás es',
} satisfies Translation<EarInstrumentsMessages>)
