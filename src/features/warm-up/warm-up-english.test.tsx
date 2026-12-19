// ============================================================
// The Warm-up path's English, pinned before it moves into messages
// ============================================================
//
// What the path builds from a stop's name and its result, held to its
// exact English where no other test holds it: what a screen reader hears
// at the end ("Warmed up, 5 of 5 today") and each stop as it hears it once
// the run has ended, the song's included. These cases were written before
// the words moved into their messages modules and stay as they are through
// the move, so the move is seen to change no word. path-view.test.ts and
// WarmUpPath.test.tsx hold the rest: the chip, the cards, Next, Skip's
// name and the countdown.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { pinnedSource } from './path-source'
import type { StopMark, WarmUpDay } from './routine'
import { freshDay } from './routine'
import { OWNER_ROUTINE, WEB_ROUTINE } from './warm-up-plan'
import type { LastMove } from './warm-up-store'
import { WarmUpPath } from './WarmUpPath'

vi.mock('@/lib/haptics', () => ({
  haptics: { tapLight: vi.fn(), tapMedium: vi.fn(), success: vi.fn() },
}))

vi.mock('@/components/room-kit/MercView', () => ({
  MERC_FEET: 0.81,
  MercView: () => document.createElement('div'),
}))

afterEach(() => {
  cleanup()
  document.body.innerHTML = ''
})

const done = (line: string): StopMark => ({ state: 'done', line })
const SKIPPED: StopMark = { state: 'skipped' }
const WAITING: StopMark = { state: 'waiting' }

/** A day of the owner's routine (five rooms, then the song) with these marks. */
function dayWith(marks: readonly StopMark[], plan = OWNER_ROUTINE): WarmUpDay {
  return { ...freshDay(plan, '2026-10-19', 0), marks, warmedUp: true }
}

/** The path, still, on a run pinned as it is handed in. */
function mount(day: WarmUpDay, last: LastMove | null): void {
  render(() => (
    <WarmUpPath
      source={pinnedSource({ day, last, canStart: true })}
      onOpenRoom={() => undefined}
      onDone={() => undefined}
      onSong={() => undefined}
      still
    />
  ))
}

const heard = (): string | null =>
  document.querySelector('[role="status"][aria-live="polite"]')?.textContent ??
  null

const stopsHeard = (): (string | null)[] =>
  screen
    .getAllByTestId(/^warm-up-stop-\d+$/u)
    .map((stop) => stop.getAttribute('aria-label'))

describe('the end', () => {
  it('is heard as "Warmed up" and the rooms done today', () => {
    mount(
      dayWith([
        done('86% lit'),
        done('92% lit'),
        done('12.6 s'),
        done('8 of 9 on pitch'),
        done('2 of 2 on the note'),
        WAITING,
      ]),
      { index: 4, state: 'done' },
    )

    expect(heard()).toBe('Warmed up, 5 of 5 today')
    expect(stopsHeard()).toEqual([
      'Lip roll, done, 86% lit',
      'Ng slides, done, 92% lit',
      'Long note, done, 12.6 s',
      'Echo, done, 8 of 9 on pitch',
      'First note, done, 2 of 2 on the note',
      'Your song, done',
    ])
  })

  it('counts only the rooms sung, and says each skipped one', () => {
    mount(
      dayWith([done('86% lit'), SKIPPED, SKIPPED, SKIPPED, SKIPPED, WAITING]),
      { index: 4, state: 'skipped' },
    )

    expect(heard()).toBe('Warmed up, 1 of 5 today')
    expect(stopsHeard()).toEqual([
      'Lip roll, done, 86% lit',
      'Ng slides, skipped',
      'Long note, skipped',
      'Echo, skipped',
      'First note, skipped',
      'Your song, done',
    ])
  })

  it("is the web's four rooms on the web's routine", () => {
    mount(
      dayWith(
        [
          done('86% lit'),
          done('92% lit'),
          SKIPPED,
          done('8 of 9 on pitch'),
          WAITING,
        ],
        WEB_ROUTINE,
      ),
      { index: 3, state: 'done' },
    )

    expect(heard()).toBe('Warmed up, 3 of 4 today')
  })
})
