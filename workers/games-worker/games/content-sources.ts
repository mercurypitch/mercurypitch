// ============================================================
// Lobby content selection shared by Quiz and Debate — packs, collections, topics
// ============================================================
//
// One selection feeds the phone picker, the TV lobby and both engines, so what
// the host ticks is what gets drawn. Every field added after the first release is
// optional: rooms stored before it, and phones with an older page open, keep
// their meaning.

/** Source id of the items the host typed in the lobby, outside any collection. */
export const OWN_ITEMS_ID = 'custom'
const COLLECTION_TOPIC_PREFIX = 'custom:'
const LIVE_TOPIC_PREFIX = 'live:'

export const CONTENT_LIMITS = {
  maxCollections: 20,
  maxOfficialPacks: 100,
  maxSourceIdLength: 80,
  /** Room state is one stored value of at most 2 MB, shared by both games. */
  maxCustomChars: 250_000,
} as const

/** A collection loaded into the room; its items stay on the server. */
export interface CustomCollection {
  id: string
  title: string
  itemCount: number
}

export interface ContentSelection {
  /** Built-in topics in play; empty means all of them. */
  selectedTopicIds: string[]
  /** Switches the built-in topics off, so only packs and own items play. */
  customOnly?: boolean
  /**
   * Official packs in play. Missing or null means every pack published in the
   * room's language, or none of them while `customOnly` is set.
   */
  selectedOfficialPackIds?: string[] | null
  /** Collections loaded next to each other, each with its own switch. */
  customCollections?: CustomCollection[]
  /** Loaded collections (or {@link OWN_ITEMS_ID}) the host switched off. */
  disabledCollectionIds?: string[]
  /** Name of the single pack loaded by an older phone page, if any. */
  collectionTitle?: string
  /** Official pack behind `collectionTitle`. */
  officialPackId?: string
  /** Its slug, so the same pack is not drawn a second time from the live list. */
  officialPackSlug?: string
}

/** An item the host brought: typed in the lobby or loaded with a collection. */
export interface OwnedItem {
  id: string
  collectionId?: string
}

export function officialTopicId(slug: string): string {
  return LIVE_TOPIC_PREFIX + slug
}

export function customTopicId(collectionId?: string): string {
  return collectionId === undefined
    ? OWN_ITEMS_ID
    : COLLECTION_TOPIC_PREFIX + collectionId
}

/** Official packs, loaded collections and own items; everything but built-in topics. */
export function isPackTopic(topicId: string): boolean {
  return (
    topicId === OWN_ITEMS_ID ||
    topicId.indexOf(COLLECTION_TOPIC_PREFIX) === 0 ||
    topicId.indexOf(LIVE_TOPIC_PREFIX) === 0
  )
}

export function builtInTopicsOn(selection: ContentSelection): boolean {
  return selection.customOnly !== true
}

/** Ids of the official packs in play, or null for every published one. */
export function officialPackIdsInPlay(
  selection: ContentSelection,
): readonly string[] | null {
  const ids = selection.selectedOfficialPackIds ?? null
  return ids === null && !builtInTopicsOn(selection) ? [] : ids
}

export function usesOfficialPacks(selection: ContentSelection): boolean {
  const ids = officialPackIdsInPlay(selection)
  return ids === null || ids.length > 0
}

export function isCollectionOn(
  selection: ContentSelection,
  sourceId: string,
): boolean {
  return (selection.disabledCollectionIds ?? []).indexOf(sourceId) === -1
}

export function itemsInPlay<T extends OwnedItem>(
  items: readonly T[],
  selection: ContentSelection,
): T[] {
  return items.filter((item) =>
    isCollectionOn(selection, item.collectionId ?? OWN_ITEMS_ID),
  )
}

/** Title shown on the TV for a collection's topic id, or the given fallback. */
export function customTopicName(
  topicId: string,
  selection: ContentSelection,
  fallback: string,
): string {
  const title =
    topicId === OWN_ITEMS_ID
      ? selection.collectionTitle
      : (selection.customCollections ?? []).find(
          (c) => customTopicId(c.id) === topicId,
        )?.title
  return (title ?? '').trim() || fallback
}

function cleanIds(raw: readonly unknown[], max: number): string[] {
  const ids = raw.filter(
    (id): id is string =>
      typeof id === 'string' &&
      id !== '' &&
      id.length <= CONTENT_LIMITS.maxSourceIdLength,
  )
  return [...new Set(ids)].slice(0, max)
}

/** Validates the selection part of a host's config patch. */
export function sanitizeSelection(
  current: ContentSelection,
  patch: Partial<ContentSelection>,
  builtInTopicIds: ReadonlySet<string>,
): Pick<
  ContentSelection,
  | 'selectedTopicIds'
  | 'customOnly'
  | 'selectedOfficialPackIds'
  | 'disabledCollectionIds'
> {
  const official = patch.selectedOfficialPackIds
  const known = new Set([
    OWN_ITEMS_ID,
    ...(current.customCollections ?? []).map((c) => c.id),
  ])
  const disabled = Array.isArray(patch.disabledCollectionIds)
    ? patch.disabledCollectionIds
    : (current.disabledCollectionIds ?? [])
  return {
    selectedTopicIds: Array.isArray(patch.selectedTopicIds)
      ? cleanIds(patch.selectedTopicIds, builtInTopicIds.size).filter((id) =>
          builtInTopicIds.has(id),
        )
      : current.selectedTopicIds,
    customOnly:
      typeof patch.customOnly === 'boolean'
        ? patch.customOnly
        : current.customOnly === true,
    selectedOfficialPackIds: Array.isArray(official)
      ? cleanIds(official, CONTENT_LIMITS.maxOfficialPacks)
      : official === null
        ? null
        : (current.selectedOfficialPackIds ?? null),
    disabledCollectionIds: cleanIds(disabled, known.size).filter((id) =>
      known.has(id),
    ),
  }
}

/**
 * Selection after the room switches its question language: topics and official
 * packs belong to a language, so both go back to "all". "Only my items" holds as
 * long as the host still has some switched on.
 */
export function selectionForNewLanguage(
  selection: ContentSelection,
  items: readonly OwnedItem[],
): Pick<
  ContentSelection,
  'selectedTopicIds' | 'customOnly' | 'selectedOfficialPackIds'
> {
  return {
    selectedTopicIds: [],
    selectedOfficialPackIds: null,
    customOnly:
      selection.customOnly === true && itemsInPlay(items, selection).length > 0,
  }
}

export function isCollectionId(raw: unknown): raw is string {
  return (
    typeof raw === 'string' &&
    raw !== '' &&
    raw !== OWN_ITEMS_ID &&
    raw.length <= CONTENT_LIMITS.maxSourceIdLength
  )
}

/** Switches a loaded collection (or the host's own items) back on. */
export function switchOn(selection: ContentSelection, sourceId: string): void {
  selection.disabledCollectionIds = (
    selection.disabledCollectionIds ?? []
  ).filter((id) => id !== sourceId)
}

/**
 * Puts a collection next to whatever is loaded, replacing an older copy of it, and
 * switches it on. Items that did not change keep their ids, so the room knows which
 * of them it has played. Returns the room's new item list, or null when it doesn't
 * fit.
 */
export function putCollection<T extends OwnedItem>(
  selection: ContentSelection,
  items: readonly T[],
  collection: { id: string; title: string },
  loaded: readonly T[],
): T[] | null {
  const collections = selection.customCollections ?? []
  const isKnown = collections.some((c) => c.id === collection.id)
  if (!isKnown && collections.length >= CONTENT_LIMITS.maxCollections) {
    return null
  }
  const next = [
    ...items.filter((item) => item.collectionId !== collection.id),
    ...loaded.map((item) => ({
      ...item,
      id: `${customTopicId(collection.id)}:${item.id}`,
      collectionId: collection.id,
    })),
  ]
  if (JSON.stringify(next).length > CONTENT_LIMITS.maxCustomChars) return null
  const entry: CustomCollection = {
    id: collection.id,
    title: collection.title,
    itemCount: loaded.length,
  }
  selection.customCollections = isKnown
    ? collections.map((c) => (c.id === entry.id ? entry : c))
    : [...collections, entry]
  switchOn(selection, entry.id)
  return next
}

/** Unloads one collection and returns the items that stay. */
export function dropCollection<T extends OwnedItem>(
  selection: ContentSelection,
  items: readonly T[],
  collectionId: string,
): T[] {
  selection.customCollections = (selection.customCollections ?? []).filter(
    (c) => c.id !== collectionId,
  )
  switchOn(selection, collectionId)
  return items.filter((item) => item.collectionId !== collectionId)
}

function forgetOlderPack(selection: ContentSelection): void {
  selection.collectionTitle = ''
  selection.officialPackId = undefined
  selection.officialPackSlug = undefined
}

/** Removes one item the host typed; items of a collection only go together. */
export function removeOwnItem<T extends OwnedItem>(
  selection: ContentSelection,
  items: readonly T[],
  itemId: string,
): T[] {
  const left = items.filter(
    (item) => item.id !== itemId || item.collectionId !== undefined,
  )
  if (left.every((item) => item.collectionId !== undefined)) {
    forgetOlderPack(selection)
    switchOn(selection, OWN_ITEMS_ID)
  }
  return left
}

/** Forgets every collection and the single pack of an older phone page. */
export function dropAllCollections(selection: ContentSelection): void {
  selection.customCollections = []
  selection.disabledCollectionIds = []
  forgetOlderPack(selection)
}

/**
 * An older phone page plays "only my items" without choosing official packs. That
 * ends with the last item, because nothing would be left to draw. Returns true
 * when it did.
 */
export function endCustomOnlyWithoutItems(
  selection: ContentSelection,
  items: readonly OwnedItem[],
): boolean {
  if (
    items.length > 0 ||
    selection.customOnly !== true ||
    (selection.selectedOfficialPackIds ?? null) !== null
  ) {
    return false
  }
  selection.customOnly = false
  return true
}

/**
 * Joins what the host brought with the built-in items. Of two that ask the same
 * thing the first one stays, so a pack keeps its own copy of a built-in question.
 */
export function mergeSources<T>(
  brought: readonly T[],
  builtIn: readonly T[],
  keyOf: (item: T) => string,
): T[] {
  if (brought.length === 0) return [...builtIn]
  const seen = new Set<string>()
  const packs = brought.filter((item) => {
    const key = keyOf(item)
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
  return [...packs, ...builtIn.filter((item) => !seen.has(keyOf(item)))]
}

export function normTextKey(text: string): string {
  return text.trim().toLowerCase().replace(/\s+/g, ' ')
}
