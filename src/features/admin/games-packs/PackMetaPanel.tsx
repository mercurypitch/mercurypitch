// ============================================================
// PackMetaPanel — title, slug, locale, schema version, and publish actions
// ============================================================

import type { JSX } from 'solid-js'
import { Show } from 'solid-js'
import type { PartyPackGameId, PartyPackLocale, PartyPackStatus, } from '@/lib/party-game-packs'
import { normalizePackSlug, PARTY_GAME_PACKS_SCHEMA_VERSION, } from '@/lib/party-game-packs'
import styles from '../AdminGamesPage.module.css'

export interface PackMetaValue {
  id: string | null
  gameId: PartyPackGameId
  locale: PartyPackLocale
  title: string
  slug: string
  slugManuallyEdited: boolean
  description: string
  schemaVersion: number
  status: PartyPackStatus
  revision: number
  itemCount: number
}

export interface PackMetaPanelProps {
  meta: PackMetaValue
  dirty: boolean
  saving: boolean
  onTitleChange: (title: string, autoSlug: string) => void
  onSlugChange: (slug: string) => void
  onDescriptionChange: (description: string) => void
  onLocaleChange: (locale: PartyPackLocale) => void
  onSchemaVersionChange: (version: number) => void
  onSave: () => void
  onPublishToggle: (publish: boolean) => void
  onExport: () => void
  onDelete: () => void
}

function saveLabel(saving: boolean, dirty: boolean): string {
  if (saving) return 'Saving...'
  return dirty ? 'Save changes' : 'Saved'
}

export function PackMetaPanel(props: PackMetaPanelProps): JSX.Element {
  return (
    <div class={styles.panel}>
      <div class={styles.panelHead}>
        <div class={styles.panelTitleRow}>
          <h3>
            {props.meta.gameId === 'quiz'
              ? 'Kviz na Eks pack'
              : 'Bez Filtera pack'}
          </h3>
          <span class={styles.statusPill} data-status={props.meta.status}>
            {props.meta.id === null ? 'unsaved draft' : props.meta.status}
          </span>
          <Show when={props.meta.revision > 0}>
            <span class={styles.schemaBadge}>rev {props.meta.revision}</span>
          </Show>
        </div>

        <div class={styles.actionRow}>
          <button
            type="button"
            class={styles.primaryButton}
            disabled={props.saving}
            onClick={() => props.onSave()}
          >
            {saveLabel(props.saving, props.dirty)}
          </button>
          <Show
            when={props.meta.status === 'published'}
            fallback={
              <button
                type="button"
                class={styles.publishButton}
                disabled={props.saving || props.meta.itemCount === 0}
                onClick={() => props.onPublishToggle(true)}
              >
                Publish live
              </button>
            }
          >
            <button
              type="button"
              class={styles.secondaryButton}
              disabled={props.saving}
              onClick={() => props.onPublishToggle(false)}
            >
              Move to draft
            </button>
          </Show>
          <button
            type="button"
            class={styles.secondaryButton}
            onClick={() => props.onExport()}
          >
            Export JSON
          </button>
          <button
            type="button"
            class={styles.dangerButton}
            disabled={props.saving}
            onClick={() => props.onDelete()}
          >
            Delete
          </button>
        </div>
      </div>

      <div class={styles.metaGrid}>
        <div class={styles.field}>
          <label for="admin-pack-title">Pack title</label>
          <input
            id="admin-pack-title"
            type="text"
            maxlength={80}
            value={props.meta.title}
            onInput={(e) => {
              const nextTitle = e.currentTarget.value
              props.onTitleChange(nextTitle, normalizePackSlug(nextTitle))
            }}
          />
        </div>
        <div class={styles.field}>
          <label for="admin-pack-slug">Unique slug</label>
          <input
            id="admin-pack-slug"
            type="text"
            maxlength={64}
            value={props.meta.slug}
            onInput={(e) => props.onSlugChange(e.currentTarget.value)}
          />
        </div>
      </div>

      <div class={styles.metaRowCompact}>
        <div class={styles.field}>
          <label for="admin-pack-desc">Description</label>
          <input
            id="admin-pack-desc"
            type="text"
            maxlength={240}
            value={props.meta.description}
            placeholder="Short note about this pack"
            onInput={(e) => props.onDescriptionChange(e.currentTarget.value)}
          />
        </div>
        <div class={styles.field}>
          <label for="admin-pack-locale">Locale</label>
          <select
            id="admin-pack-locale"
            value={props.meta.locale}
            onChange={(e) =>
              props.onLocaleChange(e.currentTarget.value === 'en' ? 'en' : 'hr')
            }
          >
            <option value="hr">HR</option>
            <option value="en">EN</option>
          </select>
        </div>
        <div class={styles.field}>
          <label for="admin-pack-version">Schema v</label>
          <input
            id="admin-pack-version"
            type="number"
            min={1}
            max={PARTY_GAME_PACKS_SCHEMA_VERSION}
            value={props.meta.schemaVersion}
            onInput={(e) => {
              const n = Math.max(
                1,
                Math.min(
                  PARTY_GAME_PACKS_SCHEMA_VERSION,
                  Math.round(Number(e.currentTarget.value) || 1),
                ),
              )
              props.onSchemaVersionChange(n)
            }}
          />
        </div>
      </div>
    </div>
  )
}
