// ============================================================
// RoomHeader — Back · room chip · gear
// ============================================================
//
// The screen-7 grammar, over the top of a room. Back is the whole navigation
// story on this surface (there is no title bar and no menu): it closes what
// is open, then leaves the room, parking a run on the way out. The gear opens
// the room's OWN options sheet — the shell does not own that content — whose
// last row is "All settings", which pushes Settings.
//
// IT LEAVES WHILE A SCREEN IS PUSHED, and it leaves the way the rail does:
// the same tokens, so reduced motion collapses it to the same 120 ms
// crossfade with nothing moving. `visibility` alone would not be enough —
// it is deferred until the fade finishes, and for those 220 ms the header
// would still be taking taps meant for the screen over it. So the outgoing
// state drops `pointer-events` and sets `inert` on the same frame the class
// changes, which takes the keyboard and the accessibility tree with it.
//
// The attribute rather than the property, written from an effect: the
// attribute is the spec'd way to carry `inert` and it is the half a DOM can
// be asserted on — setting only the property leaves nothing behind in jsdom,
// so the suite would go green against a header that still swallowed the
// pushed screen's Back.

import type { Component } from 'solid-js'
import { createEffect, Show } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import type { PinnedRoomToggle } from '@/stores/native-shell-store'
import { AutoplayIcon, BackIcon, GearIcon, GuitarIcon, MicIcon, NoteGlyphIcon, PianoIcon, TextSizeIcon, } from './icons'
import { SHELL } from './shell.messages'

const PINNED_ICONS: Record<PinnedRoomToggle['icon'], Component> = {
  'lyrics-size': TextSizeIcon,
  notes: NoteGlyphIcon,
  'play-next': AutoplayIcon,
}

const CHIP_ICONS = { piano: PianoIcon, guitar: GuitarIcon }

export interface RoomHeaderProps {
  title: () => string
  /** The instrument on the chip. Absent means the microphone. */
  chipIcon?: 'piano' | 'guitar'
  /** The chip's name to a screen reader, where the room has its own. */
  chipLabel?: string
  onBack: () => void
  onGear?: () => void
  /**
   * The chip's tap, where the room has something behind it — today the
   * background picker (device round 2, R5).
   *
   * ABSENT MEANS A LABEL, and the chip stays a `<span>`. A room with no
   * picker of its own must not grow a button that does nothing; the shell
   * cannot open a picker it does not own, so the room provides the one it
   * has (`openRoomPicker` on the bridge) or the chip does not react at all.
   */
  onChip?: () => void
  /** On screen, or fading out behind a pushed screen. Absent means on. */
  visible?: () => boolean
  /** True while the run shell's hider has faded non-essential chrome. */
  controlsHidden?: () => boolean
  /**
   * The gear's accessible name: the room says what its sheet holds (the
   * Karaoke room's is "Karaoke options"). Absent means "Practice options".
   */
  gearLabel?: string
  /**
   * The one option the room's singer pinned beside the gear, or null. The
   * room owns what it does; the header draws it, next to the gear.
   */
  pinned?: () => PinnedRoomToggle | null
}

/** A switch says whether it is on; a control that steps says nothing. */
const pressedState = (
  pressed: boolean | undefined,
): 'true' | 'false' | undefined =>
  pressed === undefined ? undefined : pressed ? 'true' : 'false'

export const RoomHeader: Component<RoomHeaderProps> = (props) => {
  const on = (): boolean => props.visible?.() !== false
  const chipIcon = (): Component =>
    props.chipIcon === undefined ? MicIcon : CHIP_ICONS[props.chipIcon]
  const hasPinned = (): boolean => Boolean(props.pinned?.())
  let root: HTMLDivElement | undefined

  // `on()` FIRST, before the ref check. An effect subscribes to what it read
  // on the run it made, so a run that returned early would have read nothing
  // and would never be woken again — the header would be stuck at whatever it
  // was when the element was still undefined.
  createEffect(() => {
    const inert = !on()
    if (root === undefined) return
    if (inert) root.setAttribute('inert', '')
    else root.removeAttribute('inert')
  })

  return (
    <div
      ref={root}
      class="mp-room-header"
      classList={{
        'is-in': on(),
        'mp-room-header--pinned': hasPinned(),
        'is-controls-hidden': props.controlsHidden?.() === true,
      }}
      data-controls-hidden={
        props.controlsHidden?.() === true ? 'true' : undefined
      }
      data-testid="shell-room-header"
    >
      <button
        type="button"
        class="mp-iconbtn"
        aria-label={SHELL.back}
        data-testid="shell-room-back"
        data-controls-stay=""
        onClick={() => props.onBack()}
      >
        <BackIcon />
      </button>
      <Show
        when={props.onChip}
        fallback={
          <span class="mp-room-chip" data-testid="shell-room-chip">
            <Dynamic component={chipIcon()} />
            <span class="mp-room-chip__name">{props.title()}</span>
          </span>
        }
      >
        {(chip) => (
          <button
            type="button"
            class="mp-room-chip mp-room-chip--button"
            aria-label={
              props.chipLabel ?? SHELL.roomChip({ room: props.title() })
            }
            data-testid="shell-room-chip"
            onClick={() => chip()()}
          >
            <Dynamic component={chipIcon()} />
            <span class="mp-room-chip__name">{props.title()}</span>
          </button>
        )}
      </Show>
      <div class="mp-room-header__end">
        <Show when={props.pinned?.()}>
          {(toggle) => (
            <button
              type="button"
              class="mp-iconbtn"
              classList={{
                'mp-iconbtn--on': toggle().pressed === true,
                'mp-iconbtn--busy': toggle().progress !== undefined,
              }}
              aria-label={toggle().label}
              aria-pressed={pressedState(toggle().pressed)}
              aria-busy={toggle().progress !== undefined ? 'true' : undefined}
              data-testid="shell-room-pinned"
              data-pinned={toggle().icon}
              onClick={() => toggle().onToggle()}
            >
              <Dynamic component={PINNED_ICONS[toggle().icon]} />
              <Show when={toggle().progress !== undefined}>
                <svg
                  class="mp-iconbtn__ring"
                  viewBox="0 0 44 44"
                  aria-hidden="true"
                  data-testid="shell-room-pinned-progress"
                >
                  <circle
                    cx="22"
                    cy="22"
                    r="20.5"
                    pathLength="100"
                    stroke-dasharray={`${Math.max(2, Math.min(100, toggle().progress ?? 0))} 100`}
                  />
                </svg>
              </Show>
            </button>
          )}
        </Show>
        <Show
          when={props.onGear}
          fallback={<span class="mp-iconbtn" aria-hidden="true" />}
        >
          {(gear) => (
            <button
              type="button"
              class="mp-iconbtn"
              aria-label={props.gearLabel ?? SHELL.practiceOptions}
              data-testid="shell-room-gear"
              onClick={() => gear()()}
            >
              <GearIcon />
            </button>
          )}
        </Show>
      </div>
    </div>
  )
}
