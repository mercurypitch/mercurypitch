import type { Component } from 'solid-js'
import { createUniqueId, For, Show } from 'solid-js'
import { percentSign } from '@/lib/i18n/format'
import { useFocusTrap } from '@/lib/use-focus-trap'
import { Box, Download, XCircle } from './icons'
import { PLAYLIST_EXPORT } from './playlist-export.messages'
import styles from './PlaylistExportDialog.module.css'

export type PlaylistExportStatus = 'running' | 'error'

interface PlaylistExportDialogProps {
  open: boolean
  playlistName: string
  songCount: number
  progress: number
  status: PlaylistExportStatus
  onClose: () => void
}

/** The three steps of an export, and the percentage each starts at. */
const EXPORT_STEPS = [
  { id: 'collect', threshold: 0 },
  { id: 'pack', threshold: 90 },
  { id: 'download', threshold: 100 },
] as const

type ExportStep = (typeof EXPORT_STEPS)[number]['id']

function clampProgress(progress: number): number {
  return Math.round(Math.min(100, Math.max(0, progress)))
}

function stepAt(progress: number): ExportStep {
  if (progress >= 100) return 'download'
  return progress >= 90 ? 'pack' : 'collect'
}

export const PlaylistExportDialog: Component<PlaylistExportDialogProps> = (
  props,
) => {
  let dialogRef: HTMLDivElement | undefined
  const titleId = createUniqueId()
  const descriptionId = createUniqueId()
  const progress = () => clampProgress(props.progress)

  const close = (): void => {
    if (props.status === 'error') props.onClose()
  }

  useFocusTrap(() => dialogRef, {
    isOpen: () => props.open,
    onClose: close,
    initialFocus: () => dialogRef,
  })

  return (
    <Show when={props.open}>
      <div class={styles.overlay} data-testid="playlist-export-overlay">
        <div
          ref={dialogRef}
          class={styles.dialog}
          classList={{ [styles.dialogError]: props.status === 'error' }}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={descriptionId}
          aria-busy={props.status === 'running' ? true : undefined}
          tabindex="-1"
        >
          <header class={styles.header}>
            <span
              class={styles.headerIcon}
              classList={{ [styles.headerIconError]: props.status === 'error' }}
              aria-hidden="true"
            >
              <Show when={props.status === 'running'} fallback={<XCircle />}>
                <Box />
              </Show>
            </span>
            <div class={styles.headerCopy}>
              <p class={styles.kicker}>{PLAYLIST_EXPORT.kicker}</p>
              <h4 id={titleId}>
                {props.status === 'running'
                  ? PLAYLIST_EXPORT.title({ playlist: props.playlistName })
                  : PLAYLIST_EXPORT.failed}
              </h4>
              <p id={descriptionId}>
                {props.status === 'running'
                  ? PLAYLIST_EXPORT.text(props.songCount)
                  : PLAYLIST_EXPORT.failedText}
              </p>
            </div>
          </header>

          <Show
            when={props.status === 'running'}
            fallback={
              <div class={styles.errorPanel}>
                <XCircle />
                <div>
                  <strong>{PLAYLIST_EXPORT.notMade}</strong>
                  <span>{PLAYLIST_EXPORT.notMadeText}</span>
                </div>
              </div>
            }
          >
            <div class={styles.progressPanel}>
              <div class={styles.progressHead} aria-live="polite">
                <div>
                  <span>{PLAYLIST_EXPORT.now}</span>
                  <strong>{PLAYLIST_EXPORT.doing(stepAt(progress()))}</strong>
                </div>
                <output aria-label={PLAYLIST_EXPORT.progress}>
                  {progress()}
                  {percentSign()}
                </output>
              </div>

              <div
                class={styles.progressTrack}
                role="progressbar"
                aria-label={PLAYLIST_EXPORT.bar({
                  playlist: props.playlistName,
                })}
                aria-valuemin="0"
                aria-valuemax="100"
                aria-valuenow={progress()}
              >
                <span style={{ width: `${progress()}%` }} />
              </div>

              <ol class={styles.steps} aria-label={PLAYLIST_EXPORT.steps}>
                <For each={EXPORT_STEPS}>
                  {(step) => (
                    <li
                      classList={{
                        [styles.stepReached]: progress() >= step.threshold,
                        [styles.stepActive]: step.id === stepAt(progress()),
                      }}
                    >
                      <span aria-hidden="true" />
                      {PLAYLIST_EXPORT.step(step.id)}
                    </li>
                  )}
                </For>
              </ol>
            </div>

            <p class={styles.footnote}>
              <span aria-hidden="true">
                <Download />
              </span>
              {PLAYLIST_EXPORT.keepOpen}
            </p>
          </Show>

          <Show when={props.status === 'error'}>
            <footer class={styles.actions}>
              <button type="button" onClick={() => props.onClose()}>
                {PLAYLIST_EXPORT.close}
              </button>
            </footer>
          </Show>
        </div>
      </div>
    </Show>
  )
}
