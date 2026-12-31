// ============================================================
// ProfileView — your voice, so far
// ============================================================
//
// Lifted out of CommunityShare, where it was ~200 lines inside an
// 1100-line component and could not be looked at on its own.
//
// The old layout was four equal stat cards over two identical bar strips
// over four more equal cards. Everything had the same weight, so nothing
// led, and a singer who had not practiced yet met a wall of confident
// zeros — "Best Score 0%" reads as a bad result rather than an empty one.
//
// This leads with who they are, states the numbers once as a supporting
// line, and draws the run as a single shape because "am I getting better"
// is the question a best-ever score cannot answer. With no history it
// says so and points at the thing to do.

import type { Component } from 'solid-js'
import { For, Show } from 'solid-js'
import { VOICE_SECTION } from '@/components/account/voice-section.messages'
import type { BadgeTier } from '@/db/entities'
import type { ProfileSession } from '@/features/community/profile-model'
import { accuracySeries, profileStats, scoreSeries, sparklinePoints, trend, } from '@/features/community/profile-model'
import { legendTierSrc } from '@/features/mirror/LegendCaricature'
import type { ProgressRun } from '@/features/progress/run-kinds'
import { bestScore, recentAverageScore } from '@/features/progress/run-kinds'
import { RunKindPills } from '@/features/progress/RunKindPills'
import { badgeArtSrc } from '@/lib/badge-art'
import { formatDate, formatHundredths, formatPlain } from '@/lib/i18n/format'
import { markName } from '@/lib/mark-words'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { PROFILE_VIEW } from './profile-view.messages'
import styles from './ProfileView.module.css'

export interface ProfileViewProps {
  displayName: string
  bio: string
  /**
   * Practice sessions, oldest first. Only ever the device's local practice
   * history, so it draws the chart — which needs the pitch accuracy only
   * that store keeps — and nothing else.
   */
  sessions: readonly ProfileSession[]
  /**
   * Every recorded run, of every kind. The headline figures read from this
   * rather than from `sessions`: counting the chart's input is what showed a
   * singer with thirty-two exercises and challenges "0 sessions".
   */
  runs: readonly ProgressRun[]
  /** Whether `runs` came from the account or from this device alone. */
  runScope?: 'account' | 'device'
  /** Opens the "what counts where" guide. Omitted where there is nowhere
   *  to open it, e.g. a public profile with no modal host. */
  onExplainRuns?: () => void
  streak: number
  sharedMelodies: number
  /** Published result summaries, counted separately from the source runs. */
  sharedResults: number
  /** The legend this singer's range overlaps with, once measured. The
   *  portrait is resolved from it here rather than passed in, so art
   *  lookup stays in one place. */
  twinName?: string | undefined
  /** Present only on the signed-in singer's own profile. Public profile
   *  renderers omit it, so the private match map never appears there. */
  onExploreVoiceConstellation?: () => void
  /** Badges earned, newest first. Shown beside the voice twin: they are
   *  the other half of "who is this singer", and a friend looking at the
   *  profile should see them too. */
  badges?: readonly ProfileBadge[]
}

export interface ProfileBadge {
  /** Seed icon NAME — the medallion art is keyed by it. */
  iconName: string
  name: string
  tier: BadgeTier
}

const CHART_W = 520
const CHART_H = 64

/** A number with its unit, sized so the number leads. */
const Figure: Component<{ value: string; label: string }> = (props) => (
  <div class={styles.figure}>
    <span class={styles.figureValue}>{props.value}</span>
    <span class={styles.figureLabel}>{props.label}</span>
  </div>
)

const WebProfileView: Component<ProfileViewProps> = (props) => {
  const stats = () => profileStats(props.sessions)
  const hasRuns = () => props.runs.length > 0
  const scores = () => scoreSeries(props.sessions)
  const accuracy = () => accuracySeries(props.sessions)
  const movement = () => trend(scores())

  /**
   * The twin portrait. `mid` (360x447) is the source, and the 90px box it
   * renders into was chosen to suit it rather than the other way round.
   *
   * Chrome downscales a large image through a chain of halvings — 360, 180,
   * 90, 45 — and then does one bilinear reduce from the smallest level that
   * is still at least as big as the target. So the box is crisp exactly when
   * its device size lands *on* a level, and soft in proportion to how far
   * below one it falls. At 90 CSS px that is both of the sizes almost
   * everyone sees: 90 device px on an ordinary screen, 180 on a retina one.
   * Pixel-exact on both, from an asset already in the bundle.
   *
   * This is why the box is not larger. A 120px box would show more of the
   * portrait but read *worse*, because 120 sits between the 180 and 90
   * levels and takes a 1.5x reduce — the same middling blur that made the
   * old 72px box mushy at 100% zoom and crisp at 110%. Going bigger than 90
   * needs a new 240px tier to land on, not just a bigger number here.
   *
   * The other tiers do not fit: the 120px `thumb` is upscaled on any retina
   * screen, and `full` (928x1152) would land 116 and 232 exactly but costs
   * twelve times the bytes for an avatar in a list row.
   */
  /**
   * The twin and its portrait together, or nothing.
   *
   * Returned as a pair rather than a bare src so the `alt` text does not
   * need a fallback for a name that cannot be missing by the time there is
   * a picture to label.
   */
  const portrait = (): { src: string; twin: string } | undefined => {
    const twin = props.twinName
    if (twin === undefined || twin === '') return undefined
    const src = legendTierSrc(twin, 'mid')
    return src === undefined || src === '' ? undefined : { src, twin }
  }

  return (
    <div class={styles.profile}>
      <div class={styles.identity}>
        <Show
          when={portrait()}
          fallback={
            /* A monogram rather than a generic user glyph: an empty
               rounded box reads as an image that failed to load, and the
               portrait slot is real (the voice twin fills it once one has
               been measured). */
            <div class={styles.avatarFallback} aria-hidden="true">
              {props.displayName.trim().charAt(0).toUpperCase()}
            </div>
          }
        >
          {(art) => (
            /* One source, no density negotiation. `srcset` with `x`
               descriptors was the bug: the browser resolves them once, at
               the DPR in effect when the image loads, and does not re-run
               the choice when the page is zoomed. Zooming in after load
               therefore kept the 120px thumb and stretched it — which is
               why this went mushy at some zoom levels and not others, and
               why hovering a neighbour appeared to "fix" it (that only
               forced a repaint from whichever source had already been
               fetched). Every other voiceprint surface in the app draws a
               single sized tier and lets the browser downscale; this one
               was the odd one out. See the image-sharpness playbook. */
            <img
              class={styles.avatar}
              src={art().src}
              width="90"
              height="112"
              alt={PROFILE_VIEW.twinPicture({ singer: art().twin })}
              decoding="async"
            />
          )}
        </Show>
        <div class={styles.identityText}>
          <h2 class={styles.name}>{props.displayName}</h2>
          <Show when={props.twinName}>
            {(twin) => (
              <div class={styles.twinRow}>
                <p class={styles.twin}>
                  {PROFILE_VIEW.twin({ singer: twin() })}
                </p>
                <Show when={props.onExploreVoiceConstellation !== undefined}>
                  <button
                    type="button"
                    class={styles.exploreConstellation}
                    onClick={() => props.onExploreVoiceConstellation?.()}
                  >
                    {VOICE_SECTION.explore}
                  </button>
                </Show>
              </div>
            )}
          </Show>
          <p class={styles.bio}>{props.bio}</p>
        </div>
      </div>

      {/* Earned badges, beside the twin. A profile that shows a voice
          twin and a streak but not a single medal was hiding the most
          collectable thing the singer has. */}
      <Show when={(props.badges?.length ?? 0) > 0}>
        <section class={styles.badgeSection}>
          <h3 class={styles.sectionTitle}>{PROFILE_VIEW.badges}</h3>
          <ul class={styles.badgeRow}>
            <For each={props.badges}>
              {(badge) => (
                <li
                  class={styles.badge}
                  title={`${markName(badge.name)} · ${PROFILE_VIEW.tier(badge.tier)}`}
                >
                  {/* The medal, then its name under it — the Progress tab's
                      shape, not a chip with a picture stuck on the left. */}
                  <div class={styles.badgeMedallion}>
                    <Show
                      when={badgeArtSrc(badge.iconName)}
                      fallback={
                        <span class={styles.badgePlate} aria-hidden="true" />
                      }
                    >
                      {(src) => (
                        <img
                          src={src()}
                          width="66"
                          height="66"
                          /* Decorative: the name is right underneath, and an
                             alt that repeats it makes a screen reader say
                             every badge twice. Same call the Progress shelf
                             makes for the same art. */
                          alt=""
                          data-badge-art={badge.iconName}
                          loading="lazy"
                          decoding="async"
                        />
                      )}
                    </Show>
                  </div>
                  <span class={styles.badgeName}>{markName(badge.name)}</span>
                </li>
              )}
            </For>
          </ul>
        </section>
      </Show>

      <Show
        when={hasRuns()}
        fallback={<p class={styles.nothingYet}>{PROFILE_VIEW.nothing}</p>}
      >
        <>
          {/* Said once, as a line. Four equal cards gave a best-ever the
                same weight as a session count, which is not how anyone
                reads their own progress. */}
          <div class={styles.figures}>
            <Figure
              value={formatPlain(props.runs.length)}
              label={PROFILE_VIEW.runs(props.runs.length)}
            />
            <Figure
              value={formatHundredths(bestScore(props.runs))}
              label={PROFILE_VIEW.best}
            />
            <Figure
              value={formatHundredths(recentAverageScore(props.runs))}
              label={PROFILE_VIEW.average}
            />
            <Show when={props.streak > 0}>
              <Figure
                value={formatPlain(props.streak)}
                label={PROFILE_VIEW.streak(props.streak)}
              />
            </Show>
          </div>

          {/* The breakdown behind the headline. Without it the figure is
                one number for four different activities, and a singer who
                only does challenges cannot tell whether theirs were counted. */}
          <RunKindPills
            runs={props.runs}
            {...(props.runScope === undefined ? {} : { scope: props.runScope })}
            {...(props.onExplainRuns === undefined
              ? {}
              : { onExplain: props.onExplainRuns })}
          />

          <Show when={scores().length >= 2}>
            <section class={styles.trendSection}>
              <div class={styles.trendHead}>
                <h3 class={styles.sectionTitle}>{PROFILE_VIEW.going}</h3>
                <Show when={movement() !== null}>
                  {(_) => {
                    const delta = movement()!
                    return (
                      <span
                        class={styles.movement}
                        classList={{
                          [styles.movementUp]: delta > 0,
                          [styles.movementDown]: delta < 0,
                        }}
                      >
                        {PROFILE_VIEW.points(Math.abs(delta), {
                          n: `${delta > 0 ? '+' : ''}${formatPlain(delta)}`,
                        })}
                      </span>
                    )
                  }}
                </Show>
              </div>
              {/* One shape, not two identical bar strips: the line is the
                    answer to "am I improving", and accuracy rides under it
                    for context rather than repeating the same chart. */}
              <svg
                class={styles.chart}
                viewBox={`0 0 ${CHART_W} ${CHART_H}`}
                preserveAspectRatio="none"
                role="img"
                aria-label={PROFILE_VIEW.chart(scores().length)}
              >
                <polyline
                  class={styles.chartAccuracy}
                  points={sparklinePoints(accuracy(), CHART_W, CHART_H)}
                />
                <polyline
                  class={styles.chartScore}
                  points={sparklinePoints(scores(), CHART_W, CHART_H)}
                />
              </svg>
              <Show when={stats()}>
                {(s) => (
                  <p class={styles.chartLegend}>
                    {PROFILE_VIEW.legend({
                      month: formatDate(s().firstAt, {
                        month: 'long',
                        year: 'numeric',
                      }),
                    })}
                  </p>
                )}
              </Show>
            </section>
          </Show>
        </>
      </Show>

      {/* Published copies are counted separately from recorded runs.
          Nobody sang anything by publishing it, so these are counted apart
          from runs — and the old wording put "4 sessions" directly under a
          run count that said something else. */}
      <Show when={props.sharedMelodies + props.sharedResults > 0}>
        <section class={styles.sharedSection}>
          <h3 class={styles.sectionTitle}>{PROFILE_VIEW.published}</h3>
          <ul class={styles.sharedList}>
            <For
              each={[
                { n: props.sharedMelodies, what: 'melodies' } as const,
                { n: props.sharedResults, what: 'results' } as const,
              ].filter((row) => row.n > 0)}
            >
              {(row) => (
                <li class={styles.sharedRow}>
                  <span class={styles.sharedCount}>{formatPlain(row.n)}</span>
                  <span>{PROFILE_VIEW[row.what](row.n)}</span>
                </li>
              )}
            </For>
          </ul>
        </section>
      </Show>
    </div>
  )
}

/**
 * The website's Community page has it. A native build never opens that page
 * (it has a Community screen of its own), but App.tsx compiles it in, so there
 * the constant leaves nothing of the card, nor of its words
 * (src/lib/native-build.ts).
 */
export const ProfileView: Component<ProfileViewProps> = IS_NATIVE_BUILD
  ? () => null
  : WebProfileView
