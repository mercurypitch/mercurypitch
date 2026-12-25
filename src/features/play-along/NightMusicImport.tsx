// Add music, wherever it is asked for: the room's file input, the veil a dragged file brings up, and the dialog.
import { createSignal, Show } from 'solid-js'
import { Portal } from 'solid-js/web'
import { FileUpload } from '@/components/icons'
import { AUDIO_UPLOAD_ACCEPT } from '@/lib/audio-upload-contract'
import { FILE_PICKER_UNAVAILABLE_MESSAGE, openFilePicker, } from '@/lib/file-picker'
import { isolateKeys } from '@/lib/keyboard-isolation'
import { useFocusTrap } from '@/lib/use-focus-trap'
import { NIGHT_MUSIC_FORMATS } from './night-music-import'
import styles from './NightMusicImport.module.css'
import { NightMusicSheet } from './NightMusicSheet'
import { songImportAcceptForDevice } from './song-import'
import type { NightMusicImportController } from './useNightMusicImport'

export function NightMusicImport(props: {
  controller: NightMusicImportController
}) {
  const [panel, setPanel] = createSignal<HTMLDivElement>()
  let input: HTMLInputElement | undefined
  useFocusTrap(panel, {
    isOpen: () => props.controller.isOpen(),
    onClose: () => props.controller.close(),
    isolateKeyboard: isolateKeys,
  })
  const choose = () => {
    if (input)
      openFilePicker(input, {
        onUnavailable: () =>
          props.controller.reportError(FILE_PICKER_UNAVAILABLE_MESSAGE),
      })
  }
  return (
    <>
      <input
        ref={input}
        type="file"
        hidden
        accept={
          props.controller.room === 'piano'
            ? '.mid,.midi'
            : props.controller.room === 'karaoke'
              ? AUDIO_UPLOAD_ACCEPT
              : songImportAcceptForDevice()
        }
        data-testid="night-music-file"
        onChange={(event) => {
          const files = Array.from(event.currentTarget.files ?? [])
          event.currentTarget.value = ''
          if (files.length) props.controller.receive(files)
        }}
      />
      <Show when={props.controller.dragging()}>
        <Portal>
          <div
            class={styles.veil}
            data-room={props.controller.room}
            data-testid="night-music-drop-veil"
          >
            <FileUpload />
            <strong>Bring your music in</strong>
            <span>{NIGHT_MUSIC_FORMATS[props.controller.room]}</span>
          </div>
        </Portal>
      </Show>
      <Show when={props.controller.isOpen()}>
        <Portal>
          <NightMusicSheet
            controller={props.controller}
            onChoose={choose}
            panelRef={setPanel}
          />
        </Portal>
      </Show>
    </>
  )
}
