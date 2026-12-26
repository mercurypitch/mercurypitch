# Piano and Guitar rooms on the phone: EARS requirements

Two rooms of the phone app in place of the web's Piano and Guitar pages inside
its shell: load a song, see it come towards you, play along, read how it went.
The web pages and the Night rooms stay as they are.

**Design:** the page "The Piano and Guitar rooms on a phone" (24 December 2026),
way A of "The result screen, three ways" for the result. Its "First version"
lists are the ceiling of this spec.
**Switch:** `PIANO_GUITAR` (`apps/mercurypitch/store-contents.mjs`). Off, a build
carries neither room.
**Source:** `src/features/instrument-rooms/`, `src/components/room-stage/`,
`src/lib/room-songs/`, `src/db/services/room-song-service.ts` and
`room-run-service.ts`. Their tests stand beside them, and
`src/tests/room-song-service.test.ts` holds the store.
**To try it:** `/instrument-rooms` on a pull request's preview or the dev site.

## Step 0: the highway's frame rate (`PG-FPS-*`)

- **PG-FPS-1**: WHERE a build has the Developer screen, it shall offer a screen
  that plays a made-up tab of 14,000 notes on the 3D highway three times: with
  every effect, with fewer, and held to what the app allows that phone today.
- **PG-FPS-2**: WHEN the three runs end, the screen shall show frames a second
  for each and offer the full reading as text to copy, with the screen's own
  rate, its size and its density.
- **PG-FPS-3**: IF a run is stopped or the page is left, THEN the screen shall
  give no reading.
- **PG-FPS-4**: The same screen shall be a page of the site in builds made in
  development mode, and of no production build.

## Shared: the room (`PG-ROOM-*`)

- **PG-ROOM-1**: The rooms shall share one header, load card, options sheet,
  song sheet and backdrop picker with the Karaoke room, drawn by one module.
- **PG-ROOM-2**: WHEN a shared part moves out of the Karaoke room, that room
  shall look and behave as before, by its own tests unchanged but for imports.
- **PG-ROOM-3**: WHEN a room is opened, it shall show its door: the picture, one
  sentence, what the room reads, that the file stays on the phone, and Pick a
  song. It shall ask for nothing.
- **PG-ROOM-4**: WHERE a song of that room is parked, the door shall offer to
  carry on with it, naming the song and its bar.
- **PG-ROOM-5**: WHEN Back is pressed during a song, the room shall pause it,
  let go of the microphone and keep its place. Stop shall end the run and show
  the result.
- **PG-ROOM-6**: WHILE a song plays, the stage shall carry only: Back, the song's
  name, the gear, the bar, the notes landed, microphone, play or pause, stop,
  and the room's one control (speed for guitar, hands for piano). Everything
  else shall be behind the gear.
- **PG-ROOM-7**: Every control shall be at least 44 px in both directions. A
  screen shall have one filled button.
- **PG-ROOM-8**: The room shall take its name from the backdrop it shows.
- **PG-ROOM-9**: Notes and keys shall not use colour alone to say that a note
  landed.
- **PG-ROOM-10**: WHERE the phone asks for less motion, the rooms shall not
  animate their controls, sheets or result.
- **PG-ROOM-11**: WHILE a finger is held on the keys, the falling notes or the
  neck, the phone shall select no text and open no menu, and a held key shall
  sound until the finger is lifted. The result's text, and the name of a file
  that stayed shut with what is wrong with it, shall be selectable.

## Shared: songs (`PG-SONG-*`)

- **PG-SONG-1**: One song sheet shall list, in this order: the song to carry on,
  the songs that come with the room, and the player's own files.
- **PG-SONG-2**: WHEN Open a file is pressed on an Apple touch device, the picker
  shall filter nothing, and the room shall check the file after the pick.
- **PG-SONG-3**: The Guitar room shall open `.gp`, `.gp3`, `.gp4`, `.gp5` and
  `.gpx`; the Piano room those and `.mid` and `.midi`.
- **PG-SONG-4**: A file shall be read off the main thread. WHILE it is read, the
  room shall show the file's name and progress on a card, and stay usable.
- **PG-SONG-5**: IF a file cannot be read, THEN the card shall name the file, say
  what is wrong with it and what the room opens, and offer to pick another. The
  song that was loaded before shall stay loaded.
- **PG-SONG-6**: Both rooms shall keep their songs in one store on the phone,
  with no cap on their number.
- **PG-SONG-7**: WHEN the store is first opened, it shall take over the songs of
  the Guitar page's old list that have a part on strings. It shall never delete
  or change that list, and taking it over twice shall add nothing.
- **PG-SONG-8**: IF the phone has no room for a song, THEN the room shall say so
  and play the song without keeping it.
- **PG-SONG-9**: Only songs made by us or free of rights shall come with a room.

## Shared: a run and its result (`PG-RUN-*`)

- **PG-RUN-1**: A run shall count notes: how many of the notes asked for landed.
  It shall show no percentage, grade, letter or points.
- **PG-RUN-2**: WHEN a run ends, the result shall say, in this order: the notes
  landed of all notes, with the speed and the part; the change since the last
  run of the same song, part and hands; the bar that caught the player; the
  cleanest stretch.
- **PG-RUN-3**: The bar that caught the player shall be a button that starts at
  that bar.
- **PG-RUN-4**: WHERE there is no earlier run to compare with, the result shall
  leave the change out. WHERE every note landed, it shall leave the bar out.
- **PG-RUN-5**: IF nothing could mark the run, THEN the result shall count
  nothing and say why.
- **PG-RUN-6**: Only the notes that were asked for up to where the run ended
  shall count.
- **PG-RUN-7**: A finished run shall be kept on the phone with its song, part,
  hands, speed, notes landed, notes asked for and weakest bar, and shall go with
  the song when that is deleted and with everything when the phone's data is
  erased.
- **PG-RUN-8**: WHEN a paused song is taken up again, the room shall offer the
  start of the phrase, the place itself, and the top of the song.
- **PG-RUN-9**: The count before a song shall be the song's own beat at the speed
  it will play.

## Piano (`PG-PIANO-*`)

- **PG-PIANO-1**: The room shall be drawn for a phone held upright and stay
  usable sideways.
- **PG-PIANO-2**: Notes shall fall straight down onto their own keys, over at
  least 60% of the height of a 393 x 852 screen.
- **PG-PIANO-3**: WHILE the player watches or plays another instrument, the keys
  shall span two octaves and follow the music.
- **PG-PIANO-4**: WHEN the player touches a key, the keys shall span one octave,
  each white key at least 44 px wide on a screen 360 px wide.
- **PG-PIANO-5**: The octave shall start where the chosen hand's next notes lie.
  It shall move only in a rest or by its two step buttons, and never while a
  key is held.
- **PG-PIANO-6**: The player shall be able to practise the left hand, the right
  hand or both. The hand not practised shall sound underneath unless muted.
- **PG-PIANO-7**: WHERE a file names no hands, the room shall take them from its
  tracks and show which track each hand came from before the song starts.
- **PG-PIANO-8**: WHERE a file has one track only, the room shall offer both
  hands as one and no choice.
- **PG-PIANO-9**: The room shall mark notes played on its own keys and, where the
  phone has Web MIDI, on a connected keyboard, without a microphone.
- **PG-PIANO-10**: WHERE the microphone is on, the room shall mark through it what
  is struck while no other note is held, a chord as one, and shall not mark a
  note as missed that it cannot answer for. The keys shall mark as before, and a
  note lands when either says so.
- **PG-PIANO-12**: IF less than half of what is asked for is struck alone, as with
  both hands, THEN the room shall not listen and shall say why in one line.
- **PG-PIANO-13**: The Piano room shall ask for the microphone only after the
  player has turned it on, and keep that choice.
- **PG-PIANO-11**: WHEN a run of one hand ends and the song has the other, the
  result shall offer to add it.

## Guitar (`PG-GUITAR-*`)

- **PG-GUITAR-1**: The room shall open the way the phone is held and turn with
  it, also during a song, which goes on from where it is. The app shall not hold
  the screen one way, so a phone with its rotation locked stays as it is.
- **PG-GUITAR-2**: Upright and sideways, the neck shall begin under the room's
  header: no note and no chord's name stands behind the song's title, and the
  strings' names under the line stay whole.
- **PG-GUITAR-3**: WHEN a file is read, the room shall list its parts with their
  tuning and number of notes. Drums shall be listed and not be playable.
- **PG-GUITAR-4**: The highway shall show the chosen part with the string, fret,
  tuning and capo written in the file.
- **PG-GUITAR-5**: The other parts shall sound underneath, and be silenced from
  the gear.
- **PG-GUITAR-6**: The speed button shall step through 1, ¾ and ½, and the song
  shall keep its place when it does.
- **PG-GUITAR-7**: The room shall draw at the rate and density the reading of
  step 0 shows a phone can hold.
- **PG-GUITAR-8**: One piece written by us shall come with the room.
- **PG-GUITAR-9**: The room shall mark notes only through the microphone, ask for
  it at the first start and not before, and say at the door that it listens.
- **PG-GUITAR-10**: IF the microphone is refused, THEN the song shall play with
  nothing marked, one line shall say so with the way to change it, and the room
  shall not ask again during the song.

- **PG-GUITAR-11**: A struck note shall rest on the line with its number until
  it ends or its string is struck again, and then fade, beneath the notes still
  to come. What landed shall be filled and ticked, what was missed an empty box.

## Listening, in both rooms (`PG-EAR-*`)

- **PG-EAR-1**: A note shall land when it is heard within the time Guitar Night
  allows, in its own octave or the next.
- **PG-EAR-2**: Notes struck together shall land or be missed as one: when what
  rings after the strum is the chord that was asked for.
- **PG-EAR-3**: WHILE the room listens and the sound comes out of the phone's
  speaker, no part with a pitch shall sound, the player's own included. Drums
  shall sound. The stage shall say so. In headphones every part shall sound.
- **PG-EAR-4**: Where nobody can say where the sound goes, as on the web, it shall
  be taken for the speaker.
- **PG-EAR-5**: The microphone's button shall stop and start the listening without
  stopping the song, and what was marked before shall stand.
- **PG-EAR-6**: The microphone shall be let go when the stage is left.
- **PG-EAR-7**: The neck shall flash a note as it is heard; the count may follow
  when its time is over.

## Later, on purpose

A MIDI file on the highway (it names no string or fret), an A to B loop,
MusicXML, a left-handed highway, hands worked out from a single track, amp and
tone, tab notation, stems, recording. Hosting the Night pages in the app.
