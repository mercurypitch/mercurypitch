// ============================================================
// A song's card in the karaoke studio, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// A song's state agrees with `la canzone`: `Completata`, `Annullata`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { KaraokeSongCardMessages } from './karaoke-song-card.messages'

export const MESSAGES = registerCatalog(
  'i18n:karaoke-song-card.it',
  {
    // ── Where the song is from ──
    example: 'Esempio',
    yourSong: 'La tua canzone',
    compactCopy: 'Copia leggera',
    compactCopyTip:
      'Ricevuta da un altro dispositivo, in qualità standard. L’originale, in qualità piena, resta sul dispositivo che l’ha\u00a0separato.',

    // ── How far the app has got with it ──
    waiting: 'In attesa di invio',
    processing: 'Elaborazione… {percent}',
    finishing: 'Quasi pronta… {percent}, ancora un po’',
    saving: 'Salvataggio delle tracce…',
    completed: 'Completata',
    failed: 'Elaborazione non riuscita',
    cancelled: 'Annullata prima della\u00a0fine',
    interrupted: 'Interrotta prima della\u00a0fine',
    notFinished: 'Non completata',
    deleteCard: 'Elimina questa scheda.',

    // ── When it came, and its size ──
    // The day stands under it with no article, which some days would change.
    created: 'Aggiunta',
    onDevice: 'Su questo dispositivo',
    // The three stand in one line, so none has a colon.
    stemsSize: 'Tracce {size}',
    originalSize: 'originale {size}',
    sizeUnknown: 'alcune parti non misurate',

    // ── Its group ──
    group: 'Gruppo',
    noGroup: 'Nessun gruppo',
    chooseGroup: 'Aggiungi a un gruppo',
    leaveGroup: 'Rimuovi dal gruppo',
    newGroup: 'Nome del nuovo gruppo',
    makeGroup: 'Crea e aggiungi la canzone',
    groupNotChanged: 'Il gruppo non è stato cambiato.',
    groupNotMade:
      'Non è stato possibile creare il gruppo e aggiungere la\u00a0canzone.',
    groupNotLeft: 'La canzone non è stata rimossa dal suo\u00a0gruppo.',

    // ── Its stems ──
    stems: 'Tracce disponibili',
    vocal: 'Voce',
    instrumental: 'Base',
    midi: 'MIDI',
    pickStem: select({
      vocal: 'Scegli la voce originale per il mix',
      instrumental: 'Scegli la base per il mix',
      'vocal-midi': 'Scegli il MIDI per il mix',
    }),
    dropStem: select({
      vocal: 'Togli la voce originale dal mix',
      instrumental: 'Togli la base dal mix',
      'vocal-midi': 'Togli il MIDI dal mix',
    }),
    mercurySing: 'Mercury Sing',
    indexed: 'Mercury Sing può trovare questa canzone',
    indexAgain: 'Analizza di nuovo la canzone per Mercury Sing',
    index: 'Analizza la canzone per Mercury Sing',
    replaceStem: select({
      vocal: 'Sostituisci la traccia della voce',
      instrumental: 'Sostituisci la traccia della base',
    }),
    addStem: select({
      vocal: 'Aggiungi una traccia per la voce',
      instrumental: 'Aggiungi una traccia per la base',
    }),
    stemReplaced: select({
      vocal: 'Voce sostituita',
      instrumental: 'Base sostituita',
    }),
    stemAdded: select({
      vocal: 'Voce aggiunta',
      instrumental: 'Base aggiunta',
    }),
    stemFailed: select({
      vocal: 'La traccia della voce non è stata\u00a0aggiornata',
      instrumental: 'La traccia della base non è stata\u00a0aggiornata',
    }),

    // ── What to do with it ──
    singInRoom: 'Canta in Karaoke',
    mix: 'Mixa',
    retry: 'Riprova',
    processAgain: 'Elabora di nuovo',
    showMore: 'Mostra altro',
    showLess: 'Mostra meno',

    // ── Deleting it ──
    deleteSong: 'Elimina questa canzone',
    deleteTitle: 'Eliminare questa canzone?',
    deleteText: select({
      phone:
        'Verrà eliminata da questo telefono, con tutto quello che ne è stato ricavato. Questa azione è\u00a0irreversibile.',
      iPad: 'Verrà eliminata da questo iPad, con tutto quello che ne è stato ricavato. Questa azione è\u00a0irreversibile.',
      tablet:
        'Verrà eliminata da questo tablet, con tutto quello che ne è stato ricavato. Questa azione è\u00a0irreversibile.',
    }),
    cancel: 'Annulla',
    delete: 'Elimina',
    deleted: 'Canzone eliminata',
    notFullyDeleted:
      'Questa canzone non è stata eliminata del tutto: può ricomparire quando riapri l’app. Eliminala di\u00a0nuovo.',
  } satisfies Translation<KaraokeSongCardMessages>,
  { sameAsEnglish: ['midi', 'mercurySing'] },
)
