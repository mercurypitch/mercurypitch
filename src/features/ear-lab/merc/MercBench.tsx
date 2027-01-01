// ============================================================
// MercBench — the Ear Lab tab with Merc (EAR_LAB_WITH_MERC).
//
// One room, one action, in the drill room's light (the bench mock-ups,
// approved 31 Oct). The Regulator Room at night with Merc on the desk,
// his line tied to the one filled button; the Mercury Index as the
// sealed plate draws it, or the bench's own words before a seal (and,
// before anything is measured, that today's three make the first); the
// glass, sealed fill and dated notch, practice only ever a faint
// labelled line, Calibrate beside it as the outlined second choice;
// Today, with its one filled button; the Ear rooms on a build that has
// them; the six stations in fixed slots, each in its own two lights,
// with its number, where the number comes from and which way is better;
// the Ear Path's orbs and next milestone; and the Ear Report, in a line.
//
// A run started here comes back here: Done returns to Today or to the
// station's sheet, the number it moved lit once.
// ============================================================

import type { JSX } from 'solid-js'
import { createEffect, createMemo, createSignal, For, on, onCleanup, onMount, Show, untrack, } from 'solid-js'
import { Dynamic, Portal } from 'solid-js/web'
import { NoticeSlot } from '@/components/notice-pill/NoticeSlot'
import { MercPresence } from '@/components/room-kit/MercPresence'
import { VIEW_FOR_DRILL } from '@/features/ear-lab/drill-views'
import { IconCheck, IconChevron, IconEar, IconPlay, } from '@/features/ear-lab/ear-icons'
import type { EarLabView } from '@/features/ear-lab/EarLabDashboard'
import { headline } from '@/features/ear-lab/EarLabDashboard'
import { attemptedIds, currentEarPath } from '@/features/ear-lab/EarPath'
import { IDENTIFICATION_DRILL } from '@/features/ear-lab/identification-drill.messages'
import { INSTRUMENT_ICON } from '@/features/ear-lab/instrument-icons'
import type { Instrument } from '@/features/ear-lab/instruments'
import { dateLabel, instrumentReading, INSTRUMENTS, } from '@/features/ear-lab/instruments'
import { requestRoomStart } from '@/features/ear-lab/stage-room'
import type { FacultyId } from '@/lib/ear/drills'
import { nextOnPath, pathCount } from '@/lib/ear/path'
import { EAR_PATH } from '@/lib/ear/path.messages'
import type { SprintSegment } from '@/lib/ear/sprint'
import { withUnit } from '@/lib/i18n/format'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { armSprintSegment, calibrationHistory, completeSprint, earToday, isSprintComplete, latestCalibration, sprintHistory, sprintProgress, todaysSprint, } from '@/stores/ear-lab-store'
import { registerRoomBack } from '@/stores/native-shell-store'
import { useWakeAudio } from './audio-wake'
import { EAR_BENCH } from './bench.messages'
import styles from './bench.module.css'
import { Glass, practiceEstimate } from './Glass'
import { IconQuestion } from './merc-icons'
import { benchDays, benchLine, FIRST_RUN_HEADLINE, glassCaption, startLabel, TASK, } from './merc-lines'
import { MERC_LINES } from './merc-lines.messages'
import { MERCURY_INDEX } from './mercury-index.messages'
import { PathOrbs } from './PathOrbs'
import { QuizOffer } from './QuizOffer'
import { renewReminders } from './reminder'
import roomStyles from './room.module.css'
import { litAtOpen, setRoomOrigin, takeReturn } from './session'
import { HelpSheet } from './Sheets'
import { drillName, STATION_ORDER, stationCast, stationInstruments, stationReading, stationTitle, wildSongs, } from './stations'
import { EAR_STATIONS } from './stations.messages'
import { StationSheet } from './StationSheet'
import { mercStill } from './stills'
import { leaveBench, returnToBench } from './tab-scroll'
import { TodayDone } from './TodayDone'

/** How long a drill of the day is, "8 rounds", which stay on one line. */
function segmentLength(segment: SprintSegment): string {
  const length =
    segment.kind === 'identification'
      ? IDENTIFICATION_DRILL.rounds(segment.rounds)
      : MERC_LINES.turns(segment.reversals)
  return length.replace(' ', '\u00a0')
}

export interface MercBenchProps {
  onNavigate: (view: EarLabView) => void
  /** The Ear rooms row, on a build that carries them. */
  rooms?: JSX.Element
}

export function MercBench(props: MercBenchProps): JSX.Element {
  const wake = useWakeAudio()

  // ── Coming back from a run ────────────────────────────────────
  const returning = takeReturn()
  const [lit, setLit] = createSignal<string | null>(returning?.drillId ?? null)
  const [sheet, setSheet] = createSignal<FacultyId | null>(
    returning?.origin.kind === 'station' ? returning.origin.faculty : null,
  )
  const [dayDone, setDayDone] = createSignal(returning?.todayDone === true)
  const [help, setHelp] = createSignal(false)
  let todayCard: HTMLElement | undefined
  let benchRoot: HTMLDivElement | undefined
  onMount(() => {
    // Back from the Ear Report: where the bench stood when it opened it.
    returnToBench(benchRoot)
    if (returning?.origin.kind === 'today' && !dayDone()) {
      todayCard?.scrollIntoView({ block: 'center' })
    }
    // The light is once: a later visit shows the number plain.
    setTimeout(() => setLit(null), 2600)
  })
  // Android's back closes what the bench laid over the tab, the top
  // one first, before it leaves the tab.
  createEffect(() => {
    if (sheet() === null && !dayDone() && !help()) return
    onCleanup(
      // eslint-disable-next-line solid/reactivity -- answers each press of Back, like a handler
      registerRoomBack(() => {
        if (help()) setHelp(false)
        else if (sheet() !== null) setSheet(null)
        else setDayDone(false)
        return true
      }),
    )
  })

  // Once the title has scrolled up to the clock, a message of the native
  // app's stands in a bar at the top of the screen instead of under it
  // (NoticeSlot.tsx). `noticeEdge` leaves the screen at that moment.
  const [titleGone, setTitleGone] = createSignal(false)
  let noticeEdge: HTMLSpanElement | undefined
  if (IS_NATIVE_BUILD) {
    onMount(() => {
      if (
        noticeEdge === undefined ||
        typeof IntersectionObserver !== 'function'
      )
        return
      const seen = new IntersectionObserver(([entry]) =>
        setTitleGone(entry?.isIntersecting === false),
      )
      seen.observe(noticeEdge)
      onCleanup(() => seen.disconnect())
    })
  }

  /** The Ear Report, from its row or the day's close; the bench keeps
   *  its place to come back to (tab-scroll.ts). */
  const openReport = (): void => {
    leaveBench(benchRoot)
    props.onNavigate('report')
  }

  // ── What the bench reads ──────────────────────────────────────
  const plan = createMemo(() => todaysSprint())
  const done = createMemo(() => new Set(sprintProgress().done))
  const remaining = () => plan().filter((s) => !done().has(s.drillId))
  const nextSegment = () => remaining()[0] ?? null
  const firstRun = createMemo(
    () => attemptedIds().size === 0 && latestCalibration() === null,
  )
  const milestones = createMemo(() => currentEarPath())
  const orbs = () => pathCount(milestones())
  // The orbs lit as the day opened, for the day's close: read once.
  const openedLit = untrack(() =>
    litAtOpen(
      earToday(),
      milestones()
        .filter((milestone) => milestone.lit)
        .map((milestone) => milestone.id),
    ),
  )
  // A day whose three are all done closes, as the bench's card does.
  createEffect(() => {
    if (plan().length > 0 && remaining().length === 0 && !isSprintComplete()) {
      completeSprint()
    }
  })
  // The morning reminders, if they were asked for: laid out again as the
  // Ear Lab opens, and as the day closes, which takes today's away.
  const dayClosed = createMemo(() => isSprintComplete())
  createEffect(on(dayClosed, (closed) => void renewReminders(closed)))

  const line = createMemo(() =>
    firstRun() ? { ...FIRST_RUN_HEADLINE, lede: '' } : headline(),
  )
  const sealed = () => latestCalibration()
  const estimate = () => practiceEstimate()
  /** The Index's move from the seal before: up is a finer ear. */
  const indexMove = (): { text: string; up: boolean } | null => {
    const [latest, before] = calibrationHistory()
    if (latest === undefined || before === undefined) return null
    const move = latest.index - before.index
    if (move === 0) return null
    return {
      text: `${move > 0 ? '+' : '\u2212'}${Math.abs(move)}`,
      up: move > 0,
    }
  }
  /** Today's place in the days at the bench: finished days, and today
   *  until it is finished too. */
  const day = () => sprintHistory().length + (isSprintComplete() ? 0 : 1)
  /** Beside "Today": how many of the three are done, the two numbers texts of
   *  their own, as the row always drew them. */
  const dayCount = (): JSX.Element[] => {
    const total = plan().length
    const finished = total - remaining().length
    const at = slots('n', 'total')
    return withSlots(
      finished === 0 ? EAR_BENCH.ahead(at) : EAR_BENCH.doneOf(finished, at),
      { n: () => finished, total: () => total },
    )
  }

  const merc = () => {
    const next = nextSegment()
    return benchLine({
      left: remaining().length,
      next: next === null ? null : drillName(next.drillId),
      firstRun: firstRun(),
    })
  }

  // ── Ways in ───────────────────────────────────────────────────
  const startToday = (segment: SprintSegment): void => {
    const view = VIEW_FOR_DRILL[segment.drillId]
    if (view === undefined) return
    wake()
    armSprintSegment(segment)
    setRoomOrigin({ kind: 'today' })
    requestRoomStart({ drillId: segment.drillId })
    props.onNavigate(view)
  }

  const startInstrument = (
    faculty: FacultyId,
    instrument: Instrument,
  ): void => {
    setSheet(null)
    setRoomOrigin({ kind: 'station', faculty })
    // The desk opens on its own landing; every other drill starts its run.
    if (instrument.drillId !== null && instrument.view !== 'desk') {
      wake()
      requestRoomStart({ drillId: instrument.drillId })
    }
    props.onNavigate(instrument.view)
  }

  const calibrate = (): void => {
    setRoomOrigin({ kind: 'bench' })
    props.onNavigate('calibration')
  }

  const start = () => {
    const segment = nextSegment()
    if (segment === null) return null
    return {
      segment,
      ...startLabel({
        name: drillName(segment.drillId),
        firstRun: firstRun(),
      }),
    }
  }

  const stationLabel = (faculty: FacultyId): string => {
    const cast = stationInstruments(faculty)
      .map((instrument) => instrument.name)
      .join(', ')
    const reading = stationReading(faculty)
    if (faculty === 'wild') return EAR_BENCH.stationWild({ songs: wildSongs() })
    const card = { title: stationTitle(faculty), drills: cast }
    if (reading === null) return EAR_BENCH.stationUnmeasured(card)
    return EAR_BENCH.station({
      ...card,
      reading: withUnit(reading.value, reading.unit),
      source: reading.status,
      direction: reading.direction,
    })
  }

  const litFaculty = () => {
    const drill = lit()
    if (drill === null) return null
    return INSTRUMENTS.find((i) => i.drillId === drill)?.faculty ?? null
  }

  return (
    <div
      ref={benchRoot}
      class={styles.bench}
      data-testid="merc-bench"
      id="ear-lab-panel"
    >
      <NoticeSlot
        level="tab"
        class="mp-notice-slot--strip mp-dark-stage"
        open={titleGone()}
      />
      <div class={styles.column}>
        {/* Over the hero on a phone; a row of its own over the desk on a
            wide window (bench.module.css). */}
        <div class={styles.topBar}>
          <h1 class={styles.tabTitle}>{EAR_BENCH.title}</h1>
          <button
            type="button"
            class={styles.round}
            aria-label={EAR_BENCH.help}
            data-testid="merc-bench-help"
            data-tour="ear.rulers"
            onClick={() => setHelp(true)}
          >
            <IconQuestion size={20} />
          </button>
          {IS_NATIVE_BUILD ? (
            <span ref={noticeEdge} class="mp-notice-edge" aria-hidden="true" />
          ) : null}
          <NoticeSlot
            level="tab"
            class="mp-notice-slot--bench mp-notice-slot--art"
            open={!titleGone()}
          />
        </div>
        <div class={styles.hero} data-testid="merc-bench-hero">
          <img
            class={styles.painting}
            src="/ear-lab/regulator-room-portrait.webp"
            alt=""
            aria-hidden="true"
            draggable={false}
          />
          <div class={styles.heroNight} aria-hidden="true" />
          <div class={styles.heroShade} aria-hidden="true" />
          <div class={styles.mercGlow} aria-hidden="true" />
          <div class={styles.deskShadow} aria-hidden="true" />
          <div class={styles.mercOnDesk}>
            <MercPresence
              state={() => 'point'}
              stillSrc={mercStill('point')}
              alt={EAR_BENCH.merc}
              size={104}
              testId="merc-bench-merc"
            />
          </div>
          <div class={styles.heroSay}>
            <div class={styles.heroBubble} data-testid="merc-bench-line">
              <p>{merc()}</p>
            </div>
          </div>
        </div>

        <div class={styles.sections}>
          {/* The Index and Today: under the hero on a phone, beside it on
              a wide window. */}
          <div class={styles.deskSide}>
            <div data-tour="ear.index">
              <div class={styles.indexHead}>
                <p class={styles.kicker}>{MERCURY_INDEX.name}</p>
                <span class={styles.badge} data-testid="merc-index-badge">
                  {sealed() === null
                    ? MERCURY_INDEX.notSealed
                    : MERCURY_INDEX.sealed}
                </span>
              </div>
              <h2 class={styles.headline} data-testid="ear-bench-title">
                <Show when={sealed()} fallback={line().lead}>
                  {(seal) => (
                    <>
                      <span class={styles.srOnly}>{line().lead}</span>
                      <span class={styles.number} aria-hidden="true">
                        {seal().index}
                      </span>
                      <Show when={indexMove()}>
                        {(move) => (
                          <span
                            class={styles.indexMove}
                            classList={{ [styles.indexUp]: move().up }}
                            aria-hidden="true"
                          >
                            {move().text}
                          </span>
                        )}
                      </Show>
                    </>
                  )}
                </Show>
              </h2>
              <p class={styles.lede}>{line().rest}</p>
              <div class={styles.glassRow}>
                <Glass
                  sealed={sealed()?.index ?? null}
                  sealedOn={sealed() ? dateLabel(sealed()?.at ?? 0) : null}
                  estimate={estimate()}
                />
                <button
                  type="button"
                  class={styles.calibrate}
                  data-testid="merc-calibrate"
                  data-tour="ear.actions"
                  onClick={calibrate}
                >
                  {MERCURY_INDEX.calibrate}
                </button>
              </div>
              <p class={styles.caption}>
                {glassCaption({
                  sealed: sealed()?.index ?? null,
                  sealedOn: sealed() ? dateLabel(sealed()?.at ?? 0) : null,
                  estimate: estimate(),
                })}
              </p>
            </div>

            <section
              class={styles.card}
              classList={{
                [styles.lit]:
                  lit() !== null && returning?.origin.kind === 'today',
              }}
              aria-labelledby="merc-today"
              ref={todayCard}
              data-testid="merc-today"
              data-tour="ear.sprint"
            >
              <div class={styles.cardHead}>
                <h2 id="merc-today" class={styles.h2}>
                  {EAR_BENCH.today}
                </h2>
                <span class={styles.count}>{dayCount()}</span>
                <span class={styles.days}>{benchDays(Math.max(1, day()))}</span>
              </div>
              <ul class={styles.todayList}>
                <For each={plan()}>
                  {(segment) => {
                    const finished = () => done().has(segment.drillId)
                    const instrument = INSTRUMENTS.find(
                      (entry) => entry.drillId === segment.drillId,
                    )
                    const reading = () =>
                      instrument === undefined
                        ? null
                        : instrumentReading(instrument)
                    return (
                      <li
                        class={styles.todayRow}
                        classList={{
                          [styles.todayDone]: finished(),
                          [styles.lit]: finished() && lit() === segment.drillId,
                        }}
                        data-testid="merc-today-row"
                        data-drill={segment.drillId}
                      >
                        <Show
                          when={finished()}
                          fallback={
                            <span
                              class={styles.todayDot}
                              classList={{
                                [styles.todayDotNext]:
                                  nextSegment()?.drillId === segment.drillId,
                              }}
                              aria-hidden="true"
                            />
                          }
                        >
                          <span class={styles.todayCheck}>
                            <IconCheck size={12} />
                            <span class={styles.srOnly}>{EAR_BENCH.done}</span>
                          </span>
                        </Show>
                        <span class={styles.todayName}>
                          {drillName(segment.drillId)}
                        </span>
                        <span>
                          <Show
                            when={finished() && reading()}
                            fallback={`${TASK[segment.drillId] ?? ''} · ${segmentLength(segment)}`}
                          >
                            {/* In a fragment, which reads its words again:
                                a string returned from here is read once. */}
                            {(now) => (
                              <>
                                {`${withUnit(now().value, now().unit)}${
                                  now().settling
                                    ? ` · ${EAR_STATIONS.settling}`
                                    : ''
                                }`}
                              </>
                            )}
                          </Show>
                        </span>
                      </li>
                    )
                  }}
                </For>
              </ul>
              <Show
                when={start()}
                fallback={
                  <button
                    type="button"
                    class={styles.quiet}
                    data-testid="merc-today-close"
                    onClick={() => setDayDone(true)}
                  >
                    {EAR_BENCH.seeTheDay}
                  </button>
                }
              >
                {(next) => (
                  <button
                    type="button"
                    class={styles.primary}
                    data-testid="merc-today-start"
                    onClick={() => startToday(next().segment)}
                  >
                    <IconPlay size={18} />
                    <span>{next().label}</span>
                    <small>{next().sub}</small>
                  </button>
                )}
              </Show>
            </section>

            {!IS_NATIVE_BUILD && <QuizOffer from="quiz_offer_lab" />}
          </div>

          {props.rooms}

          <section aria-labelledby="merc-stations" data-tour="ear.faculties">
            <div class={styles.sectionHead}>
              <h2 id="merc-stations" class={styles.h2}>
                {EAR_BENCH.stations}
              </h2>
              <span class={styles.count}>
                {withSlots(
                  EAR_BENCH.instruments(INSTRUMENTS.length, slots('n')),
                  { n: () => INSTRUMENTS.length },
                )}
              </span>
            </div>
            <div class={styles.stations}>
              <For each={STATION_ORDER}>
                {(faculty) => {
                  const lead = stationInstruments(faculty)[0]
                  const Icon =
                    faculty === 'wild' || lead === undefined
                      ? IconEar
                      : INSTRUMENT_ICON[lead.view]
                  const reading = () => stationReading(faculty)
                  return (
                    <button
                      type="button"
                      class={styles.station}
                      classList={{ [styles.lit]: litFaculty() === faculty }}
                      aria-label={stationLabel(faculty)}
                      data-testid="merc-station"
                      data-faculty={faculty}
                      onClick={() => setSheet(faculty)}
                    >
                      <span class={styles.stationTop} aria-hidden="true">
                        <span class={styles.stationIcon}>
                          <Dynamic component={Icon} size={22} />
                        </span>
                        <span class={styles.stationNames}>
                          <span class={styles.stationTitle}>
                            {stationTitle(faculty)}
                          </span>
                          <span class={styles.stationCast}>
                            {stationCast(faculty)}
                          </span>
                        </span>
                      </span>
                      <Show
                        when={faculty !== 'wild' || reading() !== null}
                        fallback={
                          <>
                            <span
                              class={styles.stationEmpty}
                              aria-hidden="true"
                            >
                              {wildSongs()}
                            </span>
                            <span
                              class={styles.stationDirection}
                              aria-hidden="true"
                            >
                              {EAR_STATIONS.ratedPerSong}
                            </span>
                          </>
                        }
                      >
                        <Show
                          when={reading()}
                          fallback={
                            <>
                              <span
                                class={styles.stationEmpty}
                                aria-hidden="true"
                              >
                                {EAR_STATIONS.unmeasured}
                              </span>
                              <span
                                class={styles.stationDirection}
                                aria-hidden="true"
                              >
                                {faculty === 'resolution' || faculty === 'time'
                                  ? EAR_STATIONS.lowerIsFiner
                                  : EAR_STATIONS.higherIsStronger}
                              </span>
                            </>
                          }
                        >
                          {(now) => (
                            <>
                              <span
                                class={styles.stationReading}
                                aria-hidden="true"
                              >
                                <span
                                  class={styles.stationValue}
                                  classList={{
                                    [styles.stationValuePractice]:
                                      !now().sealed,
                                  }}
                                >
                                  {withUnit(now().value, now().unit)}
                                </span>
                                <span class={styles.stationStatus}>
                                  {now().status}
                                </span>
                              </span>
                              <span
                                class={styles.stationDirection}
                                aria-hidden="true"
                              >
                                {now().direction}
                              </span>
                            </>
                          )}
                        </Show>
                      </Show>
                    </button>
                  )
                }}
              </For>
            </div>
          </section>

          <section
            class={`${styles.card} ${styles.pathCard}`}
            aria-labelledby="merc-path"
            data-tour="ear.path"
          >
            <div class={styles.cardHead}>
              <h2 id="merc-path" class={styles.h2}>
                {EAR_PATH.title}
              </h2>
              <span class={styles.count}>
                {withSlots(EAR_PATH.count(orbs().of, slots('lit', 'n')), {
                  lit: () => orbs().lit,
                  n: () => orbs().of,
                })}
              </span>
            </div>
            <PathOrbs milestones={milestones()} litToday={null} />
            <p class={styles.pathLine}>
              <Show when={nextOnPath(milestones())} fallback={EAR_PATH.allLit}>
                {(next) => (
                  <>
                    {EAR_BENCH.nextMilestone({
                      orb: next().label,
                      note: next().note,
                    })}
                  </>
                )}
              </Show>
            </p>
          </section>

          <section
            class={`${styles.card} ${styles.reportCard}`}
            data-tour="ear.report"
          >
            <button
              type="button"
              class={styles.link}
              data-testid="merc-report"
              onClick={openReport}
            >
              <span>
                <b>{MERC_LINES.earReport}</b>
                <small>{MERC_LINES.reportLine}</small>
              </span>
              <IconChevron size={18} class={styles.onward} />
            </button>
          </section>
        </div>
      </div>

      {/* What the bench lays over the rail goes to <body>: the tab is a
          stacking context the rail sits above (bench.module.css). */}
      <Show when={sheet()}>
        {(faculty) => (
          <Portal>
            <div class={styles.layer}>
              <StationSheet
                faculty={faculty()}
                lit={lit()}
                onStart={(instrument) => startInstrument(faculty(), instrument)}
                onOpenFieldBook={() => {
                  setSheet(null)
                  setRoomOrigin({ kind: 'station', faculty: 'wild' })
                  props.onNavigate('field-book')
                }}
                onClose={() => setSheet(null)}
              />
            </div>
          </Portal>
        )}
      </Show>

      <Show when={dayDone()}>
        <Portal>
          <div class={styles.layer}>
            <TodayDone
              milestones={milestones()}
              litAtOpen={openedLit}
              onReport={() => {
                setDayDone(false)
                openReport()
              }}
              onClose={() => setDayDone(false)}
            />
          </div>
        </Portal>
      </Show>

      <Show when={help()}>
        <Portal>
          <div class={`${roomStyles.room} ${roomStyles.sheetHost}`}>
            <div class={roomStyles.sheetHostInner}>
              <HelpSheet
                name={EAR_BENCH.title}
                drillId=""
                description={EAR_BENCH.about}
                onClose={() => setHelp(false)}
              />
            </div>
          </div>
        </Portal>
      </Show>
    </div>
  )
}
