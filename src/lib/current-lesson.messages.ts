// ============================================================
// What the free lessons are, the message
// ============================================================
//
// TRANSLATOR NOTE. Find Your Pitch is a course of short lessons on pages of
// their own, free and with no account: what a note is, the twelve notes, how
// to match one. This line says what the course is. It is the tip over Home's
// link to the lessons, and on the map that ends a first visit it stands under
// the title of the next lesson.
//
// "Find Your Pitch" is the course's name, as its own pages write it.
//
// A module by itself, so that the lessons' own pages, which read
// current-lesson.ts beside it, load nothing of the language layer.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  about: 'Find Your Pitch: free lessons on notes and singing',
} as const

export type CurrentLessonMessages = typeof EN

export const CURRENT_LESSON = /* @__PURE__ */ defineCopy(
  'i18n:current-lesson',
  EN,
  {
    es: () => import('./current-lesson.messages.es'),
    de: () => import('./current-lesson.messages.de'),
    fr: () => import('./current-lesson.messages.fr'),
    it: () => import('./current-lesson.messages.it'),
    hr: () => import('./current-lesson.messages.hr'),
  },
)
