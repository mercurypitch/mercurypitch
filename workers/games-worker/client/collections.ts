// ============================================================
// Custom collections (/games/collections) — the page in this browser
// ============================================================

import { byId, store } from '../../party-shared/client/dom'
import { initPartyTheme, mountThemeSwitcher, } from '../../party-shared/client/themes'
import { mobileMenu } from './collections-dom'
import { openMirror } from './collections-mirror'
import { mountCollectionsPage } from './collections-page'
import { fetchAccountName, loginReturnUrl } from './collections-store'
import type { Shelf } from './collections-vault'
import { readGamesPrefs, readGamesRuntime } from './games-runtime'
import { mountGamesGuideAndSettings } from './games-settings'
import { mountMobileMenu } from './mobile-menu'

const PLACE_KEY = 'mp-games-col-place'

/**
 * The page's localStorage itself. `store` of the other pages remembers what the
 * browser refused; here that would pass for saved.
 */
const shelf: Shelf = {
  get(key) {
    try {
      return window.localStorage.getItem(key)
    } catch {
      return null
    }
  },
  set(key, value) {
    try {
      window.localStorage.setItem(key, value)
      return true
    } catch {
      return false
    }
  },
  remove(key) {
    try {
      window.localStorage.removeItem(key)
    } catch {
      // Blocked for this site, so there is nothing to remove.
    }
  },
  keys() {
    try {
      return Object.keys(window.localStorage)
    } catch {
      return []
    }
  },
  onOutside(heard) {
    window.addEventListener('storage', (event) => {
      if (event.key !== null) heard(event.key)
    })
  },
}

function readPlace(): unknown {
  try {
    return JSON.parse(window.sessionStorage.getItem(PLACE_KEY) ?? 'null')
  } catch {
    return null
  }
}

let lastPlace = ''

/** Called at every key, so it writes only what is new. */
function writePlace(place: unknown): void {
  const text = JSON.stringify(place)
  if (text === lastPlace) return
  lastPlace = text
  try {
    window.sessionStorage.setItem(PLACE_KEY, text)
  } catch {
    // The page opens with the collection written last instead.
  }
}

function boot(): void {
  initPartyTheme()
  mountThemeSwitcher(byId('btn-theme'))
  const { api } = readGamesRuntime()
  const { pathname, search } = window.location
  const game = new URLSearchParams(search).get('game')
  const page = mountCollectionsPage({
    shelf,
    mirror: openMirror(),
    api,
    token: () => (store.get('mp:authToken') ?? '').trim(),
    fetch: (url, init) => window.fetch(url, init),
    later(act, ms) {
      const timer = window.setTimeout(act, ms)
      return () => window.clearTimeout(timer)
    },
    now: () => Date.now(),
    readPlace,
    writePlace,
    locale: readGamesPrefs().locale,
    game: game === 'quiz' || game === 'debate' ? game : null,
    nameOf: fetchAccountName,
    signInHref: loginReturnUrl(pathname + search),
  })

  const openGuide = (): void => guide.toggle()
  const menu = mountMobileMenu(
    byId('btn-mob-menu'),
    mobileMenu(readGamesPrefs().locale, openGuide),
  )
  const guide = mountGamesGuideAndSettings(byId('btn-guide'), {
    showCollectionsLink: false,
    getLocale: () => readGamesPrefs().locale,
    onChange: ({ locale }) => {
      page.setLocale(locale)
      menu.update(mobileMenu(locale, openGuide))
    },
  })
  void page.start()
}

boot()
