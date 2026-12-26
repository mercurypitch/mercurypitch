// ============================================================
// Practice left on this device, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { LocalProgressMessages } from './local-progress.messages'

export const MESSAGES = registerCatalog('i18n:local-progress.fr', {
  title: 'Tes séances d’avant sont restées ici',
  // Alike for one and for more: what is counted stands after a colon, where
  // nothing has to agree with it.
  stayed: select({
    one: 'Ce compte a été créé sur un autre appareil\u00a0: il commence donc avec son propre historique. Ce que tu as fait ici est toujours sur cet appareil et toujours visible\u00a0: {progress}.',
    more: 'Ce compte a été créé sur un autre appareil\u00a0: il commence donc avec son propre historique. Ce que tu as fait ici est toujours sur cet appareil et toujours visible\u00a0: {progress}.',
  }),
  sessions: plural({
    one: '{n} séance',
    many: '{n} de séances',
    other: '{n} séances',
  }),
  days: plural({
    one: '{n} jour d’«\u00a0Ascension\u00a0»',
    many: '{n} de jours d’«\u00a0Ascension\u00a0»',
    other: '{n} jours d’«\u00a0Ascension\u00a0»',
  }),
  both: '{sessions} et {days}',
  nothing: 'tout ce que tu as travaillé jusqu’ici',
  record:
    'Ce qui est vide au départ, ce sont les progrès de ce compte\u00a0: ta série, tes badges, tes succès et ton calendrier d’entraînement ont été gardés ici, avant ta connexion.',
  nothingDeleted:
    'Rien n’a été supprimé. Déconnecte-toi, et tout revient exactement comme avant.',
  byHand:
    'Le transfert de tes progrès vers ton compte se fait encore à la main. Écris-nous, et nous nous en occupons.',
  ok: 'Compris',
  ask: 'Demander le transfert',
} satisfies Translation<LocalProgressMessages>)
