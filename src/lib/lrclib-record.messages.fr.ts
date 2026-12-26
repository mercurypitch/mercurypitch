// ============================================================
// A pick from LRCLIB's list, in French (fr-FR): why no lyrics came
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
//
// The song stands at the end of its part of the sentence. With an artist it
// is `« Title », Artist`, and a verb after that name would be the artist's.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LyricsPickMessages } from './lrclib-record.messages'

export const MESSAGES = registerCatalog('i18n:lyrics-pick.fr', {
  // ── The song in the sentences below ──
  named: '«\u00a0{title}\u00a0»',
  byArtist: '«\u00a0{title}\u00a0», {artist}',

  // ── LRCLIB answered, and had no lyrics to give ──
  empty:
    'LRCLIB n’a pas de paroles pour {song}. Choisis une autre version ou ajoute les\u00a0tiennes.',
  instrumental:
    'Instrumental sans paroles, selon LRCLIB\u00a0: {song}. Choisis une autre version ou ajoute les\u00a0tiennes.',
  unreadable:
    'Pas de paroles dans la réponse de LRCLIB\u00a0: {song}. Choisis une autre version ou ajoute les\u00a0tiennes.',
  http: 'LRCLIB n’a pas pu envoyer les paroles de la chanson {song} (erreur\u00a0{status}). Réessaie dans un instant ou choisis une autre\u00a0version.',

  // ── No answer ──
  timeout:
    'LRCLIB a mis trop de temps. Vérifie ta connexion et choisis à nouveau la\u00a0chanson.',
  offline:
    'LRCLIB ne répond pas. Vérifie ta connexion et choisis à nouveau la\u00a0chanson.',
} satisfies Translation<LyricsPickMessages>)
