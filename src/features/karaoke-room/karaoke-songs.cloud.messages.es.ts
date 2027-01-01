// ============================================================
// The month's songs: how many are left, and when the next ones come, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
//
// What is counted are `canciones`, so every form agrees with them. It is the
// subscription that is active or renewed, never the singer: `Suscripción activa`.
//
// The lines marked MONEY say what the English says, no more and no less.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { KaraokeSongsMessages } from './karaoke-songs.cloud.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-songs-cloud.es', {
  // MONEY.
  perMonth: plural({
    one: '{n} canción al mes',
    many: '{n} de canciones al mes',
    other: '{n} canciones al mes',
  }),

  // ── On the import row, "Import a song" ──
  chipOfMonth: plural({
    one: 'Queda {n} de {total} canciones',
    many: 'Quedan {n} de {total} canciones',
    other: 'Quedan {n} de {total} canciones',
  }),
  chip: plural({
    one: 'Queda {n} canción',
    many: 'Quedan {n} de canciones',
    other: 'Quedan {n} canciones',
  }),
  // MONEY.
  chipFree: 'Tu canción gratis de este mes',
  importWithCloud: select({
    phone:
      'Cualquier canción de Archivos. Nuestro servidor separa la voz de la música, y después la canción se guarda en este teléfono. Forma parte de la suscripción.',
    iPad: 'Cualquier canción de Archivos. Nuestro servidor separa la voz de la música, y después la canción se guarda en este iPad. Forma parte de la suscripción.',
    tablet:
      'Cualquier canción de Archivos. Nuestro servidor separa la voz de la música, y después la canción se guarda en esta tableta. Forma parte de la suscripción.',
  }),
  importFiles:
    'Canciones de Archivos: MP3, M4A, WAV o FLAC, de hasta 12 minutos.',

  // ── The sheet that asks before a song is used ──
  // MONEY.
  usesOfMonth: plural({
    one: 'Se usa {n} de tus {total} canciones de este mes.',
    many: 'Se usan {n} de tus {total} canciones de este mes.',
    other: 'Se usan {n} de tus {total} canciones de este mes.',
  }),
  uses: plural({
    one: 'Se usa {n} de tus canciones.',
    many: 'Se usan {n} de tus canciones.',
    other: 'Se usan {n} de tus canciones.',
  }),
  leftAfter: plural({
    one: 'Después queda {n}.',
    many: 'Después quedan {n}.',
    other: 'Después quedan {n}.',
  }),
  collectOne: select({
    phone:
      'Abre Mercury Pitch antes de que pase un día para guardarla en este teléfono.',
    iPad: 'Abre Mercury Pitch antes de que pase un día para guardarla en este iPad.',
    tablet:
      'Abre Mercury Pitch antes de que pase un día para guardarla en esta tableta.',
  }),
  collectMore: select({
    phone:
      'Abre Mercury Pitch antes de que pase un día para guardarlas en este teléfono.',
    iPad: 'Abre Mercury Pitch antes de que pase un día para guardarlas en este iPad.',
    tablet:
      'Abre Mercury Pitch antes de que pase un día para guardarlas en esta tableta.',
  }),

  // ── A row that says how many are left ──
  rowOfMonth: 'Canciones este mes',
  rowOfMonthLeft: plural({
    one: 'Queda {n} de {total}',
    many: 'Quedan {n} de {total}',
    other: 'Quedan {n} de {total}',
  }),
  row: 'Canciones',
  rowLeft: plural({
    one: 'Queda {n}',
    many: 'Quedan {n}',
    other: 'Quedan {n}',
  }),
  rowNone: 'No queda ninguna',

  // ── When the next ones come ──
  // MONEY.
  usedUp: plural({
    one: 'Ya has usado todas tus canciones de este mes. El mes que viene, {n} más.',
    many: 'Ya has usado todas tus canciones de este mes. El mes que viene, {n} más.',
    other:
      'Ya has usado todas tus canciones de este mes. El mes que viene, {n} más.',
  }),
  usedUpUntil: plural({
    one: 'Ya has usado todas tus canciones de este mes. El {day}, {n} más.',
    many: 'Ya has usado todas tus canciones de este mes. El {day}, {n} más.',
    other: 'Ya has usado todas tus canciones de este mes. El {day}, {n} más.',
  }),
  usedUpEnds:
    'Ya has usado todas tus canciones de este mes. Tu suscripción sigue activa hasta el {day}.',
  // MONEY.
  nextFree: 'Tu próxima canción gratis llega el {day}.',
  // MONEY.
  confirmEmail: 'Confirma tu correo para tener 1 canción gratis al mes.',

  // ── How the subscription stands, in Settings ──
  notSubscribed: 'Sin suscripción',
  notChecked: 'Sin comprobar todavía',
  subscribed: 'Suscripción activa',
  renews: 'Activa, se renueva el {day}',
  runsUntil: 'Activa hasta el {day}',

  // ── What the store answered to "Restore purchase" ──
  restored: 'Se ha restaurado tu suscripción a Mercury Pitch Cloud.',
  nothingToRestore:
    'No se ha encontrado ninguna suscripción a Mercury Pitch Cloud que restaurar.',
  purchasesUnavailable: 'Las compras aún no están disponibles.',
  restoreFailed:
    'La tienda no ha podido restaurar las compras. Vuelve a intentarlo dentro de un momento.',
  restoreNoServer:
    'No hemos podido conectar con nuestro servidor, así que no se ha restaurado nada. Vuelve a intentarlo dentro de un momento.',
  carried: 'Tu suscripción a Mercury Pitch Cloud ya está en esta cuenta.',
} satisfies Translation<KaraokeSongsMessages>)
