// ============================================================
// Settings, in French (fr-FR): the list of rows, its groups and its foot
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { SettingsMessages } from './settings.messages'

export const MESSAGES = registerCatalog(
  'i18n:settings.fr',
  {
    // ── The device's group ──
    thisDevice: select({
      phone: 'Ce téléphone',
      iPad: 'Cet iPad',
      tablet: 'Cette tablette',
    }),
    microphone: 'Micro',
    microphoneOff: 'Désactivé',
    storage: 'Stockage',
    appearance: 'Apparence',
    deleteAccount: 'Supprimer le compte',

    // ── Rooms ──
    rooms: 'Salles',
    hideControls: 'Masquer les commandes en chantant',
    sing: 'Chant',
    singLine: 'Ses options sont dans la salle, derrière la roue dentée',
    karaoke: 'Karaoke',
    karaokeLine: 'La taille du texte et la chanson suivante',

    // ── Privacy ──
    privacy: 'Confidentialité',
    usageCounts: 'Partager des chiffres anonymes',
    // The counts are the subject: a verb first would be an order.
    usageCountsLine:
      'Les ouvertures de l’app, les créations de compte, les séances et les étapes que tu atteins sont comptées, sous un identifiant aléatoire. Jamais ton nom ni ta voix.',

    // ── About ──
    about: 'À propos',
    aboutApp: 'À propos',

    privacyLine: 'Personne d’autre ne t’entend.',

    cancel: 'Annuler',
  } satisfies Translation<SettingsMessages>,
  { sameAsEnglish: ['karaoke'] },
)
