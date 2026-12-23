# Karaoke party

One TV is the stage, friends' phones are the queue. The plan, the rules it
keeps and why are in [docs/plans/karaoke-party.md](../../docs/plans/karaoke-party.md).
It runs on the home network only: nothing here is deployed.

## Run it

```bash
pnpm dev:party        # from the repo root; http://<this PC's LAN address>:8791
pnpm test:party       # the rules, the room and its limits
pnpm typecheck:party
```

| Open                         | Where            | What it does                                                         |
| ---------------------------- | ---------------- | -------------------------------------------------------------------- |
| `/tv`                        | the TV's browser | Starts a party and shows its code. OK starts the first song.         |
| the TV's QR, or `/P/<code>`  | guests' phones   | Name, then add songs. The first phone in hosts.                      |
| `/H/<code>/<token>`          | a host's phone   | The same page, as a host. The TV shows this QR on ↓ in the lobby.    |
| `/tv?debug=1`                | the TV's browser | Sends the player's state and the remote's keys to the hosts' phones. |
| `/check?debug=1`             | the TV's browser | Plays a few karaoke uploads, muted, and lists what YouTube answered. |
| `/tv?awake=0` · `/tv?full=0` | the TV's browser | Without the keep-awake clip · without asking for the whole screen.   |

The TV remote: OK starts, pauses and resumes. → twice skips. ↑ or ↓ fills the
screen with the picture, and in the lobby shows the host code. A pointer's
click works on every button. A reloaded TV rejoins its party.

## How it works

- `src/party-room.ts`: one SQLite-backed Durable Object per party, using the
  WebSocket Hibernation API like the Jam room. Every change goes out as the
  whole public state.
- `src/party-core.ts`: the rules as pure functions. Songs are ordered fairly by
  round, with limits per party and per guest. Only the TV can say a song ended,
  and a skip names its song.
- `src/limits.ts`: how often one phone may ask. New parties and joins are also
  counted per address, by the rate limits in `wrangler.jsonc`.
- `src/oembed.ts`: title lookup with no API key. A 200 does not promise that
  the video plays.
- `client/tv.ts` runs the stage; `tv-view.ts` draws it, `tv-remote.ts` reads
  the remote and `tv-youtube.ts` wraps YouTube's player.
- `client/*.ts` is bundled by `build-client.mjs` into plain scripts for old TV
  browsers. Chromium 87 (LG 2022) and 68 (LG 2020) were tried on this PC.

## Checks in a browser

With `pnpm dev:party` running:

```bash
node workers/party-worker/scripts/tv-pills-check.mjs <out-dir> [width] [height] [noshots]
node workers/party-worker/scripts/tv-played-check.mjs <out-dir>
```

They use a stand-in for YouTube's player, because YouTube refuses to play in an
automated browser. What plays on a real TV has to be tried on one.
