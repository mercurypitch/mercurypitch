// ============================================================
// The Karaoke room's stage, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// What the app reads or times is `le chant`, where the song's singer comes
// in; what one mutes or keeps as a guide is `la voix d’origine`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { KaraokeStageMessages } from './karaoke-stage.messages'

export const MESSAGES = registerCatalog(
  'i18n:karaoke-stage.fr',
  {
    // ── The song on its way ──
    curtain: 'Le rideau se lève…',
    almostReady: 'On y est presque…',
    reaching: 'Ouverture de la bibliothèque de\u00a0chansons',
    downloading: 'Téléchargement',
    downloaded: '{loaded}\u00a0sur\u00a0{total}',
    decoding: 'Décodage du son',
    loadingSong: 'Chargement de la chanson',

    // ── A song that cannot play ──
    tryAgain: 'Réessayer',
    chooseSong: 'Autre chanson',
    stemsLost:
      'Les pistes n’ont pas pu être chargées. Le son n’est peut-être plus sur cet\u00a0appareil.',
    loadFailed: 'Les pistes n’ont pas pu être\u00a0chargées',
    loadFailedWhy: 'Les pistes n’ont pas pu être chargées\u00a0: {reason}',
    tooBig: select({
      phone:
        'Cette chanson est trop lourde pour que ce téléphone la charge en une\u00a0fois.',
      iPad: 'Cette chanson est trop lourde pour que cet iPad la charge en une\u00a0fois.',
      tablet:
        'Cette chanson est trop lourde pour que cette tablette la charge en une\u00a0fois.',
    }),
    // `{system}` is iOS or iPadOS, and `d’` goes with both.
    updateSystem:
      'À partir d’{system}\u00a026, elle se charge pendant la lecture\u00a0: mets {system} à jour dans «\u00a0Réglages\u00a0», «\u00a0Général\u00a0», «\u00a0Mise à jour logicielle\u00a0». Ou choisis une autre\u00a0chanson.',
    updateWebView:
      'Avec une version plus récente d’Android System WebView, elle se charge pendant la lecture\u00a0: installe la mise à jour sur Google\u00a0Play. Ou choisis une autre\u00a0chanson.',
    chooseOther: 'Choisis une autre\u00a0chanson.',

    // ── The song's line, at the top ──
    untitled: 'Ta chanson',
    openSongs: '{title}. Ouvrir la liste des chansons',

    // ── The lyrics ──
    findingLyrics: 'Recherche des paroles…',
    noLyrics: 'Pas encore de paroles synchronisées',
    noLyricsHint: 'Cherche-les sur LRCLIB ou ajoute les\u00a0tiennes.',
    orAdd: 'ou ajoute les tiennes',
    linesTimed: 'Paroles synchronisées avec le\u00a0chant',

    // ── The ribbon ──
    ribbon:
      'La hauteur de ta voix en direct\u00a0: le vert indique que tu es sur la note',
    findingNotes: 'Analyse du chant pour trouver les notes\u00a0: {percent}',
    tooLong: select({
      phone:
        'Cette chanson est trop longue pour que ce téléphone trouve ses notes. Tu gardes la musique et les\u00a0paroles.',
      iPad: 'Cette chanson est trop longue pour que cet iPad trouve ses notes. Tu gardes la musique et les\u00a0paroles.',
      tablet:
        'Cette chanson est trop longue pour que cette tablette trouve ses notes. Tu gardes la musique et les\u00a0paroles.',
    }),

    // ── The controls ──
    vocals:
      'Activer ou désactiver la voix d’origine en guide (fais glisser pour régler son volume)',
    vocalsBack: 'Remettre la voix d’origine',
    vocalsOut: 'Couper la voix d’origine et chanter à sa place',
    mic: 'Activer ou désactiver le micro',
    micOn:
      'Micro actif\u00a0: le ruban suit la hauteur de ta voix. Appuie pour désactiver le\u00a0micro.',
    micOff: 'Chante au micro et regarde ta courbe suivre les\u00a0notes',
    musicLevel: 'Volume de la musique',
    musicPercent: plural({
      one: '{n} pour cent',
      many: '{n} pour cent',
      other: '{n} pour cent',
    }),
    musicTip: select({
      phone:
        'Volume de la musique\u00a0: fais glisser pour remonter l’accompagnement si ton téléphone l’a\u00a0baissé',
      iPad: 'Volume de la musique\u00a0: fais glisser pour remonter l’accompagnement si ton iPad l’a\u00a0baissé',
      tablet:
        'Volume de la musique\u00a0: fais glisser pour remonter l’accompagnement si ta tablette l’a\u00a0baissé',
    }),
    toStart: 'Revenir au début de la chanson',
    toStartTip:
      'Revenir au début (appuie encore pour la chanson\u00a0précédente)',
    play: 'Lecture',
    pause: 'Pause',
    nextSong: 'Chanson suivante',

    // ── Notices ──
    micQuietens: select({
      phone:
        'Tant que le micro est actif, ton téléphone atténue le bruit et baisse l’accompagnement. Remonte-le avec le bouton de la musique, à côté du\u00a0micro.',
      iPad: 'Tant que le micro est actif, ton iPad atténue le bruit et baisse l’accompagnement. Remonte-le avec le bouton de la musique, à côté du\u00a0micro.',
      tablet:
        'Tant que le micro est actif, ta tablette atténue le bruit et baisse l’accompagnement. Remonte-le avec le bouton de la musique, à côté du\u00a0micro.',
    }),
    micUnavailable: 'Micro indisponible',
    micLost: 'Le micro a été déconnecté.',
    // The button shows a sign and no word, so the line quotes none.
    musicStopped:
      'La musique s’est arrêtée. Relance la lecture pour\u00a0continuer.',
    keyUnavailable:
      'La tonalité ne peut pas être changée pour le moment\u00a0: la chanson garde sa tonalité\u00a0d’origine.',
  } satisfies Translation<KaraokeStageMessages>,
  { sameAsEnglish: ['pause'] },
)
