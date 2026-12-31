# Party Games Platform (`/games`)

Architecture and design plan for MercuryPitch's living-room TV + phone party games platform (`workers/games-worker/`), sharing battle-tested primitives with `workers/party-worker/` via `workers/party-shared/`.

## Goals

- One living-room entry point at `mercurypitch.com/games` (and `http://<LAN-IP>:8792/games` locally) showing illustrated cards for **Bez Filtera** (Debate Game), **Kviz na Eks** (Pub Quiz), and **Karaoke Party** (links to `/tv`).
- Zero merge conflict with ongoing Karaoke Party scoreboard work in `workers/party-worker/`, while reusing shared transport, TV compatibility, QR join, host controls, guest colors, and Web Audio cue helpers from `workers/party-shared/`.
- Old-TV-safe frontend: plain TypeScript IIFE bundles lowered by `esbuild` to `chrome53` / `safari12` with the `TOO_NEW` built-in guard, CSS flexbox/margins only (no CSS grid, `gap`, or `color-mix`), Inter Latin + Latin-Extended font for full Croatian diacritics (`č, ć, đ, š, ž`), D-pad + LG Magic Remote + Samsung Back (`10009`) navigation, and `keepawake.mp4`.
- Croatian UI and pilot content built on an i18n dictionary schema (`hr` first, structured for clean `en` transposition).

## Shared Layer (`workers/party-shared/`)

| Module                              | Shared by                                       | Responsibility                                                                                                                           |
| ----------------------------------- | ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `src/limits.ts`                     | `party-worker`, `games-worker`                  | `WindowLimit` per-socket/guest rate limiter and IPv6 `/64` `addressKey`                                                                  |
| `src/room-codes.ts`                 | `games-worker` (and reusable by `party-worker`) | Unambiguous 8-char room codes, token generation, constant-time `sameToken`, `originMismatch`, `cleanName`                                |
| `src/testing/cloudflare-workers.ts` | `party-worker`, `games-worker`                  | Node Vitest shim for `DurableObject`                                                                                                     |
| `client/dom.ts`                     | `party-worker`, `games-worker`                  | `escapeHtml`, `formatCode`, `byId`, `setText`, `setHtml`, `onceDrawn`, `movesLess`, `isPhone`, `store`, `randomHex`, `loadScript`        |
| `client/socket.ts`                  | `party-worker`, `games-worker`                  | Reconnecting WebSocket with ping/pong heartbeat, backoff, 404 existence check, and a 1.5 s check of the connection when the page is back |
| `client/page-return.ts`             | `party-worker`, `games-worker`                  | One signal for a page that is in front again (`visibilitychange`, `pageshow` from the back/forward cache, `focus`)                       |
| `client/tv-device.ts`               | `party-worker`, `games-worker`                  | TV key codes (`KEY`), `setKeepAwakeVideo`, `holdScreen`, `fillScreen`, `checkTypeface` (Chromium 68 Inter fix)                           |
| `client/guest-light.ts`             | `party-worker`, `games-worker`                  | 6 color-blind-safe neon player colors and name helpers                                                                                   |
| `client/tv-saved.ts`                | `party-worker`, `games-worker`                  | Parameterized `localStorage` TV session persistence                                                                                      |
| `client/audio-output.ts`            | `games-worker`                                  | Keeps the TV's `AudioContext` alive across app switches: resumes it, and replaces one that is closed, stuck, or whose clock stands still |
| `client/audio-cues.ts`              | `games-worker`                                  | Pop-free Web Audio cues (exponential attack from `1e-4`, `setTargetAtTime` release) for ticks, buzzers, reveals, and fanfare             |

## Routing & Worker Layout (`workers/games-worker/`)

- **Local LAN dev:** `pnpm dev:games` (`wrangler dev --ip 0.0.0.0 --port 8792`).
- **Routes on `dev.mercurypitch.com` and `mercurypitch.com`:**
  - `/games` -> Game Selector hub (TV remote + mouse friendly card grid)
  - `/games/tv` (with `?game=debate` or `?game=quiz`) -> TV Stage page
  - `/games/join`, `/G/<code>`, `/GH/<code>/<token>` -> Phone Guest / Host controller page
  - `/api/games` (`POST` create room), `/api/games/<code>` (`GET` room summary), `/api/games/<code>/ws` (WebSocket upgrade to SQLite Durable Object `GameRoom`)
- **PWA Service Worker bypass:** `src/lib/sw-runtime.ts` (`isPartyPath`) updated to bypass `/games`, `/G/`, `/GH/` so installed MercuryPitch PWAs do not intercept party game URLs.
- **Room lifecycle:** First phone to join becomes Host (with a TV fallback Host QR via `hostToken`). Players join once and can play multiple matches or switch games from the end scoreboard without re-scanning the QR.

## Pluggable Game Modules

Each game lives under `workers/games-worker/games/<id>/`:

1. **`games/debate/` (`Bez Filtera`):** Built end-to-end first. See [Debate Plan](../../workers/games-worker/games/debate/PLAN.md).
2. **`games/quiz/` (`Kviz na Eks`):** Planned, illustrated (6 flavor portraits + card cover), and scaffolded with typed schemas ready to build second. See [Quiz Plan](../../workers/games-worker/games/quiz/PLAN.md).

## Visual Direction

- Matches MercuryPitch's Voice Twin portrait aesthetic (`public/legends/*.webp`): bold comic-painted caricatures, exaggerated expressions, dark starry plum cosmos background, and glowing metallic silver mercury ribbons.
- All portraits live as optimized `.webp` assets built into `public/games/build/art/` and blend cleanly into the `#12081f` TV surface.
