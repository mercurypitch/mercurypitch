// ============================================================
// How First note works, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { FirstNoteHelpMessages } from './first-note-help.messages'

export const MESSAGES = registerCatalog('i18n:first-note-help.de', {
  title: 'So funktioniert „Erster Ton“',
  lead: 'Setz auf dem ersten Ton des Gesangs ein. Du hörst nur die Band.',
  close: 'Schließen',
  roundBand: 'Die Band spielt einen Song, ohne Gesang.',
  roundStop: 'Dann zählt sie ein und stoppt dort, wo der Gesang einsetzt.',
  roundSing: 'Sing den ersten Ton des Gesangs. Jede Oktave zählt.',
  roundHold: 'Halte ihn, bis er im Licht ankommt, dann geht der Song weiter.',
  needsTitle: 'Wo ein Song stoppen kann',
  needsLead:
    '„Erster Ton“ hört sich jeden Song an und sucht Stellen, um die Band zu stoppen und nach dem nächsten Ton zu fragen. Jede Stelle braucht:',
  // The three names finish the line over them, so they stand in the case
  // that `braucht` asks for.
  pauseName: 'Eine Pause vor der Phrase',
  pauseLine:
    'Die Band spielt einen Moment allein, mindestens 1,6 Sekunden, damit du hörst, wo du bist.',
  clearName: 'Einen klaren ersten Ton',
  clearLine:
    'Der Gesang trifft ihn sofort, ohne Gleiten, Kratzen oder Knurren davor.',
  sureName: 'Einen Ton, bei dem wir sicher sind',
  sureLine:
    'Zwei Verfahren hören im Gesang denselben Ton. Er ist sauber gesungen und liegt nahe bei den übrigen Tönen des Songs.',
  few: plural({
    one: 'Ein Song braucht mindestens {n} solche Stelle. Folgt Phrase auf Phrase, mit wenigen Pausen, probiert die App auch kürzere Pausen, ab 0,6 Sekunden, dort, wo der synchronisierte Text eine Zeile beginnt. Hat ein Song auch dann noch zu wenige, setzt er aus: Das „i“ neben ihm unter „Songs“ sagt, warum.',
    other:
      'Ein Song braucht mindestens {n} solche Stellen. Folgt Phrase auf Phrase, mit wenigen Pausen, probiert die App auch kürzere Pausen, ab 0,6 Sekunden, dort, wo der synchronisierte Text eine Zeile beginnt. Hat ein Song auch dann noch zu wenige, setzt er aus: Das „i“ neben ihm unter „Songs“ sagt, warum.',
  }),
} satisfies Translation<FirstNoteHelpMessages>)
