// ============================================================
// The Ear Report in the room's light (docs/plans/ear-lab-native-look.md,
// "The Ear Report", from the mock-ups on the Ear Lab Native Bench
// canvas): what moved, and what the ear mixes up, drawn as the native tab
// draws everything else. The older report (EarReport.tsx), which only the
// store build shows, keeps its engraved plates; both read report-data.ts.
//
//   the bar      a round back button, the title and its line, staying
//                at the top while the report scrolls under it
//   Merc         his line from the numbers: how the Index moved since
//                the seal before, and the mix-up that slips most
//   the range    4 weeks, 12 weeks or all; it moves the traces only
//   the Index    the number as the bench shows it, its seals on a lit line
//   what moved   each threshold in its station's lights: sealed marks
//                bright, practice dashed, drawn so finer is higher
//   mix-ups      each drill's map, what played down the side and what
//                was answered across; a miss glows in the station's
//                light, brighter the more it happens; the three that
//                slip most said in words
//   quiet rows   drills with nothing to show yet, together
//
// It opens at its own top, and Android's back takes it back to the bench.
// ============================================================

import type { JSX } from 'solid-js'
import { createMemo, createSignal, For, onCleanup, onMount, Show, } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import { NoticeSlot } from '@/components/notice-pill/NoticeSlot'
import { MercPresence } from '@/components/room-kit/MercPresence'
import { readingText } from '@/features/ear-lab/reading-text'
import type { ConfusionMatrix, TopConfusion } from '@/lib/ear/confusion-report'
import { buildConfusionMatrix, topConfusions } from '@/lib/ear/confusion-report'
import { findThresholdDrill, formatThresholdReading } from '@/lib/ear/drills'
import { EAR_SUBSETS } from '@/lib/ear/subsets.messages'
import { formatPlain, withUnit } from '@/lib/i18n/format'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import type { CalibrationRunEntry } from '@/stores/ear-lab-store'
import { calibrationHistory, earConfusions, thresholdHistory, } from '@/stores/ear-lab-store'
import { registerRoomBack } from '@/stores/native-shell-store'
import { EAR_HEADLINE } from '../ear-headline.messages'
import { IconBack } from '../ear-icons'
import type { EarLabView } from '../EarLabDashboard'
import { iconForDrill } from '../instrument-icons'
import { dateLabel } from '../instruments'
import type { ConfusionSection, ReportRange, TracePoint } from '../report-data'
import { CONFUSION_SECTIONS, DEFAULT_REPORT_RANGE, REPORT_RANGES, REPORT_THRESHOLDS, reportEarliest, reportFrom, } from '../report-data'
import bench from './bench.module.css'
import { HistoryChart } from './HistoryChart'
import { MERC_LINES } from './merc-lines.messages'
import { MERCURY_INDEX } from './mercury-index.messages'
import { EAR_REPORT } from './report.messages'
import styles from './report.module.css'
import { mapLabels, reportLine, sealsCaption, timesWord, worstMixUp, } from './report-lines'
import { setRoomOrigin } from './session'
import { stationOf, stationTitle } from './stations'
import { mercStill } from './stills'
import { openAtTop } from './tab-scroll'

export interface MercReportProps {
  onBack: () => void
  /** The tab's other views: Calibrate opens the sealed protocol. */
  onNavigate: (view: EarLabView) => void
  /** Injectable clock, so tests can pin the window. */
  now?: () => number
}

/** "+31", "−4"; nothing for no move, as the bench writes it. */
function sealMove(
  latest: CalibrationRunEntry,
  before: CalibrationRunEntry | undefined,
): { text: string; up: boolean } | null {
  if (before === undefined) return null
  const move = latest.index - before.index
  if (move === 0) return null
  return { text: `${move > 0 ? '+' : '−'}${Math.abs(move)}`, up: move > 0 }
}

interface MapSection {
  section: ConfusionSection
  matrix: ConfusionMatrix
  top: TopConfusion[]
}

export function MercReport(props: MercReportProps): JSX.Element {
  const [range, setRange] = createSignal<ReportRange>(DEFAULT_REPORT_RANGE)
  const now = (): number => props.now?.() ?? Date.now()
  const earliest = createMemo(() => reportEarliest(now()))
  const from = (): number => reportFrom(range(), now(), earliest())
  const inRange = (at: number): boolean => at >= from() && at <= now()

  const seals = (): CalibrationRunEntry[] => calibrationHistory()
  const maps = createMemo((): MapSection[] =>
    CONFUSION_SECTIONS.map((section) => {
      const confusions = earConfusions(section.drillId)
      return {
        section,
        matrix: buildConfusionMatrix(confusions, section.labels),
        top: topConfusions(confusions, { limit: 3 }),
      }
    }),
  )
  const drawn = (): MapSection[] =>
    maps().filter((map) => map.matrix.totalMisses > 0)
  const quiet = (): MapSection[] =>
    maps().filter((map) => map.matrix.totalMisses === 0)
  const line = (): string => reportLine(seals(), worstMixUp(maps()))

  let root: HTMLElement | undefined
  onMount(() => openAtTop(root))
  // Android's back: to the bench, as the back button.
  onCleanup(
    // eslint-disable-next-line solid/reactivity -- answers each press of Back, like a handler
    registerRoomBack(() => {
      props.onBack()
      return true
    }),
  )

  const calibrate = (): void => {
    setRoomOrigin({ kind: 'bench' })
    props.onNavigate('calibration')
  }

  return (
    <section
      ref={root}
      class={`${bench.layer} ${styles.report}`}
      data-testid="merc-report-screen"
      aria-labelledby="merc-report-title"
    >
      <div class={styles.bar}>
        <div class={styles.barRow}>
          <button
            type="button"
            class={styles.round}
            aria-label={EAR_REPORT.back}
            data-testid="merc-report-back"
            onClick={() => props.onBack()}
          >
            <IconBack size={20} />
          </button>
          <div class={styles.identity}>
            <h1 id="merc-report-title" class={styles.title}>
              {MERC_LINES.earReport}
            </h1>
            <p class={styles.subtitle}>{EAR_REPORT.subtitle}</p>
          </div>
        </div>
        <NoticeSlot
          level="tab"
          class="mp-notice-slot--flow mp-notice-slot--report"
        />
      </div>

      <div class={styles.column}>
        <div class={styles.mercLine}>
          <div class={styles.mercBox}>
            <div class={styles.mercGlow} aria-hidden="true" />
            <MercPresence
              state={() => 'point'}
              stillSrc={mercStill('point')}
              size={74}
              class={styles.merc}
              testId="merc-report-merc"
            />
          </div>
          <div class={styles.bubble}>
            <p data-testid="merc-report-line">{line()}</p>
          </div>
        </div>

        <div class={styles.range} role="group" aria-label={EAR_REPORT.range}>
          <For each={REPORT_RANGES}>
            {(option) => (
              <button
                type="button"
                class={styles.rangeButton}
                aria-pressed={range() === option.id}
                data-range={option.id}
                onClick={() => setRange(option.id)}
              >
                {EAR_REPORT.rangeOf(option.id)}
              </button>
            )}
          </For>
        </div>

        <IndexCard
          seals={seals()}
          range={range()}
          from={from()}
          to={now()}
          inRange={inRange}
          onCalibrate={calibrate}
        />

        <section class={styles.moved} aria-labelledby="merc-report-moved">
          <SectionHead
            id="merc-report-moved"
            title={EAR_REPORT.moved}
            caption={EAR_REPORT.movedLine}
          />
          <Moved from={from()} to={now()} inRange={inRange} />
        </section>

        <section class={styles.mixups} aria-labelledby="merc-report-mixups">
          <SectionHead
            id="merc-report-mixups"
            title={EAR_REPORT.mixUps}
            caption={EAR_REPORT.mixUpsLine}
          />
          <For each={drawn()}>{(map) => <MixUpCard map={map} />}</For>
          <Show when={quiet().length > 0}>
            <QuietRow
              drillIds={quiet().map((map) => map.section.drillId)}
              testId="merc-report-quiet-mixups"
            >
              <Show
                when={drawn().length > 0}
                fallback={EAR_REPORT.noMixUpsAtAll}
              >
                {withSlots(
                  EAR_REPORT.noMixUps(
                    quiet().length === 1 ? 'one' : 'more',
                    slots('names'),
                  ),
                  {
                    names: () => (
                      <Names names={quiet().map((map) => map.section.title)} />
                    ),
                  },
                )}
              </Show>
            </QuietRow>
          </Show>
        </section>

        <p class={styles.foot}>{EAR_REPORT.foot}</p>
      </div>
    </section>
  )
}

function SectionHead(props: {
  id: string
  title: string
  caption: string
}): JSX.Element {
  return (
    <div class={styles.sectionHead}>
      <h2 id={props.id} class={styles.h2}>
        {props.title}
      </h2>
      <p class={styles.caption}>{props.caption}</p>
    </div>
  )
}

/** "Leap", "Leap and Stack", "Hairline, Leap and Stack", each in bold: the
 *  last joined as the language joins a list, the rest by commas. */
function Names(props: { names: readonly string[] }): JSX.Element {
  const all = (names: readonly string[]): JSX.Element => (
    <For each={names}>
      {(name, i) => (
        <>
          {i() === 0 ? '' : ', '}
          <b>{name}</b>
        </>
      )}
    </For>
  )
  return (
    <Show when={props.names.length > 1} fallback={all(props.names)}>
      {withSlots(EAR_SUBSETS.listAnd(slots('list', 'last')), {
        list: () => all(props.names.slice(0, -1)),
        last: () => all(props.names.slice(-1)),
      })}
    </Show>
  )
}

/* ── The Index ───────────────────────────────────────────────── */

function IndexCard(props: {
  seals: readonly CalibrationRunEntry[]
  range: ReportRange
  from: number
  to: number
  inRange: (at: number) => boolean
  onCalibrate: () => void
}): JSX.Element {
  const points = (): TracePoint[] =>
    props.seals
      .filter((run) => props.inRange(run.at))
      .map((run) => ({ at: run.at, value: run.index, sealed: true }))
  return (
    <section
      class={`${styles.card} ${styles.indexCard}`}
      data-plate="index"
      aria-labelledby="merc-report-index"
    >
      <div class={styles.indexHead}>
        <h2 id="merc-report-index" class={styles.kicker}>
          {MERCURY_INDEX.name}
        </h2>
        <span class={styles.badge}>
          {props.seals.length === 0
            ? MERCURY_INDEX.notSealed
            : MERCURY_INDEX.sealed}
        </span>
      </div>
      <Show
        when={props.seals[0]}
        fallback={
          <>
            <p class={styles.emptyTitle}>{EAR_REPORT.noSeal}</p>
            <p class={styles.emptyLead}>{EAR_REPORT.noSealLine}</p>
            <button
              type="button"
              class={styles.calibrate}
              data-testid="merc-report-calibrate"
              onClick={() => props.onCalibrate()}
            >
              {MERCURY_INDEX.calibrate}
            </button>
          </>
        }
      >
        {(seal) => {
          const before = (): CalibrationRunEntry | undefined => props.seals[1]
          const move = () => sealMove(seal(), before())
          return (
            <>
              <p class={styles.indexValue}>
                <span
                  class={styles.indexNumber}
                  data-testid="merc-report-index"
                >
                  {seal().index}
                </span>
                <Show when={move()}>
                  {(m) => (
                    <span
                      class={styles.indexMove}
                      classList={{ [styles.indexUp]: m().up }}
                      data-testid="merc-report-move"
                    >
                      {m().text}
                    </span>
                  )}
                </Show>
              </p>
              <p class={styles.lead}>
                {EAR_HEADLINE.sealed({ date: dateLabel(seal().at) })}
                <Show when={before()}>
                  {(b) => (
                    <>
                      {` ${EAR_REPORT.indexWas({
                        date: dateLabel(b().at),
                        index: b().index,
                      })}`}
                    </>
                  )}
                </Show>
              </p>
              <Show when={points().length > 0}>
                <HistoryChart
                  label={EAR_REPORT.indexTrace}
                  points={points()}
                  from={props.from}
                  to={props.to}
                  format={(value) => `${Math.round(value)}`}
                  area
                />
              </Show>
              <p class={styles.note} data-testid="merc-report-seals">
                {sealsCaption(points().length, props.range)}
              </p>
            </>
          )
        }}
      </Show>
    </section>
  )
}

/* ── What moved ──────────────────────────────────────────────── */

function Moved(props: {
  from: number
  to: number
  inRange: (at: number) => boolean
}): JSX.Element {
  const traced = (): string[] =>
    REPORT_THRESHOLDS.filter((id) => thresholdHistory(id).length > 0)
  const untraced = (): string[] =>
    REPORT_THRESHOLDS.filter((id) => thresholdHistory(id).length === 0)
  const name = (id: string): string => findThresholdDrill(id)?.name ?? id
  return (
    <>
      <For each={traced()}>
        {(drillId) => (
          <TraceCard
            drillId={drillId}
            from={props.from}
            to={props.to}
            inRange={props.inRange}
          />
        )}
      </For>
      <Show when={untraced().length > 0}>
        <QuietRow drillIds={untraced()} testId="merc-report-quiet-moved">
          {withSlots(
            EAR_REPORT.noReadings(
              untraced().length === 1 ? 'one' : 'more',
              slots('names'),
            ),
            { names: () => <Names names={untraced().map(name)} /> },
          )}
        </QuietRow>
      </Show>
    </>
  )
}

function TraceCard(props: {
  drillId: string
  from: number
  to: number
  inRange: (at: number) => boolean
}): JSX.Element {
  // eslint-disable-next-line solid/reactivity -- a card is made for one drill
  const drillId = props.drillId
  const unit = (): string => findThresholdDrill(drillId)?.unitShort ?? ''
  // A reading as the plate and the bench write it.
  const reading = (value: number): string => readingText(drillId, value)
  const format = (value: number): string => withUnit(reading(value), unit())
  // The axis prints its round ends without a trailing nought: "10 ¢".
  const tick = (value: number): string => {
    const round = Number(formatThresholdReading(drillId, value))
    return withUnit(formatPlain(round), unit())
  }
  const name = (): string => findThresholdDrill(drillId)?.name ?? drillId
  const faculty = stationOf(drillId) ?? 'resolution'
  const history = () => thresholdHistory(drillId)
  const points = (): TracePoint[] =>
    history()
      .filter((reading) => props.inRange(reading.at))
      .map((reading) => ({
        at: reading.at,
        value: reading.value,
        sealed: reading.source === 'calibration',
      }))
  // Newest first: the reading it stands at now, and its finest.
  const latest = (): number => history()[0]?.value ?? 0
  const best = (): number => Math.min(...history().map((r) => r.value))
  return (
    <section
      class={`${styles.card} ${styles.lit}`}
      data-faculty={faculty}
      data-plate={`trace-${drillId}`}
      aria-label={name()}
    >
      <div class={styles.cardTop}>
        <span class={styles.disc} aria-hidden="true">
          <Dynamic component={iconForDrill(drillId)} size={20} />
        </span>
        <span class={styles.names}>
          <span class={styles.name}>{name()}</span>
          <span class={styles.small}>{stationTitle(faculty)}</span>
        </span>
        <span class={styles.reading}>
          <span class={styles.small}>
            <b class={styles.readingValue}>{reading(latest())}</b>{' '}
            <b class={styles.readingUnit}>{unit()}</b>
          </span>
          <span class={styles.small}>
            {withSlots(EAR_REPORT.best(slots('reading')), {
              reading: () => format(best()),
            })}
          </span>
        </span>
      </div>
      <Show
        when={points().length > 0}
        fallback={<p class={styles.note}>{EAR_REPORT.emptyRange}</p>}
      >
        <div class={styles.trace}>
          <HistoryChart
            label={name()}
            points={points()}
            from={props.from}
            to={props.to}
            format={format}
            tick={tick}
            invert
          />
        </div>
      </Show>
      <p class={styles.note}>{EAR_REPORT.finerClimbs}</p>
    </section>
  )
}

/* ── Mix-ups ─────────────────────────────────────────────────── */

function MixUpCard(props: { map: MapSection }): JSX.Element {
  // eslint-disable-next-line solid/reactivity -- a card is made for one drill
  const section = props.map.section
  const faculty = stationOf(section.drillId) ?? 'function'
  const matrix = (): ConfusionMatrix => props.map.matrix
  const shown = (): string[] => mapLabels(matrix())
  const cell = (row: string, col: string): number =>
    matrix().cells[section.labels.indexOf(row)][section.labels.indexOf(col)]
  return (
    <section
      class={`${styles.card} ${styles.lit} ${styles.mapCard}`}
      data-faculty={faculty}
      data-plate={`confusion-${section.drillId}`}
      aria-label={section.title}
    >
      <div class={styles.cardTop}>
        <span class={styles.disc} aria-hidden="true">
          <Dynamic component={iconForDrill(section.drillId)} size={20} />
        </span>
        <span class={styles.names}>
          <span class={styles.name}>{section.title}</span>
          <span class={styles.small}>
            {stationTitle(faculty)} ·{' '}
            {EAR_REPORT.mapOf(section.items ? 'items' : 'ways')}
          </span>
        </span>
      </div>
      <Show when={shown().length < section.labels.length}>
        <p class={styles.note}>{EAR_REPORT.onlyMixUps}</p>
      </Show>
      <div class={styles.mapScroll}>
        <div
          class={styles.map}
          role="table"
          aria-label={EAR_REPORT.map({ drill: section.title })}
          style={{ '--cols': String(shown().length) }}
        >
          <div role="row" class={styles.mapRow}>
            <span role="columnheader">
              <span class={bench.srOnly}>{EAR_REPORT.whatPlayed}</span>
            </span>
            <For each={shown()}>
              {(label) => (
                <span
                  role="columnheader"
                  class={styles.colHead}
                  aria-label={section.spoken(label)}
                >
                  {section.short(label)}
                </span>
              )}
            </For>
          </div>
          <For each={shown()}>
            {(row) => (
              <div role="row" class={styles.mapRow}>
                <span
                  role="rowheader"
                  class={styles.rowHead}
                  aria-label={section.spoken(row)}
                >
                  {section.short(row)}
                </span>
                <For each={shown()}>
                  {(col) => {
                    const right = (): boolean => section.items && row === col
                    const count = (): number => (right() ? 0 : cell(row, col))
                    const hot = (): boolean =>
                      count() > 0 && count() === matrix().maxCount
                    const said = (): string => {
                      const expected = section.spoken(row)
                      if (right()) return EAR_REPORT.cellRight({ expected })
                      const answered = section.spoken(col)
                      return count() === 0
                        ? EAR_REPORT.cellNever({ expected, answered })
                        : EAR_REPORT.cell({
                            expected,
                            answered,
                            times: timesWord(count()),
                          })
                    }
                    return (
                      <span
                        role="cell"
                        class={styles.cell}
                        classList={{
                          [styles.cellRight]: right(),
                          [styles.cellMiss]: count() > 0,
                          [styles.cellHot]: hot(),
                        }}
                        style={
                          count() > 0
                            ? {
                                '--heat': (
                                  0.16 +
                                  (0.5 * count()) / matrix().maxCount
                                ).toFixed(2),
                              }
                            : undefined
                        }
                        aria-label={said()}
                        data-count={count()}
                      >
                        {count() > 0 ? count() : ''}
                      </span>
                    )
                  }}
                </For>
              </div>
            )}
          </For>
        </div>
      </div>
      <ul
        class={styles.slips}
        aria-label={EAR_REPORT.slips({ drill: section.title })}
      >
        <For each={props.map.top}>
          {(confusion) => (
            <li class={styles.slip}>
              <span class={styles.slipDot} aria-hidden="true" />
              <span class={styles.slipWords}>
                {withSlots(
                  EAR_REPORT.youAnswer(slots('expected', 'answered')),
                  {
                    expected: () => <b>{section.spoken(confusion.expected)}</b>,
                    answered: () => <b>{section.spoken(confusion.answered)}</b>,
                  },
                )}
              </span>
              <span class={styles.slipCount}>{timesWord(confusion.count)}</span>
            </li>
          )}
        </For>
      </ul>
    </section>
  )
}

/* ── Drills with nothing to show yet ─────────────────────────── */

function QuietRow(props: {
  drillIds: readonly string[]
  testId: string
  children: JSX.Element
}): JSX.Element {
  return (
    <div class={`${styles.card} ${styles.quiet}`} data-testid={props.testId}>
      <span class={styles.quietIcons} aria-hidden="true">
        <For each={props.drillIds}>
          {(drillId) => (
            <span
              class={`${styles.disc} ${styles.discSmall}`}
              data-faculty={stationOf(drillId) ?? undefined}
            >
              <Dynamic component={iconForDrill(drillId)} size={16} />
            </span>
          )}
        </For>
      </span>
      <p>{props.children}</p>
    </div>
  )
}
