// The Add music dialog. Each of its steps (choose, prepare, wait, ready) has one filled button at most.
import { createUniqueId, For, lazy, onCleanup, onMount, Show, Suspense, } from 'solid-js'
import { FileUpload, MusicNote, X } from '@/components/icons'
import { formatFileSize } from '@/lib/audio-upload-contract'
import { ignoreSecondPress, pressedButton } from '@/lib/second-press'
import { fold, growWithContent, homeOf, unfold } from './add-music-motion'
import { NIGHT_MUSIC_FORMATS } from './night-music-import'
import { NightMusicActionButton } from './NightMusicActionButton'
import styles from './NightMusicImport.module.css'
import type { NightMusicImportController } from './useNightMusicImport'

const NightAudioChoices = lazy(() =>
  import('./NightAudioChoices').then((module) => ({
    default: module.NightAudioChoices,
  })),
)

interface SheetProps {
  controller: NightMusicImportController
  onChoose: () => void
}

/** Rendered inside the portal, not around it: that way it hears of its closing
 *  while it still stands in the page, and can fold from where it stood. */
export function NightMusicSheet(
  props: SheetProps & { panelRef: (panel: HTMLDivElement) => void },
) {
  const titleId = createUniqueId()
  let panel!: HTMLDivElement
  const working = () => props.controller.running()
  /** The song is in, and what is worth knowing about it waits to be read. */
  const ready = () =>
    !working() &&
    props.controller.file() === null &&
    props.controller.warnings().length > 0
  onMount(() => {
    // The choices for a recording load apart from the dialog: under way now,
    // they are there by the time a file is picked.
    if (props.controller.room !== 'piano') void NightAudioChoices.preload()
    const opening = props.controller.openedBy()
    ignoreSecondPress(panel.parentElement!, opening)
    const home = homeOf(pressedButton(opening))
    unfold(panel, home)
    const stopGrowing = growWithContent(panel)
    onCleanup(() => {
      stopGrowing()
      fold(panel, home)
    })
  })
  return (
    <div
      class={styles.scrim}
      data-room={props.controller.room}
      onClick={(event) => {
        if (event.target === event.currentTarget) props.controller.close()
      }}
    >
      <div
        ref={(element) => {
          panel = element
          props.panelRef(element)
        }}
        class={styles.panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabindex="-1"
        data-testid="night-music-import"
      >
        <div class={styles.heading}>
          <h2 id={titleId}>Add music</h2>
          <button
            class={styles.close}
            type="button"
            aria-label={
              working() ? 'Cancel import and close' : 'Close Add music'
            }
            onClick={() => props.controller.close()}
          >
            <X />
          </button>
        </div>
        <div class={styles.body}>
          <Show when={!ready()}>
            <FileField
              controller={props.controller}
              onChoose={() => props.onChoose()}
            />
          </Show>
          <Show
            when={working()}
            fallback={
              <>
                <News controller={props.controller} />
                <Warnings controller={props.controller} />
                <Show
                  when={!ready()}
                  fallback={
                    <div class={styles.actions}>
                      <button
                        class={`${styles.pill} ${styles.main}`}
                        type="button"
                        onClick={() => props.controller.close()}
                      >
                        Done
                      </button>
                    </div>
                  }
                >
                  <Choices controller={props.controller} />
                </Show>
              </>
            }
          >
            <Work controller={props.controller} />
            <Warnings controller={props.controller} />
          </Show>
        </div>
        <Show when={working()}>
          <span class={styles.edge} aria-hidden="true" />
        </Show>
      </div>
    </div>
  )
}

/** A field to drop on or press, then the row of the file that was picked. */
function FileField(props: SheetProps) {
  const file = () => props.controller.file()
  return (
    <>
      <button
        class={styles.file}
        classList={{ [styles.chosen]: file() !== null }}
        type="button"
        disabled={props.controller.running()}
        onClick={() => props.onChoose()}
      >
        <Show when={file()} fallback={<FileUpload />}>
          <MusicNote />
        </Show>
        <span class={styles.fileText}>
          <strong
            classList={{
              [styles.pill]: file() === null,
              [styles.main]:
                file() === null && props.controller.recovery() === undefined,
            }}
            title={file()?.name}
          >
            {file()?.name ?? 'Choose a file'}
          </strong>
          <small>
            {file()
              ? formatFileSize(file()!.size)
              : NIGHT_MUSIC_FORMATS[props.controller.room]}
          </small>
        </span>
        <Show when={file()}>
          <span class={styles.change}>Change</span>
        </Show>
      </button>
      <Show
        when={
          Boolean(props.controller.currentTitle()) &&
          props.controller.currentTitle() !== file()?.name
        }
      >
        <p class={styles.current}>
          <span>On stage</span>
          <strong title={props.controller.currentTitle() ?? undefined}>
            {props.controller.currentTitle()}
          </strong>
        </p>
      </Show>
    </>
  )
}

/** What the last press came to, and what stands in the way of the next. */
function News(props: { controller: NightMusicImportController }) {
  return (
    <>
      <Show when={props.controller.opening()}>
        <p class={`${styles.notice} ${styles.late}`} role="status">
          Opening music options…
        </p>
      </Show>
      <Show when={props.controller.blockedReason()}>
        {(reason) => (
          <p class={styles.notice} role="status">
            {reason()}
          </p>
        )}
      </Show>
      <Show when={props.controller.status()}>
        {(status) => (
          <p class={styles.notice} role="status">
            {status()}
          </p>
        )}
      </Show>
      <Show when={props.controller.error()}>
        {(message) => (
          <p class={styles.error} role="alert">
            {message()}
          </p>
        )}
      </Show>
      <Show when={props.controller.recovery()}>
        {(recovery) => (
          <button
            class={`${styles.pill} ${styles.main} ${styles.recover}`}
            type="button"
            onClick={() => props.controller.recover()}
          >
            {recovery().label}
          </button>
        )}
      </Show>
    </>
  )
}

/** Storage that runs low, or a copy that could not be made: said as soon as it
 *  is known, while there is time to do something about it. */
function Warnings(props: { controller: NightMusicImportController }) {
  return (
    <For each={props.controller.warnings()}>
      {(message) => (
        <p class={`${styles.notice} ${styles.warning}`} role="status">
          {message}
        </p>
      )}
    </For>
  )
}

/** What can be done with the file, or with the song on stage. */
function Choices(props: { controller: NightMusicImportController }) {
  const actions = () => props.controller.actions()
  return (
    <div class={styles.arrive}>
      <Show when={actions().some((action) => action.audio)}>
        <Suspense
          fallback={
            <p class={`${styles.notice} ${styles.late}`} role="status">
              Opening audio preparation options…
            </p>
          }
        >
          <Show
            when={
              props.controller.file() ??
              props.controller.currentTitle() ??
              'current'
            }
            keyed
          >
            {(_source) => <NightAudioChoices controller={props.controller} />}
          </Show>
        </Suspense>
      </Show>
      <div class={styles.actions}>
        <For each={actions().filter((action) => !action.audio)}>
          {(action, index) => (
            <NightMusicActionButton
              label={action.label}
              note={action.unavailable ?? action.detail}
              main={index() === 0 && props.controller.leads()}
              disabled={
                action.unavailable !== undefined ||
                props.controller.blockedReason() !== null
              }
              onPress={() => void props.controller.run(action)}
            />
          )}
        </For>
      </div>
    </div>
  )
}

function Work(props: { controller: NightMusicImportController }) {
  return (
    <div class={`${styles.progress} ${styles.arrive}`}>
      <div class={styles.progressLine}>
        <strong role="status">{props.controller.status()}</strong>
        <Show when={props.controller.progress()}>
          {(part) => <span>{Math.round(part() * 100)}%</span>}
        </Show>
        <button
          class={styles.pill}
          type="button"
          onClick={() => props.controller.cancel()}
        >
          Cancel
        </button>
      </div>
      <Show
        when={props.controller.progress() !== undefined}
        fallback={<progress max="1" aria-label="Music preparation" />}
      >
        <progress
          max="1"
          value={props.controller.progress() ?? 0}
          aria-label="Music preparation"
        />
      </Show>
    </div>
  )
}
