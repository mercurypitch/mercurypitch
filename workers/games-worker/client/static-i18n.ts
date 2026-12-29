// ============================================================
// Static HTML i18n hydration for /games hub, TV stage, and join pages
// ============================================================

import type { GamesLocale } from '../src/i18n'
import { copyForLocale } from '../src/i18n'

function setSelText(selector: string, text: string): void {
  const el = document.querySelector(selector)
  if (el !== null) el.textContent = text
}

function setSelAttr(selector: string, attr: string, value: string): void {
  const el = document.querySelector(selector)
  if (el !== null) el.setAttribute(attr, value)
}

export function applyHubStaticLocale(
  locale: GamesLocale,
  devFeatures: boolean,
): void {
  const copy = copyForLocale(locale)
  const en = locale === 'en'
  document.documentElement.lang = locale
  document.title = `${copy.brandSub} · MercuryPitch`
  setSelText('.brand-sub', copy.brandSub)
  setSelText('.hub-title', copy.hubTitle)
  const joinSpan = document.getElementById('hub-join-label')
  if (joinSpan !== null) joinSpan.textContent = copy.joinCta
  const colLink = document.getElementById('hub-collections-link')
  if (colLink !== null) {
    colLink.hidden = !devFeatures
    const label = colLink.querySelector('span')
    if (label !== null) {
      label.textContent = en ? 'My Collections' : 'Moje kolekcije'
    }
  }
  setSelAttr('#btn-theme', 'aria-label', en ? 'Theme' : 'Tema')
  setSelAttr(
    '#btn-guide',
    'aria-label',
    en ? 'Guide and settings' : 'Vodič i postavke',
  )
  setSelText('#hub-remote-label', en ? 'Remote:' : 'Daljinski:')
  setSelText('#hub-remote-pick', en ? 'pick ·' : 'odabir ·')
  setSelText('#hub-remote-go', en ? 'start' : 'pokreni')
}

export function applyTvStaticLocale(locale: GamesLocale): void {
  const copy = copyForLocale(locale)
  const en = locale === 'en'
  document.documentElement.lang = locale
  document.title = `${copy.brandSub} TV · MercuryPitch`
  setSelText('#phone-card h1', copy.phoneOnTvTitle)
  setSelText('.phone-card-join', copy.phoneJoinLink)
  setSelText('#phone-card-go', copy.phoneUseAsTv)
  setSelText('#tv-join span', en ? 'Join' : 'Uđi')
  setSelAttr('#tv-join', 'aria-label', copy.joinCta)
  setSelAttr('#btn-theme', 'aria-label', en ? 'Theme' : 'Tema')
  setSelAttr(
    '#btn-guide',
    'aria-label',
    en ? 'Guide and settings' : 'Vodič i postavke',
  )
  setSelText(
    '#view-loading .loading-text',
    en ? 'Starting room...' : 'Pokrećemo sobu...',
  )
  const joinAlt = document.querySelector('.join-alt')
  const joinHost = document.getElementById('join-host')
  if (joinAlt !== null && joinHost !== null) {
    const hostText = joinHost.textContent ?? ''
    joinAlt.innerHTML = `${en ? 'or open' : 'ili otvori'} <strong id="join-host"></strong>`
    const nextHost = document.getElementById('join-host')
    if (nextHost !== null) nextHost.textContent = hostText
  }
  setSelText('#view-moved h1', copy.movedTab)
  setSelText('#view-moved [data-action="ok"]', copy.bringBack)
  setSelText('#view-ended h1', copy.partyOver)
  setSelText('#view-ended [data-action="new"]', en ? 'New room' : 'Nova soba')
  setSelText('#view-ended .ghost-btn', copy.backToGames)
  setSelText('#view-error h1', copy.serverDown)
  setSelText(
    '#view-error .muted',
    en ? 'Retrying. Is the TV online?' : 'Pokušavamo opet. Je li TV na mreži?',
  )
  setSelText('#btn-host-qr-label', copy.hostCode)
  setSelText('[data-action="hub"]', copy.backToGames)
  setSelText('#switch-fresh', en ? 'New empty room' : 'Nova prazna soba')
}

export function applyGuestStaticLocale(locale: GamesLocale): void {
  const copy = copyForLocale(locale)
  const en = locale === 'en'
  document.documentElement.lang = locale
  document.title = `${copy.joinTitle} · MercuryPitch`
  setSelAttr('#open-tv', 'aria-label', en ? 'Open TV view' : 'Otvori TV prikaz')
  setSelAttr('#btn-theme', 'aria-label', en ? 'Theme' : 'Tema')
  setSelAttr(
    '#btn-guide',
    'aria-label',
    en ? 'Guide and settings' : 'Vodič i postavke',
  )
  setSelText('#screen-join h1', copy.joinTitle)
  setSelAttr('#join-code', 'placeholder', copy.codePlaceholder)
  setSelAttr('#join-code', 'aria-label', copy.codePlaceholder)
  setSelText('#join-form button[type="submit"]', copy.joinButton)
  setSelText('#scan-qr span', en ? 'Scan QR code' : 'Skeniraj QR kod')
  const ownHint = document.querySelector('.own-hint')
  const tvAddr = document.getElementById('tv-address')
  if (ownHint !== null && tvAddr !== null) {
    const addrText = tvAddr.textContent ?? ''
    ownHint.innerHTML = en
      ? 'No room yet? Open <strong id="tv-address"></strong> on your TV.'
      : 'Nemaš sobu? Otvori <strong id="tv-address"></strong> na TV-u.'
    const nextAddr = document.getElementById('tv-address')
    if (nextAddr !== null) nextAddr.textContent = addrText
  }
  setSelText('#screen-name h1', copy.yourNamePrompt)
  setSelAttr('#name-input', 'placeholder', copy.yourNamePlaceholder)
  setSelAttr('#name-input', 'aria-label', copy.yourNamePlaceholder)
  setSelText('#name-form button[type="submit"]', copy.nextButton)
  setSelText('#btn-rename', copy.changeName)
  setSelText('#btn-switch-game', copy.switchGame)
  setSelText('#btn-end', copy.endSession)
  setSelText('#gone-title', copy.partyOver)
  setSelText(
    '#screen-gone .btn-link',
    en ? 'Join a new room' : 'Uđi u novu sobu',
  )
  const brandGame = document.getElementById('brand-game')
  if (
    brandGame !== null &&
    (brandGame.textContent === 'Party Igre' ||
      brandGame.textContent === 'Party Games')
  ) {
    brandGame.textContent = copy.brandSub
  }
}
