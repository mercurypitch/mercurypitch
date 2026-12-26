// ============================================================
// The crash card, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md). The
// error is the app's own, never the singer's.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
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
    // Of a song's lyrics it is the timing that goes, not the words.
    resetLine: select({
      web: 'Cela efface sur cet appareil tes réglages, tes mélodies, l’historique de tes séances, tes scores, tes empreintes vocales, tes progrès dans les leçons, ton programme d’entraînement, tes gammes personnalisées, tes annotations et les synchronisations de paroles que tu n’as pas terminées. Tes chansons de karaoké restent, et ton compte reste actif ici.',
      app: 'Cela efface sur cet appareil tes réglages, tes mélodies, l’historique de tes séances, tes scores, tes empreintes vocales, tes gammes personnalisées, tes annotations et les synchronisations de paroles que tu n’as pas terminées. Tes chansons de karaoké restent, et ton compte reste actif ici.',
    }),
    resetAccount:
      'Ce que ton compte garde revient. Les réglages et les mélodies, non.',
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
