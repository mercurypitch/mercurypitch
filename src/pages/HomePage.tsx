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
import { createPracticed, newHere } from '@/features/home/new-here'
import { PracticeMailAsk } from '@/features/home/PracticeMailAsk'
import { FirstSongMount, SongsWaitingMount, } from '@/features/home/SongsWaitingMount'
import { weekDrillStats } from '@/features/home/week-drill-stats'
import { dismissNudge, satisfyNudge, shouldShowNudge, } from '@/features/onboarding/account-nudge'
import { AscentCard } from '@/features/path/AscentCard'
import { DAILY_ROUTINE } from '@/features/routines/daily-routine.messages'
import { manualCompletePrompt, segmentSelfReports, } from '@/features/routines/manual-complete'
import { MANUAL_COMPLETE } from '@/features/routines/manual-complete.messages'
import { segmentVariantLabel } from '@/features/routines/segment-labels'
import type { RoutineSegment } from '@/features/routines/types'
import type { RoutineLength } from '@/features/routines/use-daily-routine'
import { launchRoutineSegment, routinePrefs, setRoutinePrefs, useDailyRoutine, } from '@/features/routines/use-daily-routine'
import { THEN_AND_NOW } from '@/lib/check-up/then-and-now.messages'
import { currentLessonHref } from '@/lib/current-lesson'
import { CURRENT_LESSON } from '@/lib/current-lesson.messages'
import { navigateTo } from '@/lib/hash-router'
import { formatDate, percentSign } from '@/lib/i18n/format'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { copyShareUrl, encodeRoutineForShare } from '@/lib/share-codec'
import { drillName } from '@/stores/drill-name'
import { exerciseHistory } from '@/stores/exercise-history-store'
import { showNotification } from '@/stores/notifications-store'
import { openMuseumHall } from '@/stores/onboarding-store'
import { openAuthModal } from '@/stores/ui-store'
import { HOME_PAGE } from './home-page.messages'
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
  if (h < 12) return HOME_PAGE.greeting('morning')
  if (h < 18) return HOME_PAGE.greeting('afternoon')
  return HOME_PAGE.greeting('evening')
}

/** A message around its count. The count stays a text of its own, as the page
 *  has always drawn it: in one text with the words, the line moves a hair. */
const counted = (
  message: (n: number, values: { n: string }) => string,
  n: number,
): JSX.Element => withSlots(message(n, slots('n')), { n: () => n })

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

  const practiced = createPracticed(streak, goal, syncedWeek, routine.template)

  async function onRepair(): Promise<void> {
    const result = await repairStreak()
    void refetchStreak()
    if (result.ok) {
      showNotification(HOME_PAGE.repaired(result.streak), 'success')
      return
    }
    // Each reason gets its own sentence, because they need different things
    // from the singer. "Not repairable" is usually the window having closed
    // while the page sat open, and a refetch has just corrected the card.
    showNotification(
      result.reason === 'not-repairable'
        ? HOME_PAGE.repairTooLate
        : HOME_PAGE.repairFailed,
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
      <SongsWaitingMount practiced={practiced()} />
      <PracticeMailAsk />

      {/* The page's heading, and on the web the only one: the band below
          carries it. Under the shell the band is gone and this is what is
          left, read but not drawn — a page with no <h1> is a document whose
          landmark list is empty, and Rooms is the app's first screen. */}
      <Show when={IS_NATIVE_BUILD}>
        <h1 class={styles.srOnly} data-testid="home-heading">
          {HOME_PAGE.rooms}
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
              {formatDate(new Date(), {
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
              title={HOME_PAGE.roomsTip}
              data-testid="home-rooms-hall"
            >
              <IconRoomArch />
              {HOME_PAGE.rooms}
            </button>
            <a
              class={styles.headAction}
              href={currentLessonHref()}
              title={CURRENT_LESSON.about}
              data-testid="home-lessons"
            >
              {HOME_PAGE.lessons}
            </a>
            <button
              type="button"
              class={`${styles.headAction} ${styles.headActionAccent}`}
              onClick={() => navigateTo({ type: 'whats-new' })}
              data-testid="home-whats-new"
            >
              {HOME_PAGE.whatsNew}
            </button>
          </div>
        </div>
      </Show>

      {/* Only ever visible to somebody signed out who has signed in on this
          device before, after onboarding, and only until they dismiss it.
          The component owns every one of those conditions. */}
      <ReturningSignIn />

      <div class={styles.grid}>
        <FirstSongMount practiced={practiced()} />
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

        {/* ── Streak, from the first practice on (new-here.ts) ─── */}
        <section class={`${styles.card} home-streak-card`} hidden={newHere()}>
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
                  so the English has one form. The count goes with it for a
                  language that has more. */}
              <div class={styles.streakLabel}>
                {HOME_PAGE.dayStreak(streak()?.currentStreak ?? 0)}
              </div>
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
              title={HOME_PAGE.freezesHeld(
                streak()?.maxFreezes ?? MAX_FREEZES,
                { held: streak()?.freezes ?? 0 },
              )}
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
                  ? HOME_PAGE.todayCounts({ goal: DAILY_GOAL_MIN })
                  : HOME_PAGE.todaySoFar({
                      minutes: goal().minutes,
                      goal: DAILY_GOAL_MIN,
                    })}
              </span>
              {/* Both forgiveness paths, in the order a singer meets them.
                  It used to describe freezes only, while the repair button sat
                  right below it unexplained — which is how "I clicked extend
                  and my freeze didn't disappear" happened. They are separate
                  currencies and the card now shows one at a time. */}
              <InfoPopover label={HOME_PAGE.howStreak}>
                {counted(HOME_PAGE.howADayCounts, DAILY_GOAL_MIN)}
                <br />
                <br />
                {withSlots(HOME_PAGE.howFreezes(slots('start', 'max')), {
                  start: () => STARTING_FREEZES,
                  max: () => streak()?.maxFreezes ?? MAX_FREEZES,
                })}
                <br />
                <br />
                {HOME_PAGE.howRepair}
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
              <span class={styles.statLabel}>
                {HOME_PAGE.drillsThisWeek(weekStats().runs)}
              </span>
            </div>
            <div class={styles.stat}>
              <span class={styles.statValue}>
                {weekStats().avgScore ?? '—'}
                {weekStats().avgScore !== null ? percentSign() : ''}
              </span>
              <span class={styles.statLabel}>{HOME_PAGE.averageScore}</span>
            </div>
            <div class={styles.stat}>
              <span class={styles.statValue}>
                {streak()?.longestStreak ?? 0}
              </span>
              <span class={styles.statLabel}>{HOME_PAGE.bestStreak}</span>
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
                  ? HOME_PAGE.openToday(streak()!.currentStreak, {
                      goal: DAILY_GOAL_MIN,
                    })
                  : HOME_PAGE.endsToday(streak()!.currentStreak)}
              </span>
            </div>
          </Show>

          {/* The streak is read after Home is drawn, and nearly every one
              has a freeze banked. The line keeps its place until then, so
              what stands below it does not move down by a row. */}
          <Show when={streak() === undefined || streak()!.freezes > 0}>
            <div class={styles.streakMeta}>
              <span>
                {streak() === undefined
                  ? '\u00a0'
                  : counted(HOME_PAGE.freezesBanked, streak()!.freezes)}
              </span>
            </div>
          </Show>

          <Show when={streak()?.canRepair}>
            <button class={styles.repairBtn} onClick={() => void onRepair()}>
              {counted(HOME_PAGE.repair, streak()!.repairableStreak)}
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
              <h2 class={styles.cardTitle}>{HOME_PAGE.todaysSession}</h2>
              <Show when={routine.template()}>
                <span class={styles.sessionTime}>
                  {withSlots(HOME_PAGE.aboutMinutes(slots('minutes')), {
                    minutes: () => Math.round(routine.totalDurationSec() / 60),
                  })}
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
                    <span>{HOME_PAGE.stepWarmUp}</span>
                    <span>{HOME_PAGE.stepWeakSpot}</span>
                    <span>{HOME_PAGE.stepNewSkill}</span>
                    <span>{HOME_PAGE.stepRealPhrase}</span>
                    <InfoPopover label={HOME_PAGE.howChosen}>
                      {HOME_PAGE.chosen}
                    </InfoPopover>
                  </div>
                  <div class={styles.lengthRow}>
                    {/* No visible "Length": every option already carries its
                        own minutes, so the word only repeated what the
                        control says. The name moves to aria-label rather
                        than disappearing — the wrapping <label> was what
                        named this select for a screen reader. */}
                    <select
                      aria-label={HOME_PAGE.sessionLength}
                      value={routinePrefs().length}
                      onChange={(e) =>
                        setRoutinePrefs((p) => ({
                          ...p,
                          length: e.currentTarget.value as RoutineLength,
                        }))
                      }
                    >
                      <option value="short">
                        {DAILY_ROUTINE.lengthOption('short')}
                      </option>
                      <option value="standard">
                        {DAILY_ROUTINE.lengthOption('standard')}
                      </option>
                      <option value="long">
                        {DAILY_ROUTINE.lengthOption('long')}
                      </option>
                    </select>
                  </div>
                  <button
                    class={styles.primaryBtn}
                    onClick={() => routine.generate()}
                  >
                    {HOME_PAGE.startSession}
                  </button>
                </div>
              }
            >
              {/* Only when they are actually mid-session and were here
                  recently — on a fresh routine the card's own Start button
                  already says what to do. */}
              <Show when={routine.resumable()}>
                <p class={styles.resumeNote}>
                  {withSlots(
                    HOME_PAGE.resuming(
                      routine.completedSegments().length,
                      slots('n', 'all'),
                    ),
                    {
                      n: () => routine.completedSegments().length,
                      all: () => routine.template()!.segments.length,
                    },
                  )}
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
                          {HOME_PAGE.segment(item.seg.type)}
                          <Show when={item.seg.config.exercise}>
                            {(exercise) => (
                              <span class={styles.segExercise}>
                                {' · '}
                                {drillName(exercise())}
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
                          {withSlots(
                            HOME_PAGE.segmentMinutes(slots('minutes')),
                            {
                              minutes: () =>
                                Math.max(
                                  1,
                                  Math.round(item.seg.durationSec / 60),
                                ),
                            },
                          )}
                        </span>
                      </span>
                      <Show when={item.current && !item.done}>
                        <button
                          ref={resumeBtn}
                          class={styles.segStart}
                          onClick={() => launchRoutineSegment(item.seg)}
                        >
                          {routine.resumable()
                            ? HOME_PAGE.resume
                            : HOME_PAGE.start}
                        </button>
                        <button
                          class={styles.segSkip}
                          title={
                            segmentSelfReports(item.seg)
                              ? HOME_PAGE.markDoneUnsung
                              : HOME_PAGE.markDone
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
                      {HOME_PAGE.another}
                    </button>
                  </div>
                }
              >
                <div class={styles.doneBlock}>
                  <div class={styles.doneMsg}>{HOME_PAGE.complete}</div>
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
                      {HOME_PAGE.again}
                    </button>
                    <button
                      class={styles.doneBtn}
                      onClick={() => routine.reset()}
                    >
                      {HOME_PAGE.newRoutine}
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
                            ok ? HOME_PAGE.linkCopied : HOME_PAGE.linkNotCopied,
                            ok ? 'info' : 'error',
                          )
                        })
                      }}
                    >
                      {HOME_PAGE.share}
                    </button>
                  </div>
                </div>
              </Show>
            </Show>
          </div>

          <Show when={showStreakNudge()}>
            <div class={styles.accountNudge}>
              <span>
                {counted(
                  HOME_PAGE.streakLivesHere,
                  streak()?.currentStreak ?? 0,
                )}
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
                  {THEN_AND_NOW.createAccount}
                </button>
                <button
                  class={styles.accountNudgeSkip}
                  onClick={() => {
                    dismissNudge('streak-day-2')
                    setStreakNudgeOpen(false)
                  }}
                >
                  {HOME_PAGE.notNow}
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
        confirmLabel={MANUAL_COMPLETE.yes}
        confirmIcon={<IconCheck size={14} />}
        tone="primary"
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
