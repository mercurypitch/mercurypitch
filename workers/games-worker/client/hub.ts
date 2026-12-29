// ============================================================
// /games Hub controller — game cards, theme switcher, ? guide & TV remote keys
// ============================================================

import { byId, escapeHtml, setText } from '../../party-shared/client/dom'
import { bindTapTooltips, cyclePartyTheme, initPartyTheme, mountThemeSwitcher, } from '../../party-shared/client/themes'
import { checkTypeface, KEY } from '../../party-shared/client/tv-device'
import { HUB_GAMES, localizedHubCard } from '../games/registry'
import type { GamesLocale } from '../src/i18n'
import { readGamesPrefs, readGamesRuntime } from './games-runtime'
import { mountGamesGuideAndSettings } from './games-settings'
import { applyHubStaticLocale } from './static-i18n'

let selectedIndex = 0
let activeLocale: GamesLocale = readGamesPrefs().locale

function renderCards(): void {
  const container = byId('game-cards')
  container.innerHTML = HUB_GAMES.map((game, index) => {
    const statusClass = game.status === 'live' ? 'is-live' : ''
    const selectedClass = index === selectedIndex ? 'is-selected' : ''
    const copy = localizedHubCard(game, activeLocale)
    return `
      <a class="game-card ${statusClass} ${selectedClass}"
         href="${escapeHtml(game.href)}"
         role="listitem"
         data-card-index="${index}">
        <div class="card-art">
          <img src="${escapeHtml(game.image)}" alt="${escapeHtml(copy.title)}" />
        </div>
        <div class="card-body">
          <h2 class="card-name">${escapeHtml(copy.title)}</h2>
          <p class="card-meta">${escapeHtml(copy.meta)}</p>
        </div>
      </a>`
  }).join('')
}

function updateSelection(next: number): void {
  const total = HUB_GAMES.length
  selectedIndex = ((next % total) + total) % total
  const cards = document.querySelectorAll<HTMLAnchorElement>('.game-card')
  for (let i = 0; i < cards.length; i += 1) {
    const card = cards[i]
    if (card === undefined) continue
    if (i === selectedIndex) {
      card.className =
        card.className.indexOf('is-selected') === -1
          ? `${card.className} is-selected`
          : card.className
    } else {
      card.className = card.className.replace(/\bis-selected\b/g, '').trim()
    }
  }
}

function openSelected(): void {
  const game = HUB_GAMES[selectedIndex]
  if (game !== undefined) window.location.href = game.href
}

initPartyTheme()
checkTypeface()
bindTapTooltips()

const runtime = readGamesRuntime()
const themeHandle = mountThemeSwitcher(byId('btn-theme'))
const guideHandle = mountGamesGuideAndSettings(byId('btn-guide'), {
  showCollectionsLink: true,
  getLocale: () => activeLocale,
  onChange: (prefs) => {
    activeLocale = prefs.locale
    applyHubStaticLocale(activeLocale, runtime.devFeatures)
    renderCards()
  },
})

function bindRemote(): void {
  document.addEventListener(
    'keydown',
    (event) => {
      if (themeHandle.isOpen() || guideHandle.isOpen()) return
      const key = event.keyCode || event.which
      if (key === KEY.left || key === KEY.up) {
        event.preventDefault()
        updateSelection(selectedIndex - 1)
      } else if (key === KEY.right || key === KEY.down) {
        event.preventDefault()
        updateSelection(selectedIndex + 1)
      } else if (
        key === KEY.ok ||
        key === KEY.colorGreen ||
        key === KEY.digit1
      ) {
        event.preventDefault()
        openSelected()
      } else if (key === KEY.colorYellow || key === KEY.digit2) {
        event.preventDefault()
        cyclePartyTheme(true)
      } else if (
        key === KEY.colorBlue ||
        key === KEY.digit3 ||
        key === KEY.info
      ) {
        event.preventDefault()
        guideHandle.toggle()
      }
    },
    true,
  )

  document.addEventListener('mouseover', (event) => {
    const target = event.target
    if (!(target instanceof Element)) return
    const card = target.closest('[data-card-index]')
    if (card === null) return
    const idx = parseInt(card.getAttribute('data-card-index') ?? '', 10)
    if (!Number.isNaN(idx)) updateSelection(idx)
  })
}

applyHubStaticLocale(activeLocale, runtime.devFeatures)
renderCards()
setText('hub-host', `${window.location.host}/games`)
bindRemote()
