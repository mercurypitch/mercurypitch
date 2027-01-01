# The Twin's Reveal: EARS Requirements

> **EARS** = Easy Approach to Requirements Syntax
> Version: 1.3 | Date: 2027-01-01 | Scope: the card that turns from the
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
side, and on a computer), `src/e2e/card-shaders.spec.ts` (the card's shader)

EARS keywords: **WHEN** (event), **WHILE** (state), **IF/THEN** (unwanted
behaviour), **WHERE** (optional feature), otherwise ubiquitous ("shall").

Background: the owner chose this reveal from two mockups on 26 December 2026
("The reveal B is the best", "make it identical like that and have good
performance on everywhere"). There is one of it. What the surfaces add is
their own way on, their share, and what stands in for it where it cannot be
shown.

Decided on 1 January 2027: the heading stays the mockup's, "You and ... share
24 tenor notes". Nobody has measured the singer, so the notes are named as the
voice type's (REQ-TWR-002). One line is not the mockup's (REQ-TWR-014), and
neither is the light in the card's side: the mockup's card had nothing there
while it turned, and the owner chose that light from three the same day
("C meeting is great", REQ-TWR-015).

## What is shown

### REQ-TWR-001: One sequence, the mockup's

**WHEN** the twin is due, the card shall turn for 7.6 seconds by the table in
`reveal-clock.ts`: the singer's range draws itself in gold on one side, the
card comes round, and the twin is lit on the other. A card that lands shall
stand still. Verified by `reveal-clock.test.ts`; its pictures were compared
with the mockup's in a browser at eleven moments, on a phone and a computer,
for a high and a low voice. Since then two things differ while it turns: the
side toward the eye (REQ-TWR-015), and the fine gold line round each face, which
stays whole at a slant where the mockup's broke into dashes.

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

### REQ-TWR-015: A side that carries both voices

**WHILE** a long side of the card faces the eye, it shall carry a light from
each voice: the singer's rises gold from its foot, the twin's comes down violet
from its top. How far they have come shall depend on the card's angle alone,
whether the clock turns it or a hand, and they shall meet in a flash just as
the card stands on its edge, also where the card stands beside its words. They
meet at the middle of the notes in common. Before they reach the card's corners
there, they shall run out, and the card's own metal shall close the edge.

**Ubiquitous:** At no angle shall the night show between a face, the side and
the other face. On an upright phone the resting card shall look as it does
without the light.

**WHILE** the clock turns the card, its side shall shine the less the bigger the
card is, from all of its light on a phone to none on a card that fills a 4K
window. With the brightest portrait the screen then flashes no more than three
times within a second, the most that WCAG 2.3.1 allows, up to a card of 1,330 px:
on phones, on tablets and in a window of 2560 by 1600. A bigger card, in a 4K
window or on an upright monitor, goes over that even with no light in its side.
That strength shall not rise and fall while the card turns, nor jump when
somebody taps.

Under a hand the resting card shall have all of the light. Let go of, it shall
swing on to the next side at most, however hard it was flicked: whirling on, it
flashed far more often.

Verified by `card-edge.test.ts`, `card-mesh.test.ts`, `card-renderer.test.ts`,
`reveal-frame.test.ts` and `twin-reveal.test.ts`; `card-shaders.spec.ts` has a
browser compile the shader. CI has no graphics card, so nothing there draws the
side: after a change to it, draw a whole turn in Chromium and in WebKit, look at
it, count the pixels that the night shows through, and run the sequence through
a flash checker with the brightest portrait, in fields 20 px apart, at 1024 by
1366 and 2560 by 1600, as was done on 1 and 2 January 2027.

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
when that was switched on after the card was printed or while it turns. The two
lights in the side shall then stand together at every angle, and none shall run
along it. Verified by `twin-reveal.test.ts`, `card-edge.test.ts` and
`TwinRevealDoor.test.tsx`.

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
