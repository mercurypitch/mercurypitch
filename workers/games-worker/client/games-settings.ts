// ============================================================
// Games ? overlay Settings panel — language, content pack, remember & collections
// ============================================================
//
// Shown inside the ? overlay ONLY when GAMES_DEV_FEATURES === '1' (dev / LAN).
// Keeps production Croatian-only while letting dev testers switch UI language,
// choose HR or EN content packs, remember their choice, and jump to Collections.

import { escapeHtml } from '../../party-shared/client/dom'
import type { GuideHandle } from '../../party-shared/client/themes'
import { mountGuideOverlay } from '../../party-shared/client/themes'
import type { GamesLocale } from '../src/i18n'
import type { GamesLocalePrefs } from './games-runtime'
import { readGamesPrefs, readGamesRuntime, saveGamesPrefs, } from './games-runtime'
import { guideOptionsFor } from './guide-copy'

export interface GamesSettingsConfig {
  /** Show link to /games/collections (phone & hub, not cluttered on TV). */
  showCollectionsLink: boolean
  /** Current room locale override (if connected to a room). */
  getLocale?: () => GamesLocale
  /** Current room content pack override (if connected to a room). */
  getContentPack?: () => GamesLocale
  /** Whether the user can change room settings (always true on hub/TV, host-only in room). */
  canEdit?: () => boolean
  /** Called when the user changes locale or content pack. */
  onChange: (prefs: GamesLocalePrefs) => void
}

export interface GamesSettingsHandle extends GuideHandle {
  refresh: () => void
}

const SETTINGS_COPY = {
  hr: {
    head: 'Postavke i paketi sadržaja',
    lang: 'Jezik sučelja',
    pack: 'Paket pitanja i tema',
    packHr: 'Hrvatski (HR)',
    packEn: 'Engleski (EN)',
    remember: 'Zapamti na ovom uređaju',
    on: 'Uklj.',
    off: 'Isklj.',
    hostNote:
      'Samo domaćin ili TV može promijeniti jezik i paket sadržaja sobe.',
    collections: 'Moje kolekcije · Uvoz / Izvoz',
  },
  en: {
    head: 'Settings & Content Packs',
    lang: 'Interface language',
    pack: 'Content pack',
    packHr: 'Croatian (HR)',
    packEn: 'International (EN)',
    remember: 'Remember on this device',
    on: 'On',
    off: 'Off',
    hostNote: 'Only the host or TV can change room language & content pack.',
    collections: 'Custom Collections & Import / Export',
  },
} as const

function renderSettingsHtml(
  locale: GamesLocale,
  pack: GamesLocale,
  remember: boolean,
  canEdit: boolean,
  showCollectionsLink: boolean,
): string {
  const c = SETTINGS_COPY[locale]
  const dis = canEdit ? '' : 'disabled'
  const hostNote = canEdit
    ? ''
    : `<p class="mp-set-note">${escapeHtml(c.hostNote)}</p>`
  const colLink = showCollectionsLink
    ? `<div class="mp-set-links"><a class="mp-set-link" href="/games/collections">${escapeHtml(c.collections)}</a></div>`
    : ''
  const remText = remember ? c.on : c.off

  return `
    <div class="mp-set-box" data-mp-settings>
      <div class="mp-set-head">${escapeHtml(c.head)}</div>
      <div class="mp-set-row">
        <span class="mp-set-label">${escapeHtml(c.lang)}</span>
        <div class="mp-set-seg">
          <button type="button" class="mp-set-btn ${locale === 'hr' ? 'is-on' : ''}" data-set-locale="hr" ${dis}>Hrvatski</button>
          <button type="button" class="mp-set-btn ${locale === 'en' ? 'is-on' : ''}" data-set-locale="en" ${dis}>English</button>
        </div>
      </div>
      <div class="mp-set-row">
        <span class="mp-set-label">${escapeHtml(c.pack)}</span>
        <div class="mp-set-seg">
          <button type="button" class="mp-set-btn ${pack === 'hr' ? 'is-on' : ''}" data-set-pack="hr" ${dis}>${escapeHtml(c.packHr)}</button>
          <button type="button" class="mp-set-btn ${pack === 'en' ? 'is-on' : ''}" data-set-pack="en" ${dis}>${escapeHtml(c.packEn)}</button>
        </div>
      </div>
      <div class="mp-set-row">
        <span class="mp-set-label">${escapeHtml(c.remember)}</span>
        <button type="button" class="mp-set-toggle ${remember ? 'is-on' : ''}" data-set-remember="1" aria-pressed="${String(remember)}">
          ${escapeHtml(remText)}
        </button>
      </div>
      ${hostNote}
      ${colLink}
    </div>`
}

export function mountGamesGuideAndSettings(
  triggerBtn: HTMLElement,
  config: GamesSettingsConfig,
): GamesSettingsHandle {
  const { devFeatures } = readGamesRuntime()

  const buildOpts = () => {
    const prefs = readGamesPrefs()
    const locale = devFeatures ? (config.getLocale?.() ?? prefs.locale) : 'hr'
    const pack = devFeatures
      ? (config.getContentPack?.() ?? prefs.contentPack)
      : 'hr'
    if (!devFeatures) return guideOptionsFor('hr')
    const canEdit = config.canEdit?.() ?? true
    return guideOptionsFor(locale, {
      headerHtml: renderSettingsHtml(
        locale,
        pack,
        prefs.remember,
        canEdit,
        config.showCollectionsLink,
      ),
      onMount: (overlayEl) => {
        const box = overlayEl.querySelector('[data-mp-settings]')
        if (box === null) return
        box.addEventListener('click', (event) => {
          const target = event.target
          if (!(target instanceof Element)) return
          const locBtn = target.closest('[data-set-locale]')
          if (locBtn !== null && canEdit) {
            const val = locBtn.getAttribute('data-set-locale')
            if (val === 'hr' || val === 'en') {
              const next = saveGamesPrefs({ locale: val, contentPack: val })
              config.onChange(next)
              handle.setOptions(buildOpts())
            }
            return
          }
          const packBtn = target.closest('[data-set-pack]')
          if (packBtn !== null && canEdit) {
            const val = packBtn.getAttribute('data-set-pack')
            if (val === 'hr' || val === 'en') {
              const next = saveGamesPrefs({ contentPack: val })
              config.onChange(next)
              handle.setOptions(buildOpts())
            }
            return
          }
          const remBtn = target.closest('[data-set-remember]')
          if (remBtn !== null) {
            const cur = readGamesPrefs()
            const next = saveGamesPrefs({
              locale,
              contentPack: pack,
              remember: !cur.remember,
            })
            config.onChange(next)
            handle.setOptions(buildOpts())
          }
        })
      },
    })
  }

  const handle = mountGuideOverlay(triggerBtn, buildOpts())
  return {
    ...handle,
    refresh: () => handle.setOptions(buildOpts()),
  }
}
