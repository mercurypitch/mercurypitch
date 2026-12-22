// ============================================================
// The Blocked singers list, in Spanish (es-ES): whom this account blocked
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// `Bloqueado` under a name would give the singer a gender, so each line
// speaks of the block: `Bloqueo de ayer`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { BlockedListMessages } from './blocked-list.messages'

export const MESSAGES = registerCatalog('i18n:blocked-list.es', {
  about:
    'Si bloqueas a alguien, no ves su nombre ni lo que publica, y esa persona tampoco ve lo tuyo. Si la desbloqueas, todo vuelve a verse.',
  empty:
    'No has bloqueado a nadie. Si bloqueas a alguien desde una clasificación, aparece aquí.',
  loading: 'Cargando los cantantes que has bloqueado',
  listTitle: 'Bloqueados',

  // ── Under each singer: when they were blocked ──
  blockedToday: 'Bloqueo de hoy',
  blockedYesterday: 'Bloqueo de ayer',
  blockedDaysAgo: plural({
    one: 'Bloqueo de hace {n} día',
    many: 'Bloqueo de hace {n} de días',
    other: 'Bloqueo de hace {n} días',
  }),
  blockedAMonthAgo: 'Bloqueo de hace un mes',
  blockedMonthsAgo: plural({
    one: 'Bloqueo de hace {n} mes',
    many: 'Bloqueo de hace {n} de meses',
    other: 'Bloqueo de hace {n} meses',
  }),
  blocked: 'Con bloqueo',

  // ── Each singer's button ──
  unblock: 'Desbloquear',
  unblockName: 'Desbloquear a {name}',
  unblocking: 'Desbloqueando…',

  // ── An unblock that failed ──
  unblockSignIn: 'Vuelve a iniciar sesión para desbloquear a {name}.',
  unblockBusy:
    'Has bloqueado o desbloqueado a muchos cantantes en la última hora. Vuelve a intentarlo más tarde.',
  unblockServer:
    'No se ha podido desbloquear a {name}. Mercury Pitch no responde ahora mismo. Vuelve a intentarlo dentro de un momento.',
  unblockFailed:
    'No se ha podido desbloquear a {name}. Comprueba la conexión y vuelve a intentarlo.',

  // ── In place of the list: a title, then a line or two ──
  signedOutTitle: 'Inicia sesión para ver a quién has bloqueado',
  signedOut: 'Tus bloqueos se guardan en tu cuenta.',
  refusedTitle: 'Vuelve a iniciar sesión',
  refused:
    'La sesión de tu cuenta ya no está iniciada en este dispositivo. Vuelve a iniciarla para ver a quién has bloqueado.',
  accountTitle: 'Para bloquear hace falta una cuenta',
  account:
    'Inicia sesión o crea una cuenta para bloquear a alguien y ver a quién has bloqueado.',
  suspendedTitle: 'Esta cuenta está suspendida',
  suspended:
    'Una cuenta suspendida no puede ver ni cambiar sus bloqueos. Si crees que es un error, dínoslo en el formulario de contacto.',
  failedTitle: 'No se han podido cargar los cantantes que has bloqueado.',
  server:
    'Mercury Pitch no responde ahora mismo. Vuelve a intentarlo dentro de un momento.',
  failed: 'Comprueba la conexión y vuelve a intentarlo.',
  tryAgain: 'Reintentar',
  signIn: 'Iniciar sesión',
  contactUs: 'Escribir a Mercury Pitch',
} satisfies Translation<BlockedListMessages>)
