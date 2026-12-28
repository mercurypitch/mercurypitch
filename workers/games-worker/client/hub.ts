// ============================================================
// /games Hub controller — game cards, theme switcher, ? guide & TV remote keys
// ============================================================

import { byId, escapeHtml, setText } from '../../party-shared/client/dom'
import { bindTapTooltips, initPartyTheme, mountGuideOverlay, mountThemeSwitcher, } from '../../party-shared/client/themes'
import { checkTypeface, KEY } from '../../party-shared/client/tv-device'
import { HUB_GAMES } from '../games/registry'

let selectedIndex = 0

function renderCards(): void {
  const container = byId('game-cards')
  container.innerHTML = HUB_GAMES.map((game, index) => {
    const statusClass = game.status === 'live' ? 'is-live' : ''
    const selectedClass = index === selectedIndex ? 'is-selected' : ''
    const meta = `${game.badge} · ${game.playersLabel} · ${game.durationLabel}`
    return `
      <a class="game-card ${statusClass} ${selectedClass}"
         href="${escapeHtml(game.href)}"
         role="listitem"
         data-card-index="${index}">
        <div class="card-art">
          <img src="${escapeHtml(game.image)}" alt="${escapeHtml(game.title)}" />
        </div>
        <div class="card-body">
          <h2 class="card-name">${escapeHtml(game.title)}</h2>
          <p class="card-meta">${escapeHtml(meta)}</p>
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

const themeHandle = mountThemeSwitcher(byId('btn-theme'))
const guideHandle = mountGuideOverlay(byId('btn-guide'), {
  title: 'Kako se igra',
  rules: [
    'Otvori igru na TV-u, a ekipa skenira QR kod mobitelom.',
    'Prvi igrač je domaćin i bira pravila. Ulogu domaćina možeš prenijeti bilo kome u listi igrača.',
    'Dodirni ikonu na mobitelu ako zaboraviš što znači.',
  ],
  icons: [
    {
      icon: 'leadMic',
      title: '1. Glavni argument',
      desc: 'Otvara rundu u Bez Filtera i govori prvi.',
    },
    {
      icon: 'replicaBolt',
      title: '2. Replika',
      desc: 'Kratki protunapad odmah nakon protivnika.',
    },
    {
      icon: 'secretMask',
      title: 'Tajna persona',
      desc: 'Ulogu vidiš samo ti, publika pogađa na kraju.',
    },
    {
      icon: 'stealHeist',
      title: 'Krađa bodova',
      desc: 'Ulog 30 bod. Ako pogodiš a meta promaši, uzimaš 100.',
    },
    {
      icon: 'hintBulb',
      title: 'Hint + 50/50',
      desc: 'Otključava trag i briše dva kriva odgovora.',
    },
    {
      icon: 'hostCrown',
      title: 'Prenesi domaćina',
      desc: 'Jedan dodir prebacuje vođenje igre drugom igraču.',
    },
  ],
})

function bindRemote(): void {
  document.addEventListener('keydown', (event) => {
    if (themeHandle.isOpen() || guideHandle.isOpen()) return
    const key = event.keyCode || event.which
    if (key === KEY.left || key === KEY.up) {
      event.preventDefault()
      updateSelection(selectedIndex - 1)
    } else if (key === KEY.right || key === KEY.down) {
      event.preventDefault()
      updateSelection(selectedIndex + 1)
    } else if (key === KEY.ok) {
      event.preventDefault()
      openSelected()
    }
  })

  document.addEventListener('mouseover', (event) => {
    const target = event.target
    if (!(target instanceof Element)) return
    const card = target.closest('[data-card-index]')
    if (card === null) return
    const idx = parseInt(card.getAttribute('data-card-index') ?? '', 10)
    if (!Number.isNaN(idx)) updateSelection(idx)
  })
}

renderCards()
setText('hub-host', `${window.location.host}/games`)
bindRemote()
