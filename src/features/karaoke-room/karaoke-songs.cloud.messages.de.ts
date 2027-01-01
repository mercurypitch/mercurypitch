// ============================================================
// The month's songs, in German (de-DE): how many are left, what one costs,
// and how the subscription stands
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md). A
// short German date ends in a full stop, so no sentence ends with `{day}`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { KaraokeSongsMessages } from './karaoke-songs.cloud.messages'

export const MESSAGES = registerCatalog(
  'i18n:karaoke-songs-cloud.de',
  {
    perMonth: plural({ one: '{n} Song im Monat', other: '{n} Songs im Monat' }),

    // ── On the import row, "Import a song" ──
    chipOfMonth: plural({
      one: 'Noch {n} von {total} Songs',
      other: 'Noch {n} von {total} Songs',
    }),
    chip: plural({ one: 'Noch {n} Song', other: 'Noch {n} Songs' }),
    chipFree: 'Dein kostenloser Song diesen Monat',
    importWithCloud: select({
      phone:
        'Ein beliebiger Song aus „Dateien“. Unser Server trennt den Gesang von der Musik, und danach bleibt der Song auf diesem Handy. Teil des Abos.',
      iPad: 'Ein beliebiger Song aus „Dateien“. Unser Server trennt den Gesang von der Musik, und danach bleibt der Song auf diesem iPad. Teil des Abos.',
      tablet:
        'Ein beliebiger Song aus „Dateien“. Unser Server trennt den Gesang von der Musik, und danach bleibt der Song auf diesem Tablet. Teil des Abos.',
    }),
    importFiles:
      'Songs aus „Dateien“: MP3, M4A, WAV oder FLAC, bis zu 12 Minuten.',

    // ── The sheet that asks before a song is used ──
    usesOfMonth: plural({
      one: 'Verbraucht {n} von deinen {total} Songs in diesem Monat.',
      other: 'Verbraucht {n} von deinen {total} Songs in diesem Monat.',
    }),
    uses: plural({
      one: 'Verbraucht {n} von deinen Songs.',
      other: 'Verbraucht {n} von deinen Songs.',
    }),
    leftAfter: plural({
      one: 'Danach übrig:\u00a0{n}.',
      other: 'Danach übrig:\u00a0{n}.',
    }),
    collectOne: select({
      phone:
        'Öffne Mercury Pitch innerhalb von etwa einem Tag, um den Song auf diesem Handy zu speichern.',
      iPad: 'Öffne Mercury Pitch innerhalb von etwa einem Tag, um den Song auf diesem iPad zu speichern.',
      tablet:
        'Öffne Mercury Pitch innerhalb von etwa einem Tag, um den Song auf diesem Tablet zu speichern.',
    }),
    collectMore: select({
      phone:
        'Öffne Mercury Pitch innerhalb von etwa einem Tag, um die Songs auf diesem Handy zu speichern.',
      iPad: 'Öffne Mercury Pitch innerhalb von etwa einem Tag, um die Songs auf diesem iPad zu speichern.',
      tablet:
        'Öffne Mercury Pitch innerhalb von etwa einem Tag, um die Songs auf diesem Tablet zu speichern.',
    }),

    // ── A row that says how many are left ──
    rowOfMonth: 'Songs diesen Monat',
    rowOfMonthLeft: plural({
      one: 'Noch {n} von {total}',
      other: 'Noch {n} von {total}',
    }),
    row: 'Songs',
    rowLeft: plural({ one: 'Noch {n}', other: 'Noch {n}' }),
    rowNone: 'Keine mehr übrig',

    // ── When the next ones come ──
    usedUp: plural({
      one: 'Du hast diesen Monat alle deine Songs verbraucht. Nächsten Monat kommt {n} neuer.',
      other:
        'Du hast diesen Monat alle deine Songs verbraucht. Nächsten Monat kommen {n} neue.',
    }),
    usedUpUntil: plural({
      one: 'Du hast diesen Monat alle deine Songs verbraucht. Am {day} kommt {n} neuer.',
      other:
        'Du hast diesen Monat alle deine Songs verbraucht. Am {day} kommen {n} neue.',
    }),
    usedUpEnds:
      'Du hast diesen Monat alle deine Songs verbraucht. Dein Abo läuft bis zum {day}.',
    nextFree: 'Am {day} kommt dein nächster kostenloser Song.',
    confirmEmail:
      'Bestätige deine E-\u2060Mail-Adresse, um 1 kostenlosen Song im Monat zu bekommen.',

    // ── How the subscription stands, in Settings ──
    notSubscribed: 'Kein Abo',
    notChecked: 'Noch nicht geprüft',
    subscribed: 'Abo aktiv',
    renews: 'Verlängert sich am {day}',
    runsUntil: 'Läuft bis zum {day}',

    // ── What the store answered to "Restore purchase" ──
    restored: 'Dein Abo von Mercury Pitch Cloud ist wiederhergestellt.',
    nothingToRestore:
      'Es wurde kein Abo von Mercury Pitch Cloud zum Wiederherstellen gefunden.',
    purchasesUnavailable: 'Käufe sind noch nicht verfügbar.',
    restoreFailed:
      'Der Store konnte die Käufe nicht wiederherstellen. Versuch es in einem Moment noch mal.',
    restoreNoServer:
      'Unser Server war nicht erreichbar, es wurde nichts wiederhergestellt. Versuch es in einem Moment noch mal.',
    carried: 'Dein Abo von Mercury Pitch Cloud gehört jetzt zu diesem Konto.',
  } satisfies Translation<KaraokeSongsMessages>,
  { sameAsEnglish: ['row'] },
)
