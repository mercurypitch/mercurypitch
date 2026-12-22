// ============================================================
// Import a song: the button, and the sheet that asks first, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
//
// A song is imported (`importar`) and separated (`separar`), as everywhere. The
// studio's guide quotes two of these buttons, `Importar una canción` and
// `Separar`. Mercury Pitch is left `en pantalla`: the name has no gender to
// agree with, and an app left for another one may stop sending too. A line
// marked MONEY promises what its English does.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { SongImportMessages } from './karaoke-import.cloud.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-import-cloud.es', {
  // ── The row at the head of the room's songs ──
  importSong: 'Importar una canción',

  // ── The sheet that asks before a song is sent ──
  separateOne: '¿Separar esta canción?',
  separateMore: plural({
    one: '¿Separar {n} canción?',
    many: '¿Separar {n} de canciones?',
    other: '¿Separar {n} canciones?',
  }),
  sends: select({
    one: 'Esta canción se envía a nuestro servidor, que separa la voz de la música.',
    more: 'Estas canciones se envían a nuestro servidor, que separa la voz de la música.',
  }),
  keepOpenOne: select({
    halfMinute:
      'Deja Mercury Pitch en pantalla mientras se envía, cerca de medio minuto.',
    minute:
      'Deja Mercury Pitch en pantalla mientras se envía, cerca de un minuto.',
  }),
  keepOpenMore: select({
    halfMinute:
      'Deja Mercury Pitch en pantalla mientras se envían, cerca de medio minuto.',
    minute:
      'Deja Mercury Pitch en pantalla mientras se envían, cerca de un minuto.',
  }),
  keepOpenMinutes: plural({
    one: 'Deja Mercury Pitch en pantalla mientras se envían, cerca de {n} minuto.',
    many: 'Deja Mercury Pitch en pantalla mientras se envían, cerca de {n} de minutos.',
    other:
      'Deja Mercury Pitch en pantalla mientras se envían, cerca de {n} minutos.',
  }),
  carriesOn: 'La separación sigue aunque salgas.',
  leftOut: 'Se queda fuera: {title}. {why}.',
  noneLeft: 'No te quedan canciones para separarla',
  separate: 'Separar',
  cancel: 'Cancelar',

  // ── The sheet for a month whose songs are used ──
  usedUp: 'No te quedan canciones este mes',
  // MONEY.
  stillPlay: select({
    phone:
      'Las canciones que has importado se quedan en este teléfono y puedes seguir cantándolas.',
    iPad: 'Las canciones que has importado se quedan en este iPad y puedes seguir cantándolas.',
    tablet:
      'Las canciones que has importado se quedan en esta tableta y puedes seguir cantándolas.',
  }),
  ok: 'Entendido',
} satisfies Translation<SongImportMessages>)
