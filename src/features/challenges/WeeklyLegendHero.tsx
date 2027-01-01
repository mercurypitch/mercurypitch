// ============================================================
// WeeklyLegendHero: the "Legend Attempt" card (Home, on the website)
//
// The file keeps its name: renaming it, its stylesheet, the service, the DB
// table and the two attempt kinds would be a wide rename for no user-visible
// gain. What people read is period-neutral now, which is the point — the run
// length is a pair of dates in the admin form and nothing else, so it can be
// a week, four weeks, or anything else without the copy going stale.
// ============================================================
// Shows the active weekly challenge: feat framing, countdown, a "Hear it"
// link (official upload), a "Sing it" attempt that performs the line on the
// challenge stage (zen canvas), and a compact board (top singers + the
// founder + your standing). The stage reports through the exercise-history
// funnel, so the weekly-attempt return path is unchanged.
//
// A board row that names a singer ends in a "...": Report or Block (slice
// 4b). The card also stands in the Leaderboard's Legends view. The phone has
// a room of its own for the Legend (apps/mercurypitch/src/shell/legend) and
// opens neither page, so a native build draws nothing here and carries none
// of the card's words, which have no translation yet.

import type { Component } from 'solid-js'
import { createEffect, createResource, createSignal, For, onCleanup, Show, } from 'solid-js'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { Trophy } from '@/components/icons'
import { SingerMoreButton } from '@/components/moderation/SingerMoreButton'
import { Spinner } from '@/components/shared/Spinner'
import { getUserId } from '@/db/services/user-service'
import { EXERCISE_SIGHT_SINGING } from '@/features/exercises/types'
import { RUN_KIND_WORDS } from '@/features/progress/run-kinds.messages'
import { TAB_LEADERBOARD } from '@/features/tabs/constants'
import { formatPlain, percentSign } from '@/lib/i18n/format'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import { legendDescription, legendTitle } from '@/lib/mark-words'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { stashRequestedLeaderboardView } from '@/lib/pending-leaderboard-view'
import { singerOfEntry, withoutBlocked } from '@/lib/singer-rows'
import { blockedSingerIds } from '@/stores/blocked-singers-store'
import { showNotification } from '@/stores/notifications-store'
import { openChallengeStage, setActiveTab } from '@/stores/ui-store'
import { grantBoardConsent, hasBoardConsent } from './board-consent'
import { CHALLENGE_RESULT } from './challenge-result.messages'
import { DIFFICULTIES, FEAT_TYPES } from './challenge-taxonomy'
import { LEGEND_HERO } from './legend-hero.messages'
import { beginWeeklyAttempt, clearWeeklyAttempt, weeklyAttemptVersion, } from './weekly-attempt'
import { getWeeklyBoard, hoursUntil, readActiveWeekly } from './weekly-service'
import styles from './WeeklyLegendHero.module.css'

function countdownLabel(endsAt: string): string {
  const h = hoursUntil(endsAt)
  if (h <= 0) return LEGEND_HERO.closing
  if (h < 24) return LEGEND_HERO.hoursLeft(h)
  return LEGEND_HERO.daysLeft(Math.floor(h / 24))
}

/** A tag as the card says it. One that a newer server knows and this build
 *  does not is drawn as it was sent. */
function tagSaid<Tag extends string>(
  sent: string,
  known: readonly Tag[],
  say: (tag: Tag) => string,
): string {
  const tag = known.find((one) => one === sent)
  return tag === undefined ? sent : say(tag)
}

/** What Try again hands the read it starts again. */
const TRY_AGAIN = 'try-again'

/**
 * Shortest time a failed retry keeps its spinner visible. On a corporate
 * network that rejects requests immediately without CORS, a 20 ms failure
 * otherwise flashes imperceptibly and makes Try again look dead. A retry
 * that succeeds never waits for this floor.
 */
const MIN_RETRY_FEEDBACK_MS = 300

interface WeeklyLegendHeroProps {
  /**
   * Whether to offer the way to past challenges. On by default for Home;
   * the Legends view turns it off because the archive is right underneath,
   * and a link to where you already are is a link to nowhere.
   */
  showPastLink?: boolean
}

const WebWeeklyLegendHero: Component<WeeklyLegendHeroProps> = (props) => {
  // Read with its outcome: "nothing is running" and "this network cannot
  // reach the server" used to share one line of copy, which told a singer
  // behind a blocking firewall that the first Legend was still on its way.
  // Try again is a person's press, so its read is sent even while the API is
  // out of reach (weekly-service.ts `readActiveWeekly`).
  const [active, { refetch: refetchActive }] = createResource(
    (_source: true, info: { refetching: unknown }) =>
      readActiveWeekly({ userAction: info.refetching === TRY_AGAIN }),
  )
  /** The live Legend: null when there is none or it could not be read,
   *  undefined until the first read lands. */
  const challenge = () => {
    const read = active()
    if (read === undefined) return undefined
    return read.status === 'ok' ? read.challenge : null
  }
  const unreachable = () => active()?.status === 'unreachable'
  const [retrying, setRetrying] = createSignal(false)
  const [retryFailed, setRetryFailed] = createSignal(false)
  let retryHoldTimer: ReturnType<typeof setTimeout> | undefined
  let disposed = false
  onCleanup(() => {
    disposed = true
    if (retryHoldTimer !== undefined) clearTimeout(retryHoldTimer)
  })
  const retryPending = (): boolean => retrying() || active.loading
  /**
   * Try again, once. Its read can take its whole deadline (or fail in
   * milliseconds on a blocking corporate proxy); meanwhile the button stays
   * where it is, keeps its focus (aria-disabled, not `disabled`), shows a
   * spinner, and ignores further presses. A failed retry surfaces an inline
   * alert so the press never looks silently ignored.
   */
  const tryAgain = (): void => {
    if (retryPending()) return
    setRetrying(true)
    setRetryFailed(false)
    const startedAt = Date.now()
    const settleFailure = (): void => {
      const remaining = MIN_RETRY_FEEDBACK_MS - (Date.now() - startedAt)
      const finish = (): void => {
        retryHoldTimer = undefined
        if (disposed) return
        setRetrying(false)
        setRetryFailed(true)
      }
      if (remaining > 0) {
        retryHoldTimer = setTimeout(finish, remaining)
      } else {
        finish()
      }
    }
    void Promise.resolve(refetchActive(TRY_AGAIN))
      .then((result) => {
        if (disposed) return
        if (result?.status !== 'unreachable') {
          setRetrying(false)
          return
        }
        settleFailure()
      })
      .catch(() => {
        if (disposed) return
        settleFailure()
      })
  }
  const [board, { refetch: refetchBoard }] = createResource(
    () => challenge()?.id,
    (id) => getWeeklyBoard(id),
  )

  // A singer blocked from here is gone at once; the rest keep their places.
  const topThree = () =>
    withoutBlocked(
      board()?.top ?? [],
      blockedSingerIds(),
      (entry) => entry.userId,
    ).slice(0, 3)

  // Re-pull the board after each recorded attempt.
  createEffect(() => {
    weeklyAttemptVersion()
    const id = challenge()?.id
    if (id !== undefined && id !== '') void refetchBoard()
  })

  // ── Consent before the first ranked take ──────────────────────
  //
  // A ranked attempt publishes a name beside a score on a board that freezes
  // and is kept, so the singer is asked before the take rather than after it.
  // Declining is not a dead end: the same melody is one tap away as practice.
  const [consentOpen, setConsentOpen] = createSignal(false)
  const [consenting, setConsenting] = createSignal(false)
  // The consent read is async, so "Sing it" is no longer instantaneous and a
  // second tap inside that window used to start a second attempt.
  let checkingConsent = false

  function attempt(): void {
    if (checkingConsent || consentOpen()) return
    checkingConsent = true
    void (async () => {
      try {
        if (challenge() === undefined) return
        if (await hasBoardConsent()) {
          startRankedAttempt()
          return
        }
        setConsentOpen(true)
      } finally {
        checkingConsent = false
      }
    })()
  }

  /** Store the consent, then take the attempt it was asked for. */
  async function acceptConsent(): Promise<void> {
    setConsenting(true)
    // The yes is a press: sent even while the API is out of reach.
    const stored = await grantBoardConsent({ userAction: true })
    setConsenting(false)
    if (!stored) {
      // Never start a ranked take on a consent that was not saved — the
      // score would publish a name the record cannot show was agreed to.
      showNotification(
        `${LEGEND_HERO.consentFailed} — ${LEGEND_HERO.consentRetry}`,
        'error',
      )
      return
    }
    setConsentOpen(false)
    startRankedAttempt()
  }

  /** Decline: the melody is still worth singing, just not for the board. */
  function declineConsent(): void {
    const c = challenge()
    setConsentOpen(false)
    if (!c) return
    clearWeeklyAttempt()
    openChallengeStage({
      challengeId: c.id,
      title: c.title,
      targetScore: c.targetScore,
      targetItems: c.targetItems,
      mode: 'practice',
    })
  }

  function startRankedAttempt(): void {
    const c = challenge()
    if (!c) return
    beginWeeklyAttempt({
      challengeId: c.id,
      title: c.title,
      exercise: EXERCISE_SIGHT_SINGING,
      targetScore: c.targetScore,
      rewardBadgeId: c.rewardBadgeId,
      founderScore: c.founderScore,
      targetItems: c.targetItems,
    })
    openChallengeStage({
      challengeId: c.id,
      title: c.title,
      targetScore: c.targetScore,
      targetItems: c.targetItems,
      mode: 'ranked',
    })
  }

  /**
   * Past challenges live on the Leaderboard's Legends view now, beside the
   * live board and its winners. The request is stashed before the tab
   * switch so the lazily mounted leaderboard opens straight onto it.
   */
  function showPastChallenges(): void {
    stashRequestedLeaderboardView('legends')
    setActiveTab(TAB_LEADERBOARD)
  }

  return (
    <section
      class={`${styles.card} home-legend-card`}
      data-singer-board="legend-hero"
    >
      <div class={styles.eyebrowRow}>
        <span class={styles.eyebrow}>{RUN_KIND_WORDS.run('weekly')}</span>
        <Show when={challenge()?.slug.includes('-encore-') === true}>
          <span class={styles.eyebrow}>{LEGEND_HERO.encore}</span>
        </Show>
        <Show when={challenge()}>
          <span class={styles.countdown}>
            {countdownLabel(challenge()!.endsAt)}
          </span>
        </Show>
      </div>

      <Show
        when={challenge()}
        fallback={
          <Show
            when={active() !== undefined}
            fallback={
              <p
                class={styles.soon}
                aria-busy="true"
                data-testid="legend-loading"
              >
                {'\u00a0'}
              </p>
            }
          >
            <Show
              when={unreachable()}
              fallback={
                <>
                  <p class={styles.soon} data-testid="legend-none">
                    {LEGEND_HERO.none}
                  </p>
                  <Show when={props.showPastLink !== false}>
                    <button
                      class={styles.allLink}
                      onClick={showPastChallenges}
                      data-testid="legend-past-link"
                    >
                      {LEGEND_HERO.pastOnes}
                    </button>
                  </Show>
                </>
              }
            >
              <p class={styles.soon} data-testid="legend-unreachable">
                {LEGEND_HERO.unread}
              </p>
              <button
                type="button"
                class={styles.allLink}
                aria-disabled={retryPending() ? 'true' : undefined}
                aria-busy={retryPending() ? 'true' : undefined}
                onClick={tryAgain}
                data-testid="legend-retry"
              >
                <Show when={retryPending()}>
                  <Spinner size={14} />
                </Show>
                <span>
                  {retryPending() ? LEGEND_HERO.trying : LEGEND_HERO.tryAgain}
                </span>
              </button>
              <Show when={retryFailed()}>
                <p
                  class={styles.retryFailed}
                  role="alert"
                  data-testid="legend-retry-failed"
                >
                  {LEGEND_HERO.stillUnread}
                </p>
              </Show>
            </Show>
          </Show>
        }
      >
        <h3
          class={styles.title}
          tabindex="-1"
          data-singer-board-heading="legend-hero"
        >
          {legendTitle(challenge()!.title)}
        </h3>
        <div class={styles.tags}>
          <span class={styles.tag}>
            {tagSaid(challenge()!.featType, FEAT_TYPES, LEGEND_HERO.feat)}
          </span>
          <span class={styles.tag}>
            {tagSaid(challenge()!.difficulty, DIFFICULTIES, LEGEND_HERO.level)}
          </span>
        </div>
        <p class={styles.desc}>
          {legendDescription(challenge()!.title, challenge()!.description)}
        </p>

        <div class={styles.actions}>
          <button class={styles.singBtn} onClick={attempt}>
            {LEGEND_HERO.singIt}
          </button>
          <Show when={challenge()!.hearItUrl}>
            <a
              class={styles.hearBtn}
              href={challenge()!.hearItUrl!}
              target="_blank"
              rel="noopener noreferrer"
            >
              {LEGEND_HERO.hearIt}
            </a>
          </Show>
        </div>
        <p class={styles.attemptHint}>{LEGEND_HERO.oneTake}</p>

        {/* ── Board ──────────────────────────────────────── */}
        <Show when={board()}>
          <div class={styles.board}>
            <div class={styles.boardStat}>
              {withSlots(
                LEGEND_HERO.sang(board()!.attemptedCount, slots('n')),
                { n: () => formatPlain(board()!.attemptedCount) },
              )}
              <Show when={board()!.completedCount > 0}>
                {' · '}
                {withSlots(
                  LEGEND_HERO.completed(board()!.completedCount, slots('n')),
                  { n: () => formatPlain(board()!.completedCount) },
                )}
              </Show>
            </div>
            <ol class={styles.rankList}>
              <For each={topThree()}>
                {(e) => (
                  <li
                    class={`${styles.rankRow} ${e.isFounder ? styles.founder : ''}`}
                  >
                    <span class={styles.rankNum}>{e.rank}</span>
                    {/* The Founder is a word of the app's, not the name the
                        server sends for the row. */}
                    <span class={styles.rankName}>
                      {e.isFounder ? LEGEND_HERO.founder : e.displayName}
                    </span>
                    <span class={styles.rankScore}>
                      {e.best}
                      {percentSign()}
                    </span>
                    <Show when={singerOfEntry(e, getUserId())}>
                      {(userId) => (
                        <SingerMoreButton
                          subject={{
                            userId: userId(),
                            displayName: e.displayName,
                            onBlocked: () => void refetchBoard(),
                          }}
                          class={styles.rankMore}
                        />
                      )}
                    </Show>
                  </li>
                )}
              </For>
            </ol>
            <Show when={board()!.you}>
              <div class={styles.youRow}>
                {/* An unranked singer gets their score and the truth about
                    it. Showing a placing to someone who is not on the list
                    would be the one number on this card that is not real. */}
                <Show
                  when={board()!.you!.ranked}
                  fallback={
                    <span class={styles.unranked} data-testid="you-unranked">
                      {withSlots(
                        `${LEGEND_HERO.notRanked(slots('best'))} — ${LEGEND_HERO.toBeRanked}`,
                        { best: () => board()!.you!.best },
                      )}
                    </span>
                  }
                >
                  <Show
                    when={board()!.you!.beatFounder}
                    fallback={
                      <span>
                        {withSlots(
                          LEGEND_HERO.myPlace(
                            board()!.rankedCount,
                            slots('best', 'top', 'n'),
                          ),
                          {
                            best: () => board()!.you!.best,
                            top: () => board()!.you!.percentile,
                            n: () => formatPlain(board()!.rankedCount),
                          },
                        )}
                      </span>
                    }
                  >
                    <span class={styles.beatFounder}>
                      {`${CHALLENGE_RESULT.headline('beat-founder')} — `}
                      {board()!.you!.best}
                      {percentSign()}
                    </span>
                  </Show>
                </Show>
              </div>
            </Show>
          </div>
        </Show>

        <Show when={props.showPastLink !== false}>
          <button class={styles.allLink} onClick={showPastChallenges}>
            {LEGEND_HERO.pastOnes}
          </button>
        </Show>
      </Show>

      <ConfirmDialog
        open={consentOpen()}
        busy={consenting()}
        title={LEGEND_HERO.consentTitle}
        tone="primary"
        confirmLabel={LEGEND_HERO.consentYes}
        confirmIcon={<Trophy />}
        secondaryLabel={LEGEND_HERO.consentNo}
        onSecondary={declineConsent}
        message={
          <>
            {`${LEGEND_HERO.consentBody} — ${LEGEND_HERO.consentPast}`}
            <br />
            <br />
            {LEGEND_HERO.consentPractice}
          </>
        }
        onConfirm={() => void acceptConsent()}
        // Cancel closes and nothing else: a Cancel that navigated into the
        // practice stage was the one surprise in this dialog.
        onCancel={() => setConsentOpen(false)}
      />
    </section>
  )
}

export const WeeklyLegendHero: Component<WeeklyLegendHeroProps> =
  IS_NATIVE_BUILD ? () => null : WebWeeklyLegendHero
