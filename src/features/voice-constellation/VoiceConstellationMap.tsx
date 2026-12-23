// ============================================================
// Voice Constellation Map — the map, its readout and a portrait's details.
// ============================================================
//
// Everything the constellation shows, without the chrome around it. The web
// route (VoiceConstellationSurface) wraps it in a full-screen dialog with its
// own top bar; the native app's page (VoiceConstellationPage) sits under the
// shell's own bar, which keeps the status bar and the way back.
//
// This is deliberately a reveal map, not a celebrity browser. Every legend's
// name and broad voice band are visible, but an unmatched position renders a
// CSS mystery scene with no image element or portrait URL. Saved voiceprints
// are the only source of current and past reveals.

import type { Component } from 'solid-js'
import { createSignal, For, Show } from 'solid-js'
import { Portal } from 'solid-js/web'
import { Sparkles, Voice, X } from '@/components/icons'
import { BusyLink } from '@/components/shared'
import { legendArt, LegendCaricature, legendTierSrc, } from '@/features/mirror/LegendCaricature'
import { formatDate } from '@/lib/i18n/format'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import { WEBSITE_URL } from '@/lib/legal-links'
import type { VoiceTypeBandId } from '@/lib/mirror/legend-catalog'
import { VOICE_LEGENDS, VOICE_TYPE_BANDS } from '@/lib/mirror/legend-catalog'
import type { VoiceConstellationLegend } from '@/lib/mirror/voice-constellation'
import { LEGEND_PORTRAITS } from '@/lib/native-build'
import { useFocusTrap } from '@/lib/use-focus-trap'
import { VOICE_NAMES } from '@/lib/voice-names.messages'
import type { HistoryMode, VoiceConstellationController, } from './useVoiceConstellation'
import { voiceCase } from './useVoiceConstellation'
import { CONSTELLATION } from './voice-constellation.messages'
import styles from './VoiceConstellationSurface.module.css'

export const VOICE_LEGENDS_URL = `${WEBSITE_URL}/voice-legends/`

/** The day of a voiceprint, or nothing where none is known. */
function dayOf(iso: string | undefined): string {
  if (iso === undefined) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return formatDate(date, { year: 'numeric', month: 'short', day: 'numeric' })
}

/** A voice type by name. Its id is what code goes by, never what is drawn. */
const voiceName = (band: VoiceTypeBandId): string =>
  VOICE_NAMES.name(voiceCase(band))

/** When a revealed singer was matched: by the newest voiceprint, or before. */
const matchOf = (legend: VoiceConstellationLegend): 'current' | 'past' =>
  legend.state === 'current' ? 'current' : 'past'

const MysteryPortrait: Component = () => (
  <div class={styles.mystery} aria-hidden="true">
    <span class={styles.mysteryOrbit} />
    <span class={styles.mysteryFigure} />
  </div>
)

const LegendCardBody: Component<{
  legend: VoiceConstellationLegend
  mode: HistoryMode
}> = (props) => {
  const isRevealed = (): boolean =>
    props.mode === 'ready' && props.legend.state !== 'unmatched'
  // Resolve a grid-sized asset only after saved history has opened this
  // position. Mystery cards never call the asset resolver at all.
  const portraitSrc = (): string | undefined =>
    isRevealed() ? legendTierSrc(props.legend.name, 'mid') : undefined

  return (
    <>
      <div class={styles.portraitFrame}>
        <Show
          when={portraitSrc()}
          fallback={
            // A matched singer is never a mystery: with no picture to show
            // (LEGEND_PORTRAITS off), they are drawn.
            <Show when={isRevealed()} fallback={<MysteryPortrait />}>
              <LegendCaricature
                legend={props.legend.name}
                class={styles.portrait}
              />
            </Show>
          }
        >
          {(src) => (
            <img
              class={styles.portrait}
              src={src()}
              width="928"
              height="1152"
              loading="lazy"
              decoding="async"
              alt={CONSTELLATION.portrait(matchOf(props.legend), {
                name: props.legend.name,
              })}
            />
          )}
        </Show>
        <span class={styles.statePill}>
          {CONSTELLATION.state(
            props.mode === 'ready' ? props.legend.state : props.mode,
          )}
        </span>
      </div>
      <div class={styles.legendCopy}>
        <span class={styles.legendBand}>{voiceName(props.legend.band)}</span>
        <h3>{props.legend.name}</h3>
        <Show
          when={isRevealed()}
          fallback={
            <p>
              {CONSTELLATION.hidden(
                props.mode === 'ready' ? 'unmatched' : props.mode,
              )}
            </p>
          }
        >
          <p>
            {withSlots(CONSTELLATION.matched(slots('date')), {
              date: () => dayOf(props.legend.matchedAt),
            })}
          </p>
        </Show>
      </div>
    </>
  )
}

const LegendCard: Component<{
  legend: VoiceConstellationLegend
  mode: HistoryMode
  onOpen: (legend: VoiceConstellationLegend) => void
}> = (props) => {
  const isRevealed = (): boolean =>
    props.mode === 'ready' && props.legend.state !== 'unmatched'

  return (
    <li
      class={styles.legendCard}
      classList={{
        [styles.legendCurrent]:
          props.mode === 'ready' && props.legend.state === 'current',
        [styles.legendPast]:
          props.mode === 'ready' && props.legend.state === 'past',
        [styles.legendPending]: props.mode !== 'ready',
        [styles.legendInteractive]: isRevealed(),
      }}
      data-legend-card={props.legend.id}
      data-legend-state={
        props.mode === 'ready' ? props.legend.state : props.mode
      }
    >
      <Show
        when={isRevealed()}
        fallback={<LegendCardBody legend={props.legend} mode={props.mode} />}
      >
        <button
          type="button"
          class={styles.legendCardButton}
          aria-haspopup="dialog"
          aria-label={CONSTELLATION.openPortrait({ name: props.legend.name })}
          onClick={() => props.onOpen(props.legend)}
        >
          <LegendCardBody legend={props.legend} mode={props.mode} />
        </button>
      </Show>
    </li>
  )
}

const DetailPortrait: Component<{ src: string; name: string }> = (props) => {
  const [loaded, setLoaded] = createSignal(false)

  return (
    <img
      class={styles.detailPortrait}
      classList={{ [styles.detailPortraitLoaded]: loaded() }}
      src={props.src}
      width="928"
      height="1152"
      loading="eager"
      decoding="async"
      alt={CONSTELLATION.caricature({ name: props.name })}
      onLoad={() => setLoaded(true)}
    />
  )
}

const LegendDetailDialog: Component<{
  legend: VoiceConstellationLegend
  position: number
  total: number
  voiceprintHref?: string
  safeArea?: boolean
  onClose: () => void
  onPrevious: () => void
  onNext: () => void
}> = (props) => {
  let dialog: HTMLElement | undefined
  let closeButton: HTMLButtonElement | undefined

  const imageSrc = (): string | undefined =>
    legendTierSrc(props.legend.name, 'full')
  const band = () =>
    VOICE_TYPE_BANDS.find((candidate) => candidate.id === props.legend.band)

  useFocusTrap(() => dialog, {
    isOpen: () => true,
    onClose: () => props.onClose(),
    initialFocus: () => closeButton,
  })

  return (
    <Portal>
      <section
        ref={dialog}
        class={styles.detailBackdrop}
        classList={{ [styles.detailBackdropSafe]: props.safeArea === true }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="voice-legend-detail-name"
        aria-describedby="voice-legend-detail-note"
        tabindex="-1"
        onClick={(event) => {
          if (event.target === event.currentTarget) props.onClose()
        }}
        onKeyDown={(event) => {
          if (props.total < 2) return
          if (event.key === 'ArrowLeft') {
            event.preventDefault()
            props.onPrevious()
          } else if (event.key === 'ArrowRight') {
            event.preventDefault()
            props.onNext()
          }
        }}
      >
        <div class={styles.detailPanel}>
          <button
            ref={closeButton}
            type="button"
            class={styles.detailClose}
            onClick={() => props.onClose()}
            aria-label={CONSTELLATION.closeDetails}
            title={CONSTELLATION.closeDetails}
          >
            <X />
          </button>

          <div class={styles.detailArt}>
            <Show
              when={imageSrc()}
              keyed
              fallback={
                <LegendCaricature
                  legend={props.legend.name}
                  class={`${styles.detailPortrait} ${styles.detailPortraitLoaded}`}
                />
              }
            >
              {(src) => <DetailPortrait src={src} name={props.legend.name} />}
            </Show>
            <span class={styles.detailState}>
              {CONSTELLATION.state(matchOf(props.legend))}
            </span>
          </div>

          <div class={styles.detailCopy}>
            <div>
              <span class={styles.detailBand}>
                {voiceName(props.legend.band)}
              </span>
              <h2 id="voice-legend-detail-name">{props.legend.name}</h2>
              <p class={styles.detailEpithet}>
                {legendArt(props.legend.name).epithet}
              </p>
            </div>

            <p class={styles.detailMatchStory}>
              {CONSTELLATION.matchStory(matchOf(props.legend))}
            </p>

            <dl class={styles.detailFacts}>
              <div>
                <dt>{CONSTELLATION.neighborhood}</dt>
                <dd>{voiceName(props.legend.band)}</dd>
              </div>
              <div>
                <dt>{CONSTELLATION.referenceRange}</dt>
                <dd>{band()?.rangeLabel ?? CONSTELLATION.broadGuide}</dd>
              </div>
              <div>
                <dt>{CONSTELLATION.revealed}</dt>
                <dd>{dayOf(props.legend.matchedAt)}</dd>
              </div>
            </dl>

            <p id="voice-legend-detail-note" class={styles.detailNote}>
              {CONSTELLATION.placed({
                voice: VOICE_NAMES.nameInLine(voiceCase(props.legend.band)),
              })}
            </p>

            <div class={styles.detailActions}>
              <div class={styles.detailNav} aria-label={CONSTELLATION.browse}>
                <button
                  type="button"
                  disabled={props.total < 2}
                  onClick={() => props.onPrevious()}
                >
                  {CONSTELLATION.previous}
                </button>
                <span>
                  {withSlots(
                    CONSTELLATION.position(props.total, slots('position', 'n')),
                    {
                      position: () => props.position,
                      n: () => props.total,
                    },
                  )}
                </span>
                <button
                  type="button"
                  disabled={props.total < 2}
                  onClick={() => props.onNext()}
                >
                  {CONSTELLATION.next}
                </button>
              </div>
              <Show when={props.voiceprintHref}>
                {(href) => (
                  <BusyLink
                    href={href()}
                    busyLabel={CONSTELLATION.openingMirror}
                  >
                    {CONSTELLATION.makeAnother}
                  </BusyLink>
                )}
              </Show>
            </div>
          </div>
        </div>
      </section>
    </Portal>
  )
}

export interface VoiceConstellationPartProps {
  state: VoiceConstellationController
  /**
   * Where a new voiceprint is made, or nothing where the host has no such
   * page: the native bundle carries no `/mirror`, so its page offers none.
   */
  voiceprintHref?: string
}

/** The open portrait's details, over everything, while one is open. */
export function VoiceConstellationDetail(
  props: VoiceConstellationPartProps & {
    /** Keep the dialog's controls clear of the status bar and home bar. */
    safeArea?: boolean
  },
) {
  return (
    <Show when={props.state.selectedLegend()}>
      {(legend) => (
        <LegendDetailDialog
          legend={legend()}
          position={props.state.selectedPosition()}
          total={props.state.revealedLegends().length}
          voiceprintHref={props.voiceprintHref}
          safeArea={props.safeArea}
          onClose={() => props.state.closeLegend()}
          onPrevious={() => props.state.stepSelectedLegend(-1)}
          onNext={() => props.state.stepSelectedLegend(1)}
        />
      )}
    </Show>
  )
}

/** The readout, the notices, the band map and the gallery, in page order. */
export function VoiceConstellationBody(props: VoiceConstellationPartProps) {
  const mode = () => props.state.mode()
  /** Why there is nothing to read out, while there is not. */
  const unread = () => (mode() === 'loading' ? 'loading' : 'error')
  const constellation = () => props.state.constellation()

  return (
    <>
      <div class={styles.intro}>
        <div class={styles.introCopy}>
          <p class={styles.eyebrow}>
            <Sparkles /> {CONSTELLATION.journey}
          </p>
          <h1 id="voice-constellation-title">{CONSTELLATION.title}</h1>
          <p id="voice-constellation-intro" class={styles.lede}>
            {CONSTELLATION.lede}
          </p>
        </div>

        <aside class={styles.readout} aria-label={CONSTELLATION.status}>
          <span class={styles.readoutLabel}>{CONSTELLATION.latest}</span>
          <Show
            when={mode() === 'ready'}
            fallback={
              <>
                <strong>{CONSTELLATION.waiting(unread())}</strong>
                <p>{CONSTELLATION.waitingText(unread())}</p>
              </>
            }
          >
            <strong>
              {constellation().currentTwin ?? CONSTELLATION.noMatch}
            </strong>
            <p>{props.state.rangeStory()}</p>
            <div class={styles.revealCount}>
              <span>{props.state.savedMatchCount()}</span>{' '}
              <small>
                {CONSTELLATION.savedMatches(props.state.savedMatchCount())}
              </small>
            </div>
          </Show>
        </aside>
      </div>

      <Show when={props.state.prints.loading}>
        <p class={styles.status} role="status">
          {CONSTELLATION.restoring}
        </p>
      </Show>
      <Show when={props.state.prints.error !== undefined}>
        <div class={styles.error} role="alert">
          <div>
            <strong>{CONSTELLATION.failedLead}</strong>
            <p>{CONSTELLATION.failedText}</p>
          </div>
          <button type="button" onClick={() => props.state.refetch()}>
            {CONSTELLATION.tryAgain}
          </button>
        </div>
      </Show>

      <Show when={mode() === 'ready' && props.state.records().length === 0}>
        <div class={styles.emptyState}>
          <span aria-hidden="true">
            <Voice />
          </span>
          <div>
            <strong>{CONSTELLATION.emptyLead}</strong>
            <p>{CONSTELLATION.emptyText}</p>
          </div>
          <Show when={props.voiceprintHref}>
            {(href) => <a href={href()}>{CONSTELLATION.makeVoiceprint}</a>}
          </Show>
        </div>
      </Show>

      <div class={styles.mapHeading}>
        <div>
          <p class={styles.eyebrow}>{CONSTELLATION.lowToHigh}</p>
          <h2>{CONSTELLATION.map}</h2>
        </div>
        <div class={styles.key} aria-label={CONSTELLATION.mapKey}>
          <span class={styles.keyCurrent}>{CONSTELLATION.key('current')}</span>
          <span class={styles.keyPast}>{CONSTELLATION.key('past')}</span>
          <span class={styles.keyMystery}>{CONSTELLATION.key('mystery')}</span>
        </div>
      </div>

      <div class={styles.bandMap}>
        <For each={props.state.bandGroups()}>
          {(group) => (
            <section class={styles.bandSection}>
              <div class={styles.bandHeader}>
                <span class={styles.bandIndex} aria-hidden="true" />
                <div>
                  <h2>{voiceName(group.band.id)}</h2>
                  <p>
                    {withSlots(CONSTELLATION.bandRange(slots('range')), {
                      range: () => group.band.rangeLabel,
                    })}
                  </p>
                </div>
              </div>
              <ul class={styles.legendGrid}>
                <For each={group.legends}>
                  {(legend) => (
                    <LegendCard
                      legend={legend}
                      mode={mode()}
                      onOpen={(revealed) => props.state.openLegend(revealed)}
                    />
                  )}
                </For>
              </ul>
            </section>
          )}
        </For>
      </div>

      <Show when={constellation().legacyMatches.length > 0}>
        <section class={styles.legacySection}>
          <p class={styles.eyebrow}>{CONSTELLATION.olderEyebrow}</p>
          <h2>{CONSTELLATION.older}</h2>
          <p>
            {withSlots(
              CONSTELLATION.olderText(VOICE_LEGENDS.length, slots('n')),
              { n: () => VOICE_LEGENDS.length },
            )}
          </p>
          <ul>
            <For each={constellation().legacyMatches}>
              {(match) => (
                <li>
                  <strong>{match.name}</strong>
                  <span>
                    {CONSTELLATION.olderState(match.state)} ·{' '}
                    {dayOf(match.matchedAt)}
                  </span>
                </li>
              )}
            </For>
          </ul>
        </section>
      </Show>

      {/* A build without the portraits does not send anyone to them either. */}
      <Show when={LEGEND_PORTRAITS}>
        <div class={styles.publicCta}>
          <div>
            <p class={styles.eyebrow}>{CONSTELLATION.galleryEyebrow}</p>
            <h2>{CONSTELLATION.gallery}</h2>
            <p>{CONSTELLATION.galleryText}</p>
          </div>
          <a href={VOICE_LEGENDS_URL} target="_blank" rel="noreferrer">
            {CONSTELLATION.galleryLink}
          </a>
        </div>
      </Show>

      <p class={styles.privacyNote}>{CONSTELLATION.privacy}</p>
    </>
  )
}

/**
 * The constellation as a page inside a host's own screen: the night sky, the
 * map and a portrait's details, with no dialog, top bar or focus trap of its
 * own. The host draws the header, keeps it below the status bar and owns the
 * way back. The sky stays night in either app theme, as on the web route.
 */
export function VoiceConstellationPage(
  props: VoiceConstellationPartProps & { class?: string },
) {
  return (
    <div
      class={
        props.class === undefined
          ? styles.page
          : `${styles.page} ${props.class}`
      }
      aria-busy={props.state.prints.loading}
      data-voice-constellation-page
    >
      <div class={`${styles.sky} ${styles.pageSky}`} aria-hidden="true" />
      <div class={styles.content}>
        <VoiceConstellationBody
          state={props.state}
          voiceprintHref={props.voiceprintHref}
        />
      </div>
      <VoiceConstellationDetail
        state={props.state}
        voiceprintHref={props.voiceprintHref}
        safeArea
      />
    </div>
  )
}
