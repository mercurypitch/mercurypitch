// ============================================================
// Rooms page: a header like the app's, and a room under it
// ============================================================

import type { Component } from 'solid-js'
import { createSignal, lazy, onCleanup, Show, Suspense } from 'solid-js'
import { nativeRunControls } from '@/stores/native-shell-store'
import { LeftGlyph } from '../ui/glyphs'
import styles from './rooms-page.module.css'

const PianoRoom = lazy(() =>
  import('../piano/PianoRoom').then((module) => ({
    default: module.PianoRoom,
  })),
)

const roomAsked = (): 'piano' | null =>
  window.location.hash === '#piano' ? 'piano' : null

export const RoomsPage: Component = () => {
  const [room, setRoom] = createSignal(roomAsked())
  const follow = (): void => {
    setRoom(roomAsked())
  }
  window.addEventListener('hashchange', follow)
  onCleanup(() => window.removeEventListener('hashchange', follow))

  return (
    <Show
      when={room()}
      fallback={
        <nav class={styles.choice} data-testid="rooms-page">
          <h1>The phone app's rooms</h1>
          <a href="#piano">Piano</a>
        </nav>
      }
    >
      <Suspense>
        <PianoRoom />
      </Suspense>
      <Show when={nativeRunControls()}>
        {(controls) => (
          <header class={styles.header}>
            <button
              type="button"
              class={styles.icon}
              aria-label="Back"
              data-testid="shell-room-back"
              onClick={() => {
                if (controls().closeRoomOverlay?.() !== true)
                  window.location.hash = ''
              }}
            >
              <LeftGlyph />
            </button>
            <button
              type="button"
              class={styles.chip}
              data-testid="shell-room-chip"
              aria-label={controls().chipLabel}
              onClick={() => controls().openRoomPicker?.()}
            >
              {controls().roomLabel}
            </button>
            <button
              type="button"
              class={styles.icon}
              aria-label={controls().optionsLabel}
              data-testid="shell-room-gear"
              onClick={() => controls().openOptions?.()}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                aria-hidden="true"
              >
                <path d="M5 8h8M17 8h2M5 16h2M11 16h8" />
                <circle cx="15" cy="8" r="2" />
                <circle cx="9" cy="16" r="2" />
              </svg>
            </button>
          </header>
        )}
      </Show>
    </Show>
  )
}
