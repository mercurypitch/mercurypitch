// ============================================================
// Call and response, the messages
// ============================================================
//
// TRANSLATOR NOTE. Call and response is a drill of the website's Exercises
// page. The website plays a short phrase, a few notes of a melody, and the
// singer sings it back from memory. What such drills share is in
// drill-words.messages.ts.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // ── Before a run ──
  brief:
    'Listen to a short melodic phrase, then sing it back exactly. Train your ear and memory together.',
  // Under it, small, what a run is made of: how many phrases, three to seven
  // by the level, how long each is, and the note that stands for the key,
  // "E3", written the same in every language.
  facts: plural({ other: '{n} rounds · 3-4 note phrases · Key: {note}' }),
  // Merc's line while he plays an example.
  example: 'Listen: a short phrase. In a run you sing one back.',

  // ── A run ──
  // In Merc's bubble while a phrase plays, with the number of its notes.
  listen: plural({ other: 'Listen to the phrase... ({n} notes)' }),
  // How well the last one went: {score} is a percentage with its sign.
  lastPhrase: 'Last phrase: {score}',
} as const

export type CallResponseMessages = typeof EN

export const CALL_RESPONSE = /* @__PURE__ */ defineCopy(
  'i18n:call-response',
  EN,
)
