// ============================================================
// KaraokeMoreSheet: the phone stage's options
// ============================================================
//
// The desktop mixer's capsule has a speed chip and the A, B and loop
// buttons; the phone stage had neither (owner decision 1, 2 October 2026:
// both behind one More button). This is the stage's options sheet (D4: one
// per stage), opened from the header's More, and grouped the way the
// Karaoke room's options are:
//
//   Lyrics   text size; the notes over the lyrics, for a song that has them
//            and for one the stage can find them for (owner, 7 October 2026:
//            the header's toggle ran that analysis, and moving it here must
//            not lose it). With neither there is no row, never a dead
//            switch. The room's options keep their own rule, which offers
//            the notes only once the song has them. Word times, for a song
//            the studio has timed by its vocals: off is its old timing.
//   Playing  the next song by itself; the key, where the plus has its place
//            in the row; speed; the A/B loop.
//
// Autoplay, text size and the notes moved in here from the header, which
// keeps Back, the song, the picture, More and the song list.
//
// The loop's rules are the capsule's. A and B go where the song is playing,
// and B at least 0.1 s after A: the binding places them (StemMixer, with
// placeLoopPoint) and hands back why a point was refused, which shows here,
// in the sheet the singer is looking at, not in a toast over it. The loop
// switch stays off until A and B make a loop (hasPlayableLoop, the rule L,
// the voice commands and the clock follow), and stays reachable while it is
// on.

import type { Component, JSX } from 'solid-js'
import { createSignal, For, Show } from 'solid-js'
import { CHANGE_LYRICS } from '@/components/change-lyrics.messages'
import { HIDE_CONTROLS } from '@/components/hide-controls.messages'
import type { KeyShiftBinding } from '@/components/key-shift/KeyShiftControl'
import { ChevronLeftIcon } from '@/components/mobile/icons'
import { KaraokeKey } from '@/components/mobile/KaraokeKey'
import { OptionSection, OptionsSheet } from '@/components/mobile/OptionsSheet'
import { TvSheetClose } from '@/components/mobile/TvSheetClose'
import { WORD_TIMES } from '@/components/word-times.messages'
import { isTvDevice } from '@/lib/device-tier'
import { hasPlayableLoop } from '@/lib/loop-gap'
import { formatPlaybackSpeed, STEM_MIXER_PLAYBACK_SPEEDS, } from '@/lib/playback-speed-options'
import type { WordTimesSwitch } from '@/lib/word-times-switch'
import styles from './KaraokeMoreSheet.module.css'

/** The lyrics' own options. The stage keeps them; the sheet sets them. */
export interface KaraokeMoreLyrics {
  /** The text sizes, smallest first, named as the room names them. */
  sizes: ReadonlyArray<{
    label: string
    chosen: () => boolean
    choose: () => void
  }>
  /**
   * The notes over the lyrics. The row is there while the song has them
   * (`has`) or the stage can find them (`canFind`: it runs the analysis when
   * the switch goes on), and `finding` is that analysis running. `on` is the
   * stage's word for the switch, which it keeps off until notes are on screen
   * or on their way, so a saved "on" for a song with none reads off here.
   */
  notes: {
    has: () => boolean
    canFind: () => boolean
    finding: () => boolean
    on: () => boolean
    toggle: () => void
  }
  /** The studio's word times, or the timing the song had without them. */
  wordTimes?: WordTimesSwitch
  /** Other lyrics for the song, and the ones it had before. */
  change?: {
    has: () => boolean
    open: () => void
    hasEarlier: () => boolean
    bringBack: () => void
  }
}

/** Speed and the loop. StemMixer builds it from its audio. */
export interface KaraokeMoreBinding {
  speed: () => number
  onSpeed: (speed: number) => void
  loopStart: () => number | null
  loopEnd: () => number | null
  loopOn: () => boolean
  /** Put A or B where the song is playing: why it was refused, or null. */
  onSetPoint: (which: 'A' | 'B') => string | null
  onToggleLoop: () => void
  onClearLoop: () => void
}

interface KaraokeMoreSheetProps {
  isOpen: boolean
  close: () => void
  lyrics: KaraokeMoreLyrics
  /** Speed and the loop, where the stage's host has them. */
  binding?: KaraokeMoreBinding
  /** Auto-hiding stage controls while singing: first row under Playing. */
  hideControls?: { on: () => boolean; toggle: () => void }
  /** Autoplay, where the stage has songs to go on to. */
  autoplay?: { on: () => boolean; toggle: () => void }
  /** The song's key, where no button of the row opens it. */
  songKey?: KeyShiftBinding
}

/** "0:12.3": a loop point to the tenth, the size of the gap rule. */
export function formatLoopPoint(seconds: number): string {
  const tenths = Math.round(Math.max(0, seconds) * 10)
  const m = Math.floor(tenths / 600)
  const s = Math.floor((tenths % 600) / 10)
  return `${m}:${String(s).padStart(2, '0')}.${tenths % 10}`
}

const Switch: Component<{
  on: boolean
  label: string
  disabled?: boolean
  onToggle: () => void
}> = (props) => (
  <button
    type="button"
    class={styles.switch}
    classList={{ [styles.switchOn]: props.on }}
    role="switch"
    aria-checked={props.on}
    aria-label={props.label}
    disabled={props.disabled}
    onClick={() => props.onToggle()}
  >
    <i />
  </button>
)

const Row: Component<{ label: string; sub?: string; children: JSX.Element }> = (
  props,
) => (
  <div class={styles.row}>
    <span class={styles.rowText}>
      <span class={styles.rowLabel}>{props.label}</span>
      <Show when={props.sub}>
        {(sub) => <span class={styles.rowSub}>{sub()}</span>}
      </Show>
    </span>
    {props.children}
  </div>
)

/** What the notes row says under its name: what the song has, or what the
 *  switch will do. */
function notesSubLabel(notes: KaraokeMoreLyrics['notes']): string {
  if (notes.has()) return 'This song has its notes'
  if (notes.finding()) return 'Finding the notes'
  return "Finds this song's notes first"
}

/** Speed, then the A/B loop: the capsule's controls, in a sheet. */
const SpeedAndLoop: Component<{ binding: KaraokeMoreBinding }> = (props) => {
  // Why the last point was refused; cleared by the next one placed.
  const [refusal, setRefusal] = createSignal('')

  const setPoint = (which: 'A' | 'B'): void => {
    setRefusal(props.binding.onSetPoint(which) ?? '')
  }

  // A radio group: one stop in the tab order (the speed playing, or 1x when
  // it is none of these), and the arrow keys move the choice along.
  let speedGroup: HTMLDivElement | undefined
  const tabStop = (): number => {
    const current = props.binding.speed()
    return STEM_MIXER_PLAYBACK_SPEEDS.some((speed) => speed === current)
      ? current
      : 1
  }
  const stepSpeed = (event: KeyboardEvent): void => {
    // A television's remote leaves the row with Up and Down.
    const leaves = event.key === 'ArrowUp' || event.key === 'ArrowDown'
    if (leaves && isTvDevice()) return
    const step =
      event.key === 'ArrowRight' || event.key === 'ArrowDown'
        ? 1
        : event.key === 'ArrowLeft' || event.key === 'ArrowUp'
          ? -1
          : 0
    if (step === 0) return
    event.preventDefault()
    const speeds = STEM_MIXER_PLAYBACK_SPEEDS
    const at = speeds.findIndex((speed) => speed === tabStop())
    const next = (at + step + speeds.length) % speeds.length
    props.binding.onSpeed(speeds[next])
    speedGroup?.querySelectorAll<HTMLElement>('[role="radio"]')[next]?.focus()
  }

  const loopReady = (): boolean =>
    hasPlayableLoop(props.binding.loopStart(), props.binding.loopEnd())
  const switchDisabled = (): boolean => !props.binding.loopOn() && !loopReady()
  const nothingSet = (): boolean =>
    props.binding.loopStart() === null && props.binding.loopEnd() === null

  const point = (which: 'A' | 'B') => {
    // The point is read inside its text, not here: a read here rebuilt the
    // whole row, its button with it, each time the point moved, so a press
    // dropped keyboard and screen-reader focus to the page.
    const shown = (): string => {
      const at =
        which === 'A' ? props.binding.loopStart() : props.binding.loopEnd()
      return at === null ? 'Not set' : formatLoopPoint(at)
    }
    return (
      <div class={styles.point}>
        <span class={styles.pointName} aria-hidden="true">
          {which}
        </span>
        <span
          class={styles.pointTime}
          data-testid={`karaoke-more-point-${which.toLowerCase()}`}
        >
          {shown()}
        </span>
        <button
          type="button"
          class={styles.pointButton}
          onClick={() => setPoint(which)}
        >
          {`Set ${which}`}
        </button>
      </div>
    )
  }

  return (
    <div class={styles.speedAndLoop}>
      <p class={styles.groupLabel}>Speed</p>
      <div
        ref={speedGroup}
        class={styles.speeds}
        role="radiogroup"
        aria-label="Speed"
        onKeyDown={stepSpeed}
      >
        <For each={STEM_MIXER_PLAYBACK_SPEEDS}>
          {(speed) => (
            <button
              type="button"
              class={styles.speed}
              role="radio"
              aria-checked={props.binding.speed() === speed}
              tabIndex={tabStop() === speed ? 0 : -1}
              onClick={() => props.binding.onSpeed(speed)}
            >
              {formatPlaybackSpeed(speed)}
            </button>
          )}
        </For>
      </div>

      <p class={styles.groupLabel}>Loop</p>
      <p class={styles.hint}>
        Set A and B as the song reaches the part you want again.
      </p>
      <div class={styles.points}>
        {point('A')}
        {point('B')}
      </div>
      <p
        class={styles.refusal}
        role="status"
        data-testid="karaoke-more-loop-status"
      >
        {refusal()}
      </p>
      <Row
        label="Loop A to B"
        sub={switchDisabled() ? 'Set A and B to loop' : undefined}
      >
        <Switch
          on={props.binding.loopOn()}
          label="Loop A to B"
          disabled={switchDisabled()}
          onToggle={() => props.binding.onToggleLoop()}
        />
      </Row>
      <button
        type="button"
        class={styles.clear}
        disabled={nothingSet()}
        onClick={() => {
          setRefusal('')
          props.binding.onClearLoop()
        }}
      >
        Clear loop
      </button>
    </div>
  )
}

export const KaraokeMoreSheet: Component<KaraokeMoreSheetProps> = (props) => (
  <OptionsSheet
    isOpen={props.isOpen}
    close={() => props.close()}
    ariaLabel="More"
  >
    <TvSheetClose close={() => props.close()} />
    <div class={styles.body} data-testid="karaoke-more-sheet">
      <OptionSection label="Lyrics">
        <Row label="Text size">
          <span class={styles.segments} role="group" aria-label="Text size">
            <For each={props.lyrics.sizes}>
              {(size) => (
                <button
                  type="button"
                  class={styles.segment}
                  aria-pressed={size.chosen()}
                  onClick={() => size.choose()}
                >
                  {size.label}
                </button>
              )}
            </For>
          </span>
        </Row>
        <Show when={props.lyrics.notes.has() || props.lyrics.notes.canFind()}>
          <Row
            label="Show notes over the lyrics"
            sub={notesSubLabel(props.lyrics.notes)}
          >
            <Switch
              on={props.lyrics.notes.on()}
              label="Show notes over the lyrics"
              onToggle={() => props.lyrics.notes.toggle()}
            />
          </Row>
        </Show>
        <Show when={props.lyrics.wordTimes?.available()}>
          <Row label={WORD_TIMES.followVocals}>
            <Switch
              on={props.lyrics.wordTimes?.on() === true}
              label={WORD_TIMES.followVocals}
              onToggle={() => props.lyrics.wordTimes?.toggle()}
            />
          </Row>
        </Show>
        <Show when={props.lyrics.change}>
          {(change) => (
            <>
              <button
                type="button"
                class={`${styles.row} ${styles.goRow}`}
                aria-haspopup="dialog"
                onClick={() => change().open()}
              >
                <span class={styles.rowLabel}>
                  {change().has()
                    ? CHANGE_LYRICS.changeLyrics
                    : CHANGE_LYRICS.findLyrics}
                </span>
                <ChevronLeftIcon />
              </button>
              <Show when={change().hasEarlier()}>
                <Row label={CHANGE_LYRICS.earlier}>
                  <button
                    type="button"
                    class={styles.segment}
                    onClick={() => change().bringBack()}
                  >
                    {CHANGE_LYRICS.bringBack}
                  </button>
                </Row>
              </Show>
            </>
          )}
        </Show>
      </OptionSection>

      <OptionSection label="Playing">
        <Show when={props.hideControls}>
          {(hideControls) => (
            <Row label={HIDE_CONTROLS.hideControls}>
              <Switch
                on={hideControls().on()}
                label={HIDE_CONTROLS.hideControls}
                onToggle={() => hideControls().toggle()}
              />
            </Row>
          )}
        </Show>
        <Show when={props.autoplay}>
          {(autoplay) => (
            <Row label="Play the next song automatically">
              <Switch
                on={autoplay().on()}
                label="Play the next song automatically"
                onToggle={() => autoplay().toggle()}
              />
            </Row>
          )}
        </Show>
        <Show when={props.songKey}>
          {(songKey) => (
            <div class={styles.songKey} data-testid="karaoke-more-key">
              <p class={styles.groupLabel}>Key</p>
              <KaraokeKey binding={songKey()} />
            </div>
          )}
        </Show>
        <Show when={props.binding}>
          {(binding) => <SpeedAndLoop binding={binding()} />}
        </Show>
      </OptionSection>
    </div>
  </OptionsSheet>
)
