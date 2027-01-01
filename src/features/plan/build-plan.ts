// ============================================================
// Build plan — the four answers become up to three real stops
// ============================================================
//
// Start here, Then, Learn and Play: each stop is a shipped surface of the web
// app, picked by rule from what the person said. The rules are here; the tables
// and the Play copy are in plan-copy.ts: the approved mockup's, except the
// guitar and piano "progress" cells (spec 5.1, corrected 20 Oct). Four things
// sit on top of the tables, and each is easy to break:
//
// - The voiceprint speaks only for the voice: the Singing column, which "a
//   bit of everything" and a skipped first answer share. It speaks only when
//   it found something; a `practice` room is pickFirstStop's default, not a
//   finding. It leads Start here when the hardest part is about the voice or
//   was not picked. For a habit (time, setup, shy) the table leads, and the
//   finding moves to the line of the card after it: Then's, or Learn's where
//   there is no Then, or Play's (carryReason). When it leads "telling if
//   you're getting better", its card still ends with the table's answer,
//   Progress, but only on a stop whose runs land there.
// - A singer working toward a song starts on a verse of one, and the Start
//   here chosen by the rules above comes after it, as Then. So Learn's rules
//   read the stop that was chosen, the voiceprint's included, and Play's
//   repeat check reads the one the plan starts on: no card repeats another.
// - The person's own menu. A Then, Learn or Play card on a tab their menu
//   hides is dropped. Start here never is: every Start-here tab is in the You
//   or Practice group, which Simple mode keeps, and only the scope can hide it
//   (opening it widens the scope); Karaoke Night is a page, not a tab. The
//   menu switch is offered only when every card that is left stays in the menu
//   under it.
// - The words. A plan stays on screen while the page's language changes, so
//   nothing in it is a text: the rules work on drafts, whose words are
//   functions, and `stopOf` makes each finished draft a stop whose title,
//   reason and chips are read anew every time. Copy and change a draft, never
//   a stop: a spread reads a stop's words once, and keeps them.
//
// The choices are read as questions.ts settles them (pruneChoices), so an id
// the first answer does not offer counts for nothing and a stale record never
// throws. Nothing it is given is written to (EMPTY_CHOICES is frozen): every
// plan is made of new objects. It imports no store; whoever builds a plan
// passes the voiceprint and the person's menu in.

import type { RoomId } from '@/features/onboarding/rooms'
import type { ActiveTab, PracticeScope, UiMode, } from '@/features/tabs/constants'
import { isTabVisible, TAB_EAR_LAB, TAB_EXERCISES, TAB_GUITAR, TAB_HOME, TAB_JAM, TAB_PATH, TAB_PIANO, TAB_SINGING, TAB_VOICE_HISTORY, } from '@/features/tabs/constants'
import { drillNamed, INTERVAL_TRAINER, LONG_NOTE, } from '@/lib/domain/drill-names'
import type { ExerciseType } from '@/lib/domain/exercise-contracts'
import { slots } from '@/lib/i18n/rich-text'
import { KARAOKE_VERSE_HREF } from '@/lib/karaoke-night-link'
import { tabName } from '@/lib/tab-names'
import { EXERCISE_TITLES } from '@/stores/exercise-titles.messages'
import { PLAN_CARDS } from './plan-cards.messages'
import type { HardPart, PlayCopy, PlayTrigger, StartCell, StartRow, Words, } from './plan-copy'
import { JAM_COPY, joined, karaokeCopy, nightCopy, START } from './plan-copy'
import type { Instrument, PlanChoices, PlanOption, Q1Answer, Q2Id, Q3Id, Q4Id, } from './questions'
import { planColumn, pruneChoices, q1Label, q2Options, q3Options, q4Options, } from './questions'

// ── Where a stop goes ──────────────────────────────────────────────────

/**
 * A tab of the app, which Exercises can open on one drill of its own, or a
 * page (the Nights and the lessons).
 */
export type PlanTarget =
  | { kind: 'tab'; tab: ActiveTab; drill?: ExerciseType }
  | { kind: 'page'; href: string }

/** A place as a card shows it: the room's name, the picture over it, and where it opens. */
interface Place {
  readonly room: string
  readonly cover: string
  readonly target: PlanTarget
}

/** A place, whose name is read when it is drawn. */
const place = (name: Words, cover: string, target: PlanTarget): Place => ({
  get room() {
    return name()
  },
  cover,
  target,
})

/** A tab of the app, by its name in the menu unless the cards have their own. */
const tabPlace = (
  tab: ActiveTab,
  cover: string,
  name: Words = () => tabName(tab),
): Place => place(name, cover, { kind: 'tab', tab })

const pageTarget = (href: string): PlanTarget => ({ kind: 'page', href })
const pagePlace = (href: string, cover: string, name: Words): Place =>
  place(name, cover, pageTarget(href))

/** The Map's cover for a room, cut for a card (the Map shows these at 800 px). */
const mapCover = (room: RoomId): string => `/onboarding/rooms/${room}-800.webp`

/**
 * Every place a stop can send someone. A cover is the Map's where the Map has
 * one, the approved first-question card for the instrument's own rooms, and
 * the room's own art otherwise (Home has none of its own, so it wears the Sing
 * room, as the mockup has it). The Nights' names are the same in every
 * language.
 */
export const PLAN_DESTS = {
  homeSession: tabPlace(TAB_HOME, mapCover('practice')),
  sing: tabPlace(TAB_SINGING, mapCover('practice'), () => PLAN_CARDS.sing),
  exercises: tabPlace(TAB_EXERCISES, mapCover('exercises')),
  ascent: tabPlace(TAB_PATH, mapCover('ascent'), () => PLAN_CARDS.ascent),
  guitar: tabPlace(TAB_GUITAR, '/onboarding/plan/q1-guitar.webp'),
  piano: tabPlace(TAB_PIANO, '/onboarding/plan/q1-piano.webp'),
  earLab: tabPlace(TAB_EAR_LAB, '/onboarding/plan/q1-ear.webp'),
  jam: tabPlace(TAB_JAM, mapCover('jam')),
  hearYourself: tabPlace(TAB_VOICE_HISTORY, '/home/hear-yourself-tease.webp'),
  guitarNight: pagePlace(
    '/guitar-night',
    '/guitar-night/velvet-rehearsal-card-880.webp',
    () => 'Guitar Night',
  ),
  pianoNight: pagePlace(
    '/piano-night',
    '/piano-night/afterglow-studio-landscape-card-880.webp',
    () => 'Piano Night',
  ),
  karaokeNight: pagePlace(
    '/karaoke-night',
    mapCover('karaoke'),
    () => 'Karaoke Night',
  ),
  lesson1: pagePlace('/learn/01', '/learn/lesson-01-og.jpg', () =>
    PLAN_CARDS.lesson({ n: 1 }),
  ),
  lesson2: pagePlace('/learn/02', '/learn/lesson-02-og.jpg', () =>
    PLAN_CARDS.lesson({ n: 2 }),
  ),
} as const

/** Where a stop goes: a key of PLAN_DESTS. */
export type PlanDest = keyof typeof PLAN_DESTS

/**
 * Does the stop's picture carry words? A lesson's cover is its share image,
 * 1200x630 with the lesson's title written in it, so a card shows it whole.
 * A room's cover is Merc in the room, which a card may crop to its shape.
 */
export function coverHasWords(dest: PlanDest): boolean {
  const { target } = PLAN_DESTS[dest]
  return target.kind === 'page' && target.href.startsWith('/learn/')
}

// ── The plan ───────────────────────────────────────────────────────────

/** One card of the plan: where it goes, what to do there, and why. */
export interface PlanStop {
  kind: 'start' | 'after' | 'learn' | 'play'
  dest: PlanDest
  readonly title: string
  /** The reason, often in the person's own words. */
  readonly why: string
  /** The answers that made the card, in the words the person tapped. */
  readonly chips: string[]
  /** The drill the title names, when it names one: the stop opens on it. */
  drill?: ExerciseType
  /** Karaoke Night's verse: the stop opens on a song to sing. */
  verse?: true
}

/** Where a stop opens: its room, on the drill or the song its card names. */
export function stopTarget({ dest, drill, verse }: PlanStop): PlanTarget {
  if (verse === true) return pageTarget(KARAOKE_VERSE_HREF)
  const { target } = PLAN_DESTS[dest]
  return target.kind === 'tab' && drill !== undefined
    ? { ...target, drill }
    : target
}

/** The switch that narrows the app's menu to the one instrument. */
export interface ScopeOffer {
  scope: 'singing' | 'guitar' | 'piano'
  readonly label: string
}

/** The menu the person has now: the practice scope and the UI mode. */
export interface PlanView {
  scope: PracticeScope
  mode: UiMode
}

/**
 * What the voiceprint found. `FirstStop` (first-stop.ts) is assignable to it,
 * so a caller passes pickFirstStop's answer as it is.
 */
export interface VoiceprintStop {
  room: RoomId
  detail: string | null
  reason?: string
}

export interface Plan {
  /**
   * The line over the cards: `lead` plainly, then `lit` in the accent. `tail`
   * is what a language puts after that; English has none.
   */
  readonly headline: {
    readonly lead: string
    readonly lit: string
    readonly tail?: string
  }
  start: PlanStop
  /** What would have been Start here, for a singer whose plan starts on a song. */
  after: PlanStop | null
  learn: PlanStop | null
  play: PlanStop | null
  scope: ScopeOffer | null
}

/** The menu of someone who has not narrowed it: every room, the full app. */
const DEFAULT_VIEW: PlanView = { scope: 'all', mode: 'advanced' }

// ── The words ──────────────────────────────────────────────────────────

/** A stop as the rules make it, its words not read yet. */
interface Draft extends Omit<PlanStop, 'title' | 'why' | 'chips'> {
  title: Words
  why: Words
  chips: readonly Words[]
}

/** The stop a finished draft makes, which reads its words each time it is asked. */
function stopOf({ title, why, chips, ...place }: Draft): PlanStop {
  return {
    ...place,
    get title() {
      return title()
    },
    get why() {
      return why()
    },
    get chips() {
      return chips.map((chip) => chip())
    },
  }
}

/** The words a person tapped for an id, or '' for an id the list lacks. */
function labelOf<Id extends string>(
  options: readonly PlanOption<Id>[],
  id: Id,
): Words {
  const option = options.find((o) => o.id === id)
  return () => option?.label ?? ''
}

const goalLabel = (c: PlanChoices, id: Q2Id) => labelOf(q2Options(c.q1), id)
const hardLabel = (c: PlanChoices, id: Q3Id) => labelOf(q3Options(c.q1), id)
const triedLabel = (c: PlanChoices, id: Q4Id) => labelOf(q4Options(c.q1), id)

// ── Start here ─────────────────────────────────────────────────────────

/** The hard part that decided, and the table's cell for it. */
interface Decision {
  pick: HardPart | null
  cell: StartCell<PlanDest>
}

/**
 * The first hard part the column has a cell for, in the order tapped.
 * "Something else" never decides, and nothing picked takes the column's
 * default.
 */
function decide(c: PlanChoices, column: Instrument): Decision {
  const row: StartRow<PlanDest> = START[column]
  for (const id of c.q3) {
    if (id === 'other') continue
    const cell = row[id]
    if (cell !== undefined) return { pick: id, cell }
  }
  return { pick: null, cell: row.none }
}

/** What a skipped hard part leaves on the card: the instrument, if one was named. */
function firstAnswerChips({ q1 }: PlanChoices): Words[] {
  return q1 === null ? [] : [() => q1Label(q1)]
}

/** Start here from the table, with the person's own words handed back. */
function tableStart(c: PlanChoices, { pick, cell }: Decision): Draft {
  const [dest, title, why] = cell
  return {
    kind: 'start',
    dest,
    title,
    why: pick === null ? why : () => joined(PLAN_CARDS.said(pick), why()),
    chips: pick === null ? firstAnswerChips(c) : [hardLabel(c, pick)],
  }
}

/** The voiceprint's rooms that mean it found something, and the stop each opens. */
const FINDING_DEST: Readonly<Partial<Record<RoomId, PlanDest>>> = {
  exercises: 'exercises',
  ascent: 'ascent',
  karaoke: 'karaokeNight',
}

interface Finding {
  dest: PlanDest
  stop: VoiceprintStop
}

/** The voiceprint's finding, when this column listens to it and there is one. */
function findingOf(
  voiceprint: VoiceprintStop | null | undefined,
  column: Instrument,
): Finding | null {
  if (!voiceprint || column !== 'singing') return null
  const dest = FINDING_DEST[voiceprint.room]
  return dest === undefined ? null : { dest, stop: voiceprint }
}

/** The hard parts that are about the voice, which the voiceprint answers better. */
const VOICE_PICKS: readonly Q3Id[] = ['tune', 'progress', 'what']

/** Does the voiceprint lead? It does for a voice question, or when none was picked. */
function voiceLeads(pick: HardPart | null): boolean {
  return pick === null || VOICE_PICKS.includes(pick)
}

/**
 * The voiceprint's stops whose runs land in Progress. A drill in Exercises is
 * recorded as an Exercise run (exercise-history-store.ts), and the Ascent's
 * daily session runs those same drills. Karaoke Night writes no run: a take
 * there is kept in Hear Yourself, so its card does not promise Progress.
 */
const LANDS_IN_PROGRESS: ReadonlySet<PlanDest> = new Set<PlanDest>([
  'exercises',
  'ascent',
])

/**
 * The table's answer the voiceprint's card keeps: Progress, for "telling if
 * you're getting better", where the stop's runs land there. "Knowing what to
 * practice" is answered by the finding itself, which names the drill, and
 * the table's line for "in tune" describes Sing's own line, so neither adds one.
 */
function answerKept(dest: PlanDest, pick: HardPart | null): string {
  return pick === 'progress' && LANDS_IN_PROGRESS.has(dest)
    ? START.singing.progress[2]()
    : ''
}

/**
 * What the voiceprint can find, by the English name first-stop.ts gives it and
 * a record keeps (plan-record.ts). A Map: a kept name can be any string.
 */
const FOUND: ReadonlyMap<string | null, Words> = new Map([
  [LONG_NOTE, () => EXERCISE_TITLES.title('long-note')],
  [INTERVAL_TRAINER, () => EXERCISE_TITLES.title('interval-trainer')],
  ['Range week', () => PLAN_CARDS.rangeWeek],
])

/**
 * What the voiceprint's card is called: the drill or the week it found, else
 * the place it opens. A name this build does not know is drawn as it was kept.
 */
function findingTitle({ dest, stop: { detail } }: Finding): Words {
  const named = FOUND.get(detail)
  if (named !== undefined) return named
  if (detail !== null) return () => detail
  return dest === 'karaokeNight'
    ? () => PLAN_CARDS.singAlong
    : () => PLAN_DESTS[dest].room
}

/** Start here as the voiceprint sees it: its drill, its reason, then the person's words. */
function voiceprintStart(
  c: PlanChoices,
  finding: Finding,
  pick: HardPart | null,
): Draft {
  const { dest, stop } = finding
  const drill = drillNamed(stop.detail)
  const found: Words = () => PLAN_CARDS.voiceprint
  return {
    kind: 'start',
    dest,
    ...(drill !== undefined && { drill }),
    title: findingTitle(finding),
    why: () =>
      joined(
        stop.reason,
        pick === null ? '' : PLAN_CARDS.said(pick),
        answerKept(dest, pick),
      ),
    chips: pick === null ? [found] : [found, hardLabel(c, pick)],
  }
}

/** Start here, and what the voiceprint found when the table won: it has a word to add. */
interface StartHere {
  stop: Draft
  carried: VoiceprintStop | undefined
}

function chooseStart(
  c: PlanChoices,
  decision: Decision,
  finding: Finding | null,
): StartHere {
  if (finding !== null && voiceLeads(decision.pick)) {
    return {
      stop: voiceprintStart(c, finding, decision.pick),
      carried: undefined,
    }
  }
  return { stop: tableStart(c, decision), carried: finding?.stop }
}

// ── A song first ───────────────────────────────────────────────────────

/** Start here for a singer who wants a song, and what comes after it. */
interface SongFirst {
  start: Draft
  after: Draft | null
}

/**
 * Does the plan start on a song? It does for a singer who is working toward
 * one, unless they are shy about their voice: they start where only they can
 * hear, and Karaoke Night stays their Play card.
 */
function wantsSongFirst(
  c: PlanChoices,
  column: Instrument,
  pick: HardPart | null,
): boolean {
  return column === 'singing' && c.q2 === 'song' && pick !== 'shy'
}

/**
 * A verse of a song, sung and scored (KARAOKE_VERSE_HREF), then the stop that
 * would have been Start here. That stop is a song itself when the voiceprint
 * found the voice ready for one, so the verse's card says what it said. And it
 * comes after nothing when no answer and no voiceprint `asked` for it: a
 * default has nothing to add to a song.
 */
function songFirst(c: PlanChoices, was: Draft, asked: boolean): SongFirst {
  const ready = was.dest === 'karaokeNight'
  return {
    start: {
      kind: 'start',
      dest: 'karaokeNight',
      verse: true,
      title: () => PLAN_CARDS.firstVerse,
      why: () =>
        joined(
          ready ? was.why() : PLAN_CARDS.towardSong,
          PLAN_CARDS.firstVerseWhy,
        ),
      chips: [
        ...(ready ? was.chips : []),
        goalLabel(c, 'song'),
        ...(c.q4.includes('along') ? [triedLabel(c, 'along')] : []),
      ],
    },
    after: asked && !ready ? { ...was, kind: 'after' } : null,
  }
}

// ── Learn ──────────────────────────────────────────────────────────────

interface LearnContext {
  c: PlanChoices
  /** Singers, ear training, everything and a skipped first answer: they start from the first note. */
  sings: boolean
  /** What the answers and the voiceprint chose first, so a card never repeats it. */
  start: PlanDest
}

function learnStop(
  dest: PlanDest,
  title: Words,
  why: Words,
  chip: Words,
): Draft {
  return { kind: 'learn', dest, title, why, chips: [chip] }
}

/** The two lessons' own titles: English in every language, as their films are. */
const LESSON_1_TITLE = 'What is a note?'
const LESSON_2_TITLE = 'Twelve notes'

/** The answer that asks for a film: "Nothing yet" outranks "A video lesson". */
function filmAnswer(q4: readonly Q4Id[]): 'starting' | 'video' | null {
  if (q4.includes('starting')) return 'starting'
  return q4.includes('video') ? 'video' : null
}

/** Rules 1 and 2: someone just starting, or who learns from video, gets a film. */
function lessonFromFilm({ c, sings }: LearnContext): Draft | null {
  const said = filmAnswer(c.q4)
  if (said === null) return null
  const chip = triedLabel(c, said)
  if (!sings) {
    return learnStop(
      'lesson2',
      () => LESSON_2_TITLE,
      () => PLAN_CARDS.twelveNotesWhy,
      chip,
    )
  }
  return learnStop(
    'lesson1',
    () => LESSON_1_TITLE,
    () => (said === 'starting' ? PLAN_CARDS.firstNoteWhy : PLAN_CARDS.filmsWhy),
    chip,
  )
}

/** Rule 3: not knowing what to practice, unless the Ascent is where they start. */
function climbForWhat({ c, start }: LearnContext): Draft | null {
  if (!c.q3.includes('what') || start === 'ascent') return null
  return learnStop(
    'ascent',
    () => PLAN_CARDS.thisWeek,
    () => PLAN_CARDS.thisWeekWhatWhy,
    hardLabel(c, 'what'),
  )
}

/** Rule 4: strong basics, from the first note or, for a player, from the Ascent. */
function lessonForBasics({ c, sings, start }: LearnContext): Draft | null {
  if (c.q2 !== 'basics') return null
  const chip = goalLabel(c, 'basics')
  if (sings) {
    return learnStop(
      'lesson1',
      () => LESSON_1_TITLE,
      () => PLAN_CARDS.lessonBasicsWhy,
      chip,
    )
  }
  if (start === 'ascent') return null
  return learnStop(
    'ascent',
    () => PLAN_CARDS.thisWeek,
    () => PLAN_CARDS.thisWeekBasicsWhy,
    chip,
  )
}

/** Rule 5: a teacher is kept in mind with takes to play them. */
function takeForTeacher({ c }: LearnContext): Draft | null {
  if (!c.q4.includes('teacher')) return null
  return learnStop(
    'hearYourself',
    () => PLAN_CARDS.keepTake,
    () => PLAN_CARDS.keepTakeWhy,
    triedLabel(c, 'teacher'),
  )
}

/** Learn's rules in the order they are read; the first that fits wins, and rule 6 is none. */
const LEARN_RULES: readonly ((x: LearnContext) => Draft | null)[] = [
  lessonFromFilm,
  climbForWhat,
  lessonForBasics,
  takeForTeacher,
]

function learnFor(x: LearnContext): Draft | null {
  for (const rule of LEARN_RULES) {
    const stop = rule(x)
    if (stop !== null) return stop
  }
  return null
}

// ── Play ───────────────────────────────────────────────────────────────

/** Each column's Night. Ear training has none. */
const NIGHT_OF: Readonly<Record<Exclude<Instrument, 'ear'>, PlanDest>> = {
  singing: 'karaokeNight',
  guitar: 'guitarNight',
  piano: 'pianoNight',
}

interface PlayHit {
  dest: PlanDest
  trigger: PlayTrigger
  /** The words the person tapped for it. */
  chip: Words
}

/**
 * The first answer that asks for a Night or Jam. A cell that does not apply
 * reads on to the next, so a guitarist who plays with others can still get
 * Guitar Night from "I played along to songs".
 */
function playHit(
  c: PlanChoices,
  column: Exclude<Instrument, 'ear'>,
): PlayHit | null {
  const night = NIGHT_OF[column]
  if (c.q2 === 'song' || c.q2 === 'audition') {
    return { dest: night, trigger: c.q2, chip: goalLabel(c, c.q2) }
  }
  if (c.q2 === 'together' && column === 'singing') {
    return { dest: 'jam', trigger: 'together', chip: goalLabel(c, 'together') }
  }
  if (c.q3.includes('alone')) {
    return { dest: night, trigger: 'alone', chip: hardLabel(c, 'alone') }
  }
  if (c.q2 === 'fun') {
    return { dest: night, trigger: 'fun', chip: goalLabel(c, 'fun') }
  }
  if (c.q4.includes('along')) {
    return { dest: night, trigger: 'along', chip: triedLabel(c, 'along') }
  }
  return null
}

function playCopy(dest: PlanDest, trigger: PlayTrigger): PlayCopy {
  if (dest === 'jam') return JAM_COPY
  if (dest === 'karaokeNight') return karaokeCopy(trigger)
  return nightCopy(trigger, dest === 'guitarNight' ? 'guitar' : 'piano')
}

/** Play: at most one card, and none that repeats Start here. */
function playFor(
  c: PlanChoices,
  column: Instrument,
  start: PlanDest,
): Draft | null {
  if (column === 'ear') return null
  const hit = playHit(c, column)
  if (hit === null || hit.dest === start) return null
  const [title, why] = playCopy(hit.dest, hit.trigger)
  return { kind: 'play', dest: hit.dest, title, why, chips: [hit.chip] }
}

// ── The person's menu ──────────────────────────────────────────────────

/** Does a stop open inside the menu a scope and mode leave? A page is not in the menu. */
function opensInMenu(
  dest: PlanDest,
  scope: PracticeScope,
  mode: UiMode,
): boolean {
  const { target } = PLAN_DESTS[dest]
  return target.kind === 'page' || isTabVisible(target.tab, scope, mode)
}

/** A card the person's menu hides is dropped. */
function keepInMenu(stop: Draft | null, view: PlanView): Draft | null {
  return stop !== null && opensInMenu(stop.dest, view.scope, view.mode)
    ? stop
    : null
}

function isScoped(q1: Q1Answer | null): q1 is ScopeOffer['scope'] {
  return q1 === 'singing' || q1 === 'guitar' || q1 === 'piano'
}

/**
 * The switch that narrows the menu to the first answer's instrument. It is
 * not offered for ear training (the app has no ear-only menu), for no single
 * instrument, when the menu is already that narrow, or when a card would
 * leave the menu under it.
 */
function scopeOffer(
  q1: Q1Answer | null,
  stops: readonly PlanStop[],
  view: PlanView,
): ScopeOffer | null {
  if (!isScoped(q1) || view.scope === q1) return null
  const staysIn = stops.every((stop) => opensInMenu(stop.dest, q1, view.mode))
  if (!staysIn) return null
  return {
    scope: q1,
    get label() {
      return PLAN_CARDS.onlyMenu(q1)
    },
  }
}

// ── Putting it together ────────────────────────────────────────────────

/** "Singing, for the audition": the first answer, then what it is for. */
function headlineOf({ q1, q2 }: PlanChoices): Plan['headline'] {
  const line = PLAN_CARDS.headline(q1 ?? 'none', slots('goal'))
  const [lead, tail] = line.split('{goal}')
  return {
    lead,
    lit: PLAN_CARDS.goal(q2 ?? 'none'),
    ...(tail !== '' && { tail }),
  }
}

/** The cards beside Start here, in the order they are read. */
const SIDE_CARDS = ['after', 'learn', 'play'] as const
type SideCards = Record<(typeof SIDE_CARDS)[number], Draft | null>

/** The voiceprint's reason, added to the card the person reads after Start here. */
function carryReason(
  found: VoiceprintStop | undefined,
  cards: SideCards,
): SideCards {
  const next = SIDE_CARDS.find((side) => cards[side] !== null)
  if (found === undefined || next === undefined) return cards
  const stop = cards[next]
  const carrying = stop && {
    ...stop,
    why: () => joined(stop.why(), found.reason),
  }
  return { ...cards, [next]: carrying }
}

/** The stops of a plan in the order they are read, without the ones it lacks. */
export function planStops(
  p: Pick<Plan, 'start' | (typeof SIDE_CARDS)[number]>,
): PlanStop[] {
  return [p.start, ...SIDE_CARDS.map((side) => p[side])].filter(
    (stop): stop is PlanStop => stop !== null,
  )
}

/** The stops that are a voice exercise: a note, a drill, today's workout. */
const VOICE_EXERCISES: ReadonlySet<PlanDest> = new Set<PlanDest>([
  'sing',
  'exercises',
  'homeSession',
])

/**
 * The exercise a plan holds, for the Ear Quiz offered beside it: an ear
 * exercise's before a voice exercise's, and null for a plan with neither.
 */
export function exerciseIn(p: Plan): 'ear' | 'voice' | null {
  const dests = planStops(p).map((stop) => stop.dest)
  if (dests.includes('earLab')) return 'ear'
  return dests.some((dest) => VOICE_EXERCISES.has(dest)) ? 'voice' : null
}

/**
 * Turns the answers into a plan: Start here, which is a song for a singer who
 * wants one, and a Then, a Learn and a Play card when the answers ask for them.
 * `voiceprint` is what the voiceprint found, if anything; `view` is the menu
 * the person has now.
 */
export function buildPlan(
  choices: PlanChoices,
  opts: { voiceprint?: VoiceprintStop | null; view?: PlanView } = {},
): Plan {
  const c = pruneChoices(choices)
  const view = opts.view ?? DEFAULT_VIEW
  const column = planColumn(c.q1)
  const decision = decide(c, column)
  const finding = findingOf(opts.voiceprint, column)
  const { stop: first, carried } = chooseStart(c, decision, finding)
  const asked = decision.pick !== null || finding !== null
  const { start, after } = wantsSongFirst(c, column, decision.pick)
    ? songFirst(c, first, asked)
    : { start: first, after: null }
  const learn = learnFor({
    c,
    sings: column === 'singing' || column === 'ear',
    start: first.dest,
  })
  const play = playFor(c, column, start.dest)
  const cards = carryReason(carried, {
    after: keepInMenu(after, view),
    learn: keepInMenu(learn, view),
    play: keepInMenu(play, view),
  })
  const stops = {
    start: stopOf(start),
    after: cards.after && stopOf(cards.after),
    learn: cards.learn && stopOf(cards.learn),
    play: cards.play && stopOf(cards.play),
  }
  return {
    get headline() {
      return headlineOf(c)
    },
    ...stops,
    scope: scopeOffer(c.q1, planStops(stops), view),
  }
}
