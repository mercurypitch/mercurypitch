// ============================================================
// Subdivide's words: two bars on a drum kit, and what is the meter?
// ============================================================
//
// TRANSLATOR NOTE. Subdivide is an Ear Lab drill about meter. A drum kit
// plays two bars with the kick drum on one, and the singer names the meter:
// 3/4, 4/4, 5/4, 6/8 or 7/8, written the same in every language. A lesson can
// open it on only some of the five; what it says then is in
// src/lib/ear/subsets.messages.ts.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // ── On its "?" sheet ──
  // What it trains: the faculty, by its own name (Time), and what of it.
  measures: '{faculty} · meter',
  // The four pads are the answers, and "drawn fresh" says that the three
  // wrong ones change with every question. "On one" is the first beat of the
  // bar. "Limps" and "leans" are how an uneven bar feels to walk to.
  description:
    'The kit plays two bars with the kick on one: three, four, five, six or seven to the bar. Name the meter from four pads; the other three are drawn fresh each round. Count from the kick and feel where it lands again: 6/8 swings in two threes, 7/8 limps, 5/4 leans. A miss plays the bars again, slower.',

  // ── Before the first question ──
  // What it asks, said by Merc.
  prompt: 'Two bars on the kit. What is the meter?',

  // ── The answer is due ──
  // Said over the stage; also the pads' name to a screen reader.
  question: 'What is the meter?',
} as const

export type SubdivideDrillMessages = typeof EN

export const SUBDIVIDE_DRILL = /* @__PURE__ */ defineCopy(
  'i18n:ear-subdivide-drill',
  EN,
  {
    es: () => import('./subdivide-drill.messages.es'),
    de: () => import('./subdivide-drill.messages.de'),
    fr: () => import('./subdivide-drill.messages.fr'),
    it: () => import('./subdivide-drill.messages.it'),
    hr: () => import('./subdivide-drill.messages.hr'),
  },
)
