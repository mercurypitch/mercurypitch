// Setlists in the rail — every saved playlist, one tap from starting.
// Playback goes through the same store transport the gallery uses
// (startPlaylist), so the mixer's overlay machinery takes over exactly
// as if the gallery's play button had been pressed. Editing stays in
// the gallery inside the panel; the rail is for GLANCING and STARTING.
//
// Default export: loaded lazily by the registry.

import type { Component } from 'solid-js'
import { For, Show } from 'solid-js'
import { CollapsibleSection } from '@/components/CollapsibleSection'
import { Play } from '@/components/icons'
import { askToEndList } from '@/components/tonight/tonight-stage'
import { getPlaylistsReactive, startPlaylist, } from '@/stores/karaoke-playlist-store'
import { KARAOKE_RAIL } from './karaoke-rail.messages'
import styles from './KaraokeRail.module.css'

const KaraokeSetlistsPanel: Component = () => (
  <Show when={getPlaylistsReactive().length > 0}>
    <CollapsibleSection
      title={KARAOKE_RAIL.setlists}
      storageKey="sidebar-karaoke-setlists-open"
    >
      <div class={styles.setlistList} data-tour="karaoke.rail-setlists">
        <For each={getPlaylistsReactive()}>
          {(pl) => (
            <div class={styles.setlistRow}>
              <span class={styles.setlistName} title={pl.name}>
                {pl.name}
              </span>
              <span class={styles.setlistCount}>
                {KARAOKE_RAIL.items(pl.items.length)}
              </span>
              <button
                class={styles.setlistPlay}
                title={KARAOKE_RAIL.startTip({ setlist: pl.name })}
                aria-label={KARAOKE_RAIL.start({ setlist: pl.name })}
                disabled={pl.items.length === 0}
                onClick={() => askToEndList(() => startPlaylist(pl.id))}
              >
                <Play />
              </button>
            </div>
          )}
        </For>
      </div>
    </CollapsibleSection>
  </Show>
)

export default KaraokeSetlistsPanel
