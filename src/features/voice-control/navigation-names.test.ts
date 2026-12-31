// Voice commands name the tabs in English, whatever the page's language: the recognizer hears English, and what a command answers is read beside the English phrase that called it.
import { describe, expect, it, vi } from 'vitest'
import { setAppLocale } from '@/lib/i18n/locale'
import { createLeaveForStudioVoiceCommands, createNavigationVoiceCommands, } from './navigation-commands'
import { TAB_SPOKEN_NAMES } from './room-navigation-commands'
import type { VoiceCommand } from './types'

vi.mock('@/stores/uvr-store', () => ({
  getAllUvrSessionsReactive: () => [],
}))
vi.mock('@/stores/karaoke-playlist-store', () => ({
  getPlaylistsReactive: () => [],
  isPlaylistActive: () => false,
  jumpTo: vi.fn(),
  queue: () => [],
  startPlaylist: vi.fn(),
}))

/** Each command that goes to a tab: its line in the list of commands, and what
 *  it answers. */
const saidBy = (commands: VoiceCommand[]): string[] =>
  commands
    .filter((command) => command.label.startsWith('Go to '))
    .map((command) => {
      const answer = command.run({})
      return `${command.label} | ${String(answer)}`
    })

const TO_A_TAB = [
  'Home',
  'Path',
  'Singing',
  'Karaoke',
  'Piano',
  'Guitar',
  'Compose',
  'Exercises',
  'Challenges',
  'Jam',
  'Analysis',
  'Settings',
  'Community',
  'Leaderboard',
]

const twice = (name: string): string => `Go to ${name} | Go to ${name}`

describe.each(['en', 'en-XA'] as const)('spoken names in %s', (locale) => {
  it('are English on the way to a tab', () => {
    setAppLocale(locale)
    const commands = createNavigationVoiceCommands({
      isNarrow: () => false,
      navigateToTab: () => undefined,
      leaveForPage: () => undefined,
    })
    expect(saidBy(commands).sort()).toEqual(TO_A_TAB.map(twice).sort())
    expect(TAB_SPOKEN_NAMES).toHaveLength(TO_A_TAB.length)
  })

  it('are English on the way out of a room', () => {
    setAppLocale(locale)
    const commands = createLeaveForStudioVoiceCommands({
      leaveForPage: () => undefined,
    })
    expect(saidBy(commands)).toEqual(
      [
        'Home',
        'Singing',
        'Karaoke',
        'Piano',
        'Guitar',
        'Exercises',
        'Challenges',
        'Settings',
      ].map(twice),
    )
  })
})
