// ============================================================
// Voice Mirror — the twin, met mid-run
// ============================================================
//
// The reveal the first visit and the app play (src/components/twin-reveal),
// over the whole page: the singer's range lights up, the card turns, and
// there is the legend. Where it cannot be shown, the same twin in a panel.

import type { Component } from 'solid-js'
import { createEffect, createMemo, createSignal, Show } from 'solid-js'
import type { RevealAhead } from '@/components/twin-reveal/reveal-loader'
import { twinMatch } from '@/components/twin-reveal/reveal-loader'
import type { RevealState } from '@/components/twin-reveal/TwinRevealDoor'
import { TwinRevealDoor } from '@/components/twin-reveal/TwinRevealDoor'
import type { ShareStatus } from '@/lib/card-share'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import { isolateKeys } from '@/lib/keyboard-isolation'
import type { RangeResult } from '@/lib/mirror/metrics'
import { useFocusTrap } from '@/lib/use-focus-trap'
import { useScrollLock } from '@/lib/use-scroll-lock'
import { VOICEPRINT } from '@/lib/voiceprint.messages'
import { IconLink, IconSpark } from './icons'
import { legendArt, LegendCaricature, legendTierSrc } from './LegendCaricature'
import { MIRROR_RUN } from './mirror-run.messages'
import { ShareStatusNote } from './MirrorResults'
import { TrustInfo } from './TrustInfo'
import { twinPeekLine } from './twin-peek-line'
import { voiceTypeName } from './voice-type-name'

export interface TwinPeekProps {
  /** The range the twin follows from. */
  range: RangeResult
  /** Holds the card, printed while the singer read what the hold is. */
  ahead: RevealAhead
  /** Back after a reload: the twin was met before it. */
  seen: boolean
  /** Why the mic will not open for the notes to come, or null. */
  micTrouble: string | null
  shareStatus: ShareStatus | null
  onGo: () => void
  onCopyLink: () => void
}

export const TwinPeek: Component<TwinPeekProps> = (props) => {
  const [state, setState] = createSignal<RevealState>('away')
  const over = createMemo(() => state() !== 'away')
  let box: HTMLDivElement | undefined
  useFocusTrap(() => box, {
    isOpen: over,
    isolateKeyboard: isolateKeys,
    initialFocus: () => box,
  })
  createEffect(() => {
    if (over()) useScrollLock()
  })

  return (
    <Show when={twinMatch(props.range)} keyed>
      {(match) => (
        <TwinRevealDoor
          box={{
            ref: (el) => (box = el),
            role: 'dialog',
            'aria-modal': 'true',
            'aria-label': VOICEPRINT.yourTwin,
            tabIndex: -1,
            style: { position: 'fixed', 'z-index': '500' },
          }}
          ahead={props.ahead}
          match={match}
          seen={props.seen}
          go={MIRROR_RUN.addAccuracy}
          takes={MIRROR_RUN.fiveNotes}
          onGo={() => props.onGo()}
          note={props.shareStatus?.text}
          trouble={props.micTrouble}
          more={
            <button
              type="button"
              data-testid="mirror-peek-copy-link"
              onClick={() => props.onCopyLink()}
            >
              <IconLink size={18} />
              {MIRROR_RUN.copyLink}
            </button>
          }
          onState={setState}
          fallback={<TwinPanel {...props} legend={match.twin} />}
        />
      )}
    </Show>
  )
}

/** The twin in a panel of the page, for a browser without the reveal. */
const TwinPanel: Component<TwinPeekProps & { legend: string }> = (props) => (
  <section class="mirror-panel mirror-peek">
    <TrustInfo />
    {/* The same treatment as the results card's back face — full-bleed
        portrait under a scrim with the caption over it — rather than a
        thumbnail. This is the payoff landing, so the twin gets the frame.
        Held at the portraits' native 4:5 so nothing is cropped away; the
        square share card does its own 1:1 crop later. */}
    <div
      class="mirror-peek-card"
      classList={{
        'has-image': legendTierSrc(props.legend, 'full') !== undefined,
      }}
    >
      <Show
        when={legendTierSrc(props.legend, 'full')}
        fallback={
          <div class="mirror-legend-portrait">
            <LegendCaricature legend={props.legend} />
          </div>
        }
      >
        {(src) => (
          <>
            {/* Tier picked by the browser from real device pixels rather than
                by arithmetic here: box width x DPR, so zoom, DPR and
                orientation are all handled at once and the mushy-caricature
                failure cannot come back. `sizes` mirrors .mirror-peek-card's
                width — keep them in sync. If a browser rejects the min()
                expression it falls back to 100vw and over-picks `full`, which
                errs sharp. */}
            <img
              class="mirror-back-img"
              src={src()}
              srcset={`${legendTierSrc(props.legend, 'mid') ?? src()} 360w, ${src()} 928w`}
              sizes="min(400px, 82vw, 35vh)"
              alt=""
            />
            <div class="mirror-back-scrim" />
          </>
        )}
      </Show>
      <div class="mirror-legend-caption">
        <span class="mirror-legend-kicker">
          <IconSpark size={10} />
          {` ${VOICEPRINT.yourTwin} `}
          <IconSpark size={10} />
        </span>
        <strong class="mirror-legend-name">{props.legend}</strong>
        <span class="mirror-legend-epithet">
          {legendArt(props.legend).epithet}
        </span>
        <Show when={props.range.voiceHint}>
          {(hint) => (
            <span class="mirror-legend-type">
              {withSlots(VOICEPRINT.typeRange(slots('type')), {
                type: () => voiceTypeName(hint()),
              })}
            </span>
          )}
        </Show>
      </div>
    </div>
    <p>{twinPeekLine(props.legend, props.range.voiceHint)}</p>
    <div class="mirror-actions">
      <button class="mirror-cta mirror-cta-ready" onClick={() => props.onGo()}>
        {MIRROR_RUN.addAccuracy}
      </button>
      {/* Quiet on purpose: the button above is the way on, and this must not
          compete with it. But the twin is what people want to show someone,
          and this is where they meet it. */}
      <button
        type="button"
        class="mirror-textbtn mirror-peek-link"
        data-testid="mirror-peek-copy-link"
        onClick={() => props.onCopyLink()}
      >
        <IconLink size={16} />
        {MIRROR_RUN.copyLink}
      </button>
      <Show when={props.micTrouble}>
        {(trouble) => <p class="mirror-error">{trouble()}</p>}
      </Show>
    </div>
    <p class="mirror-dim">{MIRROR_RUN.fiveNotes}</p>
    <ShareStatusNote status={props.shareStatus} />
  </section>
)
