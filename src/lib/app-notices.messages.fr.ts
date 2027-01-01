// ============================================================
// The notices at the top of the app, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md). A
// take is an `enregistrement` in `takeSaving`: it is its sound that is
// being written.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { AppNoticesMessages } from './app-notices.messages'

export const MESSAGES = registerCatalog('i18n:app-notices.fr', {
  // ── The sound and the mic ──
  audioBlocked: 'Le son est bloqué. Appuie n’importe où pour l’activer',
  audioInterrupted:
    'Le son s’est interrompu. Appuie n’importe où pour le relancer',
  soundStuck: 'Le son ne revient pas. Ferme Mercury Pitch, puis rouvre l’app.',
  micLost:
    'Le micro ne répond plus. Il est peut-être débranché ou utilisé par une autre app.',

  // ── What could not be saved ──
  runNotSaved:
    'Ta séance a un score, mais n’a pas pu être gardée dans ton compte. Vérifie ta connexion internet et fais une autre séance.',
  bestNotSaved:
    'Ton nouveau record n’a pas pu être gardé sur cet appareil. Le stockage est peut-être plein.',
  melodiesFull:
    'Le stockage est plein\u00a0: les dernières modifications de tes mélodies n’ont pas été gardées. Libère de l’espace pour les garder.',
  melodiesNotSaved:
    'Les modifications de tes mélodies n’ont pas pu être gardées sur cet appareil.',
  songNotSaved:
    'Pas assez de place pour garder ce morceau. Tu peux le jouer maintenant, mais il aura disparu quand tu rouvriras l’app.',
  takeSaving:
    'Un instant\u00a0: l’enregistrement n’est pas encore gardé sur cet appareil.',

  // ── A song is in ──
  songLoaded: plural({
    one: 'Chanson chargée\u00a0: {name} ({n} note)',
    many: 'Chanson chargée\u00a0: {name} ({n} de notes)',
    other: 'Chanson chargée\u00a0: {name} ({n} notes)',
  }),
} satisfies Translation<AppNoticesMessages>)
