// ============================================================
// The Keep sheet with Cloud, in Spanish (es-ES): the free song, the gift
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { KeepCloudMessages } from './keep.cloud.messages'

export const MESSAGES = registerCatalog('i18n:keep-cloud.es', {
  freeSong: '1 canción de karaoke gratis al mes',
  onAccount:
    'Tu suscripción está en tu cuenta. Inicia sesión para usar tus canciones.',
  onPhone: 'Ya tienes la suscripción. Inicia sesión para usar tus canciones.',
  freeSongEmail: 'La canción gratis es tuya en cuanto confirmes tu correo.',
  gift: 'Regalo de lanzamiento para cuentas nuevas: {songs}',
  giftUntil:
    'Regalo de lanzamiento para cuentas nuevas: {songs}, hasta el {day}',
  giftSongs: plural({
    one: '{n} canción más',
    many: '{n} de canciones más',
    other: '{n} canciones más',
  }),
} satisfies Translation<KeepCloudMessages>)
