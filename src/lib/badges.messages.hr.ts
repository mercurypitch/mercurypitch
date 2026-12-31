// ============================================================
// The badges, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// A badge's name says what was done, not who did it, so it gives nobody a
// gender. A challenge has a goal, and only one that reached it counts, so it
// is `svladan`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { BadgesMessages } from './badges.messages'

export const MESSAGES = registerCatalog('i18n:badges.hr', {
  // ── The first challenge of a kind ──
  'First Victory': 'Prva pobjeda',
  'First Victory: line': 'Svladan osnovni\u00a0izazov',
  'First Victory: how': 'Svladaj bilo koji osnovni\u00a0izazov',
  // "In seventh heaven": as high as it gets, and as glad.
  'High & Mighty': 'Na sedmom nebu',
  'High & Mighty: line': 'Svladan izazov visokih\u00a0tonova',
  'High & Mighty: how': 'Svladaj bilo koji izazov visokih\u00a0tonova',
  // Deep foundations: a low note is `dubok`.
  'Bass Foundation': 'Duboki temelji',
  'Bass Foundation: line': 'Svladan izazov dubokih\u00a0tonova',
  'Bass Foundation: how': 'Svladaj bilo koji izazov dubokih\u00a0tonova',
  // A speed that makes one dizzy.
  'Speed Demon': 'Vrtoglava brzina',
  'Speed Demon: line': 'Svladan izazov brzine',
  'Speed Demon: how': 'Svladaj bilo koji izazov brzine',
  // "Spot on", said of whatever hits the mark.
  'Perfect Start': 'Pun pogodak',
  'Perfect Start: line': 'Svladan izazov intonacije',
  'Perfect Start: how': 'Svladaj bilo koji izazov intonacije',
  'Scale Scholar': 'Korak po\u00a0korak',
  'Scale Scholar: line': 'Svladan izazov ljestvica',
  'Scale Scholar: how': 'Svladaj bilo koji izazov ljestvica',
  'Interval Ace': 'Siguran skok',
  'Interval Ace: line': 'Svladan izazov intervala',
  'Interval Ace: how': 'Svladaj bilo koji izazov intervala',
  // Said of a family that gets on, and here of the notes of a chord.
  'Harmony Builder': 'Složni tonovi',
  'Harmony Builder: line': 'Svladan izazov harmonije',
  'Harmony Builder: how': 'Svladaj bilo koji izazov harmonije',
  'Agile Voice': 'Gipki glas',
  'Agile Voice: line': 'Svladan izazov gipkosti',
  'Agile Voice: how': 'Svladaj bilo koji izazov gipkosti',
  'Full Spectrum': 'Cijeli spektar',
  'Full Spectrum: line': 'Svladan izazov raspona',
  'Full Spectrum: how': 'Svladaj bilo koji izazov raspona',
  // The tide, which comes in and goes out again, as the note swells and fades.
  'Dynamic Control': 'Plima i\u00a0oseka',
  'Dynamic Control: line': 'Svladan izazov dinamike',
  'Dynamic Control: how': 'Svladaj bilo koji izazov dinamike',
  'Echo Artist': 'Vjerna jeka',
  'Echo Artist: line': 'Svladan izazov poziva i\u00a0odgovora',
  'Echo Artist: how': 'Svladaj bilo koji izazov poziva i\u00a0odgovora',

  // ── Challenges and streaks ──
  'First Steps': 'Prvi koraci',
  'First Steps: line': 'Svladan prvi\u00a0izazov',
  'First Steps: how': 'Svladaj jedan\u00a0izazov',
  // "At full steam": nothing can stop it.
  'On Fire': 'Punom parom',
  'On Fire: line': 'Vježbanje 7\u00a0dana\u00a0zaredom',
  'On Fire: how': 'Vježbaj 7\u00a0dana\u00a0zaredom',
  // "Day after day".
  'Streak Master': 'Dan za\u00a0danom',
  'Streak Master: line': 'Vježbanje 14\u00a0dana\u00a0zaredom',
  'Streak Master: how': 'Vježbaj 14\u00a0dana\u00a0zaredom',
  // What a poster says of a film full of stars.
  'All Star': 'Zvjezdana postava',
  'All Star: line': 'Osvojene sve brončane značke osim one za\u00a0Legend',
  'All Star: how': 'Osvoji sve brončane značke osim one za\u00a0Legend',

  // ── A place on a Legend's board ──
  // The medals' words: a `drugi glas` is a duet's second part.
  'First Voice': 'Zlatni glas',
  'First Voice: line': 'Prvo mjesto na tablici melodije\u00a0Legend',
  'First Voice: how':
    'Završi na 1.\u00a0mjestu kad se\u00a0zaključi tablica melodije\u00a0Legend',
  'Second Voice': 'Srebrni glas',
  'Second Voice: line': 'Drugo mjesto na tablici melodije\u00a0Legend',
  'Second Voice: how':
    'Završi na 2.\u00a0mjestu kad se\u00a0zaključi tablica melodije\u00a0Legend',
  'Third Voice': 'Brončani glas',
  'Third Voice: line': 'Treće mjesto na tablici melodije\u00a0Legend',
  'Third Voice: how':
    'Završi na 3.\u00a0mjestu kad se\u00a0zaključi tablica melodije\u00a0Legend',
} satisfies Translation<BadgesMessages>)
