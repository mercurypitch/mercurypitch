// ============================================================
// Practice options — the room's one sheet (owner answer 7)
// ============================================================
//
// The app's existing controls, regrouped under the mock's headings. Nothing
// new was invented for it and nothing was dropped: Key, Setup, What you
// hear, Mic, Session, the per-note toggle, and All settings last.
//
// NOT DRAWN, on purpose: "Fit my range" and "Run length" are Phase 5 and
// the mock's own sheet is ahead of the app there. Two controls the mock
// shows that the app has no engine for — "Target tone" as its own switch and
// "Hear yourself" — are absent for the same reason: regrouping the app's
// controls cannot produce a control the app does not have, and a dead toggle
// is worse than an absent one.

import type { Component } from 'solid-js'
import { For, Show } from 'solid-js'
import { OptionRow, OptionSection, OptionsSheet, } from '@/components/mobile/OptionsSheet'
import { PrecCountButton } from '@/components/PrecCountButton'
import { formatPlain } from '@/lib/i18n/format'
import { keyDisplayName, keysFor } from '@/lib/key-names'
import { PREMIUM_EXERCISES } from '@/lib/native-build'
import { bpm, getCurrentSessionItem, keyName, practiceSession, scaleType, sessionActive, setBpm, } from '@/stores'
import { melodyStore } from '@/stores/melody-store'
import { nativeShellApi } from '@/stores/native-shell-store'
import { SING_OPTIONS } from './sing-options.messages'
import styles from './sing-room.module.css'

const SPEEDS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2]

interface SingRoomOptionsProps {
  isOpen: boolean
  close: () => void
  songName: () => string
  onOpenSong: () => void
  onChangeKey: (key: string) => void
  onChangeScale: (scale: string) => void
  onOctaveShift: (delta: number) => void
  speed: () => number
  onSpeedChange: (value: number) => void
  volume: () => number
  onVolumeChange: (value: number) => void
  metronomeEnabled: () => boolean
  onMetronomeToggle: () => void
  onAutoCalibrate: () => void
  micOnArrival: () => boolean
  onMicOnArrivalChange: (value: boolean) => void
  perNoteBurn: () => boolean
  onPerNoteBurnChange: (value: boolean) => void
  onSessionSkip: () => void
  onSessionEnd: () => void
  /**
   * Open the exercise picker. Absent on a build without the premium
   * exercises, on a shell that cannot open one, and wherever the room does
   * not offer them (`offersExercises`): over a melody run, the end card and
   * the denied screen. In short landscape, where the room hides its
   * exercise row, this is the way in.
   */
  onOpenExercises?: () => void
}

const Toggle: Component<{
  on: boolean
  label: string
  onToggle: () => void
  testId?: string
}> = (props) => (
  <button
    type="button"
    classList={{ [styles.toggle]: true, [styles.toggleOn]: props.on }}
    role="switch"
    aria-checked={props.on}
    aria-label={props.label}
    onClick={() => props.onToggle()}
    data-testid={props.testId}
  >
    <i />
  </button>
)

export const SingRoomOptions: Component<SingRoomOptionsProps> = (props) => (
  <OptionsSheet
    isOpen={props.isOpen}
    close={() => props.close()}
    ariaLabel={SING_OPTIONS.sheet}
  >
    <OptionSection label={SING_OPTIONS.keySection}>
      <OptionRow label={SING_OPTIONS.key}>
        <select
          class="dropdown-select-style"
          value={keyName()}
          data-testid="sing-options-key"
          onChange={(event) => props.onChangeKey(event.currentTarget.value)}
        >
          <For each={keysFor(scaleType())}>
            {(key) => <option value={key}>{keyDisplayName(key)}</option>}
          </For>
        </select>
      </OptionRow>
      <OptionRow label={SING_OPTIONS.scale}>
        <select
          class="dropdown-select-style"
          value={scaleType()}
          data-testid="sing-options-scale"
          onChange={(event) => props.onChangeScale(event.currentTarget.value)}
        >
          <option value="major">{SING_OPTIONS.major}</option>
          <option value="natural-minor">{SING_OPTIONS.naturalMinor}</option>
          <option value="harmonic-minor">{SING_OPTIONS.harmonicMinor}</option>
          <option value="melodic-minor">{SING_OPTIONS.melodicMinor}</option>
        </select>
      </OptionRow>
      <OptionRow label={SING_OPTIONS.octave}>
        <button
          type="button"
          class={styles.stepBtn}
          onClick={() => props.onOctaveShift(-1)}
          aria-label={SING_OPTIONS.octaveDown}
        >
          −
        </button>
        <span class={styles.stepValue}>{melodyStore.getCurrentOctave()}</span>
        <button
          type="button"
          class={styles.stepBtn}
          onClick={() => props.onOctaveShift(1)}
          aria-label={SING_OPTIONS.octaveUp}
        >
          +
        </button>
      </OptionRow>
    </OptionSection>

    <OptionSection label={SING_OPTIONS.setup}>
      {/* The one way into a melody run from inside the sheet. The song chip in
          the HUD is the other, and it only exists once a melody is loaded. */}
      <OptionRow label={SING_OPTIONS.melody}>
        <button
          type="button"
          class={styles.stepBtn}
          onClick={() => props.onOpenSong()}
          data-testid="sing-options-song"
        >
          {props.songName()}
        </button>
      </OptionRow>
      <OptionRow label={SING_OPTIONS.tempo({ bpm: bpm() })}>
        <input
          type="range"
          min="40"
          max="220"
          step="1"
          value={bpm()}
          data-testid="sing-options-tempo"
          onInput={(event) => setBpm(Number(event.currentTarget.value))}
        />
      </OptionRow>
      <OptionRow label={SING_OPTIONS.speed}>
        <select
          class="dropdown-select-style"
          value={String(props.speed())}
          onChange={(event) =>
            props.onSpeedChange(Number(event.currentTarget.value))
          }
        >
          <For each={SPEEDS}>
            {(speed) => (
              <option value={String(speed)}>{formatPlain(speed)}×</option>
            )}
          </For>
        </select>
      </OptionRow>
      <OptionRow label={SING_OPTIONS.precount}>
        <span class={styles.precount}>
          <PrecCountButton />
        </span>
      </OptionRow>
    </OptionSection>

    <OptionSection label={SING_OPTIONS.whatYouHear}>
      <OptionRow label={SING_OPTIONS.melodyVolume({ volume: props.volume() })}>
        <input
          type="range"
          min="0"
          max="100"
          step="1"
          value={props.volume()}
          onInput={(event) =>
            props.onVolumeChange(Number(event.currentTarget.value))
          }
        />
      </OptionRow>
      <OptionRow label={SING_OPTIONS.metronomeRow({ bpm: bpm() })}>
        <Toggle
          on={props.metronomeEnabled()}
          label={SING_OPTIONS.metronome}
          onToggle={() => props.onMetronomeToggle()}
        />
      </OptionRow>
    </OptionSection>

    <OptionSection label={SING_OPTIONS.mic}>
      <OptionRow label={SING_OPTIONS.micOnArrivalRow}>
        <Toggle
          on={props.micOnArrival()}
          label={SING_OPTIONS.micOnArrival}
          onToggle={() => props.onMicOnArrivalChange(!props.micOnArrival())}
          testId="sing-options-mic-arrival"
        />
      </OptionRow>
      <OptionRow label={SING_OPTIONS.autoCalibrate}>
        <button
          type="button"
          class={styles.stepBtn}
          onClick={() => props.onAutoCalibrate()}
        >
          {SING_OPTIONS.run}
        </button>
      </OptionRow>
    </OptionSection>

    <Show when={sessionActive()}>
      <OptionSection label={SING_OPTIONS.session}>
        <OptionRow
          label={
            getCurrentSessionItem()?.label ??
            practiceSession()?.name ??
            SING_OPTIONS.sessionUnnamed
          }
        >
          <button
            type="button"
            class={styles.stepBtn}
            onClick={() => {
              props.close()
              props.onSessionSkip()
            }}
          >
            {SING_OPTIONS.skip}
          </button>
          <button
            type="button"
            class={styles.stepBtn}
            onClick={() => {
              props.close()
              props.onSessionEnd()
            }}
          >
            {SING_OPTIONS.end}
          </button>
        </OptionRow>
      </OptionSection>
    </Show>

    <OptionSection label={SING_OPTIONS.perNote}>
      <OptionRow label={SING_OPTIONS.showAccuracy}>
        <Toggle
          on={props.perNoteBurn()}
          label={SING_OPTIONS.showAccuracy}
          onToggle={() => props.onPerNoteBurnChange(!props.perNoteBurn())}
          testId="sing-options-burn"
        />
      </OptionRow>
    </OptionSection>

    {/* Folded, not hidden: a build without the exercises drops the section.
        A Show on the constant would draw nothing and still ship it. Its
        words stay in the options' messages, which every build carries, as a
        shared surface's do (CONVENTIONS section 9). */}
    {PREMIUM_EXERCISES ? (
      <Show when={props.onOpenExercises}>
        {(open) => (
          <OptionSection label={SING_OPTIONS.exercises}>
            <OptionRow label={SING_OPTIONS.allExercises}>
              <button
                type="button"
                class={styles.stepBtn}
                data-testid="sing-options-exercises"
                onClick={() => {
                  props.close()
                  open()()
                }}
              >
                {SING_OPTIONS.open}
              </button>
            </OptionRow>
          </OptionSection>
        )}
      </Show>
    ) : null}

    <OptionSection label={SING_OPTIONS.more}>
      <OptionRow label={SING_OPTIONS.allSettings}>
        <button
          type="button"
          class={styles.stepBtn}
          onClick={() => {
            props.close()
            nativeShellApi()?.pushSettings()
          }}
        >
          {SING_OPTIONS.open}
        </button>
      </OptionRow>
    </OptionSection>
  </OptionsSheet>
)
