// ============================================================
// "What counts where", in the shape its renderers read
// ============================================================
//
// Three surfaces say this: the modal behind every pill row, the Learn
// chapter, and, for anyone reading the source, the run-kind taxonomy
// itself. Prose that lives in two places drifts, and drifting prose is how
// the app came to call three different things "sessions" in the first
// place, so the sentences live in one place (what-counts.messages.ts) and
// the renderers are dumb.
//
// Deliberately plain text, with no inline markup. The guide renders it as
// JSX and the Learn chapter renders it as markdown, and a bold word is not
// worth having two copies of a paragraph.

import { RUN_KINDS } from './run-kinds'
import { WHAT_COUNTS } from './what-counts.messages'

export interface WhatCountsSection {
  heading: string
  body: string
}

/** The guide's chapters, each word read in the app's language as it is asked for. */
export const WHAT_COUNTS_SECTIONS: readonly WhatCountsSection[] = [
  {
    get heading(): string {
      return WHAT_COUNTS.compared
    },
    get body(): string {
      return WHAT_COUNTS.comparedText
    },
  },
  {
    get heading(): string {
      return WHAT_COUNTS.counted
    },
    get body(): string {
      return WHAT_COUNTS.countedText
    },
  },
  {
    get heading(): string {
      return WHAT_COUNTS.published
    },
    get body(): string {
      return WHAT_COUNTS.publishedText
    },
  },
  {
    get heading(): string {
      return WHAT_COUNTS.trend
    },
    get body(): string {
      return WHAT_COUNTS.trendText
    },
  },
]

/**
 * The same guide as markdown, for the Learn chapter.
 *
 * Built rather than written out, so adding a run kind updates the chapter
 * without anybody remembering to.
 *
 * The heading over the kinds and "ranked" in brackets are the chapter's
 * own, written here in English: only the web draws it, and it reads this
 * once, as its table of chapters is built
 * (src/types/walkthrough-content-extended.ts). They become messages when
 * the web's Learn does.
 */
export function whatCountsMarkdown(): string {
  const kinds = RUN_KINDS.map(
    (meta) =>
      `- **${meta.label}** (${meta.ranked ? 'ranked' : 'not ranked'}): ${meta.blurb}`,
  ).join('\n')

  const sections = WHAT_COUNTS_SECTIONS.map(
    (section) => `## ${section.heading}\n\n${section.body}`,
  ).join('\n\n')

  return `\n${WHAT_COUNTS.lede}\n\n## The four kinds of run\n\n${kinds}\n\n${sections}\n`
}
