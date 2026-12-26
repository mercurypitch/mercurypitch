// ============================================================
// The crash card, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md). The
// error is the app's own, never the singer's.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { CrashMessages } from './crash.messages'

export const MESSAGES = registerCatalog(
  'i18n:crash.fr',
  {
    name: 'Erreur de l’app',
    title: 'Erreur de l’app',
    line: 'Un problème inattendu a interrompu ce que tu faisais.',

    // ── The button beside the error ──
    copyTip: 'Copier dans le presse-papiers',
    copy: 'Copier',
    copied: 'Copié',
    notCopied: 'Non copié',

    // ── Two small labels ──
    version: 'v',
    time: 'Heure',

    // ── The ways out ──
    showLogs: 'Afficher le journal',
    hideLogs: 'Masquer le journal',
    reload: 'Recharger l’app',
    report: 'Signaler le\u00a0bug',
    reset: 'Effacer les\u00a0données',
    resetLine:
      'Cela efface tes réglages, tes mélodies et l’historique de tes séances sur cet appareil. Tes chansons de karaoké restent, et ton compte reste actif ici.',
    resetCancel: 'Annuler',

    // ── The log it opens ──
    log: 'Console',
    logCopyTip: 'Copier tous les messages dans le presse-papiers',
    logCopy: 'Tout copier',
    logCopied: 'Copié',
    logNotCopied: 'Non copié',
    logClearTip: 'Effacer tous les messages',
    logClear: 'Effacer',
    logEmpty:
      'Rien pour l’instant. Les erreurs et les avertissements s’afficheront ici.',
  } satisfies Translation<CrashMessages>,
  { sameAsEnglish: ['version'] },
)
