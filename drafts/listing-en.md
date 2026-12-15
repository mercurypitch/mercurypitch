# Mercury Pitch 1.0: the English store listing (draft)

For your approval. Each field is a block to paste as it is. Nothing is in a console yet.

Notes:

- **Piano and Guitar are left out.** Their doors in the alley say "Coming soon". If your device round
  keeps them in 1.0, I add a short paragraph for each and change the keywords.
- **No free song of the month and no launch gift.** Neither is promised, as in the offer's line, because
  the server can switch them off. The gift can go in the App Store promotional text on the day, which
  changes without a review.
- **The subtitle** is "Sing in tune. Train your ear." The stronger one for search is "Singing, ear
  training, karaoke" (30 of 30): it reads as a list and moves three words out of the keywords. Say if you
  want it.
- **The repository sentence** is marked `[keep or strike]` in each description, as your list has it
  (`frz-notices-source`). Delete the marker, or the sentence and the empty line under it.

How it is made:

- Every count is made by a script from the blocks, never by eye. All blocks are plain ASCII, so characters
  and bytes are the same number, and a line break counts as one.
- The App Store text says "iPhone", since 1.0 is for the iPhone alone. Play's says "device", leaves out
  the TV line (choosing what a TV shows is iPhone only) and names Google Play for cancelling.
- Section 3 is every field that changes if 1.0 ships without Cloud. Section 4 shows where each claim is
  true in the build.

## 1. App Store

### Name (limit 30)

```
Mercury Pitch
```

Count: 13 of 30 characters. As `asc-app-info` has it.

### Subtitle (limit 30)

```
Sing in tune. Train your ear.
```

Count: 29 of 30 characters. The same with or without Cloud.

### Promotional text (limit 170)

```
Three rooms: Sing, the Ear Lab and Karaoke. See your pitch as you sing. Merc sings a phrase and listens while you sing it back. Your voice stays on your iPhone.
```

Count: 160 of 170 characters. The same with or without Cloud.

### Description (limit 4000)

The Cloud paragraph is the block headed "Mercury Pitch Cloud". Nothing else in the text names Cloud, a
subscription or a song of your own.

```
Mercury Pitch is a place to practice singing. Pick a room, make a sound, and watch what your voice does. Merc, the guide, sings a phrase and listens while you sing it back.

Your voice stays on your iPhone, where the app listens and measures it.

The Sing room
Your pitch is drawn as a line while you sing. Sing freely, or load a melody and follow its notes. When you stop, a take card shows how long you sang, the range you touched and how close you held the notes, in cents. It is a take, not a score. Keep it, and your next take is set against it.

Merc's rooms
Nine exercises, each in a room of its own.
Long note: hold one note and fill the lantern with light.
Echo: Merc sings a phrase. Sing it back and light the stars.
Warm-up: five stops, about four minutes, then a song.
Lip roll: buzz your lips over three waves and light the bay.
Ng slides: hum slides up a fifth and back, and light the bridge.
Home note, First note, Leap and Harmony: ear training that you sing. Find the note that feels like home. Come in on a song's first note. Sing the leap Merc names. Sing a third above him.

The Ear Lab
Drills that measure your hearing. Which tone is higher? Which click was off? Name the interval, the chord, the progression. Tap a rhythm back. The drills sit at six stations: Resolution, Function, Shape, Color, Time and Wild. Pitch is read in cents and time in milliseconds. The bench sets three short drills a day. Finish a calibration and your ear gets one number from 0 to 1000: your Mercury Index.

The Karaoke room
Three example songs come with the app and play offline. The lyrics scroll in time with the song. Turn the microphone on and your pitch rides the notes. Move the key to suit your voice. Keep the original voice as a quiet guide, or switch it off. Leave the app and the song keeps playing, with the lyrics in a small window. Mirror your iPhone to a TV and choose what the TV shows: the stage, the lyrics or your iPhone.
Mercury Sing finds a song in the room's list. Sing or hum a bit of it, and it plays from there.

Your first note
On a new install, Merc asks for one note. About 20 seconds of singing gives you your range, your voiceprint and your voice twin, a singer with a range like yours.

Progress
The Progress page shows your practice week by week, your range and the badges you earn. Sign in, and your progress follows you to your next phone and to the web. Kept takes stay on the phone that kept them.

Together
Sign in to join a league: a weekly ladder where the top singers on each rung move up. The Legend is one line that everyone sings at its written pitch. Sing it for the board, or practice it without ranking.

Mercury Pitch Cloud
Cloud is an optional monthly subscription. It brings your own songs into the Karaoke room: pick a file (MP3, M4A, WAV or FLAC, up to 12 minutes), our servers take the voice out, and the song is saved on your iPhone and plays offline. You get 20 songs a month, and unused songs carry over, up to 50. Cloud also opens every Merc room as often as you like. Without Cloud, you can try each Merc room first. The Sing room, the Ear Lab drills and the example songs are free without a subscription. The subscription renews every month until you cancel. You can cancel any time in your App Store account settings.

Mercury Pitch is open source, and its code is at github.com/mercurypitch/mercurypitch under the GNU Affero General Public License. [keep or strike]

Privacy Notice: https://about.mercurypitch.com/privacy/
Terms of Use: https://about.mercurypitch.com/terms/
```

Count, of 4000 characters: 3520 with the repository sentence kept (marker deleted), 3388 with the
sentence struck. As it stands in the block, marker included: 3537.

### Keywords (limit 100 bytes)

```
karaoke,singing,training,vocal,voice,learn,warmup,range,lyrics,exercise,harmony,rhythm,remover,maker
```

Count: 100 of 100 bytes (100 characters). The Cloud keywords are the last two, `remover` and `maker` (they
read with `vocal` and `karaoke`). No word of the name or the subtitle is in the field.

## 2. Google Play

### App name (limit 30)

```
Mercury Pitch
```

Count: 13 of 30 characters.

### Short description (limit 80)

```
See your pitch as you sing. Train your ear. Sing karaoke with the lyrics.
```

Count: 73 of 80 characters. The same with or without Cloud.

### Full description (limit 4000)

The App Store text with three changes: "device" for "iPhone" and "phone", no TV sentence (the TV chooser
is on the iPhone only), and Google Play named where the subscription is canceled.

```
Mercury Pitch is a place to practice singing. Pick a room, make a sound, and watch what your voice does. Merc, the guide, sings a phrase and listens while you sing it back.

Your voice stays on your device, where the app listens and measures it.

The Sing room
Your pitch is drawn as a line while you sing. Sing freely, or load a melody and follow its notes. When you stop, a take card shows how long you sang, the range you touched and how close you held the notes, in cents. It is a take, not a score. Keep it, and your next take is set against it.

Merc's rooms
Nine exercises, each in a room of its own.
Long note: hold one note and fill the lantern with light.
Echo: Merc sings a phrase. Sing it back and light the stars.
Warm-up: five stops, about four minutes, then a song.
Lip roll: buzz your lips over three waves and light the bay.
Ng slides: hum slides up a fifth and back, and light the bridge.
Home note, First note, Leap and Harmony: ear training that you sing. Find the note that feels like home. Come in on a song's first note. Sing the leap Merc names. Sing a third above him.

The Ear Lab
Drills that measure your hearing. Which tone is higher? Which click was off? Name the interval, the chord, the progression. Tap a rhythm back. The drills sit at six stations: Resolution, Function, Shape, Color, Time and Wild. Pitch is read in cents and time in milliseconds. The bench sets three short drills a day. Finish a calibration and your ear gets one number from 0 to 1000: your Mercury Index.

The Karaoke room
Three example songs come with the app and play offline. The lyrics scroll in time with the song. Turn the microphone on and your pitch rides the notes. Move the key to suit your voice. Keep the original voice as a quiet guide, or switch it off. Leave the app and the song keeps playing, with the lyrics in a small window.
Mercury Sing finds a song in the room's list. Sing or hum a bit of it, and it plays from there.

Your first note
On a new install, Merc asks for one note. About 20 seconds of singing gives you your range, your voiceprint and your voice twin, a singer with a range like yours.

Progress
The Progress page shows your practice week by week, your range and the badges you earn. Sign in, and your progress follows you to your next device and to the web. Kept takes stay on the device that kept them.

Together
Sign in to join a league: a weekly ladder where the top singers on each rung move up. The Legend is one line that everyone sings at its written pitch. Sing it for the board, or practice it without ranking.

Mercury Pitch Cloud
Cloud is an optional monthly subscription. It brings your own songs into the Karaoke room: pick a file (MP3, M4A, WAV or FLAC, up to 12 minutes), our servers take the voice out, and the song is saved on your device and plays offline. You get 20 songs a month, and unused songs carry over, up to 50. Cloud also opens every Merc room as often as you like. Without Cloud, you can try each Merc room first. The Sing room, the Ear Lab drills and the example songs are free without a subscription. The subscription renews every month until you cancel. You can cancel any time in Google Play.

Mercury Pitch is open source, and its code is at github.com/mercurypitch/mercurypitch under the GNU Affero General Public License. [keep or strike]

Privacy Notice: https://about.mercurypitch.com/privacy/
Terms of Use: https://about.mercurypitch.com/terms/
```

Count, of 4000 characters: 3407 with the repository sentence kept (marker deleted), 3275 with the
sentence struck. As it stands in the block, marker included: 3424.

## 3. Without Cloud: the fields that change

Three fields change: the App Store description, the App Store keywords and the Play full description.
Each description is the text above with the "Mercury Pitch Cloud" block taken out and nothing else
touched. The name, the subtitle, the promotional text, the Play app name and the Play short description
stay as they are: none of them names Cloud, a subscription, an import or a price.

What is then true of the build: all nine Merc rooms are open with no count of runs, and Karaoke is the
three example songs (`apps/mercurypitch/store-contents.mjs:53`, `src/lib/native-build.ts:105`,
`docs/plans/mobile-native/cloud-off-fallback.md:25`).

The Terms of Use line stays. `asc-eula` asks for it because of the subscription; without one it does no
harm, and the app links both pages from About either way.

### App Store description, without Cloud (limit 4000)

```
Mercury Pitch is a place to practice singing. Pick a room, make a sound, and watch what your voice does. Merc, the guide, sings a phrase and listens while you sing it back.

Your voice stays on your iPhone, where the app listens and measures it.

The Sing room
Your pitch is drawn as a line while you sing. Sing freely, or load a melody and follow its notes. When you stop, a take card shows how long you sang, the range you touched and how close you held the notes, in cents. It is a take, not a score. Keep it, and your next take is set against it.

Merc's rooms
Nine exercises, each in a room of its own.
Long note: hold one note and fill the lantern with light.
Echo: Merc sings a phrase. Sing it back and light the stars.
Warm-up: five stops, about four minutes, then a song.
Lip roll: buzz your lips over three waves and light the bay.
Ng slides: hum slides up a fifth and back, and light the bridge.
Home note, First note, Leap and Harmony: ear training that you sing. Find the note that feels like home. Come in on a song's first note. Sing the leap Merc names. Sing a third above him.

The Ear Lab
Drills that measure your hearing. Which tone is higher? Which click was off? Name the interval, the chord, the progression. Tap a rhythm back. The drills sit at six stations: Resolution, Function, Shape, Color, Time and Wild. Pitch is read in cents and time in milliseconds. The bench sets three short drills a day. Finish a calibration and your ear gets one number from 0 to 1000: your Mercury Index.

The Karaoke room
Three example songs come with the app and play offline. The lyrics scroll in time with the song. Turn the microphone on and your pitch rides the notes. Move the key to suit your voice. Keep the original voice as a quiet guide, or switch it off. Leave the app and the song keeps playing, with the lyrics in a small window. Mirror your iPhone to a TV and choose what the TV shows: the stage, the lyrics or your iPhone.
Mercury Sing finds a song in the room's list. Sing or hum a bit of it, and it plays from there.

Your first note
On a new install, Merc asks for one note. About 20 seconds of singing gives you your range, your voiceprint and your voice twin, a singer with a range like yours.

Progress
The Progress page shows your practice week by week, your range and the badges you earn. Sign in, and your progress follows you to your next phone and to the web. Kept takes stay on the phone that kept them.

Together
Sign in to join a league: a weekly ladder where the top singers on each rung move up. The Legend is one line that everyone sings at its written pitch. Sing it for the board, or practice it without ranking.

Mercury Pitch is open source, and its code is at github.com/mercurypitch/mercurypitch under the GNU Affero General Public License. [keep or strike]

Privacy Notice: https://about.mercurypitch.com/privacy/
Terms of Use: https://about.mercurypitch.com/terms/
```

Count, of 4000 characters: 2893 with the repository sentence kept (marker deleted), 2761 with the
sentence struck. As it stands in the block, marker included: 2910.

### App Store keywords, without Cloud (limit 100 bytes)

```
karaoke,singing,training,vocal,voice,learn,warmup,range,lyrics,exercise,harmony,rhythm,interval,note
```

Count: 100 of 100 bytes (100 characters). `remover` and `maker` are out; `interval` and `note` take
their place.

### Play full description, without Cloud (limit 4000)

```
Mercury Pitch is a place to practice singing. Pick a room, make a sound, and watch what your voice does. Merc, the guide, sings a phrase and listens while you sing it back.

Your voice stays on your device, where the app listens and measures it.

The Sing room
Your pitch is drawn as a line while you sing. Sing freely, or load a melody and follow its notes. When you stop, a take card shows how long you sang, the range you touched and how close you held the notes, in cents. It is a take, not a score. Keep it, and your next take is set against it.

Merc's rooms
Nine exercises, each in a room of its own.
Long note: hold one note and fill the lantern with light.
Echo: Merc sings a phrase. Sing it back and light the stars.
Warm-up: five stops, about four minutes, then a song.
Lip roll: buzz your lips over three waves and light the bay.
Ng slides: hum slides up a fifth and back, and light the bridge.
Home note, First note, Leap and Harmony: ear training that you sing. Find the note that feels like home. Come in on a song's first note. Sing the leap Merc names. Sing a third above him.

The Ear Lab
Drills that measure your hearing. Which tone is higher? Which click was off? Name the interval, the chord, the progression. Tap a rhythm back. The drills sit at six stations: Resolution, Function, Shape, Color, Time and Wild. Pitch is read in cents and time in milliseconds. The bench sets three short drills a day. Finish a calibration and your ear gets one number from 0 to 1000: your Mercury Index.

The Karaoke room
Three example songs come with the app and play offline. The lyrics scroll in time with the song. Turn the microphone on and your pitch rides the notes. Move the key to suit your voice. Keep the original voice as a quiet guide, or switch it off. Leave the app and the song keeps playing, with the lyrics in a small window.
Mercury Sing finds a song in the room's list. Sing or hum a bit of it, and it plays from there.

Your first note
On a new install, Merc asks for one note. About 20 seconds of singing gives you your range, your voiceprint and your voice twin, a singer with a range like yours.

Progress
The Progress page shows your practice week by week, your range and the badges you earn. Sign in, and your progress follows you to your next device and to the web. Kept takes stay on the device that kept them.

Together
Sign in to join a league: a weekly ladder where the top singers on each rung move up. The Legend is one line that everyone sings at its written pitch. Sing it for the board, or practice it without ranking.

Mercury Pitch is open source, and its code is at github.com/mercurypitch/mercurypitch under the GNU Affero General Public License. [keep or strike]

Privacy Notice: https://about.mercurypitch.com/privacy/
Terms of Use: https://about.mercurypitch.com/terms/
```

Count, of 4000 characters: 2800 with the repository sentence kept (marker deleted), 2668 with the
sentence struck. As it stands in the block, marker included: 2817.

## 4. Claims table

Paths are from the repository root at main `f7700ba51`. `app/` stands for `apps/mercurypitch/src/`. A list line
is given by its id.

| Claim in the copy | Where it is true in the 1.0 build |
| --- | --- |
| Sing in tune. Train your ear. (the subtitle) | The Sing room reads how close you held the notes, in cents: `src/features/sing-room/SingTakeSheet.tsx:94`. The Ear Lab is in the store build: `apps/mercurypitch/store-contents.mjs:78` |
| Three rooms: Sing, the Ear Lab and Karaoke | `app/alley/alley-copy.ts:20` ("Three rooms open tonight"); the open doors at `app/alley/alley-plate.ts:131`, `:186`, `:203`; the rail at `app/shell/shell-navigation.ts:60` |
| Pick a room, make a sound | `app/alley/alley-copy.ts:19` |
| Merc, the guide, sings a phrase and listens while you sing it back | `src/features/premium-exercises/catalogue.ts:96`; `app/onboarding/onboarding-copy.ts:56`, `:70` |
| Your voice stays on your iPhone (device), where the app listens and measures it | `app/onboarding/onboarding-copy.ts:246` ("Your voice stays on this phone."); `apps/mercurypitch/ios/App/App/Info.plist:41` (the microphone notice: the voice is analyzed on the device) |
| See your pitch as you sing; your pitch is drawn as a line while you sing | `src/features/sing-room/SingRoomStage.tsx:7`; `app/onboarding/onboarding-copy.ts:70` |
| Sing freely, or load a melody and follow its notes | `src/features/sing-room/SingRoomStage.tsx:18` (the free run and the melody run); `src/features/sing-room/SingSongSheet.tsx:2` |
| A take card: how long, the range touched, how close you held the notes, in cents | `src/features/sing-room/SingTakeSheet.tsx:76`, `:88`, `:94` |
| A take, not a score | `src/features/sing-room/SingTakeSheet.tsx:7` |
| Keep it, and the next take is set against it | `src/features/sing-room/SingTakeSheet.tsx:28`, `:36` ("Against your own history") |
| Nine exercises, each in a room of its own | `src/features/premium-exercises/catalogue.ts:82` (nine entries); `app/shell/premium-rooms.ts:35` to `:43`; the row `PREMIUM_EXERCISES` at `apps/mercurypitch/store-contents.mjs:66` |
| Long note, Echo, Warm-up, Lip roll, Ng slides: what each asks | `src/features/premium-exercises/catalogue.ts:87`, `:96`, `:105`, `:114`, `:123` |
| Home note, First note, Leap, Harmony: what each asks | `src/features/premium-exercises/catalogue.ts:132`, `:141`, `:150`, `:159` |
| Ear Lab questions: which tone is higher, which click was off, name the interval, the chord, the progression | `src/features/ear-lab/merc/merc-lines.ts:92`, `:99`, `:104`, `:108`, `:97`; the row `EAR_LAB_WITH_MERC` at `apps/mercurypitch/store-contents.mjs:78` |
| Tap a rhythm back | `src/features/ear-lab/PulseDrill.tsx:2`; `src/features/ear-lab/merc/merc-lines.ts:101` |
| Six stations: Resolution, Function, Shape, Color, Time and Wild | `src/features/ear-lab/merc/stations.ts:32`, `:43`; `src/lib/ear/drills.ts:22` |
| Pitch is read in cents and time in milliseconds | `src/features/ear-lab/merc/stations.ts:12` (Hairline's cents, the Grid's milliseconds) |
| Three short drills a day | `src/features/ear-lab/merc/merc-lines.ts:35` |
| Finish a calibration and your ear gets one number from 0 to 1000: your Mercury Index | `src/features/ear-lab/merc/merc-lines.ts:51`; `src/lib/ear/mercury-index.ts:4`, `:18` |
| Three example songs come with the app and play offline | `src/features/karaoke-night/bundled-examples.ts:6`; `src/features/karaoke-room/KaraokeLibrarySheet.tsx:211` |
| The lyrics scroll in time with the song | `src/components/KaraokeMobileStage.tsx:5` (auto-scrolling synced lyrics); `src/features/karaoke-night/bundled-examples.ts:9` (the examples carry their lyrics) |
| Turn the microphone on and your pitch rides the notes | `src/components/KaraokeMobileStage.tsx:1184`, `:1185`; `src/features/stem-mixer/zen-pitch-ribbon.ts:5` |
| Move the key to suit your voice | `src/features/karaoke-room/KaraokeRoomOptions.tsx:195` |
| Keep the original voice as a quiet guide, or switch it off | `src/components/KaraokeMobileStage.tsx:7` (the sing pill: vocals on or off, and their level); `src/components/stem-mixer-hosting.ts:23` |
| Leave the app and the song keeps playing, with the lyrics in a small window | `app/shell/settings/KaraokeSettingsScreen.tsx:106`, `:121`, `:57`; both on by default, `src/features/karaoke-room/KaraokeRoomStage.tsx:31`, `:47` |
| Mirror your iPhone to a TV and choose what it shows (App Store only) | `app/shell/tv/tv-copy.ts:27`, `:30`, `:58`; iPhone only: `app/shell/tv/TvSettingsGroup.tsx:11`, `src/features/karaoke-room/KaraokeRoomStage.tsx:66` |
| Mercury Sing finds a song in the room's list: sing or hum a bit of it, and it plays from there | `src/features/karaoke-room/KaraokeFindSheet.tsx:54`; `src/features/karaoke-room/KaraokeLibrarySheet.tsx:182`; `src/features/karaoke-room/karaoke-room-find.ts:46` ("any song in the list"); `frz-shazam-name`, `pr-w53` (singing or humming finds the song) |
| On a new install, Merc asks for one note | `src/lib/native-build.ts:109`; `app/onboarding/onboarding-copy.ts:61`; the row `NATIVE_ONBOARDING` at `apps/mercurypitch/store-contents.mjs:72` |
| About 20 seconds of singing gives your range, your voiceprint and your voice twin | `app/onboarding/onboarding-copy.ts:49`, `:87` |
| A voice twin is a singer with a range like yours | `app/onboarding/onboarding-copy.ts:134` (the app says "A legend with a range like yours."); `src/lib/mirror/singer-match.ts:35`. The copy names no singer |
| Progress: practice week by week, your range, the badges you earn | `app/shell/progress/ProgressRhythm.tsx:177`; `app/shell/progress/ProgressSkills.tsx:341`, `:351`; `app/shell/progress/ProgressMarks.tsx:189`; the row `NATIVE_PROGRESS` at `apps/mercurypitch/store-contents.mjs:84` |
| Sign in, and your progress follows you to your next phone and to the web | `app/shell/settings/account-copy.ts:65`, `:28`; `frz-sync` (PR 1516) |
| Kept takes stay on the phone that kept them | `app/shell/settings/account-copy.ts:47`; `src/features/sing-room/SingTakeSheet.tsx:136`; `pr-w54` (PR 1509) |
| Sign in to join a league: a weekly ladder, the top of each rung moves up | `app/shell/MoreSheet.tsx:220`; `app/shell/more-lines.ts:103`, `:111`; `app/shell/leagues/league-lines.ts:54`, `:70`; the row `NATIVE_LEAGUES` at `apps/mercurypitch/store-contents.mjs:90` |
| The Legend: one line everyone sings at its written pitch; for the board, or practice without ranking | `app/shell/MoreSheet.tsx:231`; `app/shell/more-lines.ts:144`; `app/shell/legend/legend-lines.ts:70`; `app/shell/legend/LegendRoom.tsx:17`, `:290` |
| Cloud is an optional monthly subscription | `src/features/karaoke-room/karaoke-songs.ts:35`; `asc-sub-price` (one product, one month, no trial); the row `KARAOKE_IMPORT` at `apps/mercurypitch/store-contents.mjs:60` |
| Your own songs: MP3, M4A, WAV or FLAC, up to 12 minutes; our servers take the voice out; saved on the phone, plays offline | `src/features/karaoke-room/CloudOffer.tsx:169`, `:172`, `:177` |
| 20 songs a month; unused songs carry over, up to 50 | `src/features/karaoke-room/karaoke-songs.ts:29`, `:31`; `src/features/karaoke-room/CloudOffer.tsx:558`, `:562`; `now-play-buy` |
| Cloud opens every Merc room as often as you like | `src/lib/free-taste.ts:157`; `src/lib/native-build.ts:105` |
| Without Cloud, you can try each Merc room first (no number promised, as in the offer's line) | `src/lib/free-taste.ts:21` to `:31`; `pr-w1` |
| The Sing room, the Ear Lab drills and the example songs are free without a subscription | `src/features/karaoke-room/CloudOffer.tsx:107` (PR 1526, the offer's own sentence); `frz-offer-line` |
| Renews every month until you cancel; cancel in the store account | `src/features/karaoke-room/CloudOffer.tsx:93`; `draft-terms` |
| Open source, the code at github.com/mercurypitch/mercurypitch, under the GNU Affero General Public License | `apps/mercurypitch/third-party/entries.mjs:784`; `app/shell/settings/licenses-list.ts:101`, `:125`; `frz-notices-source`, `frz-notices-holder` |
| The Privacy Notice and Terms of Use addresses | `src/lib/legal-links.ts:29`, `:26`; linked from About at `app/shell/settings/AboutScreen.tsx:49`, `:55`; `asc-eula` |
| Without Cloud: nine rooms open, Karaoke on the three examples, nothing about an import | `apps/mercurypitch/store-contents.mjs:53`; `src/lib/native-build.ts:105`; `docs/plans/mobile-native/cloud-off-fallback.md:25`, `:30`; `pr-w1b-apk`, `frz-cloud-off-consoles` |
| Keywords `remover`, `maker` (Cloud only) | `src/features/karaoke-room/CloudOffer.tsx:172` (the servers take the voice out of a song you bring) |
| Keywords `warmup`, `harmony`, `rhythm`, `interval`, `note`, `range`, `lyrics` | `src/features/premium-exercises/catalogue.ts:103`, `:157`, `:85`; `src/features/ear-lab/PulseDrill.tsx:2`; `src/features/ear-lab/merc/merc-lines.ts:104`; `app/onboarding/onboarding-copy.ts:49`; `src/features/karaoke-night/bundled-examples.ts:9` |

Left out on purpose, because the list or the table keeps it out of the phone app in 1.0: Community
(`frz-community`, `apps/mercurypitch/store-contents.mjs:99`), supporter rooms and backgrounds
(`frz-supporter-rooms`, `frz-cloud-backgrounds`), the Speech switch (`frz-studio-speech`), and the rooms
whose doors say "Coming soon" (`app/alley/alley-plate.ts:151`, `:167`, `:219`). The copy names no artist,
no song title and no price.
