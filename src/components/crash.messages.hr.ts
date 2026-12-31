// ============================================================
// The crash screen, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). It
// is the app that stopped, and the lines say so.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { CrashMessages } from './crash.messages'

export const MESSAGES = registerCatalog(
  'i18n:crash.hr',
  {
    name: 'Pogreška u\u00a0aplikaciji',
    title: 'Pogreška u\u00a0aplikaciji',
    line: 'Zbog neočekivanog problema aplikacija se\u00a0zaustavila.',

    // ── The button beside the error ──
    copyTip: 'Kopiraj u međuspremnik',
    copy: 'Kopiraj',
    copied: 'Kopirano',
    notCopied: 'Nije uspjelo',

    // ── Two small labels ──
    version: 'v',
    time: 'Vrijeme',

    // ── The ways out ──
    showLogs: 'Prikaži zapisnik',
    hideLogs: 'Sakrij zapisnik',
    reload: 'Ponovo učitaj aplikaciju',
    report: 'Prijavi problem',
    reset: 'Izbriši podatke',
    // In the future: nothing has gone yet. Of a song's lyrics it is the timing
    // that goes, not the words.
    resetLine: select({
      web: 'S ovog uređaja izbrisat će se tvoje postavke, melodije, povijest vježbanja, rezultati, otisci glasa, napredak u lekcijama, raspored vježbanja, vlastite ljestvice, bilješke i nedovršene sinkronizacije teksta. Karaoke pjesme i tvoja prijava\u00a0ostaju.',
      app: 'S ovog uređaja izbrisat će se tvoje postavke, melodije, povijest vježbanja, rezultati, otisci glasa, vlastite ljestvice, bilješke i nedovršene sinkronizacije teksta. Karaoke pjesme i tvoja prijava\u00a0ostaju.',
    }),
    resetAccount:
      'Vratit će se ono što čuva tvoj račun. Postavke i melodije neće se\u00a0vratiti.',
    resetCancel: 'Odustani',

    // ── The log it opens ──
    log: 'Konzola',
    logCopyTip: 'Kopiraj sve poruke u međuspremnik',
    logCopy: 'Kopiraj sve',
    logCopied: 'Kopirano',
    logNotCopied: 'Nije uspjelo',
    logClearTip: 'Izbriši sve poruke',
    logClear: 'Izbriši',
    logEmpty:
      'Zapisnik je još prazan. Pogreške i upozorenja pojavit će se\u00a0ovdje.',
  } satisfies Translation<CrashMessages>,
  { sameAsEnglish: ['version'] },
)
