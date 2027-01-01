// ============================================================
// Beat — your voiceprints, at full size
// ============================================================
//
// Offered instead of the 90-second measurement to someone who has
// already done it. Before this beat existed, a returning visitor was
// asked to "map my whole voice" as if the app had never met them, and
// the only place their takes appeared at all was a row of 31px chips
// in Settings → account.
//
// The card here is the SAME art the Share button exports
// (`renderVoiceprintCard`), so what they are looking at is exactly
// what they can post. Oldest to newest along the rail reads as a
// timeline of a voice changing, which is the whole reason to keep more
// than one.
//
// Rendering is per-record and lazy: each card is a canvas built from a
// 928x1152 portrait, and a singer with a dozen takes must not pay for
// twelve of them on mount.
//
// "Make another voiceprint" sits beside the beat's way on (owner decision
// V12, 11 Oct 2026): it opens the Voice Mirror for a fresh take. The one-way-
// out rule (V1, V8) is about leaving the flow for nothing; this leaves it
// for the thing a returning singer may have come back to do. The way on
// leads to the four questions while the person's plan is due, so it says
// "Make my plan" then, and "See my map" once the plan is answered.

import type { Component } from 'solid-js'
import { createMemo, createResource, createSignal, For, onCleanup, onMount, Show, } from 'solid-js'
import type { VoiceprintRecord } from '@/db/services/voiceprint-service'
import { renderVoiceprintCard } from '@/features/mirror/voiceprint-share'
import { formatDate } from '@/lib/i18n/format'
import { midiToNoteNameOctave } from '@/lib/note-utils'
import { VOICEPRINT } from '@/lib/voiceprint.messages'
import styles from '../onboarding.module.css'
import { VOICEPRINT_BEATS } from './voiceprint-beats.messages'

export interface BeatPrintsProps {
  /** Newest first — the order `listVoiceprints` returns. */
  records: readonly VoiceprintRecord[]
  /**
   * True while the person's plan is due: the way on leads to the four
   * questions, and its label says so.
   */
  planDue?: boolean
  /** On to the four questions while the plan is due, else the Map. */
  onContinue: () => void
  /** A fresh take, in the Voice Mirror. */
  onAnother: () => void
  /** Open the saved match map without leaving this returning-user beat. */
  onExplore: () => void
}

/** "Oct 10, 2026", or nothing for a day that is none. */
function takenOn(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return formatDate(date, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

/** "G2 to E5", or null when the take never captured a range. */
function formatRange(record: VoiceprintRecord): string | null {
  const low = record.summary.lowMidi
  const high = record.summary.highMidi
  if (low == null || high == null) return null
  return VOICEPRINT.notes({
    low: midiToNoteNameOctave(low),
    high: midiToNoteNameOctave(high),
  })
}

/**
 * One card. It renders only once it has been scrolled anywhere near
 * the viewport — see the file header for why that matters.
 */
const PrintCard: Component<{
  record: VoiceprintRecord
  hero?: boolean
}> = (props) => {
  const [near, setNear] = createSignal(false)
  let host: HTMLDivElement | undefined

  onMount(() => {
    // The hero is on screen by definition; everything else waits.
    if (props.hero === true || host === undefined) {
      setNear(true)
      return
    }
    if (typeof IntersectionObserver === 'undefined') {
      setNear(true)
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        setNear(true)
        observer.disconnect()
      },
      { rootMargin: '200px' },
    )
    observer.observe(host)
    onCleanup(() => observer.disconnect())
  })

  const [art] = createResource(
    () => (near() ? props.record : undefined),
    async (record) => {
      const canvas = await renderVoiceprintCard(record, 'face')
      return canvas?.toDataURL('image/png') ?? null
    },
  )

  const range = () => formatRange(props.record)

  return (
    <div
      ref={host}
      class={`${styles.printCard} ${props.hero === true ? styles.printHero : ''}`}
    >
      <Show
        when={art() != null}
        fallback={
          // No twin portrait was ever drawn for this take (or the art
          // failed to load). Say what the record actually holds rather
          // than showing a broken frame.
          <div class={styles.printFallback}>
            <span class={styles.printFallbackRange}>
              {range() ?? VOICEPRINT_BEATS.noPicture}
            </span>
          </div>
        }
      >
        <img
          class={styles.printImg}
          src={art() as string}
          alt={VOICEPRINT_BEATS.picture({
            date: takenOn(props.record.takenAt),
          })}
        />
      </Show>
      <p class={styles.printMeta}>
        <Show when={props.record.twin != null && props.record.twin !== ''}>
          <span class={styles.printTwin}>{props.record.twin}</span>
        </Show>
        <span class={styles.printDate}>{takenOn(props.record.takenAt)}</span>
        <Show when={range() !== null}>
          <span class={styles.printRange}>{range()}</span>
        </Show>
      </p>
    </div>
  )
}

export const BeatPrints: Component<BeatPrintsProps> = (props) => {
  const latest = createMemo<VoiceprintRecord | null>(
    () => props.records[0] ?? null,
  )
  // Oldest first along the rail: a timeline reads left to right, and
  // the newest one is already the hero above it.
  const rest = createMemo<VoiceprintRecord[]>(() =>
    props.records.slice(1).reverse(),
  )

  const count = () => props.records.length

  return (
    <div class={`${styles.beat} ${styles.beatWide}`} data-beat="prints">
      <p class={styles.eyebrow}>{VOICEPRINT_BEATS.count(count())}</p>
      <h1 class={styles.headline}>{VOICEPRINT_BEATS.soFar}</h1>
      <p class={styles.sub}>
        {count() > 1 ? VOICEPRINT_BEATS.newestFirst : VOICEPRINT_BEATS.onlyTake}
      </p>

      <Show when={latest() !== null}>
        <PrintCard record={latest() as VoiceprintRecord} hero />
      </Show>

      <Show when={rest().length > 0}>
        <p class={styles.sideLabel}>{VOICEPRINT_BEATS.earlier}</p>
        <div class={styles.printRail}>
          <For each={rest()}>{(record) => <PrintCard record={record} />}</For>
        </div>
      </Show>

      <div class={styles.actions}>
        <button
          type="button"
          class={styles.primary}
          onClick={() => props.onContinue()}
        >
          {VOICEPRINT_BEATS.onTo(props.planDue === true ? 'plan' : 'map')}
        </button>
        <button
          type="button"
          class={styles.secondary}
          onClick={() => props.onAnother()}
        >
          {VOICEPRINT_BEATS.makeAnother}
        </button>
        <button
          type="button"
          class={styles.secondary}
          onClick={() => props.onExplore()}
        >
          {VOICEPRINT_BEATS.explore}
        </button>
      </div>
    </div>
  )
}

export default BeatPrints
