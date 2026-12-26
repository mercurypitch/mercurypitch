// ============================================================
// The crash screen, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md). The
// log's heading and buttons stand on one row, where a word longer than
// `Protokoll` pushes the last button out: no `Entwicklerkonsole`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { CrashMessages } from './crash.messages'

export const MESSAGES = registerCatalog(
  'i18n:crash.de',
  {
    name: 'Fehler in der App',
    title: 'Fehler in der App',
    line: 'Etwas Unerwartetes ist passiert. Die Sitzung wurde unterbrochen.',

    // ── The button beside the error ──
    copyTip: 'In die Zwischenablage kopieren',
    copy: 'Kopieren',
    copied: 'Kopiert',
    notCopied: 'Nicht kopiert',

    // ── Two small labels ──
    version: 'v',
    time: 'Zeit',

    // ── The ways out ──
    showLogs: 'Protokoll anzeigen',
    hideLogs: 'Protokoll ausblenden',
    reload: 'App neu starten',
    report: 'Fehler melden',
    reset: 'App-Daten löschen',
    resetLine: select({
      web: 'Auf diesem Gerät werden gelöscht: deine Einstellungen, Melodien und eigenen Tonleitern, dein Verlauf, deine Ergebnisse, Stimmabdrücke, Anmerkungen und angefangenen Songtextzeiten, dein Stand in den Lektionen und dein Übungsplan. Deine Karaoke-Songs bleiben, und du bleibst angemeldet.',
      app: 'Auf diesem Gerät werden gelöscht: deine Einstellungen, Melodien und eigenen Tonleitern, dein Verlauf, deine Ergebnisse, Stimmabdrücke, Anmerkungen und angefangenen Songtextzeiten. Deine Karaoke-Songs bleiben, und du bleibst angemeldet.',
    }),
    resetAccount:
      'Was in deinem Konto gespeichert ist, kommt zurück. Einstellungen und Melodien nicht.',
    resetCancel: 'Abbrechen',

    // ── The log it opens ──
    log: 'Protokoll',
    logCopyTip: 'Alle Meldungen in die Zwischenablage kopieren',
    logCopy: 'Kopieren',
    logCopied: 'Kopiert',
    logNotCopied: 'Nicht kopiert',
    logClearTip: 'Alle Meldungen verwerfen',
    logClear: 'Löschen',
    logEmpty: 'Noch keine Meldungen. Fehler und Warnungen erscheinen hier.',
  } satisfies Translation<CrashMessages>,
  { sameAsEnglish: ['version'] },
)
