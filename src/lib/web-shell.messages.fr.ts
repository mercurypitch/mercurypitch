// ============================================================
// The notices of the website's own page, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// A new version is said as in stale-build.messages.fr.ts, and a dropped file
// as in the Piano room (piano-room.messages.fr.ts).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { WebShellMessages } from './web-shell.messages'

export const MESSAGES = registerCatalog('i18n:web-shell.fr', {
  // ── While it opens ──
  opening: 'Préparation de ta première note…',

  // ── Notices in the corner of the page ──
  updateTitle: 'Mise à jour',
  updateReady: 'Une nouvelle version de MercuryPitch est\u00a0disponible.',
  updateReload: 'Recharger',
  pageHidden:
    'Le réglage «\u00a0Mode de l’app\u00a0» masque la page demandée (Réglages\u00a0→\u00a0Général).',
  exerciseNotFound: 'Exercice introuvable',
  presetLoaded: 'La mélodie partagée par ce lien est\u00a0chargée',
  dropNotMidi:
    'Dépose ici un fichier .mid ou .midi pour le charger comme\u00a0mélodie.',

  // ── The Sing page ──
  guide: 'Chant guidé',
  dropMidi: 'Dépose le fichier MIDI pour le charger comme mélodie',

  // ── Inside another sentence ──
  thisExercise: 'cet exercice',
} satisfies Translation<WebShellMessages>)
