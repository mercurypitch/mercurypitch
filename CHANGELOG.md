# Changelog

What's new in MercuryPitch, in plain terms. This file is rendered as-is in the
app, so every entry is one to three short sentences a stranger can follow — no
PR numbers, no file names, no rationale. The full engineering history, at
whatever length it needs, is in [`dev-changelog.md`](./dev-changelog.md).

## [0.9.43] - 2027-01-02

Your own songs work in Safari on a Mac again, and an iPhone or iPad says at
once how your song gets separated.

### Changed

- **On an iPhone or iPad, our servers separate your song.** That uses your
  credits. If you don't have enough, you see the price first. On a computer,
  the same page still does it for free.

### Fixed

- **Safari on a Mac separates your song again.** Adding a song to Karaoke
  Night without credits ended in an error right after the download.
- **A private window in Safari keeps your song.** One that our servers had
  separated couldn't be saved there. Now it stays until you close the window.
- **A song that stops halfway says so.** It used to stay on "Warming up the
  separator". Now you read what happened, and you can start it again.
- **Long songs open in Guitar Night and Drum Night on a phone.** Guitar Night
  used to refuse one of more than about four minutes, Drum Night one of more
  than about eight. A private window in Safari still has no room for them.
- **The cookie question makes room for the buttons.** On the welcome screen and
  at the foot of Karaoke Night you can use them before you answer it.
- **A page from before an update says so.** From this version on, when you add
  music on a page that is older than the site, you read that a reload helps.
- **On a phone, the microphone button no longer lies on the links** at the foot
  of Karaoke Night.

## [0.9.42] - 2026-12-31

The welcome screen is a marble hall with a room behind each arch, Home has the
same hall to drag through, and the microphone hint fits on a phone.

### Added

- **A hall of rooms on the welcome screen.** Pick Ear Lab, Piano, Drums,
  Karaoke, Sing, or Guitar from its six arches, or press Start singing to
  begin with your voice.
- **Day and night over the hall.** The sky follows your theme and the time of
  day, and you can switch it yourself.
- **The hall on Home.** Drag it sideways and tap an arch to walk in. Rooms, at
  the top of Home, opens it full screen.

### Changed

- **The intro comes back until you put it away.** Skip it or walk into a room,
  and it greets you again next visit. Tick "Don't show the intro again" when
  you skip to stop that.
- **Voice Mirror's count-in is clear.** The circle and the line you sing to
  wait until the 4, 3, 2, 1 is over.

### Fixed

- **The microphone hint fits on a phone.** Its words ran off the screen in
  Singing, Piano, and Guitar, and "Don't show again" went with them.
- **Compose shows the whole Session Editor tab.** The microphone button
  covered the end of it in some laptop-size windows.
- **Smaller things.** Icons keep their size beside long labels on narrow
  phones. On an upright tablet, the tour offer in Exercises no longer covers a
  button. Break a glass names the day of your last visit in the page's
  language.

## [0.9.41] - 2026-12-31

Karaoke Party syncs playlists through Google Drive, Kviz na Eks adds Tactical
Mode with 12 character abilities, and Voice Mirror opens faster.

### Added

- **Karaoke playlists with Google Drive sync.** Save and load karaoke
  playlists, sync them with Google Drive, and queue whole batches on the TV
  with automatic singer matching.
- **Tactical Mode in Kviz na Eks.** Kviz na Eks now runs with 12 character
  abilities by default, and hosts can switch to classic scoring in the lobby.
- **Live question packs in Party Games.** Bez Filtera and Kviz na Eks pick up
  new and updated question packs without waiting for an app update.
- **Pick a room on the welcome screen.** Jump straight to Piano, Guitar,
  Drums, Karaoke, Ear Lab, or another room from the welcome screen.

### Changed

- **Faster first load in Voice Mirror and Break a glass.** Both rooms wait to
  load the local database until you save a voiceprint or keep a take.
- **Email confirmation and passkey checks.** Email confirmation links finish
  with a button tap. Removing a passkey asks for your password or code when
  your sign-in is older than ten minutes.

### Fixed

- **Party Games audio, timers, and rooms.** Quiz voiceovers stay steady, the
  debate countdown ring sits centered, and players can switch active rooms.
- **Smaller things.** Narrow phones fit longer room names in the top bar.
  Guitar bends show steps like 1½ instead of semitones. Merc stops offering a
  next level after the last one.

## [0.9.40] - 2026-12-30

Karaoke Party and Party Games come to your TV, YouTube karaoke gains timed
lyrics, and karaoke audio, iPhones, and older TVs get sharper.

### Added

- **Karaoke Party on the TV.** Open mercurypitch.com/tv and guests scan the QR
  code to queue YouTube or MercuryPitch songs, cheer, and get scored.
- **Party Games on the TV.** Open mercurypitch.com/games for Bez Filtera, a
  persona debate for 3 to 16 players, and Kviz na Eks, a Croatian pub quiz.
- **Timed lyrics on YouTube karaoke.** Show synced lyrics beside or below a
  YouTube video, nudge timing from the phone, and follow a lead-in bar.
- **The Ear Quiz inside the app.** Start the 26-question ear check directly
  from MercuryPitch.
- **One count-in for every first take.** First takes in onboarding and Voice
  Mirror count 4, 3, 2, 1 right on the recording screen.
- **Standard LRC export and lyric lookup.** Export timed lyrics as an LRC file
  for other players, and match songs with noisy file names.

### Changed

- **Original vocals on the TV.** Dial the original singer up or down from a
  phone or TV remote, with an Off stop and steady timing on slow links.
- **Host controls and themes on the TV.** Assign active or queued songs to any
  guest, pick from four themes, and control rooms with a Samsung or LG remote.
- **Guitar highway and Add music.** The Guitar highway gains bar lines and a
  clear theme, and Add music matches each room.
- **Clearer reset warnings.** Settings and the crash screen list what a reset
  deletes and what an account restores.

### Fixed

- **Cleaner karaoke audio.** Removed clicks on play, pause and preview jumps,
  fixed a dropped phone sample, and aligned browser-split stems.
- **Better on iPhones and small screens.** Audio recovers in iPhone Safari,
  Guitar Pro files open, held fingers skip iOS menus, and sideways rooms fit.
- **Older TVs and remotes.** Older TVs keep mixed colors and faders, remotes
  close sheets and reach Play, and the TV pitch dot stays on the playhead.
- **Smaller things.** The update card works in light mode and returns after
  Stay. Mixer panels swap only over another. Unsynced songs say why.

## [0.9.39] - 2026-12-27

Karaoke Night opens on televisions from 2022, and the purchase email says when
your receipt comes.

### Added

- **Prices in Croatia.** In Croatia, each price also shows what it was on
  10 September 2026, and the whole price list is there as a file.

### Changed

- **The email after a purchase.** It says that your receipt follows in a
  separate email, as a PDF.

### Fixed

- **Karaoke Night on an older TV.** On an LG television from 2022 it stayed on
  a page of plain text, and the home page didn't open. Both do now.
- **The lyrics screen on an older TV.** On the same televisions it ran past the
  bottom edge and took the time bar and Play with it. It fits now.
- **Pause with the remote.** The arrows of a TV remote got stuck on the time bar
  and the music level of the lyrics screen. Now they go on to Play from both.

## [0.9.38] - 2026-12-25

The Ear Quiz tells you how sharp your ear is, Merc listens to your first verse
and scores it, and the Guitar's practice modes do what they say.

### Added

- **The Ear Quiz.** 26 short sounds, about 3 minutes, no account and no
  microphone. It ends in your ear's name and a card, and a friend can play
  against it. It's at mercurypitch.com/ear-quiz.
- **Merc asks for your mic before an example song.** In Karaoke Night he says
  when he hears you, counts you in, and starts just before the first line. On
  a computer the song opens in zen.
- **A score after the first verse.** Sing an example song and it stops there
  to show how much was in tune. Sing it again, keep going, or keep the take.
  It works best with headphones.
- **A score to beat.** Come back to Karaoke Night and it still knows your best
  first verse. It's kept in this browser and nowhere else.
- **Look after your voice.** A two-minute film on how loud to sing, when to
  stop and when to see a doctor. Every lesson's film links to it.

### Changed

- **The score at the end is yours.** A microphone that hears late no longer
  costs you points, and you get a score with the vocals muted too. If the mic
  heard the song more than you, the card says so and gives no score.
- **Your plan's first card takes you there.** Start here opens the exercise it
  names. If you came to sing a song you love, it puts you on a verse of one.
- **You can see that the mic is on.** In Singing, Piano, Guitar, Compose, the
  exercises and the Ear Lab, circles leave it while it listens, more of them
  when you sing. When it's off, it's hollow and still.
- **Karaoke Night looks tidier.** The buttons at the top share one style, the
  mixer's two columns line up, and on a tablet your songs open in the big
  lyrics.
- **Karaoke Night has a size limit now.** 100 MB on your device, 50 MB in
  studio quality. A bigger song is turned down right away.
- **Every mail says who sent it.** Our name and postal address are at its
  foot.

### Fixed

- **The Guitar's practice modes do what they say.** The neck marks the chord
  that's playing, one tap counts once, the note quiz keeps its time, Sing
  hears you, and Transcribe opens a recording right away.
- **The Riff Tracker hears riffs better.** Some notes showed up twice and
  others went missing, often the last one.
- **Songs you import in Piano stay in its list.** They played once and were
  gone. The ones you imported before are back too.
- **Songs split in Karaoke Night can be sent and backed up.** They were
  missing when you sent songs to another device, and from the Google Drive
  backup.
- **The lyrics wait for the song.** While it loads, they no longer show
  through the words of the loading screen.
- **Quality set to Performance turns the blur off.** In Chrome, Edge, Firefox
  and TV browsers it didn't, so the slow devices it's there for had far more
  to draw.
- **Clear Settings keeps your melodies.** It promised to, and deleted them.
  Its question now says that voiceprints and lesson progress are cleared too.
  The crash screen's Reset App Data still clears melodies, but it asks first,
  and you stay signed in.
- **The Ear Lab's answers read right.** Minor chords keep their small
  numerals, a song in minor shows its own scale, and Echo and Span say when
  your microphone is blocked.
- **Better on a TV.** The playlist and zen menus are solid, and the mixer's
  faders lie flat and centered.
- **Better on a phone.** The Ear Lab's Gravity keys are wide enough to hit,
  Mercury Sing's matches fit the screen, the Guitar's scales show their full
  names, and with the phone on its side Piano shows the whole staff and
  Karaoke's guide fills the screen.
- **Karaoke's zen and Focus mode.** In zen, Space plays and pauses, and your
  voice is drawn whichever way you turned the mic on. In Focus mode, the bar
  blurs the lyrics behind it in Chrome and Firefox too.
- **Smaller things.** A first note counts even if you're already singing. In
  Singing, the first Escape after a run leaves focus mode. Panels over the
  Guitar's 3D tab no longer cover each other. Merc's tours no longer point at
  a button that's half off the screen. A song you delete while its vocals are
  being split off leaves nothing behind. A transfer names the device that's
  out of room. Sign-in says when our servers are out of reach.

## [0.9.37] - 2026-12-13

Karaoke's mixer shows the vocal melody as notes, Guitar Night saves a
transcribed line as MIDI or Guitar Pro, and your exercise results follow your
account.

### Added

- **Read the vocal melody as notes.** Switch the mixer's MIDI Melody panel
  from Roll to Notes for a staff that follows the song. Click a note to jump
  there.
- **Download MIDI saves the notes you see.** Your Pitch Studio edits go into
  the file, at the song's tempo.
- **Pitch Studio guesses the tempo.** If it's confident and you haven't typed
  one, its BPM box fills in, and Notes and Download MIDI use it.
- **Save a transcribed line as MIDI or Guitar Pro.** In Guitar Night, a
  stem's row offers both once Transcribe has put its line on the stage.
- **The feedback survey asks "I am a…" again.** Singer, guitarist, musician,
  producer or just exploring: pick any. Both questions are optional.

### Changed

- **Your exercise and Ear Lab results follow your account.** Runs, readings
  and drill ratings now reach every device you sign in on.
- **Mercury Sing goes by one name.** Karaoke, Settings and the guide all say
  Mercury Sing now, and the guide's steps match the screen.
- **A click outside no longer closes the feedback survey.** Close it with
  the X in its corner, Skip or Close, or Escape while it's empty.
- **The feedback survey is counted.** Each opening, send and skip adds one
  count, without your words or the roles you picked.

### Fixed

- **Guitar Night hears a guitar line's high notes.** Transcribe the guitar
  line listened for a bass, so notes above middle C were lost or came out an
  octave low.
- **Sheet music keeps the playing line in view.** In Singing, Piano and
  Compose, the staff follows playback, pausing 3.5 seconds after you scroll it
  yourself.
- **Smaller things.** The survey's Skip and Submit are 44 px tall, its grey
  words are easier to read, and a send that fails after it closes says so.
  The account deletion page says to cancel a phone app subscription first, and
  deleting an account no longer stalls when Apple or Google is slow.

## [0.9.36] - 2026-12-08

Your sign-up credits go to work: while your account holds credits, songs split
on our cloud GPUs, and every scored karaoke run shows on Progress.

### Changed

- **Songs split in the cloud while you have credits.** Signed in with credits,
  the sign-up gift included, a song now separates on our cloud GPUs instead of
  this device. Out of credits or signed out, it splits on this device.
- **Separation has an Automatic choice.** It is the new default in Settings,
  Karaoke tab, and it follows your credits. Picking this device or the cloud
  yourself, there or beside a song, still wins.
- **Karaoke runs show on Progress.** A run sung with the mic on and scored now
  counts under Karaoke runs scored.
- **Lesson pages count their visits.** Opening a lesson sends one anonymous
  visit count, under the same consent rules as the quiz answers. The privacy
  notice lists what is kept.

## [0.9.35] - 2026-12-02

Account security, song storage, and cloud separation recovery are tighter across
the board, Merc's floor glow renders cleanly on Windows Edge, and offline Legend
retries show clear feedback.

### Fixed

- **Cloud separations refund automatically when servers stall or vanish.** If no
  cloud workers are running or a job disappears without saving stems, your
  credit is returned and you are told nothing was charged, with a quick switch
  to on-device separation when offline.
- **Saved songs and backups stay safe across tabs and tight storage.** Opening a
  second tab or hitting a full-disk error no longer wipes other saved songs,
  overwrites existing analyses before replacements finish, or exports blank
  backups; each account on a shared browser sees only its own songs.
- **Account sign-in and security checks are tighter.** Adding a passkey or
  authenticator app now waits until your email is verified, expired web sessions
  refresh automatically or ask you to sign in again, and signing out works even
  when browser storage is full.
- **Merc's floor glow renders cleanly on Windows 11 Edge.** The transparent
  lesson stage no longer pixelates or clips the floor reflection under Edge's
  compositor.
- **Home's Legend retry button always answers.** Pressing Try again shows a
  spinner right away and explains when Mercury Pitch's servers still cannot be
  reached, even on networks that reject requests instantly.

## [0.9.34] - 2026-11-30

Lessons and onboarding stay responsive while Merc loads, Studio protects a
running render or take, and offline retries answer at once.

### Fixed

- **Lessons and onboarding no longer freeze while Merc loads.** If live
  animation takes too long or drops out, Merc stays a still picture for the
  rest of your session.
- **Practice rooms stay smooth without hardware graphics.** Rooms keep Merc
  still on software graphics instead of stalling the page.
- **Studio will not leave a song mid-render.** Switching, duplicating,
  backing up or deleting a song waits while an export, comparison,
  auto-balance or take runs.
- **Pick clip takes on a phone without disarming.** When the selected clip
  has more than one take, the armed lane's card shows Takes beside Disarm.
- **Offline errors answer at once, in plain words.** Background checks stop
  waiting once our servers are unreachable, while Try again, sign-in, save
  and backup still try right away.
- **Smaller things.** Drum Night and Guitar Night retry your account check
  before a split if it timed out, and Restore purchase refreshes your songs
  right away.

## [0.9.33] - 2026-11-28

Studio fits a tablet held sideways, opens a new song ready for its first
lane, and plays a song whose lanes are all muted.

### Changed

- **A new song opens ready for its first lane.** Nothing covers the
  workspace, and New lane, with Audio, Piano and Drums, waits at the top of
  the lane column. On a phone the three choices sit in the middle.
- **Play works with every lane muted.** The song plays through in silence
  instead of refusing. Only a song with nothing in it asks for a take or some
  notes first.

### Fixed

- **Studio fits a tablet held sideways.** In a short window, a lane's arm,
  Mute and Solo sit beside its name, so more lanes fit. The open Mix keeps
  its levels clear of Mute and Solo, and the Master's dials in view.
- **A new take covers the clip it records over.** While it records, the old
  take's name and waveform no longer show through.
- **Smaller things.** With Add takes open beside the lanes, the New lane
  choices show once, in the lane column, instead of twice.

## [0.9.32] - 2026-11-28

Studio keeps every take you sing over a clip, and the app no longer stalls
on a network that blocks its servers.

### Added

- **Every take stays.** Record over a clip on the armed lane and the new take
  joins that clip instead of opening a new lane. The clip shows which take
  plays, such as 2/3.
- **Pick the take that plays.** Press T for the next take and Shift+T for the
  one before, or choose one from the clip's Takes button or its right-click
  menu. A loop's passes count as takes too.
- **See every take at once.** Show takes lays each take in a row under its
  lane. Click a row to play that take.
- **Keep one take, or spread them out.** Crop to this take keeps only the one
  that plays. Explode takes to new lanes gives each take a lane of its own.
- **Right-click a lane's header** for its menu, with Hear yourself in it. On
  a touchscreen, hold a finger on the header for half a second.

### Changed

- **Weekly Legend is now Legend Attempt.** Legends run for four weeks, so
  Progress, share cards, saved takes and Studio use the new name.
- **The Legend card says what is going on.** When no Legend is running it
  says so and links to the past ones. When the servers can't be reached, it
  says that and offers Try again.
- **Only achievements wait for your answer.** After a run, other notices show
  straight away instead of waiting behind "Keep this take?".

### Fixed

- **No more frozen app on a network that blocks Mercury Pitch.** The app
  opens at once with everything on your device, and says once that it can't
  reach the servers. Signed in, it used to sit unusable for about a minute.
- **Smaller things.** Mix dial values sit centred, and each mix strip's
  colour line follows its rounded corners.

## [0.9.31] - 2026-11-21

Studio opens: record, arrange and mix your takes into a song. Merc's rooms
and his Ear Lab come to the web, and the Exercises tab gains three drills.

### Added

- **Studio is open.** Build a song from your takes and audio files, saved in
  this browser. It is the first tab under Create, the group that was called
  Studio.
- **Record several lanes at once.** Arm the lanes you want and one press of
  Record takes them all, each from its own input or interface channel.
- **Hear yourself through the effects.** With Monitor through headphones on,
  an armed lane plays you back through its own sound. The take stays dry.
- **Keep the best of each pass.** Record over a repeated range and Comp lays
  the passes under the lane. Drag along the stretch you want from each.
- **Arrange and mix.** Move, trim, split and fade clips, draw volume and pan
  lines, and balance every track in Mix.
- **Piano and drum lanes.** Play a MIDI keyboard into a lane, or draw notes
  on a piano roll or a drum grid. MIDI files come in and go out.
- **Shape the sound, then export.** Pick a flavour such as Warm or Lo-fi and
  turn its five dials, then export a WAV with its loudness measured.
- **Back up a song.** One file holds the song and its audio. Opening a
  backup adds it as a new song.
- **Switch songs from the sidebar.** Studio's sidebar lists your songs with
  their length, lanes and last edit. Pick one to open it, or press New song
  above the list to start one. Studio remembers whether you left its sidebar
  open.
- **Sing with Merc on the web.** Eight rooms open free from the Exercises
  tab: Long note, Echo, Lip roll, Ng slides, Home note, Leap, Harmony and
  the Warm-up.
- **Merc runs the Ear Lab.** His bench holds today's three drills, six
  stations, the Ear Path and the Ear Report. The room picker is gone.
- **Three new drills.** _Read the Note_: name a note on the staff. _Name the
  Cadence_: hear how a phrase ends and name it. _Sing It in Time_: read a
  short tune off the staff and sing it on the beat.
- **Hear it first.** Fifteen drills can play an example before you start.
  In Interval Trainer, an interval you missed plays again with its name.
- **More in the drills you know.** Chord Stacker adds triads and
  inversions, Drone Intonation a Pure tuning, Scale Runner three minor
  scales, and Sight-Singing reads in a key on your clef.

### Changed

- **Every drill on one stage.** A dark stage, with Merc beside the sheet and
  the brief in his bubble. On a phone, Start stays at the sheet's edge.
- **Notices wait their turn.** Over a drill or a room, notices come one at a
  time from Merc's bubble or under the room's bar, not over the controls. On
  a phone, Singing, Piano and Karaoke show them above the playback controls.
- **Twelve keys.** The key pickers list all twelve major keys, and their
  relative minors when a minor scale is chosen.
- **Sight-Singing hears any octave.** A line sung an octave from the page now
  scores, so your Sight-Singing bests start fresh.
- **A phone on its side.** The Singing tab shows the phone stage in two
  columns, the sidebar becomes a drawer, and the guided tours light every
  step.

### Fixed

- **Smaller things.** Piano Night's Mercury Felt Synth plays its first note
  as loud as the rest. The voice pill sits inside a collapsed sidebar. The
  light theme's More label, Drums icon and mic-off pill are easier to read.
  Karaoke, the Ear Lab and the Guided Warmup fit a phone on its side, and
  Karaoke's upload header no longer scrolls sideways on a tablet. A drill's
  stage reaches the foot of the window. Tours follow the layout on screen,
  and the Guide's tip stands beside a tall target.

## [0.9.30] - 2026-11-08

Find Your Pitch opens Lessons 3 and 4, each with its film, and Jam keeps the
input you chose.

### Added

- **Lessons 3 and 4 are open.** _Match a note_ and _The major scale and
  home_ are free at mercurypitch.com/learn, 16 and 14 minutes. Home's
  Lessons link opens Lesson 3 once you've finished Lessons 1 and 2.
- **Sing three notes back.** In Lesson 3, Merc sings A, then G, then B, and
  after each try you see how far your note sits from his, in any octave.
- **A film for each, with Merc and Tavi.** Lesson 3's runs 9:32 and Lesson
  4's 9:11, with captions, chapters you tap to jump to, and a Watch page
  with the transcript.

### Fixed

- **Jam keeps your input.** The input you pick under Your sound is still
  chosen after you reload the page, instead of going back to the default.

## [0.9.29] - 2026-11-07

Pasted lyrics follow the singing, a drill you stop early no longer passes a
bar, and you can report or block a singer from the Leaderboard.

### Added

- **Pasted lyrics follow the singing.** Lyrics without timings are placed on
  the song's vocal, so each line lights as it is sung. The untimed Original
  is kept.
- **Report or block a singer.** A "..." on every Leaderboard row that names
  another singer offers both. Settings lists who you blocked, with Unblock.
- **Season 2 on Learn.** The lessons page lists Season 2's fourteen lessons
  as coming, and each lesson's map has a tab for each season.

### Changed

- **A drill you stop early passes no bar.** It still keeps your streak
  going, but no longer counts toward a level, a goal, a challenge or the
  boards.
- **Scale Runner and Drone Intonation can grade 100.** A flawless run graded
  80 before. Both drills start a fresh history and can now level up.
- **Manual holds need five seconds.** On Manual, Long Note, Pitch Hold and
  Vibrato give a score once you have sung for five seconds.
- **Pitch Pursuit ends on its own.** A run stops after its planned notes, 8
  to 17 by level, and its card shows that level's numbers.
- **Rooms open on the room.** A link to Ear Lab, Jam or Pitch Training no
  longer opens the welcome first. It waits for the home page.
- **Landing pages say what they are.** The voice type test, singer match,
  vocal remover and karaoke app pages keep their own title once the room
  loads.
- **The help says what the drill does.** Staccato scores pitch, not timing,
  and Chord Stacker's help describes the drill as it runs, its demo notes
  sounding in full.

### Fixed

- **Session mode records again.** Sessions were not being saved. One sung to
  its end is scored on the notes you sang; a stopped one counts as practice.
- **Jam catches a late joiner up.** Someone who joins after the host picked
  a drill, a mode or a song now gets them, and nobody else's scores restart.
- **The phone stage's ribbon fits the song.** In Karaoke Night on a phone,
  the pitch ribbon now follows each song's notes instead of pinning low and
  high voices to its edges.
- **Found songs start where you were.** Mercury Sing now starts a song sung
  an octave up or down, or in another key, at the part you were singing.
- **Stereo sounds end whole.** Piano's reflections and key shift no longer
  cut the last moments of a stereo sound.
- **Breathiness reads true.** The Analysis page no longer reads a clean tone
  as breathy.
- **Smaller things.** Settings sync no longer overwrites a large local
  value. Undoing a deleted melody restores its playlists. A separation no
  longer deletes another tab's new song. A refused audio start no longer
  shows the error screen. Harmony Stack names its notes by their own pitch.

## [0.9.28] - 2026-11-01

Each lesson film gets a page of its own, warm-ups start inside your voice,
and Home note lights its chords as they play.

### Added

- **Watch a lesson's film on its own page.** Lessons 1 and 2 have a Watch
  the film button that opens the film with its chapters and transcript, and
  a way back to the lesson.
- **Home note's chords light up.** While the band plays, a small lamp lights
  for each chord of the intro. At the end, tap a key's lamp to hear that
  round again with Merc singing home.

### Changed

- **Warm-ups start inside your voice.** With a wide measured range, Lip roll,
  Ng slides and Long note now begin a few notes in from your lowest, not on
  it.
- **Long note follows a new pick.** It keeps a note you chose yourself, and
  otherwise opens on the note it suggests today.
- **Merc steadier on Lip roll.** He no longer bounces with every flutter of a
  lip trill.

### Fixed

- **A refused name says what to do.** A name or title with a word we don't
  allow now says so in a sentence, instead of an error code or "try again".

## [0.9.27] - 2026-11-01

A word filter checks the names other singers see, and the singing and piano
screens stop redrawing when there is nothing new to draw.

### Changed

- **Names other singers see are checked.** A display name or a shared title
  with a slur or a crude word is refused, and sign-up asks you to choose
  another.
- **Shares show your current name.** On Community, a rename reaches the
  melodies and sessions you shared before.
- **Less work when nothing moves.** The singing and piano screens stop
  redrawing when nothing on them can change, such as on another tab.

### Fixed

- **Subdivide no longer gives its answer away.** The Ear Lab's drill drew a
  pallet for each step of the bar before you answered. Now it shows seven
  until the reveal.
- **Smaller things.** Progress's league card no longer puts a place with no
  points in the promotion zone. In the Ear Lab, Echo, Span and Echo in the
  Wild remember whether you tap or sing, as Home does.

## [0.9.26] - 2026-10-31

Every tour opens on the page it shows you, and Settings can test your
microphone.

### Added

- **Check your microphone in Settings.** Settings > Practice starts with a
  live check: what the app hears, every input you have, and what took the
  mic over. First Light's wait for your first note names the mic it hears.

### Changed

- **A tour starts on the page it shows.** Start one from inside an exercise,
  a drill or Zen and it asks before leaving, and a take you haven't kept
  asks first. Each step opens the view it points at, and yours comes back.
- **Jam says when a network blocks it.** On a work or school network that
  refuses rooms, Jam suggests another network, such as a phone hotspot,
  instead of blaming a certificate.

### Fixed

- **A tour's spotlight stays in view on a phone.** It no longer lands under
  the tab bar or Path's view switch.
- **Stop means stop in the Ear Lab.** A drill's sound that was still
  starting no longer plays after you press Stop or leave the drill.
- **A refused microphone shows the way out.** Run again from a drill's
  result goes back to the drill, where Use Tap instead is offered.

## [0.9.25] - 2026-10-28

Merc's Sing tour keeps Play the note where you tapped it, and the mic offer
waits for him.

### Fixed

- **Play the note stays where you tapped it.** In the Sing tour, the line
  about the note now comes under the button, so on a small phone the button
  no longer slips out of view.
- **The mic offer waits for Merc.** The first-time notice that your mic is
  off no longer covers his tour. It waits until he is done, and one already
  showing goes when he starts.

## [0.9.24] - 2026-10-28

Merc sings through the Sing tab to show you how it is done, and a tab's tour
offer no longer moves the page.

### Added

- **Show me more.** At the end of the Sing tour, Merc sings through the Sing
  tab himself, in Repeat and with a rest after each note. On a phone he
  shows Repeat. Nothing he sings is scored or kept.

### Changed

- **Play the note shows it is playing.** In the Sing tour it lights up and
  reads "Playing A3" while the note sounds. Once it has played, a line says
  how to hear it: your volume, and your device's mute.
- **A tab's tour offer floats over the page.** It no longer pushes the page
  down, and it stands where it covers no words or buttons. Where a phone has
  no room for its words, it is Merc alone.

### Fixed

- **Lesson 2's lit buttons are readable.** "Play a step" showed dark words on
  a dark ground while it played.
- **A link to a lesson's step lands on that step**, even if you press the
  page as it scrolls there.
- **Smaller things.** A lesson's Turn sound on button keeps its width when
  sound comes on, so the line beside it stays where it was.

## [0.9.23] - 2026-10-27

A weekly Check-up shows how your voice has moved, and Merc shows you around.
Arpeggio Jumper grades the notes you sing, and the scales chapter and Drone
Intonation say what is true.

### Added

- **A weekly Check-up.** A week after your last voice check, Home offers the
  same 90 seconds again. The results set where you started beside where you
  are now.
- **Only real changes are named.** Your range, accuracy and steadiness each
  say what moved, or "About the same" when a change is too small to count.
- **Share then and now.** The card shows your two dates, what changed and
  Merc, and never your name.
- **No account needed.** Your Check-ups stay in this browser. A free account
  keeps every one, on every device.
- **Merc shows you around.** After your plan, Show me around has Merc hop
  along the tab bar, then opens your first stop with its tour. On the Map,
  Practice offers Take the tour too.
- **Tours that wait for you.** Merc's tours of Singing and Karaoke Night
  wait while you start the mic and sing, and Skip is always there. After
  Singing's, Merc offers your plan's next stop.
- **A tour offer by the page title.** The first time you open a tab, a line
  by its title offers its tour, in place of the notice in the corner.
- **Change your plan's answers.** Home's plan card and a new Your plan
  section in Settings open the four questions with your answers already
  picked.

### Changed

- **Arpeggio Jumper grades the notes you sing.** Your grade is now the
  average of your note scores, so a clean run can reach 100. Sing the whole
  arpeggio an octave higher or lower and it is scored there, and the result
  says so.
- **A run with nothing heard, or stopped before the end, is not scored.**
  Arpeggio Jumper says why, and keeps the run out of your scores and level.
- **Your earlier Arpeggio Jumper runs are kept apart.** They no longer count
  toward its level or your averages, and on Progress their Skill Thread reads
  "(earlier scoring)".

### Fixed

- **The scales chapter names E flat major as C minor's relative major.** It
  said A major. It also calls minor's sadder sound a tendency, not a rule.
- **Drone Intonation says what it tunes to.** Every target is an
  equal-tempered note, in the tuning the rest of the app uses. It no longer
  promises "just intonation".
- **Onboarding's account offer names the weekly Check-up.** It said your
  range was saved, even after a range read that was not clean.
- **Home's plan card can come back.** Its X hides only the plan it showed,
  and says where the plan is, with Undo. New answers bring the card back,
  and so does Settings.
- **Easier to press on a phone.** The header, Karaoke Night's top bar,
  Exercises' filters and Start buttons, Settings' tabs, Jam's join form, the
  small "i" and "?" and a toast's buttons each take a full finger's press.
  They look the same.
- **Smaller things.** On a phone the Map's other rooms wrap into even rows,
  and Piano Night's closed settings sheet no longer sits over the nav.
  Karaoke Night, Piano Night and the Voice Mirror draw their buttons in the
  app's font, and Drum Night's count-in, Guitar's song name and Piano
  Night's song line are no longer cut short. Drone Intonation's setup
  screen says how many rounds the run will be.

## [0.9.22] - 2026-10-26

Find Your Pitch opens with its first two free lessons, each with its film,
at mercurypitch.com/learn. New visitors answer four quick questions and get
a plan, which Home keeps for a week.

### Added

- **Find Your Pitch: free lessons on notes and singing.** The first two are
  open: _What is a note?_ and _Twelve notes_, 8 and 13 minutes. Home's
  Lessons link opens the lesson you're on, and mercurypitch.com/learn maps
  the season.
- **Each lesson is a page you play.** Guess before you listen, play with the
  sound toys, sing along with the hosts, Merc and Tavi, then try a
  four-question quick check. No microphone needed.
- **Watch each lesson's episode on its page.** They run 5:35 and 7:19, with
  captions that name who is speaking and chapters you tap to jump to.
- **A short tour on your first lesson page.** Five steps show you around.
  The question mark at the top right, or Tour this page in the lesson menu,
  plays it again.
- **A lesson menu on every lesson page.** The Lesson button at the top lists
  every lesson in the season and every step of this one, and shows where
  you are.
- **Lesson pages link each other.** A trail at the top leads back to the
  season map, and the foot of each page links the lessons either side.
- **Your place is kept.** The season map and the card that ends each lesson
  offer Start lesson, Continue: step 3 or Read again, saved in this browser.
- **A page for karaoke questions.** mercurypitch.com/karaoke-app answers the
  first ones: is it free, your own songs, singing with friends, and TVs.
- **Four questions, then a plan.** What you play, what you're working
  toward, what gets in the way and what you've tried; skip any of them. The
  answers pick up to three stops: Start here, Learn and Play. See every
  room shows them all, the lessons too.
- **Your plan stays close.** Home shows it for a week, ticks each stop you
  finish and starts its tour on it. Guide opens it again, and a lesson page
  offers Back to your plan.
- **Lesson questions are counted anonymously.** The first answer to each
  quick-check and recall question in a visit is sent as right or wrong,
  with no account or device id. Nothing is sent if you declined, nor in the
  EEA, the UK or Switzerland until you say yes.

### Changed

- **The Guided Warmup ends without a grade.** You see "Warmup complete", or
  "Warmup ended" if you stop early, and the steps you finished. A full
  warm-up still counts toward your streak.
- **The vocal range test asks for your highest comfortable note.** Your voice
  twin is a broad guide now, not a verdict.
- **Coming back to the range test shows then and now.** "Since 7 Jul: span 14
  to 16 semitones" replaces the arrows, or "Similar today" when nothing
  moved.
- **Bass-baritone, by name.** A range that sits as much in Bass as in
  Baritone, like E2 to G4, now reads Bass-baritone. Your voice twin stays
  the same.
- **The hold drills stop asking for your longest hold.** Long Note and Pitch
  Hold let you choose how long to hold.
- **The Siren scores a smooth glide.** A slow, even slide now earns its
  glide part. Your Best, grade and play count start again from your next
  run, and the high-notes and range challenges start new attempts.
- **One welcome at a time.** What's New, a tour offer, the cookie bar and
  your plan take turns instead of arriving together.
- **Skipping the welcome asks first.** It names what you'd miss, such as
  your range, your voiceprint and your plan, with Keep going and Yes, skip.
- **Learn is back in the sidebar,** beside Guide and Tour, and Home's
  header has Lessons in its place. On a touch screen, Home's header buttons
  and these three are 44 px tall.
- **The feedback form says "No account needed."** It no longer calls itself
  anonymous: when you're signed in, what you send is kept with your account.
- **A wrong address gets a proper page.** One note has drifted off its stave
  over a night sky, with the way home and a link to every room.
- **A lesson's practice link opens its room.** On a first visit, the room the
  lesson sent you to opens straight away, without the intro.

### Fixed

- **The intro names a note you held.** When your note wavered between two,
  it could name the one in between. Now it names one you sang.
- **Your score shows over the Zen stage.** After a run with the mic, the
  score card opened hidden behind the stage and took the keyboard.
- **Space and M stay in the survey.** Typing in the feedback form or a
  confirm no longer pauses or mutes the song behind it, and Escape keeps
  what you typed.
- **On a slower device, overlays keep the app behind them.** The mixer's
  tour, Zen's song list and the Learn dialog no longer open over an empty
  screen, and the mixer's tour shows the song list it points at.
- **Your own songs get the pitch guide on a phone.** A song you separated
  now finds its notes as it streams, and Find my key works on it.
- **On a phone, the keyboard leaves your typing in view** in the plan's
  questions, and the email reminder's close button sits in its corner.
- **A link to the Map opens the Map.** Followed as the app was starting, it
  could land you on Home.
- **Merc no longer holds up the page while he gets ready.** If he isn't
  ready after 10 seconds, his picture stays.
- **Keyboards and screen readers.** The Zen and phone karaoke stages keep
  the focus inside, and Enter moves a tour on instead of restarting it.
- **Smaller things.** Interval Trainer's card no longer says it sings
  intervals below the note, Long Note and Pitch Hold get tags that match,
  screen readers hear Piano Night's name as its heading, the Ear Lab's tap
  pad counts a screen reader's tap, and a lyrics pick that brings nothing
  keeps the list and says why.

## [0.9.21] - 2026-10-18

The sign-in, sign-up and password reset mails now look like the welcome mail,
and Drum Night's Take ready card no longer covers the coach.

### Changed

- **The sign-in, sign-up and reset mails get the welcome mail's look.** Your
  code sits in a panel of its own, with "It expires in 10 minutes and works
  once." under it.
- **The newsletter and account notices match.** Each news item and each part
  of a notice gets a panel of its own.
- **Every Ear Lab drill answers the same way.** "Right. The fourth click was
  late by 40 ms." when you're right, "That was Do Re Mi. Listen again." when
  you're not.
- **Shorter sentences** like "Two notes. Name the distance between them." in
  the Ear Lab, on Home, in the Voice Mirror and on your profile.

### Fixed

- **Drum Night's Take ready card no longer covers the coach.** After a take,
  the phrase coach scrolls above the card, and no row peeks out below it.
- **On a smaller screen, Drum Night's take cue stays off the kick drum.**
  Finish take sits beside the cue now, not under it.
- **Smaller things.** Mail subject lines write MercuryPitch as one word,
  Drum Night's take cue title wraps into even lines, and the karaoke playlist
  puts the next singer in parentheses.

## [0.9.20] - 2026-10-18

Karaoke Night, Hairline, Glass and Drum Night now say things in plain words,
and Find my key keeps the key you set.

### Changed

- **Find my key keeps the key you set.** Move the key while it is still
  working and your key stays; it names the key it found instead. Press it
  again to go there.
- **Plainer words.** Karaoke Night's title bar and song names use a middle
  dot ("Josh Woodward · Goodbye to Spring"), Hairline and Glass speak in
  short sentences ("Take a breath. The glass is listening."), and Drum
  Night's readouts and score subtitle say what you hear ("29 hits · 2 bars ·
  84 BPM").
- **A new share card.** A shared MercuryPitch link shows the logo and the
  planet across the whole card, with no black bands.
- **A sync link or QR code waits for you.** It fills in the code, and
  nothing connects until you press Connect.
- **New install screenshots.** The karaoke one shows the phone stage as it
  looks now.

### Fixed

- **Hairline holds still.** The instrument stays put from question to
  answer, the card shows its whole paragraph on a wide screen, and the Ear
  Lab tour offer goes away once you open a drill.
- **Drum Night's voice pill clears the Kit button** and the rest of the rail,
  and the kit drawer's names no longer run into their sizes.
- **A Jam room follows only its host** for the song, its key, the drill, and
  play, pause and stop.
- **Safer accounts.** Google Drive connects only to the account that
  started the connection, and confirming your inbox with an emailed code
  shuts out anyone who registered your address before you.
- **Find my key and the voice picker.** On a computer, Find my key says when
  a song is still loading, More waits for the song's vocal before it offers
  the notes, and a click on "Which is your voice?" no longer lets Space start
  the song behind it.
- **Smaller things.** Shift+Tab stays inside a dialog, Set A and Set B in a
  phone's More keep the focus on the button you pressed, and on a touch
  screen the menu button on a karaoke song card stays inside the card.

## [0.9.19] - 2026-10-16

Karaoke songs can now change key, and the mixer has a new playback rail.

### Added

- **Change a song's key.** The key chip beside Speed moves a karaoke song
  up or down, at the same tempo.
- **Find my key** picks a key from your voice range.
- **Jam song rooms share one key**, set by the host.

### Changed

- **A new playback rail in the mixer**, with a timeline you can drag. Layout
  and the sidebar toggle are in the header now.
- **Speed keeps the key.** Slowing a song down no longer lowers its pitch.
- **A phone held sideways gets the phone stage.**
- **Long note's mic shows when it listens.** It waits through the cue note
  and lights up when it's your turn.

### Fixed

- **A loop with B before A no longer freezes playback.**
- **The separator no longer hangs when the graphics card stops
  answering**; it moves to the CPU.
- **Smaller things.** "Mr. Brightside" keeps its full title, menus close
  the same way everywhere, a TV remote's arrows move between rows, and a
  browser that can't use a microphone says so instead of showing an error.
  The sidebar can be put away on a touch screen, and the mixer's
  confirmations no longer let the backdrop through.

## [0.9.18] - 2026-10-15

The launch gift now says what using it earns, and the cookie banner no
longer hides the tab bar, the confirm-email bar or your notifications. Mails
stay dark in Gmail on the iPhone, the Voice Mirror talks about voice types,
and keyboard focus and small screens get a round of fixes.

### Added

- **The launch gift says what using it earns.** Use all 5 credits by the date
  shown under it to get 30 extra credits on your next credit pack. The line is
  in the intro, Karaoke Night, the Voice Mirror and Settings › Credits.

### Changed

- **Voice types, not voice bands.** The Voice Mirror and the free voice
  tests now say voice type, and your twin is a famous singer of the type
  your range overlaps most.
- **The intro no longer names a time.** It says four short tasks map your
  range and find a famous singer of your voice type, and each task starts
  when you're ready.
- **Link previews for the free tools say what the tools do.** Seven cards
  drop claims the app doesn't back, like a shared scoreboard in a jam room.
- **Mails from MercuryPitch stay dark in Gmail on the iPhone.** In dark mode
  Gmail turned them light, and the wordmark's white lettering disappeared.
- **The room tiles in the welcome and confirm mails fill the card on a
  phone**, with no gap on the right.
- **American spelling in the rest of the app**: color, favorite, recognize
  and practiced. Ear Lab's Colour drill is now Color.

### Fixed

- **The cookie banner no longer covers the foot of the screen.** The tab
  bar, the confirm-email bar and phone notifications stand above it, so
  "5 credits added" no longer arrives unseen.
- **A notification no longer covers the confirm-email bar** and its Resend
  button.
- **Guitar Night and Drum Night say when the launch gift lands.** Sign up
  with Google from either room and it tells you the 5 credits arrived, and
  what they separate there.
- **Keyboard focus shows** on Settings' dropdowns and on Karaoke's song
  upload area.
- **Community's tabs fit on a phone.** Melodies and Sessions no longer cut
  off to "Mel…" and "Ses…".
- **Smaller things.** Buttons and fields use the app's font, not Arial. The
  song card's menu is easier to tap on a phone, the MIDI stem label is easier
  to read in every theme, and the intro's buttons no longer shake under a
  resting pointer.

## [0.9.17] - 2026-10-14

Confirm your email for five free credits, and use all five for 30 more. Credit
packs can now be canceled within 14 days. The intro now starts with your
voiceprint, the Voice Mirror has a new start screen and offers a free
account after your results, and the sign-in sheet fits on a phone.

### Added

- **Five free credits when you confirm your email.** While the LAUNCH code is
  on offer, confirming your address adds them with no code to type. A Google
  sign-up gets them at once.
- **Use all five within 14 days and your next pack gets 30 extra credits.**
  Karaoke Night, the Karaoke tab and Settings › Credits show how many you've
  used. Once earned, the extra credits wait for whichever pack you buy next.
- **The Voice Mirror offers a free account after your results.** If this
  browser has never had an account, **Create my free account** sits under
  your results with the launch gift beside it, and a new account keeps the
  voiceprint you just made.
- **Cancel a credit pack within 14 days.** Settings › Credits lists each pack
  you can still cancel under **Withdraw from contract here**, and you get back
  the price of the credits you haven't used. Free and bonus credits are not
  refunded.
- **Checkout spells out the 14 days.** The box you tick says what canceling
  gets back once your credits are in, and the purchase mail gives the date to
  cancel by.
- **Privacy, Terms and Imprint links** on the website's pages, the Voice
  Mirror, Break Glass and Settings › About.
- **Link straight to an example song.**
  mercurypitch.com/karaoke-night?song=josephine opens Karaoke Night with
  Josephine loaded, and Goodbye to Spring and Nothing in the Dark work the
  same way. Add &zen=1 to open it in Zen.
- **The iPhone and Android apps are on their way.** App Store and Google Play
  chips, marked coming soon, sit under your Voice Mirror and Free Sing
  results and on the Map.
- **Cookie settings shows your choice.** Reopen the banner from Settings ›
  About to see what you chose and when, and change it. Declining deletes the
  Google cookies already set.

### Changed

- **The intro starts with your voiceprint.** Sing one note and Merc lights the
  first star. **Find my twin** then takes about 90 seconds of glides and five
  notes to show which legend has a range like yours, and the Map picks a room
  for your voice. **Not now** at the top right always opens the Map, and a
  voiceprint you've made stays saved: on this device, or on your account once
  you create one. The welcome keeps one button, **Sing one note**, and the X
  skips the intro.
- **The launch gift says what it buys:** up to 5 free song separations for
  Karaoke Night. The intro, the Voice Mirror, Karaoke Night and the Promo
  button all name it that way.
- **mirror.mercurypitch.com now opens mercurypitch.com/mirror**, so the Voice
  Mirror has one address and every visitor gets the same page.
- **A new start screen for the Voice Mirror.** Each test opens over Merc's
  sky with one Start button, and How it works and Break the Glass sit below
  it.
- **A sign-in sheet that fits on a phone.** Google and Phone sit side by side,
  each label sits inside its field, and the newsletter box is one line:
  "Email me product updates. Unsubscribe anytime." Settings uses the same
  words. The Cloudflare check appears only when Cloudflare needs a click, and
  a tap that comes before it finishes shows **Checking…** and goes through by
  itself.
- **Refunds and chargebacks take back the credits they paid for.** A partial
  refund takes back a matching share.
- **Google cookies wait for your yes in the EU, the UK and Switzerland**,
  whatever time zone your device uses. The banner says plainly what it asks
  for, and that pitch detection runs on your device either way.
- **The app's fonts load from MercuryPitch itself**, not from Google.
- **Old tracking data is deleted on a schedule.** Ad click ids go after 90
  days, and visit records after 13 months.
- **The intro's free-account screen draws what you keep.** Each line opens
  with a small animation that plays once: your own glides as a voiceprint,
  your progress moving from phone to laptop, and a podium for the
  leaderboard.

### Fixed

- **The Voice Mirror's countdown no longer tells you to sing early.** While
  the number counts it says Ready…, and Your turn comes when it starts
  listening.
- **A Google sign-in only finishes in the browser that started it.** A link
  from someone else can no longer sign you in to their account.
- **Drum Night picks up after a Google sign-in.** Press Separate drums while
  signed out, sign in with Google, and the separation starts when you're back.
  The room's notifications now show too.
- **Karaoke Night's "what a song costs" link opens the price guide** in
  Settings › Credits, already in view.
- **The tour offer waits for the welcome to close.** It no longer pops up over
  the first screen, and Home still offers its tour afterwards.
- **The Promo button leaves the header once you've claimed the code.**
- **The sign-in sheet's labels stay clear of what you type.** A password
  manager's icon or an autofilled address no longer drops a label over the
  text, and the raised label is a size larger, so "Email" reads cleanly.
- **Center is spelled the American way** in Drum Night, the Guitar Night
  tuner, the exercises, the Pitch Center check and Voice History. Takes you
  already kept from the Pitch Center check show the new spelling too.
- **Staying signed in lasts past the first month.** A device you keep using
  no longer signs you out about a month after you signed in.
- **Your supporter badge matches a new donation** once your earlier one has
  run out.
- **Unpublish appears only on your own shares.** The Community board lists
  everyone's melodies and setlists, and its Sessions note no longer calls
  them yours.
- **Sharing and unpublishing wait for the Community board.** If the board
  can't take a share or remove one, Community says so and you can try again.
  Your profile counts everything you've published, and nothing anyone else
  has.
- **Karaoke's example songs stay in your library.** They no longer vanish on
  every other reload, and their cards no longer show a 2020 creation date.
- **The leaderboard fits on a phone.** It shows rank, singer and score, plus
  streak, sessions or best when the board is ranked by it. A singer's card
  has the rest.
- **Light theme fixes.** Empty checkboxes no longer look ticked, the Karaoke
  view tabs have outlines, a playlist's singer credit is readable, and the
  Community header drops its dark backdrop.
- **Times no longer read 2:60.** Song lengths, take lengths in Analysis,
  rests in a session and voice "go to" replies round to the nearest second
  before counting minutes. A "go to" past the end of a song says where it
  went.

## [0.9.16] - 2026-10-09

New welcome and credit mails, and Settings › Credits now shows what a song
costs.

### Added

- **See what a song costs.** In Settings › Credits, tap **How credits are
  spent** for the price of a split, how long songs count, and what stays free.

### Changed

- **A new welcome mail.** It suggests where to start, and if you recorded
  your voice before signing up, it names a singer whose range you share.
- **Buying credits sends a clearer mail.** It lists the credits added, your
  new balance and the price you paid.
- **The cloud tiers are now Cloud GPU and Cloud CPU.** Prices read "from 1
  credit / song", because long songs and full-band splits cost more.
- **Sign up in Guitar Night or Drum Night and your voiceprint comes along.**
  Takes you recorded first join your new account, as in the main app.

### Fixed

- **Signing in with Google from Drum Night works.** You no longer come back
  to the room signed out.
- **Progress shows your voiceprint when you are signed out.** With no
  practice yet, it leads with your reading and offers a first exercise.
- **The karaoke room opens without a flicker.** It arrives dimmed and shows
  the stage once, ready.
- **On a phone, the header's buttons no longer run into the app's name.**

## [0.9.15] - 2026-10-03

The code LAUNCH gives five free cloud credits through January 1, and karaoke
on a phone plays cleaner.

### Added

- **Five free credits with the code LAUNCH.** Tap **Promo** in the header to
  claim them, once per account with a confirmed email, through January 1.
  Credits pay for cloud vocal separation.

### Changed

- **Phone karaoke plays cleaner.** Starting, seeking and looping no longer
  click, and music that falls behind catches up with the words. If the music
  stops, the song pauses and tells you.
- **The line you are singing comes back to the middle.** Turn your phone or
  resize the window and the karaoke lyrics center on it again.
- **Held last words light up for as long as you hold them.** A line's last
  word now follows the note you sing, not the start of the next line.
- **The glass challenge sounds like glass.** When your voice breaks it, you
  hear a recorded shatter.

### Fixed

- **A busy cloud studio says so.** When the separation servers cannot take a
  song, you are asked to try again in a minute. No credits are spent.
- **A downloaded .lyricsfile keeps every word's timing on its own line**, and
  the example songs now include word timing.
- **Smaller things.** Asking for a sign-in code again says what to check if
  the first one did not arrive. On an iPad or tablet, karaoke tips say iPad or
  tablet, not phone. On a phone turned sideways, notifications stay clear of
  the notch.

## [0.9.14] - 2026-09-28

A jam room can now send an instrument as well as a voice, and a new page
explains how to delete your account.

### Added

- **Send your voice or an instrument in a jam room.** Voice keeps echo
  cancellation on, for speakers. Instrument sends your interface untouched.
  Choose under **Your sound** in the room's sidebar.
- **The microphone button asks first.** The first time you go live in a jam
  room, it asks what you are sending. Hold the button or tap its corner to
  change it later.
- **A warning before an instrument feeds back.** Sending an instrument from
  the built-in microphone turns the button red.
- **How to delete your account, even without the app.** A new page, linked
  as Account deletion under About in Settings, gives the steps and lists what
  is erased. It also says what is kept: files on your device, songs in your
  Google Drive, the payment record, and share links for up to 60 days.

### Changed

- **You can see when you are on air.** A jam room's microphone button is a
  solid disc while you are live and an empty ring while you are not.
- **Each player's delay in a jam room keeps up.** It is measured every few
  seconds, not once as the room connected.
- **A Sign in with Apple account shows as signed in on the web.** If Apple
  gave you a private address, Settings shows a note: an emailed code to it
  signs you in here.

### Fixed

- **Signing in with Google or Apple keeps the name you chose** before you had
  an account.
- **Google joins an existing account only once its address is confirmed.** A
  password account that never confirmed its email is no longer opened by a
  Google sign-in.
- **Cloud separation rides out a hiccup.** A brief error from the separation
  service could end a song as expired mid-split. It now keeps waiting.
- **Smaller things.** A Linux playback monitor is listed last in a jam room,
  marked "(playback)". On an iPhone on its side, toolbars, Ear Lab and
  Progress keep clear of the notch.

## [0.9.13] - 2026-09-21

### Added

- **The PeerPush listing is linked from the entry page.** It sits with the
  other links on the page you see while the app is loading.

## [0.9.12] - 2026-09-21

### Added

- **MercuryPitch on PeerPush.** The listing is linked at the bottom of
  Settings, under About.

### Changed

- **The home page is a quarter lighter on a phone.** The fonts and the room
  pictures load smaller and later, so the page draws sooner on a slow
  connection.

### Fixed

- **Your lyrics come back whole.** A line whose first word had no timing could
  vanish when you exported the words and opened them again. It stays now, with
  its words, and an empty line holds its place instead of pulling the timings
  after it out of step.

## [0.9.11] - 2026-09-20

A tablet's jam room gets its song list back and a row of its screen, and the
words scroll under your finger while the song plays.

### Added

- **A jam room has a tour of its own.** Tour in the sidebar replayed the steps
  for creating a room, which point at nothing once you are inside. It now
  walks the code, the song list, the playback buttons, the stage and the chat.
- **A shared voiceprint link opens your voiceprint.** Whoever taps it sees
  your range, your voice twin and your two scores first, and can then take
  their own. It used to open an empty Mirror asking them to sing.
- **That link shows your card in the chat.** Pasted into a chat, it previews
  as your own card with your twin and range, not a stock picture. The card is
  stored only when the link leaves your device, and for 30 days.
- **Copy link, wherever a voiceprint is shared.** On the Mirror's results,
  beside your twin halfway through a take, and on your account page. On a
  computer, Share now saves the card and copies the link with it, and says
  so where you can see it.

### Changed

- **The original singer's volume sits over the words in a jam room.** It was
  the first button of the playback row. Now it floats in the bottom corner
  the words leave free, clear of the who-sings buttons.
- **A ready pitch guide no longer takes a row of the lanes.** You still get
  the "Pitch guide ready" notice. The row appears only while a guide is being
  worked out, or when there will not be one.
- **A jam room's words light up one by one.** The line being sung fills word
  by word, the way Karaoke Night does. A song you mapped word by word follows
  your mapping; any other song shares the line out evenly.
- **A jam room keeps two rows above the words, not three.** The song's name
  moved into the room's header, with the rest of it on a hover or a tap. The
  timeline sits beside the playback buttons.
- **Original and Edited words are chosen above the words**, next to who sings
  which line.
- **A jam room's playback buttons share one box, with a More button.** The
  live pitch switch joined play and stop. Tempo and Unison, Harmony Stack or
  Relay open from More, and stay open once you open them.
- **Unison, Harmony Stack and Relay are gone from a song.** They split a
  drill into parts and never did anything to a song. The timeline takes the
  room they left.
- **The room code is the button that copies the link.** It had a "Copy link"
  button beside it. Now you tap the code. The invite window still offers
  the two apart.
- **The buttons over a jam room's words are smaller on a tablet.** Left,
  middle, right and the size buttons were a phone's size there, much taller
  than the pitch lanes' zoom beside them. A phone keeps the big ones.
- **The standalone pages start on about a tenth of the code.** The Voice
  Mirror, Karaoke Night, Glass and the vocal range test each fetched most of
  the studio before they could open. Now they fetch their own part.

### Fixed

- **Exercises for a baritone or a bass started far too low.** Both got a
  scale from C2, under even a bass's range. Every voice now starts inside its
  own range, each a little higher than the one below.
- **Singing Zen exercises start in your range.** They all began around middle
  C whatever your voice. The low voices now get them an octave down.
- **Your songs were missing from the jam room sidebar on a tablet.** They
  loaded in the song picker and nowhere else. The sidebar list now fills on
  any screen wide enough to show it.
- **The song list no longer touches the listening pill** above it in the jam
  room sidebar.
- **You can scroll a jam room's lyrics while the song plays.** The sheet now
  moves when a new line starts, waits while your hand is on it, and catches
  up when you let go.
- **Karaoke lyrics follow again after you scroll up.** Following used to stay
  off until the next song. It resumes a few seconds after you stop scrolling.
- **A tablet shows your camera in a jam room.** The tray started hidden on
  every touch screen, and only a phone had the switch for it. It now sits
  beside the chat bubble.
- **A room of one no longer says "Only you can hear this".** The note pushed
  the header onto a second row. It waits for somebody to join, and shrinks
  to its icon when space is tight.
- **A drag that lost your finger can be started again.** A divider or a
  slider could end up tappable but stuck until you reopened the room. The
  next press now starts over.
- **"Link copied" shows over the playback buttons**, not behind them.
- **A notice shows over the window that raised it.** Sharing from a voiceprint
  opened full size put the reply behind it, blurred. Notices now sit on top of
  whatever is open.
- **A voiceprint someone sent you is named for their twin**, rather than
  headed "A voiceprint".
- **Handing out lines on a touch screen says what it does.** While a singer
  is picked the words wear a frame in their colour, and a tablet is told the
  words scroll again after Done.
- **Word-timed lyric files from other apps keep their word timing.** Files
  that mark each word's time as `<00:24.21>` showed those marks as lyrics, and
  lit each line evenly. Karaoke Night, the mixer and jam rooms now read them
  the way they read the app's own files.
- **Smaller things.** Words you scrolled on a paused song stay put when
  somebody joins. Every invite link shows the Jam picture in a chat. The
  chat button is named for screen readers.

## [0.9.10] - 2026-09-19

Timing, the jam room, and lyrics that arrive when the song does. And a way
to hear from us if you want to.

### Added

- **Product updates, if you want them.** A checkbox on the sign-up form and in
  Settings under Account. It starts off, and every email has a one-click way
  out.
- **Jam rooms zoom and split.** Zoom your pitch lane, drag the divider between
  the words and the lanes, and line the words up left, centre or right.
- **A pitch guide for any song in a jam room.** A song nobody had analysed
  showed empty lanes. The host's device now works one out for everyone.
- **The song list lives in the jam room's sidebar.** Example songs, your
  karaoke songs, challenges, exercises and melodies. Switching is one tap.
- **Bigger or smaller jam lyrics.** Use the size control, pinch the words, or
  hold ctrl and scroll.

### Changed

- **Lyric placement in a jam room is three buttons**, left, centre and right,
  instead of a dropdown.

### Fixed

- **Jam rooms keep time with the song.** Lane notes stepped along four times a
  second while the pitch trail beside them glided. Both follow the song now.
- **Karaoke's visuals follow what you hear.** The pitch ribbon, the run-in to a
  line and the rest countdown were drawn up to a fifth of a second early over
  Bluetooth.
- **Recorded drums land where you played them.** A take's drum lane sat ahead
  of the guitar answering it, on replay and in the exported mix.
- **Every drum kit credits its creator.** Three kits shipped a licence notice
  that was never shown. The picker counts its grooves properly too: 19, not 16.
- **Shared links show the current artwork.** Recutting a social card used to
  leave the old picture in every link ever shared.
- **Contact goes through the contact form.** The support address is out of the
  app, where machines were reading it.
- **Jam pitch rides between the lines.** The trace used to snap to the nearest
  note. It shows where your voice really is, and each note turns green, amber
  or red.
- **Jam rooms no longer pop.** Starting, stopping and seeking fade in and out
  instead of clicking.
- **Every example song loads in a jam room.** Only the first one did.
- **Original and Edited stay with their song.** Pressed after switching songs,
  they could put the last song's words on the new one. Example songs have the
  buttons too.
- **Your corrected lyrics survive an update.** An update to an example song's
  lyrics could delete the version you had corrected. It replaces only the
  original now.
- **Space plays and pauses a melody in a jam room**, not only a karaoke song.
- **Jam lyrics are pressed, not selected.** A click jumps the song to that
  line, and nothing gets highlighted by accident.
- **Example songs open with their own lyrics.** Picking one from the song list
  could offer a lyrics search instead.
- **Lyrics downloads carry the artist**: "Artist - Title", like every other
  song.
- **Word timing survives an import.** Some ways of bringing lyrics in dropped
  the word-by-word timing.
- **An older song gets a cleaned-up pitch guide in a jam room.** A line you
  corrected by hand is never replaced.
- **A new jam host gets the pitch guide.** If the first host left before it was
  ready, the lanes stayed empty.

### Security

- **A sign-in no longer renews itself forever.** Sessions stop renewing six
  months after the sign-in, however often you use the app. Your other devices
  are untouched.

## [0.9.9] - 2026-09-18

Piano Night learns the three things a practice room needs: move through a
song by hand, mark the passage you want to drill, and count yourself in.

### Added

- **Drag the falling notes to move through a song.** Press on the stage and
  slide: the playhead follows your mouse or your finger. A tap still just
  taps.
- **Mark a passage and loop it.** Drag the A and B markers to bound the part
  you want to drill. The loop settles when you let go, and A can never cross
  B.
- **A count-in, if you want one.** The metronome button in the transport
  turns it on. It counts at the tempo the song will play at, and a fast song
  is counted in on half notes so the numbers stay readable.
- **Your notes and the song's are told apart on the keys.** What you play
  lights in its own colour, so a wrong note is obvious at a glance.
- **Falling notes on the keys can be hidden.** Practice options has Show and
  Hide; your own playing still lights up either way.

### Fixed

- **The guided tours stop flickering when you press Next.** The spotlight used
  to blink out and the text jump to the middle of the screen while the next
  step got itself ready. It holds its place now.

## [0.9.8] - 2026-09-18

The Product Hunt launch gift, a session drummer for Guitar Night, music you can
add to any Night room mid-session, and the Jam room's pitch lane finally
pointing at the note you are singing.

### Added

- **A launch promo code.** Settings has a Promo section under Credits: sign in
  with a verified email and claim five free cloud separation credits, or type
  any code you were given. The launch offer runs to the end of September.
- **Guitar Night has a session drummer.** Pick a genre, a beat, how many bars
  and a fill, and the Walnut Studio kit plays along in Free play and score
  practice. Changes land on the next bar, and it waits quietly while you browse.
- **A drummer you record stays with the take.** Free play takes keep the drum
  hits as their own lane: mute it, set its level from silent to double, and
  export the mix as a stereo WAV, or the guitar alone.
- **Add music to any Night room without leaving it.** Guitar, Drum, Piano and
  Karaoke Night take a MIDI, Guitar Pro or audio file mid-session, keep what
  you were doing, and ask Local or Cloud before any separation starts.
- **Two recorded acoustic drum kits.** Muldjord and Crocell, over a hundred
  strikes each, with ride bells, alternate kicks and crashes, china, toms and
  sidestick where the kit has them. Credited in the app under CC BY 4.0.
- **Sign in with Apple is wired up on the server** for the native apps, and a
  session renews itself instead of signing you out after thirty days.

### Changed

- **Guitar Night's take review reads in three parts:** Listen, Refine notes,
  Export. Refinement stays folded until you want it, and every export button
  says what it does.
- **Imported drum parts sit under the band, not on top of it.** Authored
  velocities are honoured and the synthesized backing gets headroom, so a
  mixed MIDI no longer buries the kit.

### Fixed

- **The Jam room's pitch lane lands on the note you are singing.** The
  reference line sat four seconds ahead of the playhead, and it drew the raw
  vocal trace instead of the corrected melody Karaoke Night shows.
- **A MIDI you import into Compose keeps its tempo.** A 90 bpm file came back
  at 80 everywhere the melody was read.
- **A damaged drummer lane no longer keeps a Guitar Night take from opening.**
- **Smaller things.** The take review says again that bends are not
  transcribed; Guitar Night's count-in and click preferences survive a
  reload; the pricing page names what a credit buys.

## [0.9.7] - 2026-09-10

Piano and Guitar let you pick which room they open, voice control reaches the
last two rooms, and a long list of things that quietly did the wrong thing now
do the right one.

### Added

- **Piano and Guitar ask which room you want the first time you open them.**
  The lit Night room, or the full workspace with all the tools. It remembers
  your answer, and you can untick that if you would rather be asked each time.
  Settings changes it later either way. On a phone both always open Night.
- **Guitar Night has a third way in: Free play.** See what you play, record it,
  practice it — no file to load first.
- **Voice control works in Piano Night and Drum Night.** Neither room had any,
  so voice could carry you in and then had nothing that got you out.
- **Every Night room has something you can say to reach it.** "Go to guitar
  night", "take me to drum night", and from inside one room you can ask for
  another. Only Karaoke Night had ever been given a phrase.
- **"What can I say" works everywhere voice control does.** The one command
  whose whole job is to list the others was missing from the rooms.
- **A developer console you can open on the page the bug is on.** Switch it on
  in Settings' danger zone and it follows you as a small button — open it, copy
  the log, clear it. On a phone there is otherwise no way to see what the app
  is saying.
- **Voice control has a tour, and a Learn chapter to go with it.** Where the
  pill is, what to say, and how to name a song you are humming — the one
  feature in the app with no button, where saying it is the only way in. Start
  it from the Guide, or from Settings under Voice Control.

### Fixed

- **A theme you chose no longer turns back.** Picking one and reloading soon
  after used to lose it.
- **Switches in Settings stretched across the row**, and dropdowns closed the
  moment you picked anything unless you held the mouse down.
- **A hairline of the wrong colour ran just inside the border** of buttons,
  cards, pills and panels across the app — forty-one of them.
- **An expired sign-in no longer looks like an empty library.** When your
  session had quietly run out, pages loaded with nothing in them and never said
  why. The app now says so and asks you to sign in again.
- **A recording no longer ends after a note or two when saving is slow.** It
  can ride out about thirty seconds of stalled writes instead of one and a half.
- **A tab another tab has replaced explains itself on every screen**, not only
  in the two rooms that happened to say so.
- **Turning on the on-device voice engine can no longer close the tab twice.**
  On a phone that download can take the whole tab with it; the app now comes
  back on the browser engine and asks before letting you try again.
- **Voice control stands down while the page is off screen** and picks up when
  you come back, instead of arguing with a phone that already took the
  microphone.
- **A link you share now shows a picture made for the page you shared.** Six
  pages were showing the same generic one, and a few described artwork that was
  not in it.
- **The room gallery only fetches the artwork you can actually see.** Opening
  it used to pull every room at once, which is what made it stall partway
  through on a big collection.
- **Landing pages stopped downloading a picture nothing ever showed.** About
  170 KB, on every visit.

## [0.9.6] - 2026-09-09

Four new front doors, one for each thing people arrive looking for.

### Added

- **Pitch Training, Voice Type Test, Vocal Remover and Singer Match each have
  their own page now.** Every one opens straight into the tool it names, and
  every one is an address you can bookmark or send to someone.

### Fixed

- **Some pages had nothing to show when JavaScript was switched off.** They now
  say what they are and what they need in order to run.

## [0.9.5] - 2026-09-09

A fix for what the app tells you when your account's data cannot load.

### Fixed

- **When something in your account fails to load, the app now says what
  happened.** It used to blame the connection every time, even when the
  connection was fine.

## [0.9.4] - 2026-09-09

A fix for the app opening in more than one tab.

### Fixed

- **Rooms no longer hang when the site is open in two tabs.** After an update
  an older tab could hold your recordings while a newer one waited. Nothing
  was lost.

## [0.9.3] - 2026-09-09

A fix for choosing rooms.

### Fixed

- **Picking a room no longer reloads the whole shelf.** Every choice
  re-fetched the other rooms' artwork, so pictures stalled and the gallery
  stuttered. Each room loads once now.

## [0.9.2] - 2026-09-08

Two new rooms, takes you can hear back, and a sign-in worth having.

### Added

- **Ear Lab.** A room for training your ear, built around measuring what you
  hear rather than asking you to grade yourself. Thirteen drills across
  melody, rhythm, metre and harmony, laid out as a route with a short daily
  run that picks them for you.
- **Ear drills on your own songs.** The Field Book builds a drill out of a
  song you already know, so the ear work happens on music you care about.
- **Drum Night.** A room for drummers: the kit on screen or your own e-kit,
  grooves you start from a pattern library and shape until they are yours,
  and a room that plays them with feel rather than on the grid.
- **Drum takes and full-band play-along.** Record against a saved groove and
  keep its history, or play the whole band and drum over it.
- **Guitar Night records what you play.** A melody take, with Studio amp
  tones and monitoring while you are playing it, alongside percussion parts
  from an imported file.
- **Play your take back, or practice against it.** A recorded melody becomes
  something you can replay — original audio or the notes it heard, clean or
  through your amp — or practice against, scored the way a rehearsal is, with
  the loop, the tempo and the count-in you already know.
- **Take a melody with you.** A recorded take exports as MIDI or as a Guitar
  Pro file that opens as readable notation.
- **Record without touching anything.** "Record an idea" starts a take and
  "stop recording" finishes it, hands free.
- **Chords, if you want them.** Guitar Night can show more than one note at a
  time while you play, and after you stop it can offer a reading of the chords
  it heard. You compare it against what was captured, keep it or leave it, and
  go back to the original in one step. Both switches live in Session, and it
  all happens on your own device.
- **Sign in with a passkey**, a code sent to your email, or a second factor
  with a way back in if you lose it — and see every device on your account,
  with a way to revoke any of them.
- **The Progress cabinet.** Every badge and achievement in one place, the
  leaderboard in its own Legends view, and the vocal challenges beside the
  exercises in Practice.
- **Voice control inside the rooms.** "Go home" and its friends now get you
  out of Karaoke Night, Guitar Night, Drum Night and Piano Night.
- **A phone streams a karaoke song** instead of downloading all of it first.

### Changed

- **Piano Night in phone landscape is one bottom row** — the studio, the
  transport, Music and More — with the falling notes and the keys both still
  on screen.
- **Guitar Night gives a phone its rows back**: the resting guide line and the
  bottom status strip are gone at phone width. Both are unchanged on a wide
  screen.
- **Finishing a drum take is on the take strip**, which is always visible, so
  the bottom bar keeps plain play and pause.
- **A phone shows at most two notifications at once**, and the verify-email
  nudge is a strip in the page rather than a card over the bottom navigation.
- **Separated songs are stored as files** and play back a window at a time,
  which is what lets a phone open a full band at all.
- **Practice is ordered Singing, Piano, Guitar, Drums**, and Drum Night has
  its own row on the home gallery.
- **Every room opens on the MercuryPitch mark** while it loads, instead of on
  an empty screen, and a link shared from any of them arrives with a
  description a search engine and a chat app can both read.

### Fixed

- **Ear Lab drills play.** A drill could run its whole course in silence when
  the sound had not been woken by your first tap.
- **Drum Night keeps the take** through a variation switch, plays from the top
  after a song ends, and comes back after a spell in the background.
- **Voice control hands over when a local model will not load** instead of
  staying on and deaf, and stops claiming to listen while it is restarting.
- **A navigation command no longer starts the music.** "Go home" said with a
  song loaded used to play it on the way out.
- **Seeking in Guitar Night keeps playing** instead of pausing at the new spot.
- **Guitar Pro and MIDI files can be picked on an iPhone.**
- **Signing in on an iPhone no longer zooms the page**, and the dialog stays
  above the keyboard.
- **The Back button goes back** from a screen that asks before you leave.
- **A screen that fails to load says so**, and so does a practice run that
  could not be saved.
- **A closed challenge cannot be set live again**, and past challenges show
  the day they actually closed.
- **A link to a page that does not exist says so** instead of quietly opening
  the home page.

## [0.9.1] - 2026-08-25

### Added

- **Guitar Night reads the whole score.** Every part you choose, stacked a few
  bars to a row, so you can see what the other guitar is doing instead of
  guessing. The part in the corner trades places with the stage on a tap.
- **The rest of the band plays.** A multi-part file used to sound only the
  part you were graded on. Everything is audible now, each part mutes and
  solos without a click, and the scored part can be changed without leaving
  the room.
- **Rehearsing a part is a workspace.** Master volume, per-part mute and solo,
  the tab's own sound, the click and a count-in, all changeable while the
  playhead keeps its place. A and B markers drag on the rail while the music
  runs.
- **A written part can sit on the recording you are hearing.** Tabs count
  beats and records count seconds, so the two drift. Line them up once —
  against a stem, or by marking the same moment in both — and it is saved with
  the song.
- **Twelve new rooms.** One free and two supporter rooms each for Karaoke,
  Jam, Piano Night and Guitar Night, including the first supporter art Guitar
  Night has had.
- **Send a song between your own devices.** Scan a code and the stems travel
  across the local network, uploaded nowhere. Closing the window does not stop
  the transfer.
- **A music level beside the mic.** Phones turn the backing track down when a
  mic opens; a slider on the lyrics stage brings it back, up to about nine
  decibels above where it used to sit.
- **A room visibility slider in Guitar Night.** It opens the backdrop, the
  blur and the panel opacity together, and starts halfway rather than a
  quarter turn up.
- **Every achievement has its medallion.** Forty-six of the fifty-nine were
  showing an empty disc, which reads as locked for something you have already
  won.
- **Progress counts every run.** Four kinds of practice, named and coloured
  the same way everywhere, and "notes hit" is a real number instead of a
  hard-coded zero.
- **Piano Night has a master volume** on the fallboard, in step with the one
  in Session.
- **Piano Night has a share card,** so its link no longer unfurls as a bare
  URL.
- **The guitar stem can drive the note reader,** on the same terms as bass —
  with no promises about chords.
- **Public forms carry a bot check.** Sign-in, sign-up and contact run
  Turnstile, invisible unless it wants a moment from you.
- **Challenges are named for what they are, not how long they run,** and the
  admin sets a run with week arrows and re-dates the whole queue in one press.

### Fixed

- **Piano Night's falling notes never freeze.** Reduced motion used to pin the
  board while the audio played on. Only the decoration stops now.
- **A Google sign-up keeps the voiceprint that led to it.** Only the password
  button kept it before.
- **Earned badges look earned on your profile,** clipped and lifted the way
  the Progress tab always has.
- **A phone pass.** The Guitar fretboard is above the fold again, the Karaoke
  session list scrolls in one place, both new rooms have a door in the phone
  bar, and a tap on either looks answered while the room loads.
- **Guitar Night scrolls in one place,** instead of carrying a second
  scrollbar for 17px of bleed nobody could reach.
- **Bar lines come from the file,** so a piece that changes time signature
  draws them where they belong.
- **Smaller things.** The Milestones rail runs the whole shelf, spinners spin
  rather than tumble, a dismissed tour stops polling, the Zen music level
  matches the row it sits in, and a blocked bot check can no longer hold a
  form hostage.

## [0.9.0] - 2026-08-18

### Added

- **Piano Night.** A room for the keyboard, the way Guitar Night is one for
  the guitar. It plays the music already on your device, and a connected MIDI
  keyboard can be mapped and practiced against.
- **A Progress tab.** Practice used to end when you closed the tab. This is
  the record it leaves: one honest moment out of your history, the evidence
  behind it, and a way back to the practice that carries it forward.
- **Guitar Night has a rehearsal stage.** It sounds the written part instead
  of playing a drum kit over silence, with a selectable string highway and a
  Jam Doctor that belongs to the room.
- **Your library follows you between devices.** Sign in on a phone and the
  songs you separated on the desktop are listed there. Only the list travels —
  never the audio.
- **Send a song straight to another device.** Two of your devices on one
  Wi-Fi: one shows a code, the other enters it, and the song moves directly
  between them with nothing uploaded.
- **Back your library up to your own Google Drive,** as plain visible files
  you can see like anything else you own. It restores onto a new device, which
  is the case peer-to-peer cannot cover.
- **A Sync page in Settings** that reports rather than promises: storage
  granted and used, how many songs are on this device, and how many the
  account knows about.
- **A microphone slider, not just three presets.** Sit between Quiet and Noisy
  when neither is right, with a live meter underneath.
- **MercuryPitch notices a noisy room** and offers the setting that fixes it,
  at most twice a session, pointing straight at the control instead of sending
  you to Settings and back.
- **The guided warmup counts you in,** two beats with the first note sounding,
  instead of the scale starting the instant the breathing step ended.
- **A What's New page.** It names the handful of things worth changing an
  evening over and how to try each one, and shows itself once per release
  rather than once per fix.
- **Two gentler levers in the Danger Zone,** so you can clear settings and
  history while keeping your songs, or the reverse, without a full factory
  reset.
- **Both new rooms have a door on Home,** in "Choose your next room", each on
  a picture of the room itself.
- **Guitar Night has something to play** before you have separated anything,
  so an empty shelf is no longer the whole room.
- **Guided Voice analysis,** the foundation for coach-led vocal work inside
  Vocal Analysis.
- **A bench for turning a stem into notes,** in the Lab. It scores a
  transcription against a written tab and lets you hear both, so a
  disagreement can be listened to rather than argued about.

### Changed

- **The tabs are grouped by what you came to do** — You, Practice, Play and
  Studio — and the bar measures the space it has instead of running off the
  edge of a laptop.
- **The app adapts to televisions and slower devices,** after a session on a
  Google TV turned up stuttering playback, file pickers that did nothing and
  loop buttons rendered grey.
- **Loading stems shows real progress.** It counts bytes as they arrive rather
  than whole stems, so a two-stem song is no longer several silent minutes at
  0%.
- **Adding a friend is a request the other person accepts.** The board shows
  streaks, scores and accuracy, so being added to somebody's list is no longer
  something that happens to you without a word.
- **The daily routine asks for the practice it promises,** and a repeat run
  says "Start run 2 of 5" rather than "Try Again".
- **Held-note drills run ten seconds and grade the run they asked for.** Five
  was over before a steady tone had settled.
- **Notifications are one plain row, half the size,** and say "Note", "Done",
  "Heads up" or "Problem" instead of calling everything an Update.
- **Compose fits on a phone.** One row of chrome instead of five, and the
  piano roll gets the rest.
- **The Lab is a focused research workspace,** its five tools speaking one
  language without the practice navigation competing for the screen.
- **The microphone is offered once, at your first practice,** instead of being
  raised again on every playback surface.
- **The guide vocal gets its own icon,** so two controls a row apart stop
  looking like the same one.
- **The Stop button got out of the way** — a small round icon in the card's
  corner rather than a full-width pill on a rail of its own.
- **The first onboarding screen says three things instead of a paragraph:**
  what you do, what you get, and where it happens.
- **Adding songs in Karaoke shows you where they went,** scrolling the queue
  into view instead of leaving the upload looking like it did nothing.
- **Smaller things.** The voice-control settings read like English, the note
  dial's low octaves lost their bassy pop, assigning lyrics by touch works in
  jam rooms, and Home notices a change of account immediately.

### Fixed

- **A phone-layout pass across the app.** The stem results screen and stem
  list, Guitar Night, the exercises, the octave controls, the count-in number,
  Piano Night's bottom bar, the account button and the tab pills were all
  rebuilt or moved to fit a phone — and a drill on a landscape tablet stops
  hiding its own instructions.
- **Downloads behave.** A song you already have does not download again, a
  phone no longer falls asleep mid-transfer, a failed download leaves you
  somewhere you can leave, and the play button says how much has arrived.
- **Smoother playback everywhere.** Guitar Night no longer stutters through a
  song, televisions render the right colours, and a jam room's guide vocal
  stops pausing the backing track on a TV.
- **Practice counts what you did.** Finishing a guided session counts, a
  finished drill counts while signed in, repeats build their Skill Thread,
  melodies are counted one by one, and your longest streak is the longest one
  you have had.
- **Drills grade what they asked for.** The Professional tier's "Perfect" can
  be earned, the Interval Trainer can be won, "furthest off" names a note the
  drill actually used, drills land in your range, very low notes are audible,
  and notes start and end clean.
- **Sign-in is steadier.** A stale Google session sends you back to
  MercuryPitch, "Continue with Google" responds the moment you press it,
  signing in mid-onboarding no longer restarts the flow, and the "signed out"
  flash is gone.
- **A new version no longer looks like a crash,** and an update can no longer
  leave the app in a dead end.
- **The guided tours point at the right things,** show where you are in them,
  and open Compose's controls before pointing at them.
- **Piano Night's falling notes land on the right keys.**
- **Written tabs follow every tempo change.**
- **Smaller things.** Room pictures stay in their cards, the take review is a
  button rather than a banner, Settings tabs scroll to the one you picked,
  your mic environment survives every start, "Restore streak" no longer
  resurrects months-old breaks, unearned badges stop claiming a date, the
  stage transparency slider reaches the lane names, and exports carry the
  app's name.

### Security

- **An anonymous account can no longer be claimed by anyone who saw it.** The
  id on the public leaderboard used to be the whole credential for an account
  that had not signed up yet, and with it went the practice history behind it.

## [0.8.1] - 2026-08-08

### Added

- **Guitar Night.** A rehearsal room for the guitar: prepare a song into its
  parts, stage it, and play along with the band in a room of its own.
- **MercuryPitch installs as an app.** Android and desktop both offer it. It
  opens in its own window without browser chrome, and still opens when you are
  offline.
- **Choose how much of a note counts toward its score.** Real singing slides
  into a note, and scoring the slide made clean takes read wide. The first 15%
  is no longer scored by default; Strict, Standard and Forgiving are in
  Settings.
- **Measure your microphone's delay.** A short wizard plays a click and
  listens for it, then scores you against when you actually sang rather than
  when the note was drawn.
- **A voice-rest timer** that counts singing rather than screen time — the
  clock only runs while the microphone hears you.
- **Themes can switch themselves,** following your device or the time of day,
  with your choice of preset for each. Picking a theme by hand always wins.
- **Choose how lyrics sit in their panel** — left, middle or right — from any
  studio layout, not just the karaoke stage.
- **Shortcuts for founders and supporters:** the Content Studio in Settings,
  and a Lab link at the top of Vocal Analysis.

### Changed

- **Octave up and down moves the song.** The singing sidebar's buttons used to
  move an invisible reference grid; they transpose the melody itself now.
- **The app starts faster.** Fingerprinted files cache for a year instead of
  being re-checked every visit, and code that only runs behind a click no
  longer loads with the first screen.
- **The mic starts on its most forgiving setting,** so first-run onboarding
  and your first exercises are as likely as possible to hear you.
- **The microphone waveform starts hidden.** It is a mic-health check, not
  something every run needs drawn across it.
- **Account settings read top-down by risk,** with the Danger Zone collapsed
  and last, and Delete account moved in beside the other irreversible things.

### Fixed

- **A phone-polish pass across the app.** Karaoke Night's stage picker is a
  proper drawer, so a stray drag no longer scrolls the page and closes it, and
  its top bar fits again.
- **Recorded takes land where you sang them.** Once your microphone delay is
  measured, recording removes it too — before, every recorded note landed late
  by that delay. A Timing slider nudges the rest.
- **The pitch line is drawn where the score counts it,** rather than a
  measured delay away from it, which made a run look right and read wrong.
- **Rests between notes no longer ruin your score.** A note was measured until
  the next one began, so the silence after it counted as part of it.
- **The singing stage no longer runs out of note lines.** A melody brings its
  own key, scale and octave to the grid, which now extends across the whole
  visible range.
- **Screens wider than they are tall.** On a landscape tablet and at heavy
  zoom, pages scroll to their own content instead of cutting it off —
  including an exercise's Start button.
- **Autofill works again after a wrong password.** A failed sign-in clears the
  box, which password managers refuse to fill over.
- **Karaoke Night no longer reloads your songs every time you pick one.**
- **Smaller things.** Working tab icons and share previews, lyrics search
  shows its results, the prepare bar sits under the start of its line,
  finishing a melody on the piano leaves a card rather than a panel, backing
  out of a share no longer downloads the card, a collapsed Lab pane no longer
  takes the app down, and the voice twin's artwork stays in its card.

## [0.8.0] - 2026-08-06

### Added

- **A daily Home.** A new first tab: your streak, one guided session picked for
  you, this week's Legend and where to go next, all on one screen.
- **The Ascent.** A guided path of seven themed weeks, one glowing orb each,
  lit by meeting your daily practice goal.
- **Split a song into its parts.** Karaoke separation no longer stops at vocal
  and instrumental — a full band comes back as drums, bass, guitar, piano and
  the rest, each on its own fader.
- **Jam rooms sing whole songs.** Lyrics down the left, a pitch lane per singer
  down the right, every line scored as it goes past. Count-in dots, a scrubber,
  one shared scoreboard, and the run counts as practice.
- **Hand out the parts.** Click a lyric line to take it from there. Harmony
  Stack and Relay give a room parts nobody can sing alone.
- **Bring your own song into a room.** Your separated sessions and your own
  songs are in the picker and stream to the room with a progress bar; a guide
  vocal only you can hear is one switch away.
- **The Mercury Rooms.** Photographic 4K backdrops with a transparency slider
  that dials the blur with it.
- **Private stage backgrounds for supporters,** granted per group and served
  from protected storage.
- **Weekly Leagues.** A seven-rung ladder from Mercling to Mercapex. Exercises
  and challenges earn weekly points; every Monday the top advance and the
  bottom drop.
- **Friend codes.** Share a short code to connect and compare on a
  friends-only leaderboard.
- **Delete your account** — Settings › Account erases your cloud account and
  its data for good.
- **Fifty-two more achievements,** as a grid rather than a list, with badges
  you can look at — and they show on profiles.
- **The Challenges hub got its own room,** with art that reflects the run and a
  full after-run card instead of a modal that vanishes.
- **Five weekly Legends queued behind this one,** opening on Puccini's B4. Each
  unlocks as the last closes, then a past week returns as an Encore.
- **Your Voice Constellation.** Every legend your voice has matched has a place
  of its own, opening full-size with artwork, range and date. Twenty-one you
  have not met stay unnamed.
- **Seven more legends** — Michael Jackson, Prince, Pavarotti, Aretha Franklin,
  Louis Armstrong, Nina Simone, Ariana Grande — so every voice type has at
  least three.
- **Streaks survive a missed day.** Two freezes to start, one more every thirty
  days, three held at once, spent automatically on the day you miss.
- **Karaoke Night can offer more than one song,** and the whole bill is
  authored from the studio — stems, lyrics and credits — instead of shipped in
  the build. Everything on offer is credited.
- **Map lyrics to the beat, on a full screen.** Tap words in against the vocal
  waveform, split a word at any letter, shift a whole mapping in time, and see
  at a glance which lines are done. Demo songs sit in the session list to work
  on.
- **A mapping is a file.** Export it as a `.lyricsfile` and read it back in.
- **A cue before you come back in** after a long instrumental gap — in the
  studio and on the karaoke stage.
- **Content is authored in the studio, not shipped.** Achievements, exercises,
  recordings and timelines all have pages now.
- **Drum kit mode in Compose.** A Melody / Drums switch turns the piano roll
  into a 12-lane drum machine on General MIDI notes. Beats save, share and
  export on the drum channel.
- **The piano keys are playable** — press for the note, drag for a glissando —
  and hovering a placed note names it at the cursor.
- **A sharper sheet view.** A dashed ghost note shows exactly where a click
  will land, and an Edit / Scrub toggle turns the staff into a transport.
- **See the shape of a take.** A pitch plot for every take: your live contour,
  the detected notes of a song you separated, or a practice run coloured by
  accuracy.
- **A real spectrogram for a separated vocal.** "Analyse audio" reads the whole
  vocal and measures breathiness, resonance and harmonics across the take.
- **A dial for picking a note,** octave on the rim; tap the note you are on to
  hear it.
- **Zen sessions can count loops,** and can ask for loudness and for silence,
  not only pitch.
- **Exercises show the notes ahead of the playhead,** then show the finished
  run back to you — where you were sharp, where flat, where you lost the note.
- **The warm-up is a real warm-up.** Six patterns on the main stage, with a
  lane for the hiss and a ring to breathe with.
- **Choose how long a held note runs** — 5, 10, 15, 30 seconds or custom,
  remembered across devices.
- **One tab holds the microphone,** and a live meter shows what it hears.
- **Session exports carry every stem,** with a picker for which to include.

### Changed

- **Leaderboards are opt-in and for accounts only,** ranked on completed
  exercises and challenges rather than open-ended practice time.
- **Visiting no longer creates an account** — an identity is minted the moment
  you first save something.
- **Analysis is one page at every screen size,** and every number on it is
  measured. Sections that would need audio you do not have are no longer drawn
  from note scores, and live singing is measured from the real frequency
  analysis instead of estimated.
- **The welcome screen is gone.** What mattered on it moved to the first real
  step, the intro arc tracks where you are, and coming back it leads with the
  voiceprints you already saved.
- **The Map's rooms wear their artwork,** Jam included.
- **The admin studio can sit behind a Cloudflare sign-in,** so every change has
  a name against it.

### Fixed

- **Links show the right picture.** Sharing Jam Rooms or Guitar Night in a
  chat now unfurls its own card — the real room, the real way in — instead of
  the generic site image, the way Karaoke Night already did. Jam also has a
  plain `/jam` address to share, since a link with `#` in it can't carry a
  preview at all.
- **The app opens like it means it.** Every launch now starts on a
  MercuryPitch backdrop — a quicksilver sea at first light, under the
  logo. Your very first arrival gets the full reveal: the sea settles,
  first light spreads along the horizon, and the intro follows about two
  seconds later. Every visit after that is the same curtain without the
  ceremony — under a second, straight into the app. A first visit used
  to flash the whole app for an instant before the intro covered it;
  that flash is gone. Phones get their own upright version of the
  artwork rather than a blown-up crop of the wide one.
- **Guided tours say where you are.** The step markers used to stack into a
  block of specks on any tour longer than about eight steps — which is most of
  them. A step is now a dash and where you are is a circle, on one line
  whatever the length, with the number spelled out on the long ones.
- **Big songs open properly in Compose.** A long MIDI used to show an empty
  grid you could not scroll; the editor now draws only the part you are looking
  at, with page buttons and a "go to bar" box.
- **Songs play at their own tempo,** read out of the file on MIDI import.
- **Imports keep their own name and land on the right rows** instead of pouring
  into the open melody and stranding its high and low notes off-grid.
- **You can see which melody you are editing** — named beside the view tabs and
  in the score header.
- **Fast, dense melodies play every note,** and Play resumes a paused session
  instead of silently doing nothing.
- **Changing the scale and adding rows no longer fight each other,** and the
  Split view's score gets the whole screen instead of a 240px sliver.
- **A big Compose polish pass** — zoom and Fit, 1/16 notes, multi-note resize,
  clicks at the very start of the grid, the playhead surviving Stop, shortcuts
  hijacking Ctrl+A/Ctrl+Z, HiDPI rendering, and "Melody saved!" toast spam.
- **Spacebar works in Zen and the Exercises** no matter where focus sits.
- **Four achievements could never be won.** They are winnable now.
- **Community fits your phone.** It fills the screen instead of scrolling
  inside a clipped inset panel.
- **Karaoke's toolbar no longer buries the page on a phone** — everything but
  the mode tabs moved behind one Options button.
- **The Jam song picker opens on a phone,** as a drawer. Drawers are now
  anchored to the page itself, so no blurred, clipping container can pin one
  down.
- **A jam host stays the host after a reconnect** instead of handing the room
  to whoever reconnected first.
- **A full room says it is full** instead of dropping you into an empty lobby
  with no way out while the tab kept knocking.
- **Your jam score is your own.** Another singer in the room can no longer land
  their pitch in your lane.
- **A separation that loses its connection is picked back up,** not charged
  again. One dropped check used to mark a finished job as failed.
- **The stem mixer holds together when you push it** — switching songs no
  longer jumps the audio.
- **Zen guide notes sound on every lap,** and play/pause agrees with the
  transport.

## [0.7.22] - 2026-07-21

### Fixed

- **No more sideways scrolling on mobile.** Karaoke Night's library no longer pushes the page off-screen when a song has a long name, and the Glass "your takes" gallery now swipes on its own instead of dragging the whole page along.
- **The "add lyrics" screen fits your phone.** In the full-screen karaoke view, the search-and-add-your-own-lyrics panel now uses the whole height instead of being squeezed into a couple of rows.

## [0.7.21] - 2026-07-21

### Added

- **Move between songs in the full-screen Karaoke view.** The zen (lyrics-forward) karaoke stage now has back and next-song controls, plus an autoplay toggle that keeps playing through your library, song after song. The back control seeks to the start of the current song, or steps to the previous one when you're already at the beginning — like a phone music player.
- **Find lyrics without leaving the karaoke stage.** The zen view now has the same LRCLIB search as the studio: search by artist and title, pick a match, or add your own by pasting or dropping a .lrc/.txt file. The "add lyrics" panel is cleaner and more polished on both the stage and in the studio.
- **Set the wrong lyrics? Remove them.** A remove button in the studio lyrics panel clears a song's lyrics and takes you back to the search-and-add screen.
- **A tidier library.** Once you've grouped your songs, the "Your library" rail shows them as a group → song list instead of one long flat list.
- **Hear what to do in the Voice Mirror.** The onboarding demos now play a guide tone alongside the animation — a rising slide to glide up, a falling one to glide down, and a steady note to hold.

### Changed

- **Hop between the studio and Karaoke Night on the same song.** Opening Karaoke Night from a song you have loaded in the studio now carries it across (and back), so you don't have to reload it.
- **Under the hood:** each account now records a last-active timestamp (admin-only, for usage insights) — nothing changes in what you see.

### Fixed

- **The lyrics search stays put when nothing matches** — retype the artist and title and search again, instead of being dropped straight to the file picker.
- **"Open the studio" on the opener behaves.** Tonight's opener isn't one of your own songs, so its studio link now opens the studio home instead of a blank page.

## [0.7.20] - 2026-07-20

### Added

- **Show/hide password toggle** on the sign-in and sign-up forms.
- **A share preview for Karaoke Night** — the `/karaoke` link now unfurls with its own artwork (theatre stage, tonight's opener, what the page does) instead of the generic logo card.

### Fixed

- **Interrupted separations recover on their own.** A cut-off server separation (reload, flaky connection) is now resumed instead of stranded — app-wide and on Karaoke Night.
- **iOS: mp3s are pickable again** in the file picker.
- **Cleaner stem-mixer waveform** — no more moiré shimmer.
- **Compose places notes in the slot you click**, not the next one.
- **The loading spinner spins again.**
- **A crisper logo mark** — removed a faint light line along the bottom of the orb at small sizes on dark backgrounds (browser tabs, app icons).

## [0.7.19] - 2026-07-20

### Added

- **A mobile-first redesign.** On a phone MercuryPitch now feels like a native app — a bottom tab bar for one-tap navigation, full-screen Singing and Piano practice stages with a single tidy options sheet, dismissible notifications, and touch-friendly, safe-area-aware controls throughout. Karaoke opens straight into its clean, lyrics-forward "zen" view.
- **Zen karaoke on any screen.** A Zen toggle brings that clean lyrics stage to the desktop too — with a card showing who's up next and the previous singer's score during a playlist — and if a song has no synced lyrics you can now paste or load your own.
- **More in the karaoke studio.** Draw an A–B loop in a single drag, switch between your saved lyric mappings (original, edited, auto-synced, tapped), and see your credit balance at a glance in the upload card.

### Fixed

- **A smoother phone experience.** The sidebar opens fully again, notifications and the Jam chat no longer cover the bottom bar, the guitar page fits the small screen, and the account chip, sheets, and dropdowns behave.

## [0.7.18] - 2026-07-19

### Changed

- **Karaoke Night's opener is a real song, not a "demo."** The ready-to-sing track is now framed as "tonight's opener" with a **Sing this song** button — it was always the full experience (real separation, synced lyrics, live scoring), so the copy no longer undersells it.

## [0.7.17] - 2026-07-19

### Changed

- **Understanding what lands in Karaoke Night.** The app now counts the moment you bring your own song to the stage, so we can see which parts of the experience people actually use and invest there. As always it's an anonymous count — your audio never leaves your device, and EEA/UK/Switzerland visitors are asked before anything is measured.

## [0.7.16] - 2026-07-19

### Added

- **A scorecard worth singing for.** The karaoke score popup is now a real scorecard — a glowing grade medal, your pitch accuracy front and center, and stat pills including **melody notes hit** (say, 5/6): how many of the song's notes you nailed.
- **Re-run any song in studio quality.** Completed browser separations get an HQ button to upgrade the stems on the cloud GPU (or spin up a new session to compare) — plus a Download original button, even if you deleted the file.
- **Smarter pitch analysis.** "Analyze vocal" now tries two detection algorithms and keeps whichever hears more of the song, so loud, layered choruses that used to come back empty get notes end to end.

### Changed

- **Fairer scoring.** You're scored on hitting the notes, not on matching the original singer's octave; each run is scored on its own; and brief note changes get a grace window instead of instant penalties.
- **Steadier pitch lines.** Your voice's line no longer leaps octaves on consonants and breaths (the red scoring tick-marks are now off by default, with a Diff Bars toggle to bring them back).
- **Lyrics know their notes.** Note labels above lyrics now trust your synced lyrics first — on our test song that lifted coverage from 15% to 83% of words.
- **Volume that feels right, nicer confirmations.** Stem and mic sliders now follow your ears (50% sounds like half), and deletes, overwrites, and auto word-sync ask with the app's own styled dialog instead of the browser's popup.

### Fixed

- **Studio-quality separation works again.** A hosting routing change had cut off the cloud GPU service; routing is pinned now, and the app says so clearly if the server is ever unreachable instead of showing a blank error.
- **Waveforms fit their panels again.** Stem-mixer displays now always follow their container after resizing, sidebar toggles, zooming, or layout switches.

## [0.7.15] - 2026-07-19

### Fixed

- **Purchased credits now always arrive.** An infrastructure change had silently broken the payment confirmations Stripe sends our server — payments went through but credits didn't appear. Affected purchases have been restored, and the pipeline now protects itself three ways: the app verifies your new balance when you return from checkout (and tells you plainly if it's delayed, instead of leaving you guessing), the server re-checks recent Stripe payments every few hours and grants anything a lost confirmation missed, and we get alerted the moment that safety net has to catch something.

## [0.7.14] - 2026-07-18

### Added

- **Review your takes in Glass.** Every rep you record appears beside the glass as a glowing waveform card — tap to replay yourself through your room effects as often as you like. The winning take wears a gold "Shattered" badge, and any take can be removed (audio lives only in this tab and is gone when you leave).
- **Pick your microphone.** When the browser listens to the wrong input (a webcam, a virtual device), Glass and the Voice Mirror now tell you which device they hear and let you switch it right on the mic screen — no more silent sessions with no explanation.

### Changed

- **You set the pace in Glass.** After each rep the glass waits: replay your takes, tweak the room, and sing again when you're ready — no more auto-advance.
- **Results on the glass.** The shattered (or still-standing, cracked) pane stays on stage with your numbers right on it — no separate results page, and on phones everything scrolls as one page.
- **Crisper on big screens.** The cosmic backdrop now picks a landscape master on desktop (it was stretching the phone artwork) and both masters were upscaled to 2K.

### Fixed

- Holding a note during calibration no longer makes the pitch dot sink back toward the middle.
- The pitch line cuts cleanly when you go quiet or leave the visible range, instead of drawing vertical swings at the pane edge.
- The coaching text no longer reflows and flickers the page on phones while you sing.

## [0.7.13] - 2026-07-17

### Added

- **Break glass with your voice.** A new free challenge at [`/glass`](https://mercurypitch.com/glass): sing up to the note your glass rings at, hold it steady, and shatter it. The glass is tuned to the very top of your range, with real fracture physics, live pitch tracking on every word, a record-and-replay loop with cosmic-preset effects (Dry, Starlight, Nebula, Supernova), and a shareable shatter card. Rendered on your GPU (Powered by TypeGPU) with a seamless fallback everywhere else. As always, your audio is analysed on your device and never leaves it.
- **Karaoke Night on your phone.** A full-screen zen stage: auto-scrolling synced lyrics with an Apple-style word sweep, a bottom bar with scrubber and transport, a floating vocal pill (tap to mute the guide vocals, drag to set their level), and an in-stage song sheet for switching songs or starting playlists. The demo now starts playing on its own once it loads.
- **Auto word-sync.** One click in the studio's lyrics header times every word automatically from the separated vocal stem — no tapping needed when line-timed lyrics exist. Manual mapping also got smarter: taps compensate for reaction time, and the highlight now fills each word at a natural pace and rests fully lit through held notes.
- **Playlists in Karaoke Night.** Your saved playlists appear in the side panel — one tap starts the night.
- **Confirm your email.** New accounts get a confirmation link (you can keep using everything meanwhile), plus clearer password rules with live feedback while you type.

- **Library niceties.** The song on stage is accented with a little equalizer, the library header shows a song count, and picking a library song starts singing right away.

### Fixed

- Audio on iPhone: songs now play even with the ring/silent switch on.
- Hiding the Karaoke Night side panel during a separation no longer loses the progress display, and the on-device/studio-quality toggle stays clickable when you're out of credits (it used to trap you in server mode).
- The word highlight no longer flickers dark at word boundaries, restarting a song glides the lyrics back to the top, and the focus-mode control bar matches the Guitar 3D frosted-glass look.

## [0.7.12] - 2026-07-16

### Added

- **Karaoke Night — your songs on a theatre stage.** A new karaoke experience at [`/karaoke-night`](https://mercurypitch.com/karaoke-night): a spotlit stage with big centered lyrics, live pitch scoring, and a demo song ready to sing (Josh Woodward's "Goodbye to Spring").
  - **Bring your own music**: add a song you own and the vocals lift out right on your device, free. Signed in, you can switch to studio-quality separation on our servers with your credits.
  - **Your library and playlists come along**: songs you've separated appear in the side panel, and playlists play through on the big stage — countdown, scoring and all.
  - **Make it yours**: a transparency slider lets the theatre shine through the controls, and the side panel collapses to a slim icon strip for a full-width stage.
  - **Jump over from the studio**: a Karaoke Night button in the Karaoke tab, and a second play button on every playlist that sends it straight to the stage.

### Fixed

- **Playlists no longer skip a song.** The second song in a playlist could "finish" the instant it started and jump to the scoreboard; every song now plays start to finish.
- **The Voice Mirror loads much faster** — it was carrying far more code than it needed, and the trim matters most on phones.

## [0.7.11] - 2026-07-15

### Fixed

- **Fairer, more honest exercise scoring.**
  - **Drone Intonation** now judges how steadily you hold _each_ note instead of penalising you for correctly moving between the intervals (a flawless run used to cap around a C).
  - **Siren** no longer hands out full marks when no glide is detected — a siren _is_ a glide, so sitting silent or jumping between notes no longer scores for it.
  - **Pitch Hold** now counts silence against you: you have to actually _hold_ the note, not just touch it and wait out the timer.
  - **Dynamic Swell** now measures your real loudness (crescendo/decrescendo) instead of a pitch-clarity stand-in.
  - **Harmonic richness** is scored on the full 0–100 range, so a flawless run in the exercises that weigh it can reach the top.

## [0.7.10] - 2026-07-15

### Fixed

- **Leaving a drill while the mic is still turning on no longer leaves it running.** Hitting Back the instant you started an exercise (before the microphone finished starting) could leave the mic on and a scoring loop running in the background — it now cleanly cancels.
- **Fairer Interval Trainer scoring.** A quirk inflated the score, so a middling run could read as a good one; the difficulty weighting now counts the way it was meant to.
- **Holding the spacebar no longer logs several runs at once.**
- **Pitch Pursuit no longer leaves a background timer running** after you play a game to the end and replay it.

## [0.7.9] - 2026-07-15

### Fixed

- **The Guided Warmup is usable on a phone again.** Its setup screen used to overlap into an unreadable stack on mobile — the description, routine, comfort-note grid and Start button now flow and scroll cleanly. Every exercise's setup screen inherits the same fix.
- **The pitch-tracker timeline reads cleanly on small screens.** The second markers along the bottom no longer pile on top of each other — they show relative time ("now", "2s", "5s") and thin out to fit, and the note labels down the side thin out too when the tracker is short.
- **Pitch Pursuit's scoreboard lines up.** The hits / misses / combo row is properly aligned, and the live-note readout no longer repeats a microphone icon (the header already has the mic control).

### Changed

- **A tidier view while you practice on your phone.** During a run the Stop button is now a compact button tucked in the corner so it never covers your live metrics, and the pitch tracker is a little shorter so each drill has more room to breathe.

## [0.7.8] - 2026-07-14

### Added

- **Share your voiceprint as a square or a story.** A new toggle on the results card — square for feeds, or a tall 9:16 card made for Instagram and TikTok stories.

## [0.7.7] - 2026-07-14

### Fixed

- **The vocal range and tone-deaf test pages now open the Voice Mirror directly** — a faster, cleaner landing for those quick tests.

## [0.7.6] - 2026-07-14

### Fixed

- A final fix so the new consent and measurement settings work correctly.

## [0.7.5] - 2026-07-14

### Fixed

- Fixes so the new consent and measurement settings load correctly.

## [0.7.4] - 2026-07-14

### Added

- **Cookie-consent banner.** Visitors in the EU, UK and Switzerland now see a slim consent banner, and nothing is measured until they accept. Change your choice any time from Settings → About → Cookie preferences.

## [0.7.3] - 2026-07-11

### Added

- **Challenges are real now.** The Practice drill's score counts automatically as a challenge attempt — meet the target on a single run to complete the challenge, earn its badge, and appear on the leaderboard. No more manual "Update Progress".
- **A Basics category for your first win.** Three gentle long-note holds (from a 40% target) open the Challenges tab, and completing your first one grants the new First Victory badge. Every category now has real, drill-backed challenges — 24 in total across 12 categories, with 16 badges.
- **Echo mode for the Arpeggio Jumper.** Choose "Echo the phrase" and the whole arpeggio plays first — then you sing it back from memory, one steady note per beat. Trains your inner ear, not just pitch matching.
- **Exercises feel like a game.** A draining bar shows exactly how long you have to sing, every note lands as Perfect / Great / Close / Missed with its own sound, consecutive good notes build a combo, and each run ends with an S–D grade, a "New best!" moment, and your delta vs the last run.
- **Your level, visible.** Every exercise shows its adaptive difficulty level (Lv 1–10) in the header, and you get a toast when the app levels a drill up or down to match your recent scores.
- **Sing-along tips per challenge.** Each challenge card and its detail view explain exactly which drill runs and what score completes it.
- **Karaoke: import several sessions at once.** Drop multiple ZIP exports (or a whole batch) straight onto the upload view and they land as separate sessions.
- **A new MercuryPitch mark.** The app has a fresh icon — a cosmic "meniscus" pitch-wave — in the browser tab, the installed-app icon and link previews.

### Changed

- **The mirror now walks you in.** An animated "How it works" overview plus short intros before each task explain the flow the first time (also smoother and lighter to render).
- **Cleaner phone layout.** Tidier header, tab bar and karaoke chips; the side drawer closes more predictably and toasts/hints stack without overlapping the transport.

### Fixed

- **Empty practice runs no longer drag your profile to 0%.** Sessions where nothing was scored (play then stop, no singing) used to record 0% scores that pulled your Best Score, Accuracy and Recent Average down on the Community profile. They are no longer recorded.
- **Guided tours cover the new UI again.** The Theme step now spotlights the nine-theme picker, and the two Jam steps found their targets after the styling rework.
- **"Getting started" is back in Settings.** The General-tab section with "Show welcome screen" and "Open Voice Mirror" had been silently dropped during the styling rework — it's restored (and now has its own tour step).

## [0.7.2] - 2026-07-10

### Added

- **Nine colour themes and a visual theme picker.** Open Settings and choose from Dark, Light, Midnight, Forest, Ocean, Cyberpunk, Rose, Amber and Slate — each shown with a live preview swatch, and your pick is remembered.
- **A consistent design system.** Buttons, dropdowns and segmented toggles across the app now share one set of styles, so spacing, colours, focus rings and hover states line up everywhere.

### Changed

- **App-wide styling cleanup.** Component styles were reorganised into per-component modules for a more consistent, maintainable look — no change to day-to-day use.

### Fixed

- **Status and hover colours now resolve in every theme.** Hover backgrounds and success/warning/error accents that previously showed as blank now render correctly across all nine themes.

## [0.7.1] - 2026-07-10

### Added

- **Meet your voice twin.** The Voice Mirror's results card now hides a famous singer whose range overlaps yours — tap the card to reveal them. Two reveal styles to play with: a 3D **flip**, or a **lenticular** blend where the legend shines through your data and the card tilts with your cursor.
- **Fourteen legends, one cosmic style.** Johnny Cash, Barry White, Elvis, Sinatra, Kurt Cobain, David Bowie, Freddie Mercury, Bruce Dickinson, Amy Winehouse, Cher, Adele, Whitney Houston, Mariah Carey and Celine Dion — each drawn as a "liquid mercury" caricature on the mirror's starfield.
- **Your twin on the share card.** Once revealed, the voiceprint you share includes the legend in a gold-ringed portrait medallion next to your voice type.

### Changed

- **Roomier mirror results.** The voiceprint card is bigger (with Accuracy and Steadiness in a compact side rail on wide screens), and the action buttons are tighter with new star-themed icons — one-tap **Copy** and **Open MercuryPitch**.

## [0.7.0] - 2026-07-08

### Added

- **A-B loop controls for Piano and Compose**: you can now set A and B loop markers in the Piano and Compose tabs, not just Singing. The markers appear directly on all note canvases.
- **Draggable piano/compose markers**: easily drag the loop points to refine the repeating section.

### Fixed

- **Piano / Compose playback and looping bugs**: fixed an issue where the piano replayed the entire [A, B] interval at once each lap, and ensured singing pitch trails reset properly.
- **Credit deduction for server separations**: fixed a silent failure where credits were not being deducted for server-side UVR separations due to a stale API domain configuration.

## [0.6.8] - 2026-07-08

### Changed

- **Google sign-in is branded.** Signing in with Google now shows a `mercurypitch.com` address on the consent screen instead of the old `…workers.dev` one.

### Fixed

- **Emails render dark.** The welcome and receipt emails could show up with a white background in light-mode mail apps; they now render in the dark MercuryPitch theme everywhere.

## [0.6.7] - 2026-07-07

### Added

- **Tune by ear.** Tap a string in the guitar tuner to hear its reference note, so you can tune to the sound as well as to the needle.

### Changed

- **The A-B loop is hands-on now (Singing).** Setting **B** starts the loop right away — no separate loop button — and the A and B points appear as draggable markers on the timeline (blue for A, red for B). Drag either one to fine-tune the start or end of the passage without re-tapping.
- **A cleaner welcome screen, with a "What's New" button.** The first-run welcome is more compact and leads with the Voice Mirror, and its version badge opens this changelog any time. The sidebar's Playback Setup controls (key, scale, octave) now start collapsed to keep the panel tidy — click the section header to open them.

### Fixed

- **Switching tracks keeps your place.** Changing which track you practice in an imported MIDI song no longer snaps the timeline back to the start — the 3D guitar and piano keep playing from where you were (the score resets for the new track), and Play / Space resume from the current spot.
- **On-device separations retry cleanly.** Retrying a browser (WebGPU) vocal separation while Cloud mode was selected could fail with a technical error instead of running. It now re-initialises and processes, and any unexpected error shows a readable message.
- **Switching songs on the Singing tab refreshes properly.** Loading a different melody or an imported MIDI now updates the notes and the timeline right away (and starts the new song from the beginning), instead of leaving the previous song on screen when you switched during playback or a loop.
- **Focus mode fits long songs.** The full-screen focus view now scrolls a readable window of notes for long imported songs, instead of squeezing the whole song on screen at once.

## [0.6.6] - 2026-07-07

### Added

- **Loop a tricky section while you practice.** The Singing tab now has A-B loop controls — tap **A**, then **B**, to mark a passage and hit the loop button, and the playhead repeats just that stretch so you can drill it. A shaded band on the timeline shows the loop, and you can still scrub anywhere without it snapping you back to the start.
- **Guitar tuner and riff tracker.** A built-in tuner (needle plus cents readout that auto-detects which string you're playing, with Standard, Drop D, Half Step Down, Open G, and DADGAD presets and a manual per-string mode) and a riff tracker that records what you play, lays it out on a timeline, and scores it against a target melody.
- **Welcome and receipt emails.** You now get a welcome email when you create an account, and a thank-you email after a purchase.

### Fixed

- **Cloud separations survive a reload or app-switch — with no double charge.** A song separating on the cloud GPU could get stuck on "waiting for a GPU worker" if you switched apps or reloaded, and re-running it charged a second credit. The app now reconnects to the in-progress job automatically (no extra credit), keeps the job running across a reload instead of cancelling it, and can re-fetch your finished stems from storage for up to 24 hours if the browser missed them. The waiting message is friendlier, with a "Fetch my stems" button as a backup.

## [0.6.5] - 2026-07-07

### Added

- **Your voice, matched to a legend.** The Voice Mirror results and share card now pair your vocal range with a famous singer whose range overlaps yours — two legends per voice type (tenors get Freddie Mercury or Bruce Dickinson, sopranos get Mariah Carey or Celine Dion, and so on), so it's a fun, varied match rather than a fixed label.

### Changed

- **Voiceprint downloads are dated** — the saved image filename now includes the date (e.g. `voiceprint-2026-07-07.png`), so a folder of them sorts by day and it's easy to track your progress over time.

## [0.6.4] - 2026-07-07

### Fixed

- **Separated stems no longer go missing.** A song separated on the cloud GPU could later show as "processed" but refuse to open in the Stem Mixer after a reload — offering only a retry or a manual re-import. Stems are now saved to your device _before_ a song is marked done, always reopened from that local copy, and never depend on the server's temporary links. The Karaoke list shows honest "Saving…" and "Interrupted" statuses, the app warns before an accidental reload while a separation is still saving, and any sessions whose stems were already lost are tidied up automatically.

### Added

- **Copy image on Voice Mirror cards** — every result card now has a "Copy image" button next to Share. The "Sing the Universe" cosmic mode is also directly linkable.

### Changed

- **Gentler Voice Mirror "Match" step** — a warmer, piano-like reference tone plus a short "your turn" count-in before you sing, so the notes no longer come at you with no time to prepare.

## [0.6.3] - 2026-07-06

### Fixed

- **Link previews** now show the MercuryPitch card when you share the site — the social/Open Graph preview image the page pointed to was missing, so shared links had no picture.

## [0.6.2] - 2026-07-06

### Added

- **Terms, Privacy, and a Website link in Settings** — quick links to our Terms of Use, Privacy Notice, and the mercurypitch.com website now live in Settings → About (plus a Website link in the header). The vocal-separation upload box shows a short "only upload audio you have the rights to" note, and first-run setup notes that continuing means you accept the Terms and Privacy Notice.

### Changed

- **New logo** — a gradient "Pitch-orb" mark replaces the old icon across the app: the browser tab, the installed-app / home-screen icon, and the About page.

## [0.6.1] - 2026-07-06

### Changed

- **Server separation got a serious quality upgrade**: cloud GPU processing now runs BS-RoFormer, a studio-grade separation model — vocals come out dramatically cleaner, especially on songs that used to bleed instruments into the vocal track. Still 1 credit per song, and it finishes in about half a minute.
- **Pick your processing on the Credits page**: the On-device and Server (GPU) cards under **Settings → Credits** are now clickable — choose where your songs get separated and the Karaoke page follows along (and vice versa). The Server (GPU) option proudly wears an **HQ** mark.
- The processing progress bar now tracks the real separation speed instead of finishing early and waiting.

### Fixed

- Very short clips (under ~12 seconds) get a clear "audio is too short" message instead of a cryptic server error.
- Server processing errors now show a readable message instead of raw technical output.

## [0.6.0] - 2026-07-05

### Added

- **Karaoke server-side processing is here**: flip the Karaoke processing toggle to **Server** and your song is separated on a cloud GPU in roughly half a minute — no more waiting on your device. Stems come back named after your song, save to this device automatically, and play in the stem mixer like always. Songs up to 50 MB and about 12 minutes are supported; a failed or cancelled job automatically refunds its credit.
- **Credits**: server processing costs 1 credit per song. Buy credit packs (€5 / €10 / €20 / €40) through Stripe's secure checkout under **Settings → Credits** — your balance shows right there, credits never expire, and after checkout you land back on the Credits page with a confirmation. Everything that runs on your device stays free forever.
- **Deep links to Settings tabs**: `#/settings/account`, `#/settings/credits`, `#/settings/practice` and `#/settings/display` open the exact tab — and messages like "Not enough credits" now carry a button that takes you straight there.
- **Unified song bar on Singing, Piano & Guitar**: one sleek top bar with the song name, a seek timeline, a compact track list, and Import MIDI. Drop a MIDI (or Guitar Pro) file anywhere on the canvas to load it, and pick which track to play or sing against.
- **Fuller playback for real songs**: notes sustain their full length, and large multi-track imports stay smooth.

### Fixed

- Leaving a practice tab now stops its playback and mic instead of running on invisibly.
- The header version pill opens the changelog, and the karaoke drop zone highlights correctly while you drag a file over it.

## [0.5.3] - 2026-07-02

### Added

- **Voice Mirror** (`/mirror`): a free 60-second voice snapshot — sing three short tasks and get your range, pitch accuracy and steadiness as a shareable card.
- **Just sing**: a no-targets mode that maps your range, home note, phrasing and vibrato.
- **Sing the Universe**: short melodies built from real cosmic data, fitted to your range.
- **Vibrato-aware scoring**: vibrato is named, not counted as unsteadiness.
- Welcome-screen "Mirror your voice" shortcut.

### Changed

- Renumbered the previous release from 0.6.0 to 0.5.2.

## [0.5.2] - 2026-07-01

### Added

- **Cleaner recorded melodies**: Compose recording auto-removes octave jumps and stray notes.
- **Live pitch while recording**: your voice draws onto the piano roll in real time.
- **Unlimited recording length**, plus an "As sung ↔ Clean" slider to tidy a take before keeping it.
- **One-step undo** for recording over an existing melody.
- **Karaoke vocal cleanup + editing**: clean, retune and edit the detected vocal line; edits save separately and survive reload.
- **Automatic key detection**, per-song and per-section.
- **Hear the detected melody** as a soft synth during playback.

### Fixed

- Shared melodies no longer break the guitar sound.
- Vocal-pitch note labels line up with their rows.

## [0.5.1] - 2026-07-01

### Added

- **Live pitch marker**: tracks your voice the moment the mic hears you, not just during playback.
- **Cleaner phone layout**: the accuracy/session/pitch cards hide by default on small screens, with a toggle to restore them.
- **Keyboard tour controls** (arrows/Enter/Esc), continue-to-next-section, and deeper Effects/Settings tours with new "Learn" articles.

### Changed

- Tours adapt to screen size and let you jump between steps.

### Fixed

- Leaving Singing/Compose now stops the mic.
- The mic icon no longer collapses on a tight control bar.

## [0.5.0] - 2026-06-30

### Added

- **Reworked Singing practice screen**: the pitch view, score, and live mic monitor now float as glass cards over a full-bleed canvas, like the 3D guitar view. A floating control bar replaces the old toolbar — drag it to the top or bottom, or hide it for more room. A top-left chip shows the current scale/melody, tempo and position, and session scores sit in a top-right scoreboard. The pitch view auto-fits to your melody with clear note-name labels, and the overlays fade back during playback so the notes stay front and centre.
- **Consistent controls across tabs**: Piano, Guitar and Compose now use the same sleek glass control bar as Singing, so transport, tempo, volume and the rest behave the same everywhere.
- **Practice context in the header**: Singing, Piano and Guitar show a small pill with what you're practicing, plus the loaded melody and character.
- **Tidier Compose editor**: the Piano Roll / Session Editor switch is now a clean tab strip, with the playback controls tucked into the same row.
- **Karaoke playlists tidy-up**: friendlier empty states, and deleting a playlist now asks for confirmation first so you can't remove one by accident.
- **Tabbed Settings**: settings are grouped into General, Practice, and Display & Controls tabs, alongside a polished account card.
- **Clear just your karaoke data**: a new Settings → Danger Zone button removes only your separated songs, stems, lyrics and karaoke playlists, leaving your melodies, practice history and settings untouched.
- **Pricing & support**: a redesigned pricing page with animated tier cards and checkout, plus a one-tap support button and an app-version pill in the header.
- **Let it ring on guitar**: Guitar Pro tabs with let-ring now sustain notes the way the tab intends during playback.
- **Direct links to exercises**: `/exercises/<name>` links open straight to that exercise's setup screen.
- **Faster stem separation**: optional GPU and CPU cloud tiers for splitting songs into stems.

### Changed

- **Sidebar**: reorganised into collapsible sections so it's easier to scan.

### Fixed

- **Works without the backend**: if the cloud isn't reachable, the app now loads and runs on your local data instead of erroring out — it warns quietly and carries on.
- **Deep links load correctly**: shared links to specific pages resolve their assets properly instead of falling back to the home screen.
- **Guided tours fixed up**: several tour steps that pointed at the wrong place after recent layout changes — the Settings sub-tabs, the singing transport, and a few mobile steps — now highlight the right control, and per-page "take a tour" offers no longer stack up.
- **"Reset to Factory Defaults" fully resets**: it now clears all local app data instead of leaving some behind, and clearing karaoke storage no longer leaves orphaned files.

## [0.4.9] - 2026-06-28

### Added

- **Show or hide the 3D overlays**: the 3D guitar control bar now has "Signal" and "Axes" toggles, so you can turn the input-signal monitor and the orientation gizmo on or off yourself. Your choice is remembered per device.

### Fixed

- **3D view fits the screen on phones**: the control bar now defaults to the top on touch devices and lays its controls out in a single scrollable row, so it no longer wraps and covers the fretboard. It also always stays above the other overlays.
- **Touch the 3D fretboard**: orbit, pan and zoom the 3D view directly with touch gestures.
- **Consistent navigation**: the nav tabs now follow the same order everywhere, and the app no longer scrolls sideways on mobile. The Community and Leaderboard pages also lay out properly on small screens.

## [0.4.8] - 2026-06-27

### Added

- **Play-along scoring in the 3D guitar view**: with a mic or MIDI instrument connected, the 3D view now scores you live — a Score and Combo readout while you play, plus your end-of-run result in the corner.
- **Hit feedback on the neck**: each note you nail flashes on its cell, colour-coded by accuracy (perfect / great / good).
- **Your note, live on the neck**: the pitch you're playing is marked on the fretboard in real time, turning green when it matches the note you're meant to hit.
- **Mic and MIDI toggles in the 3D controls**: turn your input on or off right from the 3D control bar, so you don't need the main transport bar open.
- **Choose your audio input/output**: a Devices panel on the Guitar page lets you pick which input to listen to — for example your audio interface's instrument input with a guitar plugged in — plus an output device (where the browser supports it), with a live signal meter so you can confirm your guitar is coming through.

## [0.4.7] - 2026-06-27

### Fixed

- **3D guitar view starts framed right**: the default (and "reset") camera now shows the whole neck — every fret plus the fret numbers — above the control bar, instead of cutting off the bottom of the fretboard.
- **Transpose works for the built-in songs too**: shifting a piece up or down by semitones or octaves previously only affected imported Guitar Pro / MIDI files. It now transposes the app's own scales and melodies as well — and it's non-destructive, so setting transpose back to 0 restores the song exactly.

## [0.4.6] - 2026-06-27

### Added

- **3D guitar tab playback**: a new "3D" view for guitar tabs where notes fly down onto a 3D fretboard and land on the exact string and fret to play. Upcoming notes are emphasised, chords are grouped together, and each note flashes as it lands, so it's clear what to play next.
- **Guitar Pro import**: open `.gp`, `.gp3`, `.gp4`, `.gp5` and `.gpx` files and play them in the 3D view, with the original fingering and tuning preserved.
- **Move the camera**: orbit, pan and zoom the 3D view — drag to rotate, shift- or right-drag to pan, scroll to zoom — plus a small corner gizmo to rotate and reset the view.
- **On-screen controls**: a glass control bar floats over the 3D view with play/pause, speed (quick 0.5/0.75/1x plus the resulting tempo), note-name and fretboard toggles, and a practice loop with A/B markers and a speed ramp. Drag the bar to the top or bottom, and hide the main transport bar for more room.
- **Transpose the song**: shift the whole piece up or down by semitones or octaves — the tab re-fingers itself on the neck and the sound follows.
- **Score in the corner**: finishing a run in the 3D view now shows your score, and your last few scores, quietly in the corner instead of a pop-up.

## [0.4.5] - 2026-06-26

### Added

- **Beginner help on every exercise**: a "?" button in the top-left explains, in plain words, what each exercise is (what a long note, slide, or vibrato actually is), how to do it, and what's being scored.
- **Timed auto-score mode** for the held-note exercises (Long Note, Vibrato, Pitch Hold): pick a 5s, 15s or 30s timer and the exercise scores itself when the time is up — no need to reach for Stop.
- **A guide dot for slides**: the Slide exercise now shows a dot that glides up and down so you can follow the pitch path with your voice.
- **Vibrato practice modes**: the Vibrato exercise now shows the target note as a line, an optional "wave to follow" you can trace, and Slow & Wide / Natural / Fine & Fast styles so you can train from a deliberate wide swing up to a quick, fine shimmer.
- **Mic toggle in exercises**: a microphone button in the exercise header (with a live level meter) lets you turn the mic on to check your input and off when you're done.
- **Clearer exercise pitch tracker**: the note you're singing is now labelled at the dot, and when zoomed in the side guide shows individual notes (not just octave Cs) so you can see exactly where you are.
- **Target note on every exercise**: the pitch tracker now draws the note you're aiming for as a line on all exercises, so you can see your pitch against the goal in real time.

### Changed

- **Smoother exercise flow**: the Start button and options sit centred beneath the exercise description, and you can start/stop with the spacebar. Finishing no longer pops up a score modal — your last few scores now live quietly in the corner of the panel and the screen returns straight to Start so you can go again.
- **Easier-to-read text**: lightened the faint gray text on the Challenges tab and the exercise score panel so labels, badges and results are legible.
- **Smarter pitch tracker zoom**: when you sing within about one octave, the tracker now zooms in to that octave instead of showing three or four, so your pitch line is easier to follow.
- **Exercises moved to the Practice group**: the Exercises tab now sits with Singing, Piano, Guitar and Karaoke (it was under Social), so all your practice modes are together.
- **Easier top-bar navigation (desktop)**: scroll the tab bar left/right with your mouse wheel, or just click and drag it to pan — no more hunting for the right tab. Each tab group (Practice / Social / Advanced) can also be collapsed to a single tab by clicking its label; hover it to expand again. Your collapsed groups are remembered.

### Fixed

- **Vibrato is now detected properly**: the Vibrato exercise (and the Vocal Analysis vibrato readout) often failed to recognize a real vibrato; it now reads your pitch correctly and scores it.
- **More accurate exercise scoring**: several exercises (Siren, Drone, Staccato, Interval Trainer, Sight-Singing, Routine Runner, Pitch Hold) measured the recent part of your take using a wrong assumption about timing, which could skew scores — they now use the real timeline.
- **Siren / Range Explorer**: glides are now generated within your comfortable range (no more sub-audible targets like "G0"), and the start/end notes plus a guide dot are shown so you know exactly where to glide.
- The grade badge on exercise cards ("Good", "Great"…) now has its icon properly centered with the text.
- **Sight-Singing reworked**: notes are kept within your vocal range (no more unreachable highs), the cursor now advances when you actually sing each note (instead of marching on a fixed timer), the staff renders properly (real clef, ledger lines, accidentals), and a "hold to continue" bar plus a DEV-only pitch readout make practice and testing clearer.
- **Exercise difficulty + filter**: every exercise card now shows a fixed Easy/Medium/Hard difficulty, and a pill filter at the top lets you show just the exercises at a level. (This replaces the old badge, which was your personal adapting level and only appeared once you'd practiced an exercise.)
- **Interval Trainer, Dynamic Swell and Call & Response now score correctly**: a timing bug made them measure an empty slice of your take, so they almost always scored 0 no matter how well you sang. They now score the notes you actually sang.
- **Routine Runner score capped at 100**: a fatigue bonus could push the total above 100; the score is now bounded correctly.

## [0.4.4] - 2026-06-26

### Fixed

- Changing your display name on a cloud account now works — it was failing with an error because the app tried to update a leaderboard table that's no longer there. The leaderboard already picks up your new name automatically.

## [0.4.3] - 2026-06-26

### Fixed

- Cloud accounts now work on mercurypitch.com — the production build was shipping without its API configuration, so accounts fell back to on-device storage.

## [0.4.2] - 2026-06-25

### Fixed

- Shazam Sing: the button icons (Speech/Debug toggles, Stop & Match, Cancel, and "Upload audio instead") are sized correctly again instead of looking oversized.

## [0.4.1] - 2026-06-25

### Added

- **Guided tours for every tab**: interactive spotlight tours (Guitar, Piano, Karaoke, Analysis, Exercises, Jam, Community, Leaderboard, Challenges), each offered once and re-startable from the sidebar, all listed in the Guide menu.
- **Learn tutorials for every feature**: read-along guides for each tab, with a one-click "Take the interactive tour" jump from a tutorial to its spotlight tour.
- **Clearer mic feedback**: a single, steady hint when we can't hear you or you're too quiet to read — now on Singing, Karaoke, Piano, Guitar and Jam.
- **Karaoke pitch overlay**: optionally draw a red line of your own pitch over the vocal track, and label the notes you sang.
- **Find My Voice**: starts listening as soon as it opens and waits for a steady "Ah" (no Start button to miss); the button in Settings is easier to spot.

### Changed

- **Exercises**: compact, centered card gallery with skill pills; practice suggestions and recent sessions grouped at the top, with a "Get started" nudge for newcomers.

### Fixed

- Score-card button icons are aligned, the Karaoke header shows the song length instead of the session id, and the share link is hidden until cloud song sync ships.

## [0.4.0] - 2026-06-24

### Added

- **Practice Intelligence**: difficulty that adapts to your level on every exercise, targeted drills for your weakest notes, and a trends dashboard with a practice-streak calendar.
- **Pitch accuracy heatmap**: see how cleanly you sang each note, and click a note to jump there.
- **Smoother, faster UI**: loading placeholders for lazy panels and gentle transition animations.
- **Onboarding survey**: a quick, optional survey to help shape the app.
- **Accessibility**: keyboard focus handling, screen-reader labels, larger touch targets, and reduced-motion support.

### Changed

- **Server-authoritative leaderboard**: rankings are now derived from your real practice sessions (tamper-proof), with global, friends, all-time and weekly views.

### Fixed

- Sign-in and password-manager autofill polish, plus a batch of karaoke, lyrics and UI fixes.

## [0.3.0] - 2026-05-11

### Added

- **Karaoke / Stem Mixer**: upload a song, split it into vocal and instrumental stems, and sing along to synced LRC lyrics with A/B looping — plus playlist "set list" mode with per-singer scoring.
- **16 singing exercises** with daily warm-up routines and shareable links.
- **Vocal Analysis & Shazam Sing**: analyze your recorded vocals, and identify songs by singing them.
- **Jam Sessions**: real-time peer-to-peer practice rooms with video, chat and a shared exercise canvas.
- **Cloud accounts & sync**: anonymous-first accounts, upgradeable to email/password or Google, with progress synced across devices.

### Changed

- Moved storage to IndexedDB for reliability and capacity.

## [0.2.0] - 2026-05-09

### Added

- **Piano practice mode** with visual note feedback.
- **Vocal separation (UVR)** to isolate vocals and instrumentals.
- Improved pitch detection and a "What's New" changelog.

## [0.1.0] - 2026-05-03

### Added

- Initial MercuryPitch release: a piano-roll melody editor, real-time pitch detection with accuracy scoring, vocal-technique effects, instrument sounds, shareable preset URLs, dark/light themes, and playback-speed control.
