// ============================================================
// The first song of one's own on Karaoke Night, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { OwnSongMessages } from './own-song.messages'

export const MESSAGES = registerCatalog('i18n:own-song.de', {
  kicker: 'Dein Song',
  chooseSong: 'Song wählen',
  costs: 'Was ein Song kostet',
  createAccount: 'Kostenloses Konto erstellen',
  serverGift: plural({
    one: '{n}\u00a0Song kostenlos auf unserem Server, in Studioqualität.',
    other:
      'Bis zu {n}\u00a0Songs kostenlos auf unserem Server, in Studioqualität.',
  }),
  freeHere:
    'Auf diesem Gerät kostenlos. Einmal werden {size} geladen, dann dauert ein Song etwa {from} bis {to}\u00a0Minuten.',
  onOurServers: 'Unser Server trennt ihn, in Studioqualität.',
  loading: 'Zuerst werden {size} geladen',
  then: 'Danach wird der Gesang von der Musik getrennt: etwa {from} bis {to}\u00a0Minuten.',
  working: 'Der Gesang wird von der Musik getrennt.',
  expected: 'Etwa {from} bis {to}\u00a0Minuten',
  left: plural({
    one: 'Noch etwa {n}\u00a0Minute',
    other: 'Noch etwa {n}\u00a0Minuten',
  }),
  saving: 'Dein Song wird gespeichert',
  keepOpen: 'Lass diese Seite offen.',
  starting: 'Dein Song ist gleich dran',
  percent: '{percent} fertig',
  mayLeave: 'Du kannst die Seite verlassen. Dein Song ist dann hier.',
  cancel: 'Abbrechen',
  downloadStopped:
    'Das Laden ist abgebrochen. Prüf deine Verbindung und versuch es noch mal.',
  downloadUnavailable:
    'Das Laden klappt gerade nicht. Versuch es in ein paar Minuten noch mal.',
  notSplitHere:
    'In diesem Browser ließ sich der Gesang nicht von der Musik trennen. Lade die Seite neu und versuch es noch mal, oder öffne sie in einem anderen Browser.',
  pageIncomplete:
    'Ein Teil dieser Seite wurde nicht geladen. Prüf deine Verbindung und lade die Seite neu.',
  notFinished: 'Dieser Song ist nicht fertig geworden.',
  startAgain: 'Noch mal starten',
  removeIt: 'Entfernen',
  markMinutes: plural({ one: '{n}\u00a0min', other: '{n}\u00a0min' }),
  markLabel: '{name}: {state}. Anzeigen.',
} satisfies Translation<OwnSongMessages>)
