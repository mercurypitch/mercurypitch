// ============================================================
// The mic check, held to its English
// ============================================================
//
// Every state of check-states.fixture.tsx and all it says: the sentence on top
// with what to do about it, the list of what changed, and the rest of the
// panel. Written on the code as it was before its words became messages. The
// same states with inputs that have no name are in
// mic-check-nameless-english.test.tsx.

import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/voice-session', () => ({ createVoiceSession: vi.fn() }))
vi.mock('@/lib/mic-lock', async (original) => ({
  ...(await original<object>()),
  micLockStatus: vi.fn(),
  onMicLockChange: vi.fn(),
}))

import { saidIn } from '@/tests/helpers/said-in'
import { describeFormat } from './check-copy'
import type { Said } from './check-said.fixture'
import { AT_REST, read } from './check-said.fixture'
import type { State } from './check-states.fixture'
import { plugIn, STATES, unplug } from './check-states.fixture'

const INVITES = [
  'Check your microphone',
  'Start a check and say something, or sing. You will see what reaches MercuryPitch, which input it came through, and anything that changes while you watch.',
]

const SAYS: Record<State, Said> = {
  'nothing checked yet': {
    verdict: INVITES,
  },
  'no name for any input yet': {
    verdict: INVITES,
    also: [
      'Names appear once you allow the microphone.',
      'Input 1',
      'Input 2',
      'Outputs',
      'Output 1',
      'set to ask',
    ],
  },
  'nothing plugged in, in a browser that says nothing of the permission': {
    verdict: INVITES,
    also: ['No inputs are connected.', 'not reported by this browser'],
  },
  'a webcam is the default': {
    verdict: INVITES,
    also: [
      'A webcam microphone usually sits far from your mouth, so it hears the room more than you.',
    ],
  },
  'a monitor is the default': {
    verdict: INVITES,
    also: [
      'Monitors and TVs rarely have a real microphone, so this input may carry nothing at all.',
    ],
  },
  'a virtual input is the default': {
    verdict: INVITES,
    also: [
      'A virtual input is made by an app (meeting, streaming or voice software) and passes on only what that app sends it, which is often nothing.',
    ],
  },
  "the computer's own sound is the default": {
    verdict: INVITES,
    also: ['This input records what your computer plays, not your voice.'],
  },
  'it opens': {
    verdict: [
      'Opening the microphone',
      'Your browser may ask for permission first.',
    ],
    also: ['Opening…'],
  },
  'the question closed without an answer': {
    verdict: [
      'The microphone prompt closed without an answer',
      'Start again, and choose Allow when your browser asks.',
    ],
    changed: [
      'Microphone access was denied. Allow microphone access in your browser to continue.',
    ],
    also: ['set to ask'],
  },
  'the site is blocked': {
    verdict: [
      'The microphone is blocked for this site',
      "Allow it in your browser's site settings (the icon at the left of the address bar), then start again.",
    ],
    changed: [
      'Microphone access was denied. Allow microphone access in your browser to continue.',
    ],
    also: ['blocked'],
  },
  'another app has it': {
    verdict: [
      'Another app is holding the microphone',
      'The system would not open it. Close recording, meeting and streaming apps, or anything that takes the mic for itself, then try again.',
    ],
    changed: ['The microphone is in use by another app or browser tab.'],
  },
  'there is no microphone': {
    verdict: ['No microphone found', 'No microphone was found.'],
    changed: ['No microphone was found.'],
  },
  'the browser cannot use one': {
    verdict: ['No microphone found', 'This browser cannot use a microphone.'],
    changed: ['This browser cannot use a microphone.'],
  },
  'the browser says why in its own words': {
    verdict: ['The microphone would not open', 'Lautstärke: 0'],
    changed: ['Lautstärke: 0'],
  },
  'another tab has it': {
    verdict: [
      'Another MercuryPitch tab has the microphone',
      'Move it here to check it.',
      'Use it here',
    ],
    changed: [
      'Another Mercury Pitch tab is using your microphone. Use it here instead to move it over.',
    ],
  },
  'another tab has it, for the Ear Lab': {
    verdict: [
      'Another MercuryPitch tab has the microphone',
      'It is in use for Ear Lab. Move it here to check it.',
      'Use it here',
    ],
    changed: [
      'Another Mercury Pitch tab is using your microphone. Use it here instead to move it over.',
    ],
  },
  'another tab keeps it': {
    verdict: [
      'Another MercuryPitch tab has the microphone',
      'Move it here to check it.',
      'Use it here',
    ],
    changed: [
      'The other tab did not answer. Close it, or turn its microphone off there.',
      'Another Mercury Pitch tab is using your microphone. Use it here instead to move it over.',
    ],
  },
  'a headset at call quality, and every other kind beside it': {
    verdict: [
      'Your system switched its default to Scarlett 4i4 USB',
      'MercuryPitch is still hearing AirPods Pro. Listen to Scarlett 4i4 USB instead, or make AirPods Pro the default again in your sound settings.',
      'Listen to the new default',
    ],
    changed: ['Listening on AirPods Pro'],
    also: [
      'Bluetooth headsets drop into a low-quality call mode while their microphone is open, which makes pitch noisier. A wired or built-in mic hears more.',
      'Default for calls',
      'Outputs',
      'Genelec',
      'Output 2',
      '16 kHz · mono · echo cancellation, noise suppression, automatic gain on',
      'The browser is processing this input (echo cancellation, noise suppression, automatic gain), which smooths a voice for calls and blurs its pitch.',
      'This input runs at call quality. A Bluetooth headset does that while its microphone is open.',
    ],
  },
  'two channels at 44.1 kHz': {
    verdict: [
      'Listening on Scarlett 4i4 USB',
      'Say something, or sing a note.',
    ],
    changed: ['Listening on Scarlett 4i4 USB'],
    also: ['44.1 kHz · stereo · no processing'],
  },
  'more channels than two': {
    verdict: [
      'Listening on Scarlett 4i4 USB',
      'Say something, or sing a note.',
    ],
    changed: ['Listening on Scarlett 4i4 USB'],
    also: [
      '48 kHz · 4 channels · noise suppression on',
      'The browser is processing this input (noise suppression), which smooths a voice for calls and blurs its pitch.',
    ],
  },
  'a voice is heard': {
    verdict: [
      'We hear you on Scarlett 4i4 USB',
      'Now hold a note, and watch it land on its key.',
    ],
    changed: ['Heard you on Scarlett 4i4 USB', 'Listening on Scarlett 4i4 USB'],
  },
  'a note in tune': {
    verdict: [
      'Hearing you sing on Scarlett 4i4 USB',
      'Each note you hold lands on its key.',
    ],
    changed: ['Heard you on Scarlett 4i4 USB', 'Listening on Scarlett 4i4 USB'],
    also: ['A4', 'in tune440.0 Hz'],
  },
  'a note sharp': {
    verdict: [
      'Hearing you sing on Scarlett 4i4 USB',
      'Each note you hold lands on its key.',
    ],
    changed: ['Heard you on Scarlett 4i4 USB', 'Listening on Scarlett 4i4 USB'],
    also: ['A4', '24 cents sharp446.2 Hz'],
  },
  'a note flat': {
    verdict: [
      'Hearing you sing on Scarlett 4i4 USB',
      'Each note you hold lands on its key.',
    ],
    changed: ['Heard you on Scarlett 4i4 USB', 'Listening on Scarlett 4i4 USB'],
    also: ['A4', '31 cents flat432.2 Hz'],
  },
  'six seconds of a quiet room': {
    verdict: [
      'Nothing is reaching us from Scarlett 4i4 USB',
      'Six seconds without a sound. Check that this is the input you are singing into, that it is not muted, and that its gain is up.',
      'Reopen the microphone',
    ],
    changed: [
      'Nothing has reached us from Scarlett 4i4 USB',
      'Listening on Scarlett 4i4 USB',
    ],
  },
  'nothing comes, and then something does': {
    verdict: [
      'We hear you on Scarlett 4i4 USB',
      'Now hold a note, and watch it land on its key.',
    ],
    changed: [
      'Sound is coming from Scarlett 4i4 USB again',
      'Heard you on Scarlett 4i4 USB',
      'Scarlett 4i4 USB went completely silent',
      'Listening on Scarlett 4i4 USB',
    ],
  },
  'nothing at all comes': {
    verdict: [
      'Scarlett 4i4 USB is sending pure silence',
      'Not a quiet room: nothing at all. It is muted in your system or on the device, or another app has taken exclusive control of it.',
      'Reopen the microphone',
    ],
    changed: [
      'Scarlett 4i4 USB went completely silent',
      'Listening on Scarlett 4i4 USB',
    ],
  },
  'the system pauses it': {
    verdict: [
      'Your system paused Scarlett 4i4 USB',
      'It is still connected, but nothing comes through: a call, another app or a system mute has it. It comes back by itself when that lets go.',
    ],
    changed: [
      'Your system paused Scarlett 4i4 USB',
      'Listening on Scarlett 4i4 USB',
    ],
  },
  'the system gives it back': {
    verdict: [
      'Listening on Scarlett 4i4 USB',
      'Say something, or sing a note.',
    ],
    changed: [
      'Scarlett 4i4 USB is coming through again',
      'Your system paused Scarlett 4i4 USB',
      'Listening on Scarlett 4i4 USB',
    ],
  },
  'it stops by itself': {
    verdict: [
      'Scarlett 4i4 USB went away',
      'It was unplugged or switched off, or the system took it back. Pick another input below, or plug it back in and restart.',
      'Reopen the microphone',
    ],
    changed: [
      'Scarlett 4i4 USB stopped: unplugged, off or taken back',
      'Listening on Scarlett 4i4 USB',
    ],
  },
  'the permission is taken back': {
    verdict: [
      'Microphone permission was turned off',
      "Allow it again in your browser's site settings, then restart the check.",
      'Reopen the microphone',
    ],
    changed: [
      'Microphone permission is now blocked',
      'Listening on Scarlett 4i4 USB',
    ],
    also: ['blocked'],
  },
  'the permission is to be asked for again, and given': {
    verdict: INVITES,
    changed: [
      'Microphone permission is now allowed',
      'Microphone permission is now set to ask',
    ],
  },
  'a call interrupts the sound': {
    verdict: [
      'Audio was interrupted',
      'A call or another app interrupted audio on this device. Restart the check once it is over.',
      'Reopen the microphone',
    ],
    changed: [
      'A call or another app interrupted audio',
      'Listening on Scarlett 4i4 USB',
    ],
  },
  'another tab takes it': {
    verdict: [
      'Another MercuryPitch tab took the microphone',
      'Start the check again to bring it back here.',
    ],
    changed: [
      'Another MercuryPitch tab took the microphone',
      'Listening on Scarlett 4i4 USB',
    ],
  },
  'another tab takes it, for the Ear Lab': {
    verdict: [
      'Another MercuryPitch tab took the microphone',
      'It is in use for Ear Lab. Start the check again to bring it back here.',
    ],
    changed: [
      'Another MercuryPitch tab took the microphone',
      'Listening on Scarlett 4i4 USB',
    ],
  },
  'something here lets it go': {
    verdict: [
      'The microphone was closed',
      'Something in MercuryPitch let go of it while the check was running. Start again to reopen it.',
    ],
    changed: [
      'The microphone was closed under the check',
      'Listening on Scarlett 4i4 USB',
    ],
  },
  'it goes away': {
    verdict: [
      'The microphone went away',
      'It was unplugged or switched off, or the system took it back. Plug it back in or pick another input, then start again.',
    ],
    changed: ['The microphone went away', 'Listening on Scarlett 4i4 USB'],
  },
  'another input becomes the default': {
    verdict: [
      'Your system switched its default to Realtek',
      'MercuryPitch is still hearing Scarlett 4i4 USB. Listen to Realtek instead, or make Scarlett 4i4 USB the default again in your sound settings.',
      'Listen to the new default',
    ],
    changed: [
      'System default moved from Scarlett 4i4 USB to Realtek',
      'Listening on Scarlett 4i4 USB',
    ],
  },
  'an input comes, and the calls go to it': {
    verdict: INVITES,
    changed: [
      'Jabra Evolve Headset is now the default for calls',
      'Jabra Evolve Headset connected',
    ],
    also: ['Default for calls'],
  },
  'the one being heard is pulled out': {
    verdict: ['Listening on this input', 'Say something, or sing a note.'],
    changed: [
      'System default moved from Scarlett 4i4 USB to Realtek',
      'Scarlett 4i4 USB disconnected',
      'Listening on Scarlett 4i4 USB',
    ],
  },
  'two inputs come, where only the one for calls was listed': {
    verdict: INVITES,
    changed: [
      'Scarlett 4i4 USB is now the system default',
      'Realtek connected',
      'Scarlett 4i4 USB connected',
    ],
  },
  'over to another input': {
    verdict: ['Listening on Realtek', 'Say something, or sing a note.'],
    changed: ['Switched to Realtek', 'Listening on Scarlett 4i4 USB'],
    also: [
      "MercuryPitch is using Realtek until you reload. To keep it, make it the default input in your system's sound settings.",
      'Use the system default',
    ],
  },
  'over to another input, and no sound from it': {
    verdict: ['Listening on Realtek', 'Say something, or sing a note.'],
    changed: [
      'Realtek opened, but sent no sound at all',
      'Switched to Realtek',
      'Listening on Scarlett 4i4 USB',
    ],
    also: [
      "MercuryPitch is using Realtek until you reload. To keep it, make it the default input in your system's sound settings.",
      'Use the system default',
    ],
  },
  'over to another input, which does not open': {
    verdict: [
      'Listening on Scarlett 4i4 USB',
      'Say something, or sing a note.',
    ],
    changed: [
      'Realtek would not open, so MercuryPitch went back to the system default, Scarlett 4i4 USB',
      'Listening on Scarlett 4i4 USB',
    ],
  },
  'back to the default': {
    verdict: [
      'Listening on Scarlett 4i4 USB',
      'Say something, or sing a note.',
    ],
    changed: [
      'Back on the system default, Scarlett 4i4 USB',
      'Listening on Realtek',
    ],
  },
  'every other feature here holds it too': {
    verdict: [
      'Listening on Scarlett 4i4 USB',
      'Say something, or sing a note.',
    ],
    changed: [
      'Another part of MercuryPitch started using the microphone',
      'Ear home drill started using the microphone',
      'First Light started using the microphone',
      'Glass started using the microphone',
      'Voice Mirror started using the microphone',
      'Hear Yourself started using the microphone',
      'Guitar started using the microphone',
      'The latency check started using the microphone',
    ],
    also: [
      "Switching inputs now would cut off Studio, Studio's Inputs view, Singing practice, The singing stage, Karaoke, Voice control, Your routine, between exercises, The latency check, Guitar, Hear Yourself, Voice Mirror, Glass, First Light, Ear home drill, Another part of MercuryPitch. Stop it there first.",
      "Studio, Studio's Inputs view, Singing practice, The singing stage, Karaoke, Voice control, Your routine, between exercises, The latency check, Guitar, Hear Yourself, Voice Mirror, Glass, First Light, Ear home drill, Another part of MercuryPitch",
    ],
  },
  'and lets go of it': {
    verdict: [
      'Listening on Scarlett 4i4 USB',
      'Say something, or sing a note.',
    ],
    changed: [
      'Studio let go of the microphone',
      'Studio started using the microphone',
      'Karaoke started using the microphone',
      'Listening on Scarlett 4i4 USB',
    ],
    also: [
      'Switching inputs now would cut off Karaoke. Stop it there first.',
      'Karaoke',
    ],
  },
}

/** A time as the browser writes it, in the way of the person's own system. */
const clock = (...at: [hours: number, minutes: number, seconds: number]) =>
  new Date(2026, 4, 8, ...at).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })

describe('the mic check', () => {
  afterEach(unplug)

  it('says all of this before a check', async () => {
    plugIn()
    expect(saidIn(await STATES['nothing checked yet']())).toEqual([
      'Start mic check',
      ...INVITES,
      ...AT_REST.slice(1),
    ])
  })

  it('says all of this as it listens, with every kind of input in the list', async () => {
    plugIn()
    const state = 'a headset at call quality, and every other kind beside it'
    expect(saidIn(await STATES[state]())).toEqual([
      ...SAYS[state].verdict,
      'name: Microphone input level',
      'Stop',
      'Inputs',
      'Scarlett 4i4 USB',
      'System default',
      'USB',
      'Listen',
      'AirPods Pro',
      'Listening',
      'Bluetooth',
      'Bluetooth headsets drop into a low-quality call mode while their microphone is open, which makes pitch noisier. A wired or built-in mic hears more.',
      'Logitech BRIO',
      'Webcam',
      'Listen',
      'Jabra Evolve Headset',
      'Default for calls',
      'Headset',
      'Listen',
      'LG HDMI',
      'Display',
      'Listen',
      'Krisp',
      'Virtual',
      'Listen',
      'Stereo Mix',
      'Loopback',
      'Listen',
      'Realtek',
      'Built-in',
      'Listen',
      'Line 6',
      'Listen',
      'Outputs',
      'Genelec',
      'System default',
      'Output 2',
      'What we know',
      'Permission',
      'allowed',
      'Hearing',
      'AirPods Pro',
      'Format',
      '16 kHz · mono · echo cancellation, noise suppression, automatic gain on',
      'Also using it here',
      'Nothing else in this tab',
      'The browser is processing this input (echo cancellation, noise suppression, automatic gain), which smooths a voice for calls and blurs its pitch.',
      'This input runs at call quality. A Bluetooth headset does that while its microphone is open.',
      'A browser cannot see other apps. When one takes the microphone, it shows up here as a paused input, pure silence or a device that went away.',
      'What changed',
      clock(12, 0, 0),
      'Listening on AirPods Pro',
    ])
  })

  it.each(Object.keys(SAYS) as State[])('says this: %s', async (state) => {
    plugIn()
    expect(read(await STATES[state]())).toEqual({
      changed: [],
      also: [],
      ...SAYS[state],
    })
  })

  it("writes the time of a change as the person's system does", async () => {
    plugIn()
    const panel = await STATES['nothing comes, and then something does']()
    expect(
      [...panel.querySelectorAll('time')].map((time) => time.textContent),
    ).toEqual([
      clock(12, 0, 2),
      clock(12, 0, 2),
      clock(12, 0, 1),
      clock(12, 0, 0),
    ])
  })
})

describe('the format of an input', () => {
  it.each<[MediaTrackSettings, string]>([
    [{ echoCancellation: true }, 'echo cancellation on'],
    [{ autoGainControl: true }, 'automatic gain on'],
    [
      { echoCancellation: true, noiseSuppression: true },
      'echo cancellation, noise suppression on',
    ],
    [
      { sampleRate: 22_050, channelCount: 1 },
      '22.1 kHz · mono · no processing',
    ],
    [{ sampleRate: 0, channelCount: 0 }, 'no processing'],
  ])('says %j', (settings, written) => {
    expect(describeFormat(settings)).toBe(written)
  })
})
