// ============================================================
// ShazamResults — Ranked match results from melody matching
// Phase 4 of Shazam Sing
//
// Displays the top N matches with confidence bars and actions
// to open the matched melody or try again.
// ============================================================

import type { Component } from 'solid-js'
import { createSignal, For, lazy, Show, Suspense } from 'solid-js'
import type { ShazamDebugPanel as ShazamDebugPanelView } from '@/components/ShazamDebugPanel'
import { DEBUG_TOOLS } from '@/lib/debug-tools'
import { isDemoSessionId } from '@/lib/example-session'
import { percentSign } from '@/lib/i18n/format'
import { KARAOKE_SONG_CARD } from '@/lib/karaoke-song-card.messages'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { shownMatchName } from '@/lib/saved-names'
import { getFingerprintIndex } from '@/lib/shazam/melody-fingerprints'
import type { LivePitchContour, MatchCandidate } from '@/lib/shazam/types'
import { KARAOKE_SING } from './karaoke-sing.messages'
import { KARAOKE_STAGE } from './karaoke-stage.messages'
import styles from './ShazamResults.module.css'

// The match diagnostics, in a build that draws the debug tools
// (debug-tools.ts). A `lazy()` call is a side effect Rollup keeps, chunk and
// all, so the constant picks a function that renders nothing before the call
// is ever written: a store build has neither the call nor its chunk.
const ShazamDebugPanel: Component<Parameters<typeof ShazamDebugPanelView>[0]> =
  DEBUG_TOOLS
    ? lazy(async () =>
        import('@/components/ShazamDebugPanel').then((m) => ({
          default: m.ShazamDebugPanel,
        })),
      )
    : () => null

interface ShazamResultsProps {
  candidates: MatchCandidate[]
  liveContour?: LivePitchContour | null
  hummingNormalized?: boolean
  onOpenMelody?: (melodyId: string) => void
  onOpenStemMixer?: (sessionId: string, matchOffsetSec?: number) => void
  onTryAgain: () => void
}

function confidenceTier(pct: number): string {
  if (pct >= 95) return styles.confidenceAuto
  if (pct >= 85) return styles.confidenceHigh
  if (pct >= 60) return styles.confidenceMedium
  if (pct >= 40) return styles.confidenceLow
  return styles.confidenceNone
}

function confidenceLabel(pct: number): string {
  if (pct >= 95) return KARAOKE_SING.certain
  if (pct >= 85) return KARAOKE_SING.high
  if (pct >= 60) return KARAOKE_SING.medium
  if (pct >= 40) return KARAOKE_SING.low
  return KARAOKE_SING.weak
}

export function ShazamResults(props: ShazamResultsProps) {
  // Never open where the tools are not drawn (debug-tools.ts), so a store
  // build does not read the key either.
  const [showDebug, setShowDebug] = createSignal(
    DEBUG_TOOLS && localStorage.getItem('pitchperfect_shazam_debug') === 'true',
  )

  function toggleDebug() {
    setShowDebug((v) => {
      const next = !v
      localStorage.setItem('pitchperfect_shazam_debug', String(next))
      return next
    })
  }

  return (
    <div class={styles.container} data-testid="shazam-results">
      <div class={styles.headerRow}>
        <h3 class={styles.heading}>{KARAOKE_SING.results}</h3>
        {/* A plain conditional on the constant, so a store build carries
            neither the button nor its word (debug-tools.ts). */}
        {DEBUG_TOOLS ? (
          <button
            class={styles.debugToggle}
            classList={{ [styles.debugToggleOn!]: showDebug() }}
            onClick={toggleDebug}
            data-testid="shazam-debug-toggle"
          >
            Debug
          </button>
        ) : null}
      </div>

      <Show
        when={props.candidates.length > 0}
        fallback={<p class={styles.noMatches}>{KARAOKE_SING.noResults}</p>}
      >
        <div class={styles.list}>
          <For each={props.candidates}>
            {(candidate) => {
              const isStem = candidate.source === 'stem'
              return (
                <div
                  class={styles.matchCard}
                  data-testid={`shazam-match-${candidate.melodyId}`}
                >
                  <div class={styles.matchHeader}>
                    <span
                      class={`${styles.confidence} ${confidenceTier(candidate.confidence)}`}
                    >
                      {candidate.confidence}
                      {percentSign()}
                    </span>
                    <span
                      class={`${styles.tierBadge} ${confidenceTier(candidate.confidence)}`}
                    >
                      {confidenceLabel(candidate.confidence)}
                    </span>
                    <span class={styles.name} title={shownMatchName(candidate)}>
                      {shownMatchName(candidate)}
                    </span>
                    <span
                      class={`${styles.sourceBadge} ${isStem ? styles.sourceStem : styles.sourceMelody}`}
                      data-testid={
                        isStem ? 'shazam-stem-badge' : 'shazam-library-badge'
                      }
                    >
                      {/* A song with stems is one of the singer's own or
                          one of the examples, named as the Songs sheet
                          groups them: Your songs, and Examples
                          (KaraokeLibrarySheet.tsx). Nothing here says
                          upload: a native build without Cloud uploads
                          nothing. */}
                      {isStem
                        ? isDemoSessionId(candidate.sessionId ?? '')
                          ? KARAOKE_SONG_CARD.example
                          : KARAOKE_SONG_CARD.yourSong
                        : KARAOKE_SING.library}
                    </span>
                  </div>
                  <div class={styles.confidenceBar}>
                    <div
                      class={`${styles.fill} ${confidenceTier(candidate.confidence)}`}
                      style={{ width: `${candidate.confidence}%` }}
                    />
                  </div>
                  <div class={styles.actions}>
                    <Show
                      when={isStem}
                      fallback={
                        <button
                          class={styles.openBtn}
                          onClick={() =>
                            props.onOpenMelody?.(candidate.melodyId)
                          }
                        >
                          {KARAOKE_SING.practice}
                        </button>
                      }
                    >
                      <button
                        class={styles.openBtn}
                        onClick={() =>
                          props.onOpenStemMixer?.(
                            candidate.sessionId!,
                            candidate.matchOffsetSec,
                          )
                        }
                      >
                        {/* The web opens the song in the studio's mixer. A
                            native build has no mixer to open: the song goes
                            back to the Karaoke room and plays there
                            (UvrPanel.tsx, handToRoom), so the action names
                            the room, as the playlist's does
                            (karaoke-playlist-titles.ts). A plain conditional
                            on the constant, so each build carries one name. */}
                        {IS_NATIVE_BUILD
                          ? KARAOKE_SONG_CARD.singInRoom
                          : 'Open in Mixer'}
                      </button>
                    </Show>
                  </div>
                </div>
              )
            }}
          </For>
        </div>
      </Show>

      <button
        class={styles.tryAgain}
        onClick={() => props.onTryAgain()}
        data-testid="shazam-try-again"
      >
        {KARAOKE_STAGE.tryAgain}
      </button>

      {/* Shut in a store build whatever the phone remembers: a test build
          installed before it may have left the read-out open. */}
      {DEBUG_TOOLS ? (
        <Show
          when={showDebug() && props.candidates.length > 0 && props.liveContour}
        >
          <Suspense>
            <ShazamDebugPanel
              candidate={props.candidates[0]}
              referenceFingerprint={
                getFingerprintIndex().get(props.candidates[0].melodyId) ?? null
              }
              liveContour={props.liveContour!}
              hummingNormalized={props.hummingNormalized ?? false}
            />
          </Suspense>
        </Show>
      ) : null}
    </div>
  )
}
