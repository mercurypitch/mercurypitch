# Raw store screenshots

`pnpm shots` builds the Mercury Pitch native bundle the way the store build
presents it and captures nine screens on an iPhone, an Android phone and two
Android tablets, and the two tablets again held sideways. On the iPhone it
also takes the picture App Store Connect asks for with the subscription. It is
a local tool: PR Gate never runs it (the gate's
Playwright config is the root one, whose test directory is `src/e2e`), and a
store screenshot is judged by eye, not asserted into CI.

The captures are raw app screens. Marketing panels are composited from them
elsewhere; nothing here adds a caption, a frame or a background.

## Run

Use Node 22 and the repository's installed pnpm dependencies, Playwright
Chromium (`pnpm exec playwright install chromium`) and ImageMagick with
`magick` on PATH. From `apps/mercurypitch`:

```sh
pnpm shots                                 # every device, every screen
pnpm shots --project iphone-6.9            # one device
pnpm shots --project iphone-6.9 -g karaoke # one screen on one device
pnpm shots --project play-tablet-10-landscape
MERCURYPITCH_SHOTS_LANGUAGE=es pnpm shots  # the app in Spanish
```

A run goes to `~/agent-out/mercurypitch/<date>/shots/<timestamp>/`, one
folder per device, with `index.html` (the contact sheet) and `manifest.json`
beside them. `MERCURYPITCH_SHOTS_DIR=/absolute/empty/folder` writes somewhere
else; use a new folder so a failed capture cannot leave an older image in its
place. `MERCURYPITCH_SHOTS_PORT` overrides the port, which is otherwise
derived from the checkout path so two worktrees never answer for each other.
An occupied port fails the run instead of reusing another build.

Playwright builds the bundle into the OS temporary directory, serves it with
`vite preview`, and stops the server when the run ends. Traces of failed
captures go to `$TMPDIR/mercurypitch-shots-<port>/`.

## In another language

`MERCURYPITCH_SHOTS_LANGUAGE` names the language of a run, and with nothing
set a run is in English. The device is set to that language and the app
follows it, as it follows a singer's phone; each test checks that it did. The
walks find their screens by the app's own messages, so a new language needs
no walk of its own, only a row in `shots/language.ts`: what the device is set
to, and what an error reads like in that language.

A run takes only a language the store build offers (the store column of
`LOCALES` in `store-contents.mjs`) and refuses any other before it builds. So
the pictures for a language that is about to ship are taken on the branch
that adds it to that column. Files and folders have the same names in every
language, the contact sheet and `manifest.json` say which one it was, and
screen 10 is taken in English alone.

## What the bundle is

`shots/vite.config.ts` is the app's own Vite config with three store values
forced, whatever the tracked `.env` says:

- the release channel;
- every switch at its store value (`store-contents.mjs`): the Karaoke import
  and Cloud, the premium rooms, the native onboarding, Merc's Ear Lab, the
  native Progress page, the Piano and Guitar rooms, Leagues and the party are
  in, and Community is out;
- no portable console, so no Developer tile in More and no console panel.

The bundle still names the dev worker, never production, and no request
reaches it: `shots/stand-in-api.ts` answers the account from fictional
fixtures and the worker's tables as empty, refuses everything else that would
leave the machine, and each test prints what it answered and refused.

## Whose phone it is

Everything is invented (`shots/fixtures.ts`). The clock is fixed to start at
2026-09-24 18:39:48 UTC and then runs at the real rate, so a take lasts as
long as it was sung, and one sung right after the start runs from 18:39 to
18:40.

- **Mara's phone** (screens 02 and 04 to 10): signed in to a fictional account
  (`mara@example.com`), the microphone granted before and its round trip
  measured, five kept Sing takes over the past week, and twelve weeks of Ear
  Lab practice: readings, ratings, six calibrations and the misses each drill
  counted. That is her progress as the native rooms keep it: the take card
  reads the takes back, the Ear Lab bench reads the calibrations, and the Ear
  Report traces all of it. Three gaps stay on purpose, each because filling
  it would put a percentage or an em dash in the frame: Drift (its unit is a
  percentage), the desk, and Leap and Stack's misses (see `fixtures.ts`).
- **A fresh install** (screens 01 and 03): nothing kept and nothing granted.

The microphone is `shots/voice.ts`: a phrase synthesised into a WAV that
Chromium plays as its capture device, so the Sing room draws a real trace
from a real detector run. Nobody sang it. The Karaoke room plays its own
bundled example song, whose attribution the room shows.

The price in screen 10 is written in `shots/stand-in-store.ts`, because a
browser has no store to ask. It has to be the price in App Store Connect on
the day the picture is taken.

## What is in each capture

1. The alley on a first run, with the welcome headline.
2. The alley with the Sing door chosen: its card and Enter.
3. The one screen before the microphone is asked for, on a first run.
4. The Sing room live, on the phrase's held top note, in tune. A frame
   taken after the note moved on is retaken on the phrase's next pass.
5. The end card of that take, against the newest take the phone kept.
6. The Ear Lab bench, scrolled so its faculty dials lead: each threshold in
   its own unit, cents or milliseconds. The scroll stops where no dial and no
   line of text is cut by the top of the bench or by its action row. On a
   tablet the bench can end before the dials reach the top, so more of it
   stands above them there.
7. Karaoke playing, moved to a line in the middle by tapping it.
8. Settings for a signed-in phone.
9. The Ear Report, opened from the bench: what moved over the weeks, each
   threshold traced in its own unit. It lays out for the width, so the
   tablets use it where the phone-only screens are dropped.
10. The Mercury Pitch Cloud offer with its price and renewal terms, on the
    iPhone alone and in English alone. It is no store screenshot: App Store
    Connect wants it with the subscription, one for every language, and shows
    it to App Review only.

**Progress is not captured.** It reads the account's history, which today
only the web app writes (Sing takes and Ear Lab stay on the phone), and it
shows scored moments as percentages, which a store frame must not carry.

## How a capture is kept honest

Each test walks to its screen with taps, waits for a landmark, fonts and
every on-screen image, then refuses the frame if its visible text carries a
build channel, a developer surface, a desktop user agent, an error, a
percentage, "Nothing uploaded", "practise", "AI" or a sentence with an em
dash (a credit line such as "Artist — Title" is allowed), and besides those
what `shots/language.ts` lists for the run's language. Screens run at reduced
motion; the screenshot API finishes CSS animations and hides the caret. The
PNG is flattened to 8-bit RGB with no alpha, which is the only change made to
it: no resizing, no overlay, no removed UI. Its size is checked against the
device's.

Beside each PNG, `<screen>.layout.json` records where its words and controls
sit at the moment of the screenshot: every visible line of text and every
visible button, link, field, tab, slider or switch, as boxes in CSS px with
the device scale, and the box of the landmark the capture waited for. A box
is clipped to whatever scrolls or hides it, and one that shows less than
half of itself is left out. `groups` lists the control groups: a painted
container holding two or more controls (the transport pill) and a row of
controls side by side (a chip row). A composition built from the PNG uses
the file to keep a cut or an overlap clear of them, such as the seam where
two store panels meet, and treats each group as one unit.

These are Chromium captures of the native bundle on touch viewports, not
captures from a simulator or a phone. The iPhone keeps the device's
safe-area insets (the table below): `env(safe-area-inset-*)` answers with them
through the DevTools protocol, so the app keeps clear of where the status bar
and home indicator sit, and that strip shows the app's own background. The
bars themselves, permission sheets and purchase sheets are not drawn. The
Android captures are the web view's own area, with no insets.

System fonts are this machine's, with one correction: on Android every serif
alias resolves to Noto Serif, so the Android projects hand Chromium
`shots/android-fonts.conf`, which makes the same aliases resolve to it here.

## Devices and store sizes

| Project                    | Viewport   | Scale | Insets (top, bottom) | Pixels      | For                                          |
| -------------------------- | ---------- | ----- | -------------------- | ----------- | -------------------------------------------- |
| `iphone-6.9`               | 440 x 956  | 3     | 62, 34               | 1320 x 2868 | App Store, 6.9-inch iPhone                   |
| `play-phone`               | 390 x 780  | 2     | none                 | 780 x 1560  | Google Play phone, placed 1:1 in 1080 x 1920 |
| `play-tablet-7`            | 612 x 1088 | 2     | none                 | 1224 x 2176 | Google Play, 7-inch tablet                   |
| `play-tablet-10`           | 810 x 1440 | 2     | none                 | 1620 x 2880 | Google Play, 10-inch tablet                  |
| `play-tablet-7-landscape`  | 1088 x 612 | 2     | none                 | 2176 x 1224 | Google Play, 7-inch tablet held sideways     |
| `play-tablet-10-landscape` | 1440 x 810 | 2     | none                 | 2880 x 1620 | Google Play, 10-inch tablet held sideways    |

Version 1.0 ships for the iPhone only (`TARGETED_DEVICE_FAMILY = 1`,
`src/ios-device-family.test.ts`), so App Store Connect asks for no iPad set.
The Android manifest restricts no screen size, so Play
offers the app on tablets. Apple's sizes: the [screenshot
specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications).
Google's: the [preview asset
requirements](https://support.google.com/googleplay/android-developer/answer/9866151).

## Landscape

The Android app locks no orientation (its manifest has no
`screenOrientation`), so the tablet sets are also captured sideways, at 16:9
with the short side over 1080, which is what Play's large-screen listing asks
for. A landscape screen is the same walk at a wide viewport; nothing is
rotated or recomposed.

## Dropped screens

Not every screen holds up on a tablet. A device's `dropped` option (in
`playwright.shots.config.ts`) names the screens it skips, each with the
reason, judged by eye from a run that captured them. The contact sheet and
`manifest.json` list them as dropped, not missing:

- `03-sing-priming`, every Play tablet, upright and sideways: a
  phone layout on a tablet. The drawing and its lines sit in the middle, the
  Continue button runs nearly the full width, and a third of the screen is
  empty.
- `05-sing-take`, every Play tablet, upright and sideways: the take sheet is
  a phone's bottom sheet, its tiles and buttons stretched across the width
  under a blurred stage that fills most of the frame.

That leaves seven screens on each Play tablet, upright and sideways. Play takes up to eight screenshots per device type, portrait
and landscape together.
