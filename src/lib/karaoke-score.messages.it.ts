// ============================================================
// The Karaoke room's score card, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// What the card offers to keep has its sound, so it is `la registrazione` in
// every line. Hear Yourself is the room `Ascolta la tua voce`, in “ ”
// wherever a line names it. The grades speak of the song.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { KaraokeScoreMessages } from './karaoke-score.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-score.it', {
  // ── The card ──
  title: 'Punteggio del karaoke',
  closeScore: 'Chiudi il punteggio',
  verdict: select({
    S: 'Eccezionale',
    A: 'Cantata benissimo',
    B: 'Ben cantata',
    C: 'Ci sei quasi',
    D: 'Continua a esercitarti',
  }),
  noScore: 'Stavolta nessun punteggio',
  noScoreWhy: select({
    song: 'Il microfono ha sentito più la canzone che te. Con cuffie o auricolari si\u00a0risolve.',
    little:
      'Il microfono ha sentito molto poco la tua voce. Avvicinati, o canta un po’ più a\u00a0lungo.',
  }),
  accuracy: 'intonazione',
  notesHit: 'note intonate',
  inTune: 'istanti intonati',
  deviation: 'scarto medio',
  // `Conservata in “Ascolta la tua voce”` is wider than the button.
  preparing: 'Preparazione…',
  keep: 'Conserva in “Ascolta la tua voce”',
  keeping: 'Aggiunta in corso…',
  kept: 'È in “Ascolta la tua voce”',
  notNow: 'Non ora',
  close: 'Chiudi',

  // ── What became of the replay ──
  // Not `Cronologia`: what is private here is the recordings.
  replayHeading: 'Le tue registrazioni private',
  replayPreparing:
    'L’app prepara la registrazione privata della tua voce, su questo\u00a0dispositivo.',
  replayReady:
    'La registrazione della tua voce, senza effetti, è pronta. Non viene conservato niente finché non lo decidi\u00a0tu.',
  replayKeeping:
    'La registrazione viene aggiunta a “Ascolta la tua voce”, su questo\u00a0dispositivo.',
  replayKept:
    'La registrazione è in “Ascolta la tua voce”. L’audio della canzone non è stato\u00a0conservato.',
  replayNotKept:
    'La registrazione non è stata conservata. Per ora è ancora\u00a0disponibile.',
  replayNoSpace:
    'Su questo dispositivo non c’è abbastanza spazio per la\u00a0registrazione.',
  replayUnsupported: select({
    phone:
      'Il punteggio è stato calcolato, ma questo telefono non può preparare una registrazione da\u00a0riascoltare.',
    iPad: 'Il punteggio è stato calcolato, ma questo iPad non può preparare una registrazione da\u00a0riascoltare.',
    tablet:
      'Il punteggio è stato calcolato, ma questo tablet non può preparare una registrazione da\u00a0riascoltare.',
  }),
  replayNotStarted:
    'La registrazione del microfono non è partita. Il punteggio funziona lo\u00a0stesso.',
  replayEmpty:
    'Il tuo punteggio c’è, ma non è stato registrato nessun suono. Controlla il microfono scelto e\u00a0riprova.',
  replayUnreadable: select({
    phone:
      'Il tuo punteggio c’è, ma non è stato possibile preparare la registrazione su questo\u00a0telefono.',
    iPad: 'Il tuo punteggio c’è, ma non è stato possibile preparare la registrazione su questo\u00a0iPad.',
    tablet:
      'Il tuo punteggio c’è, ma non è stato possibile preparare la registrazione su questo\u00a0tablet.',
  }),
  takeKept:
    'Registrazione conservata in “Ascolta la tua voce”, su questo\u00a0dispositivo.',
} satisfies Translation<KaraokeScoreMessages>)
