// ============================================================
// A page asks for the microphone, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md). Two
// pages show these lines, so no line names a glass or a mirror. What did not
// work is said of the microphone, and never of the singer.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { MicPanelMessages } from './mic-panel.messages'

export const MESSAGES = registerCatalog('i18n:mic-panel.fr', {
  title: 'Avant de commencer',
  waiting: 'En attente de l’accès au micro…',

  // ── It listens ──
  checking: 'Vérification du micro. Dis «\u00a0aaa\u00a0»…',
  listeningTo: 'Micro actif\u00a0: {mic}',

  // ── It hears little ──
  quiet: 'Ton micro ne capte presque rien.',
  picked: select({
    named:
      'Le navigateur a choisi {mic}. Si ce n’est pas le micro que tu as devant toi, choisis-\u2060en un autre ici et refais le\u00a0test.',
    unnamed:
      'Le navigateur a choisi un micro par défaut. Si ce n’est pas celui que tu as devant toi, choisis-\u2060en un autre ici et refais le\u00a0test.',
  }),
  microphone: 'Micro',
  testAgain: 'Refaire le test',
  continueAnyway: 'Continuer quand même',

  // ── It did not open ──
  denied:
    'L’accès au micro a été refusé. Autorise-\u2060le pour\u00a0continuer.',
  notOpened: 'Ce micro n’a pas pu s’ouvrir.',
  otherTab:
    'Un autre onglet de Mercury Pitch utilise ton micro. Ferme cet onglet, puis\u00a0réessaie.',
  tryAgain: 'Réessayer',
  backToStart: 'Retour au début',
} satisfies Translation<MicPanelMessages>)
