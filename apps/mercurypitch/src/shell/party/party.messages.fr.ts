// ============================================================
// The party on a TV, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { PartyMessages } from './party.messages'

export const MESSAGES = registerCatalog(
  'i18n:party.fr',
  {
    onTheTv: 'À ouvrir sur la télé',
    codeLabel: 'Code affiché sur la télé',
    nameLabel: 'Ton nom',
    join: 'Rejoindre',
    joining: 'Connexion…',
    badCode: 'Un code de soirée a 8 lettres et chiffres, comme ABCD-2345.',
    noParty: 'Aucune soirée avec ce code. Vérifie le code sur la télé.',
    unreachable:
      'Impossible de joindre la soirée. Vérifie la connexion et réessaie.',
    partyFull: 'Cette soirée est complète.',
    partyOver: 'Cette soirée est terminée.',
    tvConnected: 'Télé connectée',
    tvOffline: 'Télé hors ligne',
    tvBehind: 'La télé affiche autre chose. Reviens à la soirée sur la télé.',
    reconnecting: 'Reconnexion…',
    nowSinging: 'Sur scène',
    youAreOn: 'À toi',
    paused: 'En pause',
    waitingForOk: 'Appuie sur OK sur la télécommande',
    justSung: 'Vient d’être chantée',
    stageFree: 'La scène est libre',
    pause: 'Pause',
    resume: 'Reprendre',
    skip: 'Passer',
    skipAsk: 'Passer cette chanson\u00a0?',
    nextSong: 'Chanson suivante',
    onTv: 'Sur la télé',
    onTvShort: 'À la télé\u00a0:',
    layoutBoth: 'Les deux',
    layoutLyrics: 'Paroles en grand',
    layoutPitch: 'Courbe en grand',
    thisSongOnly: 'Pour cette chanson seulement',
    keepForAll: 'Pour toutes les chansons',
    originalSinger: 'Voix originale',
    levelMusic: 'Musique',
    levelSinger: 'Voix',
    singerLevel: 'Voix originale par rapport à la musique',
    singHere: select({
      phone: 'Chanter dans ce téléphone',
      iPad: 'Chanter dans cet iPad',
      tablet: 'Chanter dans cette tablette',
    }),
    micJoining: 'Connexion à la télé',
    micOn: 'Micro activé',
    micNotAllowed:
      'Mercury Pitch n’a pas accès au micro. Autorise-le dans Réglages.',
    micBusy: 'Une autre app utilise le micro.',
    micNone: 'Aucun micro trouvé.',
    micAway: 'Le micro s’est coupé pendant que tu étais dans une autre app.',
    micFailed: 'Le micro n’a pas démarré. Réessaie.',
    micNoTv: 'La télé n’entend pas ce micro. Connecte les deux au même Wi-Fi.',
    upNext: 'À suivre',
    noSongsWaiting: 'Aucune chanson en attente',
    addSong: 'Ajouter une chanson',
    moreFor: 'Plus d’options\u00a0: {title}',
    playNext: 'Chanter juste après',
    moveUp: 'Monter',
    moveDown: 'Descendre',
    remove: 'Retirer',
    packing: 'Préparation, {percent}\u00a0%',
    sending: 'Envoi à la télé, {percent}\u00a0%',
    waitingForTv: 'En attente de la télé',
    tvIsFull:
      'La télé est pleine. Elle prendra cette chanson dès qu’il y aura de la place.',
    songGone: 'N’est plus dans tes chansons',
    tvQuiet: 'La télé n’a pas répondu.',
    tvApart:
      'La télé est sur un autre réseau. Connecte les deux au même, sans VPN.',
    tvFenced:
      'Ce Wi-Fi isole les appareils, comme beaucoup de Wi-Fi invités. Essaie un autre réseau.',
    tvUnreached:
      'Impossible de joindre la télé. Connecte les deux au même Wi-Fi, sans VPN.',
    songBroke: 'L’envoi de la chanson s’est interrompu. Garde l’app ouverte.',
    tryAgain: 'Réessayer',
    yourSongs: 'Tes chansons',
    exampleSongs: 'Exemples',
    noLyrics: 'Sans paroles',
    noSongsHere: select({
      phone: 'Aucune chanson à toi sur ce téléphone pour l’instant',
      iPad: 'Aucune chanson à toi sur cet iPad pour l’instant',
      tablet: 'Aucune chanson à toi sur cette tablette pour l’instant',
    }),
    songNotReady: 'Cette chanson n’a pas pu être préparée.',
    queueFull:
      'La file d’attente est pleine. Ajoute ta chanson quand quelques-unes seront passées.',
    guestLimit: plural({
      one: 'Tu as {n} chanson en attente. Ajoutes-en une autre quand elle sera passée.',
      many: 'Tu as {n} chansons en attente. Ajoutes-en une autre quand l’une sera passée.',
      other:
        'Tu as {n} chansons en attente. Ajoutes-en une autre quand l’une sera passée.',
    }),
    duplicate: 'Cette chanson est déjà dans la file d’attente.',
    songTooBig: 'Cette chanson est trop longue pour être envoyée à la télé.',
    noReceiver: 'Cette télé ne peut pas recevoir de chansons des téléphones.',
    tooFast: 'Trop vite. Attends un instant et réessaie.',
    notAdded: 'La chanson n’a pas été ajoutée. Réessaie.',
    whoIsIn: 'Dans la soirée',
    you: 'Toi',
    host: 'Anime la soirée',
    away: 'Pas là',
    endParty: 'Terminer la soirée',
    endAsk: 'Terminer la soirée\u00a0?',
    endBody: 'Elle se termine pour tout le monde, sur la télé aussi.',
    leaveParty: 'Quitter la soirée',
    guest: 'Sans nom',
    unassigned: 'À attribuer',
    youtubeVideo: 'Vidéo YouTube',
    privacy: 'Confidentialité (en\u00a0anglais)',
  } satisfies Translation<PartyMessages>,
  { sameAsEnglish: ['pause'] },
)
