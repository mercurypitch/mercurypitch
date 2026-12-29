// ============================================================
// Games client runtime config & remembered locale / content-pack preferences
// ============================================================
//
// Reads server-injected <meta> tags (mp-games-api, mp-games-dev). When
// devFeatures is off (production mercurypitch.com), locale and contentPack
// stay locked to Croatian ('hr') and preview UI stays hidden.

import { store } from '../../party-shared/client/dom'
import type { GamesLocale } from '../src/i18n'
import { DEFAULT_GAMES_LOCALE, isGamesLocale } from '../src/i18n'

const LOCALE_KEY = 'mp-games-locale'
const PACK_KEY = 'mp-games-pack'
const REMEMBER_KEY = 'mp-games-remember-prefs'

export interface GamesRuntimeConfig {
  readonly api: string
  readonly devFeatures: boolean
}

export interface GamesLocalePrefs {
  locale: GamesLocale
  contentPack: GamesLocale
  remember: boolean
}

let cachedRuntime: GamesRuntimeConfig | null = null
let sessionPrefs: GamesLocalePrefs | null = null

function metaContent(name: string): string {
  if (typeof document === 'undefined') return ''
  const el = document.querySelector(`meta[name="${name}"]`)
  return (el?.getAttribute('content') ?? '').trim()
}

export function readGamesRuntime(): GamesRuntimeConfig {
  if (cachedRuntime !== null) return cachedRuntime
  const api = metaContent('mp-games-api')
  const devFlag = metaContent('mp-games-dev')
  cachedRuntime = {
    api,
    devFeatures: devFlag === '1',
  }
  return cachedRuntime
}

export function resetGamesRuntimeCache(): void {
  cachedRuntime = null
  sessionPrefs = null
}

export function readGamesPrefs(): GamesLocalePrefs {
  const { devFeatures } = readGamesRuntime()
  if (!devFeatures) {
    return {
      locale: DEFAULT_GAMES_LOCALE,
      contentPack: DEFAULT_GAMES_LOCALE,
      remember: false,
    }
  }
  if (sessionPrefs !== null) return { ...sessionPrefs }
  const rememberRaw = store.get(REMEMBER_KEY)
  const remember = rememberRaw === '1'
  const savedLocale = remember ? store.get(LOCALE_KEY) : null
  const savedPack = remember ? store.get(PACK_KEY) : null
  const locale: GamesLocale = isGamesLocale(savedLocale)
    ? savedLocale
    : DEFAULT_GAMES_LOCALE
  const contentPack: GamesLocale = isGamesLocale(savedPack) ? savedPack : locale
  sessionPrefs = { locale, contentPack, remember }
  return { ...sessionPrefs }
}

export function saveGamesPrefs(
  patch: Partial<GamesLocalePrefs>,
): GamesLocalePrefs {
  const { devFeatures } = readGamesRuntime()
  if (!devFeatures) {
    return {
      locale: DEFAULT_GAMES_LOCALE,
      contentPack: DEFAULT_GAMES_LOCALE,
      remember: false,
    }
  }
  const current = readGamesPrefs()
  const next: GamesLocalePrefs = {
    locale: isGamesLocale(patch.locale) ? patch.locale : current.locale,
    contentPack: isGamesLocale(patch.contentPack)
      ? patch.contentPack
      : current.contentPack,
    remember:
      typeof patch.remember === 'boolean' ? patch.remember : current.remember,
  }
  sessionPrefs = next
  if (next.remember) {
    store.set(REMEMBER_KEY, '1')
    store.set(LOCALE_KEY, next.locale)
    store.set(PACK_KEY, next.contentPack)
  } else {
    store.remove(REMEMBER_KEY)
    store.remove(LOCALE_KEY)
    store.remove(PACK_KEY)
  }
  if (typeof document !== 'undefined') {
    document.documentElement.lang = next.locale
  }
  return { ...next }
}
