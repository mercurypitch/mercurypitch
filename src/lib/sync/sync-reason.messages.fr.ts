// ============================================================
// Why a song did not get across, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
//
//   packing, a bundle       `la préparation`, `l’envoi`
//   a part                  by what it is: `la voix`, `la musique`, `les
//                           paroles et les notes`
//   the connection          `la liaison`, between two devices
//
// A line that both devices read names `l’appareil qui envoie` or `l’appareil
// qui reçoit`. A device's name stands before a colon, with no article.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { SyncReasonMessages } from './sync-reason.messages'

export const MESSAGES = registerCatalog('i18n:sync-reason.fr', {
  // ── The song was on its way, or about to be ──
  stoppedAnswering:
    'L’autre appareil ne répond plus. Vérifie qu’il n’est pas en veille et qu’il est toujours sur le même Wi-\u2060Fi, puis réessaie.',
  stoppedSending:
    'L’envoi s’est arrêté. Vérifie qu’aucun des deux appareils n’est en veille et qu’ils sont toujours sur le même réseau.',
  connectionClosed: 'La liaison avec l’autre appareil est coupée.',
  closedBeforeOffer:
    'La liaison avec l’autre appareil a été coupée avant que la chanson puisse être proposée.',
  partNotHere: 'Cette partie manque dans l’envoi de la chanson.',
  partNeverPacked:
    'L’autre appareil a demandé une partie qui manque dans cet envoi.',
  partNotIntact: select({
    'stem:vocal': 'La voix n’est pas arrivée intacte.',
    'stem:instrumental': 'La musique n’est pas arrivée intacte.',
    prep: 'Les paroles et les notes ne sont pas arrivées intactes.',
  }),
  sentTooMuch: 'L’envoi contient plus que ce qui était annoncé.',
  transferUnfinished: 'Le transfert n’est pas allé au bout.',
  importUnfinished: 'L’importation n’est pas allée au bout.',
  notAccepted: 'L’autre appareil n’a pas accepté la chanson.',

  // ── The song never left the sending device ──
  notConnected: 'Il n’y a plus de liaison avec l’autre appareil.',
  relayed:
    'Ces appareils ne communiquent que par un serveur relais, et les chansons sont trop lourdes pour passer par là. Mets les deux appareils sur le même Wi-\u2060Fi et réessaie.',
  routeUnknown:
    'Impossible de confirmer une liaison directe entre ces appareils\u00a0: la chanson n’a pas été envoyée. Attends un instant, puis appuie à nouveau sur «\u00a0Envoyer\u00a0».',
  noRoomThereRoughly:
    '{device}\u00a0: environ {free} d’espace libre, et cette chanson demande environ {needs}. Libère de l’espace là-bas et réessaie.',
  noRoomThereRoughlyUnnamed:
    'L’autre appareil a environ {free} d’espace libre, et cette chanson demande environ {needs}. Libère de l’espace là-bas et réessaie.',
  noRoomThere:
    '{device}\u00a0: environ {free} d’espace libre, et cette chanson demande {needs}.',
  noRoomThereUnnamed:
    'L’appareil qui reçoit a environ {free} d’espace libre, et cette chanson demande {needs}.',
  droppedWhilePacking:
    'La liaison avec l’autre appareil a été coupée pendant la préparation de la chanson.',
  closedBeforeSent: 'La liaison a été coupée avant l’envoi de la chanson.',
  notPacked: 'La chanson n’a pas pu être préparée pour l’envoi.',
  notOnDevice: 'Cette chanson n’est pas sur l’appareil qui envoie.',
  notSeparated: 'La séparation de cette chanson n’est pas terminée.',
  noHash:
    'Cette chanson n’a pas d’empreinte numérique\u00a0: les autres appareils ne peuvent pas la reconnaître.',
  noStems: 'Cette chanson n’a aucune piste à envoyer.',
  cannotEncode:
    'L’appareil qui envoie ne peut pas encoder l’audio\u00a0: la chanson ne peut pas être envoyée.',
  packingStopped: 'La préparation a été arrêtée.',
  nothingEncoded: 'L’encodage n’a rien donné.',

  // ── The receiving device ──
  stoppedPreparing: 'L’autre appareil a cessé de préparer cette chanson.',
  stoppedBeforeReady:
    'L’autre appareil s’est arrêté avant que la chanson soit prête.',
  unreadable:
    'L’appareil qui reçoit n’a pas pu lire la chanson. L’app y a peut-être besoin d’une mise à jour.',
  busy: 'L’autre appareil est encore occupé avec la chanson précédente.',
  noRoomHere:
    'L’appareil qui reçoit a environ {free} d’espace libre pour l’app (sur {quota}), et la chanson demande {needs}.',
  noRoomForPart: select({
    'stem:vocal':
      'Il n’y a pas de place pour la voix sur l’appareil qui reçoit. Il accorde {quota} à l’app, dont {used} déjà pris. Libère de l’espace ou supprime une chanson dont tu n’as plus besoin, puis réessaie.',
    'stem:instrumental':
      'Il n’y a pas de place pour la musique sur l’appareil qui reçoit. Il accorde {quota} à l’app, dont {used} déjà pris. Libère de l’espace ou supprime une chanson dont tu n’as plus besoin, puis réessaie.',
  }),
  noRoomForPartUnsized: select({
    'stem:vocal':
      'Il n’y a pas de place pour la voix sur l’appareil qui reçoit. Libère de l’espace ou supprime une chanson dont tu n’as plus besoin, puis réessaie.',
    'stem:instrumental':
      'Il n’y a pas de place pour la musique sur l’appareil qui reçoit. Libère de l’espace ou supprime une chanson dont tu n’as plus besoin, puis réessaie.',
  }),
  partNotSaved: select({
    'stem:vocal':
      'La voix n’a pas pu être gardée sur l’appareil qui reçoit ({detail}).',
    'stem:instrumental':
      'La musique n’a pas pu être gardée sur l’appareil qui reçoit ({detail}).',
  }),
  partNotSavedUnsaid: select({
    'stem:vocal': 'La voix n’a pas pu être gardée sur l’appareil qui reçoit.',
    'stem:instrumental':
      'La musique n’a pas pu être gardée sur l’appareil qui reçoit.',
  }),
  noAudio: 'L’envoi ne contenait aucun audio qui puisse être gardé.',
  notReadableBack:
    'La chanson a été gardée, mais l’appareil qui reçoit n’a pas pu la relire.',
  notRecorded: 'Les données de la chanson reçue n’ont pas pu être gardées.',
  notRolledBack:
    'L’importation n’est pas allée au bout, et une partie de ce qui avait été gardé n’a pas pu être effacée.',
  ranOutThere:
    'L’autre appareil n’a plus de place pour cette chanson. Libère de l’espace là-bas et réessaie.',
  notSavedThere:
    'L’autre appareil n’a pas pu garder cette chanson. Son écran dit pourquoi.',

  // ── The two devices, whatever the song ──
  left: 'L’autre appareil a quitté la synchronisation.',
  sessionClosed: 'La synchronisation a été arrêtée.',
  // Not `est terminée`, which says that every song is across.
  sessionEnded: 'La synchronisation a pris fin.',
  linkLost: 'La liaison entre les appareils a été coupée.',
  couldNotOpen:
    'La synchronisation n’a pas pu démarrer. Vérifie ta connexion et réessaie.',
  notACode: 'Cela ne ressemble pas à un code de synchronisation.',
  noAnswer:
    'Aucun appareil ne répond à ce code. Vérifie-le sur l’autre appareil, puis réessaie.',
  nobodyJoined:
    'Aucun appareil ne s’est relié avec ce code. Vérifie que le code est le même sur l’autre appareil et que les deux sont sur le même Wi-\u2060Fi, puis réessaie.',
  notBack: 'L’autre appareil n’est pas revenu. Le même code marche toujours.',
  songGone: 'Cette chanson n’est plus sur cet appareil.',
  restPeerGone:
    'L’autre appareil a quitté la synchronisation\u00a0: les chansons en attente n’ont pas été envoyées.',
  restLinkDead:
    'La liaison avec l’autre appareil ne marche pas\u00a0: les chansons en attente n’ont pas été envoyées.',
  restPeerBusy:
    'L’autre appareil est encore occupé avec une chanson précédente\u00a0: les autres n’ont pas été envoyées.',
  idleStopped:
    'La synchronisation s’est arrêtée après 10\u00a0minutes sans transfert.',
} satisfies Translation<SyncReasonMessages>)
