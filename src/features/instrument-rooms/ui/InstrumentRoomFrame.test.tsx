// The frame says which kind of picture it is drawn over, dark or in daylight:
// the ground under the door's words is counted from it (door-words.css.test).
import { cleanup, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it } from 'vitest'
import { TAB_GUITAR } from '@/features/tabs/constants'
import { backgroundSurfaceController } from '@/lib/backgrounds/background-surface'
import { createInstrumentRoom } from '../instrument-room'
import { InstrumentRoomFrame } from './InstrumentRoomFrame'

/** The Guitar room at its door, with nothing in it. */
function EmptyRoom() {
  const room = createInstrumentRoom({
    room: 'guitar',
    lease: null,
    bundled: [],
    choiceOf: () => ({ askedOf: [], heard: [] }),
    laneOf: () => '',
    createMarker: () => null,
    asks: () => false,
  })
  return (
    <InstrumentRoomFrame
      kind="guitar"
      tab={TAB_GUITAR}
      room={room}
      words={() => ({
        promise: 'Open a tab',
        reads: null,
        opens: '',
        filesHint: '',
        unmarked: '',
      })}
      isOurs={() => true}
      partOf={() => ''}
      partsOf={() => []}
      handsOf={() => null}
    >
      <div />
    </InstrumentRoomFrame>
  )
}

afterEach(() => {
  cleanup()
  localStorage.clear()
})

describe('the frame of a room', () => {
  it('says how bright its picture is, as the picture is changed', () => {
    render(() => <EmptyRoom />)
    const treatment = (): string | null =>
      screen.getByTestId('guitar-room').getAttribute('data-room-treatment')
    const pictures = backgroundSurfaceController('guitar')
    expect(treatment()).toBe('dark')
    expect(pictures.select('daylight-loft')).toBe(true)
    expect(treatment()).toBe('light')
    expect(pictures.select('velvet-rehearsal')).toBe(true)
    expect(treatment()).toBe('dark')
  })
})
