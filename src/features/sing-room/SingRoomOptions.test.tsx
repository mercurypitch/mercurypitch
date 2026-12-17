// ============================================================
// Sing room options: the metronome row names its tempo
// ============================================================
//
// The row's label is built from the tempo, so it is drawn and read back
// whole: the tempo sits in parentheses after the word.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it } from 'vitest'
import { bpm, setBpm } from '@/stores'
import { SingRoomOptions } from './SingRoomOptions'

const none = (): undefined => undefined

describe('SingRoomOptions metronome row', () => {
  const before = bpm()

  afterEach(() => {
    cleanup()
    setBpm(before)
  })

  it('reads "Metronome (96 bpm)" at 96 beats a minute', () => {
    setBpm(96)
    render(() => (
      <SingRoomOptions
        isOpen
        close={none}
        songName={() => 'Scales'}
        onOpenSong={none}
        onChangeKey={none}
        onChangeScale={none}
        onOctaveShift={none}
        speed={() => 1}
        onSpeedChange={none}
        volume={() => 80}
        onVolumeChange={none}
        metronomeEnabled={() => false}
        onMetronomeToggle={none}
        onAutoCalibrate={none}
        micOnArrival={() => false}
        onMicOnArrivalChange={none}
        perNoteBurn={() => false}
        onPerNoteBurnChange={none}
        onSessionSkip={none}
        onSessionEnd={none}
        onOpenExercises={none}
      />
    ))

    const row = screen
      .getByRole('switch', { name: 'Metronome' })
      .closest('label')
    expect(row?.textContent).toBe('Metronome (96 bpm)')
  })
})
