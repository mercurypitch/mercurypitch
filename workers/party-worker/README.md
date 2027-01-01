# Karaoke party

One TV is the stage, friends' phones are the queue. The plan, the rules it
keeps and why are in [docs/plans/karaoke-party.md](../../docs/plans/karaoke-party.md).
A merge to `main` deploys it to [dev.mercurypitch.com/tv](https://dev.mercurypitch.com/tv)
(`.github/workflows/deploy-party.yml`). A release (`v*` tag) deploys it to
mercurypitch.com/tv, after the app and Jam: [In a release](#in-a-release).

## Run it

```bash
pnpm dev:party        # from the repo root; http://<this PC's LAN address>:8791
pnpm test:party       # the rules, the room and its limits
pnpm typecheck:party
```

| Open                         | Where            | What it does                                                                                                                                                          |
| ---------------------------- | ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/tv`                        | the TV's browser | Starts a party and shows its code. OK starts the first song.                                                                                                          |
| the TV's QR, or `/P/<code>`  | guests' phones   | Name, then add songs. The first phone in hosts.                                                                                                                       |
| `/H/<code>/<token>`          | a host's phone   | The same page, as a host. The TV shows this QR on ↓ in the lobby.                                                                                                     |
| `/tv?debug=1`                | the TV's browser | Sends the player's state and the remote's keys to the hosts' phones. Not on the live site: also how the pictures of our own songs run (see below).                    |
| `/party/check?debug=1`       | the TV's browser | Tries what our own songs need (sound from the web, sound from memory, a direct connection), then plays a few karaoke uploads, muted, and lists what YouTube answered. |
| `/tv?awake=0` · `/tv?full=0` | the TV's browser | Without the keep-awake clip · without asking for the whole screen.                                                                                                    |

The TV remote: OK starts, pauses and resumes. → twice skips. ← opens the
original singer's slider at its last level, ← and → move it (with Off left of
10), OK keeps the setting and closes it, and Back undoes. ↑ or ↓ fills the
screen with the picture, and in the lobby shows the host code. A pointer's
click works on every button and on the slider. A reloaded TV rejoins its party.

Everything else the party serves is under `/party/`, so it can share an address
with the app, as it does on both sites: `env.dev` and `env.prod` in
`wrangler.jsonc` route the party's paths to this worker, and `public/_headers` says which scripts may
run on a page that shares the app's sign-in. Try that at home with `pnpm dev`
beside `pnpm dev:party`: the app's dev server passes the party's paths on, and
`/tv` works on its address too. Only there does a phone's page find the songs
and the voiceprint the app keeps in that browser.

### How fast a TV is

Open `/tv?debug=1` on the TV and sing one of our songs to its end. Turn the
original singer on, off and on again on the way. Every two seconds the TV sends
a line to the server's log and to the hosts' phones: pictures a second, the
slowest, how many came late (more than 25 ms after the one before), and what
each part of a picture cost (`client/tv-measure.ts`, `stage/stage-pace.ts`).
`layout` is what changed on the page around the canvas, and `browser` the
browser's own work on the canvas once the page's script is done, with whatever
else the page did in between. `sound lost` says how much later the song's sound
comes than two seconds before: a gap in it. That is sure only a second after the
gap, so it may be on the next line. The two seconds after the singer goes on or
off have a line of their own, and a pause has none. After the song there is one
line for all of it and one for the singer. There a gap counts to the press up to
three seconds before it, or to one less than a second after it. An off within
two seconds after an on takes none, and neither does one the page presses
itself: the on keeps those. The TV sends each line until the server confirms it,
and then says thank you. While the page has a lot to tell the party, lines are
left out.

No line of `?debug=1` names a song or the party: in the server's log each starts
with `[tv ` and six characters of the room's id, the same all through a party.

## How it works

- `src/party-room.ts`: one SQLite-backed Durable Object per party, using the
  WebSocket Hibernation API like the Jam room. Every change goes out as the
  whole public state.
- `src/party-core.ts`: the rules as pure functions. Songs are ordered fairly by
  round, with limits per party and per guest. Only the TV can say a song ended,
  and skip, pause and resume name their song.
- `src/limits.ts`: how often one phone may ask. New parties and joins are also
  counted per address, by the rate limits in `wrangler.jsonc`.
- `src/oembed.ts`: title lookup with no API key. A 200 does not promise that
  the video plays.
- `client/tv.ts` runs the stage; `tv-view.ts` draws it and `tv-remote.ts` reads
  the remote. Two players share one interface: `tv-youtube.ts` wraps YouTube's,
  `tv-song.ts` plays a song of ours. `tv-pause.ts` knows who paused the song and
  when it goes on. Room and player answer late, so it never lets an older word
  undo what was pressed since. `tv-videos.ts` tells one refused video from a
  YouTube that refuses them all, or never loads. The room then keeps the videos
  in their place, plays our songs, and lets the TV or a phone try again. On a
  phone, `tv-on-phone.ts` first says that the page belongs on a TV.
- `stage/`: the app's own TV stage (`src/lib/tv-stage`) as a script the TV loads
  with the first song that needs it, and the converter that turns lyrics and
  notes into what it draws. The three example songs are written to
  `public/party/build/songs/` at build time. `phone-songs.ts` reads a MercuryPitch
  song file (`.mpsong`) on a phone, or a song from the app's own database
  (`phone-library.ts`, read only) or its owner's Google Drive
  (`phone-drive.ts`), and sends it. Drive needs the worker's `APP_API` and a
  guest signed in to the app on the same address.
- A phone's song goes straight to the TV over a WebRTC data channel
  (`client/song-link.ts`, `tv-receiver.ts`). The room only passes one offer and
  one answer. When the two find no way within 6 seconds, the TV asks for
  Cloudflare's relay (`src/song-relay.ts`), which passes on what they encrypt
  for each other. The Jam worker lends it through the `RELAY` binding; without
  one, as on a home network, songs only go straight. `tv-turns.ts` says whose
  phone is asked next, so that one out of reach holds up nobody. One TV page has
  the party, the one that said hello last: each keeps songs of its own.
- The TV plays such a song from memory, and `client/song-sound.ts` finds the way.
  Many TV browsers play no file from a `blob:` address (Philips with Titan OS
  answered error 4 on 26 Dec 2026). They get it as a stream
  (`client/sound-stream.ts`), or, if they take none, decoded by the page a few
  seconds at a time (`client/sound-pieces.ts`): a whole song would be 80 MB.
  `client/mp4-sound.ts` cuts the phone's file up for both. With `?debug=1` the
  log says what each way answered.
- One of our songs can have its original singer back. The phone sends the
  backing first, and the song can play. If the TV asks for it, the artist's
  voice follows over the same link and waits while another song comes in
  (`client/voice-in.ts`); an example song's is fetched. A page from before
  never asks, or is never offered one. `client/original-sound.ts` decodes the
  voice a few seconds at a time and keeps it beside the backing, which plays
  as ever: many TVs have one player only. The voice is moved when it is more
  than 30 ms off, never the backing. If the voice fails, or the backing stops
  within six seconds of it coming on, the voice goes off for good on that TV
  and the backing plays on (`client/tv-original.ts`). A song that only waits
  for the connection is no fault of the TV: the voice makes way and comes back
  with it. The room keeps the switch and the slider (`src/original.ts`). While
  the voice sounds, the singer's line is drawn but counts for nothing: the
  phone hears the artist too, and would score that.
- The phone of whoever sings one of our songs can be the microphone.
  `stage/phone-mic.ts` hears the pitch with the app's own detector and sends
  that alone over a data channel (`client/voice-link.ts`, `client/tv-voice.ts`),
  straight or over the same relay (`src/voice.ts`); `stage/voice-judge.ts`
  scores it and finds the room's delay by itself. Browsers give a page the
  microphone only over HTTPS or on `localhost`. At home that is the app's dev
  server: `pnpm dev` beside `pnpm dev:party`, and its `https://` address with
  `/tv` on the TV.
- While one of our songs plays, a host can switch the TV between Both, Big
  lyrics and Big pitch from the stage card on their phone
  (`client/guest-layout.ts`, `src/stage-layout.ts`). A tap changes only that
  song unless they choose to keep it for every song, so the next song goes back
  to the party's setting. On the TV's pitch lane, the mic sign
  (`stage/mic-sign.ts`, `client/tv-mic-state.ts`) shows four states: Mic off
  (nobody is sending voice), Connecting (handshake in flight), Listening (voice
  arriving, with waves reacting to loudness) and Mic lost (the connection broke, or
  brought nothing for 3.5 seconds; never after a tap on Stop).
- While a YouTube video plays, a host can put its lyrics beside or below it
  (`client/guest-video-lyrics.ts` on the phone, `client/tv-video-lyrics.ts` on
  the TV). The TV and that phone ask LRCLIB themselves, with
  `stage/video-lyrics.ts`, which loads only once lyrics are on; the room keeps
  the setting, the version's number and the timing (`src/video-lyrics.ts`), never
  a word. Nothing may lie over YouTube's player or make it smaller than 480 by
  270: `client/lyrics-box.ts` moves words below the video or leaves them out
  first. The video and the words don't know each other's timing: a tap on the
  line being sung sets it.
- After such a song `client/score-orb.ts` fills up to the score, on the TV and
  on the singer's phone, and `client/score-sky.ts` plays what happens round it:
  the singer's pitch as a ring of stars (`voice-print.ts`, `voice-corona.ts`),
  fireworks (`fireworks.ts`, `sky-sparks.ts`, `sky-glows.ts`) and the app's
  voiceprint portraits (`sky-faces.ts`), which the sparks pass behind.
  `score-show.ts` says what goes up for which score, and where: clear of
  everybody's hair and hands. A TV that can't keep up gets fewer sparks.
- Everybody but the singer can cheer (`client/guest-cheer.ts`). The room counts
  (`src/cheers.ts`) and passes each tap on to the TV, where it goes up as a light
  in that guest's colour (`client/guest-light.ts`). `client/cheer-light.ts` draws
  one; `client/tv-cheers.ts` says whose is next and where it opens. Each screen
  has its own places for them, clear of the words: whoever moves words there
  moves the places too, and the boxes in `tv-cheers.test.ts`.
- `client/tv-after.ts` decides when a song gets a card for its score or its
  cheers, and how long that stands.
- Between two songs a host's phone, or the left arrow of the TV's remote, puts
  the scoreboard on the TV: everybody who sang, by their best percentage
  (`src/scoreboard.ts`). `client/tv-board.ts` fetches its script
  (`client/board.ts`) and style sheet (`public/party/scoreboard.css`) when it
  comes up first. It is drawn for 1920x1080, and `--u` is one of those pixels on
  the screen it is on. Up to twelve singers fit on a page; a longer list turns
  its pages by itself.
- Behind the scoreboard up to three portraits turn into one another. One slides
  over into the next along a net (`client/face-morph.ts`), with one draw call of
  WebGL; a TV without it fades slowly. `client/board-rounds.ts` says who follows
  whom and when, `client/board-places.ts` where they stand, clear of bubbles and
  names. The winner's own portrait takes one of the places and stays, if this TV
  page heard them sing. `scripts/morph-faces.py` made the nets; its first lines
  say how. They lie with the portraits in `scripts/scoreboard-faces/`, and the
  build only checks and copies them.
- `stage/legend-faces.ts` picks the portraits: the singer's own first, if this
  phone's browser holds a voiceprint made in the app (`own-voiceprint.ts`).
  `scripts/melt-faces.mjs` gets them ready in every build, with two small files
  for each from `scripts/faces/`. Its first lines say how those were made. A new
  portrait works without them, but needs its line in `HEADS` there: where the
  hair, the eyes and the chin are. `melt-faces.test.mjs` fails until it has one,
  and when a shell would open too close to somebody.
- The orb's glass, ring and liquid are drawn by `scripts/draw-orb.mjs`; run that
  by hand after changing it, and commit what it writes to `public/party/orb/`.
- `src/party-tally.ts` counts what is sung, never who sings: the hour a party
  opened, how long songs played, how many, and how many guests joined. The DB
  worker keeps the numbers (the `PARTY_ANALYTICS` binding) and the Usage view of
  `#/admin/games` adds them up. A home network has no such binding and counts
  nothing. A new field needs a line under "What we count" in
  `public/party/privacy.html` too.
- `client/*.ts` is bundled by `build-client.mjs` into plain scripts for old TV
  browsers. Chromium 87 (LG 2022) and 68 (LG 2020) were tried on this PC.

## In a release

`build.yml` deploys the app, and Jam with the database, then the party
(`deploy-party-prod`). Nothing waits for the party. When its deploy fails, the
rest is out as released, and the party goes on with the version it had. Only
when the routes are what failed, the last step, is it the new one already.
Before the first release its addresses answer with the site's 404 page.

**Re-run failed jobs** on the tag's run finishes it, as long as that is the
newest release. It runs the same commit again, so a mistake in it needs a new
release. There is no deploy to production by hand.

Look at these on mercurypitch.com afterwards:

1. `/tv`, `/party/terms` and `/party/privacy` answer 200.
2. One party with two phones: both get in, one adds a song, the TV plays it.
3. `dev.mercurypitch.com/tv` starts a party of its own, and its code is unknown
   on mercurypitch.com.

A phone that hasn't opened the app since before 0.9.38 gets the app for the
party's addresses until the app has updated itself. Its offline worker leaves
them alone since then (`src/lib/sw-runtime.ts`).

## Checks in a browser

With `pnpm dev:party` running:

```bash
node workers/party-worker/scripts/tv-pills-check.mjs <out-dir> [width] [height] [noshots]
node workers/party-worker/scripts/tv-played-check.mjs <out-dir>
OUT=<out-dir> node workers/party-worker/scripts/scoreboard-check.mjs
OUT=<out-dir> node workers/party-worker/scripts/scoreboard-tv-check.mjs
node workers/party-worker/scripts/tv-song-check.mjs <out-dir> [width] [height] [noshots]
node workers/party-worker/scripts/layout-check.mjs [out-dir] [width] [height]
node workers/party-worker/scripts/video-lyrics-check.mjs [out-dir] [width] [height]
node workers/party-worker/scripts/phone-song-check.mjs [out-dir]
node workers/party-worker/scripts/next-song-check.mjs [out-dir]
node workers/party-worker/scripts/phone-drive-check.mjs [out-dir]
node workers/party-worker/scripts/singer-check.mjs [out-dir]
node workers/party-worker/scripts/refused-check.mjs [out-dir]
node workers/party-worker/scripts/cheer-check.mjs [out-dir]
node workers/party-worker/scripts/one-phone-check.mjs [out-dir]
node workers/party-worker/scripts/lost-connection-check.mjs
node workers/party-worker/scripts/phone-library-check.mjs [out-dir]   # needs Chrome installed
node workers/party-worker/scripts/sound-ways-check.mjs [out-dir]      # needs Chrome installed
node workers/party-worker/scripts/original-check.mjs [out-dir]        # needs Chrome installed
node workers/party-worker/scripts/queue-check.mjs [out-dir]           # needs Chrome installed
```

Run no more than a few at once: one address may start 10 parties a minute, and
`next-song-check` takes 7. Leave the code alone meanwhile, because the dev server
restarts on every change.

They use a stand-in for YouTube's player, because YouTube refuses to play in an
automated browser, and a tone for our songs. What plays on a real TV has to be
tried on one. Don't try the real player often from a script either: after a night
of that, YouTube refused every video on that connection (error 150), in an
ordinary window without a sign-in too.
