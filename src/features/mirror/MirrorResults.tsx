// ============================================================
// Voice Mirror: the results, guided and free, and the status line
// ============================================================
//
// What MirrorApp shows once a take has landed: the guided run's results with
// their card, the Free Sing's, the range test's own summary, and the line
// that says what became of a shared card. The run, its session and the card
// itself stay in MirrorApp; these components are handed all of it.

import type { Component } from 'solid-js'
import { createSignal, For, lazy, Show, Suspense } from 'solid-js'
import { StoreChips } from '@/components/shared/StoreChips'
import type { ShareStatus } from '@/lib/card-share'
import { supportsImageClipboard } from '@/lib/card-share'
import { formatFixed } from '@/lib/i18n/format'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import { MIC_PANEL } from '@/lib/mic-panel.messages'
import type { FreeSingResult } from '@/lib/mirror/free-sing'
import type { MirrorResult, RangeResult } from '@/lib/mirror/metrics'
import { singerForRange } from '@/lib/mirror/singer-match'
import { midiToNoteNameOctave } from '@/lib/note-utils'
import { VOICEPRINT } from '@/lib/voiceprint.messages'
import type { CardFormat } from './card-renderer'
import { CardOptionsSheet } from './CardOptionsSheet'
import type { MirrorEntryIntent } from './entry-intent'
import { STORE_CHIP_EVENTS, trackFunnel } from './funnel'
import { IconAlert, IconCheck, IconCopy, IconLink, IconMore, IconRocket, IconShare, IconSpark, } from './icons'
import { MIRROR_RESULTS } from './mirror-results.messages'
import { MirrorAccountAsk } from './MirrorAccountAsk'
import type { RevealMode } from './RevealCard'
import { RevealCard } from './RevealCard'
import type { ThenAndNowView } from './ThenAndNowPanel'
import { voiceTypeName } from './voice-type-name'

// The weekly Check-up's then and now: a chunk of its own, loaded once a run
// lands and only drawn when the history holds a week (ThenAndNowPanel.tsx).
export const loadThenAndNow = () => import('./ThenAndNowPanel')
const ThenAndNowPanel = lazy(async () =>
  loadThenAndNow().then((m) => ({ default: m.ThenAndNowPanel })),
)

/**
 * What just happened to the card or its link, said where the buttons are.
 *
 * A pill rather than a gray line: this is the only thing on screen that says
 * a link is now on the clipboard, and the line it replaced was small enough
 * to miss entirely. Announced as well as shown -- the clipboard is silent.
 */
export const ShareStatusNote: Component<{ status: ShareStatus | null }> = (
  props,
) => (
  <>
    {/* Mounted whether or not there is anything to say. A live region that
        arrives already carrying its text is usually not announced at all --
        a screen reader has to be watching the node before it changes -- and
        a link reaching the clipboard makes no sound of its own. */}
    <span class="mirror-spoken" role="status" aria-live="polite">
      {props.status?.text ?? ''}
    </span>
    <Show when={props.status}>
      <p
        class="mirror-sharestatus"
        data-tone={props.status?.tone}
        aria-hidden="true"
      >
        <Show
          when={props.status?.tone === 'ok'}
          fallback={<IconAlert size={17} />}
        >
          <IconCheck size={17} />
        </Show>
        <span>{props.status?.text}</span>
      </p>
    </Show>
  </>
)

/** The Free Sing result. */
export const FreeResults: Component<{
  result: FreeSingResult | null
  shareStatus: ShareStatus | null
  onShare: () => void
  onCopy: () => void
  onAgain: () => void
  onStartOver: () => void
  appUrl: string
}> = (props) => {
  const r = (): FreeSingResult | null => props.result
  const style = (): 'mover' | 'sustainer' | 'both' => {
    const agility = r()?.agilityMovesPerSec ?? 0
    if (agility >= 0.8) return 'mover'
    return agility <= 0.3 ? 'sustainer' : 'both'
  }
  return (
    <section class="mirror-panel mirror-results">
      <Show
        when={r()}
        fallback={
          <>
            <h2>{MIRROR_RESULTS.notEnough}</h2>
            <p class="mirror-dim">{MIRROR_RESULTS.quieterRoom}</p>
            <button class="mirror-cta" onClick={() => props.onAgain()}>
              {MIC_PANEL.tryAgain}
            </button>
          </>
        }
      >
        <h1 class="mirror-hero">
          {r()?.range?.lowNote ?? '—'} – {r()?.range?.highNote ?? '—'}
          <span class="mirror-hero-sub">{` · ${MIRROR_RESULTS.inUse}`}</span>
        </h1>
        <p class="mirror-chip">
          {withSlots(MIRROR_RESULTS.livesAround(slots('note', 'notes')), {
            note: () => r()?.homeNote,
            notes: () => (
              <>
                {r()?.tessituraLowNote}–{r()?.tessituraHighNote}
              </>
            ),
          })}
        </p>
        <Show when={r()?.phrases}>
          <div class="mirror-stat">
            <h3>{MIRROR_RESULTS.breath}</h3>
            <p>
              {withSlots(
                MIRROR_RESULTS.phrases(
                  r()?.phrases?.count ?? 0,
                  slots('n', 'median', 'longest'),
                ),
                {
                  n: () => r()?.phrases?.count,
                  median: () => formatFixed(r()?.phrases?.medianSec ?? 0, 1),
                  longest: () => formatFixed(r()?.phrases?.longestSec ?? 0, 1),
                },
              )}
              {` ${MIRROR_RESULTS.breathSays((r()?.phrases?.longestSec ?? 0) >= 6 ? 'solid' : 'building')}`}
            </p>
          </div>
        </Show>
        <div class="mirror-stat">
          <h3>{MIRROR_RESULTS.style}</h3>
          <p>{MIRROR_RESULTS.styleSays(style())}</p>
        </div>
        <Show when={r()?.vibrato}>
          <div class="mirror-stat">
            <h3>{MIRROR_RESULTS.vibrato}</h3>
            <p>
              {withSlots(
                MIRROR_RESULTS.vibratoFree(
                  r()?.vibrato?.extentCents ?? 0,
                  slots('rate', 'n'),
                ),
                {
                  rate: () => formatFixed(r()?.vibrato?.rateHz ?? 0, 1),
                  n: () => r()?.vibrato?.extentCents,
                },
              )}
            </p>
          </div>
        </Show>
        <div class="mirror-actions">
          <button class="mirror-cta" onClick={() => props.onShare()}>
            <IconShare size={20} />
            {MIRROR_RESULTS.shareMine}
          </button>
          <Show when={supportsImageClipboard()}>
            <button
              class="mirror-cta mirror-cta-secondary"
              onClick={() => props.onCopy()}
              title={MIRROR_RESULTS.copyHint}
            >
              <IconCopy />
              {MIRROR_RESULTS.copy}
            </button>
          </Show>
          <button
            class="mirror-cta mirror-cta-secondary"
            onClick={() => props.onAgain()}
          >
            {MIRROR_RESULTS.singAgain}
          </button>
          <a
            class="mirror-cta mirror-cta-secondary"
            href={props.appUrl}
            target="_blank"
            rel="noopener"
            onClick={() => trackFunnel('cta_app_click')}
          >
            <IconRocket />
            {MIRROR_RESULTS.openApp}
          </a>
          <button
            class="mirror-cta mirror-cta-secondary"
            onClick={() => props.onStartOver()}
          >
            {MIRROR_RESULTS.startOver}
          </button>
        </div>
        <ShareStatusNote status={props.shareStatus} />
        <StoreChips
          onChipClick={(store) =>
            trackFunnel(STORE_CHIP_EVENTS.freeSing[store])
          }
        />
      </Show>
    </section>
  )
}

/** The Voice Mirror result. */
export const Results: Component<{
  entryIntent: MirrorEntryIntent
  result: MirrorResult
  deltaLine: string | null
  /** The weekly Check-up's then and now, when the history holds a week. It
   *  takes the change line's place while it shows. */
  thenAndNow?: ThenAndNowView | null
  /** Start the guided run again from the then-and-now panel. */
  onSingAgain?: () => void
  shareStatus: ShareStatus | null
  revealed: boolean
  revealMode: RevealMode
  /** Twin share/copy variant available (revealed + portrait decoded). */
  twinReady: boolean
  /** Card option: include the pitch glide trace on shared cards. */
  includeTrace: boolean
  onToggleTrace: () => void
  /** Card option: the exported shape, square (1:1) or story (9:16). */
  cardFormat: CardFormat
  onToggleFormat: () => void
  /** Card option: draw the trace over the twin card too (default off). */
  twinTrace: boolean
  onToggleTwinTrace: () => void
  /** Card option: the run's data block on the twin card (default off). */
  twinData: boolean
  onToggleTwinData: () => void
  onToggleReveal: () => void
  onShare: () => void
  onShareTwin: () => void
  onCopy: () => void
  /** Put this take's link on the clipboard. */
  onCopyLink: () => void
  onCosmic: () => void
  onStartOver: () => void
  appUrl: string
  voiceprintRef: (el: HTMLDivElement) => void
}> = (props) => {
  // Local to the results screen: the sheet is a view state, not part of the
  // run, so it must not survive a Start over or leak into the session.
  const [sheetOpen, setSheetOpen] = createSignal(false)
  const range = (): MirrorResult['range'] => props.result.range
  const accuracy = (): MirrorResult['accuracy'] => props.result.accuracy
  const steadiness = (): MirrorResult['steadiness'] => props.result.steadiness
  const hits = (): number =>
    accuracy()?.takes.filter((t) => t.band === 'bullseye' || t.band === 'hit')
      .length ?? 0
  const drift = (): number => steadiness()?.driftCentsPerSec ?? 0
  const wobble = (): number => steadiness()?.wobbleSdCents ?? 0
  const legend = (): string | null => singerForRange(range())

  // The card's data lives only in canvas pixels; this is its spoken and
  // machine-readable summary (RevealCard aria-label).
  const frontLabel = (): string | undefined => {
    const r = range()
    if (r === null) return undefined
    const readings = [
      VOICEPRINT.notes({ low: r.lowNote, high: r.highNote }),
      MIRROR_RESULTS.semitones(r.semitones),
    ]
    const heard = accuracy()
    const held = steadiness()
    if (heard !== null) {
      readings.push(MIRROR_RESULTS.score('accuracy', { score: heard.score }))
    }
    if (held !== null) {
      readings.push(MIRROR_RESULTS.score('steadiness', { score: held.score }))
    }
    return MIRROR_RESULTS.voiceprintSays({ readings: readings.join(', ') })
  }

  return (
    <section class="mirror-panel mirror-results">
      <Show when={(props.thenAndNow ?? null) === null && props.deltaLine}>
        <p class="mirror-delta">{props.deltaLine}</p>
      </Show>

      {/* The range test's result leads with the range, and the voice-type
          test's with the same block: its closest voice-type overlap is the
          answer that door asked for. */}
      <Show
        when={
          (props.entryIntent === 'vocal-range' ||
            props.entryIntent === 'voice-type') &&
          range() !== null
        }
      >
        <VocalRangeResultSummary range={range() as RangeResult} />
      </Show>

      <Show when={props.thenAndNow}>
        {(view) => (
          <Suspense>
            <ThenAndNowPanel
              view={view()}
              format={props.cardFormat}
              onSingAgain={() => props.onSingAgain?.()}
            />
          </Suspense>
        )}
      </Show>

      {/* The voiceprint card centered, with the detail "notes" flanking it
          (left / right on desktop, stacked under it on mobile). */}
      <div class="mirror-results-grid">
        <Show when={accuracy()}>
          <div class="mirror-notecard mirror-notecard-left">
            <div class="mirror-notecard-head">
              <span class="mirror-notecard-label">
                {VOICEPRINT.reading('accuracy')}
              </span>
              <span class="mirror-notecard-score">{accuracy()?.score}</span>
            </div>
            <div class="mirror-pips">
              <For each={accuracy()?.takes}>
                {(take) => (
                  <span
                    class={`mirror-pip mirror-pip-${take.band}`}
                    title={MIRROR_RESULTS.lamp(take.band, {
                      note: midiToNoteNameOctave(take.targetMidi),
                    })}
                  />
                )}
              </For>
            </div>
            {/* What the five notes did, and nothing about the ear: the task
                measured the voice (REQ-GVC-045). */}
            <p>
              {withSlots(
                MIRROR_RESULTS.hits(
                  accuracy()?.takes.length ?? 0,
                  slots('hits', 'n'),
                ),
                {
                  hits: () => hits(),
                  n: () => accuracy()?.takes.length,
                },
              )}
              {hits() >= 3 ? '' : ` ${MIRROR_RESULTS.baseline}`}
            </p>
            <Show when={accuracy()?.scoopMedianMs !== null}>
              <p class="mirror-note-sub">
                {(accuracy()?.scoopMedianMs ?? 0) > 120
                  ? MIRROR_RESULTS.scoop({ ms: accuracy()?.scoopMedianMs ?? 0 })
                  : MIRROR_RESULTS.onset({
                      ms: accuracy()?.scoopMedianMs ?? 0,
                    })}
              </p>
            </Show>
          </div>
        </Show>

        <div class="mirror-card-col">
          <RevealCard
            legend={legend()}
            voiceType={range()?.voiceHint ?? null}
            mode={props.revealMode}
            revealed={props.revealed}
            frontLabel={frontLabel()}
            onToggle={props.onToggleReveal}
            mountFront={props.voiceprintRef}
          />
          <Show when={!range()}>
            <p class="mirror-dim">{MIRROR_RESULTS.noRange}</p>
          </Show>
        </div>

        <Show when={steadiness()}>
          <div class="mirror-notecard mirror-notecard-right">
            <div class="mirror-notecard-head">
              <span class="mirror-notecard-label">
                {VOICEPRINT.reading('steadiness')}
              </span>
              <span class="mirror-notecard-score">{steadiness()?.score}</span>
            </div>
            <p>
              {withSlots(
                MIRROR_RESULTS[drift() < 0 ? 'driftFlat' : 'driftSharp'](
                  Math.round(wobble()),
                  slots('drift', 'n'),
                ),
                {
                  drift: () => formatFixed(Math.abs(drift()), 1),
                  n: () => formatFixed(wobble(), 0),
                },
              )}
            </p>
            <Show when={steadiness()?.vibrato}>
              <p class="mirror-note-sub">
                {withSlots(
                  MIRROR_RESULTS.vibratoIs(
                    steadiness()?.vibrato?.extentCents ?? 0,
                    slots('rate', 'n'),
                  ),
                  {
                    rate: () =>
                      formatFixed(steadiness()?.vibrato?.rateHz ?? 0, 1),
                    n: () => steadiness()?.vibrato?.extentCents,
                  },
                )}
              </p>
            </Show>
          </div>
        </Show>
      </div>

      {/* The reward moment shows one decision: share the card. Everything that
          tunes the export, plus the lesser actions, moves into the sheet behind
          the overflow control: reachable in one tap, absent until wanted.
          `Open MercuryPitch` stays on screen deliberately: it is the funnel's
          conversion CTA and must not need a disclosure to be found. */}
      <div class="mirror-actions mirror-actions-hero">
        <div class="mirror-share-row">
          <button
            class="mirror-cta mirror-cta-hero"
            onClick={() => props.onShare()}
            title={MIRROR_RESULTS.shareHint}
          >
            <IconShare size={20} />
            {MIRROR_RESULTS.share}
          </button>
          <Show when={props.twinReady}>
            <button
              class="mirror-cta mirror-cta-hero mirror-cta-twin"
              onClick={() => props.onShareTwin()}
              title={MIRROR_RESULTS.shareTwinHint}
            >
              <IconSpark size={18} />
              {MIRROR_RESULTS.shareTwin}
            </button>
          </Show>
        </div>
        <div class="mirror-actions-sub">
          {/* On screen rather than in the sheet: on a desktop there is no
              share sheet, so this is the only way the link leaves at all,
              and the link is what brings a friend back. */}
          <button
            type="button"
            class="mirror-cta mirror-cta-secondary mirror-cta-sm"
            data-testid="mirror-copy-link"
            onClick={() => props.onCopyLink()}
            title={MIRROR_RESULTS.copyLinkHint}
          >
            <IconLink />
            {MIRROR_RESULTS.copyLink}
          </button>
          <a
            class="mirror-cta mirror-cta-secondary mirror-cta-sm"
            href={props.appUrl}
            target="_blank"
            rel="noopener"
            onClick={() => trackFunnel('cta_app_click')}
          >
            <IconRocket />
            {MIRROR_RESULTS.openApp}
          </a>
          <button
            type="button"
            class="mirror-cta mirror-cta-secondary mirror-cta-sm mirror-cta-more"
            aria-haspopup="dialog"
            aria-expanded={sheetOpen()}
            onClick={() => setSheetOpen(true)}
          >
            <IconMore size={18} />
            {MIRROR_RESULTS.options}
          </button>
        </div>
        <button class="mirror-textbtn" onClick={() => props.onStartOver()}>
          {MIRROR_RESULTS.startOver}
        </button>
      </div>

      <CardOptionsSheet
        isOpen={sheetOpen()}
        onClose={() => setSheetOpen(false)}
        twinReady={props.twinReady}
        includeTrace={props.includeTrace}
        onToggleTrace={() => props.onToggleTrace()}
        cardFormat={props.cardFormat}
        onToggleFormat={() => props.onToggleFormat()}
        twinTrace={props.twinTrace}
        onToggleTwinTrace={() => props.onToggleTwinTrace()}
        twinData={props.twinData}
        onToggleTwinData={() => props.onToggleTwinData()}
        canCopy={supportsImageClipboard()}
        onCopy={() => props.onCopy()}
        onCosmic={() => props.onCosmic()}
      />
      <ShareStatusNote status={props.shareStatus} />
      <StoreChips
        onChipClick={(store) => trackFunnel(STORE_CHIP_EVENTS.results[store])}
      />
      <p class="mirror-foot">{MIRROR_RESULTS.saved}</p>
      {/* Last, under the shares: the ask for a browser with no account
          (owner rule, 11 Oct 2026). Never shown to an account holder. */}
      <MirrorAccountAsk />
    </section>
  )
}

export interface VocalRangeResultSummaryProps {
  range: RangeResult
}

/** Semantic, range-first result for visitors who entered through the range
 *  test. The voiceprint remains the visual hero; this gives the measured
 *  answer and its limitations a truthful DOM representation before it. */
export function VocalRangeResultSummary(props: VocalRangeResultSummaryProps) {
  return (
    <div class="mirror-range-result">
      <p class="mirror-progress">{MIRROR_RESULTS.rangeResult}</p>
      <h1 class="mirror-hero">
        {withSlots(MIRROR_RESULTS.yourRange(slots('notes')), {
          notes: () => (
            <>
              {props.range.lowNote}–{props.range.highNote}
            </>
          ),
        })}
      </h1>
      <p class="mirror-chip">
        {withSlots(
          MIRROR_RESULTS.semitones(props.range.semitones, slots('n')),
          { n: () => props.range.semitones },
        )}
        <Show when={props.range.voiceHint !== null}>
          {' '}
          {withSlots(`· ${MIRROR_RESULTS.closest(slots('type'))}`, {
            type: () => voiceTypeName(props.range.voiceHint ?? ''),
          })}
        </Show>
      </p>
      <p class="mirror-dim mirror-range-note">{MIRROR_RESULTS.rangeNote}</p>
    </div>
  )
}
