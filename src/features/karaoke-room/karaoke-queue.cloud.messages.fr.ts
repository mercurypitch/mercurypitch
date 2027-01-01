// ============================================================
// Songs on their way in, in French (fr-FR): why one is refused, what each
// waits for in the queue, and what can be done about it
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// `Aucune chanson n’a été décomptée` names what was not spent, and stands in
// the same words wherever the English says "Nothing was used". The studio
// the English waits for is `notre serveur`: `le studio` is the Karaoke
// studio, where songs are kept in groups.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { KaraokeQueueMessages } from './karaoke-queue.cloud.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-queue-cloud.fr', {
  // ── Why a song cannot be sent ──
  // MONEY. Each paragraph ends by saying that no song was used.
  empty: 'Ce fichier est vide',
  emptyText:
    'Choisis à nouveau «\u00a0{title}\u00a0» dans «\u00a0Fichiers\u00a0». Aucune chanson n’a été\u00a0décomptée.',
  notASong: 'Ce fichier ne peut pas être\u00a0séparé',
  notASongText:
    'Une chanson peut être en MP3, M4A, WAV ou FLAC. «\u00a0{title}\u00a0» n’est dans aucun de ces formats. Aucune chanson n’a été\u00a0décomptée.',
  tooBig: 'Cette chanson est trop\u00a0lourde',
  tooBigText:
    'Pour être séparée, une chanson peut faire 50\u00a0Mo au plus. «\u00a0{title}\u00a0» fait {mb}\u00a0Mo. Aucune chanson n’a été\u00a0décomptée.',
  tooLong: 'Cette chanson est trop\u00a0longue',
  tooLongText:
    'Pour être séparée, une chanson peut durer 12\u00a0minutes au plus. «\u00a0{title}\u00a0» dure {length}. Aucune chanson n’a été\u00a0décomptée.',
  noRoom: select({
    phone: 'Pas assez de place sur ce\u00a0téléphone',
    iPad: 'Pas assez de place sur cet\u00a0iPad',
    tablet: 'Pas assez de place sur cette\u00a0tablette',
  }),
  noRoomText:
    'Libère environ {mb}\u00a0Mo et réessaie. Aucune chanson n’a été\u00a0décomptée.',
  noRoomForCopyText:
    'Libère de l’espace et réessaie. Aucune chanson n’a été\u00a0décomptée.',
  onItsWay: '«\u00a0{title}\u00a0» est déjà en\u00a0route',
  onItsWayText:
    'La chanson sera dans «\u00a0Tes chansons\u00a0» dès qu’elle sera prête. Aucune chanson n’a été\u00a0décomptée.',
  alreadyYours: '«\u00a0{title}\u00a0» est déjà dans tes\u00a0chansons',
  alreadyYoursText: 'Aucune chanson n’a été\u00a0décomptée.',
  queueFull: 'La file d’attente est\u00a0pleine',
  queueFullText:
    '15\u00a0chansons au plus peuvent attendre en même temps. Importe celle-ci quand quelques-unes seront prêtes. Aucune chanson n’a été\u00a0décomptée.',

  // ── A row of the queue: how far its song has got ──
  waitingTurn: 'En attente d’envoi',
  waitingNetwork: select({
    phone:
      'En attente de connexion. La chanson est envoyée dès que le téléphone est à nouveau en\u00a0ligne.',
    iPad: 'En attente de connexion. La chanson est envoyée dès que l’iPad est à nouveau en\u00a0ligne.',
    tablet:
      'En attente de connexion. La chanson est envoyée dès que la tablette est à nouveau en\u00a0ligne.',
  }),
  waitingSongs: 'En attente de tes prochaines chansons',
  waitingSubscribe: 'En attente\u00a0: abonne-toi pour continuer',
  sending: 'Envoi · {percent}',
  sendingAgain: 'Nouvel envoi · {percent}',
  sendingAgainClosed:
    'Nouvel envoi · {percent}. L’app s’est fermée avant la\u00a0fin.',
  busy: 'Notre serveur est très demandé. L’app réessaie dans une\u00a0minute.',
  queued: 'En attente de son tour sur notre serveur',
  separating: 'Séparation · {percent}',
  saving: select({
    phone: 'Téléchargement sur ce téléphone',
    iPad: 'Téléchargement sur cet iPad',
    tablet: 'Téléchargement sur cette tablette',
  }),

  // ── A row whose song did not get there ──
  // MONEY. `Elle n’est pas décomptée`: the song it had used is the singer's
  // again. `Rendue` would be the file, come back.
  notSeparated:
    'Cette chanson n’a pas pu être séparée. Elle n’est pas\u00a0décomptée.',
  onlyPart: 'Notre serveur n’a qu’une partie de cette\u00a0chanson.',
  expired: select({
    phone:
      'Cette chanson a expiré sur notre serveur avant d’arriver sur ton\u00a0téléphone.',
    iPad: 'Cette chanson a expiré sur notre serveur avant d’arriver sur ton\u00a0iPad.',
    tablet:
      'Cette chanson a expiré sur notre serveur avant d’arriver sur ta\u00a0tablette.',
  }),
  storageFull: select({
    phone: 'Pas assez de place sur ce téléphone. Libère environ 20\u00a0Mo.',
    iPad: 'Pas assez de place sur cet iPad. Libère environ 20\u00a0Mo.',
    tablet: 'Pas assez de place sur cette tablette. Libère environ 20\u00a0Mo.',
  }),
  notSaved: select({
    phone: 'La chanson n’a pas pu être gardée sur ce\u00a0téléphone.',
    iPad: 'La chanson n’a pas pu être gardée sur cet\u00a0iPad.',
    tablet: 'La chanson n’a pas pu être gardée sur cette\u00a0tablette.',
  }),
  // MONEY.
  notSent:
    'Cette chanson n’a pas pu être envoyée. Aucune chanson n’a été\u00a0décomptée.',
  copyGone: select({
    phone:
      'La copie de cette chanson n’est plus sur ce téléphone. Choisis-la à nouveau dans «\u00a0Fichiers\u00a0».',
    iPad: 'La copie de cette chanson n’est plus sur cet iPad. Choisis-la à nouveau dans «\u00a0Fichiers\u00a0».',
    tablet:
      'La copie de cette chanson n’est plus sur cette tablette. Choisis-la à nouveau dans «\u00a0Fichiers\u00a0».',
  }),

  // ── What can be done about it ──
  // MONEY. As `importAgain` says it (karaoke-room.cloud.messages.fr.ts).
  againUses: 'Si tu la sépares à nouveau, 1\u00a0chanson est\u00a0décomptée.',
  // MONEY. About a day, never more.
  againFree:
    'Notre serveur garde la chanson environ un jour. Si tu réessaies, aucune chanson n’est\u00a0décomptée.',
  separateAgain: 'Séparer à\u00a0nouveau',
  askSupport: 'Nous écrire',
  tryAgain: 'Réessayer',
  subscribe: 'S’abonner',
  // Not `Retirer`: the app's own copy of the sound goes with the row.
  remove: 'Supprimer',

  // ── While a song is sent ──
  keepOpen:
    'Laisse Mercury Pitch à l’écran jusqu’à ce que la chanson «\u00a0{title}\u00a0» soit\u00a0envoyée.',

  // ── Once it is ready ──
  ready: 'La chanson «\u00a0{title}\u00a0» est\u00a0prête.',
  open: 'Ouvrir',
  newSong: 'Nouvelle chanson',

  // ── A song whose file has no name ──
  untitled: 'Sans titre',
} satisfies Translation<KaraokeQueueMessages>)
