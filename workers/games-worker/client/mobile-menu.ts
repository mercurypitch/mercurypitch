// ============================================================
// Mobile frosted top-down menu (<= 720px) for /games & /games/collections
// ============================================================
//
// Replaces crowded multi-pill headers on narrow phones with one crisp menu
// button that drops down a blurred, translucent sheet from the top with all
// navigation links, live 4-theme switcher, and Guide/Settings shortcut.

import { escapeHtml } from '../../party-shared/client/dom'
import { applyPartyTheme, currentPartyTheme, } from '../../party-shared/client/themes'
import { PARTY_THEMES } from '../../party-shared/src/themes'
import type { GamesLocale } from '../src/i18n'

export type MobileMenuIcon = 'phone' | 'collections' | 'games' | 'guide'

export interface MobileMenuItem {
  id: string
  icon: MobileMenuIcon
  label: string
  sub?: string
  href?: string
  emphasis?: boolean
  onSelect?: () => void
}

export interface MobileMenuOptions {
  sectionTitle: string
  locale: GamesLocale
  items: readonly MobileMenuItem[]
}

export interface MobileMenuHandle {
  close: () => void
  isOpen: () => boolean
  update: (next: MobileMenuOptions) => void
}

const MENU_ICONS: Record<MobileMenuIcon, string> = {
  phone:
    '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="2.5"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>',
  collections:
    '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 3 7.5 12 12l9-4.5L12 3Z"/><path d="m3 12 9 4.5 9-4.5"/><path d="m3 16.5 9 4.5 9-4.5"/></svg>',
  games:
    '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2"/></svg>',
  guide:
    '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.2a2.6 2.6 0 0 1 5 .9c0 1.8-2.5 2.1-2.5 3.6"/><circle cx="12" cy="16.8" r="0.8" fill="currentColor" stroke="none"/></svg>',
}

const BURGER_SVG =
  '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>'

const CLOSE_SVG =
  '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>'

function renderMenuItemHtml(item: MobileMenuItem): string {
  const cls = item.emphasis ? 'mp-mob-row is-emphasis' : 'mp-mob-row'
  const subHtml =
    item.sub !== undefined && item.sub !== ''
      ? `<span class="mp-mob-sub">${escapeHtml(item.sub)}</span>`
      : ''
  const inner = `
    <span class="mp-mob-ic">${MENU_ICONS[item.icon]}</span>
    <span class="mp-mob-meta">
      <strong>${escapeHtml(item.label)}</strong>
      ${subHtml}
    </span>
    <span class="mp-mob-chev" aria-hidden="true">&#8250;</span>`
  if (item.href !== undefined) {
    return `<a class="${cls}" href="${escapeHtml(item.href)}" data-mob-item="${escapeHtml(item.id)}">${inner}</a>`
  }
  return `<button type="button" class="${cls}" data-mob-item="${escapeHtml(item.id)}">${inner}</button>`
}

function renderThemesHtml(locale: GamesLocale): string {
  const active = currentPartyTheme()
  const label = locale === 'en' ? 'Theme' : 'Tema'
  const pills = PARTY_THEMES.map((t) => {
    const on = t.id === active
    return `
      <button type="button" class="mp-mob-theme-btn ${on ? 'is-on' : ''}" data-mob-theme="${t.id}" aria-pressed="${String(on)}">
        <span class="mp-mob-orb" style="background:${t.swatchBg}">
          <i style="background:${t.dotA}"></i>
          <i style="background:${t.dotB}"></i>
        </span>
        <span>${escapeHtml(t.name)}</span>
      </button>`
  }).join('')
  return `
    <div class="mp-mob-section">
      <div class="mp-mob-label">${escapeHtml(label)}</div>
      <div class="mp-mob-themes">${pills}</div>
    </div>`
}

export function mountMobileMenu(
  triggerBtn: HTMLElement,
  initial: MobileMenuOptions,
): MobileMenuHandle {
  let current = initial
  triggerBtn.innerHTML = BURGER_SVG
  triggerBtn.setAttribute('aria-haspopup', 'dialog')
  triggerBtn.setAttribute('aria-expanded', 'false')

  const backdrop = document.createElement('div')
  backdrop.className = 'mp-mob-backdrop'
  backdrop.hidden = true
  document.body.appendChild(backdrop)

  const render = (): void => {
    const en = current.locale === 'en'
    triggerBtn.setAttribute('aria-label', en ? 'Menu' : 'Izbornik')
    const closeLabel = en ? 'Close menu' : 'Zatvori izbornik'
    const rows = current.items.map(renderMenuItemHtml).join('')
    backdrop.innerHTML = `
      <nav class="mp-mob-sheet" role="dialog" aria-modal="true" aria-label="${escapeHtml(en ? 'Menu' : 'Izbornik')}">
        <div class="mp-mob-head">
          <span class="mp-mob-title">${escapeHtml(current.sectionTitle)}</span>
          <button type="button" class="mp-icon-btn is-round mp-mob-close" data-mob-close="1" aria-label="${escapeHtml(closeLabel)}">${CLOSE_SVG}</button>
        </div>
        <div class="mp-mob-list">${rows}</div>
        ${renderThemesHtml(current.locale)}
      </nav>`
  }

  const close = (): void => {
    backdrop.hidden = true
    triggerBtn.setAttribute('aria-expanded', 'false')
    triggerBtn.classList.remove('is-open')
  }

  const open = (): void => {
    render()
    backdrop.hidden = false
    triggerBtn.setAttribute('aria-expanded', 'true')
    triggerBtn.classList.add('is-open')
  }

  triggerBtn.addEventListener('click', (event) => {
    event.stopPropagation()
    if (backdrop.hidden) open()
    else close()
  })

  backdrop.addEventListener('click', (event) => {
    const target = event.target
    if (target === backdrop) {
      close()
      return
    }
    if (!(target instanceof Element)) return
    if (target.closest('[data-mob-close]') !== null) {
      close()
      return
    }
    const themeBtn = target.closest('[data-mob-theme]')
    if (themeBtn !== null) {
      const picked = themeBtn.getAttribute('data-mob-theme')
      if (picked !== null) {
        applyPartyTheme(picked as Parameters<typeof applyPartyTheme>[0], true)
        render()
      }
      return
    }
    const itemEl = target.closest('[data-mob-item]')
    if (itemEl === null) return
    const id = itemEl.getAttribute('data-mob-item')
    const found = current.items.find((it) => it.id === id)
    if (found?.onSelect !== undefined) {
      close()
      found.onSelect()
    }
  })

  document.addEventListener('keydown', (event) => {
    if ((event.key === 'Escape' || event.keyCode === 27) && !backdrop.hidden) {
      event.preventDefault()
      close()
    }
  })

  window.addEventListener('resize', () => {
    if (!backdrop.hidden && window.innerWidth > 720) close()
  })

  render()

  return {
    close,
    isOpen: () => !backdrop.hidden,
    update: (next) => {
      current = next
      if (!backdrop.hidden) render()
      else
        triggerBtn.setAttribute(
          'aria-label',
          next.locale === 'en' ? 'Menu' : 'Izbornik',
        )
    },
  }
}
