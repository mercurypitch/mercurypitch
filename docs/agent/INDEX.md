# Agent index — MercuryPitch

Map of a ~245k-LOC SolidJS codebase, written for coding agents. **Read this
before grepping.** It exists so you can jump straight to the right file instead
of rediscovering the architecture every session.

- **Tables below are generated** by `node scripts/gen-agent-index.mjs` from the
  filesystem and from each file's leading comment block. Never hand-edit inside
  `BEGIN:GENERATED` markers — your edit will be overwritten.
- **Prose outside the markers is hand-written** and is the valuable part:
  invariants, gotchas, and the mistakes that have actually cost us time.
- If a module's blurb reads `(no header comment)`, the fix is to add a header
  comment to that file, not to describe it here.

---

## 1. Orientation

| Layer                | Lives in                                  | Rule of thumb                             |
| -------------------- | ----------------------------------------- | ----------------------------------------- |
| Route shells         | `src/pages/`                              | Thin. Composition only, no logic.         |
| Feature surfaces     | `src/features/<name>/`                    | Self-contained. Owns its UI + controller. |
| Shared components    | `src/components/`                         | Cross-feature UI. Large and legacy-heavy. |
| Algorithms / engines | `src/lib/`                                | Pure-ish, testable, no JSX.               |
| Global state         | `src/stores/`                             | SolidJS stores. See §4 before adding one. |
| Backend              | `workers/db-worker`, `workers/jam-worker` | Cloudflare Workers + D1.                  |
| Persistence (client) | `src/db/`                                 | Dexie / IndexedDB.                        |

Routing is hash-based: [`src/lib/hash-router.ts`](../../src/lib/hash-router.ts) →
[`src/features/routing/useHashRouter.ts`](../../src/features/routing/useHashRouter.ts).
There is no file-system router; a new page must be registered in both.

**Newer code lives in `src/features/`; older code lives in `src/components/`.**
When extending an existing surface, follow the neighbours. When building
something new, prefer a `src/features/` module.

---

## 2. Guardrails — non-negotiable

These are the rules that break things when ignored.

1. **Never touch production.** Testing uses local or dev only (`api-dev`,
   localhost workers). Prod deploys go through the `/prod-upd` release flow.
2. **Never push to `main`; never force-push.** Feature branches prefixed
   `feat/`, PRs target `main`. `--force-with-lease` is acceptable for rebases;
   plain `--force` is not.
3. **No Claude attribution anywhere** — no `Co-Authored-By`, no "Generated with"
   trailers, in commits, PR bodies, or any artifact.
4. **No emojis** in code, UI, logs, commits, or PR text. Use an SVG icon
   component instead.
5. **Keep local gates proportional.** Run focused tests while developing. Once
   per work item, before its first PR push, run `pnpm pr:prepare` and the
   relevant workspace typecheck. CI is the authoritative full gate after that.
6. **Schema changes ship as a numbered migration** — a new
   `workers/db-worker/migrations/NNNN_name.sql`, applied by
   `wrangler d1 migrations apply` from `deploy-db.yml` (dev on merge, prod at
   release). Never edit an already-applied file — add the next number.
   `migrations_dir` must be set on **every** `d1_databases` block in
   `workers/db-worker/wrangler.jsonc`; wrangler does not inherit it. The
   `scripts/migrate-*.sql` files are
   [legacy-only](../../scripts/README-legacy-migrations.md) — never add
   another. Release pre-flight:
   [the release handoff](../integration-2026-07-release-handoff.md) §7.
7. **Never use `rg -r`** — it means `--replace`, not "recursive", and silently
   garbles output.

---

## 3. Module map

<!-- BEGIN:GENERATED module-map -->
#### Features (`src/features/`) — self-contained user-facing surfaces

| Module | Entry point | LOC | What it is |
|---|---|---|---|
| `lessons` | [staff-draw.ts](../../src/features/lessons/kit/staff-draw.ts) | 124.9k | Staff drawing — staves, clefs, notes and the pitch line, engraved as SVG The staff toy's picture (staff.ts; Lesson 15's WEB-SPEC, Toys 1... |
| `ear-lab` | [index.ts](../../src/features/ear-lab/merc/lit/index.ts) | 57.2k | The room's lit instruments, by the name each of the older stage's instruments exports itself under (instrument-skin.ts). |
| `guitar-night` | [guitar-night-score-voice-commands.ts](../../src/features/guitar-night/guitar-night-score-voice-commands.ts) | 44.2k | Guitar Night score voice commands — hands-free Rehearse controls The score room and its command overlay share this one capability-shaped... |
| `studio` | [StudioTimeline.tsx](../../src/features/studio/timeline/StudioTimeline.tsx) | 39.7k | Studio timeline — one aligned scroll surface for real audio clips, track headers and silent seeking. |
| `drum-night` | [index.ts](../../src/features/drum-night/session/index.ts) | 32.6k | Drum Night session boundary — import, score, kit, and evidence coaching. |
| `exercises` | [ExerciseShell.tsx](../../src/features/exercises/ExerciseShell.tsx) | 31.0k | ExerciseShell — shared chrome for every exercise runner Owns the layout that used to be duplicated across all 18 exercise components: the... |
| `stem-mixer` | [stem-mixer-voice-commands.ts](../../src/features/stem-mixer/stem-mixer-voice-commands.ts) | 21.1k | StemMixer voice commands — the karaoke tab's own spoken set Registered by StemMixer for exactly its mount lifetime, which ends the global... |
| `admin` | [AdminPremiumPerksPage.tsx](../../src/features/admin/AdminPremiumPerksPage.tsx) | 19.2k | AdminPremiumPerksPage — protected art and supporter access console THESIS: a premium background is not live until its exact art revision... |
| `onboarding` | [FirstLight.tsx](../../src/features/onboarding/FirstLight.tsx) | 17.9k | First Light — the beat orchestrator Owns the shared frame (sky, progress hairline, escape) and swaps the current beat inside it. |
| `karaoke-room` | [karaoke-room-find.ts](../../src/features/karaoke-room/karaoke-room-find.ts) | 14.0k | Find a song by singing it, in the Karaoke room The web's Mercury Sing listens for every separated song and opens Karaoke Night by its add... |
| `progress` | [ProgressPage.tsx](../../src/features/progress/ProgressPage.tsx) | 13.7k | Progress — the Resonance Atlas THESIS: The Atlas is the interface: practice leaves physical pressure in a personal record, instead of bec... |
| `mirror` | [MirrorApp.tsx](../../src/features/mirror/MirrorApp.tsx) | 12.7k | Voice Mirror — the guided 3-task flow (spec §2). |
| `echo` | [echo-celebration.ts](../../src/features/echo/echo-celebration.ts) | 11.4k | Echo's celebration star, in numbers (generated) Written by scripts/sync-echo-art.mjs from the Echo A0 art's echo-celebration-star.json (i... |
| `first-note` | [first-note-own-songs.ts](../../src/features/first-note/first-note-own-songs.ts) | 10.6k | First note's own songs — which the phone has read, and a run's songs A song the singer imported and split in the Karaoke room is a song o... |
| `voice-history` | [VoiceHistoryPage.tsx](../../src/features/voice-history/VoiceHistoryPage.tsx) | 10.3k | Hear Yourself History — local listening desk for kept performance takes |
| `piano-night` | [piano-night-music-source.ts](../../src/features/piano-night/piano-night-music-source.ts) | 8.5k | Piano Night music source — lazy, failure-bearing local catalogue boundary Piano Night discovers canonical projects and lightweight compos... |
| `instrument-rooms` | [RoomsPage.tsx](../../src/features/instrument-rooms/page/RoomsPage.tsx) | 8.4k | Rooms page: a header like the app's, and a room under it |
| `plan` | [PlanQuestions.tsx](../../src/features/plan/PlanQuestions.tsx) | 8.2k | PlanQuestions — the four question screens What Merc asks after First Light: the instrument (Q1), what the person is working toward (Q2),... |
| `karaoke-night` | [KaraokeNightApp.tsx](../../src/features/karaoke-night/KaraokeNightApp.tsx) | 7.8k | KaraokeNightApp — the standalone Karaoke Night shell A separate entry surface from the in-app Karaoke tab: its own stage, song rails and... |
| `glass` | [GlassApp.tsx](../../src/features/glass/GlassApp.tsx) | 7.7k | Glass — the shattering voice mirror (P2: self-voice loop). |
| `guitar-tab-3d` | [GuitarTab3DView.tsx](../../src/features/guitar-tab-3d/GuitarTab3DView.tsx) | 6.8k | GuitarTab3DView — 3D-style falling-notes guitar tab playback A drop-in alternate renderer for the same falling-notes data the 2D "hero" v... |
| `guitar` | [guitar-room-band.ts](../../src/features/guitar/backing/guitar-room-band.ts) | 6.1k | Guitar room band schedules count-ins and synthesized grooves on the shared room buses. |
| `harmony` | [HarmonyRoom.tsx](../../src/features/harmony/HarmonyRoom.tsx) | 6.1k | HarmonyRoom — Merc sings a line; sing it a third above him The fourth Ear room (docs/plans/ear-rooms.md, Room 4). |
| `long-note` | [long-note-machine.ts](../../src/features/long-note/long-note-machine.ts) | 6.1k | Long note's room states — a pure reducer intro → starting → listen → hold → result, and Again round through starting with the same note (... |
| `voice-control` | [useVoiceControlController.ts](../../src/features/voice-control/useVoiceControlController.ts) | 6.1k | useVoiceControlController — voice control's dispatcher and lifecycle Owns the listener (started/stopped with the persisted enable flag, e... |
| `sing-room` | [sing-room-store.ts](../../src/features/sing-room/sing-room-store.ts) | 5.9k | The Sing room's state, held where the room is not AT MODULE SCOPE, and that is the whole point. |
| `piano` | [piano-sampled-instrument.ts](../../src/features/piano/instrument/piano-sampled-instrument.ts) | 5.8k | Piano sampled instrument — lazy Salamander playback on one bounded graph Construction is deliberately inert. |
| `challenges` | [ChallengeStage.tsx](../../src/features/challenges/ChallengeStage.tsx) | 5.7k | ChallengeStage — the Legend Attempt performed on the zen canvas "Sing it" no longer runs the plain sight-singing drill: the challenge's m... |
| `play-along` | [useSongController.ts](../../src/features/play-along/useSongController.ts) | 5.6k | Shared song selection controller owns lazy catalogs, stale-safe staging, and leases. |
| `leap` | [LeapRoom.tsx](../../src/features/leap/LeapRoom.tsx) | 5.4k | LeapRoom — Merc sings a note and names a leap; sing his note, then leap The third Ear room (docs/plans/ear-rooms.md, Room 3). |
| `warm-up` | [warm-up-store.ts](../../src/features/warm-up/warm-up-store.ts) | 5.0k | The Warm-up's store: today's run, on this device The path screen is gone while a room is up (ShellScreens draws only the top screen), so... |
| `zen` | [ZenPitchStage.tsx](../../src/features/zen/ZenPitchStage.tsx) | 5.0k | _(no header comment)_ |
| `lip-roll` | [useLipController.ts](../../src/features/lip-roll/useLipController.ts) | 4.9k | useLipController: one Lip roll run, from the tap to the result The glide rooms' core (room-kit glide/useGlideRoom.ts) runs the run: the m... |
| `home-note` | [home-note-band.ts](../../src/features/home-note/home-note-band.ts) | 4.8k | Home note's band — the intro's chords, Merc's home note, the resolve The band is a soft organ: each chord a bass and a close triad (home-... |
| `ear-quiz` | [EarQuizApp.tsx](../../src/features/ear-quiz/EarQuizApp.tsx) | 4.7k | EarQuizApp — the Ear Quiz's one page: start, rounds, result |
| `mic-check` | [useMicCheckController.ts](../../src/features/mic-check/useMicCheckController.ts) | 4.5k | useMicCheckController — one mic check, from Start to cleanup Owns the check's capture and everything it watches. |
| `ng-slides` | [useNgController.ts](../../src/features/ng-slides/useNgController.ts) | 3.9k | useNgController: one Ng slides run, from the tap to the result The glide rooms' core (room-kit glide/useGlideRoom.ts) runs the run: the m... |
| `lab` | [LabSurface.tsx](../../src/features/lab/LabSurface.tsx) | 3.3k | Lab — hidden audio-research surface Not in tabGroups(), so it never appears in the tab bar. |
| `piano-project` | [piano-project.ts](../../src/features/piano-project/piano-project.ts) | 3.2k | PianoProject — lossless-enough, tick-native Standard MIDI authority Source-track order and absolute ticks stay authoritative. |
| `guitar-practice` | [useGuitarPracticeController.ts](../../src/features/guitar-practice/useGuitarPracticeController.ts) | 3.1k | useGuitarPracticeController — Guitar Hero-style game logic |
| `routines` | [use-daily-routine.ts](../../src/features/routines/use-daily-routine.ts) | 2.4k | Runs banked against the segment now in progress, cleared when it ticks off. |
| `practice-intelligence` | [RunCards.tsx](../../src/features/practice-intelligence/components/RunCards.tsx) | 2.3k | The cards a run ends with: its result, and a whole session's The website's alone. |
| `path` | [PathWeekGuide.tsx](../../src/features/path/PathWeekGuide.tsx) | 2.2k | PathWeekGuide: the card a week of the Ascent opens into The guided path, week by week: what a week is for, the drills that serve it, and... |
| `sidebar` | [sidebar-registry.ts](../../src/features/sidebar/sidebar-registry.ts) | 2.2k | ── Sidebar panel registry One AppSidebar shell; WHAT it shows is this file's decision, per tab. |
| `voice-constellation` | [useVoiceConstellation.ts](../../src/features/voice-constellation/useVoiceConstellation.ts) | 2.1k | Voice Constellation state — saved history read once, shared by every host. |
| `analysis` | [AnalysisDashboard.tsx](../../src/features/analysis/AnalysisDashboard.tsx) | 2.0k | Analysis dashboard — one responsive page for every take Replaces VocalAnalysis.tsx (3,102 lines) and AnalysisMobileOverview.tsx. |
| `mic-feedback` | [MicLatencyWizard.tsx](../../src/features/mic-feedback/MicLatencyWizard.tsx) | 2.0k | MicLatencyWizard — measure the speaker-to-microphone round trip Plays a short click track through the speakers and records what comes bac... |
| `premium-exercises` | [catalogue.ts](../../src/features/premium-exercises/catalogue.ts) | 2.0k | The premium exercises the Sing screen offers, one entry each The exercise row and the picker read only this list: a name, one line about... |
| `mercury-sing` | [mercury-sing-engine.ts](../../src/features/mercury-sing/mercury-sing-engine.ts) | 1.6k | Mercury Sing engine — listen, match, decide, hand off The headless controller behind the stage: owns its own AudioEngine + LivePitchBuffe... |
| `home` | [DestinationGallery.tsx](../../src/features/home/DestinationGallery.tsx) | 1.5k | DestinationGallery — the Home page's card grid `HOME_DESTINATIONS` is the content; the component is the renderer. |
| `tours` | [TourScreenHost.tsx](../../src/features/tours/TourScreenHost.tsx) | 1.3k | TourScreenHost — what a tour asks before it changes the screen Draws the question a door asks before a tour closes what the singer has op... |
| `backgrounds` | [PremiumBackgroundPicker.tsx](../../src/features/backgrounds/PremiumBackgroundPicker.tsx) | 1.2k | PremiumBackgroundPicker — compact accessible stage gallery Locked cards intentionally render an atmospheric placeholder and never ask the... |
| `playback` | [usePlaybackController.ts](../../src/features/playback/usePlaybackController.ts) | 1.2k | usePlaybackController — the Singing tab's transport Start/stop/seek across the three playback modes (free practice, session, backing track). |
| `routing` | [useHashRouter.ts](../../src/features/routing/useHashRouter.ts) | 1.2k | useHashRouter — binds the URL hash to app state, both directions The app has no file-system router. |
| `account` | [native-sign-in.ts](../../src/features/account/native-sign-in.ts) | 1.1k | Native sign-in — the phone's own Apple and Google ceremonies On the web, Google sign-in is a full-page redirect (the app's `COOP: same-or... |
| `session-drummer` | [session-drummer-engine.ts](../../src/features/session-drummer/session-drummer-engine.ts) | 1.1k | A session-scoped drummer borrows the room graph and either scheduled score beats or one manual-tempo clock. |
| `falling-notes` | [useFallingNotesController.ts](../../src/features/falling-notes/useFallingNotesController.ts) | 1.0k | useFallingNotesController — Game logic for Synthesia-style piano practice |
| `practice` | [usePracticeController.ts](../../src/features/practice/usePracticeController.ts) | 1.0k | usePracticeController — mic capture and scoring for the Singing tab Owns one mic lease for the duration of the practice run. |
| `community` | [ProfileView.tsx](../../src/features/community/ProfileView.tsx) | 800 | ProfileView — your voice, so far Lifted out of CommunityShare, where it was ~200 lines inside an 1100-line component and could not be loo... |
| `whats-new` | [whats-new-content.tsx](../../src/features/whats-new/whats-new-content.tsx) | 800 | What's New — the 0.9 line, in the visitor's terms One page for the whole release LINE, not one per version, because that is the granulari... |
| `tabs` | [constants.ts](../../src/features/tabs/constants.ts) | 550 | ── Tab ID constants Use these everywhere instead of raw strings. |
| `session` | [useSessionSequencer.ts](../../src/features/session/useSessionSequencer.ts) | 500 | useSessionSequencer — drives a multi-item practice session item by item Between items it rewrites global musical context (key, scale, bpm... |
| `keyboard` | [useKeyboardShortcuts.ts](../../src/features/keyboard/useKeyboardShortcuts.ts) | 400 | useKeyboardShortcuts — global hotkeys, mounted once by App One document-level keydown listener for the whole app. |
| `jam` | [useJamRoomBackground.ts](../../src/features/jam/useJamRoomBackground.ts) | 300 | Jam room background controller — shared host selection and protected bytes A Jam background is room state, not a personal preference. |
| `rooms` | [contract.ts](../../src/features/rooms/contract.ts) | 300 | The room contract. |
| `recording` | [useRecordingController.ts](../../src/features/recording/useRecordingController.ts) | 250 | useRecordingController — sung input captured as editable notes Feeds mic frames through the shared live-pitch pipeline (@/lib/pitch-pipel... |
| `check-up` | [HomeCheckupCard.tsx](../../src/features/check-up/HomeCheckupCard.tsx) | 200 | HomeCheckupCard — "A week since your last Check-up", on Home The reason to come back on day 7 (docs/specs/weekly-check-up.ears.md). |
| `instrument-room` | [InstrumentRoomDoor.tsx](../../src/features/instrument-room/InstrumentRoomDoor.tsx) | 200 | The instrument room door Shown once, the first time somebody presses the Piano or Guitar tab, because each of those now opens two differe... |
| `editor` | [useEditorController.ts](../../src/features/editor/useEditorController.ts) | 150 | useEditorController — Compose-tab actions (MIDI import/export, share) The thin action layer over the piano-roll editor: import a MIDI fil... |
| `practice-timer` | [PracticeTimerPill.tsx](../../src/features/practice-timer/PracticeTimerPill.tsx) | 150 | PracticeTimerPill — the ambient voice-rest readout Deliberately quiet: it only appears once the timer has something to say, and the phase... |
| `glass-adventure` | [main.tsx](../../src/features/glass-adventure/main.tsx) | 100 | Glassworks campaign entry — MercuryPitch's standalone museum front door |
| `events` | [usePianoRollEvents.ts](../../src/features/events/usePianoRollEvents.ts) | 50 | usePianoRollEvents — bridges eventBus messages into app state The canvas piano roll is not a Solid component, so it cannot call stores di... |

#### Library subsystems (`src/lib/<dir>/`) — algorithm packages

| Module | Entry point | LOC | What it is |
|---|---|---|---|
| `studio` | [studio-recorder.ts](../../src/lib/studio/record/studio-recorder.ts) | 26.9k | Studio recorder — arm lanes, count in, record every armed lane's take on the song's clock, and hand each take over to be kept Arming a la... |
| `guitar` | [guitar-live-score.ts](../../src/lib/guitar/guitar-live-score.ts) | 12.5k | Guitar live score — bounded, evidence-honest feedback while a take is running. |
| `jam` | [jam-net-stats.ts](../../src/lib/jam/jam-net-stats.ts) | 11.0k | ── Jam network stats One RTCStatsReport, reduced to the numbers that decide whether two people can play together. |
| `ear` | [banks.ts](../../src/lib/ear/banks.ts) | 9.1k | Ear Lab — identification item banks (Leap, Stack, Contour). |
| `studio-fx` | [index.ts](../../src/lib/studio-fx/index.ts) | 6.9k | Studio FX — insert effect chains for Studio tracks and the master bus For a beginner, nothing needs choosing: `autoMixChain(role, clip)`... |
| `merc` | [renderer.ts](../../src/lib/merc/renderer.ts) | 5.4k | Merc renderer — one canvas, one WebGL2 context, one simulated Merc mount() draws Merc into a container. |
| `tv-stage` | [renderer.ts](../../src/lib/tv-stage/renderer.ts) | 4.9k | TV stage renderer — the stage, drawn on a canvas at the TV's size One frame of the stage from its state (model.ts) and the wall clock: th... |
| `guided-voice` | [index.ts](../../src/lib/guided-voice/index.ts) | 4.7k | Guided Voice — local assessment science and safety foundation |
| `i18n` | [copy.ts](../../src/lib/i18n/copy.ts) | 4.1k | Copy: typed messages that read the app language, English when in doubt A surface keeps its English beside itself, in `<surface>.messages.... |
| `backgrounds` | [background-catalog.ts](../../src/lib/backgrounds/background-catalog.ts) | 3.4k | Background catalog — one typed registry for every performance environment Supporter sources are opaque protected keys, never public asset... |
| `sync` | [sync-protocol.ts](../../src/lib/sync/sync-protocol.ts) | 2.8k | ── Sync wire protocol How a portable bundle crosses a DataChannel: the receiver pulls. |
| `twin-reveal` | [twin-reveal.ts](../../src/lib/twin-reveal/twin-reveal.ts) | 2.8k | Twin reveal — the card that turns until it shows the voice twin One reveal for the website and the phone app, without a framework: make i... |
| `mirror` | [metrics.ts](../../src/lib/mirror/metrics.ts) | 2.5k | Voice Mirror — pure metrics over F0 frame streams. |
| `transcription` | [transcription-score.ts](../../src/lib/transcription/transcription-score.ts) | 2.5k | Scoring a transcription against a tab Shared by `node scripts/transcribe-bench.mjs` and the Lab's transcription bench, so a number on scr... |
| `song-name` | [song-name.ts](../../src/lib/song-name/song-name.ts) | 2.2k | A song file's name, read into the words that name the song A song is saved under the name of the file it came from, and a downloaded file... |
| `shazam` | [melody-matcher.ts](../../src/lib/shazam/melody-matcher.ts) | 2.1k | Melody Matcher — Multi-feature DTW scoring against fingerprints Phase 3 of Shazam Sing Takes a LivePitchContour (from the live pitch buff... |
| `pitch-algorithms` | [index.ts](../../src/lib/pitch-algorithms/index.ts) | 2.0k | Pitch Algorithms Library Export |
| `glide` | [glide-engine.ts](../../src/lib/glide/glide-engine.ts) | 1.9k | Glide engine — a voice following a moving target: the lit share of each arch Ng slides' engine, and Lip roll's. |
| `sequence` | [sequence-engine.ts](../../src/lib/sequence/sequence-engine.ts) | 1.9k | Sequence engine — a phrase sung back note by note: each lands or misses Echo's engine, and later Note runner's and the onboarding's sung... |
| `hold` | [hold-engine.ts](../../src/lib/hold/hold-engine.ts) | 1.7k | Hold engine — one held note: lock, breaks, the lantern's fill and the end A pure tick on a state object, the shape of `tickPhysics` in `s... |
| `audio-input` | [mic-roster.ts](../../src/lib/audio-input/mic-roster.ts) | 1.3k | Mic roster — every connected input, and which one is in charge `enumerateDevices()` answers "what is plugged in" in two dialects. |
| `check-up` | [then-and-now.ts](../../src/lib/check-up/then-and-now.ts) | 1.2k | Weekly Check-up — then and now, from the voiceprint history What moved between a singer's first week of Check-ups and their latest, said... |
| `domain` | [performance-take.ts](../../src/lib/domain/performance-take.ts) | 1.2k | Performance Take — local replay and scored-result contract Hear Yourself still uses its original VoiceTake stores internally, but a kept... |
| `glass` | [fracture.ts](../../src/lib/glass/fracture.ts) | 1.2k | Glass — fracture geometry, shard physics and the shatter timeline (spec §7 + §17.3). |
| `cast-receiver` | [receiver.ts](../../src/lib/cast-receiver/receiver.ts) | 1.1k | Cast receiver — the stage on a Cast device, run by its senders REQ-TV-110: on a Google Cast device the stage is a Custom Web Receiver tha... |
| `key-shift` | [key-shift-graph.ts](../../src/lib/key-shift/key-shift-graph.ts) | 1.1k | Key shift graph — routes audio buses through the key shifter Three buses: - pitched: everything that moves with the key → shifter P; - vo... |
| `pitch-pipeline` | [index.ts](../../src/lib/pitch-pipeline/index.ts) | 1.1k | Barrel for the shared vocal pitch denoise + note-segmentation pipeline. |
| `portable` | [portable-audio.ts](../../src/lib/portable/portable-audio.ts) | 950 | ── Portable audio Turns a stored WAV stem into something small enough to send or to keep on a phone. |
| `tab` | [gp-to-midi-song.ts](../../src/lib/tab/gp-to-midi-song.ts) | 800 | Guitar Pro (.gp/.gp3/.gp4/.gp5/.gpx) → MidiSong mapping Pure mapping from an alphaTab Score into the app's existing MidiSong shape, so im... |
| `drive` | [drive-client.ts](../../src/lib/drive/drive-client.ts) | 650 | ── Google Drive client The handful of Drive REST calls sync needs, and nothing else. |
| `key-detection` | [index.ts](../../src/lib/key-detection/index.ts) | 300 | Key Detection — barrel for musical-key estimation Krumhansl-Schmuckler profile correlation over a pitch-class histogram. |
| `room-songs` | [run-tally.ts](../../src/lib/room-songs/run-tally.ts) | 300 | Run tally: what a finished run says, in counted notes A run is the notes that were asked for and which of them landed. |
| `platform` | [index.ts](../../src/lib/platform/index.ts) | 200 | Platform services — web implementations. |
| `pitch-measurements` | [index.ts](../../src/lib/pitch-measurements/index.ts) | 150 | Pitch measurements — shared neutral F0 primitives |
| `timing` | [input-latency.ts](../../src/lib/timing/input-latency.ts) | 100 | Drum Night latency calibration — bounded robust estimates, never guesses. |
| `audio` | [stereo-hold.ts](../../src/lib/audio/stereo-hold.ts) | 50 | Stereo hold — keeps a stereo path at two channels after its sources end Chromium resets a DelayNode, a biquad or IIR filter and an oversa... |
| `gpu` | [webgpu-device.ts](../../src/lib/gpu/webgpu-device.ts) | 50 | WebGPU device acquisition (seam for the planned TypeGPU backend) Adapted from the chaos-master project's WebgpuAdapter: a single shared d... |

#### Core library files (`src/lib/*.ts`, 400+ LOC)

| File | LOC | What it is |
|---|---|---|
| [piano-roll.ts](../../src/lib/piano-roll.ts) | 6.0k | Piano Roll Editor — Canvas-based note editor |
| [audio-engine.ts](../../src/lib/audio-engine.ts) | 2.9k | Audio Engine — Web Audio API playback and microphone input |
| [vocal-analyzer.ts](../../src/lib/vocal-analyzer.ts) | 1.5k | Vocal Analyzer — DSP utilities for vocal analysis features Phase 1: Intensity Mirroring, Breathiness Index, Slide Tracking |
| [uvr-api.ts](../../src/lib/uvr-api.ts) | 1.1k | UVR API Client - Frontend Integration |
| [sheet-music-renderer.ts](../../src/lib/sheet-music-renderer.ts) | 900 | Sheet Music Renderer — MelodyItem[] → VexFlow notation Renders a melody as proper multi-measure notation (barlines, key-aware accidentals... |
| [use-dry-voice-capture.ts](../../src/lib/use-dry-voice-capture.ts) | 850 | Dry Voice Capture Controller — reusable local mic recording and review Owns the full temporary-capture lifecycle but never persists a take. |
| [preview-player.ts](../../src/lib/preview-player.ts) | 800 | Preview player — pop-free HTMLAudioElement playback HOW TO NOT POP, the house rules (see .claude/memory/ audio-pop-free-playback.md): A b... |
| [runpod-bridge.ts](../../src/lib/runpod-bridge.ts) | 800 | RunPod bridge — HTTP request/response handling Turns the app's /api/uvr/* requests into RunPod job calls and back into the responses the... |
| [sw-runtime.ts](../../src/lib/sw-runtime.ts) | 800 | sw-runtime — every caching rule src/sw.ts follows src/sw.ts is the worker: it owns the globals (`self`, `clients`, `skipWaiting`, `__WB_M... |
| [mic-manager.ts](../../src/lib/mic-manager.ts) | 750 | ── MicManager Single, reference-counted owner of the capture microphone for the app's analysis features (pitch detection, scoring, live v... |
| [output-keeper.ts](../../src/lib/output-keeper.ts) | 750 | Output keeper: the app's sound, after a trip to another app On an iPhone every AudioContext of a page plays through ONE output, started f... |
| [practice-engine.ts](../../src/lib/practice-engine.ts) | 750 | Practice Engine — Mic, pitch detection, accuracy scoring |
| [funnel-event-catalog.ts](../../src/lib/funnel-event-catalog.ts) | 700 | funnel-event-catalog — the ONE list of funnel event names Both halves of the funnel read this file: each client surface derives its event... |
| [playback-runtime.ts](../../src/lib/playback-runtime.ts) | 700 | PlaybackRuntime - Unified playback orchestrator Manages audio timing and syncs with PianoRollEditor |
| [useWhisperTranscription.ts](../../src/lib/useWhisperTranscription.ts) | 700 | Shared Whisper transcription controller hook. |
| [uvr-processing-pipeline.ts](../../src/lib/uvr-processing-pipeline.ts) | 700 | UVR Processing Pipeline — Unified abstraction over: • Server mode → upload → poll /status → download stems • Local mode → VocalSeparator... |
| [runpod.ts](../../src/lib/runpod.ts) | 650 | RunPod bridge — translate the app's /api/uvr/* contract to/from RunPod's serverless job API. |
| [effect-renderer.ts](../../src/lib/effect-renderer.ts) | 600 | Shared Effect Renderer Pure canvas drawing functions for slide, ease, and vibrato effects. |
| [lyrics-automap.ts](../../src/lib/lyrics-automap.ts) | 600 | Lyrics automap — pasted lyric lines timed against the sung notes Untimed lyrics (a paste, a .txt, an LRCLIB record with plain lyrics only... |
| [lyrics-service.ts](../../src/lib/lyrics-service.ts) | 600 | Lyrics Service — fetch, parse, and sync lyrics |
| [uvr-stem-split.ts](../../src/lib/uvr-stem-split.ts) | 600 | Stem split — break a session's instrumental into its parts Second separation pass over the ALREADY-SEPARATED instrumental: the server (de... |
| [consent.ts](../../src/lib/consent.ts) | 550 | Cookie consent + Google Consent Mode v2 (Google Ads + GA4). |
| [device-tier.ts](../../src/lib/device-tier.ts) | 550 | Device tier — one answer to "how much frame budget does this machine have?" TV browsers (Google TV / Android TV, Tizen, webOS, Fire TV) a... |
| [hash-router.ts](../../src/lib/hash-router.ts) | 550 | Hash Router — Client-side hash-based routing |
| [ios-sound.fixture.ts](../../src/lib/ios-sound.fixture.ts) | 550 | An iPhone's sound, for tests: one output under every clock A browser and the iOS simulator both play on where an iPhone goes silent, so t... |
| [pitch-algorithm-tester.ts](../../src/lib/pitch-algorithm-tester.ts) | 550 | Pitch Algorithm Tester — Compare pitch detection algorithms |
| [party-game-packs.ts](../../src/lib/party-game-packs.ts) | 500 | Party Game Packs — shared schema, sanitization & JSON import/export Pure TypeScript with zero DOM, SolidJS, or Workers globals so the Adm... |
| [portable-console.ts](../../src/lib/portable-console.ts) | 500 | Portable console — the browser console, on the device that has the bug Reaching Safari's inspector means a cable, a Mac, and a page that... |
| [scale-data.ts](../../src/lib/scale-data.ts) | 500 | Scale Data — Music theory utilities for MercuryPitch |
| [share-codec.ts](../../src/lib/share-codec.ts) | 500 | Share Codec — Base64url self-contained payload encoding Encodes melodies, exercises, and daily routines into compact base64url strings su... |
| [use-midi-song-picker.ts](../../src/lib/use-midi-song-picker.ts) | 500 | useMidiSongPicker — shared song-picker state + MIDI import flow Used by the guitar + piano (falling-notes) song pickers. |
| [audio-unlock.ts](../../src/lib/audio-unlock.ts) | 450 | audio-unlock — make WebAudio actually audible on iOS Safari Two separate iOS behaviours conspire to keep WebAudio silent even though "the... |
| [lrc-generator.ts](../../src/lib/lrc-generator.ts) | 450 | LRC Generator — pure functions for building LRC-formatted text Tests: src/tests/lrc-generator.test.ts |
| [lyricsfile.ts](../../src/lib/lyricsfile.ts) | 450 | lyricsfile 1.0 — serialising a mapping to the interchange format Enhanced LRC is what the app has always exported, and it is lossy in way... |
| [mic-latency-route.ts](../../src/lib/mic-latency-route.ts) | 450 | mic-latency-route — the round trip on a route with a delay of its own Measures the round trip on a TV over AirPlay or HDMI, or on a Bluet... |
| [midi-generator.ts](../../src/lib/midi-generator.ts) | 450 | MIDI Generator — pitch-detect vocal audio → Standard MIDI File |
| [midi-song.ts](../../src/lib/midi-song.ts) | 450 | MIDI Song Parser — multi-track import with instrument names Unlike importMelodyFromMIDI (which flattens everything into one melody), this... |
| [pwa-service-worker.ts](../../src/lib/pwa-service-worker.ts) | 450 | pwa-service-worker — register src/sw.ts and route its updates to the user The worker (src/sw.ts) serves the app from a precache, one buil... |
| [sound-start.ts](../../src/lib/sound-start.ts) | 450 | Sound start: on an iPhone's browser, a start made so that it is heard An iPhone can play a page's sound into nothing. |
| [stage-controls-hider.ts](../../src/lib/stage-controls-hider.ts) | 450 | Stage controls hider: one place that decides when controls hide or stay Shared by Karaoke Night's web zen stage and the native app's run... |
| [transcription-alignment-utils.ts](../../src/lib/transcription-alignment-utils.ts) | 450 | Shared transcription + alignment utilities. |
| [uvr-song-preparation.ts](../../src/lib/uvr-song-preparation.ts) | 450 | UVR song preparation — durable file-to-session orchestration shared by every upload surface UI remains outside this module. |
| [vocal-separator.ts](../../src/lib/vocal-separator.ts) | 400 | Vocal Separator — Main-thread API wrapping the Web Worker |

#### Stores (`src/stores/`) — global reactive state

| File | LOC | What it is |
|---|---|---|
| [jam-store.ts](../../src/stores/jam-store.ts) | 3.3k | ── Jam store Reactive state management for P2P jam sessions. |
| [app-store.ts](../../src/stores/app-store.ts) | 2.6k | App Store — audio-engine singleton, key/scale, and ALL guided-tour content Two unrelated things share this file for historical reasons: 1. |
| [uvr-store.ts](../../src/stores/uvr-store.ts) | 2.0k | UVR Store — stem separation: settings, job status, and session records Covers both processing modes: `local` (ONNX in-browser, WebGPU whe... |
| [melody-store.ts](../../src/stores/melody-store.ts) | 1.8k | Melody Store — Melody items and scale data (in-memory) |
| [sync-store.ts](../../src/stores/sync-store.ts) | 1.4k | ── Sync store One person, two devices, a room code between them. |
| [drive-sync-store.ts](../../src/stores/drive-sync-store.ts) | 900 | ── Drive sync store The user's own Google Drive as the place a library survives. |
| [karaoke-playlist-store.ts](../../src/stores/karaoke-playlist-store.ts) | 800 | Karaoke Playlist Store — persisted set lists + playback transport A playlist is a saved, reusable set list built from session groups and/... |
| [notifications-store.ts](../../src/stores/notifications-store.ts) | 800 | Notifications Store — toast queue Toasts are pushed from anywhere and rendered by Notifications.tsx. |
| [settings-store.ts](../../src/stores/settings-store.ts) | 750 | Settings Store — every persisted user preference, plus its defaults `SettingsConfig` is the shape; `DEFAULT_SETTINGS` is the fallback use... |
| [ui-store.ts](../../src/stores/ui-store.ts) | 750 | UI Store — active tab, modal/library visibility, focus mode, first-run flags `setActiveTab` is the app's navigation primitive; `onTabTran... |
| [ear-lab-store.ts](../../src/stores/ear-lab-store.ts) | 700 | Ear Lab store — readings, ratings and calibration history. |
| [native-shell-store.ts](../../src/stores/native-shell-store.ts) | 700 | Native shell bridge — how a room and the native chrome reach each other The native shell (`apps/mercurypitch/src/shell/`) draws the botto... |
| [practice-session-store.ts](../../src/stores/practice-session-store.ts) | 500 | Practice Session Store — the multi-item guided practice run A session is an ordered list of SessionItems, each repeated N times. |
| [session-store.ts](../../src/stores/session-store.ts) | 500 | Session Store — Unified session management with localStorage |
| [output-check.ts](../../src/stores/output-check.ts) | 450 | The output check: where the page's sound goes now, read fresh A context runs for life at the rate WebKit's output had as it was made, and... |
| [jam-diagnostics-store.ts](../../src/stores/jam-diagnostics-store.ts) | 400 | ── Jam diagnostics store The numbers behind the Jam network panel, and the loop that collects them. |
| [launch-gift-store.ts](../../src/stores/launch-gift-store.ts) | 400 | launch-gift-store — the launch gift, as this browser sees it The server claims the featured promo code the moment an account's email is c... |
| [onboarding-store.ts](../../src/stores/onboarding-store.ts) | 400 | First Light — onboarding flow state Which beat the visitor is on, which track they picked, and what (if anything) the voiceprint measured. |
| [mic-latency-store.ts](../../src/stores/mic-latency-store.ts) | 350 | Mic Latency Store — the measured round trip, per input device Per device on purpose: a USB interface and a laptop's built-in mic differ b... |
| [theme-store.ts](../../src/stores/theme-store.ts) | 350 | Theme Store — the nine colour presets and how one gets picked Adding a preset means keeping `THEME_PRESETS`, `THEME_INFO`, `THEME_CHROME_... |
| [exercise-history-store.ts](../../src/stores/exercise-history-store.ts) | 300 | Exercise History Store — completed-run log and per-exercise stats `recordExerciseResult` is the single funnel every exercise calls on fin... |
| [experimental-features-store.ts](../../src/stores/experimental-features-store.ts) | 300 | Experimental features store — what this page shows, and the switches it reads at startup The build gives every experimental feature a def... |
| [jam-pitch-provision-store.ts](../../src/stores/jam-pitch-provision-store.ts) | 300 | ── Working out a room song's pitch line A song that has never been opened in the stem mixer has no stored analysis, so `sessionSongNotes`... |
| [native-device-api.ts](../../src/stores/native-device-api.ts) | 300 | The device, as the native app lends it to rooms: its types What `registerNativeDevice()` (native-shell-store.ts) takes: the app's one Aud... |
| [airplay-suspicion.ts](../../src/stores/airplay-suspicion.ts) | 250 | AirPlay suspected — where the page's sound likely goes, from its rate The route (audio-route-store.ts) is the app's own AVAudioSession's,... |
| [jam-picker-store.ts](../../src/stores/jam-picker-store.ts) | 250 | ── What a room can sing, and the act of picking it The picker used to live inside JamPanel: its shelves, the fetches that fill them, the... |
| [annotation-store.ts](../../src/stores/annotation-store.ts) | 200 | Annotation Store — Sonic Visualiser-style annotation CRUD |
| [audio-route-store.ts](../../src/stores/audio-route-store.ts) | 200 | Audio Route Store — where the app's sound goes, as the phone says The route the phone plays the app's sound on (the speaker, headphones,... |
| [free-taste-store.ts](../../src/stores/free-taste-store.ts) | 200 | The premium rooms' free taste, as it stands on this phone: the runs each room has given, whether the gate is on, and whether a room may o... |
| [walkthrough-store.ts](../../src/stores/walkthrough-store.ts) | 200 | Walkthrough Store — Track completed walkthroughs |
| [blocked-singers-store.ts](../../src/stores/blocked-singers-store.ts) | 150 | Blocked singers — whom this account blocked, as this device knows it A board hides a singer the moment they are blocked from it (slice 4b... |
| [echo-store.ts](../../src/stores/echo-store.ts) | 150 | Echo's records: the best at each level, the singer's root, the demo seen The live table of Echo's bests (its shape, its ordering and how... |
| [falling-notes-store.ts](../../src/stores/falling-notes-store.ts) | 150 | Falling Notes Store — Game state for Synthesia-style piano practice |
| [first-note-store.ts](../../src/stores/first-note-store.ts) | 150 | First note's records — the best at each level, the demo seen A best is the most entries a run came in on the note, and among runs that ca... |
| [glide-room-store.ts](../../src/stores/glide-room-store.ts) | 150 | A glide room's records: its bests, the easy note, the demo seen What each glide room keeps, made once for both (Lip roll's lip-roll-store... |
| [harmony-store.ts](../../src/stores/harmony-store.ts) | 150 | Harmony's records — the best at each level, and how it is sung A best is the most lines sung in harmony (every note a third from Merc's)... |
| [home-note-store.ts](../../src/stores/home-note-store.ts) | 150 | Home note's records — the best at each level, the demo seen A best is the most rounds found in a run, and among runs that found as many,... |
| [leap-store.ts](../../src/stores/leap-store.ts) | 150 | Leap's records — the best at each level, the demo seen A best is the most leaps landed in a run, and among runs that landed as many, the... |
| [locale-store.ts](../../src/stores/locale-store.ts) | 150 | Locale store: the language the singer chose, kept on this device `languageChoice()` is the *chooser*, as `themeSource()` is for the theme... |
| [practice-timer-store.ts](../../src/stores/practice-timer-store.ts) | 150 | Practice Timer Store — the voice-rest clock Off by default. |
| [saved-midi-songs-store.ts](../../src/stores/saved-midi-songs-store.ts) | 150 | Saved MIDI Songs Store — imported MIDI songs (localStorage) Imported MIDI files for guitar/piano practice are kept in a shared store so t... |
| [sync-ui-store.ts](../../src/stores/sync-ui-store.ts) | 150 | ── Sync UI state Whether the sync dialog is showing, whether a session is alive behind it, and — in the words the surfaces say out loud —... |
| [console-store.ts](../../src/stores/console-store.ts) | 100 | Console Store — in-app console log capture for the debug overlay Mirrors console output into a ring buffer the ConsoleLog panel renders,... |
| [exercise-level.ts](../../src/stores/exercise-level.ts) | 100 | Exercise level — how strictly the premium exercises hear a voice The level is the accuracy tier Settings already has: Learning, Singer or... |
| [exercise-titles.messages.ts](../../src/stores/exercise-titles.messages.ts) | 100 | The names of the website's singing drills, the messages TRANSLATOR NOTE. |
| [index.ts](../../src/stores/index.ts) | 100 | Stores barrel export |
| [mic-latency-path-store.ts](../../src/stores/mic-latency-path-store.ts) | 100 | Mic latency path store — the output path of the clock each round trip was measured on, kept beside the measurement The latency wizard mea... |
| [mic-store.ts](../../src/stores/mic-store.ts) | 100 | Mic Store — page-facing mic indicator (NOT the device owner) Device ownership lives in src/lib/mic-manager.ts. |
| [pane-layout-store.ts](../../src/stores/pane-layout-store.ts) | 100 | Pane Layout Store — Multi-pane layout persistence |
| [sing-takes-store.ts](../../src/stores/sing-takes-store.ts) | 100 | Sing takes — the summaries this phone keeps, and nothing else A kept take is four numbers and two timestamps. |
| [singing-sheet-store.ts](../../src/stores/singing-sheet-store.ts) | 100 | Singing sheet store — the Singing tab opened on its sheet view, in a key `#/singing/sheet` (lib/hash-router.ts) opens the Singing tab on... |
| [voice-rest.messages.ts](../../src/stores/voice-rest.messages.ts) | 100 | The voice rest, the messages: a clock that says when to stop singing TRANSLATOR NOTE. |
| [background-store.ts](../../src/stores/background-store.ts) | 50 | Premium background store compatibility facade The account-safe catalog store is route-neutral so standalone surfaces can use it without i... |
| [best-kept.ts](../../src/stores/best-kept.ts) | 50 | Whether a new best reached this device's storage, and the notice if not A best lives in a persisted signal: with the storage full the roo... |
| [billing-store.ts](../../src/stores/billing-store.ts) | 50 | Billing store — credit-balance refresh signal The balance is displayed by PricingPanel (Settings → Account) via /api/billing/me. |
| [developer-console-store.ts](../../src/stores/developer-console-store.ts) | 50 | Developer console store — whether the floating console is switched on The switch, kept apart from the log it shows (console-store.ts). |
| [drill-name.ts](../../src/stores/drill-name.ts) | 50 | What a drill is called, wherever a screen names one By the name on its own card of the Exercises page, so that a daily routine, a week of... |
| [exercise-level.messages.de.ts](../../src/stores/exercise-level.messages.de.ts) | 50 | The exercise levels' names, in German (de-DE): Einstieg, Mittel, Profi The words and the rules are the glossary's (docs/i18n/glossary-de.... |
| [exercise-level.messages.es.ts](../../src/stores/exercise-level.messages.es.ts) | 50 | The exercises' levels, in Spanish (es-ES) Each has one form for every singer (docs/i18n/glossary-es.md). |
| [exercise-level.messages.fr.ts](../../src/stores/exercise-level.messages.fr.ts) | 50 | The exercise levels' names, in French (fr-FR) The words and the rules are the glossary's (docs/i18n/glossary-fr.md). |
| [exercise-level.messages.hr.ts](../../src/stores/exercise-level.messages.hr.ts) | 50 | The exercise levels' names, in Croatian (hr-HR): Osnovno, Srednje, Pro The words and the rules are the glossary's (docs/i18n/glossary-hr.md). |
| [exercise-level.messages.it.ts](../../src/stores/exercise-level.messages.it.ts) | 50 | The exercise levels' names, in Italian (it-IT): Base, Normale, Pro The words and the rules are the glossary's (docs/i18n/glossary-it.md). |
| [exercise-level.messages.ts](../../src/stores/exercise-level.messages.ts) | 50 | The exercise levels' names, the messages: Learning, Singer, Professional TRANSLATOR NOTE. |
| [exercise-names.messages.de.ts](../../src/stores/exercise-names.messages.de.ts) | 50 | The rooms of Merc's nine exercises by name, in German (de-DE) The names are the phone app's, word for word: the titles of the same rooms... |
| [exercise-names.messages.es.ts](../../src/stores/exercise-names.messages.es.ts) | 50 | The rooms of Merc's nine exercises by name, in Spanish (es-ES) The names are the phone app's, word for word: the titles of the same rooms... |
| [exercise-names.messages.fr.ts](../../src/stores/exercise-names.messages.fr.ts) | 50 | The rooms of Merc's nine exercises by name, in French (fr-FR) The names are the phone app's, word for word: the titles of the same rooms... |
| [exercise-names.messages.hr.ts](../../src/stores/exercise-names.messages.hr.ts) | 50 | The rooms of Merc's nine exercises by name, in Croatian (hr-HR) The names are the phone app's, word for word: the titles of the same room... |
| [exercise-names.messages.it.ts](../../src/stores/exercise-names.messages.it.ts) | 50 | The rooms of Merc's nine exercises by name, in Italian (it-IT) The names are the phone app's, word for word: the titles of the same rooms... |
| [exercise-names.messages.ts](../../src/stores/exercise-names.messages.ts) | 50 | The rooms of Merc's nine exercises by name, the messages TRANSLATOR NOTE. |
| [exercise-names.ts](../../src/stores/exercise-names.ts) | 50 | Merc's nine exercises by name, as the shell titles their rooms An exercise opens as a room the shell pushes, and the room's name is that... |
| [first-song-store.ts](../../src/stores/first-song-store.ts) | 50 | First song: whether this visitor has a song of their own yet Somebody's first song gets a card of its own at the top of the page. |
| [karaoke-key-store.ts](../../src/stores/karaoke-key-store.ts) | 50 | Karaoke key store — the key each song was last sung in A per-song key shift (semitones, −6..+6), remembered on this device so a song come... |
| [karaoke-settings-store.ts](../../src/stores/karaoke-settings-store.ts) | 50 | Karaoke Settings Store — the preferences the Karaoke tab actually honours These used to live behind the cogwheel in the Karaoke tab heade... |
| [launch-gift-news.messages.de.ts](../../src/stores/launch-gift-news.messages.de.ts) | 50 | The launch gift: that it came, waits or is gone, in German (de-DE) The words and the rules are the glossary's (docs/i18n/glossary-de.md). |
| [launch-gift-news.messages.es.ts](../../src/stores/launch-gift-news.messages.es.ts) | 50 | The launch gift: that it came, waits or is gone, in Spanish (es-ES) The words and the rules are the glossary's (docs/i18n/glossary-es.md). |
| [launch-gift-news.messages.fr.ts](../../src/stores/launch-gift-news.messages.fr.ts) | 50 | The launch gift: that it came, waits or is gone, in French (fr-FR) The words and the rules are the glossary's (docs/i18n/glossary-fr.md). |
| [launch-gift-news.messages.hr.ts](../../src/stores/launch-gift-news.messages.hr.ts) | 50 | The launch gift: that it came, waits or is gone, in Croatian (hr-HR) The words and the rules are the glossary's (docs/i18n/glossary-hr.md). |
| [launch-gift-news.messages.it.ts](../../src/stores/launch-gift-news.messages.it.ts) | 50 | The launch gift: that it came, waits or is gone, in Italian (it-IT) The words and the rules are the glossary's (docs/i18n/glossary-it.md). |
| [launch-gift-news.messages.ts](../../src/stores/launch-gift-news.messages.ts) | 50 | The launch gift, the messages: that it came, waits or is gone TRANSLATOR NOTE. |
| [lip-roll-store.ts](../../src/stores/lip-roll-store.ts) | 50 | Lip roll's records: the best at each level, the singer's easy note The glide rooms' records (glide-room-store.ts) under Lip roll's keys:... |
| [live-mic-store.ts](../../src/stores/live-mic-store.ts) | 50 | Live mic store — what the singing room's microphone heard, for others The stem mixer's microphone keeps its own pitch readings and works... |
| [ng-slides-store.ts](../../src/stores/ng-slides-store.ts) | 50 | Ng slides' records: the best at each level, the singer's easy note The glide rooms' records (glide-room-store.ts) under Ng slides' keys:... |
| [playback-state-store.ts](../../src/stores/playback-state-store.ts) | 50 | Playback State Store — transport position, shared app-wide Prefer the `isPlaying()` / `isPaused()` / `isStopped()` helpers over reading t... |
| [playback-store.ts](../../src/stores/playback-store.ts) | 50 | Playback Store — Transport and playback state |
| [promo-store.ts](../../src/stores/promo-store.ts) | 50 | promo-store — the promo code the app offers with one click The server decides which code is featured and whether it is open (GET /api/bil... |
| [room-return-store.ts](../../src/stores/room-return-store.ts) | 50 | Room return store — a room the Exercises tab comes back to The Exercises tab keeps its place, as a tab bar does: an exercise left open by... |
| [room-words-store.ts](../../src/stores/room-words-store.ts) | 50 | A room's words, kept off a screen something else is about to take The native onboarding opens over the Sing room on a new install's first... |
| [settings-section.ts](../../src/stores/settings-section.ts) | 50 | Settings sections — the web Settings panel's sub-tabs, by name A module of its own so the native shell bridge (native-shell-store.ts) can... |
| [singer-sheet-store.ts](../../src/stores/singer-sheet-store.ts) | 50 | The singer sheet — which singer it is open on, if any The one sheet that reports or blocks a singer (src/components/moderation/SingerShee... |
| [songs-waiting-store.ts](../../src/stores/songs-waiting-store.ts) | 50 | Songs waiting: the free songs of an account that has none of its own yet Apart from first-song-store.ts, since loading the account's cred... |
| [studio-songs-store.ts](../../src/stores/studio-songs-store.ts) | 50 | Studio songs store — the open Studio page's song list, switch and New song, lent to the sidebar while the page is mounted The open song i... |
| [sync-summary.messages.de.ts](../../src/stores/sync-summary.messages.de.ts) | 50 | A sync session in one line, in German (de-DE): what it is doing now The words and the rules are the glossary's (docs/i18n/glossary-de.md). |
| [sync-summary.messages.es.ts](../../src/stores/sync-summary.messages.es.ts) | 50 | A sync session in one line, in Spanish (es-ES) The words and the rules are the glossary's (docs/i18n/glossary-es.md). |
| [sync-summary.messages.fr.ts](../../src/stores/sync-summary.messages.fr.ts) | 50 | What the song sync is doing, on one line, in French (fr-FR) The words and the rules are the glossary's (docs/i18n/glossary-fr.md). |
| [sync-summary.messages.hr.ts](../../src/stores/sync-summary.messages.hr.ts) | 50 | What song sync is doing, in one line, in Croatian (hr-HR) The words and the rules are the glossary's (docs/i18n/glossary-hr.md). |
| [sync-summary.messages.it.ts](../../src/stores/sync-summary.messages.it.ts) | 50 | What the song sync is doing, on one line, in Italian (it-IT) The words and the rules are the glossary's (docs/i18n/glossary-it.md). |
| [sync-summary.messages.ts](../../src/stores/sync-summary.messages.ts) | 50 | A sync session in one line, the messages: what it is doing now TRANSLATOR NOTE. |
| [theme-names.messages.de.ts](../../src/stores/theme-names.messages.de.ts) | 50 | The appearances, in German (de-DE): the name of each The words and the rules are the glossary's (docs/i18n/glossary-de.md). |
| [theme-names.messages.es.ts](../../src/stores/theme-names.messages.es.ts) | 50 | The appearances, in Spanish (es-ES) The words and the rules are the glossary's (docs/i18n/glossary-es.md). |
| [theme-names.messages.fr.ts](../../src/stores/theme-names.messages.fr.ts) | 50 | The names of the app's colors, in French (fr-FR) The words and the rules are the glossary's (docs/i18n/glossary-fr.md). |
| [theme-names.messages.hr.ts](../../src/stores/theme-names.messages.hr.ts) | 50 | The names of the app's sets of colors, in Croatian (hr-HR) The words and the rules are the glossary's (docs/i18n/glossary-hr.md). |
| [theme-names.messages.it.ts](../../src/stores/theme-names.messages.it.ts) | 50 | The names of the app's colors, in Italian (it-IT) The words and the rules are the glossary's (docs/i18n/glossary-it.md). |
| [theme-names.messages.ts](../../src/stores/theme-names.messages.ts) | 50 | The appearances, the messages: the name of each TRANSLATOR NOTE. |
| [transport-store.ts](../../src/stores/transport-store.ts) | 50 | Transport Store — persisted tempo, count-in and playback speed Every setter clamps to a musically valid range (bpm 40-280, speed 0.25-2.0x). |
| [tv-stage-store.ts](../../src/stores/tv-stage-store.ts) | 50 | TV stage store — how far ahead a connected TV draws the stage A TV that draws the Karaoke room's stage (src/lib/tv-stage/) shows the song... |
| [unlock-claims.ts](../../src/stores/unlock-claims.ts) | 50 | Unlock claims: a room that shows its own badges, and the tap you feel The notifications store's half of routing an unlock (its header exp... |
| [usage-store.ts](../../src/stores/usage-store.ts) | 50 | Usage store — lightweight cumulative "has really used the app" tracking Persists two coarse signals across sessions: - usageMs: foregroun... |
| [uvr-model-load.ts](../../src/stores/uvr-model-load.ts) | 50 | How much of the splitter's model has been downloaded, from 0 to 1. |
| [uvr-upload-queue-store.ts](../../src/stores/uvr-upload-queue-store.ts) | 50 | UVR Upload Queue Store — app-lifetime holder for the stem-upload queue |
| [voice-rest.messages.de.ts](../../src/stores/voice-rest.messages.de.ts) | 50 | The voice rest, in German (de-DE): a clock that says when to pause The words and the rules are the glossary's (docs/i18n/glossary-de.md). |
| [voice-rest.messages.es.ts](../../src/stores/voice-rest.messages.es.ts) | 50 | The voice rest, in Spanish (es-ES) The words and the rules are the glossary's (docs/i18n/glossary-es.md). |
| [voice-rest.messages.fr.ts](../../src/stores/voice-rest.messages.fr.ts) | 50 | The voice rest, in French (fr-FR): a clock that says when to stop singing The words and the rules are the glossary's (docs/i18n/glossary-... |
| [voice-rest.messages.hr.ts](../../src/stores/voice-rest.messages.hr.ts) | 50 | The voice rest, in Croatian (hr-HR): a clock that says when to stop singing The words and the rules are the glossary's (docs/i18n/glossar... |
| [voice-rest.messages.it.ts](../../src/stores/voice-rest.messages.it.ts) | 50 | The voice rest, in Italian (it-IT): when to stop singing, and for how long The words and the rules are the glossary's (docs/i18n/glossary... |

#### Pages (`src/pages/`) — route-level shells

| File | LOC | What it is |
|---|---|---|
| [GuitarPage.tsx](../../src/pages/GuitarPage.tsx) | 1.4k | Original tab fingering (Guitar Pro imports) is preserved through load. |
| [HomePage.tsx](../../src/pages/HomePage.tsx) | 800 | HomePage — the "today" landing surface One obvious next step: your streak (with forgiveness), today's generated 5–15 min session, this we... |
| [PianoPage.tsx](../../src/pages/PianoPage.tsx) | 400 | Route-neutral facade over the App-owned falling-notes runtime. |
| [EarLabPage.tsx](../../src/pages/EarLabPage.tsx) | 350 | EarLabPage — the Ear Lab tab: the Regulator Room around the bench and every drill stage. |
| [ExercisesPage.tsx](../../src/pages/ExercisesPage.tsx) | 350 | The web's frame for an exercise room, in the web build alone. |
| [PathPage.tsx](../../src/pages/PathPage.tsx) | 350 | PathPage — The Ascent: the guided learning path A serpentine trail of celestial week-orbs climbing a night sky — week 1 at the foot, week... |
| [guitar-page.fixture.ts](../../src/pages/guitar-page.fixture.ts) | 200 | The Guitar page at rest, for its tests What the page reads of the guitar while no song is loaded and nothing plays: its controller, its f... |
| [home-page.messages.ts](../../src/pages/home-page.messages.ts) | 200 | The website's Home, the messages: the head of the page, the streak and today's session TRANSLATOR NOTE. |
| [HomePlanCardMount.tsx](../../src/pages/HomePlanCardMount.tsx) | 150 | HomePlanCardMount — how Home reaches its "Your plan" card, and what Home does for it "Your plan" is the first week's card (src/features/p... |
| [LabPage.tsx](../../src/pages/LabPage.tsx) | 150 | Keep the real-mouse Lab specs runnable without putting a supporter token in CI. |
| [HomeCheckupCardMount.tsx](../../src/pages/HomeCheckupCardMount.tsx) | 100 | HomeCheckupCardMount — how Home reaches its weekly Check-up card The card (src/features/check-up/HomeCheckupCard) opens the Voice Mirror,... |
| [piano-page.fixture.ts](../../src/pages/piano-page.fixture.ts) | 100 | The Piano page at rest, for its tests The controller and the transport the page is handed with no song loaded and nothing playing. |
| [AnalysisPage.tsx](../../src/pages/AnalysisPage.tsx) | 50 | One dashboard at every width. |
| [ChallengesPage.tsx](../../src/pages/ChallengesPage.tsx) | 50 | Challenges tab (TAB_CHALLENGES). |
| [CommunityPage.tsx](../../src/pages/CommunityPage.tsx) | 50 | Community tab (TAB_COMMUNITY). |
| [JamPage.tsx](../../src/pages/JamPage.tsx) | 50 | Jam tab (TAB_JAM). |
| [KaraokePage.tsx](../../src/pages/KaraokePage.tsx) | 50 | Initial view / session come from the hash router (deep links), owned by AppShell so the router can keep writing them. |
| [LeaderboardPage.tsx](../../src/pages/LeaderboardPage.tsx) | 50 | Leaderboard tab (TAB_LEADERBOARD). |
| [SettingsPage.tsx](../../src/pages/SettingsPage.tsx) | 50 | SettingsPage — the Settings tab, and how it reaches the plan's section A thin wrapper around SettingsPanel, and the host that hands it "Y... |

#### Cloudflare Workers (`workers/`) — backend

| Module | Entry point | LOC | What it is |
|---|---|---|---|
| `db-worker` | [index.ts](../../workers/db-worker/src/index.ts) | 49.4k | ── MercuryPitch DB Worker Generic CRUD REST API over Cloudflare D1, matching the contract of the frontend ServerAdapter (src/db/adapters/... |
| `games-worker` | [index.ts](../../workers/games-worker/src/index.ts) | 31.9k | Games worker — routes for /games hub, TV stage, QR phone join, and room API Serves the Game Selector (/games), TV stage (/games/tv), phon... |
| `party-worker` | [index.ts](../../workers/party-worker/src/index.ts) | 28.3k | Party worker — routes for the karaoke party Serves the TV page (/tv), the phone page (/P/<code>, and /H/<code>/<token> for the TV's host... |
| `party-shared` | [audio-cues.ts](../../workers/party-shared/client/audio-cues.ts) | 3.4k | Party TV audio cues — studio-grade pop-free Web Audio game & crowd synth Follows MercuryPitch audible-envelope rules: exponential attack... |
| `jam-worker` | [index.ts](../../workers/jam-worker/src/index.ts) | 2.1k | ── Jam Signaling Worker WebSocket upgrade router → Durable Object signaling relay. |

<!-- END:GENERATED module-map -->

---

## 4. Invariants worth knowing before you edit

### Microphone

`src/lib/mic-manager.ts` is the **only** capture path — a single
reference-counted owner shared by every analysis feature. Any new surface that
uses the mic must `registerMicIndicator` and release **unconditionally** on
unmount, or the mic leaks across pages. Never call `setPreferredDevice` from
page-local UI. `src/lib/mic-sentinel.ts` is the watchdog; ask bug reporters for
`window.__micSentinel.dump()`.

### SolidJS reactivity

Props are **not** destructured — that breaks reactivity. Reactive accessors must
be read **synchronously**, never inside an async callback:

```tsx
// wrong -- "computations created outside a `createRoot`" warning
onClick={() => { void (async () => { await del(activeTrack().id) })() }}
// right -- read the signal first, then go async
onClick={() => { const t = activeTrack(); void (async () => { await del(t.id) })() }}
```

`<For>` recreates rows when the underlying store commits, which will cancel a
pointer gesture mid-drag. Resetting a value-bound signal clobbers
`currentTarget.value` if you read it afterwards.

### Canvas performance

Never iterate a full audio buffer per-pixel inside `requestAnimationFrame`.
Precompute a min/max peak mipmap in `Float32Array` blocks at load time and draw
from that — `O(1)` per frame, and it avoids the moiré banding that
sample-skipping produces. Cache static backgrounds to an `OffscreenCanvas`.
Never pin an inline canvas `width`; use `src/lib/canvas-size-sync.ts`.

### Playback

`PlaybackRuntime.on('state')` hands the handler the **whole event object**, not
a bare state string. Use the `isPlaying` signal to detect pause/stop.

---

## 5. How-to — common tasks

| Task                   | Start here                                                                                                |
| ---------------------- | --------------------------------------------------------------------------------------------------------- |
| Add a route/page       | `src/lib/hash-router.ts` + `src/features/routing/useHashRouter.ts` + `src/pages/`                         |
| Add a global setting   | `src/stores/settings-store.ts` → `src/components/SettingsPanel.tsx`                                       |
| Add a guided-tour step | `WALKTHROUGH_STEPS` / `PAGE_TOURS` in `src/stores/app-store.ts` + `Walkthrough.tsx`                       |
| Add an exercise        | `src/features/exercises/<name>/` — copy the nearest sibling's shape                                       |
| Change stem separation | `src/lib/uvr-processing-pipeline.ts`, `src/lib/uvr-api.ts`, `src/stores/uvr-store.ts`                     |
| Change lyrics timing   | `src/lib/canonical-lrc.ts`, `src/lib/lyrics-service.ts`, `src/features/stem-mixer/lrc-gen-engine.ts`      |
| Touch pitch detection  | `src/lib/pitch-pipeline/` (live) and `src/lib/pitch-algorithms/` (detectors)                              |
| Add an API endpoint    | `workers/db-worker/src/index.ts` — **and** add the route to `assets.run_worker_first` in `wrangler.jsonc` |
| Add a DB column        | new `workers/db-worker/migrations/NNNN_<what>.sql` — next number, never edit an applied one               |

### Verification gates

| Change touches                               | Required check                                                        |
| -------------------------------------------- | --------------------------------------------------------------------- |
| Root app (`src/`, root config)               | `pnpm typecheck` once before the first PR push                        |
| Beside Cue or shared mobile packages         | `pnpm beside-cue:typecheck` once before the first PR push             |
| DB Worker                                    | `pnpm typecheck:db` once before the first PR push                     |
| Jam Worker                                   | `pnpm typecheck:jam` once before the first PR push                    |
| Tour steps or tour-targeted DOM              | Verify the affected `targetSelector`s resolve. **Not** the full walk. |
| Exercise chrome / mobile layout              | `pnpm audit:mobile`                                                   |
| Pointer-driven controls (drag, scrub, swipe) | A real-mouse Playwright spec, red→green, tagged `@smoke`              |
| Release                                      | `/prod-upd`, which includes the full `pnpm test:tours` walk           |

Before the first PR push, also run `pnpm pr:prepare` once for every work item.
For cross-workspace changes, run each affected typecheck once. After the PR is
open, use CI as the authoritative full gate and rerun only the targeted command
for a failure.

`pnpm test:tours` is a **release gate, not a per-PR gate** — it takes 20+
minutes. Do not run it per change, even when editing tour steps.

---

## 6. Context-budget hazards

<!-- BEGIN:GENERATED heavy-files -->
Reading any of these end-to-end costs roughly 1.2k+ lines of context.
Grep for the symbol and read the surrounding range instead.

| File | LOC |
|---|---|
| [src/components/StemMixer.tsx](../../src/components/StemMixer.tsx) | 7.9k |
| [src/lib/piano-roll.ts](../../src/lib/piano-roll.ts) | 6.0k |
| [src/features/drum-night/DrumNightApp.tsx](../../src/features/drum-night/DrumNightApp.tsx) | 5.3k |
| [workers/db-worker/src/auth.ts](../../workers/db-worker/src/auth.ts) | 5.2k |
| [src/App.tsx](../../src/App.tsx) | 4.5k |
| [src/components/UvrPanel.tsx](../../src/components/UvrPanel.tsx) | 3.9k |
| [workers/db-worker/src/index.ts](../../workers/db-worker/src/index.ts) | 3.7k |
| [src/stores/jam-store.ts](../../src/stores/jam-store.ts) | 3.3k |
| [src/features/guitar-night/GuitarNightApp.tsx](../../src/features/guitar-night/GuitarNightApp.tsx) | 2.9k |
| [src/features/voice-history/VoiceHistoryPage.tsx](../../src/features/voice-history/VoiceHistoryPage.tsx) | 2.9k |
| [src/lib/audio-engine.ts](../../src/lib/audio-engine.ts) | 2.9k |
| [src/components/PitchTestingTab.tsx](../../src/components/PitchTestingTab.tsx) | 2.8k |
| [src/features/stem-mixer/useStemMixerAudioController.ts](../../src/features/stem-mixer/useStemMixerAudioController.ts) | 2.7k |
| [src/components/SettingsPanel.tsx](../../src/components/SettingsPanel.tsx) | 2.6k |
| [src/features/guitar-night/GuitarNightScoreRoom.tsx](../../src/features/guitar-night/GuitarNightScoreRoom.tsx) | 2.6k |
| [src/stores/app-store.ts](../../src/stores/app-store.ts) | 2.6k |
| [src/features/admin/AdminPremiumPerksPage.tsx](../../src/features/admin/AdminPremiumPerksPage.tsx) | 2.5k |
| [src/components/PitchCanvas.tsx](../../src/components/PitchCanvas.tsx) | 2.4k |
| [src/features/stem-mixer/useStemMixerLyricsController.ts](../../src/features/stem-mixer/useStemMixerLyricsController.ts) | 2.4k |
| [workers/db-worker/src/premium-background-admin.ts](../../workers/db-worker/src/premium-background-admin.ts) | 2.3k |
| [workers/games-worker/games/quiz/content-hr.ts](../../workers/games-worker/games/quiz/content-hr.ts) | 2.2k |
| [src/features/piano-night/PianoNightApp.tsx](../../src/features/piano-night/PianoNightApp.tsx) | 2.1k |
| [src/components/KaraokeMobileStage.tsx](../../src/components/KaraokeMobileStage.tsx) | 2.0k |
| [src/features/piano-night/usePianoNightController.ts](../../src/features/piano-night/usePianoNightController.ts) | 2.0k |
| [src/stores/uvr-store.ts](../../src/stores/uvr-store.ts) | 2.0k |
| [src/components/icons.tsx](../../src/components/icons.tsx) | 1.9k |
| [src/features/guitar-night/useGuitarListeningController.ts](../../src/features/guitar-night/useGuitarListeningController.ts) | 1.9k |
| [src/features/stem-mixer/useStemMixerCanvasController.ts](../../src/features/stem-mixer/useStemMixerCanvasController.ts) | 1.9k |
| [workers/games-worker/games/debate/content-hr.ts](../../workers/games-worker/games/debate/content-hr.ts) | 1.9k |
| [src/features/guitar/backing/guitar-room-band.ts](../../src/features/guitar/backing/guitar-room-band.ts) | 1.8k |
| [src/features/mirror/MirrorApp.tsx](../../src/features/mirror/MirrorApp.tsx) | 1.8k |
| [src/features/stem-mixer/useLrcGenController.ts](../../src/features/stem-mixer/useLrcGenController.ts) | 1.8k |
| [src/stores/melody-store.ts](../../src/stores/melody-store.ts) | 1.8k |
| [src/features/drum-night/audio/drum-kit-player.ts](../../src/features/drum-night/audio/drum-kit-player.ts) | 1.7k |
| [src/features/glass/GlassApp.tsx](../../src/features/glass/GlassApp.tsx) | 1.7k |
| [src/features/guitar-night/GuitarNightRoom.tsx](../../src/features/guitar-night/GuitarNightRoom.tsx) | 1.7k |
| [src/features/guitar-night/GuitarNightStage.tsx](../../src/features/guitar-night/GuitarNightStage.tsx) | 1.7k |
| [src/features/guitar/backing/guitar-backing-transport.ts](../../src/features/guitar/backing/guitar-backing-transport.ts) | 1.7k |
| [src/features/admin/exercises/ExerciseEditor.tsx](../../src/features/admin/exercises/ExerciseEditor.tsx) | 1.6k |
| [src/features/play-along/stem-mix-engine.ts](../../src/features/play-along/stem-mix-engine.ts) | 1.6k |
| [src/features/voice-history/GuidedVoiceCheck.tsx](../../src/features/voice-history/GuidedVoiceCheck.tsx) | 1.6k |
| [workers/db-worker/src/guided-exercises.ts](../../workers/db-worker/src/guided-exercises.ts) | 1.6k |
| [src/components/CommunityLeaderboard.tsx](../../src/components/CommunityLeaderboard.tsx) | 1.5k |
| [src/components/CommunityShare.tsx](../../src/components/CommunityShare.tsx) | 1.5k |
| [src/db/services/auth-service.ts](../../src/db/services/auth-service.ts) | 1.5k |
| [src/features/guitar-tab-3d/renderer/canvas2d/Canvas2dTabRenderer.ts](../../src/features/guitar-tab-3d/renderer/canvas2d/Canvas2dTabRenderer.ts) | 1.5k |
| [src/features/progress/model.ts](../../src/features/progress/model.ts) | 1.5k |
| [src/features/progress/ProgressPage.tsx](../../src/features/progress/ProgressPage.tsx) | 1.5k |
| [src/lib/backgrounds/background-catalog.ts](../../src/lib/backgrounds/background-catalog.ts) | 1.5k |
| [src/lib/vocal-analyzer.ts](../../src/lib/vocal-analyzer.ts) | 1.5k |
| [workers/db-worker/src/billing.ts](../../workers/db-worker/src/billing.ts) | 1.5k |
| [src/components/FallingNotesCanvas.tsx](../../src/components/FallingNotesCanvas.tsx) | 1.4k |
| [src/components/LibraryModal.tsx](../../src/components/LibraryModal.tsx) | 1.4k |
| [src/db/services/session-export-service.ts](../../src/db/services/session-export-service.ts) | 1.4k |
| [src/features/guitar-night/useGuitarNightReferenceController.ts](../../src/features/guitar-night/useGuitarNightReferenceController.ts) | 1.4k |
| [src/features/guitar-night/useGuitarNightScoreRoomController.ts](../../src/features/guitar-night/useGuitarNightScoreRoomController.ts) | 1.4k |
| [src/features/karaoke-night/KaraokeNightApp.tsx](../../src/features/karaoke-night/KaraokeNightApp.tsx) | 1.4k |
| [src/features/piano/instrument/piano-sampled-instrument.ts](../../src/features/piano/instrument/piano-sampled-instrument.ts) | 1.4k |
| [src/lib/jam/service.ts](../../src/lib/jam/service.ts) | 1.4k |
| [src/pages/GuitarPage.tsx](../../src/pages/GuitarPage.tsx) | 1.4k |
| [src/stores/sync-store.ts](../../src/stores/sync-store.ts) | 1.4k |
| [src/components/account/AuthModal.tsx](../../src/components/account/AuthModal.tsx) | 1.3k |
| [src/components/ShazamListen.tsx](../../src/components/ShazamListen.tsx) | 1.3k |
| [src/components/StemMixerLyricsPanelBody.tsx](../../src/components/StemMixerLyricsPanelBody.tsx) | 1.3k |
| [src/features/guitar-night/GuitarNightScoreDebug.tsx](../../src/features/guitar-night/GuitarNightScoreDebug.tsx) | 1.3k |
| [src/features/guitar-practice/useGuitarPracticeController.ts](../../src/features/guitar-practice/useGuitarPracticeController.ts) | 1.3k |
| [src/features/sing-room/SingRoomStage.tsx](../../src/features/sing-room/SingRoomStage.tsx) | 1.3k |
| [src/features/exercises/ExerciseShell.tsx](../../src/features/exercises/ExerciseShell.tsx) | 1.2k |
<!-- END:GENERATED heavy-files -->

CSS is the other trap: `src/styles/uvr.css`, `vocal-analysis.css`,
`guitar-practice.css`, `exercises.css`, and `app.css` are each 35–90 KB. Grep
for the selector; never read them whole.

---

## 7. Browser-preview gotchas

The headless preview lies in specific, repeatable ways:

- **First-run overlays block the page.** Set `localStorage` key
  `pitchperfect_welcome_version` to the app version (and the survey key), then
  reload, before testing anything.
- **`requestAnimationFrame` is paused headless** — canvases freeze and
  screenshots time out. Verify canvas output via `getImageData`/`toDataURL` and
  assert on the DOM for HUD state.
- **The dev server is HTTPS-only.** `VITE_NO_SSL=1` plus the `app-http` launch
  config gets you plain HTTP; revert before committing.
- **The mic needs a shim** — stub `getUserMedia` with an oscillator, and fix the
  0×0 viewport. Prefer `element.click()` over synthetic pointer clicks.
- **The piano falling-notes game is audio-gated** and will not advance headless
  (`startGame` awaits an `AudioContext` resume). Verify it by unit test instead.
- `backdrop-filter: none` in headless output is what the page really has: look
  for a `-webkit-` twin written after it.

---

## 8. Commands

<!-- BEGIN:GENERATED scripts -->
| Script | Runs |
|---|---|
| `pnpm dev` | `cross-env VITE_OVERRIDE_ONNX_MODEL= vite` |
| `pnpm dev:host` | `cross-env VITE_OVERRIDE_ONNX_MODEL= vite --host` |
| `pnpm dev:portable` | `cross-env VITE_OVERRIDE_ONNX_MODEL= VITE_PORTABLE_CONSOLE=true MP_DEV_LOGS=1 vite --host` |
| `pnpm dev:jam` | `cd workers/jam-worker && npx wrangler dev --port 8787 --live-reload` |
| `pnpm dev:jam-lan` | `pnpm run --workspace-concurrency=2 '/^dev:(jam|host)$/'` |
| `pnpm dev:db` | `cd workers/db-worker && npx wrangler dev --port 8788 --live-reload` |
| `pnpm dev:db:cron` | `cd workers/db-worker && npx wrangler dev --port 8788 --live-reload --test-scheduled` |
| `pnpm dev:seed` | `node scripts/seed-dev-league.mjs` |
| `pnpm dev:seed:reset` | `node scripts/seed-dev-league.mjs --reset` |
| `pnpm dev:uvr-worker` | `npx wrangler dev -c wrangler.uvr-dev.jsonc --port 8790 --var DB_API_URL:http://localhost:8788` |
| `pnpm dev:party` | `cd workers/party-worker && npx wrangler dev --ip 0.0.0.0 --port 8791` |
| `pnpm dev:games` | `cd workers/games-worker && npx wrangler dev --ip 0.0.0.0 --port 8792` |
| `pnpm dev:runpod` | `cross-env VITE_OVERRIDE_ONNX_MODEL= VITE_UVR_WORKER=1 VITE_UVR_PROXY_PORT=8790 vite` |
| `pnpm build` | `vite build && node scripts/assert-no-portable-console.mjs dist && node scripts/assert-oldest-browser.mjs dist && node scripts/assert-glassworks-listing.mjs dist --unlisted && node scripts/assert-draft-lessons.mjs dist --hidden && node scripts/assert-experimental-features.mjs dist --off && node scripts/assert-page-languages.mjs dist` |
| `pnpm build:tours` | `cross-env VITE_API_BASE_URL= VITE_OVERRIDE_ONNX_MODEL= VITE_JAM_MOCK_SIGNALING=1 VITE_GOOGLE_ADS_TAG_ID= VITE_GA4_MEASUREMENT_ID= vite build && node scripts/assert-no-portable-console.mjs dist && node scripts/assert-oldest-browser.mjs dist && node scripts/assert-glassworks-listing.mjs dist --unlisted && node scripts/assert-draft-lessons.mjs dist --hidden && node scripts/assert-experimental-features.mjs dist --off && node scripts/assert-page-languages.mjs dist` |
| `pnpm build:e2e` | `cross-env VITE_API_BASE_URL= VITE_E2E_LAB_ACCESS=1 VITE_JAM_MOCK_SIGNALING=1 VITE_GLASSWORKS_LISTED=1 VITE_DRAFT_LESSONS=1 VITE_EXPERIMENTAL_FEATURES=1 VITE_PAGE_LANGUAGES=ear-quiz VITE_GOOGLE_ADS_TAG_ID= VITE_GA4_MEASUREMENT_ID= vite build && node scripts/assert-piano-night-bundle.mjs dist && node scripts/assert-drum-night-bundle.mjs dist && node scripts/assert-first-paint-budgets.mjs dist && node scripts/assert-no-portable-console.mjs dist && node scripts/assert-oldest-browser.mjs dist && node scripts/assert-glassworks-listing.mjs dist --listed && node scripts/assert-draft-lessons.mjs dist --shown && node scripts/assert-experimental-features.mjs dist --on && node scripts/assert-page-languages.mjs dist --switch ear-quiz` |
| `pnpm build:e2e:devices` | `cross-env VITE_API_BASE_URL=http://localhost:8788 VITE_JAM_SIGNALING_URL=http://localhost:8787/api/jam VITE_GOOGLE_ADS_TAG_ID= VITE_GA4_MEASUREMENT_ID= vite build && node scripts/assert-no-portable-console.mjs dist && node scripts/assert-oldest-browser.mjs dist` |
| `pnpm build:dev` | `cross-env VITE_CONSENT_PREVIEW=true vite build --mode development && node scripts/assert-no-portable-console.mjs dist && node scripts/assert-oldest-browser.mjs dist && node scripts/assert-glassworks-listing.mjs dist --listed && node scripts/assert-draft-lessons.mjs dist --shown && node scripts/assert-experimental-features.mjs dist --on && node scripts/assert-page-languages.mjs dist` |
| `pnpm preview` | `cross-env VITE_OVERRIDE_ONNX_MODEL= vite preview` |
| `pnpm prod` | `cross-env VITE_OVERRIDE_ONNX_MODEL= vite build && vite preview` |
| `pnpm test` | `vitest` |
| `pnpm test:ui` | `vitest --ui` |
| `pnpm test:run` | `vitest run` |
| `pnpm test:db` | `vitest run workers/db-worker` |
| `pnpm test:jam` | `vitest run workers/jam-worker` |
| `pnpm test:party` | `vitest run --config workers/party-worker/vitest.config.ts` |
| `pnpm test:games` | `vitest run --config workers/games-worker/vitest.config.ts` |
| `pnpm test:coverage` | `vitest run --coverage` |
| `pnpm test:scripts` | `node --test scripts/*.test.mjs` |
| `pnpm test:e2e` | `playwright test` |
| `pnpm test:e2e:devices` | `playwright test -c playwright.devices.config.ts` |
| `pnpm test:e2e:cloud` | `playwright test -c playwright.cloud.config.ts` |
| `pnpm test:safari` | `playwright test -c playwright.safari.config.ts` |
| `pnpm indexnow` | `node scripts/indexnow.mjs` |
| `pnpm sitemap:check` | `node scripts/sitemap-lastmod.mjs dist` |
| `pnpm sitemap:lastmod` | `pnpm run build && node scripts/sitemap-lastmod.mjs --update dist` |
| `pnpm lyrics:compare` | `node scripts/compare-lrc-timing.mjs` |
| `pnpm lesson:words` | `node scripts/lesson-words.mjs` |
| `pnpm marketing:capture` | `node scripts/capture-marketing.mjs` |
| `pnpm test:tours` | `node scripts/walk-tours.mjs` |
| `pnpm audit:mobile` | `node scripts/audit-exercises-mobile.mjs` |
| `pnpm audit:ear-lab` | `node scripts/audit-ear-lab-mobile.mjs` |
| `pnpm audit:background-origin` | `node scripts/audit-background-origin.mjs` |
| `pnpm verify:opening` | `node scripts/verify-opening.mjs` |
| `pnpm beside-cue:dev` | `pnpm --filter @irchiinnuss/beside-cue-app dev` |
| `pnpm beside-cue:build` | `pnpm --filter @irchiinnuss/beside-cue-app build` |
| `pnpm beside-cue:check` | `pnpm --filter @irchiinnuss/pitch-engine --filter @irchiinnuss/audio-io --filter @irchiinnuss/beside-cue-core --filter @irchiinnuss/mobile-runtime --filter @irchiinnuss/purchase-kit --filter @irchiinnuss/glass-game --filter @irchiinnuss/beside-cue-app check` |
| `pnpm beside-cue:test` | `pnpm --filter @irchiinnuss/pitch-engine --filter @irchiinnuss/audio-io --filter @irchiinnuss/beside-cue-core --filter @irchiinnuss/mobile-runtime --filter @irchiinnuss/purchase-kit --filter @irchiinnuss/glass-game --filter @irchiinnuss/beside-cue-app test:run` |
| `pnpm beside-cue:android` | `pnpm --filter @irchiinnuss/beside-cue-app cap:run:android` |
| `pnpm serve` | `pnpm dlx http-server dist -p 4173 -c-1` |
| `pnpm typecheck` | `node --max-old-space-size=8192 node_modules/typescript/bin/tsc --noEmit` |
| `pnpm fmt` | `prettier src --check` |
| `pnpm fmt:write` | `prettier src --write --log-level warn` |
| `pnpm lint` | `node --max-old-space-size=8192 node_modules/eslint/bin/eslint.js src` |
| `pnpm lint:fix` | `node --max-old-space-size=8192 node_modules/eslint/bin/eslint.js src --fix` |
| `pnpm lint:audit` | `eslint -c eslint.audit.config.js src workers` |
| `pnpm arch` | `depcruise --config .dependency-cruiser.cjs --output-type err-long src` |
| `pnpm arch:summary` | `depcruise --config .dependency-cruiser.cjs --output-type err src` |
| `pnpm arch:graph` | `depcruise --config .dependency-cruiser.cjs --output-type archi src | dot -T svg > docs/agent/architecture.svg` |
| `pnpm metrics` | `node scripts/code-metrics.mjs` |
| `pnpm metrics:json` | `node scripts/code-metrics.mjs --json` |
| `pnpm metrics:check` | `node scripts/code-metrics.mjs --check` |
| `pnpm metrics:update` | `node scripts/code-metrics.mjs --update` |
| `pnpm audit:dup` | `jscpd src workers --min-tokens 70 --reporters console --format typescript,tsx --ignore '**/*.test.ts,**/*.test.tsx,**/*.spec.ts'` |
| `pnpm knip` | `knip` |
| `pnpm knip:prod` | `knip --production` |
| `pnpm lines` | `cloc src --exclude-dir=node_modules,dist --by-file-by-lang --not-match-f='(.*[.]d[.]ts|.*[.]stories[.].*|.*[.]test[.].*|.*[.]json)'` |
| `pnpm docs:index` | `node scripts/gen-agent-index.mjs` |
| `pnpm og:versions` | `node scripts/gen-og-versions.mjs` |
| `pnpm docs:index:check` | `node scripts/gen-agent-index.mjs --check` |
| `pnpm plan:cites` | `node scripts/plan-cites.mjs` |
| `pnpm plan:cites:check` | `node scripts/plan-cites.mjs check` |
| `pnpm pr:prepare` | `node scripts/pr-prepare.mjs` |
| `pnpm pr:validate` | `node scripts/pr-prepare.mjs --check` |
| `pnpm pr:prepare:test` | `node --test scripts/pr-prepare.test.mjs` |
| `pnpm assets:legends` | `node scripts/gen-legend-tiers.mjs` |
| `pnpm assets:legends:check` | `node scripts/gen-legend-tiers.mjs --check` |
| `pnpm assets:pwa-images` | `node scripts/optimize-pwa-images.mjs` |
| `pnpm check:ci` | `pnpm run typecheck && pnpm run lint && pnpm run fmt && pnpm run docs:index:check` |
| `pnpm check:syntax` | `pnpm run check:ci` |
| `pnpm check` | `pnpm run typecheck && pnpm run lint:fix && pnpm run fmt:write` |
| `pnpm beside-cue:typecheck` | `pnpm --filter @irchiinnuss/pitch-engine --filter @irchiinnuss/audio-io --filter @irchiinnuss/beside-cue-core --filter @irchiinnuss/mobile-runtime --filter @irchiinnuss/purchase-kit --filter @irchiinnuss/glass-game --filter @irchiinnuss/beside-cue-app exec tsc --noEmit` |
| `pnpm mercurypitch:dev` | `pnpm --filter @irchiinnuss/mercury-pitch-app dev` |
| `pnpm mercurypitch:build` | `pnpm --filter @irchiinnuss/mercury-pitch-app build` |
| `pnpm mercurypitch:test` | `pnpm --filter @irchiinnuss/pitch-engine --filter @irchiinnuss/audio-io --filter @irchiinnuss/mobile-runtime --filter @irchiinnuss/purchase-kit --filter @irchiinnuss/mercury-pitch-app test:run` |
| `pnpm mercurypitch:check` | `pnpm --filter @irchiinnuss/pitch-engine --filter @irchiinnuss/audio-io --filter @irchiinnuss/mobile-runtime --filter @irchiinnuss/purchase-kit --filter @irchiinnuss/mercury-pitch-app check` |
| `pnpm mercurypitch:android` | `pnpm --filter @irchiinnuss/mercury-pitch-app cap:run:android` |
| `pnpm mercurypitch:typecheck` | `pnpm --filter @irchiinnuss/pitch-engine --filter @irchiinnuss/audio-io --filter @irchiinnuss/mobile-runtime --filter @irchiinnuss/purchase-kit --filter @irchiinnuss/mercury-pitch-app exec tsc --noEmit` |
| `pnpm deploy:dev` | `pnpm exec wrangler deploy --env dev` |
| `pnpm deploy:prod` | `pnpm exec wrangler deploy --env prod` |
| `pnpm deploy:jam:dev` | `cd workers/jam-worker && pnpm exec wrangler deploy --env dev` |
| `pnpm deploy:jam:prod` | `cd workers/jam-worker && pnpm exec wrangler deploy --env prod` |
| `pnpm deploy:all:dev` | `pnpm run deploy:dev && pnpm run deploy:jam:dev` |
| `pnpm deploy:all:prod` | `pnpm run deploy:prod && pnpm run deploy:jam:prod` |
| `pnpm db:init` | `./scripts/init-cloudflare-db.sh all prod` |
| `pnpm db:init:dev` | `./scripts/init-cloudflare-db.sh all dev` |
| `pnpm db:init:local` | `./scripts/init-cloudflare-db.sh --local` |
| `pnpm db:seed` | `node scripts/seed-remote-db.mjs` |
| `pnpm db:seed:weekly` | `node scripts/seed-weekly-rotation.mjs` |
| `pnpm db:seed:legends` | `node scripts/seed-legends.mjs` |
| `pnpm deploy:db:dev` | `cd workers/db-worker && pnpm exec wrangler deploy --env dev` |
| `pnpm deploy:db:prod` | `cd workers/db-worker && pnpm exec wrangler deploy --env prod` |
| `pnpm typecheck:db` | `tsc -p workers/db-worker && tsc -p workers/db-worker/node-tests` |
| `pnpm typecheck:jam` | `tsc -p workers/jam-worker` |
| `pnpm typecheck:party` | `tsc -p workers/party-worker && tsc -p workers/party-worker/client && tsc -p workers/party-worker/stage` |
| `pnpm typecheck:games` | `tsc -p workers/games-worker && tsc -p workers/games-worker/client && tsc -p workers/games-worker/pages` |
| `pnpm size` | `vite build && du -sh dist/assets/*.js dist/assets/*.css dist/assets/*.wasm 2>/dev/null | sort -rh` |
<!-- END:GENERATED scripts -->

---

## Keeping this file honest

```bash
node scripts/gen-agent-index.mjs
```

Run it when modules are added, moved, or renamed. `--check` fails if stale —
wire it into CI so an out-of-date map breaks the build instead of quietly
misleading the next agent. A stale index is worse than no index: it sends agents
hunting for things that do not exist.
