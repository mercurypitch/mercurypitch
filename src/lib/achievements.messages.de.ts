// ============================================================
// The achievements, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md). The
// keys are the names the server sends, and stay as they are.
//
// A name says what was done and never who somebody is, so it gives nobody a
// gender. `Runde` is a run of any kind, and a count of practice sessions is
// `50-mal geübt`; a challenge and a week of the Ascent are `geschafft`,
// because only the ones that reached their goal count.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { AchievementsMessages } from './achievements.messages'

export const MESSAGES = registerCatalog('i18n:achievements.de', {
  // ── Beginnings: the first of each thing ──
  // The upbeat a piece begins with, and the start of anything.
  'First Note': 'Auftakt',
  'First Note: line': 'Beende deine allererste Runde',
  'Warmed Up': 'In Schwung',
  'Warmed Up: line': 'Beende 3 Runden',
  'Two Days Running': 'Zwei Tage dabei',
  'Two Days Running: line': 'Übe an 2 verschiedenen Tagen',
  // `Einsatz` is what one puts into it, a soldier's duty and a singer's entry.
  'Drill Sergeant': 'Voller Einsatz',
  'Drill Sergeant: line': 'Beende deine erste Übung',
  Challenger: 'Erste Challenge',
  'Challenger: line': 'Schaff deine erste Challenge',
  'Legend Attempt': 'Legend-Versuch',
  'Legend Attempt: line': 'Mach einen Versuch bei Legend',
  'Voice Print': 'Stimmabdruck',
  'Voice Print: line': 'Miss deine Stimme einmal',
  Composer: 'Eigene Melodie',
  'Composer: line': 'Schreib deine erste Melodie',
  'Set List': 'Setlist',
  'Set List: line': 'Erstelle deine erste Karaoke-Playlist',
  'Stage Debut': 'Bühnendebüt',
  'Stage Debut: line': 'Sing deinen ersten Karaoke-Song',
  'Sound Engineer': 'Am Mischpult',
  'Sound Engineer: line': 'Trenne deinen ersten Song in Spuren',
  'On the Path': 'Erster Anstieg',
  'On the Path: line': 'Schaff deine erste Woche „Anstieg“',
  'Sharing Voice': 'Gern geteilt',
  'Sharing Voice: line': 'Teile eine Melodie oder eine Runde in der Community',
  'First Friend': 'Zu zweit',
  'First Friend: line': 'Folge einer anderen Person',
  'Hundred Notes': 'Hundert Töne',
  'Hundred Notes: line': 'Triff 100 Töne',
  'Solid Start': 'Guter Anfang',
  'Solid Start: line': 'Erreiche 70\u00a0% oder mehr in einer Runde',

  // ── Building: a habit, and more of everything ──
  'Ten Days In': 'Zehn Tage dabei',
  'Ten Days In: line': 'Übe an 10 verschiedenen Tagen',
  Regular: 'Stammplatz',
  'Regular: line': 'Übe an 25 verschiedenen Tagen',
  'Week Runner': 'Volle Woche',
  'Week Runner: line': 'Übe an 7 Tagen in Folge',
  Fortnight: 'Zwei volle Wochen',
  'Fortnight: line': 'Halte eine Serie von 14 Tagen',
  '10 Notes': '10-mal geübt',
  '10 Notes: line': 'Beende 10 Runden',
  '50 Sessions': '50-mal geübt',
  '50 Sessions: line': 'Beende 50 Runden',
  Dependable: 'Zuverlässig gut',
  'Dependable: line': 'Erreiche in 10 Runden jeweils 80\u00a0% oder mehr',
  // A number of four digits is said in words: how the app writes one is for
  // the code to say.
  'Thousand Notes': 'Tausend Töne',
  'Thousand Notes: line': 'Triff tausend Töne',
  'Wide Repertoire': 'Breites Repertoire',
  'Wide Repertoire: line': 'Beende 15 verschiedene Melodien oder Übungen',
  'Well Rounded': 'Von allem etwas',
  'Well Rounded: line':
    'Übe auf alle vier Arten: Singen, Übung, Challenge und Legend',
  'Perfect Run': 'Perfekte Runde',
  'Perfect Run: line': 'Erreiche 100\u00a0% Genauigkeit in einer Runde',
  // "It is all a matter of practice."
  'Drill Habit': 'Alles Übungssache',
  'Drill Habit: line': 'Beende 25 Übungen',
  // One right after another.
  'Challenge Streak': 'Schlag auf Schlag',
  'Challenge Streak: line': 'Schaff 10 Challenges',
  'Legend Regular': 'Wieder bei Legend',
  'Legend Regular: line': 'Mach 5 Versuche bei Legend',
  'Two Weeks Up': 'Es geht bergauf',
  'Two Weeks Up: line': 'Schaff 2 Wochen „Anstieg“',
  'Playlist Night': 'Konzertabend',
  'Playlist Night: line': 'Sing eine Karaoke-Playlist von Anfang bis Ende',
  'Ten Songs Sung': 'Zehn Songs',
  'Ten Songs Sung: line': 'Sing 10 Karaoke-Songs',
  'Backing Band': 'Eigene Band',
  'Backing Band: line': 'Trenne 5 Songs in Spuren',
  // From your own pen: its picture is a quill.
  Songwriter: 'Aus eigener Feder',
  'Songwriter: line': 'Schreib 5 eigene Melodien',
  // The early shift, and right after it the night shift.
  'Early Bird': 'Frühschicht',
  'Early Bird: line': 'Übe an 5 Tagen vor 8 Uhr',
  'Night Owl': 'Nachtschicht',
  'Night Owl: line': 'Übe an 5 Tagen nach 22 Uhr',
  'Weekend Voice': 'Auch am Wochenende',
  'Weekend Voice: line': 'Übe an 5 Wochenendtagen',
  'Double Session': 'Drei an einem Tag',
  'Double Session: line': 'Beende 3 Runden an einem Tag',
  'Voice Diary': 'Stimmtagebuch',
  'Voice Diary: line': 'Miss deine Stimme 5-mal',
  'Small Circle': 'Kleiner Kreis',
  // `Folge 5` alone would be the fifth episode.
  'Small Circle: line': 'Folge 5 anderen Personen',

  // ── Mastery: the long haul ──
  Century: 'Hundertmal geübt',
  'Century: line': 'Beende 100 Runden',
  'Fifty Days': 'Fünfzig Tage',
  'Fifty Days: line': 'Übe an 50 verschiedenen Tagen',
  'Hundred Days': 'Hundert Tage',
  'Hundred Days: line': 'Übe an 100 verschiedenen Tagen',
  'Month Unbroken': 'Monat ohne Lücke',
  'Month Unbroken: line': 'Halte eine Serie von 30 Tagen',
  'Season Unbroken': 'Volles Vierteljahr',
  'Season Unbroken: line': 'Halte eine Serie von 90 Tagen',
  'Ten Thousand Notes': 'Zehntausend Töne',
  'Ten Thousand Notes: line': 'Triff zehntausend Töne',
  Consistent: 'Beständig stark',
  'Consistent: line': 'Erreiche in 50 Runden jeweils 80\u00a0% oder mehr',
  Immaculate: 'Makellos',
  'Immaculate: line': 'Erreiche in 10 Runden jeweils 95\u00a0% oder mehr',
  'Deep Repertoire': 'Großes Repertoire',
  'Deep Repertoire: line': 'Beende 50 verschiedene Melodien oder Übungen',
  'Drill Master': 'Übung mit System',
  'Drill Master: line': 'Beende 100 Übungen',
  // Up to anything, said of what a challenge asks.
  'Challenge Master': 'Allem gewachsen',
  'Challenge Master: line': 'Schaff 30 Challenges',
  'Legend Keeper': 'Legend-Treue',
  'Legend Keeper: line': 'Mach 20 Versuche bei Legend',
  Summit: 'Auf dem Gipfel',
  'Summit: line': 'Schaff alle Wochen von „Anstieg“',
  // A house sold out, as a headliner's is.
  Headliner: 'Ausverkauftes Haus',
  'Headliner: line': 'Sing 50 Karaoke-Songs',
  'Full Production': 'Große Produktion',
  'Full Production: line': 'Trenne 25 Songs in Spuren',
  Prolific: 'Voller Ideen',
  'Prolific: line': 'Schreib 20 eigene Melodien',
  Collector: 'Schöne Sammlung',
  'Collector: line': 'Sammle 10 Abzeichen',
  'Full Set': 'Komplette Sammlung',
  'Full Set: line': 'Sammle 20 Abzeichen',
} satisfies Translation<AchievementsMessages>)
