// ============================================================
// The Guitar room's tools, for their tests
// ============================================================
//
// The drum machine and the audio devices' panel as the page hands them their
// state: drums that stand still or play, and devices with or without a name,
// as a phone lists them before it may use the microphone. A riff to show is
// riff-tracker.fixture.ts's, beside the state it is made of.

import { vi } from 'vitest'
import { DrumMachine } from '@/lib/guitar/drum-machine'
import type { AudioDeviceSettingsProps } from './AudioDeviceSettings'

/** The drum machine at rest, or playing. */
export function drumsAt(playing = false): DrumMachine {
  const drums = new DrumMachine()
  vi.spyOn(drums, 'playing', 'get').mockReturnValue(playing)
  return drums
}

/** An input or an output, as the browser lists it: without a name until the
 *  page may use the microphone. */
export const deviceNamed = (
  label: string,
  kind: MediaDeviceKind = 'audioinput',
): MediaDeviceInfo => ({
  deviceId: `${kind} ${label}`,
  groupId: '',
  kind,
  label,
  toJSON: () => ({}),
})

/** The devices' panel with the default input and output chosen. */
export const devicesAt = (
  over: Partial<AudioDeviceSettingsProps> = {},
): AudioDeviceSettingsProps => ({
  inputDeviceId: () => '',
  setInputDevice: () => undefined,
  outputDeviceId: () => '',
  setOutputDevice: () => undefined,
  outputSupported: true,
  getInputLevel: () => 0,
  isMicActive: () => false,
  startMic: () => undefined,
  ...over,
})
