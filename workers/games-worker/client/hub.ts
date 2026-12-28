// ============================================================
// /games Hub controller — illustrated game cards with TV remote + pointer support
// ============================================================

import { byId, escapeHtml, setText } from '../../party-shared/client/dom'
import { checkTypeface, KEY } from '../../party-shared/client/tv-device'
import { HUB_GAMES } from '../games/registry'

let selectedIndex = 0

function renderCards(): void {
  const container = byId('game-cards')
  container.innerHTML = HUB_GAMES.map((game, index) => {
    const statusClass = game.status === 'live' ? 'is-live' : ''
    const selectedClass = index === selectedIndex ? 'is-selected' : ''
    return `
      <a class="game-card ${statusClass} ${selectedClass}"
         href="${escapeHtml(game.href)}"
         role="listitem"
         data-card-index="${index}">
        <div class="card-art">
          <span class="card-badge">${escapeHtml(game.badge)}</span>
          <img src="${escapeHtml(game.image)}" alt="${escapeHtml(game.title)}" />
        </div>
        <div class="card-body">
          <h2 class="card-name">${escapeHtml(game.title)}</h2>
          <div class="card-meta">
            <span class="card-pill">${escapeHtml(game.playersLabel)}</span>
            <span class="card-pill">${escapeHtml(game.durationLabel)}</span>
          </div>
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

function bindRemote(): void {
  document.addEventListener('keydown', (event) => {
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

checkTypeface()
renderCards()
setText('hub-host', `${window.location.host}/games`)
bindRemote()
