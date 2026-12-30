// ============================================================
// Beat 1 — Sky
// ============================================================
//
// The dark field, Merc in his spotlight, and one thing to do. No
// settings, no permissions, no account: the only cost so far is
// five seconds of attention.
//
// Merc is painted into the plate behind this beat (plates.ts, owner
// decision V5), at the side of a wide screen and above the copy on a
// tall one, so the beat itself no longer draws the small mascot: two
// Mercs on one screen read as two characters.
//
// This is now the FIRST thing a visitor sees. There used to be a
// welcome card in front of it saying the same three things one screen
// earlier, whose call to action was "Show me around" — a promise of an
// interface tour, when what actually happens is that we listen to you
// sing and hand back a picture of your voice. Deleting it moved two
// jobs here: naming that outcome up front, and carrying the terms
// line, which has to appear before anything is measured.
//
// The three promises used to be one 60-word paragraph. Nobody reads a
// paragraph on a screen they have not decided to trust yet — they scan
// it for the catch and press the button. Three lines with a mark each
// survive a scan, and each one is a thing that actually happens in the
// next ninety seconds, in the order it happens: we name your note, we
// map your voice, and none of it leaves the device.
//
// One button, large and centred (owner decision D5, 9 Oct 2026). The way
// out is the close button at the top right of the frame (FirstLight's
// rail), not a second button of the same size beside the first: two equal
// buttons ask the visitor to choose before they know what either does.

import type { Component, JSX } from 'solid-js'
import { createMemo, createSignal, For, Show } from 'solid-js'
import { isTabVisible } from '@/features/tabs/constants'
import { PRIVACY_URL, TERMS_URL } from '@/lib/legal-links'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { practiceScope, uiMode } from '@/stores/settings-store'
import { SKY_OTHER_ROOMS_LINK, SKY_OTHER_ROOMS_PROMPT } from '../copy'
import styles from '../onboarding.module.css'
import type { RoomTarget } from '../rooms'
import { SKY_DOORS } from '../rooms'

/**
 * One mark per promise. Deliberately three different glyphs rather than
 * three identical bullets: the marks carry the shape of the flow (sing,
 * measure, stays put) before any of the words are read.
 */
const PROMISES: readonly { icon: () => JSX.Element; text: string }[] = [
  {
    // Microphone — the one thing we ask you to do.
    icon: () => (
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <path
          fill="currentColor"
          d="M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3Z"
        />
        <path
          d="M18.5 11v.5a6.5 6.5 0 0 1-13 0V11M12 18v3"
          fill="none"
          stroke="currentColor"
          stroke-width="1.9"
          stroke-linecap="round"
        />
      </svg>
    ),
    text: 'Sing one note and Merc tells you which note it was.',
  },
  {
    // Rising bars — the range and steadiness that get measured.
    icon: () => (
      <svg
        viewBox="0 0 24 24"
        width="18"
        height="18"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        stroke-width="1.9"
        stroke-linecap="round"
      >
        <path d="M4 15v4M9 11v8M14 7v12M19 12v7" />
      </svg>
    ),
    text: 'Four short tasks map your range and find a famous singer of your voice type.',
  },
  {
    // Padlock — the answer to the question everyone has at this screen.
    icon: () => (
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <path
          d="M8 10V7.5a4 4 0 0 1 8 0V10"
          fill="none"
          stroke="currentColor"
          stroke-width="1.9"
          stroke-linecap="round"
        />
        <rect
          x="5"
          y="10"
          width="14"
          height="10"
          rx="2.5"
          fill="currentColor"
        />
      </svg>
    ),
    // The owner's standing rule (device round 2, R6): never name the thing
    // that does not happen. "Nothing is uploaded" puts the idea of an upload
    // in front of somebody who was not thinking about one; where the voice
    // stays is the whole answer.
    text: 'It all happens on your device.',
  },
]

export interface BeatSkyProps {
  onContinue: () => void
  onEnterRoom?: (target: RoomTarget) => void
}

export const BeatSky: Component<BeatSkyProps> = (props) => {
  const [roomsOpen, setRoomsOpen] = createSignal(false)

  const visibleDoors = createMemo(() =>
    SKY_DOORS.filter((door) => {
      if (door.webOnly === true && IS_NATIVE_BUILD) return false
      if (door.target.kind === 'tab') {
        return isTabVisible(door.target.tab, practiceScope(), uiMode())
      }
      return true
    }),
  )

  return (
    <div class={`${styles.beat} ${styles.skyBeat}`} data-beat="sky">
      <p class={`${styles.eyebrow} ${styles.skyEyebrow}`}>
        Welcome to MercuryPitch
      </p>
      <h1 class={styles.headline}>
        Your voice, <span class={styles.lit}>made visible</span>
      </h1>
      <ul class={styles.promises}>
        <For each={PROMISES}>
          {(promise) => (
            <li class={styles.promise}>
              <span class={styles.promiseMark} aria-hidden="true">
                {promise.icon()}
              </span>
              {promise.text}
            </li>
          )}
        </For>
      </ul>

      <div class={styles.actions}>
        <button
          type="button"
          class={`${styles.primary} ${styles.primaryLarge}`}
          onClick={() => props.onContinue()}
        >
          Sing one note
        </button>
      </div>

      <Show when={props.onEnterRoom !== undefined}>
        <p class={styles.skyEscape}>
          <span>{SKY_OTHER_ROOMS_PROMPT}</span>
          <button
            type="button"
            class={styles.skyEscapeLink}
            aria-expanded={roomsOpen()}
            aria-controls="sky-room-drawer"
            onClick={() => setRoomsOpen((open) => !open)}
          >
            <span>{SKY_OTHER_ROOMS_LINK}</span>
            <span
              class={`${styles.skyEscapeArrow} ${roomsOpen() ? styles.skyEscapeArrowOpen : ''}`}
              aria-hidden="true"
            >
              <svg
                viewBox="0 0 16 16"
                width="14"
                height="14"
                fill="none"
                stroke="currentColor"
                stroke-width="1.7"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M3.5 8h9M9 4.5 12.5 8 9 11.5" />
              </svg>
            </span>
          </button>
        </p>

        <Show when={roomsOpen()}>
          <div
            id="sky-room-drawer"
            class={styles.skyRoomDrawer}
            role="region"
            aria-label="Other rooms"
            data-sky-rooms
          >
            <For each={visibleDoors()}>
              {(door) => (
                <button
                  type="button"
                  class={styles.skyRoomPill}
                  onClick={() => props.onEnterRoom?.(door.target)}
                >
                  {door.label}
                </button>
              )}
            </For>
          </div>
        </Show>
      </Show>

      <p class={styles.consent}>
        By continuing, you agree to our{' '}
        <a href={TERMS_URL} target="_blank" rel="noopener noreferrer">
          Terms of Use
        </a>{' '}
        and{' '}
        <a href={PRIVACY_URL} target="_blank" rel="noopener noreferrer">
          Privacy Notice
        </a>
        .
      </p>
    </div>
  )
}

export default BeatSky
