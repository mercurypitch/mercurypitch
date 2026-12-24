// ============================================================
// The Devices screen, in Spanish (es-ES): where this account is signed in
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { DevicesMessages } from './devices.messages'

export const MESSAGES = registerCatalog('i18n:devices.es', {
  signedInOn: 'Sesión iniciada en',
  thisDevice: select({
    phone: 'Este teléfono',
    iPad: 'Este iPad',
    tablet: 'Esta tableta',
  }),
  deviceName: '{browser} en {system}',
  unknownDevice: 'Dispositivo desconocido',
  inUseNow: '{device}, en uso ahora',
  lastUsed: 'Último uso: {when}',
  today: 'hoy',
  yesterday: 'ayer',
  daysAgo: plural({
    one: 'hace {n} día',
    many: 'hace {n} de días',
    other: 'hace {n} días',
  }),
  aMonthAgo: 'hace un mes',
  monthsAgo: plural({
    one: 'hace {n} mes',
    many: 'hace {n} de meses',
    other: 'hace {n} meses',
  }),
  recently: 'hace poco',
  signOut: 'Cerrar sesión',
  signingOut: 'Cerrando…',
  // "de", because the name has an "en" of its own.
  signedOut: 'Se ha cerrado la sesión de {device}.',
  failedLead: 'No se han podido cargar tus dispositivos.',
  failedRest: 'Comprueba la conexión y vuelve a intentarlo.',
  tryAgain: 'Reintentar',
} satisfies Translation<DevicesMessages>)
