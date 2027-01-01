# The Twin's Reveal: EARS Requirements

> **EARS** = Easy Approach to Requirements Syntax
> Version: 1.2 | Date: 2027-01-01 | Scope: the card that turns from the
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
`src/lib/optional-load.test.ts`,
`apps/mercurypitch/src/onboarding/TwinReveal.dom.test.tsx`,
`apps/mercurypitch/src/onboarding/NativeOnboarding.reveal.dom.test.tsx`,
`src/e2e/twin-reveal.spec.ts` (the built page, on a phone, upright and on its
side, and on a computer)

EARS keywords: **WHEN** (event), **WHILE** (state), **IF/THEN** (unwanted
behaviour), **WHERE** (optional feature), otherwise ubiquitous ("shall").

Background: the owner chose this reveal from two mockups on 26 December 2026
("The reveal B is the best", "make it identical like that and have good
performance on everywhere"). There is one of it. What the surfaces add is
their own way on, their share, and what stands in for it where it cannot be
shown.

Decided on 1 January 2027: the heading stays the mockup's, "You and ... share
24 tenor notes". Nobody has measured the singer, so the notes are named as the
voice type's (REQ-TWR-002). One line is not the mockup's (REQ-TWR-014).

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
it does, then the small ones. The heading shall take the keyboard focus once it
is in view, so a screen reader says the result and Tab goes on to the button;
**IF** the focus is elsewhere on the page **THEN** it shall stay there. A word
on a share or a copied link shall be read out and go again after five seconds;
what the microphone refused shall stay. Verified by `TwinRevealDoor.test.tsx`
and `TwinPeek.test.tsx`.

### REQ-TWR-004: Any tap brings the end

**WHILE** the card turns, a tap, Space, Enter or Escape shall bring it to its
end in about half a second, turning forward by less than one round, and no
button shall be in reach before that. **WHILE** the card is still on its way,
the same shall have it open on its end. Verified by `reveal-clock.test.ts`,
`twin-reveal.test.ts` and `TwinRevealDoor.test.tsx`.

### REQ-TWR-005: The card keeps clear

**Ubiquitous:** The resting card shall cover neither a button nor the page's
own bar, from 320 by 568 to 1920 by 1080, upright and on its side. Card and
buttons shall keep off a phone's home bar and off the cookie banner, also when
it comes or goes.

**WHERE** the stage is wide and lower than 500 px (a phone on its side), card
and words shall stand as one group in its middle, off a camera at the side, and
the words shall have all the width that the card leaves. The less height the
page's bar, the home bar or the cookie banner leave them, the smaller the
heading; the range gives way first, as the card says it, and a screen reader
still hears it. Down to 640 by 280 the heading and every button shall be on the
screen and off the page's own bar, for every twin in every language.

**IF** a stage is hardly wider than high, so that it has no room for the whole
card with the words beside it (a browser on half of a phone's screen, an
unfolded phone on its side), **THEN** it shall be laid out like a phone held
upright.

Verified by `reveal-frame.test.ts`, `TwinRevealDoor.test.tsx`,
`foot-stack-css.test.ts` and `twin-reveal.spec.ts`.

## On every device

### REQ-TWR-006: Made ahead, in a quiet moment

**WHEN** the range is known, the card shall be printed while the singer reads
the next instruction and nothing is recorded, its code fetched before that.
The reveal shall be in a file of its own, on no surface's first load. Nothing
shall wait for the graphics driver while the page is on screen. Verified by
`reveal-loader.test.ts`, `twin-reveal.test.ts`, `BeatVoiceprint.test.tsx`,
`FirstLight.reveal.test.tsx`, `MirrorApp.reveal.test.tsx` and the app's
`NativeOnboarding.reveal.dom.test.tsx`.

### REQ-TWR-007: Slow frames cost sharpness first

**IF** frames come too slowly **THEN** the card shall give up pixel density in
two steps, then its reflection, and only then the movement: the flat picture
of its end. A device that draws 30 a second whatever it is given shall keep
its sharpness. Verified by `frame-ladder.test.ts`.

### REQ-TWR-008: The flat picture

**IF** there is no WebGL 2, only a software renderer, no shader, or the context
is lost **THEN** the flat picture of the end shall be shown at once, with the
same words and buttons. "Play it again" shall be there only while there is
something to play. Verified by `twin-reveal.test.ts` and
`TwinRevealDoor.test.tsx`.

### REQ-TWR-009: Less motion

**WHERE** the system asks for less motion, the end shall be shown at once, also
when that was switched on after the card was printed or while it turns. Verified
by `twin-reveal.test.ts` and `TwinRevealDoor.test.tsx`.

### REQ-TWR-010: Nobody waits

**IF** the card has not come in 6 seconds, whatever of it is late, its file is
gone, the browser has no canvas, or the range names no twin **THEN** the
surface shall show what it showed before: `BeatTwin`, the Mirror's panel, or
the app's two cards. A file that does not come shall not load the page again:
somebody may be singing. Nor shall it be asked for again on that page: the card
would come without its stylesheet. **WHILE** the card is late, the light it will stand in
shall come and go. **IF** a turning card comes to no end in 16 seconds on
screen **THEN** the end shall be shown. Verified by `optional-load.test.ts`,
`reveal-loader.test.ts`, `TwinRevealDoor.test.tsx`, `twin-reveal.test.ts`,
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
and back as it rests. In the app Merc shall say nothing until then and not be
drawn behind the card, and the tap in the hand shall come as the card lands. A
reveal gone back to shall open on its end. Verified by
`FirstLight.reveal.test.tsx`, `TwinReveal.dom.test.tsx` and
`NativeOnboarding.reveal.dom.test.tsx`.

### REQ-TWR-013: The Voice Mirror's is a dialog

**WHILE** the reveal is over the Voice Mirror, it shall be a modal dialog: the
keys stay in it and the page under it does not scroll. After a reload it shall
open on its end and say what the microphone refused. Verified by
`TwinPeek.test.tsx` and `trap-key-handlers.test.ts`.

### REQ-TWR-014: The Voice Mirror's button says what it takes

**WHERE** the way on starts more singing, a small line under it shall say how
much, in each of the six languages, and a screen reader shall read it with the
button: under "Add my accuracy score" stands "Five short notes to sing back
(about a minute)." First Light and the app, whose button starts no singing by
itself, shall have no such line. Verified by `TwinRevealDoor.test.tsx`,
`TwinPeek.test.tsx`, `FirstLight.reveal.test.tsx` and
`TwinReveal.dom.test.tsx`.
