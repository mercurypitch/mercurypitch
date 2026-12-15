// ============================================================
// Take picker — choose what to analyse
//
// Absorbs the old mobile-only UVR session gallery. The behaviour required by
// docs/specs/ears-vocal-analysis-mobile-sessions.md (REQ-VAM-001…005) lives
// here now, and applies at every viewport rather than only on phones.
// ============================================================

import type { Component } from 'solid-js'
import { For, Show } from 'solid-js'
import { BusyLink } from '@/components/shared'
import { TAB_KARAOKE } from '@/features/tabs/constants'
import { KARAOKE_NIGHT_PATH } from '@/lib/karaoke-night-link'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { isNarrow } from '@/lib/use-viewport'
import { setActiveTab } from '@/stores'
import styles from './AnalysisDashboard.module.css'
import type { AnalysisTake, TakeCapability } from './takes'

const CAPABILITY_LABEL: Record<TakeCapability, string> = {
  audio: 'Full analysis',
  notes: 'Notes only',
  summary: 'Scores only',
}

const CAPABILITY_CLASS: Record<TakeCapability, string> = {
  audio: styles.badgeAudio,
  notes: styles.badgeNotes,
  summary: styles.badgeSummary,
}

const SOURCE_LABEL: Record<AnalysisTake['source'], string> = {
  live: 'Live',
  uvr: 'Song',
  practice: 'Practice',
}

function relativeDay(epochMs: number): string {
  if (!Number.isFinite(epochMs) || epochMs > Date.now()) return ''
  const days = Math.floor((Date.now() - epochMs) / 86_400_000)
  if (days === 0) return 'Today'
  if (days === 1) return 'Yesterday'
  if (days < 30) return `${days}d ago`
  return new Date(epochMs).toLocaleDateString()
}

export interface TakePickerProps {
  takes: AnalysisTake[]
  selectedId: string | null
  onSelect: (take: AnalysisTake) => void
}

export const TakePicker: Component<TakePickerProps> = (props) => {
  // Only the synthetic live take → nothing has been recorded or practiced yet.
  const hasRealTakes = () => props.takes.some((t) => t.source !== 'live')

  // The Karaoke tab, inside this app: where the web sends a wider screen,
  // and where a native build sends every width.
  const openKaraokeTab = () => (
    <button
      type="button"
      class={styles.ghostBtn}
      onClick={() => setActiveTab(TAB_KARAOKE)}
    >
      Open Karaoke
    </button>
  )

  return (
    <section data-tour="analysis.takes">
      <h2 class={styles.pickerLabel}>What to analyse</h2>

      <div class={styles.takeRail} role="listbox" aria-label="Analysis takes">
        <For each={props.takes}>
          {(take) => (
            <button
              type="button"
              role="option"
              aria-selected={props.selectedId === take.id}
              data-testid={`take-${take.id}`}
              class={styles.takeCard}
              classList={{
                [styles.takeCardActive]: props.selectedId === take.id,
              }}
              onClick={() => props.onSelect(take)}
            >
              <span class={styles.takeTitle}>{take.title}</span>
              <span class={styles.takeMeta}>{take.subtitle}</span>
              <span class={styles.takeBadgeRow}>
                <span class={styles.badge}>{SOURCE_LABEL[take.source]}</span>
                <span
                  class={`${styles.badge} ${CAPABILITY_CLASS[take.capability]}`}
                >
                  {CAPABILITY_LABEL[take.capability]}
                </span>
              </span>
              <Show when={take.source !== 'live'}>
                <span class={styles.takeMeta}>
                  {relativeDay(take.createdAt)}
                </span>
              </Show>
            </button>
          )}
        </For>
      </div>

      <Show when={!hasRealTakes()}>
        <p class={styles.empty}>
          Nothing recorded yet. Sing into the mic above, or separate a song in{' '}
          {!IS_NATIVE_BUILD && isNarrow() ? 'Karaoke Night' : 'Karaoke'} to
          analyse a full vocal.{' '}
          {/* On the web, the in-app Karaoke tab is a desk-width surface: a
              header of processing controls and a wide session table. Karaoke
              Night uploads and separates too, and is the one shaped for a
              phone, so that is where a phone is sent.

              A native build ships no Karaoke Night page, and its Karaoke tab
              is the room, shaped for a phone: every width goes to the tab
              there. A plain conditional on the constant, not a Show, so the
              link out and its address fold out of that bundle. */}
          {IS_NATIVE_BUILD ? (
            openKaraokeTab()
          ) : (
            <Show when={isNarrow()} fallback={openKaraokeTab()}>
              {/* A whole other document on the slowest device we ship to, so
                  it says so while it loads. */}
              <BusyLink
                class={styles.ghostBtn}
                href={KARAOKE_NIGHT_PATH}
                busyLabel="Opening Karaoke Night…"
              >
                Open Karaoke Night
              </BusyLink>
            </Show>
          )}
        </p>
      </Show>
    </section>
  )
}
