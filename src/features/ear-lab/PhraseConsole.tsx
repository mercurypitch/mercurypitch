// ============================================================
// PhraseConsole — the ladder a phrase is tapped back on.
//
// Eight rungs, 1 to the tonic above, and a strip that shows what
// has been tapped so far in solfège (in numbers where Do Re Mi are
// the names of the notes, degree-words.ts), so the player can see
// the phrase forming and take one note back. The console never says
// whether a note was right until the whole phrase is in — a note-
// by-note verdict would turn recall into a guessing game.
// ============================================================

import type { JSX } from 'solid-js'
import { For, Show } from 'solid-js'
import type { MicState } from '@/components/room-kit/mic-state'
import { scaleDegreeWord } from '@/lib/ear/degree-words'
import { PHRASE_DEGREES } from '@/lib/ear/phrase'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import { micLevelFraction } from '@/lib/mic-level'
import { IconMic } from './ear-icons'
import { EAR_STAGE } from './ear-stage.messages'
import { ConsoleLink, Pads, StagePad } from './EarStage'
import styles from './EarStage.module.css'

interface PhraseConsoleProps {
  expectedLength: number
  answered: readonly number[]
  armed: boolean
  label: string
  /** The rungs; eight, 1 to the tonic above, unless told otherwise. */
  degrees?: readonly number[]
  /** The word in the strip and under a rung; the scale's own unless
   *  told. A word that is only the rung's number stands in the strip
   *  alone: the rung says it already. */
  words?: (degree: number) => string
  onTap: (degree: number) => void
  onUndo: () => void
}

/** The notes in so far, of the phrase's ("2 of 4"), each count a text of
 *  its own as the strip always drew them. */
function phraseCount(count: number, length: number): JSX.Element[] {
  return withSlots(EAR_STAGE.phraseCount(length, slots('count', 'n')), {
    count: () => count,
    n: () => length,
  })
}

export function PhraseConsole(props: PhraseConsoleProps): JSX.Element {
  const degrees = () => props.degrees ?? PHRASE_DEGREES
  const word = (degree: number) => (props.words ?? scaleDegreeWord)(degree)
  const under = (degree: number): string | undefined =>
    word(degree) === String(degree) ? undefined : word(degree)
  return (
    <>
      <div
        class={styles.phraseStrip}
        data-testid="ear-phrase-strip"
        aria-live="polite"
        aria-label={EAR_STAGE.phraseSoFar}
      >
        <For each={props.answered}>
          {(degree) => (
            <span class={styles.phraseChip} data-chip="">
              {word(degree)}
            </span>
          )}
        </For>
        <span class={styles.phraseCount} data-count="">
          {phraseCount(props.answered.length, props.expectedLength)}
        </span>
        <Show when={props.armed && props.answered.length > 0}>
          <ConsoleLink onClick={() => props.onUndo()}>
            {EAR_STAGE.takeOneBack}
          </ConsoleLink>
        </Show>
      </div>
      <Pads columns={degrees().length} compact label={props.label}>
        <For each={degrees()}>
          {(degree) => (
            <StagePad
              keycap={String(degree)}
              label={degree === 8 ? '1′' : String(degree)}
              sub={under(degree)}
              disabled={!props.armed}
              onClick={() => props.onTap(degree)}
            />
          )}
        </For>
      </Pads>
      <Show when={degrees().includes(8)}>
        <p class={styles.ladderHint}>{EAR_STAGE.topRung}</p>
      </Show>
    </>
  )
}

/** Where a sung answer is, for its mic: the window open on the answer,
 *  closed at the reveal, and waiting while the phrase plays. */
export function sungMicState(phase: string): MicState {
  if (phase === 'answer') return 'sing'
  if (phase === 'reveal') return 'done'
  return 'wait'
}

interface SungStripProps {
  /** The notes the mic has heard so far, as degrees. */
  degrees: readonly number[]
  expectedLength: number
  words?: (degree: number) => string
  /** Input level 0..1 (RMS); the lamp glows with it. */
  level: number
  /** The window is open: the lamp is lit. */
  listening: boolean
}

/** The same strip a tapped answer fills, filled live by the mic: a
 *  lamp that glows with the input, then each note heard, in its word. */
export function SungStrip(props: SungStripProps): JSX.Element {
  const word = (degree: number) => (props.words ?? scaleDegreeWord)(degree)
  return (
    <div
      class={styles.phraseStrip}
      data-testid="ear-phrase-strip"
      aria-live="polite"
      aria-label={EAR_STAGE.micSoFar}
    >
      <span
        class={styles.micLamp}
        classList={{ [styles.micLampOn]: props.listening }}
        style={{ '--mic-level': String(micLevelFraction(props.level)) }}
        data-testid="ear-mic-lamp"
        data-on={props.listening ? '' : undefined}
        aria-hidden="true"
      >
        <IconMic size={14} />
      </span>
      <For each={props.degrees}>
        {(degree) => (
          <span class={styles.phraseChip} data-chip="">
            {word(degree)}
          </span>
        )}
      </For>
      <span class={styles.phraseCount} data-count="">
        {phraseCount(props.degrees.length, props.expectedLength)}
      </span>
    </div>
  )
}
