// ============================================================
// The song sync's dialog, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md). Two
// devices are `reliés`, and what is between them is `la liaison`: `se
// connecter` is what a singer does with an account. A device's name stands
// alone, before a colon or after one.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { SyncDevicesMessages } from './sync-devices.messages'

export const MESSAGES = registerCatalog('i18n:sync-devices.fr', {
  title: 'Synchroniser avec un autre appareil',
  disconnect: 'Arrêter',
  close: 'Fermer',
  previewBuild:
    'Cette version de test n’a pas le serveur qui relie les appareils\u00a0: ils ne peuvent donc pas se trouver ici. La synchronisation marche dans la vraie app, quand les deux appareils sont sur le même\u00a0Wi-\u2060Fi.',

  // ── The two big buttons ──
  receiveName: 'Recevoir des chansons sur cet appareil',
  receiveLine:
    'Un code s’affiche ici\u00a0: saisis-le sur l’appareil où sont les chansons.',
  sendName: 'Envoyer des chansons depuis cet appareil',
  sendLine: 'Saisis le code affiché sur l’appareil qui doit les recevoir.',
  sameWifi: 'Les deux appareils doivent être sur le même\u00a0Wi-\u2060Fi.',

  // ── The receiving device ──
  waiting: 'Cet appareil attend que tu saisisses le code sur l’autre…',
  notOpen: 'La synchronisation n’est pas lancée.',
  opening: 'Lancement de la synchronisation…',
  tryAgain: 'Réessayer',
  scanName: 'À scanner pour envoyer des chansons à cet appareil',
  scanHint: 'ou scanne ce code avec ton téléphone',
  // The two hints quote the buttons above, each whole.
  receiveHint:
    'Sur l’appareil où sont tes chansons, ouvre la salle Karaoke, appuie sur le bouton de synchronisation, choisis «\u00a0Envoyer des chansons depuis cet appareil\u00a0» et saisis ce\u00a0code.',
  ownRoom: 'Cet appareil a {free} d’espace libre pour les chansons.',
  ownRoomOf:
    'Cet appareil a {free} d’espace libre pour les chansons (sur {quota}).',
  ownRoomLow:
    'C’est peu\u00a0: la plupart des chansons prennent de 5 à 15\u00a0Mo, et les plus longues, davantage.',

  // ── The sending device, before it is connected ──
  codeHint: 'Code de l’autre appareil',
  connect: 'Relier',
  connecting: 'Liaison…',
  sendHint:
    'Sur l’appareil qui doit recevoir les chansons, ouvre la salle Karaoke, appuie sur le bouton de synchronisation et choisis «\u00a0Recevoir des chansons sur cet appareil\u00a0». Le code à saisir ici s’y affiche.',
  connectingOther: 'Liaison avec l’autre appareil…',

  // ── Connected ──
  connected: 'Liaison établie\u00a0: {device}',
  connectedFree: 'Liaison établie\u00a0: {device}, {free} d’espace libre',
  anotherDevice: 'Autre appareil',
  thatDevice: 'Autre appareil',
  nearlyFull:
    'L’autre appareil est presque plein. Les chansons qui n’y tiennent pas sont marquées ci-dessous.',
  allSongs: 'Toutes',
  selectAll: 'Tout sélectionner',
  selectMissing: 'Sélectionner les manquantes',
  selectInGroup: '{select} dans ce groupe',

  // ── The songs to send ──
  sendSong: 'Envoyer {song}',
  thisSong: 'cette chanson',
  untitled: 'Sans titre',
  tooBig: 'Environ {size}, trop lourde pour l’autre appareil',
  alreadyThere: 'Déjà sur l’autre appareil',
  gettingReady: 'Préparation de l’envoi…',
  noAudio: 'Envoi impossible\u00a0: son audio n’est pas sur cet appareil',
  nothingToSend:
    'Pas encore de chanson à envoyer. Les nouvelles apparaissent ici dès qu’elles sont prêtes.',
  send: 'Envoyer',
  sendSongs: plural({
    one: 'Envoyer {n} chanson ({size})',
    many: 'Envoyer {n} de chansons ({size})',
    other: 'Envoyer {n} chansons ({size})',
  }),
  tooMuch:
    '{device}\u00a0: pas assez de place pour toutes ces chansons. Décoches-en quelques-unes et réessaie.',
  queued: plural({
    one: '{n} autre en attente d’envoi',
    many: '{n} d’autres en attente d’envoi',
    other: '{n} autres en attente d’envoi',
  }),
  stopAfter: 'Arrêter après celle-ci',

  // ── The songs sent and received ──
  // Each state agrees with `la chanson`.
  clearFinished: 'Retirer les terminées',
  packing: 'Préparation {pct}\u00a0%',
  preparing: 'En préparation. Cela peut prendre une minute',
  transferring: '{state} {pct}\u00a0%',
  sending: 'Envoi',
  receiving: 'Réception',
  sent: 'Envoyée',
  received: 'Dans ta bibliothèque',
  alreadyOut: 'Déjà sur l’autre appareil',
  alreadyIn: 'Déjà sur cet appareil',
  failed: 'Non terminée',
  numbers: '{size} en {time} ({speed})',
  closing:
    'Tu peux fermer cette fenêtre\u00a0: le transfert continue, avec un petit indicateur dans le coin de l’écran, et les appareils restent reliés.',
} satisfies Translation<SyncDevicesMessages>)
