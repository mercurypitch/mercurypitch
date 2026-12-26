// ============================================================
// The shell's chrome, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { ShellMessages } from './shell.messages'

export const MESSAGES = registerCatalog(
  'i18n:shell.fr',
  {
    // ── The tab bar ──
    tabs: 'Onglets',
    rooms: 'Salles',
    sing: 'Chant',
    piano: 'Piano',
    guitar: 'Guitare',
    earLab: 'Ear Lab',
    progress: 'Progrès',
    more: 'Plus',

    // ── The bar at the top ──
    back: 'Retour',
    roomChip: '{room}. Appuie pour choisir la salle',
    practiceOptions: 'Options d’entraînement',

    // ── The transport, while a run goes ──
    stop: 'Arrêter',
    pause: 'Pause',
    play: 'Lecture',
    countingIn: 'Décompte, temps {beat}',
    lockControls: 'Verrouiller les commandes',
    tabsHidden: 'Onglets masqués pendant la séance',

    // ── A run left in another room ──
    practice: 'Entraînement',
    pillState: '· en pause',
    pillName:
      '{room} {state}. La séance attend, sans aucun son. Retourner à la salle',

    // ── The one question a run asks ──
    keepTitle: 'Garder cette prise\u00a0?',
    keepWhere: select({
      phone: 'Si tu la gardes, elle reste sur\u00a0ce\u00a0téléphone.',
      iPad: 'Si tu la gardes, elle reste sur\u00a0cet\u00a0iPad.',
      tablet: 'Si tu la gardes, elle reste sur\u00a0cette\u00a0tablette.',
    }),
    discard: 'Ne pas garder',
    keep: 'Garder',
  } satisfies Translation<ShellMessages>,
  { sameAsEnglish: ['piano', 'earLab', 'pause'] },
)
