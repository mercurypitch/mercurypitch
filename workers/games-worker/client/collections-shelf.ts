// ============================================================
// Collections shelf — where in localStorage somebody's collections are
// ============================================================
//
// Apart from the vault that writes them, because the lobby on a phone only
// reads them and shouldn't have to load the rest.

import type { PlayableGameId } from '../games/registry'
import type { GamesLocale } from '../src/i18n'

// `mp:` keys outlive "reset settings" in the app (src/lib/clear-settings.ts).
export const COLLECTIONS = 'mp:games-col:'
export const BINS = 'mp:games-bin:'
/** The one list of the page before this one. */
export const OLD_DRAFTS = 'mp-games-local-collections'
/** Whose collections these are while nobody is signed in. */
export const THIS_DEVICE = 'device'

export function defaultTitle(
  gameId: PlayableGameId,
  locale: GamesLocale,
): string {
  if (gameId === 'quiz') return locale === 'en' ? 'My Pub Quiz' : 'Moj pub kviz'
  return locale === 'en' ? 'My Debate Pack' : 'Moja debata'
}
