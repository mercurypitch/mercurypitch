// ============================================================
// The Karaoke studio: the old Karaoke tab, pushed over the room
// ============================================================
//
// In the native app the Karaoke tab is the room. The panel that was the tab
// (UvrPanel) is the studio now, a library to work on: songs, their groups
// and playlists, and their lyrics. It opens from the room's Options, "Manage
// songs", as a screen the shell pushes, with its own Back (plan S8 §11,
// decision D8 A).
//
// The studio draws what the panel's header and group tabs were, which
// scrolled sideways on a phone (audit K5): one options button, with the
// view first and then Guide and Settings, and one Group row that opens the
// groups as a list. The panel keeps its list and its views and lends the
// studio the controls those need (`uvr-studio-hosting.ts`).
//
// A song chosen to sing is not sung here: the room hosts the one zen stage.
// The room gets the song and the studio closes, unless the room could not
// play it, in which case the studio stays and says why.
//
// Where songs can be imported (Stage 2, KARAOKE_IMPORT), the songs view
// starts with Import a song, the room's own, and the options say how many
// songs are left, a tap from Settings, Karaoke (plan §11, mock 10c). A song
// sent again from its card goes through the room's queue as well.

import type { Component } from 'solid-js'
import { createSignal, For, Show } from 'solid-js'
import { ChevronDown, Settings } from '@/components/icons'
import { KARAOKE_STUDIO } from '@/components/karaoke-studio.messages'
import { OptionSection, OptionsSheet } from '@/components/mobile/OptionsSheet'
import { Sheet } from '@/components/mobile/Sheet'
import roomSheet from '@/components/room-stage/room-sheet.module.css'
import { RoomSheetHead } from '@/components/room-stage/RoomSheet'
import { SessionGroupTabs } from '@/components/SessionGroupTabs'
import type { UvrStudioControls, UvrStudioHosting, UvrStudioView, } from '@/components/uvr-studio-hosting'
import { UvrPanel } from '@/components/UvrPanel'
import { TAB_SINGING } from '@/features/tabs/constants'
import { KARAOKE_IMPORT } from '@/lib/native-build'
import { shownGroupName } from '@/lib/saved-names'
import { getGroupsReactive, karaokeActiveGroupId, setKaraokeActiveGroupId, } from '@/stores/app-store'
import { melodyStore } from '@/stores/melody-store'
import { nativeShellApi } from '@/stores/native-shell-store'
import { showNotification } from '@/stores/notifications-store'
import { openSettingsSection, setActiveTab } from '@/stores/ui-store'
import { importFailure } from './karaoke-import-failure'
import { retryImport } from './karaoke-import-queue'
import { KARAOKE_ROOM } from './karaoke-room.messages'
import styles from './karaoke-room.module.css'
import { keepExamples, roomLibrary } from './karaoke-room-library'
import { requestKaraokeSong } from './karaoke-room-store'
import { karaokeSongs, songsOptionRow } from './karaoke-songs'
import { KaraokeImport } from './KaraokeImport'

/** The views the options offer, in their order. A label is a getter: the
 *  list is built once, before any translation has loaded. */
const VIEWS: ReadonlyArray<{ view: UvrStudioView; readonly label: string }> = [
  {
    view: 'shazam-listen',
    get label() {
      return KARAOKE_STUDIO.viewSing
    },
  },
  {
    view: 'upload',
    get label() {
      return KARAOKE_STUDIO.viewSongs
    },
  },
]

/** Which of the offered views a panel view belongs to. */
function offeredView(view: string): UvrStudioView {
  return view === 'shazam-listen' || view === 'shazam-results'
    ? 'shazam-listen'
    : 'upload'
}

interface KaraokeStudioProps {
  /** Close the studio: the shell pops its screen. */
  onDone: () => void
}

/**
 * Stage 2's Import on the songs view. A plain conditional on the constant,
 * which a build without Import folds to nothing, so KaraokeImport and the
 * rest of Stage 2 drop out of it (a `<Show when={KARAOKE_IMPORT}>` would
 * keep its children).
 */
const StudioImport: Component = () =>
  KARAOKE_IMPORT ? (
    <div class={styles.studioImport}>
      <KaraokeImport />
    </div>
  ) : null

export const KaraokeStudio: Component<KaraokeStudioProps> = (props) => {
  const [controls, setControls] = createSignal<UvrStudioControls | null>(null)
  const [optionsOpen, setOptionsOpen] = createSignal(false)
  const [groupsOpen, setGroupsOpen] = createSignal(false)

  const view = (): UvrStudioView => offeredView(controls()?.view() ?? 'upload')

  // A group that has been deleted names nothing: the list shows every song.
  const groupName = (): string => {
    const id = karaokeActiveGroupId()
    const group = getGroupsReactive().find((each) => each.id === id)
    return group === undefined
      ? KARAOKE_STUDIO.allSongs
      : shownGroupName(group.name)
  }

  const sing = (sessionId: string, seekSec?: number): void => {
    if (!roomLibrary().some((song) => song.sessionId === sessionId)) {
      showNotification(KARAOKE_STUDIO.cannotSing, 'info')
      return
    }
    // A song found by singing plays from where the singing began.
    requestKaraokeSong(sessionId, seekSec === undefined ? {} : { seekSec })
    props.onDone()
  }

  // A melody found by singing is a Sing exercise: the studio closes and the
  // Sing tab takes it, as the web's Karaoke page does.
  const toSing = (melodyId: string): void => {
    melodyStore.loadMelody(melodyId)
    props.onDone()
    setActiveTab(TAB_SINGING)
  }

  const hosting: UvrStudioHosting = {
    onSing: sing,
    // A song sent again goes in the room's own line. A plain conditional on
    // the constant, as StudioImport's: a build without Import has no queue.
    onRetry: KARAOKE_IMPORT ? retryImport : undefined,
    failureOf: KARAOKE_IMPORT ? importFailure : undefined,
    onAllDeleted: () => void keepExamples(),
    attach: setControls,
  }

  const chooseView = (next: UvrStudioView): void => {
    setOptionsOpen(false)
    controls()?.showView(next)
  }

  return (
    <div id="uvr-panel" class={styles.studio} data-testid="karaoke-studio">
      <div class={styles.studioBar} data-testid="karaoke-studio-bar">
        {/* The groups filter the songs, so the row is there while they are. */}
        <Show when={view() === 'upload'}>
          <button
            type="button"
            class={styles.groupRow}
            aria-label={KARAOKE_STUDIO.groupShown({ group: groupName() })}
            aria-haspopup="dialog"
            data-testid="karaoke-studio-group"
            onClick={() => setGroupsOpen(true)}
          >
            <span class={styles.groupLabel}>{KARAOKE_STUDIO.group}</span>
            <span class={styles.groupValue}>{groupName()}</span>
            <ChevronDown size={18} />
          </button>
        </Show>
        <button
          type="button"
          class={styles.studioOptionsButton}
          aria-label={KARAOKE_STUDIO.options}
          data-testid="karaoke-studio-options-button"
          onClick={() => setOptionsOpen(true)}
        >
          <Settings />
        </button>
      </div>

      <Show when={view() === 'upload'}>
        <StudioImport />
      </Show>

      <UvrPanel initialView="upload" studio={hosting} onSelectMelody={toSing} />

      <Sheet
        isOpen={groupsOpen()}
        close={() => setGroupsOpen(false)}
        ariaLabel={KARAOKE_STUDIO.group}
      >
        <div class={styles.groupSheet}>
          <RoomSheetHead title={KARAOKE_STUDIO.group} />
          <SessionGroupTabs
            rows
            activeGroupId={karaokeActiveGroupId()}
            onSelectGroup={(id) => {
              setKaraokeActiveGroupId(id)
              setGroupsOpen(false)
            }}
          />
        </div>
      </Sheet>

      <OptionsSheet
        isOpen={optionsOpen()}
        close={() => setOptionsOpen(false)}
        ariaLabel={KARAOKE_STUDIO.options}
      >
        <div class={roomSheet.options} data-testid="karaoke-studio-options">
          <RoomSheetHead title={KARAOKE_STUDIO.options} />
          <OptionSection label={KARAOKE_STUDIO.view}>
            <span
              class={styles.segments}
              role="radiogroup"
              aria-label={KARAOKE_STUDIO.show}
            >
              <For each={VIEWS}>
                {(choice) => (
                  <button
                    type="button"
                    role="radio"
                    classList={{
                      [styles.segment]: true,
                      [styles.segmentOn]: view() === choice.view,
                    }}
                    aria-checked={view() === choice.view}
                    onClick={() => chooseView(choice.view)}
                  >
                    {choice.label}
                  </button>
                )}
              </For>
            </span>
          </OptionSection>
          <OptionSection label={KARAOKE_STUDIO.more}>
            <Show when={KARAOKE_IMPORT ? songsOptionRow(karaokeSongs()) : null}>
              {(songs) => (
                <button
                  type="button"
                  class={styles.sheetRowButton}
                  aria-label={KARAOKE_ROOM.songsLeft(songs())}
                  onClick={() => {
                    setOptionsOpen(false)
                    // The songs left are Mercury Pitch Cloud's, in Settings
                    // itself (S7b §5), not Karaoke's own screen.
                    nativeShellApi()?.pushSettings()
                  }}
                >
                  <span>{songs().label}</span>
                  <span class={styles.optionValue}>{songs().value}</span>
                </button>
              )}
            </Show>
            <button
              type="button"
              class={styles.sheetRowButton}
              onClick={() => {
                setOptionsOpen(false)
                controls()?.openGuide()
              }}
            >
              {KARAOKE_STUDIO.guide}
            </button>
            <button
              type="button"
              class={styles.sheetRowButton}
              onClick={() => {
                setOptionsOpen(false)
                openSettingsSection('karaoke')
              }}
            >
              {KARAOKE_STUDIO.settings}
            </button>
          </OptionSection>
        </div>
      </OptionsSheet>
    </div>
  )
}
