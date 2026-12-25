// ============================================================
// LegendDoor — the running Legend, before a take
// ============================================================
//
// The door of the Legend room (LegendRoom.tsx): a chip with the line's
// notes over the line drawn as a poster that lights as it plays
// (LegendPoster.tsx), its close, title and description, Hear the line and
// the original, what it asks for, the Founder's score and the singer's best
// as tiles, the counts, the board, and the past Legends to practise. Sing
// it and Practice are the room's own dock, over the door's foot.
//
// A board entry that names a singer ends in a "...": Report or Block, in
// the singer sheet (slice 4b). Not the Founder's, nor the singer's own. A
// singer blocked from here leaves the board at once, places kept, and the
// board and the past podiums are read again. Each past podium place has a
// line of its own, with a "..." where it names another singer, as on the
// web; the archive is read with the session, so the worker withholds the
// singers in a block with this account, either way (REQ-RB-014). A close
// of the sheet hands the focus back to the board it was opened from
// (sheet-focus.ts): each section here is one.

import type { JSX } from 'solid-js'
import { createMemo, For, Show } from 'solid-js'
import './legend-past.css'
import { SingerMoreButton, SingerMoreSpace, } from '@/components/moderation/SingerMoreButton'
import { getUserId } from '@/db/services/user-service'
import { challengeToZenExercise } from '@/features/challenges/challenge-stage-model'
import type { ArchivedWeeklyChallenge, WeeklyBoard, WeeklyChallenge, } from '@/features/challenges/weekly-service'
import { podiumOf } from '@/features/challenges/weekly-service'
import { formatPlain, percentSign } from '@/lib/i18n/format'
import { legendDescription, legendTitle } from '@/lib/mark-words'
import { singerOfEntry, withoutBlocked } from '@/lib/singer-rows'
import { getComfortableMidiRange } from '@/lib/vocal-range'
import { blockedSingerIds } from '@/stores/blocked-singers-store'
import { vocalRangePreset } from '@/stores/settings-store'
import { CalendarIcon, ExternalIcon, MoreIcon, PlayIcon, StopIcon, WarnIcon, } from '../icons'
import { posterView } from './legend-lane'
import { closesLine, countsLine, endedLine, notesLine, rangeLine, rangeSide, standingLine, } from './legend-lines'
import { LEGEND_ROOM } from './legend-room.messages'
import type { LegendTake } from './legend-take'
import { LegendPoster } from './LegendPoster'

/** The door's poster, drawn to scale (its viewBox). */
const POSTER_BOX = { width: 390, height: 230 }

/** The line's notes, at their written pitch, as the poster draws them. */
function posterLine(picked: WeeklyChallenge) {
  const definition = challengeToZenExercise({
    id: picked.id,
    title: picked.title,
    targetItems: picked.targetItems,
  })
  if (definition === null) return []
  return definition.targets.map((target) => ({
    startBeat: target.startBeat,
    durationBeats: target.durationBeats,
    midi: definition.defaultRootMidi + target.semitone,
  }))
}

export interface DoorProps {
  take: LegendTake
  now: () => number
  running: () => WeeklyChallenge | null
  reading: () => boolean
  unreachable: () => boolean
  onRetry: () => void
  board: () => WeeklyBoard | null
  archive: () => ArchivedWeeklyChallenge[]
  /** A singer was blocked from here: read the board and podiums again. */
  onBlocked: () => void
}

/** The running Legend, its board, and the past ones. */
export function LegendDoor(props: DoorProps): JSX.Element {
  const range = (): 'above' | 'below' | null => {
    const picked = props.running()
    if (picked === null) return null
    return rangeSide(
      picked.targetItems,
      getComfortableMidiRange(vocalRangePreset()),
    )
  }
  // A singer blocked from here is gone at once; the rest keep their places.
  const podium = () =>
    withoutBlocked(
      props.board()?.top ?? [],
      blockedSingerIds(),
      (entry) => entry.userId,
    ).slice(0, 3)
  const poster = createMemo(() => {
    const picked = props.running()
    return picked === null ? [] : posterLine(picked)
  })

  return (
    <div class="mp-legend-door" data-testid="legend-door">
      <Show
        when={
          props.reading() && props.running() === null && !props.unreachable()
        }
      >
        <p class="mp-legend-note mp-legend-empty" role="status">
          {LEGEND_ROOM.loading}
        </p>
      </Show>

      {/* Kept while Try again's read is out, so the button and its focus
          stay where they are. */}
      <Show when={props.unreachable()}>
        <div class="mp-legend-empty">
          <div class="mp-set-note mp-set-note--warn" role="status">
            <WarnIcon size={20} />
            <p>
              <strong>{LEGEND_ROOM.failedLead}</strong> {LEGEND_ROOM.failedRest}
            </p>
          </div>
          {/* Not `disabled` while its read is out: a disabled button drops
              the focus it has. A press while it waits sends nothing. */}
          <button
            type="button"
            class="mp-legend-btn mp-legend-btn--line"
            data-testid="legend-retry"
            aria-disabled={props.reading() ? 'true' : undefined}
            onClick={() => {
              if (props.reading()) return
              props.onRetry()
            }}
          >
            {LEGEND_ROOM.tryAgain}
          </button>
        </div>
      </Show>

      <Show
        when={
          !props.reading() && !props.unreachable() && props.running() === null
        }
      >
        <p class="mp-legend-note mp-legend-empty" data-testid="legend-none">
          {LEGEND_ROOM.none}
        </p>
      </Show>

      <Show when={props.running()}>
        {(picked) => (
          <section class="mp-legend-hero" data-testid="legend-hero">
            <Show when={notesLine(poster())}>
              {(line) => (
                <p class="mp-legend-chip" data-testid="legend-chip">
                  {line()}
                </p>
              )}
            </Show>
            <Show when={poster().length > 0}>
              <LegendPoster
                view={posterView(poster(), POSTER_BOX)}
                box={POSTER_BOX}
                sounding={props.take.lineNote}
                summary={LEGEND_ROOM.poster({
                  notes: notesLine(poster()) ?? '',
                })}
              />
            </Show>
            <div class="mp-legend-door__text">
              <p class="mp-legend-door__when">
                <CalendarIcon size={16} />
                <span>{closesLine(picked().endsAt, props.now())}</span>
              </p>
              <h2 class="mp-legend-door__title">
                {legendTitle(picked().title)}
              </h2>
              <Show when={picked().description}>
                {(line) => (
                  <p class="mp-legend-door__body">
                    {legendDescription(picked().title, line())}
                  </p>
                )}
              </Show>
            </div>
            <div class="mp-legend-hear">
              <button
                type="button"
                class="mp-legend-pill"
                data-testid="legend-hear"
                aria-pressed={props.take.linePlaying()}
                onClick={() => props.take.playLine(picked())}
              >
                <Show
                  when={props.take.linePlaying()}
                  fallback={<PlayIcon size={18} />}
                >
                  <StopIcon size={18} />
                </Show>
                {props.take.linePlaying()
                  ? LEGEND_ROOM.stopLine
                  : LEGEND_ROOM.hearLine}
              </button>
              <Show when={picked().hearItUrl}>
                {(url) => (
                  <a
                    class="mp-legend-orig"
                    href={url()}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {LEGEND_ROOM.hearOriginal}
                    <ExternalIcon size={17} />
                  </a>
                )}
              </Show>
            </div>
            <Show when={range()}>
              {(side) => (
                <p class="mp-legend-door__range" data-testid="legend-range">
                  {rangeLine(side(), vocalRangePreset())}
                </p>
              )}
            </Show>
            <Tiles picked={picked()} board={props.board()} />
            <Show when={props.board()}>
              {(scores) => (
                <Show when={countsLine(scores())}>
                  {(line) => <p class="mp-legend-door__counts">{line()}</p>}
                </Show>
              )}
            </Show>
          </section>
        )}
      </Show>

      <Show when={props.running() !== null ? props.board() : null}>
        {(scores) => (
          <section
            class="mp-legend-group"
            data-testid="legend-board"
            data-singer-board="legend-board"
          >
            <h3
              class="mp-legend-cap"
              tabindex="-1"
              data-singer-board-heading="legend-board"
            >
              {LEGEND_ROOM.board}
            </h3>
            <ol class="mp-legend-card mp-legend-podium">
              <For each={podium()}>
                {(entry) => (
                  <li
                    class="mp-legend-podium__row"
                    data-rank={entry.rank}
                    data-founder={entry.isFounder ? 'on' : undefined}
                  >
                    <span class="mp-legend-podium__rank">{entry.rank}</span>
                    {/* The Founder is a word of the app's, not the name the
                        server sends for the row: the language may write it
                        its own way. */}
                    <span class="mp-legend-podium__name">
                      {entry.isFounder
                        ? LEGEND_ROOM.founder
                        : entry.displayName}
                    </span>
                    <span class="mp-legend-podium__score">
                      {Math.round(entry.best)}
                      {percentSign()}
                    </span>
                    <Show when={singerOfEntry(entry, getUserId())}>
                      {(userId) => (
                        <SingerMoreButton
                          subject={{
                            userId: userId(),
                            displayName: entry.displayName,
                            onBlocked: () => props.onBlocked(),
                          }}
                          icon={<MoreIcon size={22} />}
                          class="mp-legend-podium__more"
                        />
                      )}
                    </Show>
                  </li>
                )}
              </For>
            </ol>
            <Show when={standingLine(scores())}>
              {(line) => (
                <p
                  class="mp-legend-card mp-legend-you"
                  data-testid="legend-you"
                >
                  <span class="mp-legend-tag" aria-hidden="true">
                    {LEGEND_ROOM.you}
                  </span>
                  <span class="mp-legend-you__words">{line()}</span>
                </p>
              )}
            </Show>
          </section>
        )}
      </Show>

      <Show when={props.archive().length > 0}>
        <section
          class="mp-legend-group"
          data-testid="legend-past"
          data-singer-board="legend-past"
        >
          <h3
            class="mp-legend-cap"
            tabindex="-1"
            data-singer-board-heading="legend-past"
          >
            {LEGEND_ROOM.past}
          </h3>
          <ul class="mp-legend-card mp-legend-past">
            <For each={props.archive()}>
              {(past) => (
                <li class="mp-legend-past__row" data-legend-past={past.id}>
                  <div class="mp-legend-past__head">
                    <div class="mp-legend-past__text">
                      <span class="mp-legend-past__title">
                        {legendTitle(past.title)}
                      </span>
                      <span class="mp-legend-past__sub">{endedLine(past)}</span>
                    </div>
                    <button
                      type="button"
                      class="mp-legend-pill"
                      data-testid="legend-past-practice"
                      onClick={() => props.take.start(past, 'practice')}
                    >
                      {LEGEND_ROOM.practice}
                    </button>
                  </div>
                  <PastPodium past={past} onBlocked={props.onBlocked} />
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
 * How a past Legend finished: a line a place, its "..." where it names
 * another singer, a place withheld kept as a place.
 */
function PastPodium(props: {
  past: ArchivedWeeklyChallenge
  onBlocked: () => void
}): JSX.Element {
  const places = () => podiumOf(props.past.results, blockedSingerIds())
  const roomForMore = (): boolean =>
    places().some((place) => singerOfEntry(place, getUserId()) !== null)
  return (
    <Show when={places().length > 0}>
      <ol
        class="mp-legend-past__podium"
        aria-label={LEGEND_ROOM.podium({
          title: legendTitle(props.past.title),
        })}
      >
        <For each={places()}>
          {(place) => (
            <li class="mp-legend-past__place" data-rank={place.rank}>
              <span class="mp-legend-past__rank">{place.rank}</span>
              <span
                class="mp-legend-past__name"
                data-withheld={place.displayName === null ? 'on' : undefined}
              >
                {place.displayName ?? LEGEND_ROOM.nameWithheld}
              </span>
              <span class="mp-legend-past__score">
                {formatPlain(place.best)}
                {percentSign()}
              </span>
              <Show
                when={singerOfEntry(place, getUserId())}
                fallback={
                  roomForMore() ? (
                    <SingerMoreSpace class="mp-legend-past__more" />
                  ) : null
                }
              >
                {(userId) => (
                  <SingerMoreButton
                    subject={{
                      userId: userId(),
                      displayName: place.displayName ?? '',
                      onBlocked: () => props.onBlocked(),
                    }}
                    icon={<MoreIcon size={22} />}
                    class="mp-legend-past__more"
                  />
                )}
              </Show>
            </li>
          )}
        </For>
      </ol>
    </Show>
  )
}

/** What the Legend asks for, the Founder's score, and the singer's best. */
function Tiles(props: {
  picked: WeeklyChallenge
  board: WeeklyBoard | null
}): JSX.Element {
  const best = (): number | null => {
    const you = props.board?.you
    return you === null || you === undefined ? null : Math.round(you.best)
  }
  const count = (): number =>
    1 + (props.picked.founderScore === null ? 0 : 1) + (best() === null ? 0 : 1)
  return (
    <div
      class="mp-legend-tiles"
      style={{ '--tiles': String(count()) }}
      data-testid="legend-tiles"
    >
      <div class="mp-legend-tile">
        <b>
          {Math.round(props.picked.targetScore)}
          {percentSign()}
        </b>
        <span>{LEGEND_ROOM.asksFor}</span>
      </div>
      {/* A 0% is a score: drawn, as the count above counts it. */}
      <Show when={props.picked.founderScore !== null}>
        <div class="mp-legend-tile">
          <b>
            {Math.round(props.picked.founderScore ?? 0)}
            {percentSign()}
          </b>
          <span>{LEGEND_ROOM.founderScore}</span>
        </div>
      </Show>
      <Show when={best() !== null}>
        <div class="mp-legend-tile" data-you="true">
          <b>
            {best()}
            {percentSign()}
          </b>
          <span>{LEGEND_ROOM.yourBest}</span>
        </div>
      </Show>
    </div>
  )
}
