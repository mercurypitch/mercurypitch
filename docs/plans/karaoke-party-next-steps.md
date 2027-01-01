# Karaoke party: where it stands and what to build next

> Written on 19 Dec, before the 23 Dec build. Ranks 1 to 5 are done or answered in the [master plan](karaoke-party.md). The TV stores' rules below still stand. The native app's part is done another way: the app joins a party by its code and sends the TV its songs (`PARTY_HOST` in `apps/mercurypitch/store-contents.mjs`, #1917 and after), and 1.0 has it.

19 Dec 2026. Sources: today's tests on the LG C2, three audits (the repo's TV stack, the TV stores' rules, the native app sending to a TV), spot checks of their key claims in the repo, and the YouTube and Samsung rules quoted below. Paths are in the mercurypitch repo.

## Where it stands

- **Party spike** (`feat/karaoke-party-mwe`, uncommitted, `workers/party-worker/`):
  - Works in the C2's browser: QR join, fair queue, host controls and YouTube playback. The browser's engine version isn't logged yet. The TV player log records it once the TV reloads `/tv`.
  - Error 150 (the owner blocks embedding) on Sing King, Stingray and Karaoke on VEVO. Sing King also fails YouTube's oEmbed lookup (401), so the party flags it when it's added (`workers/party-worker/src/oembed.ts:34`). Stingray and VEVO pass that lookup (200) and fail only when they play, so the TV has to handle 150 itself. On `dev.mercurypitch.com` both play (23 Dec, in the TV engines of 2020 and 2022 on the PC): part of that was the home address. Sing King's stay locked everywhere.
  - Two songs stopped at about 20 s. That went away after a browser restart, and the cause is unknown. The TV player log (host phone panel and dev log) catches it if it comes back.
- **Karaoke Night in the C2's browser** (maff, today): songs play. Faults: see-through playlist and Zen option panels, and an off-centre mixer icon. Fix in progress on `feat/tv-browser-css`. Setting Quality to Full quality didn't change the panels, which rules out performance mode. The mic doesn't work there.
- **The TV stage** (`src/lib/tv-stage/`: lyrics, pitch lane and score drawn as the TV picture) has reached a TV only through iPhone AirPlay mirroring (`docs/plans/tv-device-tests.md`, Tests 1 and 8). The Cast receiver is built but has never run on a device.
- **Sending songs, web:** pairing by QR, then a WebRTC data channel on a direct route only. Stems go as AAC at 192 kbps, about 12 MB for a 4-minute song. maff has sent songs both ways between phone and TV browsers. Today the phone connected to the C2 and read its free space (100 MB), but the song separated today never appeared in the list; songs pulled from Google Drive later did, and sent. Cause: three upload paths (Karaoke Night's own upload, the room import queue and manual stems) never compute the file hash the send list requires. Fix in progress on `feat/song-fingerprint`.
- **Native app:** song sending is hidden on purpose (v1 scope: `!IS_NATIVE_BUILD`, commit dd1c6a5a8). Turning it on takes the work in the follow-up task below.

## Rules that shape the plan

- **YouTube Developer Policies III.F.3:** an app "must not charge users to watch content in an embedded YouTube player". So playing YouTube songs stays free, and anything we charge for must be our own: MercuryPitch songs, the stage, scoring, separation.
- **Nothing in front of the YouTube player** (its required minimum functionality). The policies also bar separating or modifying its audio; that part was seen in a summary of the policy, not checked against the page. Lyrics, key change and vocal removal therefore need our own player and the guest's own copy of the song.
- **Song audio never transits or rests on our servers** (`docs/plans/device-sync.md:15`). Phone to TV goes direct and relays are refused, so a guest on mobile data can send a song only when a direct route forms. (Changed on 24 Dec: at a party, one song at a time may take Cloudflare's relay, encrypted.)
- **Samsung:** a public seller "can launch TV application services only in the United States". Anywhere else needs a partner contract.

## Ranked next steps

Objective: a guest's own song plays on the TV at a party, with YouTube for everything that embeds. Effort bands: S contained, M several parts or one new integration, L several subsystems. They are scope bands, not durations.

| #   | Outcome                                                                                                                                                                    | Effort                         | Impact                                                                                                                                                               | Confidence                                      | Needs                                                                                                                                              |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Finish the two fixes, then send today's song from the phone to Karaoke Night on the C2 and play it there with its lyrics                                                   | S-M                            | High                                                                                                                                                                 | Medium: the CSS cause isn't found yet           | in progress                                                                                                                                        |
| 2   | Run `/tv` and `/check` in the Samsung set's browser                                                                                                                        | S, no code                     | Medium                                                                                                                                                               | High                                            | -                                                                                                                                                  |
| 3   | Deploy the party to an HTTPS dev address                                                                                                                                   | S                              | High: song transfer needs `crypto.subtle`, which needs HTTPS; guests off the home Wi-Fi can join; installed as an app, it can take links shared from the YouTube app | High                                            | maff's go-ahead                                                                                                                                    |
| 4   | Experiment on the C2 party page: a direct WebRTC route to a phone, `<audio>` autoplay after the first OK, the stage renderer with an `Array.prototype.at` polyfill, memory | S-M                            | High: decides 5                                                                                                                                                      | Medium                                          | 3                                                                                                                                                  |
| 5   | MercuryPitch songs in the party queue, played on the TV without being kept                                                                                                 | L                              | High                                                                                                                                                                 | Medium                                          | 3, 4                                                                                                                                               |
| 6   | Android TV app: a WebView shell for `/tv`                                                                                                                                  | M                              | Medium: covers the Philips TVs, plus a store listing                                                                                                                 | Medium                                          | 3. The Google TV plan is parked on `feat/android-tv-app` until after the first native release (`docs/plans/tv-cast-and-google-tv.md:952`, `:1116`) |
| 7   | Native app sends songs to the TV (plan below)                                                                                                                              | L, or M without the QR scanner | Medium-low                                                                                                                                                           | Medium                                          | after native 1.0                                                                                                                                   |
| 8   | LG hosted webOS app                                                                                                                                                        | S plus LG QA                   | Low-medium: the browser already works                                                                                                                                | Low until LG confirms hosted apps pass QA       | a question to LG Seller Lounge                                                                                                                     |
| 9   | Cast party receiver                                                                                                                                                        | M                              | Low-medium                                                                                                                                                           | Low: YouTube inside a Cast receiver is untested | a registered Cast device                                                                                                                           |
| 10  | Samsung store app                                                                                                                                                          | -                              | -                                                                                                                                                                    | -                                               | Dropped for now: maff decided on 19 Dec to focus on Android TV and webOS, since outside the US it needs a partner contract                         |
| 11  | Phone as mic, scoring                                                                                                                                                      | -                              | Phase 2                                                                                                                                                              | -                                               | -                                                                                                                                                  |

Grouping: High and Medium impact count as higher, the rest as lower. S and S-M count as lower effort, M and L as higher. Item 10 is dropped for now and item 11 is out of this round.

|                   | Lower effort | Higher effort |
| ----------------- | ------------ | ------------- |
| **Higher impact** | 1, 2, 3, 4   | 5, 6          |
| **Lower impact**  | 8            | 7, 9          |

What would move them:

- 7 rises if most guests use the native app rather than the web app.
- 8 rises if LG confirms hosted apps pass QA and a launcher tile on the C2 matters.
- 5 drops if 4 shows the C2 can't hold a direct route or play our audio inside the party page. Karaoke Night on the TV (1) then stays the way to sing your own songs.

**Next milestone:** 1, then 3 and 4. Done when today's song plays in Karaoke Night on the C2 with its lyrics, the party runs from an HTTPS dev address, and `docs/plans/tv-device-tests.md` records whether the C2's browser can receive a song and play it inside the party page.

**Smallest scope to start:** item 1. Done when the phone lists today's song and sends it, and it plays on the C2 with opaque panels and a centred mixer icon.

This is a recommendation. Nothing past item 1 is approved to build.

## Party integration sketch (item 5)

- **Sender:** the MercuryPitch web app, since songs live in its origin's storage. Serve the party on that origin, or let the party sockets accept it.
- **New code:**
  - a queue item `kind: 'mp'` (fileHash, title, duration);
  - offer, answer and ICE relay messages in the party room (frame cap 4096 characters);
  - a TV receiver that holds the stems and the song data the stage needs in memory and keeps nothing (a Philips TV's browser allowed 16 MB of storage, the C2 100 MB);
  - an audio clock that drives the stage loop.
- **Reuse:** `src/lib/sync/sync-protocol.ts`, `src/lib/portable/`, `awaitDirectRoute`, `src/lib/tv-stage/` (canvas only, no app imports). The jam signaling client needs Solid and `import.meta.env`, so the TV needs its own small client.
- **Blockers:**
  - HTTPS, for `crypto.subtle`.
  - TVs run one media pipeline at a time: YouTube and the keep-awake clip must stop before our audio plays.
  - Autoplay of `<audio>` after the first OK is untested.

## Follow-up task: the native app sends songs to the TV

> Replaced by the party in the app (`PARTY_HOST`), see the note at the top. Kept for what it found out on 19 Dec.

Verdict: L overall, M without the QR scanner. Plan it after native 1.0, behind a `store: false` row in `apps/mercurypitch/store-contents.mjs`. Spot-checked on 19 Dec: the gate, the MP3 output, the jam worker's `ALLOWED_ORIGINS` and the import queue deleting the original.

What blocks it today:

- The gate: `!IS_NATIVE_BUILD` at `UvrPanel.tsx:2690`, `UvrSessionActions.tsx:95-119` and `UvrSessionResult.tsx:283`.
- Transport config:
  - the native build has no `VITE_JAM_SIGNALING_URL`, so it would call `localhost/api/jam`;
  - the jam worker admits only same-host origins or `ALLOWED_ORIGINS`, and no environment sets it for the native origins (the db-worker already allows them).
- Song identity:
  - native imports pass no file hash (`karaoke-import-queue.ts:431-439`) and delete the original once the song is ready (`:530`);
  - native stems are MP3 (`src/lib/uvr-api.ts:160`), so they'd be re-encoded unless MP3 passes through (REQ-TV-035).
- No QR scanner, camera permission, Associated Domains or app links.
- iOS local network permission: without it, WebKit's ICE likely ends up relayed, and song sync refuses relays. The spike decides this.
- The app must stay in front during a send. In the background, the transfer stalls until the 20 s and 45 s timeouts end it.

Steps:

0. **Spike (S).** Local debug builds with the gate off, an absolute jam URL, dev `ALLOWED_ORIGINS` and a typed code. Done when: the route, MB/s and permission prompts for each phone and TV pair are written in `docs/plans/tv-device-tests.md`.
1. **Transport.** A jam URL per API target, and the native origins allowed on the jam worker. Done when: tests cover both, and the jam deploy ships before any app build.
2. **Song identity and quality.** A hash at import, an identity from the stems for songs already on phones, and MP3 pass-through. The fix on `feat/song-fingerprint` may cover the first two. Done when: unit tests pass and show no re-encode.
3. **UI.** A `DEVICE_SYNC` row (`store: false, all: true`), and Send to TV in the room menu and the studio. Send only: a native receiver's QR would carry `capacitor://`. Done when: `UvrPanel.native.test.tsx` covers both states of the row.
4. **Scanner.** A small plugin of our own (AVFoundation on iOS, Google's code scanner or ZXing on Android), with a host allowlist. The ML Kit plugin needs CocoaPods, which this app doesn't use. Done when: it reads the C2's QR from 3 m.
5. **App links.** `/sync/CODE`, AASA, assetlinks and `appUrlOpen`. Done when: the phone's camera app opens our app, and the browser flow still works without the app.
6. **Release.** Test with a `contents: all` dispatch (debug APK, ad-hoc IPA). Flip the row in the release PR.

Device checks: an iPhone and an Android phone, each sending to the C2's browser and to the Philips TV's browser. Check that the route is direct, that the song plays on the TV, what happens with storage, and that switching apps mid-send ends with a message saying what happened.

Review strings (drafts):

- Camera: "Mercury Pitch reads the code on your TV with the camera. Nothing is recorded."
- Local network: "Mercury Pitch sends songs straight to your TV over your Wi-Fi."

## TV store apps

- **LG webOS:** hosted apps are an official app type. LG's pages don't say whether QA accepts one, so ask Seller Lounge first. Back is keyCode 461, and `webOS.platformBack()` shows the exit popup. There's no keep-awake API, so the hidden video trick stays.
- **Samsung Tizen (not pursued for now, maff, 19 Dec):** hosted apps are for partners only, so this would be a packaged `.wgt`, US-only without a contract. `webapis.appcommon.setScreenSaver(SCREEN_SAVER_OFF)` keeps the screen on while a song plays.
- **Google TV / Android TV:** a dedicated TV release track. Needs D-pad navigation, Back to home, a 320x180 banner, a WebView (a TWA is ruled out) and `FLAG_KEEP_SCREEN_ON` during playback. The current manifest has no `LEANBACK_LAUNCHER` or banner. Personal accounts opened after 13 Nov 2023 must run a 14-day closed test with 12 testers before an app reaches production.
- **Fire TV:** the Android APK only.
- **YouTube in apps:** error 153 means the player got no referrer, so a WebView must send one. A hosted app, or a WebView showing our https page, should send our origin as the browser does (inferred, untested). A packaged app on a local origin sends none.
