// ============================================================
// Party TV, saved — karaoke TV session store backed by workers/party-shared
// ============================================================

import type { TvSession } from '../../party-shared/client/tv-saved'
import { createSavedSession } from '../../party-shared/client/tv-saved'

export type { TvSession }

const saved = createSavedSession('mp-party-tv')

export const savedSession = (): TvSession | null => saved.read()
export const saveSession = (session: TvSession | null): void =>
  saved.write(session)
