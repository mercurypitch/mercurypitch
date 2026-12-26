// ============================================================
// Voiceprints made before signing in, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { VoiceprintAskMessages } from './voiceprint-ask.messages'

export const MESSAGES = registerCatalog('i18n:voiceprint-ask.fr', {
  title: select({
    one: 'Garder cette empreinte vocale dans ton compte\u00a0?',
    more: 'Garder ces empreintes vocales dans ton compte\u00a0?',
  }),
  bodyOne: select({
    phone:
      'Une empreinte vocale faite sur ce téléphone avant la connexion n’est pas encore dans ce compte.',
    iPad: 'Une empreinte vocale faite sur cet iPad avant la connexion n’est pas encore dans ce compte.',
    tablet:
      'Une empreinte vocale faite sur cette tablette avant la connexion n’est pas encore dans ce compte.',
  }),
  bodyPhone: plural({
    one: '{n} empreinte vocale faite sur ce téléphone avant la connexion n’est pas encore dans ce compte.',
    many: '{n} d’empreintes vocales faites sur ce téléphone avant la connexion ne sont pas encore dans ce compte.',
    other:
      '{n} empreintes vocales faites sur ce téléphone avant la connexion ne sont pas encore dans ce compte.',
  }),
  bodyIpad: plural({
    one: '{n} empreinte vocale faite sur cet iPad avant la connexion n’est pas encore dans ce compte.',
    many: '{n} d’empreintes vocales faites sur cet iPad avant la connexion ne sont pas encore dans ce compte.',
    other:
      '{n} empreintes vocales faites sur cet iPad avant la connexion ne sont pas encore dans ce compte.',
  }),
  bodyTablet: plural({
    one: '{n} empreinte vocale faite sur cette tablette avant la connexion n’est pas encore dans ce compte.',
    many: '{n} d’empreintes vocales faites sur cette tablette avant la connexion ne sont pas encore dans ce compte.',
    other:
      '{n} empreintes vocales faites sur cette tablette avant la connexion ne sont pas encore dans ce compte.',
  }),
  keep: 'Garder dans ce compte',
  keptOne: 'Empreinte vocale gardée dans ton compte.',
  kept: plural({
    one: '{n} empreinte vocale gardée dans ton compte.',
    many: '{n} d’empreintes vocales gardées dans ton compte.',
    other: '{n} empreintes vocales gardées dans ton compte.',
  }),
} satisfies Translation<VoiceprintAskMessages>)
