// ============================================================
// Session Export Dialog — selects restorable audio stems for a UVR archive.
// ============================================================

import type { Component } from 'solid-js'
import { createUniqueId, For, Show } from 'solid-js'
import { Portal } from 'solid-js/web'
import type { SessionExportStemType } from '@/db/services/session-export-service'
import { formatHundredths } from '@/lib/i18n/format'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { useFocusTrap } from '@/lib/use-focus-trap'
import { CONFIRM_DIALOG } from './confirm-dialog.messages'
import { Download, X } from './icons'
import { SESSION_EXPORT } from './session-export.messages'
import styles from './SessionExportDialog.module.css'

export type SessionExportPreset = 'core' | 'all' | 'custom'

interface SessionExportDialogProps {
  open: boolean
  available: readonly SessionExportStemType[]
  selected: readonly SessionExportStemType[]
  preset: SessionExportPreset
  progress: number
  busy: boolean
  error: string
  eyebrow?: string
  heading?: string
  description?: string
  selectionSummary?: string
  submitLabel?: string
  progressLabel?: string
  onPresetChange: (preset: SessionExportPreset) => void
  onStemToggle: (stem: SessionExportStemType) => void
  onSubmit: () => void
  onClose: () => void
}

const CORE_STEMS: readonly SessionExportStemType[] = ['vocal', 'instrumental']

const WebSessionExportDialog: Component<SessionExportDialogProps> = (props) => {
  let dialogRef: HTMLDivElement | undefined
  const radioName = `uvr-export-preset-${createUniqueId()}`
  const titleId = `uvr-export-title-${createUniqueId()}`
  const descriptionId = `uvr-export-description-${createUniqueId()}`

  const hasCoreStem = (): boolean =>
    props.selected.some((stem) => CORE_STEMS.includes(stem))

  const close = (): void => {
    if (!props.busy) props.onClose()
  }

  useFocusTrap(() => dialogRef, {
    isOpen: () => props.open,
    onClose: close,
    initialFocus: () => dialogRef,
  })

  return (
    <Show when={props.open}>
      <Portal>
        <div
          class={styles.overlay}
          data-testid="session-export-overlay"
          onClick={close}
        >
          <div
            ref={dialogRef}
            class={styles.dialog}
            data-testid="session-export-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={descriptionId}
            aria-busy={props.busy ? true : undefined}
            tabindex="-1"
            onClick={(event) => event.stopPropagation()}
          >
            <div class={styles.header}>
              <div>
                <p>{props.eyebrow ?? SESSION_EXPORT.kicker}</p>
                <h4 id={titleId}>{props.heading ?? SESSION_EXPORT.title}</h4>
              </div>
              <button
                type="button"
                class={styles.close}
                aria-label={SESSION_EXPORT.close}
                disabled={props.busy}
                onClick={close}
              >
                <X />
              </button>
            </div>

            <p id={descriptionId} class={styles.description}>
              {props.description ?? SESSION_EXPORT.text}
            </p>

            <div
              class={styles.presets}
              role="radiogroup"
              aria-label={SESSION_EXPORT.choices}
            >
              <label
                classList={{ [styles.presetActive]: props.preset === 'core' }}
              >
                <input
                  type="radio"
                  name={radioName}
                  value="core"
                  checked={props.preset === 'core'}
                  disabled={props.busy}
                  onChange={() => props.onPresetChange('core')}
                />
                <span>
                  <strong>{SESSION_EXPORT.twoStems}</strong>
                  <small>{SESSION_EXPORT.twoStemsText}</small>
                </span>
              </label>
              <label
                classList={{ [styles.presetActive]: props.preset === 'all' }}
              >
                <input
                  type="radio"
                  name={radioName}
                  value="all"
                  checked={props.preset === 'all'}
                  disabled={props.busy}
                  onChange={() => props.onPresetChange('all')}
                />
                <span>
                  <strong>{SESSION_EXPORT.allStems}</strong>
                  <small>
                    {SESSION_EXPORT.allStemsText(props.available.length)}
                  </small>
                </span>
              </label>
              <label
                classList={{ [styles.presetActive]: props.preset === 'custom' }}
              >
                <input
                  type="radio"
                  name={radioName}
                  value="custom"
                  checked={props.preset === 'custom'}
                  disabled={props.busy}
                  onChange={() => props.onPresetChange('custom')}
                />
                <span>
                  <strong>{SESSION_EXPORT.custom}</strong>
                  <small>{SESSION_EXPORT.customText}</small>
                </span>
              </label>
            </div>

            <Show when={props.preset === 'custom'}>
              <fieldset class={styles.custom}>
                <legend>{SESSION_EXPORT.stems}</legend>
                <For each={props.available}>
                  {(stem) => (
                    <label>
                      <input
                        type="checkbox"
                        checked={props.selected.includes(stem)}
                        disabled={props.busy}
                        onChange={() => props.onStemToggle(stem)}
                      />
                      <span>{SESSION_EXPORT.stem(stem)}</span>
                    </label>
                  )}
                </For>
              </fieldset>
              <Show when={!hasCoreStem()}>
                <p class={styles.selectionHint} role="alert">
                  {SESSION_EXPORT.needsVoiceOrMusic}
                </p>
              </Show>
            </Show>

            <Show when={props.error !== ''}>
              <p class={styles.error} role="alert">
                {props.error}
              </p>
            </Show>

            <Show when={props.busy}>
              <div
                class={styles.progress}
                role="progressbar"
                aria-label={props.progressLabel ?? SESSION_EXPORT.packingBar}
                aria-valuemin="0"
                aria-valuemax="100"
                aria-valuenow={props.progress}
              >
                <span style={{ width: `${props.progress}%` }} />
              </div>
            </Show>

            <div class={styles.actions}>
              <span aria-live="polite">
                {props.selectionSummary ??
                  SESSION_EXPORT.selected(props.selected.length)}
              </span>
              <button
                type="button"
                class={styles.cancel}
                disabled={props.busy}
                onClick={close}
              >
                {CONFIRM_DIALOG.cancel}
              </button>
              <button
                type="button"
                class={styles.submit}
                data-testid="session-export-submit"
                disabled={
                  props.busy || props.selected.length === 0 || !hasCoreStem()
                }
                onClick={() => props.onSubmit()}
              >
                <Download />
                {props.busy
                  ? SESSION_EXPORT.packing({
                      percent: formatHundredths(props.progress),
                    })
                  : (props.submitLabel ?? SESSION_EXPORT.export)}
              </button>
            </div>
          </div>
        </div>
      </Portal>
    </Show>
  )
}

/** The website's: the phone app exports nothing, and no screen of it opens
 *  this (song-exports-fold.test.ts, in the app, holds both). */
export const SessionExportDialog: Component<SessionExportDialogProps> =
  IS_NATIVE_BUILD ? () => null : WebSessionExportDialog
