// ============================================================
// Lobby pack picker rules — which sources are on and what a tap changes
// ============================================================
//
// Pure functions over the room's selection, shared by the phone picker and the TV
// lobby. A patch always describes the whole selection, so two quick taps can't undo
// each other.

import type { PublicPartyGamePackSummary } from '../../../src/lib/party-game-packs'
import type { ContentSelection } from '../games/content-sources'
import { customTopicId, isCollectionOn, officialPackIdsInPlay, officialTopicId, OWN_ITEMS_ID, } from '../games/content-sources'
import { debateContentForPack } from '../games/debate/content-packs'
import { builtInPromptCounts, builtInPrompts, } from '../games/debate/prompt-pool'
import { quizTopicsForPack } from '../games/quiz/content-packs'
import { builtInQuestions, builtInTopicCounts, } from '../games/quiz/question-pool'
import type { QuizConfig, QuizPresetId } from '../games/quiz/types'
import type { PlayableGameId } from '../games/registry'
import type { GamesLocale } from '../src/i18n'
import { copyForLocale } from '../src/i18n'
import type { PublicRoomState } from '../src/protocol'

export type LobbyRoom = Pick<
  PublicRoomState,
  'gameId' | 'locale' | 'contentPack' | 'quizConfig' | 'debateConfig'
>

export type PublishedPack = Pick<
  PublicPartyGamePackSummary,
  'id' | 'slug' | 'title' | 'itemCount'
>

/** One thing the host can switch on or off. */
export interface ContentRow {
  /** `topic:<id>`, `pack:<id>` or `own:<source id>`. */
  key: string
  kind: 'topic' | 'official' | 'collection' | 'own'
  id: string
  /** Topic id its items are drawn and remembered under. */
  topicId: string
  title: string
  count: number
  on: boolean
}

export interface LobbyContent {
  /** Collections, own items and official packs. */
  packs: ContentRow[]
  /** Built-in topics that have something to play under the question filter. */
  topics: ContentRow[]
  /** Questions or prompts in play. */
  total: number
  /** False until the list of published packs has loaded. */
  arePacksKnown: boolean
  /** Selected official packs whose titles have not loaded yet. */
  unseenPacks: number
}

export type SelectionPatch = Pick<
  ContentSelection,
  | 'selectedTopicIds'
  | 'customOnly'
  | 'selectedOfficialPackIds'
  | 'disabledCollectionIds'
>

export function selectionOf(room: LobbyRoom): ContentSelection {
  return room.gameId === 'quiz' ? room.quizConfig : room.debateConfig
}

export function ownItemsTitle(
  gameId: PlayableGameId,
  locale: GamesLocale,
): string {
  const { quiz, debate } = copyForLocale(locale)
  return gameId === 'quiz' ? quiz.customQuestionTitle : debate.customPromptTitle
}

function topicRowsOf(room: LobbyRoom): ContentRow[] {
  const isQuiz = room.gameId === 'quiz'
  const { customOnly, selectedTopicIds } = selectionOf(room)
  const counts = isQuiz
    ? builtInTopicCounts(room.quizConfig.preset, room.contentPack)
    : builtInPromptCounts(room.contentPack)
  const topics = isQuiz
    ? quizTopicsForPack(room.contentPack).map((t) => ({
        id: t.id,
        title: room.locale === 'en' ? t.enName : t.name,
      }))
    : debateContentForPack(room.contentPack).topics.map((t) => ({
        id: t.id,
        title: t.name,
      }))
  return topics
    .filter((t) => (counts[t.id] ?? 0) > 0)
    .map((t) => ({
      key: `topic:${t.id}`,
      kind: 'topic',
      id: t.id,
      topicId: t.id,
      title: t.title,
      count: counts[t.id] ?? 0,
      on:
        customOnly !== true &&
        (selectedTopicIds.length === 0 ||
          selectedTopicIds.indexOf(t.id) !== -1),
    }))
}

function ownRowsOf(room: LobbyRoom): ContentRow[] {
  const selection = selectionOf(room)
  const typedCount =
    room.gameId === 'quiz'
      ? room.quizConfig.customQuestions.length
      : room.debateConfig.customPrompts.length
  const rows = (selection.customCollections ?? []).map(
    (c): ContentRow => ({
      key: `own:${c.id}`,
      kind: 'collection',
      id: c.id,
      topicId: customTopicId(c.id),
      title: c.title,
      count: c.itemCount,
      on: isCollectionOn(selection, c.id),
    }),
  )
  if (typedCount === 0) return rows
  const olderPack = (selection.collectionTitle ?? '').trim()
  return [
    ...rows,
    {
      key: `own:${OWN_ITEMS_ID}`,
      kind: 'own',
      id: OWN_ITEMS_ID,
      topicId: customTopicId(),
      title: olderPack || ownItemsTitle(room.gameId, room.locale),
      count: typedCount,
      on: isCollectionOn(selection, OWN_ITEMS_ID),
    },
  ]
}

/**
 * Everything the host can pick, with what is on. `published` holds the official
 * packs in the room's question language, or null while they are not loaded.
 */
export function lobbyContentOf(
  room: LobbyRoom,
  published: readonly PublishedPack[] | null,
): LobbyContent {
  const selection = selectionOf(room)
  const inPlay = officialPackIdsInPlay(selection)
  const official = (published ?? [])
    // An older phone page may have copied this pack in between the own items.
    .filter((p) => p.id !== selection.officialPackId)
    .map(
      (p): ContentRow => ({
        key: `pack:${p.id}`,
        kind: 'official',
        id: p.id,
        topicId: officialTopicId(p.slug),
        title: p.title,
        count: p.itemCount,
        on: inPlay === null || inPlay.indexOf(p.id) !== -1,
      }),
    )
  const packs = [...ownRowsOf(room), ...official]
  const builtIn =
    room.gameId === 'quiz'
      ? builtInQuestions(room.quizConfig, room.contentPack)
      : builtInPrompts(room.debateConfig, room.contentPack)
  return {
    packs,
    topics: topicRowsOf(room),
    total: packs.reduce((sum, p) => sum + (p.on ? p.count : 0), builtIn.length),
    arePacksKnown: published !== null,
    unseenPacks: published === null ? (inPlay ?? []).length : 0,
  }
}

function rowsOf(content: LobbyContent): ContentRow[] {
  return [...content.packs, ...content.topics]
}

export function countSelected(content: LobbyContent): number {
  return rowsOf(content).filter((r) => r.on).length + content.unseenPacks
}

/** Items in play that the room has already played, from its count per topic id. */
export function countPlayed(
  content: LobbyContent,
  seenBySource: Record<string, number>,
): number {
  return rowsOf(content)
    .filter((r) => r.on)
    .reduce(
      (sum, r) => sum + Math.min(seenBySource[r.topicId] ?? 0, r.count),
      0,
    )
}

export function isEverythingOn(content: LobbyContent): boolean {
  return content.unseenPacks === 0 && rowsOf(content).every((r) => r.on)
}

export function isPacksOnly(content: LobbyContent): boolean {
  return (
    content.packs.length > 0 &&
    content.packs.every((r) => r.on) &&
    !content.topics.some((r) => r.on)
  )
}

/** Before the packs have loaded, the phone can't list them and leaves them as they are. */
function unseenPackIds(
  selection: ContentSelection,
  areTopicsOn: boolean,
): string[] | null {
  const ids = selection.selectedOfficialPackIds ?? null
  return ids === null && (!areTopicsOn || selection.customOnly === true)
    ? []
    : ids
}

function patchFrom(
  content: LobbyContent,
  selection: ContentSelection,
  isOn: (row: ContentRow) => boolean,
): SelectionPatch {
  const topics = content.topics.filter(isOn)
  const official = content.packs.filter((r) => r.kind === 'official')
  const officialOn = official.filter(isOn)
  const areTopicsOn = topics.length > 0
  const isEveryPackOn = officialOn.length === official.length
  return {
    customOnly: !areTopicsOn,
    selectedTopicIds:
      topics.length === content.topics.length ? [] : topics.map((r) => r.id),
    selectedOfficialPackIds: !content.arePacksKnown
      ? unseenPackIds(selection, areTopicsOn)
      : areTopicsOn && isEveryPackOn
        ? null
        : officialOn.map((r) => r.id),
    disabledCollectionIds: content.packs
      .filter((r) => r.kind !== 'official' && !isOn(r))
      .map((r) => r.id),
  }
}

/** Selection after a tap on one row. */
export function toggleRow(
  content: LobbyContent,
  selection: ContentSelection,
  key: string,
): SelectionPatch {
  return patchFrom(content, selection, (r) => (r.key === key ? !r.on : r.on))
}

export type QuickSet = 'all' | 'packs' | 'none'

/** Selection after one of the shortcuts above the list. */
export function quickSelect(
  content: LobbyContent,
  selection: ContentSelection,
  set: QuickSet,
): SelectionPatch {
  if (set === 'packs') {
    return patchFrom(content, selection, (r) => r.kind !== 'topic')
  }
  return {
    ...patchFrom(content, selection, () => set === 'all'),
    selectedOfficialPackIds: set === 'all' ? null : [],
  }
}

/**
 * Selection after the host picks a kind of built-in questions. Packs stay as they
 * are; topics that still have a match stay on, and all of them when none has.
 */
export function chooseQuestionFilter(
  room: LobbyRoom,
  published: readonly PublishedPack[] | null,
  preset: QuizPresetId,
): Partial<QuizConfig> {
  const before = lobbyContentOf(room, published)
  const quizConfig = { ...room.quizConfig, preset }
  const after = lobbyContentOf({ ...room, quizConfig }, published)
  const wasOn = before.topics.filter((r) => r.on).map((r) => r.key)
  const keepsAll =
    wasOn.length === before.topics.length ||
    !after.topics.some((r) => wasOn.indexOf(r.key) !== -1)
  return {
    preset,
    ...patchFrom(after, room.quizConfig, (r) =>
      r.kind === 'topic' ? keepsAll || wasOn.indexOf(r.key) !== -1 : r.on,
    ),
    ...(preset === 'voice_demo'
      ? { voiceHost: true, waitForRead: true, questionCount: 12 }
      : {}),
  }
}

function pluralHr(n: number, one: string, few: string, many: string): string {
  const tens = n % 100
  const ones = n % 10
  if (ones === 1 && tens !== 11) return one
  return ones >= 2 && ones <= 4 && (tens < 12 || tens > 14) ? few : many
}

/** "52 pitanja", "1 question", "4 tvrdnje". */
export function itemsText(
  n: number,
  gameId: PlayableGameId,
  locale: GamesLocale,
): string {
  const isQuiz = gameId === 'quiz'
  if (locale === 'en') {
    return `${n} ${isQuiz ? 'question' : 'prompt'}${n === 1 ? '' : 's'}`
  }
  return isQuiz
    ? `${n} ${pluralHr(n, 'pitanje', 'pitanja', 'pitanja')}`
    : `${n} ${pluralHr(n, 'tvrdnja', 'tvrdnje', 'tvrdnji')}`
}

/** "5 tema", "3 topics". */
export function topicsText(n: number, locale: GamesLocale): string {
  return locale === 'en'
    ? `${n} ${n === 1 ? 'topic' : 'topics'}`
    : `${n} ${pluralHr(n, 'tema', 'teme', 'tema')}`
}
