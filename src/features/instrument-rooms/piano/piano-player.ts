// ============================================================
// Piano player: the player's own fingers, on the glass or on a cable
// ============================================================
//
// Both ways in feed one input state (piano-input-state.ts), which keeps two
// fingers on one key apart and holds what a pedal holds. What it says sounds
// goes to the room's instrument, and every fresh press is counted, so a run
// nobody played along to can say so.

import type { Accessor } from 'solid-js'
import { createSignal, onCleanup } from 'solid-js'
import type { PianoInputState } from '@/features/piano/input/piano-input-state'
import { createPianoInputState } from '@/features/piano/input/piano-input-state'
import type { TouchPianoInputPort } from '@/features/piano/input/touch-piano-input-port'
import { createTouchPianoInputPort } from '@/features/piano/input/touch-piano-input-port'
import type { WebMidiInputPort } from '@/features/piano/input/web-midi-input-port'
import { createWebMidiInputPort } from '@/features/piano/input/web-midi-input-port'
import type { PianoInstrumentVoicePort } from '@/features/piano/instrument/piano-instrument-port'
import { webMidiAvailable } from '@/lib/web-midi'

export interface PianoPlayer {
  readonly input: PianoInputState
  readonly touch: TouchPianoInputPort
  /** The keys that are down, wherever they were pressed. */
  down: Accessor<ReadonlySet<number>>
  /** The keyboard on a cable: null where the phone cannot take one. */
  readonly cable: {
    /** Its name, or null while none is connected. */
    name: Accessor<string | null>
    /** Inside a tap: the phone may ask first. */
    connect(): Promise<void>
  } | null
}

export interface PianoPlayerOptions {
  readonly piano: PianoInstrumentVoicePort
  /** Before the first sound: the phone opens its audio inside a tap. */
  readonly wake: () => Promise<boolean>
  readonly onPress: () => void
  /** Test seams. */
  readonly midi?: boolean
  readonly createMidi?: typeof createWebMidiInputPort
}

const LIVE_VOICE = 'live'

export function createPianoPlayer(options: PianoPlayerOptions): PianoPlayer {
  const input = createPianoInputState()
  const touch = createTouchPianoInputPort({ input, sourceId: 'glass' })
  const [down, setDown] = createSignal<ReadonlySet<number>>(new Set())
  const [cableName, setCableName] = createSignal<string | null>(null)
  let port: WebMidiInputPort | null = null

  const unsubscribe = input.subscribe(
    ({ event, snapshot, soundingStarted, soundingStopped }) => {
      if (event.type === 'note-on') {
        void options.wake()
        options.onPress()
      }
      for (const voice of soundingStopped)
        options.piano.noteOff({ id: `${LIVE_VOICE}/${voice.id}` })
      for (const voice of soundingStarted)
        options.piano.noteOn({
          id: `${LIVE_VOICE}/${voice.id}`,
          midi: voice.midi,
          velocity: voice.velocity,
        })
      setDown(new Set(snapshot.pressedNotes.map(({ midi }) => midi)))
    },
  )

  const connect = async (): Promise<void> => {
    if (port === null) {
      port = (options.createMidi ?? createWebMidiInputPort)({
        onInput: (event) => {
          input.apply(event)
        },
      })
      port.subscribe(({ devices, selectedInputId }) => {
        const chosen = devices.find(({ id }) => id === selectedInputId)
        setCableName(chosen?.name ?? null)
      })
    }
    await port.connect()
  }

  onCleanup(() => {
    touch.dispose()
    port?.dispose()
    unsubscribe()
  })

  return {
    input,
    touch,
    down,
    cable:
      (options.midi ?? webMidiAvailable())
        ? { name: cableName, connect }
        : null,
  }
}
