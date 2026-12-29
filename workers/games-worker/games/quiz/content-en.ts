// ============================================================
// International Pub Quiz (EN) starter deck: 10 topics, 94 questions, 5 formats
// ============================================================
//
// Aggregates content-en-a, content-en-b, and content-en-hard into QUIZ_DECK_EN
// with topic metadata and rich coverage across all party presets.

import { QUIZ_QUESTIONS_EN_A } from './content-en-a'
import { QUIZ_QUESTIONS_EN_B } from './content-en-b'
import { QUIZ_QUESTIONS_EN_HARD } from './content-en-hard'
import type { QuizDeck, QuizTopic } from './types'

export const QUIZ_TOPICS_EN: readonly QuizTopic[] = [
  {
    id: 'en-absurd',
    name: 'Wild Laws & Absurdities',
    enName: 'Wild Laws & Absurdities',
  },
  {
    id: 'en-food',
    name: 'Food, Drink & Kitchen Lore',
    enName: 'Food, Drink & Kitchen Lore',
  },
  {
    id: 'en-world',
    name: 'World, Geography & History',
    enName: 'World, Geography & History',
  },
  {
    id: 'en-pop',
    name: 'Music, Film & Pop Culture',
    enName: 'Music, Film & Pop Culture',
  },
  {
    id: 'en-sport',
    name: 'Sports & Rivalries',
    enName: 'Sports & Rivalries',
  },
  {
    id: 'en-estimates',
    name: 'Wild Estimates & Numbers',
    enName: 'Wild Estimates & Numbers',
  },
  {
    id: 'en-inventions',
    name: 'Inventions & Firsts',
    enName: 'Inventions & Firsts',
  },
  {
    id: 'en-visual',
    name: 'Visual Round',
    enName: 'Visual Round',
  },
  {
    id: 'en-guinness',
    name: 'World Records & Oddities',
    enName: 'World Records & Oddities',
  },
  {
    id: 'en-spicy',
    name: 'Spicy, Dating & Late-Night',
    enName: 'Spicy, Dating & Late-Night',
  },
]

export const QUIZ_DECK_EN: QuizDeck = {
  id: 'en-starter',
  locale: 'en',
  title: 'International Pub Quiz Mix',
  topics: QUIZ_TOPICS_EN,
  questions: [
    ...QUIZ_QUESTIONS_EN_A,
    ...QUIZ_QUESTIONS_EN_B,
    ...QUIZ_QUESTIONS_EN_HARD,
  ],
}
