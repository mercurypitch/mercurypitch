// ============================================================
// The achievements, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// A name says what was done, not who did it, so it gives nobody a gender.
// A run may be tapped, so it is `completata`, and only what is always sung is
// `cantato`. A challenge and a week of the Ascent have a goal, and are
// `superate`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { AchievementsMessages } from './achievements.messages'

export const MESSAGES = registerCatalog('i18n:achievements.it', {
  // ── Beginnings: the first of each thing ──
  // "Curtain up": `Prima nota` is one of Merc's exercises.
  'First Note': 'Su il sipario',
  'First Note: line': 'Completa la tua prima\u00a0sessione',
  'Warmed Up': 'Motori caldi',
  'Warmed Up: line': 'Completa 3\u00a0sessioni',
  // What a theater says of a play that is on again the next evening.
  'Two Days Running': 'Si replica',
  'Two Days Running: line': 'Esercitati in 2\u00a0giorni\u00a0diversi',
  // What a director calls when the very first take is the good one.
  'Drill Sergeant': 'Buona la prima',
  'Drill Sergeant: line': 'Completa il tuo primo\u00a0esercizio',
  Challenger: 'Sfida accettata',
  'Challenger: line': 'Supera la tua prima\u00a0sfida',
  'Legend Attempt': 'Tentativo Legend',
  'Legend Attempt: line': 'Fai un tentativo\u00a0Legend',
  'Voice Print': 'Impronta vocale',
  'Voice Print: line': 'Misura la tua voce una\u00a0volta',
  Composer: 'Prima melodia',
  'Composer: line': 'Componi la tua prima\u00a0melodia',
  // `La scaletta` is the songs of a concert, in order.
  'Set List': 'Scaletta pronta',
  'Set List: line': 'Crea la tua prima playlist per il\u00a0karaoke',
  'Stage Debut': 'Debutto sul\u00a0palco',
  'Stage Debut: line': 'Canta la tua prima canzone al\u00a0karaoke',
  'Sound Engineer': 'Dietro al mixer',
  'Sound Engineer: line': 'Separa la tua prima canzone in voce e\u00a0base',
  'On the Path': 'Sul sentiero',
  'On the Path: line': 'Supera la tua prima settimana di\u00a0“Ascesa”',
  'Sharing Voice': 'Voce condivisa',
  'Sharing Voice: line':
    'Condividi una melodia o una sessione nella\u00a0Community',
  'First Friend': 'Primo contatto',
  'First Friend: line': 'Comincia a seguire\u00a0qualcuno',
  'Hundred Notes': 'Cento note',
  'Hundred Notes: line': 'Canta 100\u00a0note\u00a0intonate',
  'Solid Start': 'Buona partenza',
  'Solid Start: line': 'Completa una sessione con almeno il\u00a070%',

  // ── Building: a habit, and more of everything ──
  'Ten Days In': 'Già dieci giorni',
  'Ten Days In: line': 'Esercitati in 10\u00a0giorni\u00a0diversi',
  // Said of whoever is always there.
  Regular: 'Presenza fissa',
  'Regular: line': 'Esercitati in 25\u00a0giorni\u00a0diversi',
  'Week Runner': 'Settimana completa',
  'Week Runner: line': 'Esercitati per 7\u00a0giorni di\u00a0fila',
  // `Quindici giorni`, Italy's name for a fortnight, says fifteen.
  Fortnight: 'Doppia settimana',
  'Fortnight: line': 'Esercitati per 14\u00a0giorni di\u00a0fila',
  // It is runs that count, so the name says so.
  '10 Notes': 'Dieci sessioni',
  '10 Notes: line': 'Completa 10\u00a0sessioni',
  '50 Sessions': 'Cinquanta sessioni',
  '50 Sessions: line': 'Completa 50\u00a0sessioni',
  // So that it never misses.
  Dependable: 'A colpo sicuro',
  'Dependable: line': 'Completa 10\u00a0sessioni, ognuna con almeno\u00a0l’80%',
  // A number of four digits is said in words: how the app writes one is for
  // the code to say.
  'Thousand Notes': 'Mille note',
  'Thousand Notes: line': 'Canta mille note\u00a0intonate',
  'Wide Repertoire': 'Repertorio vario',
  'Wide Repertoire: line': 'Completa 15\u00a0melodie o esercizi\u00a0diversi',
  // `Un artista a tutto tondo` can do everything there is to do.
  'Well Rounded': 'A tutto tondo',
  'Well Rounded: line':
    'Esercitati in tutti e quattro i modi: canto libero, esercizio, sfida e tentativo\u00a0Legend',
  // Not a smudge.
  'Perfect Run': 'Zero sbavature',
  'Perfect Run: line': 'Completa una sessione con il 100% di\u00a0precisione',
  // "You have got a taste for it."
  'Drill Habit': 'Ci hai preso gusto',
  'Drill Habit: line': 'Completa 25\u00a0esercizi',
  'Challenge Streak': 'Sfida dopo sfida',
  'Challenge Streak: line': 'Supera 10\u00a0sfide',
  'Legend Regular': 'Fedele a Legend',
  'Legend Regular: line': 'Fai 5\u00a0tentativi\u00a0Legend',
  'Two Weeks Up': 'Sempre più su',
  'Two Weeks Up: line': 'Supera 2\u00a0settimane di\u00a0“Ascesa”',
  'Playlist Night': 'Serata karaoke',
  'Playlist Night: line':
    'Canta una playlist per il karaoke fino\u00a0alla\u00a0fine',
  'Ten Songs Sung': 'Dieci canzoni',
  'Ten Songs Sung: line': 'Canta 10\u00a0canzoni al\u00a0karaoke',
  'Backing Band': 'La tua band',
  'Backing Band: line': 'Separa 5\u00a0canzoni in voce e\u00a0base',
  // In one's own hand.
  Songwriter: 'Di tuo pugno',
  'Songwriter: line': 'Componi 5\u00a0melodie',
  // At cockcrow, where the rooster's is a `canto` too.
  'Early Bird': 'Al canto del\u00a0gallo',
  'Early Bird: line':
    'Esercitati prima delle\u00a08 in 5\u00a0giorni\u00a0diversi',
  'Night Owl': 'Ore piccole',
  'Night Owl: line': 'Esercitati dopo le\u00a022 in 5\u00a0giorni\u00a0diversi',
  'Weekend Voice': 'Anche nel\u00a0weekend',
  'Weekend Voice: line':
    'Esercitati di sabato o di domenica, in 5\u00a0giorni\u00a0diversi',
  // Three goals in one match: it is three runs that the day has here.
  'Double Session': 'Tripletta',
  'Double Session: line': 'Completa 3\u00a0sessioni in un solo\u00a0giorno',
  'Voice Diary': 'Diario vocale',
  'Voice Diary: line': 'Misura la tua voce 5\u00a0volte',
  'Small Circle': 'In buona compagnia',
  'Small Circle: line': 'Comincia a seguire 5\u00a0persone',

  // ── Mastery: the long haul ──
  Century: 'Cento sessioni',
  'Century: line': 'Completa 100\u00a0sessioni',
  'Fifty Days': 'Cinquanta giorni',
  'Fifty Days: line': 'Esercitati in 50\u00a0giorni\u00a0diversi',
  'Hundred Days': 'Cento giorni',
  'Hundred Days: line': 'Esercitati in 100\u00a0giorni\u00a0diversi',
  'Month Unbroken': 'Mese completo',
  'Month Unbroken: line': 'Esercitati per 30\u00a0giorni di\u00a0fila',
  'Season Unbroken': 'Stagione completa',
  'Season Unbroken: line': 'Esercitati per 90\u00a0giorni di\u00a0fila',
  'Ten Thousand Notes': 'Diecimila note',
  'Ten Thousand Notes: line': 'Canta diecimila note\u00a0intonate',
  // Always up to it, and `altezza` is a note's pitch.
  Consistent: 'Sempre all’altezza',
  'Consistent: line': 'Completa 50\u00a0sessioni, ognuna con almeno\u00a0l’80%',
  Immaculate: 'Impeccabile',
  'Immaculate: line':
    'Completa 10\u00a0sessioni, ognuna con almeno il\u00a095%',
  // What an opera house calls the works everybody knows.
  'Deep Repertoire': 'Grande repertorio',
  'Deep Repertoire: line': 'Completa 50\u00a0melodie o esercizi\u00a0diversi',
  // The proverb goes on by itself: whoever holds out, wins.
  'Drill Master': 'Chi la dura',
  'Drill Master: line': 'Completa 100\u00a0esercizi',
  // Proof against any challenge.
  'Challenge Master': 'A prova di sfida',
  'Challenge Master: line': 'Supera 30\u00a0sfide',
  'Legend Keeper': 'Anima di Legend',
  // The figure lets go here: with it the last words are 118.4 px, and a tile
  // on the shelf has 118.
  'Legend Keeper: line': 'Fai 20 tentativi\u00a0Legend',
  Summit: 'In vetta',
  'Summit: line': 'Supera tutte le settimane di\u00a0“Ascesa”',
  Headliner: 'Nome in\u00a0cartellone',
  'Headliner: line': 'Canta 50\u00a0canzoni al\u00a0karaoke',
  'Full Production': 'Superproduzione',
  'Full Production: line': 'Separa 25\u00a0canzoni in voce e\u00a0base',
  Prolific: 'Penna prolifica',
  'Prolific: line': 'Componi 20\u00a0melodie',
  Collector: 'Bella collezione',
  'Collector: line': 'Ottieni 10\u00a0badge',
  // An album of stickers with none missing, and a record as well.
  'Full Set': 'Album completo',
  'Full Set: line': 'Ottieni 20\u00a0badge',
} satisfies Translation<AchievementsMessages>)
