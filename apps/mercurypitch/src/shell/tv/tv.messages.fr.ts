// ============================================================
// Show on the TV, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md). A
// TV's name stands before a colon or after one, or in « », so that nothing
// has to agree with it.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { TvMessages } from './tv.messages'

export const MESSAGES = registerCatalog('i18n:tv.fr', {
  // ── The sheet ──
  title: 'Afficher sur la télé',
  notNow: 'Pas maintenant',
  recommended: 'Notre conseil',
  connected: select({
    phone:
      'Télé reliée\u00a0: {tv}. La salle et le micro restent sur ton téléphone.',
    iPad: 'Télé reliée\u00a0: {tv}. La salle et le micro restent sur ton iPad.',
    tablet:
      'Télé reliée\u00a0: {tv}. La salle et le micro restent sur ta tablette.',
  }),
  connectedUnnamed: select({
    phone:
      'Une télé est reliée. La salle et le micro restent sur ton téléphone.',
    iPad: 'Une télé est reliée. La salle et le micro restent sur ton iPad.',
    tablet:
      'Une télé est reliée. La salle et le micro restent sur ta tablette.',
  }),
  choices: 'Ce que la télé affiche',
  remember: 'Retenir ce choix pour {tv}',
  thisTv: 'cette télé',
  // Alike for the three: it is the screen that is mirrored, and
  // `recopier mon téléphone` would copy what the phone holds.
  keepMirroring: select({
    phone: 'Continuer à recopier mon écran',
    iPad: 'Continuer à recopier mon écran',
    tablet: 'Continuer à recopier mon écran',
  }),

  // ── The choices, in the sheet and in Settings ──
  stage: 'Scène',
  stageLine: 'La courbe de ta voix et les paroles',
  lyrics: 'Paroles',
  lyricsLine: 'Les paroles en plein écran',
  mirror: 'Recopie d’écran',
  mirrorLine: select({
    phone: 'La télé affiche l’écran du téléphone',
    iPad: 'La télé affiche l’écran de l’iPad',
    tablet: 'La télé affiche l’écran de la tablette',
  }),

  // ── Settings, Karaoke ──
  group: 'Télé',
  noneYet: select({
    phone:
      'Quand une télé recopie l’écran de ce téléphone, tu choisis ce qu’elle affiche\u00a0: la scène, les paroles ou le téléphone.',
    iPad: 'Quand une télé recopie l’écran de cet iPad, tu choisis ce qu’elle affiche\u00a0: la scène, les paroles ou l’iPad.',
    tablet:
      'Quand une télé recopie l’écran de cette tablette, tu choisis ce qu’elle affiche\u00a0: la scène, les paroles ou la tablette.',
  }),
  unnamed: 'Télé sans nom',
  forget: 'Retirer',
  forgetTv: 'Retirer «\u00a0{tv}\u00a0»',
  showsTv: '{tv}\u00a0: ce que la télé affiche',
} satisfies Translation<TvMessages>)
