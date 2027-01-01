// ============================================================
// Console sections — the Content Studio's nine pages: name, title and glyph, in order
// ============================================================

import type { Component } from 'solid-js'
import { Calendar, Ear, Flask, Mic, Music, Sparkles, Trophy, } from '@/components/icons'
import type { AdminSection } from '@/stores/ui-store'
import { Mountain, QuestionBubble } from './console-icons'

export interface ConsoleSection {
  id: AdminSection
  /** The page's title. */
  label: string
  /** The name on the side. */
  shortLabel: string
  icon: Component
}

export const CONSOLE_SECTIONS: readonly ConsoleSection[] = [
  {
    id: 'exercises',
    label: 'Vocal Exercises',
    shortLabel: 'Exercises',
    icon: Mic,
  },
  {
    id: 'ascent',
    label: 'The Ascent',
    shortLabel: 'Ascent',
    icon: Mountain,
  },
  {
    id: 'weekly',
    label: 'Weekly Challenges',
    shortLabel: 'Weekly',
    icon: Calendar,
  },
  {
    id: 'achievements',
    label: 'Achievements',
    shortLabel: 'Achievements',
    icon: Trophy,
  },
  {
    id: 'demo-song',
    label: 'Karaoke Demo',
    shortLabel: 'Demo',
    icon: Music,
  },
  {
    id: 'premium-perks',
    label: 'Premium Perks',
    shortLabel: 'Perks',
    icon: Sparkles,
  },
  {
    id: 'lessons',
    label: 'Find Your Pitch Lessons',
    shortLabel: 'Lessons',
    icon: Ear,
  },
  {
    id: 'features',
    label: 'Experimental Features',
    shortLabel: 'Features',
    icon: Flask,
  },
  {
    id: 'games',
    label: 'Party Games',
    shortLabel: 'Party Games',
    icon: QuestionBubble,
  },
]

export const consoleSection = (id: AdminSection): ConsoleSection =>
  CONSOLE_SECTIONS.find((section) => section.id === id) ?? CONSOLE_SECTIONS[0]
