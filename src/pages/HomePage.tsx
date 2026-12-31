// ============================================================
// HomePage — the "today" landing surface
// ============================================================
// One obvious next step: your streak (with forgiveness), today's generated
// 5–15 min session, this week's Legend challenge (wired in PR 2), and a thin
// progress strip. Reuses the daily-routine engine + streak service; adds no
// new launch or scoring infra.

import type { Component, JSX } from 'solid-js'
import { createMemo, createResource, createSignal, ErrorBoundary, For, lazy, onMount, Show, Suspense, } from 'solid-js'
import { ReturningSignIn } from '@/components/account/ReturningSignIn'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { IconCheck, IconFire, IconTarget, IconTrophy, } from '@/components/exercise-icons'
import { InfoPopover } from '@/components/InfoPopover'
import { loadSessionRecords, sessionRecordVersion, } from '@/db/services/session-service'
import { getStreakState, MAX_FREEZES, repairStreak, STARTING_FREEZES, } from '@/db/services/streak-service'
import { authVersion } from '@/db/services/user-service'
import { WeeklyLegendHero } from '@/features/challenges/WeeklyLegendHero'
import { createDailyGoalProgress, DAILY_GOAL_MIN, } from '@/features/home/daily-goal'
import { DestinationGallery } from '@/features/home/DestinationGallery'
import { weekDrillStats } from '@/features/home/week-drill-stats'
import { dismissNudge, satisfyNudge, shouldShowNudge, } from '@/features/onboarding/account-nudge'
import { AscentCard } from '@/features/path/AscentCard'
import { manualCompletePrompt, segmentSelfReports, } from '@/features/routines/manual-complete'
import { exerciseLabel, segmentVariantLabel, } from '@/features/routines/segment-labels'
import type { RoutineSegment, SegmentKind } from '@/features/routines/types'
import type { RoutineLength } from '@/features/routines/use-daily-routine'
import { launchRoutineSegment, routinePrefs, setRoutinePrefs, useDailyRoutine, } from '@/features/routines/use-daily-routine'
import { currentLessonHref, LESSONS_TITLE } from '@/lib/current-lesson'
import { navigateTo } from '@/lib/hash-router'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { copyShareUrl, encodeRoutineForShare } from '@/lib/share-codec'
import { exerciseHistory } from '@/stores/exercise-history-store'
import { showNotification } from '@/stores/notifications-store'
import { openMuseumHall } from '@/stores/onboarding-store'
import { openAuthModal } from '@/stores/ui-store'
import { HomeCheckupCardMount } from './HomeCheckupCardMount'
import styles from './HomePage.module.css'
import { HomePlanCardMount, startPlannedSession } from './HomePlanCardMount'

const HomeMuseumCard: Component = IS_NATIVE_BUILD
  ? () => null
  : lazy(async () =>
      import('@/features/onboarding/museum/HomeMuseumCard').then((m) => ({
        default: m.HomeMuseumCard,
      })),
    )

function IconSnowflake(props: { size?: number }): JSX.Element {
  const s = () => props.size ?? 14
  return (
    <svg
      width={s()}
      height={s()}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      aria-hidden="true"
    >
      <path d="M12 2v20M4.2 7l15.6 10M19.8 7L4.2 17" />
      <path d="M12 5l2.5-2.5M12 5L9.5 2.5M12 19l2.5 2.5M12 19l-2.5 2.5" />
    </svg>
  )
}

const segmentLabels: Record<SegmentKind, string> = {
  warmup: 'Warm-up',
  exercise: 'Exercise',
  'challenge-prep': 'Challenge',
  cooldown: 'Cool-down',
}

function IconRoomArch(): JSX.Element {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d="M3 14V7.5a5 5 0 0 1 10 0V14" />
      <path d="M1.5 14h13" />
      <circle cx="8" cy="7.5" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  )
}

function greeting(): string {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 18) return 'Good afternoon'
  return 'Good evening'
}

const HomePage: Component = () => {
  const routine = useDailyRoutine()
  // Keyed on the record version so a run finished while Home stays mounted
  // moves the card — the page used to read once per mount and lean on tab
  // switches to look fresh.
  // ...and on the auth version: sign-out swaps whose streak and records
  // these are, and the page used to keep showing the previous account's
  // numbers until the user navigated away (owner report, 2026-08-17).
  const [streak, { refetch: refetchStreak }] = createResource(
    () => [sessionRecordVersion(), authVersion()],
    getStreakState,
  )
  const goal = createDailyGoalProgress()

  // Thin progress strip for the trailing 7 days. The synced session records
  // are the account's truth (a second device would otherwise report zero,
  // CLAUDE-JOURNEY-009); the local mirror covers a lagging or failed read.
  const [syncedWeek] = createResource(
    () => [sessionRecordVersion(), authVersion()],
    () => loadSessionRecords(300),
  )
  const weekStats = createMemo(() =>
    weekDrillStats(Date.now(), exerciseHistory(), syncedWeek()),
  )

  async function onRepair(): Promise<void> {
    const result = await repairStreak()
    void refetchStreak()
    if (result.ok) {
      showNotification(`Streak restored: ${result.streak} days`, 'success')
      return
    }
    // Each reason gets its own sentence, because they need different things
    // from the singer. "Not repairable" is usually the window having closed
    // while the page sat open, and a refetch has just corrected the card.
    showNotification(
      result.reason === 'not-repairable'
        ? 'That streak can no longer be repaired. The 72-hour window has passed.'
        : 'The streak could not be repaired. Nothing was changed; try again in a moment.',
      'error',
    )
  }

  // The account nudge, gated on an earned moment: a streak of two or
  // more, and only while the ask is due. Dismissing it locally as well
  // as persistently means it disappears immediately rather than on the
  // next mount.
  const [streakNudgeOpen, setStreakNudgeOpen] = createSignal(true)
  // The segment awaiting a "yes, I sang it elsewhere" confirmation.
  const [confirmSeg, setConfirmSeg] = createSignal<RoutineSegment | null>(null)
  const showStreakNudge = (): boolean =>
    streakNudgeOpen() &&
    (streak()?.currentStreak ?? 0) >= 2 &&
    shouldShowNudge('streak-day-2')

  // A reload mid-routine keeps the ticks but loses the launch: the singer
  // lands here with no sign the app remembers where they were. Put the cursor
  // on the button that continues it, so Enter picks the session back up.
  //
  // preventScroll, because the page has not settled on mount and yanking it to
  // the card would move things out from under the reader — the session card is
  // in the first screenful anyway.
  let resumeBtn: HTMLButtonElement | undefined
  onMount(() => {
    if (routine.resumable()) resumeBtn?.focus({ preventScroll: true })
  })

  // Today's session card, for the plan's Start here row that is the session
  // (HomePlanCardMount.tsx's startPlannedSession brings the card into view).
  let sessionCard: HTMLDivElement | undefined

  return (
    // `data-screen`: while Home is the screen, the home document's own h1
    // counts as the page's heading (entry-prelude.css `data-keeps`).
    <div class={styles.page} data-screen="home">
      {/* The page's heading, and on the web the only one: the band below
          carries it. Under the shell the band is gone and this is what is
          left, read but not drawn — a page with no <h1> is a document whose
          landmark list is empty, and Rooms is the app's first screen. */}
      <Show when={IS_NATIVE_BUILD}>
        <h1 class={styles.srOnly} data-testid="home-heading">
          Rooms
        </h1>
      </Show>

      {/* A <div>, not <header>: the global app-bar CSS targets header and
          adds padding plus a doubled safe-area inset on phones.

          NOT IN THE APP. Rooms opens on a gallery of places to be, and a
          greeting, a date and two links above it is an information band the
          native design does not have — the owner's first word on it was that
          it should not be there (device round 1, P5). The constant folds to a
          literal, so the branch the native build takes is fixed at build time;
          both branches are still in the module, because a `Show` chooses which
          to RENDER and removes neither. What went with the band is the entry
          to the web walkthrough, which under the shell is deliberate: the
          spotlight tours are off in this build (`TOURS_AVAILABLE`), because
          every one of them points at web chrome the shell replaced. Native
          onboarding is Phase 2. The real Rooms layout is Phase 1b. */}
      <Show when={!IS_NATIVE_BUILD}>
        <div class={styles.head}>
          {/* The greeting is a paragraph, drawn as before. As the page's h1
              it was what a search engine read as the home page's subject;
              the document's own h1, which names the site, stays in the page
              for that (index.html, entry-prelude.css `data-keeps`). */}
          <div class={styles.headText}>
            <p class={styles.greeting}>{greeting()}</p>
            <p class={styles.date}>
              {new Date().toLocaleDateString(undefined, {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
              })}
            </p>
          </div>
          {/* Lessons and What's new. The Find Your Pitch lessons are their
              own documents (/learn/01, not an app route), so Lessons is a
              plain link and the visit leaves the app, the way /delete-account
              does. It opens the visitor's current lesson: the first released
              one not marked done, or the hub once all are (current-lesson.ts).
              Learn, the read-along chapters about the app, sat here beside it
              for a release; two doors both called learn led to
              different places, so Learn went back to the sidebar with Guide
              and Tour, and Home's one learning door is the singing course.
              What's new stays: Home is where you arrive. */}
          <div class={styles.headActions}>
            <button
              type="button"
              class={`${styles.headAction} ${styles.headActionHall}`}
              onClick={() => openMuseumHall()}
              title="Open the interactive room hall"
              data-testid="home-rooms-hall"
            >
              <IconRoomArch />
              Rooms
            </button>
            <a
              class={styles.headAction}
              href={currentLessonHref()}
              title={LESSONS_TITLE}
              data-testid="home-lessons"
            >
              Lessons
            </a>
            <button
              type="button"
              class={`${styles.headAction} ${styles.headActionAccent}`}
              onClick={() => navigateTo({ type: 'whats-new' })}
              data-testid="home-whats-new"
            >
              What's new
            </button>
          </div>
        </div>
      </Show>

      {/* Only ever visible to somebody signed out who has signed in on this
          device before, after onboarding, and only until they dismiss it.
          The component owns every one of those conditions. */}
      <ReturningSignIn />

      <div class={styles.grid}>
        {/* ── Your plan ──────────────────────────────────────────
            The first week's card, across both columns and first in the grid.
            It draws nothing when there is nothing to say, so Home is as it was.
            HomePlanCardMount holds how it is reached (lazily, and on the web
            only) and keeps a dead chunk from costing Home more than the card.
            Its Start here row that is today's session is Home's own, so Home
            answers it: build the session, or take the person to the one in
            progress, and never replace it. */}
        <HomePlanCardMount
          onHomeSession={() => startPlannedSession(routine, sessionCard)}
        />

        {/* ── Weekly Check-up ────────────────────────────────────
            Above the streak card while a Check-up is due: the newest
            voiceprint a week old. After the plan card, which holds the first
            place in the grid. Draws nothing otherwise, and nothing in the
            native build, which has no Voice Mirror to open. */}
        <HomeCheckupCardMount />

        {/* ── Streak ─────────────────────────────────────────── */}
        <section class={`${styles.card} home-streak-card`}>
          <div class={styles.streakTop}>
            <span
              class={`${styles.flame} ${goal().met ? styles.flameLit : ''}`}
              aria-hidden="true"
            >
              <IconFire size={28} />
            </span>
            <div>
              <div class={styles.streakNumber}>
                {streak()?.currentStreak ?? 0}
              </div>
              {/* Invariant on purpose — "5 day streak" reads as a compound,
                  so there is nothing to pluralise. */}
              <div class={styles.streakLabel}>day streak</div>
            </div>
            {/* Three grey snowflakes read as "three freezes" — the owner read
                them that way on dev while holding none, then reported the
                honest "no freezes left" warning as the bug. Empty slots that
                differ from full ones only by colour are not a count. So the
                number is stated outright, a held freeze is a lit white disc,
                and an empty one is a dashed socket. Shape carries the reading;
                colour only reinforces it. */}
            <div
              class={styles.freezes}
              title={`${streak()?.freezes ?? 0} of ${
                streak()?.maxFreezes ?? MAX_FREEZES
              } streak freezes (each covers one missed day)`}
            >
              <span
                class={`${styles.freezeCount} ${
                  (streak()?.freezes ?? 0) > 0 ? styles.freezeCountHas : ''
                }`}
              >
                {streak()?.freezes ?? 0}
              </span>
              <For
                each={Array.from({
                  length: streak()?.maxFreezes ?? MAX_FREEZES,
                })}
              >
                {(_, i) => (
                  <span
                    class={`${styles.freezeChip} ${
                      i() < (streak()?.freezes ?? 0)
                        ? styles.freezeOn
                        : styles.freezeOff
                    }`}
                  >
                    <IconSnowflake size={13} />
                  </span>
                )}
              </For>
            </div>
          </div>

          <div class={styles.goalRow}>
            <div class={styles.goalBar}>
              <div
                class={styles.goalFill}
                style={{ width: `${goal().pct}%` }}
              />
            </div>
            <div class={styles.goalTextRow}>
              <span class={styles.goalText}>
                {goal().met
                  ? `Today counts: ${DAILY_GOAL_MIN} min sung`
                  : `${goal().minutes} of ${DAILY_GOAL_MIN} min today keeps the streak`}
              </span>
              {/* Both forgiveness paths, in the order a singer meets them.
                  It used to describe freezes only, while the repair button sat
                  right below it unexplained — which is how "I clicked extend
                  and my freeze didn't disappear" happened. They are separate
                  currencies and the card now shows one at a time. */}
              <InfoPopover label="How the streak works">
                Sing for {DAILY_GOAL_MIN} minutes and the day counts. Anything
                you practice counts: sessions, exercises and challenges alike.
                <br />
                <br />
                Miss a day and a banked freeze covers it automatically, the next
                time you sing. You start with {STARTING_FREEZES} and earn one
                more every 30 days, up to {streak()?.maxFreezes ?? MAX_FREEZES}.
                <br />
                <br />
                If a gap is longer than your freezes can cover, the streak goes
                back to zero. Then a one-off repair can restore it for free,
                within 72 hours, once a month. Repair is a separate favour: it
                never spends a freeze.
              </InfoPopover>
            </div>
          </div>

          {/* This week's numbers live here rather than in a card of
              their own below. The streak card was half empty, that one
              held three figures, and both printed the longest streak —
              so merging reclaims a whole card's height AND drops a
              duplicate. */}
          <div class={styles.weekStats}>
            <div class={styles.stat}>
              <span class={styles.statValue}>{weekStats().runs}</span>
              <span class={styles.statLabel}>drills this week</span>
            </div>
            <div class={styles.stat}>
              <span class={styles.statValue}>
                {weekStats().avgScore ?? '—'}
                {weekStats().avgScore !== null ? '%' : ''}
              </span>
              <span class={styles.statLabel}>avg score</span>
            </div>
            <div class={styles.stat}>
              <span class={styles.statValue}>
                {streak()?.longestStreak ?? 0}
              </span>
              <span class={styles.statLabel}>best streak</span>
            </div>
          </div>

          {/* `atRisk` was computed by the service and read by nothing: the
              card only spoke up AFTER the break, by offering a repair. Warning
              first is the whole point of having freezes — a singer who knows
              the day is still open can just sing. */}
          <Show when={streak()?.atRisk}>
            <div class={styles.streakRisk} role="status">
              <span class={styles.riskIcon} aria-hidden="true">
                <IconFire size={14} />
              </span>
              <span>
                {(streak()?.freezes ?? 0) > 0
                  ? `Your ${streak()!.currentStreak}-day streak is open today. Sing ${DAILY_GOAL_MIN} minutes to keep it, or a freeze will cover the gap.`
                  : `Your ${streak()!.currentStreak}-day streak ends today unless you sing. You have no freezes left to cover it.`}
              </span>
            </div>
          </Show>

          <Show when={(streak()?.freezes ?? 0) > 0}>
            <div class={styles.streakMeta}>
              <span>
                {streak()!.freezes} freeze
                {streak()!.freezes === 1 ? '' : 's'} banked
              </span>
            </div>
          </Show>

          <Show when={streak()?.canRepair}>
            <button class={styles.repairBtn} onClick={() => void onRepair()}>
              Repair streak: restore {streak()!.repairableStreak} days (free)
            </button>
          </Show>

          {/* Earned moment: two days in a row is the point a streak
              starts being worth protecting. Asked once, then quiet for a
              week; never blocks anything. */}
          {/* ── Today's session, folded into the streak card ─────
              It was a separate card below, which pushed the rooms down
              the page. Home now leads with one status card: streak, the
              week's numbers, and what to do about it today. */}
          <div
            ref={sessionCard}
            class={`${styles.sessionInline} home-session-card`}
          >
            <div class={styles.sessionHead}>
              <h2 class={styles.cardTitle}>Today's session</h2>
              <Show when={routine.template()}>
                <span class={styles.sessionTime}>
                  ~{Math.round(routine.totalDurationSec() / 60)} min
                </span>
              </Show>
            </div>

            <Show
              when={routine.template()}
              fallback={
                <div class={styles.sessionEmpty}>
                  {/* Four steps on one line instead of a 10-row paragraph.
                    The sentence said what the steps are; the steps say it
                    themselves, and the "picked for you" part — the only
                    thing the list does not carry — moves to the info. */}
                  <div class={styles.sessionSteps}>
                    <span>Warm up</span>
                    <span>Weak spot</span>
                    <span>New skill</span>
                    <span>A real phrase</span>
                    <InfoPopover label="How today's session is chosen">
                      Four short segments, picked from your practice history.
                      The weak-spot drill targets whatever you have been missing
                      most. Pick a length and it builds one for you.
                    </InfoPopover>
                  </div>
                  <div class={styles.lengthRow}>
                    {/* No visible "Length": every option already carries its
                        own minutes, so the word only repeated what the
                        control says. The name moves to aria-label rather
                        than disappearing — the wrapping <label> was what
                        named this select for a screen reader. */}
                    <select
                      aria-label="Session length"
                      value={routinePrefs().length}
                      onChange={(e) =>
                        setRoutinePrefs((p) => ({
                          ...p,
                          length: e.currentTarget.value as RoutineLength,
                        }))
                      }
                    >
                      <option value="short">Short (~5 min)</option>
                      <option value="standard">Standard (~8 min)</option>
                      <option value="long">Long (~12 min)</option>
                    </select>
                  </div>
                  <button
                    class={styles.primaryBtn}
                    onClick={() => routine.generate()}
                  >
                    Start today's session
                  </button>
                </div>
              }
            >
              {/* Only when they are actually mid-session and were here
                  recently — on a fresh routine the card's own Start button
                  already says what to do. */}
              <Show when={routine.resumable()}>
                <p class={styles.resumeNote}>
                  Picking up where you left off:{' '}
                  {routine.completedSegments().length} of{' '}
                  {routine.template()!.segments.length} done.
                </p>
              </Show>

              <div class={styles.progressBar}>
                <div
                  class={styles.progressFill}
                  style={{ width: `${routine.progress()}%` }}
                />
              </div>

              <ol class={styles.segments}>
                <For each={routine.segmentStatuses()}>
                  {(item, i) => (
                    <li
                      class={`${styles.segment} ${item.done ? styles.segDone : ''} ${
                        item.current ? styles.segCurrent : ''
                      }`}
                    >
                      <span class={styles.segIcon}>
                        {item.done ? (
                          <IconCheck size={15} />
                        ) : item.seg.type === 'warmup' ||
                          item.seg.type === 'cooldown' ? (
                          <IconFire size={15} />
                        ) : item.seg.type === 'challenge-prep' ? (
                          <IconTrophy size={15} />
                        ) : (
                          <IconTarget size={15} />
                        )}
                      </span>
                      <span class={styles.segBody}>
                        <span class={styles.segName}>
                          {segmentLabels[item.seg.type]}
                          <Show when={item.seg.config.exercise}>
                            {(exercise) => (
                              <span class={styles.segExercise}>
                                {' · '}
                                {exerciseLabel(exercise())}
                              </span>
                            )}
                          </Show>
                        </span>
                        <span class={styles.segDur}>
                          {/* Which mode: the warm-up alone has six, and
                              "Warm-up" twice over reads as a duplicate
                              rather than as sirens then lip trills. */}
                          <Show when={segmentVariantLabel(item.seg)}>
                            {(variant) => (
                              <span class={styles.segVariant}>{variant()}</span>
                            )}
                          </Show>
                          {Math.max(1, Math.round(item.seg.durationSec / 60))}{' '}
                          min
                        </span>
                      </span>
                      <Show when={item.current && !item.done}>
                        <button
                          ref={resumeBtn}
                          class={styles.segStart}
                          onClick={() => launchRoutineSegment(item.seg)}
                        >
                          {routine.resumable() ? 'Resume' : 'Start'}
                        </button>
                        <button
                          class={styles.segSkip}
                          title={
                            segmentSelfReports(item.seg)
                              ? 'Mark done without singing'
                              : 'Mark done'
                          }
                          onClick={() => {
                            // A scored drill records itself; ticking it by
                            // hand credits the streak and the calendar for
                            // a run that never happened. Ask first — but
                            // only for those, so a guided warm-up (no
                            // score to falsify) keeps its one click.
                            if (segmentSelfReports(item.seg)) {
                              setConfirmSeg(item.seg)
                              return
                            }
                            routine.completeSegment()
                          }}
                        >
                          <IconCheck size={13} />
                        </button>
                      </Show>
                      <Show when={!item.current && !item.done}>
                        <span class={styles.segStep}>{i() + 1}</span>
                      </Show>
                    </li>
                  )}
                </For>
              </ol>

              <Show
                when={routine.isComplete()}
                fallback={
                  <div class={styles.sessionActions}>
                    <button
                      class={styles.linkBtn}
                      onClick={() => routine.reset()}
                    >
                      Choose a different workout
                    </button>
                  </div>
                }
              >
                <div class={styles.doneBlock}>
                  <div class={styles.doneMsg}>
                    Session complete. Nice work today.
                  </div>
                  {/* The sidebar panel has offered these all along; Home
                    showed the message and nothing to do next. */}
                  <div class={styles.doneActions}>
                    <button
                      class={styles.doneBtn}
                      onClick={() => {
                        const first = routine.template()?.segments?.[0]
                        if (first === undefined) return
                        launchRoutineSegment(first)
                      }}
                    >
                      Practice again
                    </button>
                    <button
                      class={styles.doneBtn}
                      onClick={() => routine.reset()}
                    >
                      New routine
                    </button>
                    <button
                      class={styles.doneBtn}
                      onClick={() => {
                        const t = routine.template()
                        if (!t) return
                        const encoded = encodeRoutineForShare({
                          id: t.id,
                          name: t.name,
                          description: t.description,
                          segments: t.segments.map((seg) => ({
                            type: seg.type,
                            durationSec: seg.durationSec,
                            config: seg.config as Record<string, unknown>,
                          })),
                        })
                        void copyShareUrl(encoded).then((ok: boolean) => {
                          showNotification(
                            ok
                              ? 'Routine link copied.'
                              : 'Could not copy the link.',
                            ok ? 'info' : 'error',
                          )
                        })
                      }}
                    >
                      Share
                    </button>
                  </div>
                </div>
              </Show>
            </Show>
          </div>

          <Show when={showStreakNudge()}>
            <div class={styles.accountNudge}>
              <span>
                {streak()?.currentStreak} days in a row. Right now that lives
                only in this browser. An account carries it to your phone, and
                keeps it if you clear your history.
              </span>
              <div class={styles.accountNudgeRow}>
                <button
                  class={styles.accountNudgeCta}
                  onClick={() => {
                    /* The sign-in modal, not #/settings/account: that page
                       has nothing to do for someone without an account, and
                       for someone who has one it was a dead end. */
                    satisfyNudge('streak-day-2')
                    setStreakNudgeOpen(false)
                    openAuthModal('register')
                  }}
                >
                  Create a free account
                </button>
                <button
                  class={styles.accountNudgeSkip}
                  onClick={() => {
                    dismissNudge('streak-day-2')
                    setStreakNudgeOpen(false)
                  }}
                >
                  Not now
                </button>
              </div>
            </div>
          </Show>
        </section>

        {/* ── Legend Attempt ─────────────────────────────────── */}
        <WeeklyLegendHero />

        {/* ── The Ascent (guided path bridge) ────────────────── */}
        <AscentCard />
      </div>

      <ConfirmDialog
        open={confirmSeg() !== null}
        title={manualCompletePrompt(confirmSeg() ?? undefined).title}
        message={manualCompletePrompt(confirmSeg() ?? undefined).message}
        confirmLabel="Mark done"
        onConfirm={() => {
          routine.completeSegment()
          setConfirmSeg(null)
        }}
        onCancel={() => setConfirmSeg(null)}
      />

      <Show when={!IS_NATIVE_BUILD}>
        <ErrorBoundary fallback={() => null}>
          <Suspense
            fallback={
              <div class={styles.museumPlaceholder} aria-hidden="true" />
            }
          >
            <HomeMuseumCard />
          </Suspense>
        </ErrorBoundary>
      </Show>

      <DestinationGallery />
    </div>
  )
}

export default HomePage
