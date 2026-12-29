// ============================================================
// Kviz na Eks / Party Pub Quiz content-pack & localized helpers
// ============================================================

import type { GamesLocale } from '../../src/i18n'
import { QUIZ_DECK_EN } from './content-en'
import { QUIZ_DECK_HR } from './content-hr'
import type { QuizDeck, QuizTeamId, QuizTopic } from './types'
import { QUIZ_TEAMS } from './types'

export function quizDeckForPack(pack: GamesLocale | undefined): QuizDeck {
  return pack === 'en' ? QUIZ_DECK_EN : QUIZ_DECK_HR
}

export function quizTopicsForPack(
  pack: GamesLocale | undefined,
): readonly QuizTopic[] {
  return quizDeckForPack(pack).topics
}

export function localizedTeamName(
  teamId: QuizTeamId,
  locale: GamesLocale | undefined,
): string {
  const found = QUIZ_TEAMS.find((t) => t.id === teamId)
  if (found === undefined) return locale === 'en' ? 'Team' : 'Tim'
  return locale === 'en' ? found.enName : found.name
}
