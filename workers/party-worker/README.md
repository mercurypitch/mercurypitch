# Karaoke party spike

Throwaway spike on `feat/karaoke-party-mwe`: one TV shows the song, phones
queue YouTube karaoke links, and a small party server built on the Jam
worker's patterns keeps the queue. It runs locally, on the home network.

## Run it

```bash
pnpm dev:party   # from the repo root; serves http://<this PC's LAN address>:8791
pnpm test:party  # rules and link parsing
pnpm typecheck:party
```

| Open                          | Where            | What it does                                                                             |
| ----------------------------- | ---------------- | ---------------------------------------------------------------------------------------- |
| `/tv`                         | the TV's browser | Starts a party and shows the join QR. OK starts it.                                      |
| `/check`                      | the TV's browser | Plays a control video and a few karaoke uploads, muted, and lists what YouTube answered. |
| big QR, or `/P/<code>`        | guests' phones   | Name, then paste a YouTube link or type a song to search YouTube.                        |
| small QR, `/H/<code>/<token>` | the host's phone | The same page plus pause, skip, play next and end party.                                 |

The TV remote: OK starts, pauses and resumes. Press → twice to skip, and ↑ or ↓
for full screen. A pointer click works too. A reloaded TV rejoins its party.
`/tv?awake=0` turns off the keep-awake clip.

## What the TV test should answer

1. `/check`: does the control video play? Which karaoke channels play?
2. After the first OK, does each next song start without a key press?
3. Does the screensaver stay off during a song, and between songs (with and
   without `?awake=0`)?
4. Do OK, the arrows and the media keys reach the page?
5. Can a phone camera read the QR from the sofa?

## How it works

- `src/party-room.ts`: one SQLite-backed Durable Object per party, using the
  WebSocket Hibernation API like the Jam room. Every change goes out as the
  whole public state.
- `src/party-core.ts`: the rules as pure functions. Songs are ordered fairly
  by round, with limits per party and per guest. Only the TV can say a song
  ended, and a skip names its song.
- `src/oembed.ts`: title lookup with no API key. All three Sing King uploads
  tried came back 401, and Karaoke Queue warns that this channel blocks
  embedding. A 200 does not promise the video plays.
- `client/*.ts`: bundled by `build-client.mjs` into plain scripts for
  Chromium 53, the engine of the 2018 LG sets (Samsung's 2018 sets run M56).

## Not in the spike

Accounts and paid limits, our own songs on the TV stage, Cast, AirPlay, an
Android TV app, YouTube search inside the app, and self-hosting.
