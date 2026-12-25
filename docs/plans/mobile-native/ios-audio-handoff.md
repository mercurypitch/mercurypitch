# iOS: handing the sound to another app and taking it back

**Status:** the handoff shipped in TestFlight build 533 (#926). The trip to
the background below follows in the build after 533. **Date:** 2026-10-04.

What the Karaoke room does when another app (YouTube's picture-in-picture,
a call, Siri) takes the sound, and when the singer takes it back.

## What the phone showed (build 527)

1. YouTube in picture-in-picture, then our app, then play: sometimes the
   song did not start. Leaving the room and coming back fixed it.
2. Our app open with YouTube's window on screen, play pressed in that
   window: YouTube played, then stopped about half a second later and its
   button went back to paused. A second press played normally.
3. Back in our app, play pressed quickly: the button flipped to playing and
   back, or stayed on playing in silence while YouTube went quiet. Swiping
   home and back, then play, worked.

## Why

WebKit (safari-7621-branch) decides who has the sound, not the page:

- `PlatformMediaSessionManager::sessionWillBeginPlayback` activates the
  audio session, then ends any interruption for every session on the page:
  `if (m_currentInterruption) endInterruption(PlatformMediaSession::EndInterruptionFlags::NoFlags);`
- `AudioSession::beginInterruption` ignores a second interruption while the
  first is still marked: `if (m_isInterrupted) { RELEASE_LOG_ERROR(... "already interrupted!"); return; }`.
  The mark clears only on iOS's "ended" notification, or when an explicit
  `setActive(true)` succeeds, which ends the interruption and resumes every
  session that was playing before it.
- Web Audio alone plays as AmbientSound (mixable), an audible media element
  as MediaPlayback (not mixable). WebKit never asks to mix with others, and
  its GPU process keeps its own audio session, apart from the app's.

The page fought that. The shared audio context resumed itself on
`statechange` when iOS moved it to `'interrupted'`, and a tap or the page
coming back resumed it too. Each resume was playback starting, so:

- it ended WebKit's interruption and took the sound straight back, which
  is YouTube stopping half a second after it started (2);
- when the resume came before iOS's "ended", the session stayed marked as
  interrupted, so YouTube's next take-over was dropped and our clock said
  `'running'` with no output (1 and 3). Leaving the room suspended and
  resumed the clock, which is why that fixed it.

## The rules

1. **Never resume what the system interrupted.** Not on `statechange`, not
   on a tap, not when the page comes back. The system ends an interruption,
   or the singer's next press of play does. The one exception is the trip
   to the background, below: an interruption WebKit makes itself, for a
   song the singer asked to keep.
2. **On play, take the session first, then the clock.** The unlock clip
   plays first, or, while the lock screen's carrier holds the session, the
   carrier plays. The clock resumes after it, so the second call is the
   explicit activation WebKit wants (`unlockForPlayback`).
3. **Check that play made sound.** 700 ms after a press in the room, a clock
   that has not moved is restarted once (suspend, then resume). One that
   still does not move stops, and the singer reads
   "The song didn't start. Press play to try again."
4. **Pause with the interruption.** An `'interrupted'` clock pauses the
   transport, so the button tells the truth (the trip to the background
   excepted).
5. **Say whose pause it was.** The Now Playing report carries
   `interrupted`, so the carrier keeps a pause the system made and plays
   again when a call ends with the word to resume.

## The trip to the background (build 533)

What the phone showed, with YouTube no longer fighting the room:

1. Background play on, a song playing, swipe home: the lyrics window
   opened, and about half a second later the song paused.
2. The window open, the app opened from its icon: the window stayed, and
   the room showed lyrics frames over its background until the window was
   closed by hand. The window's own return button worked.
3. Background play off: a loud buzz on leaving the app, and sometimes on
   coming back, as if a note were cut off.

Why:

1. WebKit keeps Web Audio out of the background on its own.
   `MediaSessionManageriOS::resetRestrictions` gives Web Audio
   `BackgroundProcessPlaybackRestricted`, so
   `applicationDidEnterBackground` begins an `EnteringBackground`
   interruption: the clock goes `'interrupted'` on every trip home, and
   `applicationWillEnterForeground` ends it with `MayResumePlaying`. A resume
   in the background is allowed (`sessionWillBeginPlayback` checks nothing
   about the background for Web Audio). Before #926 the shared context
   resumed it on `statechange`, which is how background play worked in 527. Rule 1 took that away, and rule 4 paused the song.
2. The window was asked to stop on `willEnterForeground`, before the app is
   active, and iOS can ignore that. Meanwhile the page showed Android's
   lyrics overlay: on Android the window is the page, shrunk, but on an
   iPhone the window draws its own frames.
3. The shell parks the shared clock when the app stops being active
   (Capacitor's `appStateChange`, on `willResignActive`). The room asked
   for no time first, so the clock stopped in the middle of the waveform:
   that cut is the buzz. The fade the room's own pause scheduled then ran
   on the parked clock, so it played out on the way back.

What changed:

- A room that keeps playing behind other apps (`keepsPlayingHidden`:
  background play on, or the window open) resumes the clock when the
  interruption is the trip home. That is one that lands within 1.5 s after
  the page hides (`ENTERING_BACKGROUND_MS`), or one that lands first, while
  the page is still visible, when the page hides within 0.7 s
  (`LEAVE_WAIT_MS`). Any other interruption still pauses the song, so with
  background play on, one in front pauses 0.7 s late.
- Before the shell parks the clock, a playing song pauses with its fade,
  and the clock waits for it (`prepareToSuspend`, 80 ms). A fade already
  running, from a pause just before or a second request, gets the rest of
  its time. With background play off, Control Center and the notification
  center now pause the song cleanly.
- The window stops again once the app is active (`didBecomeActive`), and on
  an iPhone the page stays the room while the window is open
  (`windowShowsThePage`).

## Build 539

What the phone showed:

1. Our lyrics window open, YouTube or YouTube Music playing: play in our
   window ran the lyrics on, but the song stayed silent and YouTube played
   on.
2. Control Center's and the lock screen's bar now and then jumped to 0:00
   and ran on from there, while the song played where it was. Leaving the
   app and coming back put it right.
3. Locked for a while with the song paused, play on the lock screen did
   nothing. Opened later, the app was playing the song from somewhere.
4. The 10 s back and forward buttons did nothing to the song.
5. Once, a pop leaving Karaoke Night for the rooms.
6. Coming back to the room with the mic on stopped YouTube, the song paused.

Why:

1. The window turned its own clock to playing on the press, before the page
   said anything. Behind YouTube, WebKit activates the page's session as
   ambient before it makes it playback, so the carrier started under a
   session that mixes: YouTube played on and nobody heard the song.
2. WebKit moves the session's place to the element's own on every seek of
   any media element, a loop included
   (`MediaElementSession::clientCharacteristicsChanged`), and tells the lock
   screen later, from a task. The four-second carrier went round 15 times a
   minute, so each round sent 0:00 and then our correction, and now and then
   the lock screen kept the first.
3. A paused song lets iOS suspend the app. The press waits in WebKit until
   the app runs again, and plays the song then.
4. With no handler for `seekforward` and `seekbackward`, WebKit skips the
   element it plays: the carrier.
5. The hosted mixer let its graph go at once on the way out, in the middle
   of its own fade, and the shared clock parked as soon as the last lease
   went.
6. Capture changes WebKit's category: the 2 Oct rule.

What changed:

- The window's play and pause no longer turn its clock: the page's report
  does. A play from the window, the lock screen or a headset takes the
  sound first (`takeTheSound`). Behind another app whose sound plays (the
  window says so with `isOtherAudioPlaying`, or the system paused the song),
  the page asks WebKit for a `playback` session for the moment the carrier
  starts (`navigator.audioSession.type`), then gives the page its own type
  back. A carrier still paused after `play()` was refused, and the press is
  dropped: the song stays paused, and so does the window.
- The carrier is an hour of FLAC silence (673 KB, built in about 10 ms)
  where the WebView takes FLAC, so it goes round once an hour. The
  four-second WAV stays for a WebView that says no, or will not load it.
- A press that waited while the app slept is dropped. While the page is
  hidden with a song on the lock screen it beats once a second; a press
  after a long gap, or within 1.5 s of one ending, is held 400 ms and
  dropped if the app comes to the front in that time. The window's presses
  carry the time they were pressed, and one older than 3 s is dropped.
- iOS registers `seekforward` and `seekbackward`, and the room skips from
  where the audio clock is (`positionNow`). Android is unchanged.
- The hosted mixer waits for its fade (`releaseLeft`) before it lets the
  graph go, and the shared clock parks 120 ms after the last lease goes
  (`RELEASE_GRACE_MS`), unless a new lease came in that time.
- Decided by the owner on 4 Oct: on iOS the mic comes back with the room
  only while the song plays. A paused song keeps it for the next press of
  play, so whatever plays meanwhile keeps playing. Android is unchanged.

What iOS still decides: whether an app behind another one may take the
sound. When it refuses, the press does nothing you can see, and the log
says so.

## Build 543

What the phone showed: the bar in Control Center and on the lock screen
could be dragged, but it went straight back to where the song was, and
the song did not move. The 10 s buttons did nothing. Everything else from
539 held.

Why: iOS asks WebKit whether the song can be moved, and WebKit answers for
one sound only, the one that started last
(`PlatformMediaSessionManager::computeSupportsSeeking` asks its current
session). A Web Audio clock always says no (`AudioContext::supportsSeeking`),
and every clock that starts becomes that sound: the song's own as it plays,
the resume as the app goes behind another one, the microphone's. WebKit
then answers the bar and both skips with `CommandFailed`
(`RemoteCommandListenerCocoa`), and the lock screen puts the bar back. In
539 the four-second carrier started again each time it went round, so
within four seconds of a clock starting it was in front again. The hour of
FLAC goes round once an hour.

What changed: playing a carrier that already plays starts nothing, but
WebKit counts it as a start (`HTMLMediaElement::playInternal`). While the
song plays, the carrier is played again on each report, as the page hides
or shows, and once a second (`carrier-in-front.ts`; Build 546 took the
once a second out again). A paused carrier never is: that would take the
sound from another app.

What it does not fix: a paused song. Its carrier pauses while the song's
clock still runs, and WebKit moves a pausing sound behind every one still
playing (`PlatformMediaSessionManager::sessionWillEndPlayback`), so the bar
and the skips of a paused song can still go back where they were.

## Build 546

What the phone showed: the bar and the 10 s buttons on the lock screen and
in Control Center moved the song. But with the song playing behind the
lyrics window, starting YouTube sometimes played it for a moment and
stopped it again, and then neither app played.

Why: 543's fix played the carrier once a second, and a play can take the
sound back from an app that has just taken it. WebKit's GPU process hears
of the interruption first and marks the page's session interrupted
(`RemoteAudioSessionProxy::beginInterruption`), then tells the page. Until
the page hears, the carrier still plays as far as the page knows, so a
play can land in between. Every play asks for the session to be activated
(`PlatformMediaSessionManager::maybeActivateAudioSession`, a synchronous
call on iOS 18 and 26), and with no active session left uninterrupted the
GPU process activates it for real
(`RemoteAudioSessionProxyManager::tryToSetActiveForProcess`). Our session
does not mix, so iOS interrupts YouTube. Then the page hears of its own
interruption and pauses too. Builds 533 to 543 had no play on a timer and
could not do this.

What changed: no timer. The carrier is played again only at moments of
ours: each report, the page hiding or showing, and the song's clock
starting while it plays (the mixer's `clockStarts`, on which the room
reports again). Each time at once, and once more 250 ms later for a clock
that starts with the same moment (`ONCE_MORE_MS`). Another app does not
start at the same instant as one of ours. The resume on the trip to the
background and the clock cycled on the way back both start the clock, so
both put the carrier back in front.

What it does not fix: a moment of ours can still land in that gap.
Leaving the app and starting YouTube within about two seconds meets the
trip's own resume and the plays that follow it. The resume was already
there in 533.

## Build 549

What the phone showed: starting YouTube behind the window no longer
stopped it. Two things were still wrong:

- -10 s near the start of a song put the lock screen's counter at 0:00 the
  first time. Pressed again, the song started from 0:00 each time, but the
  counter ran on from the first press: 0:02, 0:05.
- With the song behind the window and YouTube playing, play in the window
  ran the lyrics with no sound, and YouTube played on. The same play from
  inside the app took the sound as it should.

Why the counter ran on: every press reported position 0 at the same speed.
Nothing on our side drops a repeat, and neither does WebKit
(`NowPlayingManager::setNowPlayingInfo` drops only an exactly equal
update, and the elapsed time it sends counts the time since the report).
What is left is iOS keeping its own clock when it is told the same place
again. MediaRemote is private, so that part is inferred; a jump from 0:08
to 0:00 always worked.

Why the window played in silence: `takeTheSound` reads a carrier that
plays after `play()` as iOS's yes. But WebKit asks iOS for the sound only
once something of the page already plays
(`PlatformMediaSessionManager::maybeActivateAudioSession` asks only when
`activeAudioSessionRequired()`). With the song paused, the carrier's play
passed without asking. The song's clock asked next, from the background,
and iOS refused it: an app in the background cannot take the sound from
one that plays (AVAudioSession's `cannotInterruptOthers`). WebKit does
not say so either: a refused `resume()` waits for the clock to run
(`AudioContext::resumeRendering`). The room had reported playing, and the
window runs on that report.

What changed:

- A report that lands where the bar was last put, while the song plays,
  at the same speed and 500 ms or more later, puts the bar 0.25 s on
  (the same second shows) at 1.0001 times the speed. The next report puts
  both back (`same-place-twice.ts`).
- Behind another app whose sound plays now (the window's `otherAudio`),
  `takeTheSound` says no at once. The song and the window stay paused.
- The window heard with each clock whether the system paused the song,
  and closed for another app's sound but not for a call (CallKit's
  `CXCallObserver`). Removed after build 556: iOS ignored the stop.

What it does not fix: a play from the lock screen while another app's
sound plays still tries the carrier (`askForPlayback`), with no word on
that app's sound to refuse it with. iOS shows the playing app's controls
there, not ours, so it should not come up.

## Build 556

What the phone showed: -10 s at the start put the counter at 0:00 every
time, and play in the window while YouTube played did nothing. But the
window never closed when YouTube took the sound, and after that it was
stuck: play in it, even with YouTube paused, ran the lyrics with no sound.
Opening the app brought the sound back. An alarm was different: after it,
play in the window worked.

What the log said:

- iOS ignored the close. `closing the window: another app took the sound`
  is there, and no `closing` from AVKit follows, as one always does when a
  stop is taken. A stop asked for while the app is behind does nothing.
- Every play from the window after YouTube took the sound logged
  `karaoke play clockWas=suspended` and never `statechange state=running`.
  A play from the window before YouTube shows `running` 50 ms later. Only
  the app in front got the sound back: `clock-stuck`, `clock-restart`,
  then `running`.
- The `[audio session]` lines count the song itself as another app's
  sound. WebKit plays in its own process, so the app's session hears it as
  another app: "another app's sound started; other audio playing" follows
  each play of ours and stops with each pause.

Why the window got stuck: after another app has interrupted it, WebKit's
session has to be made active again, and iOS refuses that to an app in
the background for a session that does not mix (AVAudioSession's
`cannotInterruptOthers`). An alarm or a call ends its interruption and
gives the word to resume; YouTube, paused, keeps its session, so that word
never comes. The carrier's play passes without asking (Build 549), the
room reports playing, and the check that the clock moves
(`watchClockMoves`) skips a hidden page, so nothing notices until the app
is in front.

What changed: the close and CallKit are gone. The window stays up, and a
play in it while another app's sound plays is still refused at once.

## No sound at all after another app (mp-v0.8.63, 24 Dec 2026)

What the phone showed (iPhone 13 Pro, iOS 27.3): after a trip to the file
picker for a song, the exercises and Merc's voice were silent, the
microphone was on and heard nothing, and Karaoke said that the sound had
stopped, with a "Play again" that did not help. Closing the app and opening
it again did.

What the audio record said: every clock was `'running'` and stood exactly
still. All AudioContexts of a page at one rate share one output in WebKit's
GPU process. It starts for real as the first of them comes in and stops as
the last goes out. The record holds ten such starts. Four came within ten
seconds of something heard, and ran. Six came with nothing heard for longer,
or with an element asked to play a few milliseconds before, and stood. A
clock that joined a dead output stood as well, whatever was done to it alone.

Why (read from WebKit's source, safari-7626.1.17, and fitting all ten; a
simulator does not enforce it, so it is not proven): iOS lets a page make
sound only while it has WebKit's media permission. The page gets it by
playing something heard, or by capturing, and loses it ten seconds after, or
behind another app. An output started without it reports success. Nothing is
heard then, so the permission never comes either.

Why the earlier fixes did not cover it: each restarted the one clock it
owned, while the practice engine's clock kept the dead output in. And the
suspend and resume on the way back, there since July, was itself a start with
nothing heard.

What changed: one owner starts the app's output (`src/lib/output-keeper.ts`),
in the iOS app only.

- Leaving the app parks every clock, with `suspend()`, so that WebKit does not
  start them on the way back. The way back starts nothing.
- The next start is a whole one: every clock stops, an element is heard (the
  unlock clip, or the lock screen's carrier), and then all that the app wants
  start together. So are the first start after the app opens, and the start of
  an output that rested for more than five seconds.
- An AudioContext made before that start, or during it, is suspended at once
  and comes in with it. WebKit starts each new one by itself a moment after it
  is made, which here is a start with nothing heard. One whose owner never
  calls `resume()` comes in with the next touch of the screen, or, while the
  lock screen has a song of ours, with the next press of play.
- Each start is checked: a clock has to move. If it stands, the whole start is
  made again. If it stands again, every AudioContext is closed, as only that
  has WebKit build another output, and their owners make new ones at the next
  press. If the new one stands too, a notice asks for the app to be closed and
  opened again.
- Every touch of the screen looks at the clocks that run. They are stopped
  only if they stand, so a song kept playing behind the other app isn't cut by
  the first tap on the way back.
- A clock may stand for three seconds after the sound moved to headphones, a
  speaker or a TV, or back from one. The app hears that from the phone's
  route, or, for AirPlay, which that route may never say, from the rate the
  page's newest context runs at (`airplay-suspicion.ts`). The phone's own
  Receiver and Speaker don't count: a microphone moves the sound from the one
  to the other (six times in the record, each a `category change`).

So whatever keeps an AudioContext for longer than one sound has to look at its
`state` before the next, and make another where it is `'closed'`. The app's
rooms do, but for Guitar's players and the calibration panels: a new output
there means leaving the screen and opening it again. Voice control, Jam, the
Mirror, the Lab and the web's first visit don't look either. The app opens none
of those.

Rules 1 and 2 hold: a clock that another app interrupted comes back with the
press that is for it, not with a tap elsewhere, and the element comes before
the clocks. On AirPlay alone the clocks start by themselves, and only a second
try has the clip heard, with every clock stopped.

## Silent with the clocks running (mp-v0.8.64, 25 Dec 2026)

What the phone showed (iPhone 13 Pro, iOS 27.3): back in the app after 1 h
55 min, a Karaoke song played in silence. The volume was up, the clocks ran at
real time and the app noticed nothing. After a few trips between Karaoke and
Settings the sound was there.

What the audio record said: six whole starts of the output, all with
`end=sounds`. Five were heard. The sixth, the silent one, had `element=false`:
the moment of silence was not heard within the 0.8 s a start gave it. From the
page's audio session coming on (the `session state` line) to the first clock
running (`census context-state`), the six took:

| Start    | Session on, after | First clock, after that | Heard |
| -------- | ----------------- | ----------------------- | ----- |
| 07:25:04 | 115 ms            | 240 ms                  | yes   |
| 07:27:26 | 70 ms             | 176 ms                  | yes   |
| 07:30:18 | 84 ms             | 102 ms                  | yes   |
| 07:31:02 | 29 ms             | 104 ms                  | yes   |
| 07:33:16 | 40 ms             | 103 ms                  | yes   |
| 09:30:01 | 874 ms            | 1 ms                    | no    |

Why:

- The start gave up on the element 75 ms before the session came on, and asked
  for the clocks. WebKit has one line for whatever wants to play
  (`MediaSessionManagerInterface::sessionWillBeginPlayback`, each behind the
  last in `m_currentPlaybackAdmission`), and the first in it waits for the
  session (`startSessionAdmission`). So the clocks were let in right behind the
  clip, before it was heard: the start the keeper is there to prevent. Read in
  safari-7626-branch, 6 Nov 2026.
- Why the session took that long is not known. Before the app had started
  anything, the phone said `otherAudioPlaying=true`, for 1.1 s at least, and
  `false` just before the session came on. No other return before a whole start
  had that. But the owner knew of no app playing. It was not our page either, as
  far as WebKit says: its session went off at 07:34:32 and changed again only at
  09:30:01.285.
- A clock moved, so the start counted as good, and nothing looked again. The
  practice engine's clock kept that output in until the end of the record.

What is not known: why iOS runs such an output without a sound, where the
starts of 24 Dec stood still, and what brought the sound back. The app did not
start the output again before it was heard. The microphone closed at 09:32:03
and opened at 09:32:45, and either may have done it. The simulated phone keeps
such an output silent until the next start.

Three other causes were looked at and don't fit. An update of the app while it
was open: the record has one launch, at 07:24:57, after the build was made and
with the keeper's own lines from the first start on, and the five starts that
were heard came from that same page. A page without an element
playing is muted by the ring switch, but such a page mixes with other apps, and
the phone's `silenceHint` was on all along, which only a session that doesn't
mix sets. And an output in WebKit's GPU process that falls behind by more than
its buffer of 2.7 s stays silent for good (`RemoteAudioDestination::render`),
but only until every AudioContext is closed, and two of them lived from 07:25
to the end.

What changed, in `src/lib/output-keeper.ts`:

- A start waits up to 3 s for its element (`ELEMENT_MS`). Where the session is
  what takes that long, nothing is lost: WebKit lets no clock in before it
  either. The wait ends as the app goes, and a singer who comes straight back
  gets a new start, not what is left of the old one.
- Without its element by then, a start asks for the clocks all the same, and
  gives them up to 5 s more (`LATE_MS`) unless iOS has them interrupted.
- A start whose element was refused or late ends as `unheard`, not `sounds`. An
  element is then asked for once more, beside the clocks that run. Heard, the
  whole start is made a second time. Whoever awaits their clock's `resume()`
  waits for all of it, so nothing they play is cut. A room that starts to play
  meanwhile without waiting can be, as before by the second try after a dead
  start.
- With none heard then either, the clocks run on, and may be silent. The next
  whole start (after the app was left, or once no clock runs) is one with an
  element again, and so is Karaoke's next press of play (`hearOutput`), whose
  song goes on over a clock that stops for a moment. The microphone's clock
  stops with it, so the pitch line has a gap there. No touch and no other room
  does it: Studio, the guitar recording and the exercises end a take whose clock
  stops.

That a second start brings the sound back is so on the simulated phone, and not
yet seen on a real one.

## Where it lives

| File                                                                  | What it does                                                                                                                                             |
| --------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `packages/audio-io/src/shared-audio-context.ts`                       | No resume on `statechange`, or for an interrupted context; parks 120 ms after the last lease                                                             |
| `src/lib/output-keeper.ts`                                            | The iOS app's output: parked on leaving, started whole, looked at, closed for a new one                                                                  |
| `src/lib/ios-sound.fixture.ts`                                        | A phone for tests that goes silent as the record's did                                                                                                   |
| `src/lib/audio-unlock.ts`                                             | `unlockForPlayback`: the session first, then the clock; `soundAnElement`, what is heard before a start                                                   |
| `packages/mobile-runtime/src/webkit-now-playing.ts`                   | `claimCarrier`, a pause the system made, `takeTheSound`, which silence the carrier plays                                                                 |
| `packages/mobile-runtime/src/same-place-twice.ts`                     | A report that repeats the bar's last place goes a hair on, so the lock screen's counter starts again                                                     |
| `packages/mobile-runtime/src/carrier-silence.ts`                      | The silence: an hour of FLAC, four seconds of WAV                                                                                                        |
| `packages/mobile-runtime/src/carrier-play.ts`                         | `playCarrier`: starts the carrier, and says whether iOS let it play                                                                                      |
| `packages/mobile-runtime/src/waited-presses.ts`                       | Presses that waited while the app slept                                                                                                                  |
| `packages/mobile-runtime/src/carrier-in-front.ts`                     | The carrier played again at moments of ours while it plays, never on a timer, so WebKit lets the bar and skips move the song                             |
| `packages/mobile-runtime/src/picture-in-picture.ts`                   | The window's presses: their stamp and `otherAudio`, stale ones dropped                                                                                   |
| `packages/mobile-runtime/src/platform.ts`                             | The 10 s skips (`skipBy`), `micStopsOtherApps`                                                                                                           |
| `src/features/stem-mixer/useStemMixerAudioController.ts`              | The interrupted pause, `restartClock`, the start check, the trip home, the fade before a suspend, `clockStarts`                                          |
| `src/features/stem-mixer/playback-return-watch.ts`                    | `watchClockMoves`, shared by the start check and the return watch                                                                                        |
| `src/features/karaoke-room/KaraokeRoomStage.tsx`                      | `interrupted` in the Now Playing report, a report on each clock start, `keepsPlayingHidden`, the lease's `prepareToSuspend`, the iOS mic rule, the skips |
| `src/components/StemMixer.tsx`                                        | The hosted mixer lets its graph go after its fade                                                                                                        |
| `apps/mercurypitch/ios/App/App/LyricsWindow/LyricsWindowPlugin.swift` | `AudioSessionWatch`: the `[audio session]` log; each window press's `at` and `otherAudio`                                                                |
| `apps/mercurypitch/ios/App/App/LyricsWindow/LyricsWindow.swift`       | The window's play and pause wait for the page's report                                                                                                   |

## Reading a device log

The portable console in a TestFlight build has all of it:

- `[audio]` lines from the mixer: `play` (with `clockWas`), `statechange`
  (with `hidden`), `background-resume` (with `hiddenForMs`), `suspend-fade`,
  `clock-stuck` (with `attempt`), `clock-restart`.
- `keeper` lines in the audio record (Developer, Audio, Copy): `parked` as the
  app goes, `start` (with `attempt`, what came of its `element`: `heard`,
  `late`, `refused` or `alone` on AirPlay, and after how many `elementMs`; how
  many `clocks` came in, and its `end`: `sounds`, `unheard` when clocks move
  that no element was heard before, `stands`, `refused` when none ran in time,
  or `left`), `element` when a late one is settled, `stands` for a dead clock
  found on the way, and `built-new`. After an `unheard` start the next
  `attempt` is the same start made again, and `why=unheard` is Karaoke's press
  of play that does so.
- Silent, though a start says `sounds`: compare the `session state` line of that
  start with the first `census context-state` line that says `running`. The
  starts that were heard have 100 ms and more between them (25 Dec 2026).
- `[now playing]` lines from the carrier, including "play pressed: the
  carrier takes the sound first", where the bar was put on each report, a
  press dropped because it waited while the app slept, and whether a play
  from behind the app took the sound
  ([DEVICE-DEBUGGING.md](../../agent/DEVICE-DEBUGGING.md) lists them).
- `[audio session]` lines from the app's own session, each with the time
  iOS said it: another app's sound starting and stopping, interruptions,
  route changes, and what played elsewhere as the app came and went. These
  are the app's session, not WebKit's, and WebKit plays in its own process:
  "another app's sound" is the song itself whenever it follows a play or a
  pause of ours (Build 556).

## Phone checks

Each with YouTube's picture-in-picture open and the song loaded:

- Play YouTube, switch to our app, press play once: the song plays and
  YouTube stops.
- In our app, press play in YouTube's window: YouTube plays and keeps
  playing; our button shows paused.
- With the song playing in the app or behind our window, start YouTube,
  ten times over a few minutes and once straight after leaving the app:
  YouTube keeps playing every time, and the song pauses.
- Press play in our app straight after: the song plays, YouTube stops,
  no flip back to paused.
- Repeat the switch quickly, five times each way: no silent "playing".
- A call during the song: the song pauses, and comes back on its own when
  the call ends (with background play on).
- The song behind our window, then YouTube full screen, play: the song
  pauses and the window stays, paused. Play in it does nothing while
  YouTube plays. Open the app and press play: the song plays and YouTube
  stops.
- A call with the window open: the window stays, and the song comes back
  after the call.

After half a minute in another app, and once by way of Import a song:

- An exercise plays, Merc is heard and the microphone hears the singer.
- A Karaoke song plays at the first press.
- With a song from another app playing meanwhile, that one goes on until the
  first tap in ours.
- After an hour or more away, a Karaoke song and then an exercise are heard at
  the first press, within about two seconds. Once more with a song from another
  app still playing: that one stops, and ours is heard.
- Bluetooth headphones put on in the middle of a song: it goes on there, and
  no notice says that the sound stopped. The same with a TV over AirPlay.

Without YouTube:

- Background play on, play, swipe home: the song keeps playing and the
  window opens.
- With the window open, open the app from its icon: the window closes and
  the room is there.
- Background play off, play, swipe home: the song stops without a buzz,
  and coming back is quiet too.
- Background play off, play, open Control Center: the song pauses.
- Scrub the bar in Control Center and on the lock screen a dozen times over
  a few minutes: it never jumps to 0:00.
- Play, lock the phone, and at once drag the bar on the lock screen: the
  song moves there. Again a few seconds later, and again over Control
  Center with another app open.
- The 10 s buttons move the song 10 s while it plays, stop at its start,
  and at its end go where dragging the bar to the end goes.
- -10 s at the start of a playing song, five times a few seconds apart:
  the counter shows 0:00 after each press. The same for one lyric line
  tapped twice: the counter goes back to the line both times.
- The bar and the 10 s buttons, at once and again a minute later, after
  each of: play in the app then lock; play from the lock screen; play from
  our window; leave the app while it plays; the mic on, then lock. The song
  moves every time.
- Pause, lock the phone for ten minutes, press play: it plays, or nothing
  happens; opening the app later never finds the song playing on its own.
- Mic on, pause, leave, play YouTube, come back: YouTube keeps playing until
  play; then the song plays and the mic comes back.

## Open

- Why iOS runs an output in silence when its clocks come in with the element,
  what ends that, and why the audio session once took 0.87 s to come on
  (25 Dec 2026).
- A press of play that iOS refuses the element, with the session on already:
  pause and play again 1 to 3 s after it is not heard, only the first press
  after those 3 s (the simulated phone, 25 Dec 2026). It joins the keeper's
  second try, which has had its element refused. Left so until a report of
  0.8.65 or later has a `start` with `element=refused` and `end=stands`; then a
  press during a failing try gets a start of its own.
- After two such presses in a row the app says to close it and open it again
  (`soundStuck`), though the next press is heard once iOS takes the element.
- A play from behind the app after another app interrupted the song,
  with that app paused but still holding its session (YouTube): iOS does
  not let the clock start, and the lyrics run with no sound until the app
  is in front (Build 556).
- Whether iOS starts the lock screen's counter again for a place 0.25 s on
  at 1.0001 times the speed (Build 549). If not, the place has to move
  further.
- With background play off there is no carrier, so after a call the song
  stays paused until play.
- The bar and the skips of a paused song (Build 543). Keeping its carrier
  in front would mean pausing the carrier only after the song's clock has
  parked, which the carrier does not know today.
- A `resume()` of a clock that already runs puts it in front of the
  carrier and changes no state, so nothing answers it until the next
  report or page turn (Build 546). Nothing does that today:
  `audio-unlock.ts` resumes only a clock that is not running. A new
  caller would take the bar and skips away while the song plays on.
