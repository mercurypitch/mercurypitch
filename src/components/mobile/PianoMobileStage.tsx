// ============================================================
// PianoMobileStage — the phone-first falling-notes surface (Phase 2).
// ============================================================
//
// Rendered by PianoPage INSTEAD of its desktop tree on isNarrow()
// viewports. The falling-notes controller, song picker, drop zone and
// mic insights are all created in PianoPage above the branch — this
// component is chrome only. The canvas already speaks touch (key taps +
// two-finger pinch zoom), so the stage's job is a clean chip header,
// thin scrubber, glass transport and the one options sheet (D4).

import type { Component, JSX } from 'solid-js'
import { createSignal, For, Show } from 'solid-js'
import { PianoKeys } from '@/components/icons'
import { MicFace } from '@/components/mic/MicFace'
import { DesktopHint } from '@/components/mobile/DesktopHint'
import { PauseIcon, PlayIcon } from '@/components/mobile/icons'
import { OptionRow, OptionSection, OptionsSheet, } from '@/components/mobile/OptionsSheet'
import { Scrubber } from '@/components/mobile/Scrubber'
import { TransportBar } from '@/components/mobile/TransportBar'
import { PIANO_ROOM } from '@/components/piano/piano-room.messages'
import { levelFromRms } from '@/components/room-kit/voice-level'
import { BusyLink } from '@/components/shared/BusyLink'
import { INSTRUMENT_BAR } from '@/components/shared/control-bar/instrument-bar.messages'
import { MidiSongSelectModal } from '@/components/shared/MidiSongSelectModal'
import { MidiTrackPickerModal } from '@/components/shared/MidiTrackPickerModal'
import type { useFallingNotesController } from '@/features/falling-notes/useFallingNotesController'
import type { PianoPerformanceRuntime } from '@/features/piano/runtime/piano-performance-contract'
import launchStyles from '@/features/piano-night/PianoNightLaunch.module.css'
import { PIANO_NIGHT_PATH } from '@/features/piano-night/route'
import { haptics } from '@/lib/haptics'
import { formatPlain } from '@/lib/i18n/format'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { shownMelodyName } from '@/lib/saved-names'
import type { MidiSongPicker } from '@/lib/use-midi-song-picker'
import { webMidiAvailable } from '@/lib/web-midi'
import { showNotification } from '@/stores'
import { selectedSongName } from '@/stores/falling-notes-store'
import styles from './PianoMobileStage.module.css'
import stageStyles from './SingingMobileStage.module.css'

type FallingNotesController = ReturnType<typeof useFallingNotesController>

export interface PianoMobileStageProps {
  fallingNotes: FallingNotesController
  performance: PianoPerformanceRuntime
  picker: MidiSongPicker
  onSeek: (beat: number) => void
  volume: () => number
  onVolumeChange: (vol: number) => void
  /** Fresh instances per branch — canvases are never re-parented. */
  renderCanvas: () => JSX.Element
  renderMicHint?: () => JSX.Element
  renderScoreCard: () => JSX.Element
}

const SPEEDS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2]

export const PianoMobileStage: Component<PianoMobileStageProps> = (props) => {
  // Stable controller created once in AppShell — aliasing it is safe (it
  // never changes), same as PianoPage does.
  // eslint-disable-next-line solid/reactivity
  const fn = props.fallingNotes
  // Stable adapter constructed beside the App-owned controller.
  // eslint-disable-next-line solid/reactivity
  const performance = props.performance

  const [optionsOpen, setOptionsOpen] = createSignal(false)

  const playing = (): boolean => performance.transport.phase() === 'playing'
  const paused = (): boolean => performance.transport.phase() === 'paused'

  const playPauseLabel = (): string =>
    playing()
      ? INSTRUMENT_BAR.pause
      : paused()
        ? INSTRUMENT_BAR.resume
        : INSTRUMENT_BAR.play

  const onPlayPause = (): void => {
    haptics.tapLight()
    if (playing()) {
      performance.transport.pause()
    } else if (paused()) {
      void performance.transport.play()
    } else {
      void performance.transport.play()
    }
  }

  const onMicToggle = (): void => {
    haptics.tapLight()
    if (fn.isMicActive()) {
      fn.stopMic()
    } else {
      void fn.startMic().then((ok) => {
        if (!ok) {
          showNotification(INSTRUMENT_BAR.micUnavailable, 'error')
        }
      })
    }
  }

  /** The tempo as the chip and the options show it, in whole beats. */
  const tempo = (): number =>
    Math.round(performance.transport.timeline.tempoBpm())

  const songLabel = (): string => {
    const name = selectedSongName()
    return name !== '' ? shownMelodyName(name) : PIANO_ROOM.pickSong
  }

  return (
    <div
      class={`${styles.stage} ${stageStyles.aboveQuestion}`}
      data-testid="piano-mobile-stage"
    >
      {/* ── Status chips ─────────────────────────────────── */}
      <div
        class={`${stageStyles.chips} ${styles.chips}`}
        data-tour="piano-mobile-chips"
      >
        <button
          class={stageStyles.chip}
          onClick={() => setOptionsOpen(true)}
          aria-label={PIANO_ROOM.tempoChipName}
        >
          {withSlots(PIANO_ROOM.tempoChip(slots('bpm', 'zoom')), {
            bpm: tempo,
            zoom: fn.zoomPercent,
          })}
        </button>
        <button
          classList={{
            [stageStyles.chip]: true,
            [stageStyles.chipAccent]: true,
          }}
          onClick={() => props.picker.setIsModalOpen(true)}
          aria-label={PIANO_ROOM.chooseSong}
          data-tour="piano-songs"
        >
          ♪ {songLabel()}
        </button>
        {/* The room door belongs in the row, not two levels down an options
            sheet — Singing puts Zen here for the same reason. It stays in the
            sheet as well: the two are the same door, and somebody who learnt
            one place should not lose it. A BusyLink because this is a whole
            document load, and on a slow link nothing changes until it lands.

            Not in a native build, which ships no Piano Night page: there
            the link left the app for a page that is not in it. A plain
            conditional on the constant, not a Show, so the door and its
            address fold out of that bundle. */}
        {IS_NATIVE_BUILD ? null : (
          <BusyLink
            class={`${stageStyles.chip} ${stageStyles.roomChip}`}
            href={PIANO_NIGHT_PATH}
            aria-label="Open Piano Night performance room"
            data-testid="piano-room-chip"
            data-tour="piano-room-chip"
            busyLabel="Opening Piano Night…"
            spinnerSize={14}
          >
            Piano Room
          </BusyLink>
        )}
      </div>

      {/* ── Progress strip ───────────────────────────────── */}
      <Scrubber
        class={stageStyles.progress}
        value={performance.transport.timeline.playheadBeat()}
        duration={performance.transport.timeline.totalBeats()}
        onSeek={props.onSeek}
      />

      {/* ── Canvas (touch keys + pinch zoom live in-canvas) ── */}
      <div class={styles.canvasWrap} data-stage-canvas data-tour="piano-canvas">
        {props.renderCanvas()}
        {props.renderMicHint?.()}
        {props.renderScoreCard()}
      </div>

      {/* ── Transport ────────────────────────────────────── */}
      {/* Across the foot upright and on its side alike (the Piano stage
          keeps its one column), so the notices always stand on it. */}
      <TransportBar
        class={`${stageStyles.transport} ${styles.transport}`}
        dock={() => true}
      >
        <button
          class={stageStyles.micBtn}
          onClick={onMicToggle}
          title={fn.isMicActive() ? PIANO_ROOM.stopMic : PIANO_ROOM.singNotes}
          aria-label={
            fn.isMicActive() ? PIANO_ROOM.stopMic : PIANO_ROOM.startMic
          }
          aria-pressed={fn.isMicActive()}
          data-tour="piano-transport"
        >
          <MicFace
            small
            state={fn.isMicActive() ? 'sing' : 'ready'}
            level={() => levelFromRms(fn.getInputLevel())}
          />
        </button>

        <button
          classList={{
            [stageStyles.roundBtn]: true,
            [stageStyles.playBtn]: true,
          }}
          onClick={onPlayPause}
          title={playPauseLabel()}
          aria-label={playPauseLabel()}
        >
          <Show when={playing()} fallback={<PlayIcon size={26} />}>
            <PauseIcon size={26} />
          </Show>
        </button>

        <Show when={playing() || paused()}>
          <button
            classList={{
              [stageStyles.roundBtn]: true,
              [stageStyles.stopBtn]: true,
            }}
            onClick={performance.transport.stop}
            title={INSTRUMENT_BAR.stop}
            aria-label={INSTRUMENT_BAR.stop}
          >
            <span class={stageStyles.stopGlyph} />
          </button>
        </Show>

        <button
          classList={{
            [stageStyles.modeBtn]: true,
            [styles.labelsOn]: fn.showNoteLabels(),
          }}
          onClick={() => fn.toggleNoteLabels()}
          title={PIANO_ROOM.noteLabels}
          aria-label={INSTRUMENT_BAR.toggleNoteLabels}
          aria-pressed={fn.showNoteLabels()}
        >
          {PIANO_ROOM.labels}
        </button>

        <button
          classList={{
            [stageStyles.roundBtn]: true,
            [stageStyles.moreBtn]: true,
          }}
          onClick={() => setOptionsOpen(true)}
          title={PIANO_ROOM.options}
          aria-label={PIANO_ROOM.options}
          data-tour="piano-options"
        >
          <span class={stageStyles.moreGlyph}>
            <i />
            <i />
            <i />
          </span>
        </button>

        <Show when={fn.isCountingIn()}>
          <span class={stageStyles.countBadge}>{fn.countInBeat()}</span>
        </Show>
      </TransportBar>

      {/* ── The one options sheet (D4) ───────────────────── */}
      <OptionsSheet
        isOpen={optionsOpen()}
        close={() => setOptionsOpen(false)}
        ariaLabel={PIANO_ROOM.options}
      >
        {/* The whole section goes with the chip in a native build: the
            door is the one row it holds. */}
        {IS_NATIVE_BUILD ? null : (
          <OptionSection label="Piano Night">
            <OptionRow label="Performance room">
              {/* The same door as the chip above, and it was the one that
                  still opened in silence: a plain anchor into a whole other
                  document. */}
              <BusyLink
                class={launchStyles.mobileLink}
                href={PIANO_NIGHT_PATH}
                aria-label="Open Piano Night performance room"
                data-testid="open-piano-night"
                busyLabel="Opening Piano Night…"
                spinnerSize={14}
              >
                <PianoKeys />
                Open room
              </BusyLink>
            </OptionRow>
          </OptionSection>
        )}

        <OptionSection label={PIANO_ROOM.playback}>
          <OptionRow label={PIANO_ROOM.tempo({ bpm: tempo() })}>
            <input
              type="range"
              min="40"
              max="220"
              step="1"
              value={performance.transport.timeline.tempoBpm()}
              onInput={(e) =>
                performance.transport.setTempoBpm(Number(e.currentTarget.value))
              }
            />
          </OptionRow>
          <OptionRow label={PIANO_ROOM.speed}>
            <select
              class="dropdown-select-style"
              value={String(performance.transport.speed())}
              onChange={(e) =>
                performance.transport.setSpeed(Number(e.currentTarget.value))
              }
            >
              <For each={SPEEDS}>
                {(s) => <option value={String(s)}>{formatPlain(s)}×</option>}
              </For>
            </select>
          </OptionRow>
          <OptionRow label={PIANO_ROOM.playMode}>
            <select
              class="dropdown-select-style"
              value={fn.pianoPlayMode()}
              onChange={(e) => {
                const mode =
                  e.currentTarget.value === 'repeat' ? 'repeat' : 'once'
                fn.setPianoPlayMode(mode)
                if (mode === 'repeat') fn.setPianoCurrentCycle(1)
              }}
            >
              <option value="once">{PIANO_ROOM.once}</option>
              <option value="repeat">{PIANO_ROOM.repeat}</option>
            </select>
          </OptionRow>
          <Show when={fn.pianoPlayMode() === 'repeat'}>
            <OptionRow
              label={PIANO_ROOM.cycles({
                cycle: fn.pianoCurrentCycle(),
                cycles: fn.pianoRepeatCycles(),
              })}
            >
              <button
                class={stageStyles.stepBtn}
                onClick={() =>
                  fn.setPianoRepeatCycles(
                    Math.max(1, fn.pianoRepeatCycles() - 1),
                  )
                }
                aria-label={PIANO_ROOM.fewerCycles}
              >
                −
              </button>
              <span class={stageStyles.stepValue}>
                {fn.pianoRepeatCycles()}
              </span>
              <button
                class={stageStyles.stepBtn}
                onClick={() =>
                  fn.setPianoRepeatCycles(fn.pianoRepeatCycles() + 1)
                }
                aria-label={PIANO_ROOM.moreCycles}
              >
                +
              </button>
            </OptionRow>
          </Show>
          <OptionRow label={PIANO_ROOM.volume({ volume: props.volume() })}>
            <input
              type="range"
              min="0"
              max="100"
              step="1"
              value={props.volume()}
              onInput={(e) =>
                props.onVolumeChange(Number(e.currentTarget.value))
              }
            />
          </OptionRow>
        </OptionSection>

        <OptionSection label={PIANO_ROOM.display}>
          <OptionRow label={PIANO_ROOM.noteLabels}>
            <button
              classList={{
                [stageStyles.toggle]: true,
                [stageStyles.toggleOn]: fn.showNoteLabels(),
              }}
              onClick={() => fn.toggleNoteLabels()}
              role="switch"
              aria-checked={fn.showNoteLabels()}
              aria-label={PIANO_ROOM.noteLabels}
            >
              <i />
            </button>
          </OptionRow>
          <OptionRow label={PIANO_ROOM.zoom({ zoom: fn.zoomPercent() })}>
            <button
              class={stageStyles.stepBtn}
              onClick={() => fn.zoomOut()}
              aria-label={INSTRUMENT_BAR.zoomOut}
            >
              −
            </button>
            <button
              class={stageStyles.stepBtn}
              onClick={() => fn.zoomIn()}
              aria-label={INSTRUMENT_BAR.zoomIn}
            >
              +
            </button>
          </OptionRow>
        </OptionSection>

        {/* A MIDI keyboard reaches the page through Web MIDI. The iPhone's
            web view has none, so in the app the switch connected nothing
            there: a native build draws it, and the section it is alone in,
            only where the web view can ask for a keyboard (Android's can).
            The web draws it in every browser, as it always has. */}
        {IS_NATIVE_BUILD && !webMidiAvailable() ? null : (
          <OptionSection label={PIANO_ROOM.input}>
            <OptionRow label={PIANO_ROOM.midiKeyboard}>
              <button
                classList={{
                  [stageStyles.toggle]: true,
                  [stageStyles.toggleOn]: fn.midiConnected(),
                }}
                onClick={() => {
                  if (fn.midiConnected()) fn.midiDisconnect()
                  else void fn.midiConnect()
                }}
                role="switch"
                aria-checked={fn.midiConnected()}
                aria-label={PIANO_ROOM.midiKeyboard}
              >
                <i />
              </button>
            </OptionRow>
            <Show when={fn.midiDevices().length > 0}>
              <OptionRow label={PIANO_ROOM.midiInput}>
                <select
                  class="dropdown-select-style"
                  value={fn.selectedMidiInputId() ?? ''}
                  aria-label={INSTRUMENT_BAR.midiDevice}
                  onChange={(event) =>
                    fn.selectMidiInput(event.currentTarget.value || null)
                  }
                >
                  <option value="">{INSTRUMENT_BAR.noMidiInput}</option>
                  <For each={fn.midiDevices()}>
                    {(device) => (
                      <option value={device.id}>{device.name}</option>
                    )}
                  </For>
                </select>
              </OptionRow>
            </Show>
          </OptionSection>
        )}

        {/* The hint sends a phone's browser to the desktop site, and its
            button shares the page's own origin. Inside the app that origin
            is the web view's (capacitor://localhost), a link that opens
            nothing for anyone, and "on desktop" is not where the app is.
            A plain conditional on the constant, so the hint, its button
            and their words fold out of a native bundle. */}
        {IS_NATIVE_BUILD ? null : (
          <DesktopHint message="A-B loops, per-track mixing & more, on desktop." />
        )}
      </OptionsSheet>

      {/* ── Song / track picker modals (stage hosts them — the desktop
             host, MidiSongStatusBar, is unmounted on narrow). prefix="fn"
             reuses the same shared MIDI-picker styling the desktop piano
             status bar uses; a bespoke prefix has no CSS. ── */}
      <Show when={props.picker.isModalOpen()}>
        <MidiSongSelectModal
          prefix="fn"
          melodies={props.picker.melodies}
          savedSongs={props.picker.importedSongs}
          selectedId={props.picker.selectedId}
          onClose={() => props.picker.setIsModalOpen(false)}
          onPickMelody={(id) => {
            props.picker.setSelectedId(id)
            props.picker.loadMelody(id)
            props.picker.setIsModalOpen(false)
          }}
          onPickSaved={(s) => {
            props.picker.loadSavedSong(s)
            props.picker.setIsModalOpen(false)
          }}
          onOpenTracks={(s) => props.picker.openTrackModal(s)}
          onDeleteSaved={(id) => props.picker.deleteSong(id)}
        />
      </Show>

      <Show when={props.picker.trackModalSong()}>
        {(song) => (
          <MidiTrackPickerModal
            song={song}
            prefix="fn"
            radioName="piano-stage-score-track"
            pendingScoreId={props.picker.pendingScoreId}
            setPendingScoreId={props.picker.setPendingScoreId}
            pendingBackingIds={props.picker.pendingBackingIds}
            setPendingBackingIds={props.picker.setPendingBackingIds}
            onApply={props.picker.applyTrackSelection}
            onClose={() => props.picker.setTrackModalSong(null)}
            scoreHint={PIANO_ROOM.scoreHint}
          />
        )}
      </Show>
    </div>
  )
}
