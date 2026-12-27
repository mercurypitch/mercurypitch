// ============================================================
// The key a song is sung in, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// Find my key is `Trova la mia tonalità`, in “ ” in a sentence. What suits
// the voice is the song, moved by so many semitones.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { KeyShiftMessages } from './key-shift.messages'

export const MESSAGES = registerCatalog('i18n:key-shift.it', {
  // ── The stepper ──
  key: 'Tonalità',
  lower: 'Abbassa la tonalità',
  raise: 'Alza la tonalità',
  toOriginal: 'Torna alla tonalità originale',
  atOriginal: 'Tonalità 0, quella originale',
  fromOriginal: 'Tonalità {key}, torna a quella originale',
  stretched: 'Oltre ±4\u00a0semitoni la base può suonare\u00a0artificiale',
  findMyKey: 'Trova la mia tonalità',
  findMyKeyTip: 'Adatta la canzone alla tua voce',
  tryKey: 'Prova {key}',
  tryKeyName: 'Trova la mia tonalità: prova {key}',
  fits: plural({
    one: 'Con {n}\u00a0semitono, la canzone si adatta alla tua voce',
    many: 'Con {n}\u00a0di semitoni, la canzone si adatta alla tua voce',
    other: 'Con {n}\u00a0semitoni, la canzone si adatta alla tua voce',
  }),
  fitsLower: plural({
    one: 'Con {n}\u00a0semitono, la canzone si adatta alla tua voce se la canti un’ottava più giù dell’originale',
    many: 'Con {n}\u00a0di semitoni, la canzone si adatta alla tua voce se la canti un’ottava più giù dell’originale',
    other:
      'Con {n}\u00a0semitoni, la canzone si adatta alla tua voce se la canti un’ottava più giù dell’originale',
  }),
  fitsHigher: plural({
    one: 'Con {n}\u00a0semitono, la canzone si adatta alla tua voce se la canti un’ottava più su dell’originale',
    many: 'Con {n}\u00a0di semitoni, la canzone si adatta alla tua voce se la canti un’ottava più su dell’originale',
    other:
      'Con {n}\u00a0semitoni, la canzone si adatta alla tua voce se la canti un’ottava più su dell’originale',
  }),
  keyName: select({ major: '{note} maggiore', minor: '{note} minore' }),
  unavailable: 'Al momento la tonalità non si può\u00a0cambiare',

  // ── Which is your voice? ──
  voiceTitle: 'Qual è la tua voce?',
  voiceHint:
    '“Trova la mia tonalità” porta la canzone nella tua estensione. Scegli la voce più simile alla\u00a0tua.',
  voiceFitsOwn:
    'La tonalità originale si adatta già alla tua voce. Scegli un’altra voce per provare un’altra\u00a0tonalità.',
  voiceFits:
    'La tonalità {key} si adatta già alla tua voce. Scegli un’altra voce per provare un’altra\u00a0tonalità.',
  backToOriginal: 'Tonalità originale',
  cancel: 'Annulla',

  // ── What Find my key says ──
  finding: 'Prima l’app cerca la melodia. Ci vuole un\u00a0momento.',
  noMelodyHere:
    '“Trova la mia tonalità” ha bisogno della melodia della canzone, e su questo dispositivo non si può trovare. Cambia la tonalità con − e\u00a0+.',
  stillLoading:
    'La canzone si sta ancora caricando. Quando comincia, tocca di nuovo “Trova la mia\u00a0tonalità”.',
  noMelody:
    'Nessuna melodia trovata nel canto: la canzone resta nella sua\u00a0tonalità.',
  moved: 'La tonalità {key} si adatta alla tua\u00a0voce.',
  alreadyOwn: 'La tonalità originale si adatta già alla tua\u00a0voce.',
  already: 'La tonalità {key} si adatta già alla tua\u00a0voce.',
  keptOwn:
    'La tonalità originale si adatta alla tua voce. Nel frattempo hai cambiato la tonalità, quindi resta quella che hai scelto\u00a0tu.',
  kept: 'La tonalità {key} si adatta alla tua voce. Nel frattempo hai cambiato la tonalità, quindi resta quella che hai scelto\u00a0tu.',
} satisfies Translation<KeyShiftMessages>)
