# Pop-free audio start/stop/seek (MANDATORY for anything audible)

Users run this app into PAs and big speakers. A bare `HTMLAudioElement`
`play()` / `pause()` / `currentTime = x`, or an un-enveloped
`AudioBufferSourceNode.start()/stop()`, creates a full-scale waveform
discontinuity — an extremely loud pop. This has been fixed repeatedly;
never reintroduce it.

## The rule

Every audible start, stop, pause, and seek goes through a Web Audio
`GainNode` envelope. Never rely on `HTMLMediaElement.volume` (not
sample-accurate) and never start/stop the transport at non-zero gain.

**SHAPE matters as much as length.** Loudness is logarithmic: a linear
ramp packs most of its perceived change into its last milliseconds, so at
a silence↔music boundary even a 50 ms linear fade reads as a "squeezed"
pop (user-confirmed on a PA, 2026-07-30). Short LINEAR dips are fine only
inside continuous material (seeks), where the program masks them.

House envelope constants (`ENVELOPE_DEFAULTS` in
`src/lib/preview-player.ts` — configurable per player):

| Transition                                           | Shape                                                                                                                                                       | Length              |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- |
| start / resume                                       | `exponentialRampToValueAtTime(1)` from the 0.0001 floor (`openEnvelope`)                                                                                    | 90 ms               |
| Studio run start                                     | raised cosine (sin²) in 64 linear segments from 0 (`openRunEnvelope`, studio/playback/run.ts)                                                               | 10 ms               |
| pause / stop                                         | `setTargetAtTime(0, now + PRESS_LEAD_SECS, len/5)`, **then** stop the transport once the audio clock is past it (`closeEnvelope`: the same decay, from now) | 180 ms, 240 in all  |
| seek while playing                                   | linear dip to 0 from `now + PRESS_LEAD_SECS`, wait for the audio clock to pass it → move position → start again (`dipEnvelope`: a dip from now)             | 15 ms, then a start |
| other source while one is heard, or leaving the page | the same dip and wait, or the release → swap, or let the graph go                                                                                           | 15 ms, or 180 ms    |
| level while playing (mute, solo, fader)              | `setTargetAtTime(level, now + PRESS_LEAD_SECS, 0.01)` (`moveGain`, stem-mixer/stem-gain.ts), never `gain.value =`                                           | about 50 ms         |
| one window of a stem to the next                     | the two overlap, one going out in a straight line as the other comes in (`SEAM_SECONDS`)                                                                    | 8 ms                |

Studio's run start is shorter by maff's decision (2026-10-29): the 90 ms
exponential reached -40 dB only 45 ms in, holding every Play back. Measured
offline in Chromium on a full-scale 41 to 110 Hz sine opened at its peak,
the 10 ms raised cosine leaves -74 dBFS above 1 kHz, against -52 to -60 for
the 90 ms exponential, -51 for a 10 ms linear ramp and -47 for 10 ms equal
power (both have a corner at full slope). The shape, not the length, decides
the click: sin² starts and ends flat.

**A fade in the code is not yet a fade in the ear.** Six ways the documented
shapes still clicked, all measured on the output (25 Dec 2026):

- **"Now" is already past when it is heard.** Firefox hands changes over only when
  the press's task is done, and what is past of a fade comes as one jump: 31 of 51
  plays, pauses, seeks, stops and loop turns clicked. In Chromium a late fade still
  starts from silence, but the audio thread can take its next buffer in the middle
  of a press: in 8 of 129 starts the two stems set off up to 10.7 ms apart. Make
  all that a press does due at
  `currentTime + PRESS_LEAD_SECS` (`src/lib/audio-press-lead.ts`), sources and
  gains at the same moment, count the song's place from there, ask a loop to
  turn that much sooner, and leave drawing to the next frame.
- **A source has its samples when it has its buffer.** Firefox takes them over
  as `source.buffer` is set, and a write to the buffer after that is not heard.
- **Read `gain.value` before `cancelScheduledValues`.** In Firefox the cancel
  takes the running ramp, or a level written at the same moment, away with it:
  a first preview opened at full level. Best is to do neither:
  `setTargetAtTime` goes on from wherever the gain is, and a ramp still coming
  in is waited for. The preview player and the key graph keep what a gain was
  last told instead of asking it.
- **A timer is not the audio clock.** That clock moves a hardware buffer at a
  time (10.7 ms on a desktop), so a jump 20 ms after a 15 ms dip was asked for
  could land in the middle of it. Wait until `currentTime` has passed the end.
- **Buffer sources butted together are not gapless.** Browsers round them to
  whole samples, and one missing sample is a click. Overlap them.
- **A new gain stands at 1 until its first event.** `setValueAtTime(0, at)`
  beside `source.start(at)` can land one frame behind it, and one sample gets by
  at full level (twice in one recording of the phone app's build). Write
  `gain.value = 0` first.

**Of two quick presses, the later schedule wins.** A pause during a swell closes
only once it is open. A play 20 ms after it was due before that close, was shut
by it and stayed silent while the player said it played. Remember a close that is
still to come, and open after it.

`PlayedGain` (`src/tests/helpers/played-gain.ts`) plays a schedule in a test and
says how loud the gain is at any moment, heard at once or late. Assert on that,
not on the calls, and press in seeded random rows (`seeded.ts`): pairs of presses
found none of the silences, rows of three did.

Order matters: open the envelope only after playback is running; close it
fully before pausing/stopping. A `play()` racing a fade-out must cancel
the queued pause. `openEnvelope`/`closeEnvelope`/`dipEnvelope` are
exported for surfaces that own their audio graph (OfflinePitchCanvas
uses them).

## Use the existing implementations

- **One-shot element playback** (stem previews, auditioning a file):
  `createPreviewPlayer()` in `src/lib/preview-player.ts` — envelope,
  seek-dip, race handling and a no-Web-Audio fallback (jsdom) built in.
  Its contract is locked by `src/tests/preview-player.test.ts`.
- **Multi-track buffer playback**: the stem-mixer transport
  (`useStemMixerAudioController` — `createSources` ramps in,
  `disconnectSources` ramps out with `FADE_OUT_MS`). New tracks MUST get
  their nodes stored back on the track (label-keyed), or they become
  unstoppable and layer on every play.
- **Synth voices**: ADSR scheduling in `audio-engine.ts`
  (`_scheduleSustainEnvelope`) and `tone-player.ts`.
- **The jam room's backing track**: `createJamSongTransport()` in
  `src/lib/jam/jam-song-transport.ts`. Same envelope rules over the
  stage's one `<audio>` element, plus the stop-is-a-rewind-then-a-pause
  case: the pause must NOT cancel a seek that is still dipping, or the
  song comes back from the middle next time.
- **The jam guide vocal**: `jam-guide-player.ts` cross-fades every
  restart (15 ms) and stop (40 ms). A buffer source cannot be seeked, so
  the follow effect replaces the source whenever the guide drifts 120 ms
  — splicing two waveforms at full scale made that a click track.

## The trap on the way out of it

A `MediaElementAudioSourceNode` **permanently** diverts an element's
output into the graph; it cannot be detached. Attaching to a context that
is suspended, or that never resumes, turns the pop into total silence —
strictly worse. Build the graph only against a context whose `state` is
already `'running'`, and keep the bare-element path as the fallback.
`createJamSongTransport` attaches lazily on the first such play for
exactly this reason.

## Review checklist for new audio code

1. `grep new Audio(` / `createBufferSource` — does every audible path have
   a gain envelope between source and destination?
2. Does anything call `pause()`/`stop()` without a preceding ramp-to-zero?
3. Does seek jump `currentTime` while signal is flowing?
4. Rapid toggle (play→pause→play) — does the pending pause get cancelled?
