// ============================================================
// Games platform locale router — Croatian default + full English parity
// ============================================================

import { COPY_EN, GAMES_ERROR_TEXT_EN } from './i18n-en'
import type { GamesCopy } from './i18n-hr'
import { COPY_HR } from './i18n-hr'
import type { GamesErrorCode } from './protocol'
import { GAMES_ERROR_TEXT } from './protocol'

export type GamesLocale = 'hr' | 'en'

export const DEFAULT_GAMES_LOCALE: GamesLocale = 'hr'

export function isGamesLocale(raw: unknown): raw is GamesLocale {
  return raw === 'hr' || raw === 'en'
}

export function copyForLocale(locale: GamesLocale | undefined): GamesCopy {
  return locale === 'en' ? COPY_EN : COPY_HR
}

export function errorTextForLocale(
  locale: GamesLocale | undefined,
  code: GamesErrorCode,
): string {
  return locale === 'en'
    ? (GAMES_ERROR_TEXT_EN[code] ?? GAMES_ERROR_TEXT_EN.bad_message)
    : (GAMES_ERROR_TEXT[code] ?? GAMES_ERROR_TEXT.bad_message)
}

export { COPY_EN, COPY_HR }
export type { GamesCopy }
