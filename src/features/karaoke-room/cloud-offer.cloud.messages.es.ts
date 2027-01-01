// ============================================================
// Mercury Pitch Cloud's offer, and the sheet once it is bought, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
//
// Nobody is given a gender: the singer has the subscription (`Ya tienes la
// suscripción`). A run of one of Merc's rooms is a `ronda`. The words of the
// stores' own buttons are the App Store's: `Restaurar compras`.
//
// The lines marked MONEY say what the English says, no more and no less.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { CloudOfferMessages } from './cloud-offer.cloud.messages'

export const MESSAGES = registerCatalog('i18n:cloud-offer.es', {
  // ── The top of the sheet ──
  notNow: 'Ahora no',
  title: 'Canta tus canciones',
  roomTitle: 'Sigue cantando con Merc',
  roomRuns: select({
    one: 'Ya has usado tu ronda gratis de {room}.',
    more: 'Ya has usado tus rondas gratis de {room}.',
  }),
  roomWarmUp: 'Ya has usado tu calentamiento gratis.',
  // MONEY.
  roomOpens:
    'Todas las salas de Merc, todas las veces que quieras, y tus propias canciones para cantar.',

  // ── The three steps, numbered on screen ──
  pickFromFiles: 'Elige una canción de Archivos',
  pickFromDevice: select({
    phone: 'Elige una canción de tu teléfono',
    iPad: 'Elige una canción de tu iPad',
    tablet: 'Elige una canción de tu tableta',
  }),
  pickDetail: 'MP3, M4A, WAV o FLAC, de hasta 12 minutos',
  split: 'Nuestro servidor separa la voz',
  splitDetail: 'Déjala de fondo como guía, o apágala',
  sing: select({
    phone: 'Cántala en este teléfono',
    iPad: 'Cántala en este iPad',
    tablet: 'Cántala en esta tableta',
  }),
  singDetail: 'Se guarda aquí. Suena sin conexión.',

  // ── The plan, and its price ──
  // MONEY.
  staysFree:
    'La sala de canto, las pruebas de la sala Ear Lab y las canciones de ejemplo son gratis sin suscripción.',
  // MONEY.
  carryOver: plural({
    one: 'Las que no uses se acumulan, hasta\u00a0{n}',
    many: 'Las que no uses se acumulan, hasta\u00a0{n}',
    other: 'Las que no uses se acumulan, hasta\u00a0{n}',
  }),
  // MONEY.
  perMonth: 'al mes',
  askingPrice: 'Consultando el precio en la tienda',
  retry: 'Reintentar',

  // ── The line over the Subscribe button ──
  waiting: select({
    store: 'Esperando la confirmación de la tienda…',
    appStore: 'Esperando la confirmación del App Store…',
    googlePlay: 'Esperando la confirmación de Google Play…',
  }),
  stillWaiting: select({
    store:
      'La tienda aún no ha contestado. Con una conexión lenta tarda más; tus canciones llegan en cuanto lo confirme.',
    appStore:
      'El App Store aún no ha contestado. Con una conexión lenta tarda más; tus canciones llegan en cuanto lo confirme.',
    googlePlay:
      'Google Play aún no ha contestado. Con una conexión lenta tarda más; tus canciones llegan en cuanto lo confirme.',
  }),
  notAvailable: 'Las suscripciones aún no están disponibles.',
  priceFailed:
    'No se ha podido cargar el precio. Comprueba la conexión y vuelve a intentarlo.',
  offline: 'No hay conexión. Conéctate a internet y vuelve a intentarlo.',
  heldElsewhere:
    'Ya tienes la suscripción, en otra cuenta. Toca «Restaurar compras» para traer la suscripción aquí.',
  heldElsewhereSignIn:
    'Ya tienes la suscripción, en otra cuenta. Inicia sesión en ella para usar tus canciones, o toca «Restaurar compras» para traer la suscripción aquí.',
  pending:
    'La compra espera autorización. Las canciones llegan en cuanto se autorice.',
  purchaseFailed:
    'La tienda no ha podido completar la compra. Vuelve a intentarlo dentro de un momento.',
  noServer:
    'No hemos podido conectar con nuestro servidor, así que no se ha comprado nada. Vuelve a intentarlo dentro de un momento.',

  // ── The buttons, and the small print ──
  subscribe: 'Suscribirse',
  subscribing: 'Procesando la suscripción…',
  // MONEY.
  freeAccount:
    'Crear una cuenta y confirmar tu correo para tener 1 canción gratis al mes',
  // MONEY.
  terms:
    'La suscripción se renueva cada mes hasta que la canceles. Puedes cancelarla cuando quieras en Ajustes.',
  restorePurchase: 'Restaurar compras',
  restoring: 'Restaurando…',
  termsLink: 'Términos',
  privacyLink: 'Privacidad',

  // ── Once it is bought ──
  subscribed: 'Ya tienes la suscripción',
  close: 'Cerrar',
  // MONEY.
  songsHere: plural({
    one: 'Tienes {n} canción al mes.',
    many: 'Tienes {n} de canciones al mes.',
    other: 'Tienes {n} canciones al mes.',
  }),
  noneLeft: 'No te quedan canciones este mes.',
  songsComing: 'Tus canciones están en camino. Llegan dentro de un momento.',
  songsLate: 'Tus canciones llegan en unos minutos.',
  keepWithAccount: select({
    phone:
      'Con una cuenta conservas la suscripción en un teléfono nuevo, y las canciones que te queden.',
    iPad: 'Con una cuenta conservas la suscripción en un iPad nuevo, y las canciones que te queden.',
    tablet:
      'Con una cuenta conservas la suscripción en una tableta nueva, y las canciones que te queden.',
  }),
  signIn: 'Iniciar sesión',
  later: 'Más tarde',
  done: 'Hecho',
  onPhoneSignIn: 'Inicia sesión para usar tus canciones.',
  anotherAccount: 'Usar otra cuenta',
  onPhoneChecking: 'Buscando tus canciones…',
  // MONEY.
  onPhoneWithout:
    'Esta cuenta aún no tiene la suscripción. «Restaurar compras» la trae aquí desde cualquier\u00a0otra.',
  onPhoneUnheard:
    'No hemos podido conectar con nuestro servidor. Vuelve a intentarlo dentro de un momento.',
} satisfies Translation<CloudOfferMessages>)
