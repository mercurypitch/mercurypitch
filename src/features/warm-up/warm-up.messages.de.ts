// ============================================================
// The Warm-up, in German (de-DE): its path, its stops and its level
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// Three buttons take its short forms (section 4.6).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { WarmUpMessages } from './warm-up.messages'

export const MESSAGES = registerCatalog('i18n:warm-up.de', {
  // ── The chip under the bar ──
  // A no-break space between the number and its unit.
  minutes: plural({ one: '{n}\u00a0min', other: '{n}\u00a0min' }),
  today: plural({
    one: 'Heute {done} von {n}',
    other: 'Heute {done} von {n}',
  }),
  warmedUpToday: 'Heute eingesungen',

  // ── The path ──
  stops: 'Stopps beim Einsingen',
  song: 'Dein Song',
  lipRoll: 'Lippentriller',
  firstNote: 'Erster Ton',
  skipped: 'Übersprungen',
  stopSaid: select({
    waiting: '{name}, wartet',
    next: '{name}, als Nächstes',
    done: '{name}, fertig',
    skipped: '{name}, übersprungen',
  }),
  stopSaidLine: '{name}, fertig, {line}',

  // ── The buttons ──
  start: 'Einsingen starten',
  next: 'Jetzt: {name}',
  skip: 'Auslassen',
  skipStop: '{name} auslassen',
  stay: 'Hierbleiben',
  countdown: plural({
    one: 'Als Nächstes: {name}, in {n} Sekunde. Wähle „{stay}“, um zu warten.',
    other:
      'Als Nächstes: {name}, in {n} Sekunden. Wähle „{stay}“, um zu warten.',
  }),
  card: '{name}: {line}',
  cardSkipped: '{name}: übersprungen',
  again: 'Noch mal',

  // ── The end ──
  warmedUp: 'Eingesungen',
  endSaid: plural({
    one: 'Eingesungen, heute {done} von {n}',
    other: 'Eingesungen, heute {done} von {n}',
  }),
  done: 'Fertig',
  sing: 'Song wählen',
  warmUpAgain: 'Noch mal',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Langsame Wellen und Sirenen mit viel Spielraum, mehr Spielraum um den langen Ton, drei langsame Töne pro Phrase im Echo und die Linie für den ersten Ton von Anfang an.',
  levelSinger:
    'Wellen und Sirenen in mittlerem Tempo, ein leichtes Vibrato auf dem langen Ton, vier Töne pro Phrase im Echo und der erste Ton nach Gehör.',
  levelProfessional:
    'Schnelle Wellen und Sirenen ohne Töne in den Atempausen, ein langer Ton fast ohne Vibrato, fünf schnelle Töne pro Phrase im Echo und keine Linie für den ersten Ton, bis du ihn triffst.',
  levelLearningNoFirstNote:
    'Langsame Wellen und Sirenen mit viel Spielraum, mehr Spielraum um den langen Ton und drei langsame Töne pro Phrase im Echo.',
  levelSingerNoFirstNote:
    'Wellen und Sirenen in mittlerem Tempo, ein leichtes Vibrato auf dem langen Ton und vier Töne pro Phrase im Echo.',
  levelProfessionalNoFirstNote:
    'Schnelle Wellen und Sirenen ohne Töne in den Atempausen, ein langer Ton fast ohne Vibrato und fünf schnelle Töne pro Phrase im Echo.',
} satisfies Translation<WarmUpMessages>)
