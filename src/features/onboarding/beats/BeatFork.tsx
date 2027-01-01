// ============================================================
// Beat 3 — Fork
// ============================================================
//
// One screen, one button (owner decisions V2 and V8, 10-11 Oct 2026).
// The voiceprint is what a new singer came for, so after the first note
// the only button leads into it. This screen used to offer two cards of
// equal weight, "Map my whole voice" and "Take me in", and one visitor
// in seven took the second: a choice they made before they knew what the
// first one gave them. Leaving is still one tap away, but it is the
// small "Not now" at the top right of the frame (FirstLight's rail),
// never a second button beside this one.
//
// The headline asks about RANGE on purpose. The legend twin is a range
// match (`singerForRange`; legend-catalog.ts holds nothing but ranges),
// so "sings like you" would promise a comparison of tone the app never
// makes.
//
// The body's numbers are the voiceprint beat's own: four steps (glide up,
// glide down, hold, match five), 79 seconds of timed stages (37 of them
// singing, 32 counting in) plus the four "I'm ready" gates. If BeatVoiceprint's script
// changes, this sentence changes with it.
//
// Someone who has ALREADY mapped their voice gets a different fork: their
// voiceprints, shown at full size, rather than a second measurement they
// did not ask for, and under that "Make another voiceprint", which opens
// the Voice Mirror (owner decision V12, 11 Oct 2026; V1 and V8 cover the
// first-run path).

import type { Component, JSX } from 'solid-js'
import { Show } from 'solid-js'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import { noteArticle } from '@/lib/note-utils'
import type { OnboardingTrack } from '../flow'
import styles from '../onboarding.module.css'
import { VOICEPRINT_BEATS } from './voiceprint-beats.messages'

/**
 * What beat 2 heard, in one sentence, on the returning singer's fork. It
 * says "an A3", never "a A3": A, E and F are read out loud starting on a
 * vowel sound.
 */
const sang = (note: string): JSX.Element =>
  withSlots(VOICEPRINT_BEATS.sang(noteArticle(note), slots('note')), {
    note: () => note,
  })

/** What is on file, and since when, as one sentence and what to do with it. */
function onFile(count: number, date: string | null): JSX.Element {
  const one = count === 1
  if (date === null) {
    return one ? VOICEPRINT_BEATS.oneOnFile : VOICEPRINT_BEATS.onFile(count)
  }
  const line = one
    ? VOICEPRINT_BEATS.oneOnFileFrom(slots('date'))
    : VOICEPRINT_BEATS.onFileFrom(count, slots('date'))
  return withSlots(line, { date: () => date })
}

export interface BeatForkProps {
  /** The note heard at beat 2, e.g. 'G3'. Null if the mic was skipped. */
  firstNote: string | null
  /** Voiceprints already on file for this visitor. */
  savedCount: number
  /** When the newest one was taken, already formatted. Null if none. */
  savedWhen: string | null
  onChoose: (track: OnboardingTrack) => void
  /** A returning singer's fresh take, in the Voice Mirror. */
  onAnother: () => void
}

export const BeatFork: Component<BeatForkProps> = (props) => (
  <div class={styles.beat} data-beat="fork">
    <Show
      when={props.savedCount > 0}
      fallback={
        <>
          <p class={styles.eyebrow}>{VOICEPRINT_BEATS.firstNote}</p>
          <h1 class={styles.headline}>{VOICEPRINT_BEATS.whichLegend}</h1>
          <p class={styles.sub}>{VOICEPRINT_BEATS.whatItTakes}</p>
          <div class={styles.actions}>
            <button
              type="button"
              class={`${styles.primary} ${styles.primaryLarge}`}
              onClick={() => props.onChoose('full')}
            >
              {VOICEPRINT_BEATS.findMyTwin}
            </button>
          </div>
        </>
      }
    >
      <p class={styles.eyebrow}>{VOICEPRINT_BEATS.welcomeBack}</p>
      <h1 class={styles.headline}>{VOICEPRINT_BEATS.alreadyMapped}</h1>
      <p class={styles.sub}>
        <Show when={props.firstNote !== null}>
          {sang(props.firstNote ?? '')}{' '}
        </Show>
        {onFile(props.savedCount, props.savedWhen)}
      </p>
      <div class={styles.actions}>
        <button
          type="button"
          class={`${styles.primary} ${styles.primaryLarge}`}
          onClick={() => props.onChoose('gallery')}
        >
          {VOICEPRINT_BEATS.see(props.savedCount === 1 ? 'one' : 'all')}
        </button>
        <button
          type="button"
          class={styles.secondary}
          onClick={() => props.onAnother()}
        >
          {VOICEPRINT_BEATS.makeAnother}
        </button>
      </div>
    </Show>
  </div>
)

export default BeatFork
