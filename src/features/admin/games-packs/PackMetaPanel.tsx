// ============================================================
// PackMetaPanel — Editorial LineForm metadata header & publish actions
// ============================================================

import type { JSX } from 'solid-js'
import { createEffect, createSignal, on, Show } from 'solid-js'
import type { PartyPackGameId, PartyPackLocale, PartyPackStatus, } from '@/lib/party-game-packs'
import { normalizePackSlug, PARTY_GAME_PACKS_SCHEMA_VERSION, PARTY_PACK_TEXT_LIMITS, } from '@/lib/party-game-packs'
import styles from '../AdminGamesPage.module.css'
import { ErrorGlyph, focusFieldById, handleRadioKeyDown } from './LineFormLine'
import lf from './LineFormLine.module.css'

const LOCALES: readonly PartyPackLocale[] = ['hr', 'en']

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
  draftKey: number
  meta: PackMetaValue
  dirty: boolean
  saving: boolean
  titleError?: string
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
  const [notesOpen, setNotesOpen] = createSignal(false)

  createEffect(
    on(
      () => props.draftKey,
      () => {
        setNotesOpen(props.meta.description.trim() !== '')
      },
    ),
  )

  const showNotes = (): boolean =>
    notesOpen() || props.meta.description.trim() !== ''

  const hasTitleError = (): boolean =>
    props.titleError !== undefined && props.titleError !== ''

  const pickLocale = (next: PartyPackLocale): void => {
    if (props.meta.locale !== next) props.onLocaleChange(next)
  }

  return (
    <div
      class={styles.metaHeader}
      classList={{
        [styles.metaHeaderWrong]: hasTitleError(),
      }}
    >
      <div class={styles.metaEyebrow}>
        <h3 class={styles.metaGameTag}>
          {props.meta.gameId === 'quiz' ? 'Kviz na Eks' : 'Bez Filtera'}
        </h3>
        <span class={styles.statusPill} data-status={props.meta.status}>
          {props.meta.id === null ? 'unsaved draft' : props.meta.status}
        </span>
        <Show when={props.meta.revision > 0}>
          <span class={styles.schemaBadge}>rev {props.meta.revision}</span>
        </Show>
      </div>

      <div class={styles.metaMain}>
        <input
          id="admin-pack-title"
          class={styles.titleEdit}
          type="text"
          maxlength={PARTY_PACK_TEXT_LIMITS.title}
          value={props.meta.title}
          placeholder="Pack title (e.g. Friday Pub Quiz #1)"
          aria-label="Pack title"
          aria-invalid={hasTitleError() ? 'true' : undefined}
          aria-describedby={
            hasTitleError() ? 'admin-pack-title-err' : undefined
          }
          onInput={(e) => {
            const nextTitle = e.currentTarget.value
            props.onTitleChange(nextTitle, normalizePackSlug(nextTitle))
          }}
        />
        <div class={styles.langTrack} role="radiogroup" aria-label="Locale">
          <button
            type="button"
            role="radio"
            aria-checked={props.meta.locale === 'hr'}
            tabIndex={props.meta.locale === 'hr' ? 0 : -1}
            class={styles.langSeg}
            classList={{ [styles.langSegActive]: props.meta.locale === 'hr' }}
            onClick={() => pickLocale('hr')}
            onKeyDown={(e) =>
              handleRadioKeyDown(e, LOCALES, props.meta.locale, pickLocale)
            }
          >
            HR
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={props.meta.locale === 'en'}
            tabIndex={props.meta.locale === 'en' ? 0 : -1}
            class={styles.langSeg}
            classList={{ [styles.langSegActive]: props.meta.locale === 'en' }}
            onClick={() => pickLocale('en')}
            onKeyDown={(e) =>
              handleRadioKeyDown(e, LOCALES, props.meta.locale, pickLocale)
            }
          >
            EN
          </button>
        </div>
      </div>

      <Show when={hasTitleError()}>
        <p
          id="admin-pack-title-err"
          class={`${lf.lfError} ${styles.titleErr}`}
          role="alert"
        >
          <ErrorGlyph />
          <span>{props.titleError}</span>
        </p>
      </Show>

      <div class={styles.metaTechRow}>
        <div class={`${styles.metaTechSlot} ${styles.metaSlugSlot}`}>
          <span class={styles.metaTechPrefix} aria-hidden="true">
            /
          </span>
          <input
            id="admin-pack-slug"
            class={styles.metaTechInput}
            type="text"
            maxlength={PARTY_PACK_TEXT_LIMITS.slug}
            value={props.meta.slug}
            placeholder="pack-slug"
            aria-label="Unique slug"
            onInput={(e) => props.onSlugChange(e.currentTarget.value)}
          />
          <span class={styles.metaTechLabel}>Slug</span>
        </div>

        <div class={`${styles.metaTechSlot} ${styles.metaVersionSlot}`}>
          <span class={styles.metaTechPrefix} aria-hidden="true">
            v
          </span>
          <input
            id="admin-pack-version"
            class={`${styles.metaTechInput} ${lf.lfNum}`}
            type="number"
            min={1}
            max={PARTY_GAME_PACKS_SCHEMA_VERSION}
            value={props.meta.schemaVersion}
            aria-label="Schema v"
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
          <span class={styles.metaTechLabel}>Schema</span>
        </div>
      </div>

      <div class={styles.metaNotes}>
        <Show
          when={showNotes()}
          fallback={
            <button
              type="button"
              class={`${lf.lfChip} ${lf.lfChipCompact}`}
              onClick={() => {
                setNotesOpen(true)
                queueMicrotask(() => focusFieldById('admin-pack-desc'))
              }}
            >
              + Add notes
            </button>
          }
        >
          <div class={`${styles.metaNotesRow} ${lf.lfReveal}`}>
            <input
              id="admin-pack-desc"
              class={`${lf.lfInput} ${styles.descInput}`}
              type="text"
              maxlength={PARTY_PACK_TEXT_LIMITS.description}
              value={props.meta.description}
              placeholder="Short notes or description (optional)"
              aria-label="Description"
              onInput={(e) => props.onDescriptionChange(e.currentTarget.value)}
            />
          </div>
        </Show>
      </div>

      <div class={styles.metaActions}>
        <button
          type="button"
          class={props.dirty ? styles.primaryButton : styles.secondaryButton}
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
  )
}
