// ============================================================
// The switch between lanes and notation in English, word for word
// ============================================================
//
// The bar over the Sing and Piano rooms' stage on a computer and on a phone
// held sideways: what the view in use is, and the two views to choose from,
// with their tips. Written before the English moved into messages, and left
// as it was by the move.

import { render } from '@solidjs/testing-library'
import { expect, it } from 'vitest'
import { saidIn } from '@/tests/helpers/said-in'
import { PracticeViewToolbar } from './PracticeViewToolbar'

const said = (sheet: boolean): string[] =>
  saidIn(
    render(() => (
      <PracticeViewToolbar
        context="The room"
        sheetActive={() => sheet}
        onViewChange={() => undefined}
      />
    )).container,
  )

it('says what the view in use is, and names the two', () => {
  const views = [
    'name: Visualization view',
    'tip: Show the scrolling melody guide',
    'Melody',
    'tip: Show standard music notation',
    'Notation',
  ]

  expect([said(false), said(true)]).toEqual([
    ['The room', 'Live pitch lanes and timing feedback', ...views],
    ['The room', 'Readable score, synced to the playhead', ...views],
  ])
})
