// ============================================================
// Glass, the results of a session
// ============================================================
//
// What broke and on which rep, the numbers of the last one, what changed
// since the first and since the last visit, and the card with the ways to
// pass it on. It is laid over the pane, which stays on its stage.

import type { Component } from 'solid-js'
import { Show } from 'solid-js'
import { supportsImageClipboard } from '@/lib/card-share'
import type { RepMetrics } from '@/lib/glass/metrics'
import type { GlassSessionState } from '@/lib/glass/session'
import { centSign, formatFixed, formatHundredths, percentSign, } from '@/lib/i18n/format'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import { midiToNoteNameOctave } from '@/lib/note-utils'
import { trackGlass } from './funnel'
import { GLASS_RESULTS } from './glass-results.messages'
import { GLASS_TAKES } from './glass-takes.messages'

export const ResultsPanel: Component<{
  session: GlassSessionState
  fatigue: number
  saveInFlight: boolean
  /** Cross-visit baseline delta ("Since Tue: lock +0.8s"), if any. */
  sinceLine: string | null
  shareStatus: string | null
  storyFormat: boolean
  onToggleFormat: () => void
  onShare: () => void
  onCopy: () => void
  onAgain: () => void
}> = (props) => {
  const shattered = (): boolean => props.session.shatterRep !== null
  const last = (): RepMetrics | undefined =>
    props.session.repMetrics[props.session.repMetrics.length - 1]
  const first = (): RepMetrics | undefined => props.session.repMetrics[0]
  const deltaLine = (): string | null => {
    const a = first()
    const b = last()
    if (
      a === undefined ||
      b === undefined ||
      a === b ||
      a.meanAbsCents === null ||
      b.meanAbsCents === null ||
      a.meanAbsCents === 0
    ) {
      return null
    }
    const gain = Math.round((1 - b.meanAbsCents / a.meanAbsCents) * 100)
    return gain > 0
      ? GLASS_RESULTS.tighter({ percent: formatHundredths(gain) })
      : null
  }
  const target = (): string =>
    props.session.targetMidi === null
      ? '—'
      : midiToNoteNameOctave(props.session.targetMidi)

  const title = (): string => {
    const rep = props.session.shatterRep
    if (rep === null) return GLASS_RESULTS.waiting({ note: target() })
    return rep === 1 ? GLASS_RESULTS.firstTry : GLASS_RESULTS.onRep({ rep })
  }

  return (
    // Overlay ON the pane (a sibling of the stage host: the renderer's
    // mount() replaceChildren()s the host, so this can't live inside it).
    <div
      class="glass-results-overlay glass-panel-clear"
      aria-busy={props.saveInFlight}
    >
      <p class="glass-dim glass-announce-eyebrow">
        {GLASS_RESULTS.outcome(shattered() ? 'broke' : 'held')}
      </p>
      <h2>{title()}</h2>
      <div class="glass-metrics">
        <div class="glass-metric">
          <span class="glass-metric-k">{GLASS_RESULTS.target}</span>
          <span class="glass-metric-v">{target()}</span>
        </div>
        <div class="glass-metric">
          <span class="glass-metric-k">{GLASS_RESULTS.reps}</span>
          <span class="glass-metric-v">{props.session.repMetrics.length}</span>
        </div>
        <Show when={last()?.meanAbsCents != null}>
          <div class="glass-metric">
            <span class="glass-metric-k">{GLASS_RESULTS.precision}</span>
            <span class="glass-metric-v">
              ±{Math.min(999, Math.round(last()?.meanAbsCents ?? 0))}
              {centSign()}
            </span>
          </div>
        </Show>
        <div class="glass-metric">
          <span class="glass-metric-k">{GLASS_RESULTS.bestLock}</span>
          <span class="glass-metric-v">
            {withSlots(GLASS_TAKES.seconds(slots('n')), {
              n: () => formatFixed(last()?.bestLockSec ?? 0, 1),
            })}
          </span>
        </div>
        <Show when={!shattered()}>
          <div class="glass-metric">
            <span class="glass-metric-k">{GLASS_RESULTS.integrity}</span>
            <span class="glass-metric-v">
              {Math.round((1 - props.fatigue) * 100)}
              {percentSign()}
            </span>
          </div>
        </Show>
      </div>
      <Show when={deltaLine()}>
        <p class="glass-delta">{deltaLine()}</p>
      </Show>
      <Show when={props.sinceLine}>
        <p class="glass-dim">{props.sinceLine}</p>
      </Show>
      <Show when={!shattered()}>
        <p class="glass-dim">{GLASS_RESULTS.newGlass}</p>
      </Show>
      <div class="glass-actions">
        <button class="glass-cta" onClick={() => props.onShare()}>
          {GLASS_RESULTS.share}
        </button>
        <Show when={supportsImageClipboard()}>
          <button
            class="glass-cta glass-cta-secondary"
            onClick={() => props.onCopy()}
            title={GLASS_RESULTS.copyHint}
          >
            {GLASS_RESULTS.copy}
          </button>
        </Show>
        <button
          type="button"
          class="glass-fx-pill"
          classList={{ on: props.storyFormat }}
          aria-pressed={props.storyFormat}
          onClick={() => props.onToggleFormat()}
          title={GLASS_RESULTS.storyHint}
        >
          {GLASS_RESULTS.story(props.storyFormat ? 'on' : 'off')}
        </button>
      </div>
      <Show when={props.shareStatus}>
        <p class="glass-dim">{props.shareStatus}</p>
      </Show>
      <div class="glass-actions">
        <button
          class="glass-cta glass-cta-secondary"
          disabled={props.saveInFlight}
          onClick={() => props.onAgain()}
        >
          {GLASS_RESULTS.again}
        </button>
        <a
          class="glass-cta glass-cta-secondary"
          href="/#/exercises"
          target="_blank"
          rel="noopener"
          onClick={() => trackGlass('glass_cta_app_click')}
        >
          {GLASS_RESULTS.train}
        </a>
      </div>
    </div>
  )
}
