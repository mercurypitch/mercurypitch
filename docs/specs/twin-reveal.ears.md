# The Twin's Reveal: EARS Requirements

> **EARS** = Easy Approach to Requirements Syntax
> Version: 1.0 | Date: 2027-01-01 | Scope: the card that turns from the
> singer's own range to their voice twin, in First Light, the Voice Mirror and
> the phone app's onboarding

---

**Source:** `src/lib/twin-reveal/` (the engine: clock, print, shader, stage,
frame ladder); `src/components/twin-reveal/` (the screen, its words, the loader
and the door each surface puts it behind);
`src/features/onboarding/beats/BeatReveal.tsx` (First Light);
`src/features/mirror/TwinPeek.tsx` (the Voice Mirror, mid-run);
`apps/mercurypitch/src/onboarding/TwinRevealView.tsx` (the app)
**Tests:** `src/lib/twin-reveal/*.test.ts`,
`src/components/twin-reveal/*.test.ts*`,
`src/features/onboarding/FirstLight.reveal.test.tsx`,
`src/features/mirror/TwinPeek.test.tsx`,
`src/features/mirror/MirrorApp.reveal.test.tsx`,
`apps/mercurypitch/src/onboarding/TwinReveal.dom.test.tsx`,
`src/e2e/twin-reveal.spec.ts` (the built page, on a phone and a computer)

EARS keywords: **WHEN** (event), **WHILE** (state), **IF/THEN** (unwanted
behaviour), **WHERE** (optional feature), otherwise ubiquitous ("shall").

Background: the owner chose this reveal from two mockups on 26 December 2026
("The reveal B is the best", "make it identical like that and have good
performance on everywhere"). There is one of it. What the surfaces add is
their own way on, their share, and what stands in for it where it cannot be
shown.

## What is shown

### REQ-TWR-001: One sequence, the mockup's

**WHEN** the twin is due, the card shall turn for 7.6 seconds by the table in
`reveal-clock.ts`: the singer's range draws itself in gold on one side, the
card comes round, and the twin is lit on the other. A card that lands shall
stand still. Verified by `reveal-clock.test.ts`; its pictures were compared
with the mockup's in a browser at eleven moments, on a phone and a computer,
for a high and a low voice.

### REQ-TWR-002: The singer's own range, the voice type's notes

**Ubiquitous:** The golden line, the lit keys and the two note names shall be
the measured range's. The violet bar shall be the twin's voice type's band and
carry its name ("Tenor"), and the notes in common shall be named as that
type's ("24 tenor notes"): the catalogue knows which type a singer is, and
nobody has measured the singer. Verified by `twin-card.test.ts`.

### REQ-TWR-003: At rest, the result in words and the way on

**WHEN** the card rests, the screen shall say who the singer shares how many
notes with, and the range with its width, over one wide button that says what
it does, then the small ones. The heading shall take the keyboard focus, so a
screen reader says the result and Tab goes on to the button; **IF** the focus
is elsewhere on the page **THEN** it shall stay there. Verified by
`TwinRevealDoor.test.tsx`.

### REQ-TWR-004: Any tap brings the end

**WHILE** the card turns, a tap, Space, Enter or Escape shall bring it to its
end in about half a second, turning forward by less than one round, and no
button shall be in reach before that. Verified by `reveal-clock.test.ts`,
`twin-reveal.test.ts` and `TwinRevealDoor.test.tsx`.

### REQ-TWR-005: The card keeps clear

**Ubiquitous:** The resting card shall cover neither a button nor the page's
own bar, from 320 by 568 to 1920 by 1080, upright and on its side. Verified by
`reveal-frame.test.ts`.

## On every device

### REQ-TWR-006: Made ahead, in a quiet moment

**WHEN** the range is known, the card shall be printed while the singer reads
the next instruction and nothing is recorded, its code fetched before that.
The reveal shall be in a file of its own, on no surface's first load.
Verified by `reveal-loader.test.ts`, `BeatVoiceprint.test.tsx` and
`MirrorApp.reveal.test.tsx`.

### REQ-TWR-007: Slow frames cost sharpness first

**IF** frames come too slowly **THEN** the card shall give up pixel density in
two steps, then its reflection, and only then the movement: the flat picture
of its end. A device that draws 30 a second whatever it is given shall keep
its sharpness. Verified by `frame-ladder.test.ts`.

### REQ-TWR-008: The flat picture

**IF** there is no WebGL 2, only a software renderer, or the context is lost
**THEN** the flat picture of the end shall be shown at once, with the same
words and buttons and no "Play it again". Verified by `twin-reveal.test.ts`.

### REQ-TWR-009: Less motion

**WHERE** the system asks for less motion, or a surface does, the end shall be
shown at once. Verified by `twin-reveal.test.ts`.

### REQ-TWR-010: Nobody waits

**IF** the card has not come in 6 seconds, its file is gone, the browser has
no canvas, or the range names no twin **THEN** the surface shall show what it
showed before: `BeatTwin`, the Mirror's panel, or the app's two cards.
Verified by `reveal-loader.test.ts`, `TwinRevealDoor.test.tsx`,
`FirstLight.reveal.test.tsx`, `TwinPeek.test.tsx` and
`TwinReveal.dom.test.tsx`.

### REQ-TWR-011: Given back

**WHEN** the view closes, the textures, the WebGL context and the canvas shall
be given back, after one run as after five. A card nobody took shall go with
the surface that had it printed. Verified by `card-renderer.test.ts`,
`twin-reveal.test.ts` and `reveal-loader.test.ts`.

## The surfaces

### REQ-TWR-012: First Light and the app keep their own row away

**WHILE** the card turns, the bar at the top with its way out shall be away,
and back as it rests. In the app Merc shall say nothing until then, and the
tap in the hand shall come with the landing. A reveal gone back to shall open
on its end. Verified by `FirstLight.reveal.test.tsx` and
`TwinReveal.dom.test.tsx`.

### REQ-TWR-013: The Voice Mirror's is a dialog

**WHILE** the reveal is over the Voice Mirror, it shall be a modal dialog: the
keys stay in it and the page under it does not scroll. After a reload it shall
open on its end and say what the microphone refused. Verified by
`TwinPeek.test.tsx` and `trap-key-handlers.test.ts`.
