// ── The audio devices' lists: the one in use, and what a list is for ─

import { cleanup, render, screen, waitFor } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { AudioDeviceSettings } from './AudioDeviceSettings'
import { deviceNamed, devicesAt } from './guitar-tools.fixture'

const env = vi.hoisted(() => ({
  inputs: [] as MediaDeviceInfo[],
  outputs: [] as MediaDeviceInfo[],
}))

vi.mock('@/lib/mic-manager', () => ({
  listAudioInputs: () => Promise.resolve([...env.inputs]),
  listAudioOutputs: () => Promise.resolve([...env.outputs]),
}))

/** What the browser says as a device is plugged in. */
const plugged = new EventTarget()

const AXE = deviceNamed('Axe I/O')
const WEBCAM = deviceNamed('Webcam')
const SPEAKERS = deviceNamed('Speakers', 'audiooutput')

beforeEach(() => {
  env.inputs = [WEBCAM, AXE]
  env.outputs = [SPEAKERS]
  vi.stubGlobal('navigator', { ...navigator, mediaDevices: plugged })
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

const list = (name: string) =>
  screen.getByRole<HTMLSelectElement>('combobox', { name })

const chosen = (name: string) => list(name).selectedOptions[0]?.textContent

/** Waits until a list has this many entries. */
const listed = (name: string, count: number) =>
  waitFor(() => expect(list(name).options).toHaveLength(count))

it('names each list by the word beside it', async () => {
  render(() => <AudioDeviceSettings {...devicesAt()} />)
  await listed('Input', 3)

  expect([chosen('Input'), chosen('Output')]).toEqual([
    'System default',
    'System default',
  ])
})

it('shows the devices in use, though they are listed after the list is drawn', async () => {
  render(() => (
    <AudioDeviceSettings
      {...devicesAt({
        inputDeviceId: () => AXE.deviceId,
        outputDeviceId: () => SPEAKERS.deviceId,
      })}
    />
  ))
  await listed('Input', 3)

  expect([chosen('Input'), chosen('Output')]).toEqual(['Axe I/O', 'Speakers'])
})

it('goes on showing it as another device is plugged in', async () => {
  const [input, setInput] = createSignal('')
  render(() => (
    <AudioDeviceSettings
      {...devicesAt({ inputDeviceId: input, setInputDevice: setInput })}
    />
  ))
  await listed('Input', 3)
  setInput(AXE.deviceId)
  env.inputs = [WEBCAM, deviceNamed('Headset'), AXE]
  plugged.dispatchEvent(new Event('devicechange'))
  await listed('Input', 4)

  expect(chosen('Input')).toBe('Axe I/O')
})
