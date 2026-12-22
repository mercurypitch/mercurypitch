// ============================================================
// The account, in Spanish (es-ES): the screen, its row, and what stays
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// `{n} más` counts the other devices with no noun, so it reads the same in
// each plural form.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { AccountMessages } from './account.messages'

export const MESSAGES = registerCatalog('i18n:account.es', {
  // ── Settings' first row, with no account on the device ──
  rowLabel: 'Cuenta',
  rowSub: select({
    phone: 'Practicas en este teléfono',
    iPad: 'Practicas en este iPad',
    tablet: 'Practicas en esta tableta',
  }),
  rowValue: 'Iniciar sesión',
  moreSignedOut: 'Inicia sesión para guardar tus rondas',

  // ── The Account screen, with no account ──
  noAccountTitle: 'Aún sin cuenta',
  noAccountBody: select({
    phone: 'Todo lo que practicas se guarda en este teléfono.',
    iPad: 'Todo lo que practicas se guarda en este iPad.',
    tablet: 'Todo lo que practicas se guarda en esta tableta.',
  }),
  signedOutTitle: 'Sesión cerrada',
  signedOutBody: select({
    phone:
      'Verás otra vez el historial de tu cuenta cuando inicies sesión. Todo lo que practicas se guarda en este teléfono.',
    iPad: 'Verás otra vez el historial de tu cuenta cuando inicies sesión. Todo lo que practicas se guarda en este iPad.',
    tablet:
      'Verás otra vez el historial de tu cuenta cuando inicies sesión. Todo lo que practicas se guarda en esta tableta.',
  }),
  addsTitle: 'Con una cuenta',
  promiseHistory: select({
    phone: 'Todo tu historial, no solo lo que guarda este teléfono',
    iPad: 'Todo tu historial, no solo lo que guarda este iPad',
    tablet: 'Todo tu historial, no solo lo que guarda esta tableta',
  }),
  promiseNext: select({
    phone: 'En tu próximo teléfono y en la web',
    iPad: 'En tu próximo iPad y en la web',
    tablet: 'En tu próxima tableta y en la web',
  }),
  promiseLost: select({
    phone: 'Sigue siendo tuyo si pierdes este teléfono',
    iPad: 'Sigue siendo tuyo si pierdes este iPad',
    tablet: 'Sigue siendo tuyo si pierdes esta tableta',
  }),
  takesStay: select({
    phone: 'Las tomas se quedan en este teléfono.',
    iPad: 'Las tomas se quedan en este iPad.',
    tablet: 'Las tomas se quedan en esta tableta.',
  }),
  signInOrCreate: 'Iniciar sesión o crear una cuenta',

  // ── The Account screen, signed in ──
  displayName: 'Tu cuenta',
  provider: select({
    apple: 'Sesión iniciada con Apple',
    google: 'Sesión iniciada con Google',
    email: 'Sesión iniciada con tu correo',
  }),
  relayNote:
    'Tu dirección privada de Apple. Apúntala: con ella inicias sesión en la web o en Android, con un código que te llega al correo.',
  copyAddress: 'Copiar dirección',
  addressCopied: 'Dirección copiada',
  copyFailed:
    'No se ha podido copiar. Mantén el dedo sobre la dirección para copiarla.',
  offlineTitle: 'No se ha podido conectar con tu cuenta ahora mismo.',
  offlineBody: select({
    phone:
      'Tu sesión sigue iniciada en este teléfono; tu práctica aquí está a salvo.',
    iPad: 'Tu sesión sigue iniciada en este iPad; tu práctica aquí está a salvo.',
    tablet:
      'Tu sesión sigue iniciada en esta tableta; tu práctica aquí está a salvo.',
  }),
  tryAgain: 'Reintentar',

  // ── The account's own settings ──
  name: 'Nombre',
  twoStep: 'Verificación en dos pasos',
  twoStepOff: select({
    phone: 'Actívala desde la web. Este teléfono te pedirá el código.',
    iPad: 'Actívala desde la web. Este iPad te pedirá el código.',
    tablet: 'Actívala desde la web. Esta tableta te pedirá el código.',
  }),
  twoStepOn: select({
    phone: 'Cámbiala desde la web. Este teléfono te pide el código.',
    iPad: 'Cámbiala desde la web. Este iPad te pide el código.',
    tablet: 'Cámbiala desde la web. Esta tableta te pide el código.',
  }),
  on: 'Activada',
  off: 'Desactivada',
  devices: 'Dispositivos',
  devicesHere: select({
    phone: 'Este teléfono',
    iPad: 'Este iPad',
    tablet: 'Esta tableta',
  }),
  devicesPhone: plural({
    one: 'Este teléfono y {n} más',
    many: 'Este teléfono y {n} más',
    other: 'Este teléfono y {n} más',
  }),
  devicesIpad: plural({
    one: 'Este iPad y {n} más',
    many: 'Este iPad y {n} más',
    other: 'Este iPad y {n} más',
  }),
  devicesTablet: plural({
    one: 'Esta tableta y {n} más',
    many: 'Esta tableta y {n} más',
    other: 'Esta tableta y {n} más',
  }),
  blocked: 'Cantantes bloqueados',
  news: 'Novedades por correo',
  newsOn: 'Te escribiremos cuando salga algo importante',
  newsOff: 'Ya no recibirás las novedades por correo',
  boards: 'Mostrar mi nombre en público',
  boardsSub: 'Ligas, Legend y la clasificación',
  boardsOn: 'Tu nombre se ve en las clasificaciones públicas',
  boardsOff:
    'Tu nombre ya no está en ninguna clasificación pública, ni en los podios anteriores',
  boardsNotSaved: 'No se ha podido guardar. Vuelve a intentarlo.',

  // ── Signing out ──
  signOut: 'Cerrar sesión',
  signOutTitle: '¿Cerrar sesión?',
  signOutText: select({
    phone:
      'Tu práctica se queda en este teléfono. Vuelve a iniciar sesión cuando quieras para ver el historial de tu cuenta.',
    iPad: 'Tu práctica se queda en este iPad. Vuelve a iniciar sesión cuando quieras para ver el historial de tu cuenta.',
    tablet:
      'Tu práctica se queda en esta tableta. Vuelve a iniciar sesión cuando quieras para ver el historial de tu cuenta.',
  }),
  signOutConfirm: 'Cerrar sesión',
  signedOut: 'Sesión cerrada',

  // ── After signing in to an account that already had a history ──
  fillLead: select({
    phone: 'El historial de tu cuenta ya está en este teléfono:',
    iPad: 'El historial de tu cuenta ya está en este iPad:',
    tablet: 'El historial de tu cuenta ya está en esta tableta:',
  }),
  fillNone: 'aún sin rondas ni huellas vocales.',
  fillCounts: '{runs} y {voiceprints}.',
  fillRuns: plural({
    one: '{n} ronda',
    many: '{n} de rondas',
    other: '{n} rondas',
  }),
  fillVoiceprints: plural({
    one: '{n} huella vocal',
    many: '{n} de huellas vocales',
    other: '{n} huellas vocales',
  }),
  fillTakes: 'Las tomas se quedan en el dispositivo que las guardó.',
  fillFailedTitle:
    'No se ha podido cargar el historial de tu cuenta ahora mismo.',
  fillFailedBody: select({
    phone: 'Lo que guardó este teléfono sigue aquí.',
    iPad: 'Lo que guardó este iPad sigue aquí.',
    tablet: 'Lo que guardó esta tableta sigue aquí.',
  }),

  // ── The screen that changes the account's name ──
  nameLabel: 'Nombre',
  nameHint: 'Se ve en las clasificaciones y en lo que compartes.',
  nameEmpty: 'El nombre no puede quedar vacío.',
  saving: 'Guardando…',
  save: 'Guardar',
  nameSaved: 'Nombre actualizado',

  // ── Storage: where each kind of record is kept ──
  clearTakes: select({
    phone:
      'Lo que borres no se podrá recuperar: solo está en este teléfono. Tu historial y tus huellas vocales se quedan.',
    iPad: 'Lo que borres no se podrá recuperar: solo está en este iPad. Tu historial y tus huellas vocales se quedan.',
    tablet:
      'Lo que borres no se podrá recuperar: solo está en esta tableta. Tu historial y tus huellas vocales se quedan.',
  }),
  clearPrintsAccount: select({
    phone:
      'Se borran las copias de este teléfono. Tu cuenta conserva las que tiene.',
    iPad: 'Se borran las copias de este iPad. Tu cuenta conserva las que tiene.',
    tablet:
      'Se borran las copias de esta tableta. Tu cuenta conserva las que tiene.',
  }),
  clearPrintsOnline: select({
    phone:
      'Se borran las copias de este teléfono. Las guardadas en línea con tu historial se quedan.',
    iPad: 'Se borran las copias de este iPad. Las guardadas en línea con tu historial se quedan.',
    tablet:
      'Se borran las copias de esta tableta. Las guardadas en línea con tu historial se quedan.',
  }),
  clearPrintsHere: select({
    phone:
      'Lo que borres no se podrá recuperar: solo está en este teléfono. Tu historial y tus tomas se quedan.',
    iPad: 'Lo que borres no se podrá recuperar: solo está en este iPad. Tu historial y tus tomas se quedan.',
    tablet:
      'Lo que borres no se podrá recuperar: solo está en esta tableta. Tu historial y tus tomas se quedan.',
  }),
  takesPhone: plural({
    one: '{n} toma, solo en este teléfono',
    many: '{n} de tomas, solo en este teléfono',
    other: '{n} tomas, solo en este teléfono',
  }),
  takesIpad: plural({
    one: '{n} toma, solo en este iPad',
    many: '{n} de tomas, solo en este iPad',
    other: '{n} tomas, solo en este iPad',
  }),
  takesTablet: plural({
    one: '{n} toma, solo en esta tableta',
    many: '{n} de tomas, solo en esta tableta',
    other: '{n} tomas, solo en esta tableta',
  }),
} satisfies Translation<AccountMessages>)
