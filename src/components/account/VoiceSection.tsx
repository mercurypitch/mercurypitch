// ============================================================
// VoiceSection — your voiceprints, and how they've moved
// ============================================================
//
// The other half of the promise beat 7 makes. Onboarding says "keep
// your twin and watch your range grow"; this is where that turns out
// to be true.
//
// The growth line is `computeDelta`, which already existed — it was
// just anchored to one local baseline. Given a history it becomes a
// real timeline, which is the difference between a novelty and a
// reason to come back in March.
//
// Signed out this still works, on whatever the device holds. The
// difference an account makes is stated rather than hidden behind a
// locked panel.

import type { Component } from 'solid-js'
import { createEffect, createResource, createSignal, For, onCleanup, Show, } from 'solid-js'
import { authVersion } from '@/db/services/user-service'
import type { VoiceprintRecord } from '@/db/services/voiceprint-service'
import { adoptDeviceVoiceprints, adoptionNoticeDue, declineAdoption, listAdoptableVoiceprints, listVoiceprints, } from '@/db/services/voiceprint-service'
import { LegendCaricature, legendThumbSrc, legendTierSrc, } from '@/features/mirror/LegendCaricature'
import { copyVoiceprintRecordLink, linkCopyStatus, renderVoiceprintCard, shareVoiceprintRecord, } from '@/features/mirror/voiceprint-share'
import { openVoiceConstellation } from '@/features/voice-constellation/navigation'
import { trackEvent } from '@/lib/analytics'
import { formatDate, formatPlain, formatSigned } from '@/lib/i18n/format'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import type { MirrorDelta } from '@/lib/mirror/metrics'
import { computeDelta } from '@/lib/mirror/metrics'
import { midiToNoteNameOctave } from '@/lib/note-utils'
import { VOICEPRINT } from '@/lib/voiceprint.messages'
import { showNotification } from '@/stores/notifications-store'
import { VOICE_SECTION } from './voice-section.messages'
import styles from './VoiceSection.module.css'

/** A day in short, "Aug 1, 2026"; nothing for one that cannot be read. */
function dayOf(
  iso: string,
  options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  },
): string {
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? '' : formatDate(date, options)
}

/** What moved, "+3 semitones" and "−2 steadiness"; nothing for the rest. */
function changesIn(moved: MirrorDelta | null): string[] {
  const span = Math.round(moved?.semitones ?? 0)
  const steadiness = Math.round(moved?.steadiness ?? 0)
  const accuracy = Math.round(moved?.accuracy ?? 0)
  const lines: string[] = []
  if (span !== 0) {
    lines.push(
      VOICE_SECTION.semitones(Math.abs(span), { n: formatSigned(span) }),
    )
  }
  if (steadiness !== 0) {
    lines.push(VOICE_SECTION.steadiness({ score: formatSigned(steadiness) }))
  }
  if (accuracy !== 0) {
    lines.push(VOICE_SECTION.accuracy({ score: formatSigned(accuracy) }))
  }
  return lines
}

export interface VoiceSectionProps {
  /** True when signed in — changes what we say about durability. */
  signedIn: boolean
}

export const VoiceSection: Component<VoiceSectionProps> = (props) => {
  // Keyed on authVersion: signing in or out (or switching accounts)
  // changes WHOSE voiceprints these are, and an unkeyed resource kept
  // showing the previous identity's until a manual page reload (owner
  // testing).
  const [prints, { refetch: refetchPrints }] = createResource(authVersion, () =>
    listVoiceprints(),
  )
  const [zoomed, setZoomed] = createSignal(false)

  // Unclaimed device takes (made signed-out, or before tagging existed)
  // are offered to the signed-in account once, explicitly — never
  // uploaded behind its back (shared-PC rule, spec REQ-VPR-011).
  // Re-evaluated when signedIn flips, so registering or signing in from
  // this very panel surfaces the notice without a remount; per-account
  // quiet periods live in the service.
  const [adoptionDone, setAdoptionDone] = createSignal(false)
  const [adopting, setAdopting] = createSignal(false)
  const adoptableCount = () => listAdoptableVoiceprints().length
  const showAdoption = () =>
    props.signedIn &&
    !adoptionDone() &&
    adoptionNoticeDue() &&
    adoptableCount() > 0

  const acceptAdoption = async () => {
    if (adopting()) return
    setAdopting(true)
    try {
      const count = await adoptDeviceVoiceprints()
      if (count > 0) {
        showNotification(
          count === 1 ? VOICE_SECTION.keptOne : VOICE_SECTION.kept(count),
          'success',
        )
      }
      setAdoptionDone(true)
      void refetchPrints()
    } finally {
      setAdopting(false)
    }
  }

  const dismissAdoption = () => {
    declineAdoption()
    setAdoptionDone(true)
  }
  // In the zoom overlay a click on the card flips it (portrait <-> the
  // record's numbers); a click outside closes. Reset on every open.
  const [flipped, setFlipped] = createSignal(false)
  const [flipRequested, setFlipRequested] = createSignal(false)
  const [sharing, setSharing] = createSignal(false)

  const shareLatest = async (variant: 'face' | 'stats') => {
    const record = latest()
    if (record == null || sharing()) return
    setSharing(true)
    try {
      const outcome = await shareVoiceprintRecord(record, variant)
      // Counted whichever way it left: a share sheet, a saved picture, or a
      // saved picture with the link copied beside it. Not on 'dismissed'
      // (the sheet opened and was closed) and not on 'unavailable'.
      if (
        outcome === 'shared' ||
        outcome === 'downloaded' ||
        outcome === 'downloaded-link-copied'
      )
        trackEvent('voice_share')
      if (outcome === 'unavailable')
        showNotification(VOICE_SECTION.noCard, 'info')
      // No share sheet here (a desktop): the picture was saved and the link
      // went to the clipboard. Say so, or the link is there and unknown.
      if (outcome === 'downloaded-link-copied')
        showNotification(VOICE_SECTION.cardSaved, 'success')
      // Firefox and Safari refuse a clipboard write that did not start in
      // the tap, and drawing the card takes longer than that. Point at the
      // button that always works rather than leaving the link unmentioned.
      // In English: no message may hold a dash (lib/i18n/catalog-rules.ts).
      if (outcome === 'downloaded')
        showNotification(
          'Card saved. The link did not copy here — use Copy link for that.',
          'info',
        )
    } finally {
      setSharing(false)
    }
  }

  const [copyingLink, setCopyingLink] = createSignal(false)

  const copyLatestLink = async () => {
    const record = latest()
    // Guarded like the share beside it: every tap mints an id and stores a
    // card, and the store takes ten a minute from one address.
    if (record == null || copyingLink()) return
    setCopyingLink(true)
    try {
      const outcome = await copyVoiceprintRecordLink(record)
      if (outcome === 'copied') trackEvent('voice_link_copied')
      showNotification(
        linkCopyStatus(outcome, 'card').text,
        outcome === 'copied' ? 'success' : 'error',
      )
    } finally {
      setCopyingLink(false)
    }
  }

  /** The raster portrait for the current twin, if one has been drawn. */
  const portraitSrc = (): string | undefined => {
    const twin = latest()?.twin
    if (twin == null || twin === '') return undefined
    return legendTierSrc(twin, 'full')
  }

  /** Small twin portrait for a history chip, when that take has one.
   *  Deliberately the thumb asset, not the full portrait — see
   *  legendThumbSrc for why a 31x downscale mushes at 125%/200% zoom. */
  const historyThumbSrc = (print: VoiceprintRecord): string | undefined => {
    if (print.twin == null || print.twin === '') return undefined
    return legendThumbSrc(print.twin)
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      setZoomed(false)
      // Same reset the backdrop click does — reopening starts on the front.
      setFlipped(false)
      setFlipRequested(false)
    }
  }
  window.addEventListener('keydown', onKeyDown)
  onCleanup(() => window.removeEventListener('keydown', onKeyDown))

  // Solid resources retain their previous value while a keyed refetch is in
  // flight. Treat that retained value as private stale data: account-scoped
  // voiceprints disappear until the new identity's request settles.
  const visiblePrints = (): readonly VoiceprintRecord[] =>
    prints.loading ? [] : (prints() ?? [])
  const latest = (): VoiceprintRecord | null => visiblePrints()[0] ?? null

  // The flip side is the real stats card — the same art the Share button
  // exports. It starts rendering when the portrait opens, but the portrait
  // stays mounted until the result is ready. Solid resources retain their
  // previous value while a new source loads, so tag the result and never
  // expose a card that belongs to another voiceprint.
  const [statsCardRecord, setStatsCardRecord] = createSignal<VoiceprintRecord>()
  const [statsCard] = createResource(statsCardRecord, async (record) => {
    const canvas = await renderVoiceprintCard(record, 'stats')
    return {
      recordId: record.id,
      src: canvas?.toDataURL('image/png') ?? null,
    }
  })

  createEffect(() => {
    if (!prints.loading) return
    setZoomed(false)
    setFlipped(false)
    setFlipRequested(false)
    setStatsCardRecord(undefined)
  })

  const matchingStatsCard = () => {
    const record = latest()
    const card = statsCard()
    return record !== null && card?.recordId === record.id ? card : null
  }

  const matchingStatsSrc = (): string | null => matchingStatsCard()?.src ?? null

  createEffect(() => {
    if (!flipRequested()) return
    const card = matchingStatsCard()
    if (card === null) return

    // A null result means there is no share-card art for this record. End the
    // pending interaction without replacing the known-good portrait.
    if (card.src !== null) setFlipped(true)
    setFlipRequested(false)
  })

  const openPortrait = () => {
    const record = latest()
    if (record === null) return
    setFlipped(false)
    setFlipRequested(false)
    setStatsCardRecord(record)
    setZoomed(true)
  }

  const togglePortraitSide = () => {
    if (flipped()) {
      setFlipped(false)
      setFlipRequested(false)
      return
    }

    if (matchingStatsSrc() !== null) {
      setFlipped(true)
      return
    }

    const record = latest()
    if (record === null) return
    setFlipRequested(true)
    setStatsCardRecord(record)
  }
  const first = (): VoiceprintRecord | null => {
    const all = visiblePrints()
    return all.length > 1 ? (all[all.length - 1] ?? null) : null
  }

  // Growth is measured against the FIRST take, not the previous one:
  // "since you started" is the story, and take-to-take noise would
  // otherwise swamp it.
  const growth = () => {
    const from = first()
    const to = latest()
    if (from === null || to === null) return null
    return computeDelta(from.summary, to.summary)
  }

  /** The newest record's twin, and the notes it reaches from and to. */
  const twin = (): string => latest()?.twin ?? ''
  const notes = (): string => {
    const low = midiToNoteNameOctave(latest()?.summary.lowMidi ?? 0)
    return `${low}–${midiToNoteNameOctave(latest()?.summary.highMidi ?? 0)}`
  }
  const steadiness = (): string =>
    formatPlain(latest()?.summary.steadiness ?? 0)
  const accuracy = (): string =>
    formatPlain(Math.round(latest()?.summary.accuracy ?? 0))

  return (
    <div class={styles.section} data-tour="settings.voice-constellation">
      <h3 class={styles.heading}>{VOICE_SECTION.title}</h3>

      <Show when={showAdoption()}>
        <div class={styles.adoptNotice} data-testid="voiceprint-adopt-notice">
          <p class={styles.adoptText}>
            {adoptableCount() === 1
              ? VOICE_SECTION.foundOne
              : VOICE_SECTION.found(adoptableCount())}
          </p>
          <div class={styles.adoptActions}>
            <button
              type="button"
              class={styles.adoptKeep}
              disabled={adopting()}
              onClick={() => void acceptAdoption()}
            >
              {adopting() ? VOICE_SECTION.saving : VOICE_SECTION.keep}
            </button>
            <button
              type="button"
              class={styles.adoptLater}
              disabled={adopting()}
              onClick={dismissAdoption}
            >
              {VOICE_SECTION.notNow}
            </button>
          </div>
        </div>
      </Show>

      <Show
        when={latest() !== null}
        fallback={
          <p class={styles.empty}>
            {prints.loading ? VOICE_SECTION.looking : VOICE_SECTION.none}
          </p>
        }
      >
        <div class={styles.latest}>
          <Show when={latest()?.twin != null && latest()?.twin !== ''}>
            <Show
              when={portraitSrc() !== undefined}
              fallback={
                <span class={styles.twin} aria-hidden="true">
                  <LegendCaricature legend={latest()?.twin ?? ''} />
                </span>
              }
            >
              {/* A plain <img>, not the SVG the reveal uses. These portraits
                  are 928×1152; an SVG <image> scaled into a thumbnail box
                  gets a cheap resample and the face turns to mush. <img>
                  takes the browser's high-quality downscale path, and the
                  intrinsic width/height let it pick the right mip. */}
              <button
                type="button"
                class={styles.twinBtn}
                onClick={openPortrait}
                title={VOICE_SECTION.fullSize({ singer: twin() })}
                aria-label={VOICE_SECTION.fullSize({ singer: twin() })}
              >
                <img
                  class={styles.twinImg}
                  src={portraitSrc()}
                  width="928"
                  height="1152"
                  alt=""
                  decoding="async"
                />
              </button>
            </Show>
          </Show>
          <div class={styles.latestBody}>
            <div class={styles.voiceHeading}>
              <Show when={latest()?.twin != null && latest()?.twin !== ''}>
                <p class={styles.twinName}>{latest()?.twin}</p>
              </Show>
              <div class={styles.voiceActions}>
                <Show when={latest()?.twin != null && latest()?.twin !== ''}>
                  <button
                    type="button"
                    class={styles.shareBtn}
                    disabled={sharing()}
                    onClick={() => void shareLatest('stats')}
                    title={VOICE_SECTION.shareHint}
                  >
                    {VOICE_SECTION.share}
                  </button>
                </Show>
                {/* The link on its own: a desktop has no share sheet, and a
                    link is what a friend can open. No twin needed — it opens
                    on the numbers either way. */}
                <button
                  type="button"
                  class={styles.shareBtn}
                  data-testid="voiceprint-copy-link"
                  disabled={copyingLink()}
                  onClick={() => void copyLatestLink()}
                  title={VOICE_SECTION.copyLinkHint}
                >
                  {VOICE_SECTION.copyLink}
                </button>
                <button
                  type="button"
                  class={styles.exploreBtn}
                  onClick={openVoiceConstellation}
                >
                  {VOICE_SECTION.explore}
                </button>
              </div>
            </div>
            <div class={styles.stats}>
              <Show when={latest()?.summary.lowMidi != null}>
                <span>
                  {withSlots(VOICE_SECTION.range(slots('notes')), {
                    notes: () => <b>{notes()}</b>,
                  })}
                </span>
              </Show>
              <Show when={latest()?.summary.steadiness != null}>
                <span>
                  {withSlots(VOICE_SECTION.steadiness(slots('score')), {
                    score: () => <b>{steadiness()}</b>,
                  })}
                </span>
              </Show>
              <Show when={latest()?.summary.accuracy != null}>
                <span>
                  {withSlots(VOICE_SECTION.accuracy(slots('score')), {
                    score: () => <b>{accuracy()}</b>,
                  })}
                </span>
              </Show>
            </div>

            <Show when={growth() !== null && first() !== null}>
              <p class={styles.growth}>
                {withSlots(
                  VOICEPRINT.since({
                    date: dayOf(first()?.takenAt ?? ''),
                    ...slots('changes'),
                  }),
                  {
                    changes: () => (
                      <For
                        each={changesIn(growth())}
                        fallback={
                          <span class={styles.growthFlat}>
                            {VOICE_SECTION.steady}
                          </span>
                        }
                      >
                        {(line, i) => (
                          <>
                            {i() > 0 ? ', ' : ''}
                            <b>{line}</b>
                          </>
                        )}
                      </For>
                    ),
                  },
                )}
              </p>
            </Show>
          </div>
        </div>

        <Show when={visiblePrints().length > 1}>
          <ol class={styles.history}>
            <For each={visiblePrints().slice(0, 8)}>
              {(print) => (
                <li class={styles.historyRow}>
                  <Show when={historyThumbSrc(print) !== undefined}>
                    <img
                      class={styles.historyThumb}
                      src={historyThumbSrc(print)}
                      width="120"
                      height="149"
                      alt=""
                      loading="lazy"
                      decoding="async"
                    />
                  </Show>
                  <span class={styles.historyBody}>
                    <span class={styles.historyDate}>
                      {dayOf(print.takenAt)}
                    </span>
                    <span class={styles.historyMeta}>
                      <Show when={print.summary.semitones != null}>
                        {VOICE_SECTION.semitones(print.summary.semitones ?? 0)}
                      </Show>
                    </span>
                  </span>
                </li>
              )}
            </For>
          </ol>
        </Show>

        <p class={styles.note}>
          <Show when={props.signedIn} fallback={<>{VOICE_SECTION.onDevice}</>}>
            {/* In English: no message may hold a dash
                (lib/i18n/catalog-rules.ts). */}
            Kept on your account — every one, on every device you sing on.
          </Show>
        </p>
      </Show>

      {/* Full-size portrait. The thumbnail is deliberately small — this is
          a settings panel, not a gallery — so there has to be a way to
          actually look at the thing you were given. */}
      <Show when={zoomed() && portraitSrc() !== undefined}>
        <div
          class={styles.zoomOverlay}
          role="dialog"
          aria-modal="true"
          aria-label={VOICE_SECTION.portrait({ singer: twin() })}
          onClick={() => {
            setZoomed(false)
            setFlipped(false)
            setFlipRequested(false)
          }}
        >
          {/* Click the card to flip portrait <-> numbers; the backdrop
              closes. stopPropagation keeps the flip from also closing. */}
          <figure
            class={styles.zoomFigure}
            aria-busy={flipRequested()}
            onClick={(event) => {
              event.stopPropagation()
              togglePortraitSide()
            }}
          >
            <Show
              when={!flipped()}
              fallback={
                <Show
                  when={matchingStatsSrc()}
                  fallback={
                    <div class={styles.zoomBack}>
                      <p class={styles.zoomBackTwin}>{latest()?.twin}</p>
                      <p class={styles.zoomBackRange}>{notes()}</p>
                      <p class={styles.zoomBackMeta}>
                        {[
                          VOICE_SECTION.semitones(
                            latest()?.summary.semitones ?? 0,
                          ),
                          VOICE_SECTION.steadiness({ score: steadiness() }),
                          VOICE_SECTION.accuracy({ score: accuracy() }),
                        ].join(' · ')}
                      </p>
                      <p class={styles.zoomBackDate}>
                        {dayOf(latest()?.takenAt ?? '', {})}
                      </p>
                    </div>
                  }
                >
                  {/* The data side is the actual stats card — twin plus
                      the record's numbers — so flipping previews exactly
                      what Share exports. */}
                  {(src) => (
                    <img
                      class={styles.zoomImg}
                      src={src()}
                      alt={`${twin()} — ${VOICE_SECTION.card}`}
                    />
                  )}
                </Show>
              }
            >
              <img
                class={styles.zoomImg}
                src={portraitSrc()}
                width="928"
                height="1152"
                alt={`${twin()} — ${VOICEPRINT.yourTwin}`}
              />
            </Show>
            <figcaption class={styles.zoomCaption}>
              <span class={styles.zoomCaptionText}>
                {latest()?.twin}
                <span class={styles.zoomHint}>
                  {` — ${flipRequested() ? VOICE_SECTION.drawing : VOICE_SECTION.flip}`}
                </span>
              </span>
              {/* Shares the side being looked at: portrait card on the
                  front, the data card on the back. */}
              <button
                type="button"
                class={styles.shareBtn}
                disabled={sharing()}
                title={
                  flipped()
                    ? VOICE_SECTION.shareCard
                    : VOICE_SECTION.sharePortrait
                }
                onClick={(event) => {
                  event.stopPropagation()
                  void shareLatest(flipped() ? 'stats' : 'face')
                }}
              >
                {VOICE_SECTION.share}
              </button>
            </figcaption>
          </figure>
        </div>
      </Show>
    </div>
  )
}

export default VoiceSection
