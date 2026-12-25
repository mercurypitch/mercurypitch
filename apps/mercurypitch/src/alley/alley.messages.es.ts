// ============================================================
// The alley, in Spanish (es-ES): the rooms' doors
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// The venues' names stay as they are, so a door reads "Canto · Retro
// Analog Studio".

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { AlleyMessages } from './alley.messages'

export const MESSAGES = registerCatalog(
  'i18n:alley.es',
  {
    // ── The welcome, on the first visit ──
    headline: 'Elige una sala. Haz que suene.',
    subline: 'Abiertas esta noche: Canto, Karaoke, Ear Lab, Piano y Guitarra.',
    offline:
      'Estás sin conexión, pero puedes cantar. Podrás iniciar sesión cuando la recuperes.',

    // ── The top of the alley ──
    returnTitle: 'Salas',
    brand: 'MercuryPitch',
    doorsLabel: 'Salas',

    // ── The doors, by the room each opens ──
    ear: 'Ear Lab',
    piano: 'Piano',
    karaoke: 'Karaoke',
    sing: 'Canto',
    guitar: 'Guitarra',

    // ── The one line under a door's name: what its room does ──
    singLine: 'Un escenario en vivo para tu voz.',
    earLine: 'Cents y milisegundos, nunca un porcentaje.',
    pianoLine: 'Notas que caen. Toca con ellas.',
    guitarLine: 'Tus tablaturas, compás a compás.',
    karaokeLine: 'Canta siguiendo la letra.',

    // ── The card under a picked door ──
    doorTitle: '{room} · {venue}',
    doorLabel: '{room}, {venue}. {line}',
    enter: 'Entrar',
  } satisfies Translation<AlleyMessages>,
  { sameAsEnglish: ['brand', 'ear', 'piano', 'karaoke'] },
)
