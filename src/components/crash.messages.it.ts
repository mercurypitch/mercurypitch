// ============================================================
// The crash card, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md). The
// error is the app's own, never the singer's.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { CrashMessages } from './crash.messages'

export const MESSAGES = registerCatalog(
  'i18n:crash.it',
  {
    name: 'Errore dell’app',
    title: 'Errore dell’app',
    line: 'Un problema imprevisto ha interrotto quello che stavi\u00a0facendo.',

    // ── The button beside the error ──
    copyTip: 'Copia negli appunti',
    copy: 'Copia',
    copied: 'Copiato',
    notCopied: 'Non copiato',

    // ── Two small labels ──
    version: 'v',
    time: 'Ora',

    // ── The ways out ──
    showLogs: 'Mostra il registro',
    hideLogs: 'Nascondi il registro',
    reload: 'Ricarica l’app',
    report: 'Segnala il problema',
    reset: 'Elimina i dati',
    // Of a song's lyrics it is the timing that goes, not the words. It is the
    // singer who deletes (`elimini`), so that no participle has to agree with
    // a list of both genders.
    resetLine: select({
      web: 'Così elimini da questo dispositivo le tue impostazioni, le melodie, la cronologia delle sessioni, i punteggi, le impronte vocali, i progressi nelle lezioni, il programma di allenamento, le scale personalizzate, le annotazioni e le sincronizzazioni dei testi ancora da finire. Restano le canzoni karaoke e l’accesso al tuo\u00a0account.',
      app: 'Così elimini da questo dispositivo le tue impostazioni, le melodie, la cronologia delle sessioni, i punteggi, le impronte vocali, le scale personalizzate, le annotazioni e le sincronizzazioni dei testi ancora da finire. Restano le canzoni karaoke e l’accesso al tuo\u00a0account.',
    }),
    resetAccount:
      'Ritroverai quello che il tuo account conserva. Le impostazioni e le melodie,\u00a0no.',
    resetCancel: 'Annulla',

    // ── The log it opens ──
    log: 'Console',
    logCopyTip: 'Copia tutti i messaggi negli appunti',
    logCopy: 'Copia tutto',
    logCopied: 'Copiato',
    logNotCopied: 'Non copiato',
    logClearTip: 'Elimina tutti i messaggi',
    logClear: 'Elimina',
    logEmpty:
      'Ancora nessun messaggio. Gli errori e gli avvisi compariranno\u00a0qui.',
  } satisfies Translation<CrashMessages>,
  { sameAsEnglish: ['version'] },
)
