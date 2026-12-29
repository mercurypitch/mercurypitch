// ============================================================
// Bez Filtera / No Filter Debate content-pack & localized persona selector
// ============================================================

import type { GamesLocale } from '../../src/i18n'
import { DEBATE_CONTENT_EN } from './content-en'
import { DEBATE_CONTENT_HR } from './content-hr'
import { PERSONA_BY_ID } from './personas'
import { DEBATE_PERSONA_COPY_EN } from './personas-en'
import type { DebateContentPack, DebatePersona, DebatePersonaId } from './types'

export function debateContentForPack(
  pack: GamesLocale | undefined,
): DebateContentPack {
  return pack === 'en' ? DEBATE_CONTENT_EN : DEBATE_CONTENT_HR
}

export function localizedDebatePersona(
  id: DebatePersonaId,
  locale: GamesLocale | undefined,
): DebatePersona {
  const base = PERSONA_BY_ID[id]
  if (locale !== 'en') return base
  const en = DEBATE_PERSONA_COPY_EN[id]
  return {
    ...base,
    name: en.name,
    tagline: en.tagline,
    speechTips: en.speechTips,
  }
}
