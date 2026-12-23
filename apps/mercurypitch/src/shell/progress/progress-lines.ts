// ============================================================
// The native Progress page's words and orders, worked out from the snapshot
// ============================================================
//
// Pure: everything here reads the snapshot the web page reads
// (buildProgressPageSnapshot) and decides only how the phone lays it out.
// No number is made here: the keyboard draws the measured range the voice
// card already states, and the moments keep the order they were first shown
// in. What the page picks (a picture, a tag) it picks by an id or a flag the
// snapshot gives, never by what a label says, which is another word in
// another language. The words are messages (progress-page.messages.ts), read
// each time a line is asked for.

import type { ProgressOneMomentKind } from '@/features/progress/model'
import type { ProgressActionView, ProgressHistoryItemView, ProgressPathSegmentView, ProgressSourceKind, ProgressWeekView, } from '@/features/progress/ProgressPage'
import { runKindOf } from '@/features/progress/run-kinds'
import { RUN_KIND_WORDS } from '@/features/progress/run-kinds.messages'
import { noteToMidi } from '@/lib/frequency-to-note'
import type { PushedScreen } from '../pushed-screen-ids'
import { PROGRESS_PAGE } from './progress-page.messages'

/** What one run was, by the name every page gives its kind. */
export function sourceWord(source: ProgressSourceKind): string {
  return RUN_KIND_WORDS.run(runKindOf(source))
}

/**
 * A path stop's kind, as a tag beside its name, or nothing where the name
 * is the kind already ("Exercises" needs no "Exercise" beside it).
 */
export function pathTag(
  stop: Pick<ProgressPathSegmentView, 'source' | 'namedByKind'>,
): string | undefined {
  return stop.source === undefined || stop.namedByKind === true
    ? undefined
    : sourceWord(stop.source)
}

/** "Week 12 of 13". */
export function weekOrdinal(index: number, count: number): string {
  return PROGRESS_PAGE.week(count, { index: index + 1 })
}

/**
 * Everything a week's bar says to a screen reader, as its name: sentences,
 * one after another.
 */
export function weekLabel(
  week: ProgressWeekView,
  index: number,
  count: number,
): string {
  const kinds = week.sources.map(sourceWord)
  const sentences = [
    PROGRESS_PAGE.weekBar(count, { index: index + 1, dates: week.rangeLabel }),
    week.summary,
    kinds.length === 0
      ? PROGRESS_PAGE.weekNoKinds
      : PROGRESS_PAGE.weekKinds({ kinds: kinds.join(', ') }),
  ]
  if (week.coverage === 'partial') sentences.push(PROGRESS_PAGE.weekLoaded)
  if (week.milestoneLabel !== undefined) {
    sentences.push(PROGRESS_PAGE.weekMilestone({ name: week.milestoneLabel }))
  }
  return sentences.join(' ')
}

/**
 * The moments in the order the pager shows them. The record lists the
 * chosen moment and up to three others, and choosing another reorders
 * that list around it; the pager keeps the order it first showed while
 * the same moments are on offer, so a swipe never moves the dots under
 * the singer. A different set starts a new order, the chosen one first.
 */
export function pagerOrder(
  previous: readonly string[],
  selected: string,
  alternates: readonly string[],
): string[] {
  const offered = [selected, ...alternates.filter((id) => id !== selected)]
  const same =
    previous.length === offered.length &&
    offered.every((id) => previous.includes(id))
  return same ? [...previous] : offered
}

/** How the phone opens a place of its own. */
export type PhonePlace =
  /** By its address: a tab, or Settings at one of its screens. */
  | { readonly opens: 'address' }
  /** A screen of the shell's, pushed over the page. */
  | { readonly opens: 'screen'; readonly screen: PushedScreen }
  /** The Sing room, with its list of exercises open. */
  | { readonly opens: 'exercises' }

/**
 * The phone's own places, by the address the record gives them.
 *
 * The record names a place by its address on the website, whose page reads
 * the same snapshot, and most of those addresses are pages drawn for the
 * website: in the app they open with no header of the shell's over them and
 * in English in every language. So an action leads only to a place the phone
 * has itself. Challenges, Compose, the Ascent, the voice analysis and Voice
 * Mirror are the website's alone, and any address not named here is taken
 * to be too. (Leagues has no step here: its card is a button of its own.)
 */
const PHONE_PLACES: Readonly<Partial<Record<string, PhonePlace>>> = {
  '#/singing': { opens: 'address' },
  '#/karaoke': { opens: 'address' },
  '#/settings/account': { opens: 'address' },
  '#/exercises': { opens: 'exercises' },
  // The website's is a dialog that would cover the shell and its Back.
  '#/voice-constellation': { opens: 'screen', screen: 'voice-constellation' },
}

/** The phone's place for an action, where it has one. */
export function phonePlace(action: ProgressActionView): PhonePlace | undefined {
  return action.href === undefined ? undefined : PHONE_PLACES[action.href]
}

/**
 * The actions the phone offers: a step with no place at all, or one that
 * leads to a place of the phone's own. One that leads to a page of the
 * website's is left out.
 */
export function inAppAction(
  action: ProgressActionView | undefined,
): ProgressActionView | undefined {
  if (action?.href === undefined) return action
  return phonePlace(action) === undefined ? undefined : action
}

/**
 * Where an action's link goes, or nothing where it is a button: a step
 * with no place, or a place the phone opens itself.
 */
export function linkHref(action: ProgressActionView): string | undefined {
  return phonePlace(action)?.opens === 'address' ? action.href : undefined
}

/** One day of the history list, under its date. */
export interface HistoryDay {
  label: string
  items: ProgressHistoryItemView[]
}

/** The history's rows, a heading over each run of the same date. */
export function historyDays(
  items: readonly ProgressHistoryItemView[],
): HistoryDay[] {
  const days: HistoryDay[] = []
  for (const item of items) {
    const last = days.at(-1)
    if (last !== undefined && last.label === item.occurredAtLabel) {
      last.items.push(item)
    } else {
      days.push({ label: item.occurredAtLabel, items: [item] })
    }
  }
  return days
}

/**
 * A history row's line under its title: how the attempt went, or what kind
 * of attempt it was when the record has no figure for it.
 */
export function historyLine(item: ProgressHistoryItemView): string {
  return item.facts.length > 0 ? item.facts.join(' · ') : item.context
}

/**
 * Where the attempt is kept, and whether it compares like for like. The
 * coverage line says what the context does ("Comparable attempt details"
 * is "Ready for like-for-like comparison"), so a row says it once.
 */
export function historyWhere(item: ProgressHistoryItemView): string {
  return [item.storageLabel, item.coverageLabel ?? item.context].join(' · ')
}

/** The measured range a voice metric states, as MIDI notes, low first. */
export interface MeasuredRange {
  low: number
  high: number
}

/** A note's name as the record writes it: "C3", "F#2". */
const NOTE_NAME = /[A-G][#♯b♭]?-?\d+/gu

/**
 * The two notes of "C3-A4", whatever stands between them: a note's name is
 * the same in every language, and the dash is not. Anything but two notes,
 * the low one first, is null, and the keyboard is not drawn.
 */
export function measuredRange(value: string): MeasuredRange | null {
  const notes = (value.match(NOTE_NAME) ?? []).map(noteToMidi)
  if (notes.length !== 2) return null
  const [low, high] = notes
  return high < low ? null : { low, high }
}

const C2 = 36
const C6 = 84

/** The keyboard the range is drawn on: C2 to C6, or wider for a range past it, from a C to a C. */
export function keyboardSpan(range: MeasuredRange): MeasuredRange {
  const low = Math.min(C2, range.low - (((range.low % 12) + 12) % 12))
  const top = Math.max(C6, range.high)
  const high = top % 12 === 0 ? top : top + (12 - (top % 12))
  return { low, high }
}

/** Whether a MIDI note is a black key. */
export function isBlackKey(midi: number): boolean {
  return [1, 3, 6, 8, 10].includes(((midi % 12) + 12) % 12)
}

/** Which of the shell's glyphs a moment's chip carries, by its kind. */
export type MomentGlyph =
  | 'calendar'
  | 'pulse'
  | 'print'
  | 'mic'
  | 'trophy'
  | 'target'
  | 'return'
  | 'sparkle'

const MOMENT_GLYPHS: Readonly<Record<ProgressOneMomentKind, MomentGlyph>> = {
  consistency: 'calendar',
  'personal-best': 'pulse',
  'voiceprint-growth': 'print',
  'voiceprint-reading': 'print',
  'latest-attempt': 'mic',
  milestone: 'trophy',
  league: 'trophy',
  challenge: 'target',
  return: 'return',
  empty: 'sparkle',
}

/** The chip's glyph; a moment with no kind to go by gets the sparkle. */
export function momentGlyph(
  kind: ProgressOneMomentKind | undefined,
): MomentGlyph {
  return kind === undefined ? 'sparkle' : MOMENT_GLYPHS[kind]
}
