// ============================================================
// Settings, in Spanish (es-ES): the list itself, its groups and rows
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { SettingsMessages } from './settings.messages'

export const MESSAGES = registerCatalog(
  'i18n:settings.es',
  {
    // ── The device's group ──
    thisDevice: select({
      phone: 'Este teléfono',
      iPad: 'Este iPad',
      tablet: 'Esta tableta',
    }),
    microphone: 'Micrófono',
    microphoneOff: 'Desactivado',
    storage: 'Almacenamiento',
    appearance: 'Aspecto',
    deleteAccount: 'Eliminar cuenta',

    // ── Rooms ──
    rooms: 'Salas',
    hideControls: 'Ocultar controles al cantar',
    sing: 'Canto',
    singLine: 'Sus opciones están en el engranaje de la sala',
    karaoke: 'Karaoke',
    karaokeLine: 'El tamaño del texto y la siguiente canción',

    // ── Privacy ──
    privacy: 'Privacidad',
    usageCounts: 'Compartir recuentos anónimos',
    usageCountsLine:
      'Se cuentan las veces que abres la app, las altas, las sesiones y los pasos a los que llegas, con un identificador aleatorio. Nunca tu nombre ni tu voz.',

    // ── About ──
    about: 'Acerca de',
    aboutApp: 'Acerca de la app',

    privacyLine: 'Solo tú puedes oírte.',
    cancel: 'Cancelar',
  } satisfies Translation<SettingsMessages>,
  { sameAsEnglish: ['karaoke'] },
)
