// ============================================================
// Bez Filtera prompt pool — built-in topics, official packs and own prompts
// ============================================================
//
// Turns the lobby selection into the prompts a session may draw, with the name
// the TV shows for each of them. The phone picker and the TV lobby count
// built-in prompts with the same functions.

import type { GamesLocale } from '../../src/i18n'
import type { ContentSelection } from '../content-sources'
import { builtInTopicsOn, customTopicId, customTopicName, isPackTopic, itemsInPlay, mergeSources, normTextKey, officialTopicId, } from '../content-sources'
import { debateContentForPack } from './content-packs'
import type { DebateConfig, DebatePrompt } from './types'

export interface DebatePoolEntry {
  prompt: DebatePrompt
  topicName: string
}

const DEFAULT_HINTS = {
  hr: {
    hintsA: [
      'Napadni temu iz kuta svoje persone i pretjeraj do kraja.',
      'Ubaci osobnu "istinitu" anegdotu koja zvuči potpuno uvjerljivo.',
    ],
    hintsB: [
      'Okreni protivnikov najjači argument na sprdnju u prvoj rečenici.',
      'Pitaj publiku jedno retoričko pitanje na koje svi moraju kimnuti.',
    ],
  },
  en: {
    hintsA: [
      'Attack the topic from your persona angle and commit all the way.',
      'Drop a totally made-up personal anecdote with a straight face.',
    ],
    hintsB: [
      'Flip your opponent’s strongest point into a joke in your opening line.',
      'Ask the crowd one rhetorical question everyone has to nod along to.',
    ],
  },
} as const

/** Hints for a side whose author wrote none. */
export function hintsOrDefault(
  hints: readonly string[] | undefined,
  side: 'hintsA' | 'hintsB',
  locale: GamesLocale,
): readonly string[] {
  return hints !== undefined && hints.length > 0
    ? hints
    : DEFAULT_HINTS[locale][side]
}

/** How many built-in prompts each topic has. */
export function builtInPromptCounts(
  contentPack: GamesLocale,
): Record<string, number> {
  const counts: Record<string, number> = {}
  for (const p of debateContentForPack(contentPack).prompts) {
    counts[p.topicId] = (counts[p.topicId] ?? 0) + 1
  }
  return counts
}

/** Built-in prompts in play for the selected topics. */
export function builtInPrompts(
  selection: Pick<ContentSelection, 'customOnly' | 'selectedTopicIds'>,
  contentPack: GamesLocale,
): readonly DebatePrompt[] {
  if (!builtInTopicsOn(selection)) return []
  const { prompts } = debateContentForPack(contentPack)
  const topics = new Set(selection.selectedTopicIds)
  return topics.size === 0
    ? prompts
    : prompts.filter((p) => topics.has(p.topicId))
}

function ownPrompts(
  config: DebateConfig,
  locale: GamesLocale,
): DebatePoolEntry[] {
  return itemsInPlay(config.customPrompts, config).map((item) => {
    const topicId = customTopicId(item.collectionId)
    return {
      prompt: {
        id: item.id,
        topicId,
        statement: item.statement,
        stanceA: item.stanceA,
        stanceB: item.stanceB,
        hintsA: hintsOrDefault(item.hintsA, 'hintsA', locale),
        hintsB: hintsOrDefault(item.hintsB, 'hintsB', locale),
      },
      topicName: customTopicName(
        topicId,
        config,
        locale === 'en' ? 'Custom prompt' : 'Vlastita tema',
      ),
    }
  })
}

/** Two sources ask the same thing when the statement is the same. */
export const statementKey = normTextKey

export function promptKey(entry: DebatePoolEntry): string {
  return statementKey(entry.prompt.statement)
}

/** Every prompt a session may draw, with the name the TV shows for it. */
export function buildPromptPool(
  config: DebateConfig,
  contentPack: GamesLocale = 'hr',
  locale: GamesLocale = 'hr',
  livePrompts: readonly DebatePoolEntry[] = [],
): DebatePoolEntry[] {
  const topicNames = new Map(
    debateContentForPack(contentPack).topics.map((t) => [t.id, t.name]),
  )
  const loadedTopicId = officialTopicId(config.officialPackSlug ?? '')
  const official = livePrompts.filter((e) => e.prompt.topicId !== loadedTopicId)
  const builtIn = builtInPrompts(config, contentPack).map((prompt) => ({
    prompt,
    topicName:
      topicNames.get(prompt.topicId) ?? (locale === 'en' ? 'Debate' : 'Debata'),
  }))
  return mergeSources(
    [...ownPrompts(config, locale), ...official],
    builtIn,
    promptKey,
  )
}

/** True when a pack, a collection or an own prompt plays next to the topics. */
export function hasPackPrompts(pool: readonly DebatePoolEntry[]): boolean {
  return pool.some((e) => isPackTopic(e.prompt.topicId))
}
