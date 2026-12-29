// ============================================================
// Party shared theme switcher, viewport-clamped tooltips & ? guide overlay
// ============================================================
//
// Chrome 53 / Safari 12 safe (no gap, no inset, no replaceChildren).
// Reusable across Party Games (/games, /games/tv, /G/<code>) and Karaoke Party.

import type { PartyThemeId } from '../src/themes'
import { DEFAULT_PARTY_THEME, isPartyThemeId, PARTY_THEMES, partyThemeMeta, } from '../src/themes'
import { escapeHtml, store } from './dom'
import type { PartyIconName } from './icons'
import { partyIconSvg } from './icons'

export const PARTY_THEME_STORAGE_KEY = 'mp-party-theme'

let activeTheme: PartyThemeId = DEFAULT_PARTY_THEME
const themeListeners: ((theme: PartyThemeId) => void)[] = []
const closeOverlays: (() => void)[] = []

function closeOtherOverlays(except?: () => void): void {
  for (let i = 0; i < closeOverlays.length; i += 1) {
    const fn = closeOverlays[i]
    if (fn !== undefined && fn !== except) fn()
  }
}

export function readSavedTheme(): PartyThemeId {
  const saved = store.get(PARTY_THEME_STORAGE_KEY)
  return isPartyThemeId(saved) ? saved : DEFAULT_PARTY_THEME
}

export function currentPartyTheme(): PartyThemeId {
  return activeTheme
}

export function applyPartyTheme(
  theme: PartyThemeId,
  persist = true,
): PartyThemeId {
  const valid = isPartyThemeId(theme) ? theme : DEFAULT_PARTY_THEME
  activeTheme = valid
  document.documentElement.setAttribute('data-theme', valid)
  if (persist) store.set(PARTY_THEME_STORAGE_KEY, valid)
  const meta = partyThemeMeta(valid)
  const tag = document.querySelector('meta[name="theme-color"]')
  if (tag !== null) tag.setAttribute('content', meta.metaColor)
  for (let i = 0; i < themeListeners.length; i += 1) {
    const fn = themeListeners[i]
    if (fn !== undefined) fn(valid)
  }
  return valid
}

export function initPartyTheme(): PartyThemeId {
  return applyPartyTheme(readSavedTheme(), false)
}

export function cyclePartyTheme(persist = true): PartyThemeId {
  const idx = PARTY_THEMES.findIndex((t) => t.id === activeTheme)
  const next = PARTY_THEMES[(idx + 1) % PARTY_THEMES.length]
  return applyPartyTheme(next?.id ?? DEFAULT_PARTY_THEME, persist)
}

function renderAnchorDots(theme: PartyThemeId): string {
  const m = partyThemeMeta(theme)
  return `<span class="mp-theme-dots"><i style="background:${m.swatchBg}"></i><i style="background:${m.dotA}"></i><i style="background:${m.dotB}"></i></span>`
}

export interface ThemeSwitcherHandle {
  close: () => void
  isOpen: () => boolean
}

/**
 * Mounts a minimal swatch+name theme popover attached to `anchorBtn`.
 * Shows ONLY a large color-scheme icon, theme name, and selection border.
 */
export function mountThemeSwitcher(
  anchorBtn: HTMLElement,
  onSelect?: (theme: PartyThemeId) => void,
): ThemeSwitcherHandle {
  const popover = document.createElement('div')
  popover.className = 'mp-theme-pop'
  popover.setAttribute('role', 'menu')
  popover.hidden = true

  const rawLabel = anchorBtn.getAttribute('aria-label')
  const ariaLabel = rawLabel !== null && rawLabel !== '' ? rawLabel : 'Tema'

  const renderItems = (current: PartyThemeId): void => {
    anchorBtn.innerHTML = renderAnchorDots(current)
    anchorBtn.setAttribute('aria-label', ariaLabel)
    popover.innerHTML = PARTY_THEMES.map((t) => {
      const activeCls = t.id === current ? 'is-active' : ''
      return `
        <button type="button" class="mp-theme-opt ${activeCls}" role="menuitemradio" aria-checked="${t.id === current ? 'true' : 'false'}" data-mp-theme="${t.id}">
          <span class="mp-theme-orb" style="background:${t.swatchBg}">
            <i class="mp-theme-orb-a" style="background:${t.dotA}"></i>
            <i class="mp-theme-orb-b" style="background:${t.dotB}"></i>
          </span>
          <span class="mp-theme-name">${escapeHtml(t.name)}</span>
        </button>`
    }).join('')
  }

  document.body.appendChild(popover)
  renderItems(activeTheme)
  themeListeners.push(renderItems)

  const position = (): void => {
    const rect = anchorBtn.getBoundingClientRect()
    popover.style.top = '0px'
    popover.style.left = '0px'
    const pw = popover.offsetWidth || 236
    const ph = popover.offsetHeight || 220
    const vw = window.innerWidth
    const vh = window.innerHeight
    let left = rect.right - pw
    if (left < 12) left = 12
    if (left + pw > vw - 12) left = Math.max(12, vw - pw - 12)
    let top = rect.bottom + 10
    if (top + ph > vh - 12) {
      top = Math.max(12, rect.top - ph - 10)
    }
    popover.style.left = `${Math.round(left)}px`
    popover.style.top = `${Math.round(top)}px`
  }

  const close = (): void => {
    popover.hidden = true
    anchorBtn.classList.remove('is-open')
    anchorBtn.setAttribute('aria-expanded', 'false')
  }
  closeOverlays.push(close)

  const toggle = (): void => {
    if (!popover.hidden) {
      close()
      return
    }
    closeOtherOverlays(close)
    popover.hidden = false
    anchorBtn.classList.add('is-open')
    anchorBtn.setAttribute('aria-expanded', 'true')
    position()
  }

  anchorBtn.setAttribute('aria-haspopup', 'menu')
  anchorBtn.setAttribute('aria-expanded', 'false')
  anchorBtn.addEventListener('click', (e) => {
    e.stopPropagation()
    toggle()
  })

  popover.addEventListener('click', (e) => {
    const target = e.target
    if (!(target instanceof Element)) return
    const btn = target.closest('[data-mp-theme]')
    if (btn === null) return
    const picked = btn.getAttribute('data-mp-theme')
    if (isPartyThemeId(picked)) {
      applyPartyTheme(picked, true)
      if (onSelect !== undefined) onSelect(picked)
    }
    close()
  })

  document.addEventListener('click', (e) => {
    if (popover.hidden) return
    const target = e.target
    if (
      target instanceof Node &&
      !popover.contains(target) &&
      !anchorBtn.contains(target)
    ) {
      close()
    }
  })

  document.addEventListener('keydown', (e) => {
    const k = e.keyCode || e.which
    if (
      (e.key === 'Escape' ||
        k === 27 ||
        k === 10009 ||
        k === 403 ||
        k === 48) &&
      !popover.hidden
    ) {
      e.preventDefault()
      close()
    }
  })

  window.addEventListener('resize', () => {
    if (!popover.hidden) position()
  })

  return {
    close,
    isOpen: () => !popover.hidden,
  }
}

export interface GuideLegendItem {
  icon: PartyIconName
  title: string
  desc: string
}

export interface GuideOptions {
  title?: string
  closeLabel?: string
  ariaLabel?: string
  headerHtml?: string
  settingsHtml?: string
  infoTabLabel?: string
  settingsTabLabel?: string
  rules: readonly string[]
  icons: readonly GuideLegendItem[]
  onMount?: (overlayEl: HTMLElement) => void
}

export interface GuideHandle {
  close: () => void
  toggle: () => void
  isOpen: () => boolean
  setOptions: (next: GuideOptions) => void
}

function buildGuideTabsHtml(
  current: GuideOptions,
  title: string,
): { hasTabs: boolean; tabsHtml: string; settingsPaneHtml: string } {
  const hasTabs =
    current.settingsHtml !== undefined && current.settingsHtml !== ''
  if (!hasTabs) return { hasTabs: false, tabsHtml: '', settingsPaneHtml: '' }
  const infoLabel = current.infoTabLabel ?? 'Informacije'
  const settingsLabel = current.settingsTabLabel ?? 'Postavke'
  const tabsHtml = `<div class="mp-guide-tabs" role="tablist" aria-label="${escapeHtml(title)}">
    <button type="button" class="mp-guide-tab" role="tab" data-mp-guide-tab="info" aria-selected="true">${escapeHtml(infoLabel)}</button>
    <button type="button" class="mp-guide-tab" role="tab" data-mp-guide-tab="settings" aria-selected="false">${escapeHtml(settingsLabel)}</button>
  </div>`
  const settingsPaneHtml = `<div class="mp-guide-pane" role="tabpanel" data-mp-guide-pane="settings" hidden>${current.settingsHtml}</div>`
  return { hasTabs: true, tabsHtml, settingsPaneHtml }
}

/**
 * Mounts a clean frosted `?` Quick Guide overlay (human-written rules + icons,
 * plus an optional sleek Settings tab when `settingsHtml` is provided).
 */
export function mountGuideOverlay(
  triggerBtn: HTMLElement,
  opts: GuideOptions,
): GuideHandle {
  triggerBtn.innerHTML = partyIconSvg('guideQ', 'mp-ic')

  const overlay = document.createElement('div')
  overlay.className = 'mp-guide-backdrop'
  overlay.hidden = true

  let activeTab: 'info' | 'settings' = 'info'
  let currentOpts = opts

  const applyTabState = (): void => {
    const hasTabs =
      currentOpts.settingsHtml !== undefined && currentOpts.settingsHtml !== ''
    const shown: 'info' | 'settings' = hasTabs ? activeTab : 'info'
    const tabs = overlay.querySelectorAll<HTMLElement>('[data-mp-guide-tab]')
    for (let i = 0; i < tabs.length; i += 1) {
      const btn = tabs[i]
      if (btn === undefined) continue
      const isOn = btn.getAttribute('data-mp-guide-tab') === shown
      btn.classList.toggle('is-on', isOn)
      btn.setAttribute('aria-selected', isOn ? 'true' : 'false')
      btn.tabIndex = isOn ? 0 : -1
    }
    const infoPane = overlay.querySelector<HTMLElement>(
      '[data-mp-guide-pane="info"]',
    )
    const setPane = overlay.querySelector<HTMLElement>(
      '[data-mp-guide-pane="settings"]',
    )
    if (infoPane !== null) infoPane.hidden = shown !== 'info'
    if (setPane !== null) setPane.hidden = shown !== 'settings'
  }

  const renderContent = (current: GuideOptions): void => {
    currentOpts = current
    const title = current.title ?? 'Kako se igra'
    const closeLabel = current.closeLabel ?? 'Zatvori'
    triggerBtn.setAttribute('aria-label', current.ariaLabel ?? 'Vodič i ikone')

    const rulesHtml = current.rules
      .map(
        (line, i) => `
      <div class="mp-guide-rule">
        <span class="mp-guide-num">${i + 1}</span>
        <span>${escapeHtml(line)}</span>
      </div>`,
      )
      .join('')

    const iconsHtml = current.icons
      .map(
        (item) => `
      <div class="mp-guide-item">
        <span class="mp-guide-orb">${partyIconSvg(item.icon, 'mp-ic')}</span>
        <span class="mp-guide-meta">
          <strong>${escapeHtml(item.title)}</strong>
          <span>${escapeHtml(item.desc)}</span>
        </span>
      </div>`,
      )
      .join('')

    const { hasTabs, tabsHtml, settingsPaneHtml } = buildGuideTabsHtml(
      current,
      title,
    )
    if (!hasTabs) activeTab = 'info'

    overlay.innerHTML = `
    <div class="mp-guide-sheet" role="dialog" aria-modal="true" aria-label="${escapeHtml(title)}">
      <div class="mp-guide-top">
        <div class="mp-guide-head">
          <h2>${escapeHtml(title)}</h2>
          <button type="button" class="mp-guide-close" data-mp-guide-close>${escapeHtml(closeLabel)}</button>
        </div>
        ${tabsHtml}
      </div>
      <div class="mp-guide-body">
        <div class="mp-guide-pane" role="tabpanel" data-mp-guide-pane="info">
          ${current.headerHtml ?? ''}
          <div class="mp-guide-rules">${rulesHtml}</div>
          <div class="mp-guide-icons">${iconsHtml}</div>
        </div>
        ${settingsPaneHtml}
      </div>
    </div>`

    applyTabState()
    if (current.onMount !== undefined) current.onMount(overlay)
  }

  renderContent(opts)
  document.body.appendChild(overlay)

  const close = (): void => {
    overlay.hidden = true
    triggerBtn.classList.remove('is-open')
  }
  closeOverlays.push(close)

  const toggle = (): void => {
    if (!overlay.hidden) {
      close()
      return
    }
    closeOtherOverlays(close)
    activeTab = 'info'
    applyTabState()
    overlay.hidden = false
    const body = overlay.querySelector<HTMLElement>('.mp-guide-body')
    if (body !== null) body.scrollTop = 0
    triggerBtn.classList.add('is-open')
  }

  triggerBtn.addEventListener('click', (e) => {
    e.stopPropagation()
    toggle()
  })

  overlay.addEventListener('click', (e) => {
    const target = e.target
    if (target === overlay) {
      close()
      return
    }
    if (!(target instanceof Element)) return
    const tabBtn = target.closest('[data-mp-guide-tab]')
    if (tabBtn !== null) {
      const next = tabBtn.getAttribute('data-mp-guide-tab')
      if (next === 'info' || next === 'settings') {
        activeTab = next
        applyTabState()
        const body = overlay.querySelector<HTMLElement>('.mp-guide-body')
        if (body !== null) body.scrollTop = 0
      }
      return
    }
    if (target.closest('[data-mp-guide-close]') !== null) {
      close()
    }
  })

  document.addEventListener('keydown', (e) => {
    const k = e.keyCode || e.which
    if (
      (e.key === 'Escape' ||
        k === 27 ||
        k === 10009 ||
        k === 403 ||
        k === 48) &&
      !overlay.hidden
    ) {
      e.preventDefault()
      close()
    }
  })

  return {
    close,
    toggle,
    isOpen: () => !overlay.hidden,
    setOptions: (next) => renderContent(next),
  }
}

let tipBound = false

/**
 * Binds viewport-clamped tap-to-explain tooltips to any element carrying
 * `data-tip-title` and `data-tip-body`. Flips above trigger near the bottom
 * edge and clamps horizontally so it never clips off screen.
 */
export function bindTapTooltips(): void {
  if (tipBound) return
  tipBound = true

  const tip = document.createElement('div')
  tip.id = 'mp-tap-tip'
  tip.className = 'mp-tap-tip'
  tip.setAttribute('role', 'tooltip')
  tip.hidden = true
  document.body.appendChild(tip)

  let hideTimer = 0
  let currentEl: Element | null = null
  let shownAt = 0
  let shownScrollY = 0

  const hide = (): void => {
    window.clearTimeout(hideTimer)
    tip.hidden = true
    tip.classList.remove('is-on')
    currentEl = null
  }

  const show = (el: Element): void => {
    const title = el.getAttribute('data-tip-title')
    const body = el.getAttribute('data-tip-body') ?? ''
    if (title === null || title === '') return
    if (currentEl === el && !tip.hidden) {
      hide()
      return
    }
    currentEl = el
    tip.innerHTML = `<strong>${escapeHtml(title)}</strong>${body !== '' ? `<span>${escapeHtml(body)}</span>` : ''}`
    tip.hidden = false
    tip.style.left = '0px'
    tip.style.top = '0px'

    const rect = el.getBoundingClientRect()
    const tw = tip.offsetWidth || 240
    const th = tip.offsetHeight || 64
    const vw = window.innerWidth
    const vh = window.innerHeight
    const pad = 12

    let left = rect.left + rect.width / 2 - tw / 2
    if (left < pad) left = pad
    if (left + tw > vw - pad) left = Math.max(pad, vw - tw - pad)

    let top = rect.bottom + 10
    if (top + th > vh - pad) {
      top = Math.max(pad, rect.top - th - 10)
    }

    tip.style.left = `${Math.round(left)}px`
    tip.style.top = `${Math.round(top)}px`
    tip.classList.add('is-on')
    shownAt = Date.now()
    shownScrollY = window.scrollY
    window.clearTimeout(hideTimer)
    hideTimer = window.setTimeout(hide, 3800)
  }

  document.addEventListener('click', (e) => {
    const target = e.target
    if (!(target instanceof Element)) return
    const trigger = target.closest('[data-tip-title]')
    if (trigger !== null) {
      show(trigger)
      return
    }
    if (!tip.hidden && !tip.contains(target)) {
      hide()
    }
  })

  document.addEventListener('keydown', (e) => {
    if ((e.key === 'Escape' || e.keyCode === 27) && !tip.hidden) hide()
  })

  window.addEventListener(
    'scroll',
    () => {
      if (tip.hidden) return
      if (Date.now() - shownAt < 250) return
      if (Math.abs(window.scrollY - shownScrollY) < 12) return
      hide()
    },
    true,
  )
  window.addEventListener('resize', hide)
}
