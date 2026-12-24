// ============================================================
// The badges, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md). The
// keys are the names the server sends, and stay as they are.
//
// A name says what was done and never who somebody is, so it gives nobody a
// gender. The line under it says it as done (`geschafft`), and the line
// beside the lock as an order (`Schaff …`), where the English has the same
// words for both.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { BadgesMessages } from './badges.messages'

export const MESSAGES = registerCatalog('i18n:badges.de', {
  // ── The first challenge of a kind ──
  'First Victory': 'Erster Sieg',
  'First Victory: line': 'Eine Challenge zu den Grundlagen geschafft',
  'First Victory: how': 'Schaff eine beliebige Challenge zu den Grundlagen',
  // To aim high.
  'High & Mighty': 'Hoch hinaus',
  'High & Mighty: line': 'Eine Challenge mit hohen Tönen geschafft',
  'High & Mighty: how': 'Schaff eine beliebige Challenge mit hohen Tönen',
  'Bass Foundation': 'Festes Fundament',
  'Bass Foundation: line': 'Eine Challenge mit tiefen Tönen geschafft',
  'Bass Foundation: how': 'Schaff eine beliebige Challenge mit tiefen Tönen',
  'Speed Demon': 'Volles Tempo',
  'Speed Demon: line': 'Eine Challenge zum Tempo geschafft',
  'Speed Demon: how': 'Schaff eine beliebige Challenge zum Tempo',
  'Perfect Start': 'Perfekter Start',
  'Perfect Start: line': 'Eine Challenge zur genauen Tonhöhe geschafft',
  'Perfect Start: how': 'Schaff eine beliebige Challenge zur genauen Tonhöhe',
  // `Stufe` is a degree of the scale, and a stair.
  'Scale Scholar': 'Stufe um Stufe',
  'Scale Scholar: line': 'Eine Challenge mit Tonleitern geschafft',
  'Scale Scholar: how': 'Schaff eine beliebige Challenge mit Tonleitern',
  // Sure to hit: a note is `getroffen`.
  'Interval Ace': 'Treffsicher',
  'Interval Ace: line': 'Eine Challenge mit Intervallen geschafft',
  'Interval Ace: how': 'Schaff eine beliebige Challenge mit Intervallen',
  'Harmony Builder': 'Ton auf Ton',
  'Harmony Builder: line': 'Eine Challenge zur Harmonie geschafft',
  'Harmony Builder: how': 'Schaff eine beliebige Challenge zur Harmonie',
  'Agile Voice': 'Bewegliche Stimme',
  'Agile Voice: line': 'Eine Challenge zur Beweglichkeit geschafft',
  'Agile Voice: how': 'Schaff eine beliebige Challenge zur Beweglichkeit',
  'Full Spectrum': 'Volle Bandbreite',
  'Full Spectrum: line': 'Eine Challenge zum Stimmumfang geschafft',
  'Full Spectrum: how': 'Schaff eine beliebige Challenge zum Stimmumfang',
  'Dynamic Control': 'Laut und leise',
  'Dynamic Control: line': 'Eine Challenge zur Dynamik geschafft',
  'Dynamic Control: how': 'Schaff eine beliebige Challenge zur Dynamik',
  'Echo Artist': 'Wie ein Echo',
  'Echo Artist: line': 'Eine Challenge mit Call and Response geschafft',
  'Echo Artist: how': 'Schaff eine beliebige Challenge mit Call and Response',

  // ── Challenges and streaks ──
  // `Erste Schritte` is the first shelf of the achievements.
  'First Steps': 'Erster Schritt',
  'First Steps: line': 'Deine erste Challenge geschafft',
  'First Steps: how': 'Schaff 1 Challenge',
  'On Fire': 'Feuer und Flamme',
  'On Fire: line': '7 Tage in Folge geübt',
  'On Fire: how': 'Übe 7 Tage in Folge',
  'Streak Master': 'Nicht zu stoppen',
  'Streak Master: line': '14 Tage in Folge geübt',
  'Streak Master: how': 'Übe 14 Tage in Folge',
  // A cast of stars: all the bronze ones in one place.
  'All Star': 'Starbesetzung',
  'All Star: line': 'Alle Abzeichen in Bronze außer dem von Legend erhalten',
  'All Star: how': 'Hol dir alle Abzeichen in Bronze außer dem von Legend',

  // ── A place on a Legend's board ──
  // An `erste` and a `zweite Stimme` are the parts of a duet, so the metal
  // says the place.
  'First Voice': 'Stimme in Gold',
  'First Voice: line': 'Erster Platz auf der Bestenliste von Legend',
  'First Voice: how':
    'Belege den ersten Platz, wenn die Bestenliste einer Legend-Melodie schließt',
  'Second Voice': 'Stimme in Silber',
  'Second Voice: line': 'Zweiter Platz auf der Bestenliste von Legend',
  'Second Voice: how':
    'Belege den zweiten Platz, wenn die Bestenliste einer Legend-Melodie schließt',
  'Third Voice': 'Stimme in Bronze',
  'Third Voice: line': 'Dritter Platz auf der Bestenliste von Legend',
  'Third Voice: how':
    'Belege den dritten Platz, wenn die Bestenliste einer Legend-Melodie schließt',
} satisfies Translation<BadgesMessages>)
