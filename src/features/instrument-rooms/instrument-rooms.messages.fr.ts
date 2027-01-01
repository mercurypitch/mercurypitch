// ============================================================
// The Piano and Guitar rooms of the phone app, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md). A
// song is `le morceau` in both rooms, a run `la séance`, and a note that was
// played, the right one and in time, is `réussie`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { InstrumentRoomsMessages } from './instrument-rooms.messages'

export const MESSAGES = registerCatalog(
  'i18n:instrument-rooms.fr',
  {
    // ── The door ──
    piano: 'Piano',
    guitar: 'Guitare',
    pianoPromise:
      'Ouvre un morceau et joue-le à mesure que les notes tombent. À une main ou à\u00a0deux.',
    guitarPromise:
      'Ouvre une tablature et joue-la mesure par mesure. La salle écoute et compte les notes\u00a0réussies.',
    // Whole sentences: a verb alone, `Suit : …`, would have no subject.
    pianoReads: select({
      keys: 'La salle suit les touches à l’écran, ou ton piano par le\u00a0micro.',
      cable:
        'La salle suit les touches à l’écran, ton clavier par câble ou ton piano par le\u00a0micro.',
    }),
    guitarReads: 'La salle suit ta guitare par le\u00a0micro.',
    sends: select({
      phone: 'Rien n’est envoyé. Le fichier reste sur le\u00a0téléphone.',
      iPad: 'Rien n’est envoyé. Le fichier reste sur\u00a0l’iPad.',
      tablet: 'Rien n’est envoyé. Le fichier reste sur la\u00a0tablette.',
    }),
    pickSong: 'Choisir un morceau',
    carryOnWith: 'Reprendre «\u00a0{song}\u00a0», mesure\u00a0{bar}',

    // ── The songs: a sheet with three groups ──
    songs: 'Morceaux',
    carryOn: 'Reprendre',
    inTheRoom: 'Dans la salle',
    yourFiles: 'Tes fichiers',
    openFile: 'Ouvrir un fichier',
    guitarFiles: 'Un fichier Guitar\u00a0Pro',
    pianoFiles: 'Un fichier MIDI ou Guitar\u00a0Pro',
    leftAt: '{part}, mesure {bar} sur\u00a0{bars}',
    bars: plural({
      one: '{n}\u00a0mesure',
      many: '{n} de mesures',
      other: '{n}\u00a0mesures',
    }),
    // `ajouté` is the song's, whose name stands over the line.
    partsAdded: plural({
      one: '{n}\u00a0piste · ajouté le\u00a0{date}',
      many: '{n} de pistes · ajouté le\u00a0{date}',
      other: '{n}\u00a0pistes · ajouté le\u00a0{date}',
    }),
    moreFor: 'Autres options pour «\u00a0{song}\u00a0»',
    remove: 'Retirer de la salle',

    // ── Reading a file: a card over the room ──
    reading: 'Ouverture du fichier «\u00a0{file}\u00a0»',
    found: '{parts}, {bars}',
    parts: plural({
      one: '{n}\u00a0piste',
      many: '{n} de pistes',
      other: '{n}\u00a0pistes',
    }),
    stayedShut: '«\u00a0{file}\u00a0» n’a pas pu s’ouvrir',
    whatItIs: select({
      midi: 'C’est un fichier MIDI, qui n’indique ni cordes ni\u00a0cases.',
      musicxml: 'C’est un fichier MusicXML.',
      other: 'Ce type de fichier ne s’ouvre pas\u00a0ici.',
      'no-notes': 'Il ne contient aucune\u00a0note.',
      'no-strings': 'Aucune de ses pistes n’indique les cordes à\u00a0jouer.',
      damaged: 'Le fichier est incomplet. Il est peut-être\u00a0endommagé.',
      'too-slow': 'Le fichier a mis trop de temps à\u00a0s’ouvrir.',
      'too-big': 'Ce fichier est trop lourd pour cette\u00a0salle.',
    }),
    guitarOpens:
      'Cette salle ouvre les fichiers Guitar\u00a0Pro (.gp, .gp3, .gp4, .gp5 et\u00a0.gpx).',
    pianoOpens:
      'Cette salle ouvre les fichiers MIDI (.mid) et Guitar\u00a0Pro (.gp, .gp3, .gp4, .gp5 et\u00a0.gpx).',
    cancel: 'Annuler',
    pickAnother: 'Autre fichier',
    notKept:
      'Pas assez de place pour garder le morceau «\u00a0{song}\u00a0». Tu peux le jouer maintenant, mais il disparaîtra\u00a0ensuite.',

    // ── Which part, which hands: a sheet before a song ──
    whichPart: '«\u00a0{song}\u00a0»\u00a0: quelle piste\u00a0?',
    partLine: '{tuning}, {notes}',
    partCapo: '{tuning}, capodastre à la case {fret}, {notes}',
    notes: plural({
      one: '{n}\u00a0note',
      many: '{n} de notes',
      other: '{n}\u00a0notes',
    }),
    underneath: 'En accompagnement',
    hearPart: 'Entendre la piste «\u00a0{part}\u00a0»',
    play: 'Jouer',
    playPart: 'Jouer la piste «\u00a0{part}\u00a0»',
    whichHands: 'Quelles mains\u00a0?',
    left: 'Gauche',
    both: 'Les\u00a02',
    right: 'Droite',
    leftHand: 'Main gauche',
    bothHands: 'Les deux mains',
    rightHand: 'Main droite',
    bass: 'Basse',
    drums: 'Batterie',
    handLine: '{part}, {notes}',

    // ── The stage ──
    barOf: 'Mesure {bar} sur\u00a0{bars}',
    landed: plural({
      one: '{n}\u00a0réussie',
      many: '{n}\u00a0réussies',
      other: '{n}\u00a0réussies',
    }),
    songAndPart: '{song} · {part}',
    chipToSongs: '{songAndPart}. Appuie pour choisir un autre\u00a0morceau',
    options: 'Options de la salle',
    pause: 'Pause',
    stop: 'Arrêter et voir le résultat',
    speed: select({
      '1': 'Vitesse d’origine',
      '0.75': 'Vitesse réduite aux trois quarts',
      '0.5': 'Vitesse réduite de moitié',
    }),
    noteNames: 'Nom des notes',
    octaveDown: 'Une octave plus bas',
    octaveUp: 'Une octave plus haut',
    keyRange: '{from} à {to}',
    keys: 'Touches du piano',
    noSound: 'Aucun son n’est sorti. Relance le\u00a0morceau.',
    stopListening: 'Désactiver le micro',
    // `Écouter ce que je joue` would be the player's own ears.
    listen: 'Activer le micro',
    speaker: select({
      drums: 'Haut-parleur\u00a0: percussions',
      none: 'Haut-parleur\u00a0: coupé',
    }),
    notListening: 'La salle n’écoute\u00a0pas.',
    micBusy: 'Le micro est déjà utilisé\u00a0ailleurs.',
    guitarStill: 'Le morceau continue, mais aucune note n’est\u00a0comptée.',
    // The keys stand over this line, whichever way the phone is held: no
    // `ci-dessous`.
    pianoStill:
      'Si tu joues sur les touches à l’écran, tes notes comptent quand\u00a0même.',
    settings: 'Réglages',
    followsOnly: select({
      hands: 'Le micro suit une seule main à la\u00a0fois.',
      part: 'Trop de notes se chevauchent ici pour que le micro les\u00a0suive.',
    }),

    // ── Paused: a plate over the stage ──
    pausedAt: 'En pause à la mesure\u00a0{bar}',
    backTo: 'Revenir à la mesure\u00a0{bar}',
    // The bar is named in the title right above.
    playFrom: 'Reprendre à la\u00a0{bar}',
    fromTheTop: 'Recommencer au début',

    // ── After a run ──
    ofAsked: '{landed} sur\u00a0{asked}',
    notesLanded: select({
      '1': 'notes réussies',
      '0.75': 'notes réussies, aux trois quarts de la vitesse\u00a0d’origine',
      '0.5': 'notes réussies, à la moitié de la vitesse\u00a0d’origine',
    }),
    since: '{by} par rapport à ta séance du\u00a0{date}',
    sameAs: 'Autant qu’à ta séance du\u00a0{date}',
    // `À pleine vitesse` would be as fast as one can.
    sinceAt: select({
      '1': '{by} par rapport à ta séance du {date}, à la vitesse\u00a0d’origine',
      '0.75':
        '{by} par rapport à ta séance du {date}, aux trois quarts de la vitesse\u00a0d’origine',
      '0.5':
        '{by} par rapport à ta séance du {date}, à la moitié de la vitesse\u00a0d’origine',
    }),
    caught: 'La mesure {bar} t’a\u00a0résisté',
    caughtCount: 'Notes\u00a0: {landed} sur\u00a0{asked}',
    cleanest: 'Le plus propre\u00a0: mesures {from} à\u00a0{to}',
    // All of them, as the row above it counts.
    allOf: '{n} sur\u00a0{n}',
    playBar: 'Jouer la mesure\u00a0{bar}',
    playAgain: 'Tout rejouer',
    addHand: select({
      left: 'Ajouter la main gauche',
      right: 'Ajouter la main droite',
    }),
    nothingMarked: 'Aucune note comptée',
    pianoUnmarked: select({
      heard:
        'Aucune touche n’a été enfoncée, et aucune note n’est arrivée au\u00a0micro.',
      shut: 'Aucune touche n’a été enfoncée, ni ici ni sur un\u00a0clavier.',
    }),
    guitarUnmarked: select({
      heard: 'Aucune note n’est arrivée au\u00a0micro.',
      shut: 'La salle n’écoutait\u00a0pas.',
    }),

    // ── The options: a sheet behind the gear ──
    practice: 'Entraînement',
    songSpeed: 'Vitesse',
    hearMine: 'Entendre ma piste',
    onlyInEars: 'Au casque seulement, tant que la salle\u00a0écoute',
    hands: 'Mains',
    part: 'Piste',
    change: 'Changer',
    cable: 'Clavier par câble',
    connect: 'Connecter',
    pickerSheet: 'Choisis ta salle',
    yourRoom: 'Ta salle',
    pickerCaption: 'La salle, c’est la photo derrière tes\u00a0morceaux.',
    picked: 'Salle choisie\u00a0: {room}.',
  } satisfies Translation<InstrumentRoomsMessages>,
  { sameAsEnglish: ['piano', 'pause'] },
)
