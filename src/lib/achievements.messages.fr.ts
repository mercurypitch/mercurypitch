// ============================================================
// The achievements, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// A name says what was done, not who did it, so it gives nobody a gender.
// A run may be tapped, so it is `terminée`, and only what is always sung is
// `chanté`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { AchievementsMessages } from './achievements.messages'

export const MESSAGES = registerCatalog('i18n:achievements.fr', {
  // ── Beginnings: the first of each thing ──
  // The curtain goes up: `Première note` is one of Merc's exercises.
  'First Note': 'Lever de rideau',
  'First Note: line': 'Termine ta toute première séance',
  // Said of a singer whose voice is ready to sing.
  'Warmed Up': 'En voix',
  'Warmed Up: line': 'Termine 3\u00a0séances',
  // "That makes two."
  'Two Days Running': 'Et de deux',
  'Two Days Running: line': 'Entraîne-toi sur 2\u00a0jours différents',
  // What soldiers go to, and what the app calls a drill.
  'Drill Sergeant': 'Premières gammes',
  'Drill Sergeant: line': 'Termine ton premier exercice',
  Challenger: 'Défi relevé',
  'Challenger: line': 'Réussis ton premier défi',
  'Legend Attempt': 'Tentative Legend',
  'Legend Attempt: line': 'Fais une tentative Legend',
  'Voice Print': 'Empreinte vocale',
  'Voice Print: line': 'Mesure ta voix une fois',
  Composer: 'Première mélodie',
  'Composer: line': 'Compose ta première mélodie',
  // What a concert's poster says before its songs.
  'Set List': 'Au programme',
  'Set List: line': 'Crée ta première playlist de\u00a0karaoké',
  'Stage Debut': 'Entrée en scène',
  'Stage Debut: line': 'Chante ta première chanson en\u00a0karaoké',
  // A voice apart, and one that is like no other.
  'Sound Engineer': 'Voix à part',
  'Sound Engineer: line': 'Sépare ta première chanson en\u00a0pistes',
  'On the Path': 'Sur le sentier',
  'On the Path: line': 'Réussis ta première semaine d’«\u00a0Ascension\u00a0»',
  'Sharing Voice': 'Voix partagée',
  'Sharing Voice: line': 'Partage une mélodie ou une séance avec la communauté',
  'First Friend': 'Premier contact',
  'First Friend: line': 'Commence à suivre quelqu’un',
  'Hundred Notes': 'Cent notes',
  'Hundred Notes: line': 'Chante 100\u00a0notes justes',
  'Solid Start': 'Un bon début',
  'Solid Start: line':
    'Termine une séance avec un score de 70\u00a0% ou\u00a0plus',

  // ── Building: a habit, and more of everything ──
  'Ten Days In': 'Dix jours déjà',
  'Ten Days In: line': 'Entraîne-toi sur 10\u00a0jours différents',
  // Still there, as a guard at his post.
  Regular: 'Fidèle au poste',
  'Regular: line': 'Entraîne-toi sur 25\u00a0jours différents',
  'Week Runner': 'Semaine complète',
  'Week Runner: line': 'Entraîne-toi 7\u00a0jours d’affilée',
  Fortnight: 'Quinzaine complète',
  'Fortnight: line': 'Entraîne-toi 14\u00a0jours d’affilée',
  // It is runs that count, so the name says so.
  '10 Notes': 'Dix séances',
  '10 Notes: line': 'Termine 10\u00a0séances',
  '50 Sessions': 'Cinquante séances',
  '50 Sessions: line': 'Termine 50\u00a0séances',
  // A safe bet.
  Dependable: 'Valeur sûre',
  'Dependable: line':
    'Termine 10\u00a0séances avec un score de 80\u00a0% ou\u00a0plus',
  // A number of four digits is said in words: how the app writes one is for
  // the code to say.
  'Thousand Notes': 'Mille notes',
  'Thousand Notes: line': 'Chante mille notes justes',
  'Wide Repertoire': 'Répertoire varié',
  'Wide Repertoire: line': 'Termine 15\u00a0mélodies ou exercices différents',
  // In every way there is to say a thing, and in every key.
  'Well Rounded': 'Sur tous les tons',
  'Well Rounded: line':
    'Entraîne-toi des quatre façons\u00a0: chant libre, exercice, défi et tentative Legend',
  // A round with no fault in it.
  'Perfect Run': 'Un sans-faute',
  'Perfect Run: line': 'Termine une séance avec 100\u00a0% de\u00a0précision',
  // "The habit has set": a `pli` is a fold that stays.
  'Drill Habit': 'Le pli est pris',
  'Drill Habit: line': 'Termine 25\u00a0exercices',
  'Challenge Streak': 'Défi sur défi',
  'Challenge Streak: line': 'Réussis 10\u00a0défis',
  'Legend Regular': 'L’appel de Legend',
  'Legend Regular: line': 'Fais 5\u00a0tentatives Legend',
  'Two Weeks Up': 'Toujours plus haut',
  'Two Weeks Up: line': 'Réussis 2\u00a0semaines d’«\u00a0Ascension\u00a0»',
  'Playlist Night': 'Soirée karaoké',
  'Playlist Night: line': 'Chante une playlist de karaoké jusqu’au\u00a0bout',
  'Ten Songs Sung': 'Dix chansons',
  'Ten Songs Sung: line': 'Chante 10\u00a0chansons en\u00a0karaoké',
  // A band of one's own.
  'Backing Band': 'Un groupe à soi',
  'Backing Band: line': 'Sépare 5\u00a0chansons en\u00a0pistes',
  // Said of whoever writes well: its picture is a quill.
  Songwriter: 'Belle plume',
  'Songwriter: line': 'Compose 5\u00a0mélodies',
  // At first light. `Le chant` is the rooster's here, and a singer's.
  'Early Bird': 'Au chant du coq',
  'Early Bird: line': 'Entraîne-toi avant 8\u00a0h sur 5\u00a0jours différents',
  'Night Owl': 'Oiseau de nuit',
  'Night Owl: line': 'Entraîne-toi après 22\u00a0h sur 5\u00a0jours différents',
  'Weekend Voice': 'Même le week-end',
  'Weekend Voice: line': 'Entraîne-toi sur 5\u00a0jours de week-\u2060end',
  // Three goals in one match, which is what the day has here.
  'Double Session': 'Triplé du jour',
  'Double Session: line': 'Termine 3\u00a0séances en un seul jour',
  'Voice Diary': 'Carnet de voix',
  'Voice Diary: line': 'Mesure ta voix 5\u00a0fois',
  // Said of a few people who know each other well.
  'Small Circle': 'En petit comité',
  'Small Circle: line': 'Commence à suivre 5\u00a0personnes',

  // ── Mastery: the long haul ──
  // `Passer le cap` is to get past a mark that counts.
  Century: 'Le cap des cent',
  'Century: line': 'Termine 100\u00a0séances',
  'Fifty Days': 'Cinquante jours',
  'Fifty Days: line': 'Entraîne-toi sur 50\u00a0jours différents',
  'Hundred Days': 'Cent jours',
  'Hundred Days: line': 'Entraîne-toi sur 100\u00a0jours différents',
  'Month Unbroken': 'Mois complet',
  'Month Unbroken: line': 'Entraîne-toi 30\u00a0jours d’affilée',
  'Season Unbroken': 'Saison complète',
  'Season Unbroken: line': 'Entraîne-toi 90\u00a0jours d’affilée',
  'Ten Thousand Notes': 'Dix mille notes',
  'Ten Thousand Notes: line': 'Chante dix mille notes justes',
  // Up to it, and `la hauteur` is a note's pitch.
  Consistent: 'À la hauteur',
  'Consistent: line':
    'Termine 50\u00a0séances avec un score de 80\u00a0% ou\u00a0plus',
  Immaculate: 'Impeccable',
  'Immaculate: line':
    'Termine 10\u00a0séances avec un score de 95\u00a0% ou\u00a0plus',
  // What an opera house calls the great works.
  'Deep Repertoire': 'Grand répertoire',
  'Deep Repertoire: line': 'Termine 50\u00a0mélodies ou exercices différents',
  // The proverb goes on by itself: it is by forging that one becomes a
  // smith.
  'Drill Master': 'C’est en forgeant',
  'Drill Master: line': 'Termine 100\u00a0exercices',
  // Proof against any trial.
  'Challenge Master': 'À toute épreuve',
  'Challenge Master: line': 'Réussis 30\u00a0défis',
  'Legend Keeper': 'L’âme de Legend',
  'Legend Keeper: line': 'Fais 20\u00a0tentatives Legend',
  Summit: 'Au sommet',
  'Summit: line': 'Réussis toutes les semaines d’«\u00a0Ascension\u00a0»',
  Headliner: 'Tête d’affiche',
  'Headliner: line': 'Chante 50\u00a0chansons en\u00a0karaoké',
  'Full Production': 'Superproduction',
  'Full Production: line': 'Sépare 25\u00a0chansons en\u00a0pistes',
  Prolific: 'Plume prolifique',
  'Prolific: line': 'Compose 20\u00a0mélodies',
  Collector: 'Belle collection',
  'Collector: line': 'Obtiens 10\u00a0badges',
  // A full house at bingo: every number is in.
  'Full Set': 'Carton plein',
  'Full Set: line': 'Obtiens 20\u00a0badges',
} satisfies Translation<AchievementsMessages>)
