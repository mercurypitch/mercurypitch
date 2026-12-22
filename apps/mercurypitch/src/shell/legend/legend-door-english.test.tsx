// ============================================================
// The Legend room's door in English, word for word
// ============================================================
//
// The door read from the top with one running Legend, its board and the past
// ones, and each thing it says in their place: loading, a read that got no
// answer, none open. The Founder's row is held apart: it reads "The Founder"
// whatever writes it. Written before the English moved into messages, and
// left as it was by the move, so a word that read differently after it fails
// here.

import { afterEach, describe, expect, it } from 'vitest'
import type { RenderedShell } from '../render-for-test'
import { BOARD, legendWords, PAST, renderDoor, RUNNING } from './legend.fixture'

let view: RenderedShell | null = null

function show(...args: Parameters<typeof renderDoor>): HTMLElement {
  view = renderDoor(...args)
  return view.container
}

afterEach(() => {
  view?.unmount()
  view = null
})

describe('the door with a Legend open, word for word', () => {
  it('says the Legend, what it asks, the board, the singer and the past ones', () => {
    const door = show({
      running: () => RUNNING,
      board: () => BOARD,
      archive: () => [PAST],
    })

    expect(legendWords(door)).toEqual([
      '3 notes · A3 to C4',
      '[The line: 3 notes · A3 to C4]',
      'Ends in 3 days',
      'Vincero',
      'The last line of the aria, held.',
      'Hear the line',
      'Hear the original',
      '70%',
      'it asks for',
      '88%',
      'the Founder',
      '82%',
      'your best',
      '23 singers have sung this, 8 completed it',
      'The board',
      '1',
      'Ana',
      '95%',
      '[More about Ana]',
      '2',
      'The Founder',
      '88%',
      '3',
      'Luka',
      '80%',
      'You',
      'Your best 82%, in the top 12% of 18',
      'Past Legends',
      'Nessun dorma',
      'Closed',
      'Practice',
      '[How Nessun dorma finished]',
      '1',
      'Iva',
      '91%',
      '[More about Iva]',
      '2',
      'Name withheld',
      '84%',
    ])
  })

  it('writes the Founder’s row as The Founder, and a singer’s with their own name', () => {
    const door = show({ running: () => RUNNING, board: () => BOARD })

    expect(
      [...door.querySelectorAll('.mp-legend-podium__row')].map((row) => [
        row.getAttribute('data-founder'),
        row.textContent,
      ]),
    ).toEqual([
      [null, '1Ana95%'],
      ['on', '2The Founder88%'],
      [null, '3Luka80%'],
    ])
  })

  it('names the button for the line by what a tap does', () => {
    const door = show({ running: () => RUNNING }, true)

    expect(door.querySelector('[data-testid="legend-hear"]')?.textContent).toBe(
      'Stop the line',
    )
  })
})

describe('the door with none to show, word for word', () => {
  it('says it is loading', () => {
    expect(legendWords(show({ reading: () => true }))).toEqual([
      'Loading the Legend',
    ])
  })

  it('says a read got no answer, whole, and offers another', () => {
    const door = show({ unreachable: () => true })

    expect(legendWords(door)).toEqual([
      'Could not load the Legend. Check the connection and try again.',
      'Try again',
    ])
    expect(door.querySelector('strong')?.textContent).toBe(
      'Could not load the Legend.',
    )
  })

  it('says none is open', () => {
    expect(legendWords(show())).toEqual(['No Legend is open right now.'])
  })
})
