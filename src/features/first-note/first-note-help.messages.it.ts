// ============================================================
// First note's "?", in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { FirstNoteHelpMessages } from './first-note-help.messages'

export const MESSAGES = registerCatalog('i18n:first-note-help.it', {
  title: 'Come funziona “Prima\u00a0nota”',
  lead: 'Entra sulla prima nota del canto, ascoltando solo la\u00a0band.',
  close: 'Chiudi',
  roundBand: 'La band suona una canzone, senza il\u00a0canto.',
  roundStop: 'Fa il conteggio e si ferma dove entra il\u00a0canto.',
  roundSing: 'Canta la prima nota del canto. Va bene qualsiasi\u00a0ottava.',
  roundHold:
    'Tieni la nota finché non entra nella luce, e la canzone\u00a0continua.',
  needsTitle: 'Dove può fermarsi una\u00a0canzone',
  needsLead:
    '“Prima nota” ascolta ogni canzone e cerca i punti in cui fermare la band e chiederti la nota successiva. In ogni punto\u00a0servono:',
  pauseName: 'Una pausa prima della\u00a0frase',
  pauseLine:
    'La band suona da sola per un momento, almeno 1,6\u00a0secondi, così senti a che punto\u00a0sei.',
  clearName: 'Una prima nota\u00a0netta',
  clearLine:
    'La voce della canzone la prende subito, senza arrivarci scivolando, graffiando o\u00a0ringhiando.',
  sureName: 'Una nota che non lascia\u00a0dubbi',
  sureLine:
    'Due modi di ascoltare il canto danno la stessa nota, che è intonata e vicina al resto della\u00a0canzone.',
  few: plural({
    one: 'A una canzone serve almeno {n}\u00a0punto così. Se le frasi si susseguono con poche pause, proviamo anche quelle più brevi, di almeno 0,6\u00a0secondi, dove comincia una riga del testo sincronizzato. Se i punti sono ancora troppo pochi, la canzone resta fuori: la “i” accanto al titolo, in “Canzoni”, dice\u00a0perché.',
    many: 'A una canzone servono almeno {n}\u00a0di punti così. Se le frasi si susseguono con poche pause, proviamo anche quelle più brevi, di almeno 0,6\u00a0secondi, dove comincia una riga del testo sincronizzato. Se i punti sono ancora troppo pochi, la canzone resta fuori: la “i” accanto al titolo, in “Canzoni”, dice\u00a0perché.',
    other:
      'A una canzone servono almeno {n}\u00a0punti così. Se le frasi si susseguono con poche pause, proviamo anche quelle più brevi, di almeno 0,6\u00a0secondi, dove comincia una riga del testo sincronizzato. Se i punti sono ancora troppo pochi, la canzone resta fuori: la “i” accanto al titolo, in “Canzoni”, dice\u00a0perché.',
  }),
} satisfies Translation<FirstNoteHelpMessages>)
