// ============================================================
// The Legends: each one's title and its line, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
//
// A title is a line for a poster, by what is sung, so it may open with an
// article, which the name of a room may not. A piece has the title Germany
// knows it by (`Stille Nacht`), and the others keep their own. A note is neuter
// (`das B4`), what is heard is `der Ton`, and what is sung stands in its own
// language: `„auld“`. A hyphen that opens a syllable takes a word joiner behind
// it, so that `-tance` does not break after it, and what follows a title's
// colon stays on one line.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LegendsMessages } from './legends.messages'

export const MESSAGES = registerCatalog('i18n:legends.de', {
  // ── The queue ──
  'Hold the Night': 'Halt die Nacht fest',
  'Hold the Night: line':
    'Die erste Zeile von Grubers „Stille Nacht“ (1818). Eine kleine Wendung von G hinauf zu A und zurück, dann ein langes E. Halte dieses E stabil, während es ausklingt, und werd dabei nicht zu tief.',
  'Old Acquaintance': 'Alte Bekannte',
  'Old Acquaintance: line':
    'Am 25.\u00a0Januar ist Burns Night, und mit „Auld Lang Syne“ klingt sie aus. Spring um eine Quarte hinauf zu „auld“, halte F über „acquain-“, geh bei „-\u2060tance“ hinauf zu A und wieg dich dann zwischen G und F bis „forgot“.',
  'The Rebel Bird': 'Der rebellische Vogel',
  'The Rebel Bird: line':
    'Die „Habanera“ aus „Carmen“ (Bizet, 1875) geht bei „L’amour est un oiseau rebelle“ in Halbtönen von D hinab zu A. Triff jeden Halbton einzeln, statt hindurchzugleiten. Notiert ist sie eine Oktave unter der Partitur, damit die meisten Stimmen sie erreichen.',
  'The Pipes Are Calling': 'Die Dudelsäcke rufen',
  'The Pipes Are Calling: line':
    '„Danny Boy“ zur Melodie von „Londonderry Air“, rechtzeitig zum St.\u00a0Patrick’s\u00a0Day. Beim zweiten „the pipes“ geht es hinauf bis zu einem B und dann um eine Oktave hinab bis „calling“. Lass den höchsten Ton voll klingen und halte den tiefsten stabil.',

  // ── The rotation before it ──
  'The Impossible Note: Vincerò': 'Der unmögliche Ton: Vincerò',
  'The Impossible Note: Vincerò: line':
    'Halte Puccinis strahlendes B4 auf „Vincerò“, den Ton, auf den der ganze Saal wartet. Steig mit der Melodie hinauf und triff ihn sauber.',
  // A long breath: in German also the staying power to see a thing through.
  'The Long Calm': 'Der lange Atem',
  'The Long Calm: line':
    'Schuberts „Ave Maria“ beginnt in aller Stille. Steig in Nachbartönen hinauf und halte den höchsten Ton stabil: ein Atemzug, eine Linie ohne Bruch.',
  'The Full Sweep': 'Der ganze Bogen',
  'The Full Sweep: line':
    'Eine Oktave hinauf und wieder hinab, auf einem einzigen Vokal. Der Bogen von „Amazing Grace“ verlangt unten dieselbe Klangfarbe wie oben.',
  'The Run': 'Der Lauf',
  'The Run: line':
    'Der Abstieg von „Greensleeves“ in Nachbartönen, gesungen als eine verbundene Linie. Jeder Schritt trifft seinen eigenen Ton, ohne dass die Stimme dazwischen gleitet.',
  'The Deep End': 'In die Tiefe',
  'The Deep End: line':
    'Der Abstieg von „Swing Low“, hinab bis zu einem gehaltenen G3. Halte den Ton dabei lebendig: Leise ist gut, hauchig nicht.',

  // ── Two that no script holds, and that come back on the dev server ──
  'Danny Boy: The Soaring Line': 'Danny Boy: hoch\u00a0hinaus',
  'Danny Boy: The Soaring Line: line':
    'Folge „Londonderry Air“ bis zum höchsten Ton. Hier trägt dich der Atem, egal welchen Stimmumfang du hast.',
  'Amazing Grace: Pure Control': 'Amazing Grace: volle\u00a0Kontrolle',
  'Amazing Grace: Pure Control: line':
    'Keine andere Melodie verzeiht so viel: Sing die erste Zeile fließend und stabil.',
} satisfies Translation<LegendsMessages>)
