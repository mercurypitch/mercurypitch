# Karaoke party: master plan

19 Dec 2026, next phase added 23 Dec. Branch `feat/karaoke-party-mwe`. This builds on two earlier documents:

- [Karaoke party next steps](karaoke-party-next-steps.md) (19 Dec, morning): Karaoke Night tie-in, native TV apps, the impact and effort ranking.
- [Karaoke party licensing and publishing](karaoke-party-licensing.md) (19 Dec, evening): the research report behind every licence and YouTube point below, with sources.

## Where it stands (23 Dec 2026)

The party runs on the home network, on this branch. Nothing is deployed and nothing is merged. YouTube songs were tried on maff's LG C2 (webOS) and Samsung (Tizen) on 19 Dec. Everything added since has only been tried in browsers on the PC, Chromium 87 (the C2's age) and 68 among them: see [What to try on the TVs](#what-to-try-on-the-tvs).

- **Getting in:** one QR code. The first phone in hosts, and a host can make anyone else a host. ↓ on the remote shows a host code when it's needed.
- **Three kinds of song in one queue:** YouTube links, our three example songs, and songs from a guest's phone. Fair rounds, so a newcomer sings before anyone's third song.
- **Our own songs play on Karaoke Night's Zen stage,** full screen: the pitch lane, the words lit as they are sung, three dots that count a line in, the singer's name at the top.
- **A guest's song goes straight from the phone to the TV.** Either a song file (`.mpsong`), or, on the app's own address, one tap on a song the app keeps on that phone or in its owner's Google Drive.
- **The singer's phone can be the microphone** for our own songs. Their voice draws a line on the lane, the share of notes they hit stands beside their name, and after the song the orb of our mark fills up to it. The phone sends the pitch, never sound. It needs an `https://` address.
- **The host** pauses, skips, reorders, removes and ends the party. The TV's remote does the first two, and any singer their own song.
- **No dead ends:** a video that won't play is skipped with the reason, a song that hasn't arrived lets the next one go first, "Sing again" brings back the last song, and a reloaded TV or phone picks up where it was.
- **The end** is a set list: who sang what, with the scores.

## Next phase (23 Dec 2026)

maff's brief: polish and simplify what exists, start on Karaoke Night's Zen stage, and make it a proper karaoke evening with YouTube songs, songs separated in our app, and songs on a guest's phone or account. The calls below were made while maff was away. Each has its reason, and each can be turned around.

### The evening, from the first QR code to the last song

| Moment             | TV                                                                                                                       | Phones                                                                                                                                                                              |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Setting up         | One QR code and the party code. OK on the remote once, so the TV may play sound                                          | -                                                                                                                                                                                   |
| First phone in     | Its name appears                                                                                                         | Scan, type a name, in. This phone hosts                                                                                                                                             |
| Friends arrive     | Each name appears; the code stays in view between songs and beside a video                                               | Scan, name, in                                                                                                                                                                      |
| Picking a song     | The queue fills in fair rounds                                                                                           | One "Add a song" card with two tabs: **YouTube** (paste a link, or type a song to look for it there) and **MercuryPitch** (our example songs, a song file, the songs on this phone) |
| Waiting            | Who's next, always in view                                                                                               | "You're up next", with a buzz                                                                                                                                                       |
| On stage, YouTube  | The video with the queue beside it, or full screen                                                                       | The singer and the host can pause and skip                                                                                                                                          |
| On stage, our song | The Zen stage, full screen: pitch lane, words lit as they are sung. The buttons show for a few seconds after a key press | The same, and "Sing into this phone" for the singer                                                                                                                                 |
| Between songs      | The score, if the singer's phone listened. Then "Up now: Marta", six seconds                                             | -                                                                                                                                                                                   |
| Queue empty        | The code again, and "Sing again" with the last song                                                                      | The Played list                                                                                                                                                                     |
| Good night         | Tonight's set list: who sang what, and the scores                                                                        | The same list, until the room is deleted a minute later                                                                                                                             |

### What to cut or simplify

| Today                                                       | Next                                                                                               | Why                                                                                                                                                                           |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Two QR codes on the TV, one for the host                    | One. The first phone in hosts, and a host can make anyone else a host                              | Two codes in one camera frame is a guess, and the person who set up the TV scans first anyway. The host code stays reachable from the TV, for when the host's phone goes home |
| A numbered how-to in the add card, subtitles under headings | Gone. The button says what the next step is                                                        | maff's rule of 20 Dec: the interface explains itself                                                                                                                          |
| Up to four buttons on every queue row                       | Rows show the song and the singer. A tap opens that row's actions                                  | The list is for reading; reordering is rare                                                                                                                                   |
| TV player log on the host's phone, `/check`                 | Only with `?debug=1` on the TV                                                                     | It was the spike's probe                                                                                                                                                      |
| The player code and the page code in one 776-line file      | One stage that knows "play, pause, stop, ended", with a YouTube player and a song player behind it | Our songs need the same intro, pause, skip and failure rules                                                                                                                  |

### One queue, one stage

- **A queue item says what kind of song it is:** a YouTube video (its id) or one of our songs (its id, length, and where it is). Fair rounds, reordering, Played and "Sing again" don't look at the kind.
- **How each song reaches the TV:**

| Song                                              | What travels                                                          | Where the audio is                                                                      |
| ------------------------------------------------- | --------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| YouTube link                                      | The video id                                                          | YouTube's own player                                                                    |
| Example song (three, by Josh Woodward, CC BY 4.0) | Its name                                                              | The TV streams our public copy, as the web app does. Words and notes ship with the page |
| A guest's own song                                | The backing track, words and notes, from the phone straight to the TV | The guest's phone, then the TV's memory until it is sung                                |

- **The TV asks, the phone sends.** The TV wants the songs nearest the front, within a memory budget, and asks the phone that has them. If the TV page reloads, it asks again. The room passes on the two short messages the devices need to find each other, never audio. Only a direct route is possible: the page offers no relay (`docs/plans/device-sync.md`).
- **It goes when it's added,** while the guest is looking at the phone: 4 to 6 MB, seconds on home Wi-Fi. Then the phone can be locked.
- **A song that hasn't arrived keeps its place, and the next song that can play goes first.** Nobody waits for a phone in somebody's pocket.
- **The backing track only, for now.** TVs play one media element at a time (`docs/agent/MISTAKES.md`), and decoding a second one to memory costs a TV about 90 MB.
- **Nothing of ours touches a YouTube video:** no lane, words or key change over or beside it, and no way to turn a video into one of our songs.

### Songs on a guest's account

What an account keeps today (audited 23 Dec): a list. Title, file hash, length and size of each separated song, never its audio, words, timings or notes. The audio is on the device that separated it, and in the owner's own Google Drive if they pressed Back up. Server copies are gone within a day.

| Where the song is                 | At the party                                                                            | Needs                                                                                     |
| --------------------------------- | --------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| On this phone                     | Listed under MercuryPitch. Tap to add                                                   | The party page on the app's own address: a browser shows a page only its own site's songs |
| In the owner's Drive              | The same list. The phone fetches it from Google and passes it on                        | The same address, and being signed in                                                     |
| In Drive or Files, on any address | "Choose a song file": the phone's own file picker opens the `.mpsong` that Back up made | Nothing                                                                                   |
| Only on another device            | Named, with where it is. It can't play                                                  | -                                                                                         |

- **The TV never signs in.** It is often somebody else's TV, and a sign-in would stay on it for 30 days.
- **The song file comes first** of these, because it works before there is an address and without an account.
- **The party page never upgrades the app's database.** It opens the version it finds, read-only, and closes it after every read.

### Slices, in order

Each is tested and committed on its own.

1. **Simplify.** Done. The cuts above, plus the polish list from a fresh look at every screen.
2. **Launch blockers that need nobody.** Done. Debug flag, rate limits, party tests in CI, source link, drafts of terms and privacy.
3. **An example song on the Zen stage.** Done. It plays with sound in Chrome, and the stage draws at 50 to 60 frames a second in Chromium 87 and 68 on the PC.
4. **A guest's song file,** phone to TV, direct. Done. It survives a TV reload, and the queue passes over it while its phone is away.
5. **Songs on this phone.** Done, on the app's address. One tap took 4 seconds on the PC, packing included.
6. **The singer's phone as the microphone.** Done, for our own songs. Tried with made-up voices in Chromium 87 and 68 as the TV, still at 57 to 60 frames a second, and over HTTPS through the app's dev server. A real voice in a real room is the open question.
7. **Songs in the owner's Drive.** Done, in the same list as the songs on the phone, on the app's address and for a guest signed in there. Tried with stand-ins for our server and Google. The real thing needs a deploy.

### Decisions made on 23 Dec

| Decision                                                                                                                                                                              | Reason                                                                                                                           | What would change it                                                                     |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| The phone page stays a small page of the party worker. It loads the song reader (35 KB) only where there are songs, and the sound encoder (1.6 MB) only for a song that needs packing | It opens at once on a guest's phone. Moving it into the app would make every guest load the app                                  | Guests turning out to be mostly app users                                                |
| Our songs open full screen with the buttons in the picture's foot, YouTube beside the queue. Each kind remembers what was last chosen                                                 | Nothing forbids covering our own picture, and the lane needs the width. A video's own words read fine at 70%                     | A TV test where people ask who's next during a song                                      |
| In full screen the buttons go 4 seconds after the last key, and any key brings them back                                                                                              | The picture is the point                                                                                                         | -                                                                                        |
| The TV loads the stage (52 KB) with the first song that needs it                                                                                                                      | A party of YouTube links never pays for it                                                                                       | -                                                                                        |
| Songs stay in the TV's memory, 96 MB at most, the sung ones going first. A song over 90 MB is refused                                                                                 | A Philips TV allowed 16 MB of storage, the C2 100 MB. A 4-minute song is 6 MB                                                    | A TV that runs out of memory                                                             |
| Phone to TV is direct, with Cloudflare's address server and no relay                                                                                                                  | The rule in device-sync.md. Our privacy text already names Cloudflare, so no second company learns anything                      | -                                                                                        |
| A phone says which songs it can send, so a song is here, on its way, or missing. Three tries, then again with the next singer or on "Try again"                                       | With two tabs open, one of them saying "I don't have it" would have dropped a good song                                          | -                                                                                        |
| The party page reads the app's database without the app's own code, read-only, at whatever version it finds                                                                           | That code migrates and seeds what it opens, and weighs 150 KB. A guest who never used the app gets no empty database             | A schema change to the four tables it reads. Its test runs against the app's real schema |
| Everything the party serves is under `/party/`, with `/tv`, `/P/…` and `/H/…` as its only other addresses                                                                             | So it can share an address with the app                                                                                          | -                                                                                        |
| The app's offline worker leaves those addresses alone                                                                                                                                 | It answers every page of its site from its cache, so a guest who has the app would have scanned the code and got the app         | -                                                                                        |
| Limits: 10 new parties and 120 joins a minute per address, 30 guests, 3 waiting songs each, 40 in the queue, 40 messages in 10 seconds per screen                                     | A flat full of phones shares one address. The rest is well above a real party                                                    | Real numbers after launch                                                                |
| Terms and privacy are the party's own two pages, on top of the site's documents                                                                                                       | The party stores less and differently, and YouTube wants its links in there                                                      | A lawyer                                                                                 |
| YouTube titles are only cut to fit, never cleaned up                                                                                                                                  | Their rules forbid altering them                                                                                                 | -                                                                                        |
| On TV engines that space Inter wrongly (Chromium 68), the TV's own typeface is used                                                                                                   | Letters overlapped                                                                                                               | -                                                                                        |
| The singer's phone sends the pitch to the TV and nothing else                                                                                                                         | A voice is personal. And it could not come out of the TV anyway: a fifth of a second late, it throws a singer off                | -                                                                                        |
| The score is the share of notes hit. A semitone either way counts, in any octave, and half the note is enough. Notes under a quarter of a second don't count                          | On our three songs made-up voices got: very good 99 to 100%, good 88 to 93%, shaky 53 to 61%, far off 25 to 27%, talking 3 to 5% | Real singers at a real party                                                             |
| Songs in Drive are looked up when a guest opens the MercuryPitch tab, not when they join                                                                                              | Most guests paste a link. Nobody's account is asked for anything until they go looking for their songs                           | -                                                                                        |
| A song from Drive is read in parts: its backing track, words and notes. It isn't saved on the phone                                                                                   | The voice is as large again, and the TV has no use for it. Restoring a library is the app's job                                  | -                                                                                        |
| The TV works out the room's delay from the singing, up to 0.7 seconds. Nobody calibrates anything                                                                                     | A TV, a soundbar and a phone add up to a different delay in every living room                                                    | Scores that come out too low on one setup                                                |
| A percentage, no grades                                                                                                                                                               | Karaoke Night gives S to D. Nobody wants a D in front of friends                                                                 | -                                                                                        |
| The score fills the orb of our mark, for seven seconds. OK moves on                                                                                                                   | It is the moment of the evening worth a screen of its own, and the orb is ours                                                   | Evenings that feel slow between songs                                                    |
| The microphone opens on a tap, for one song, and closes by itself                                                                                                                     | A phone must never listen because of a queue                                                                                     | -                                                                                        |
| The same song sung by two people stays in the list twice                                                                                                                              | It vanished for the first of them, score and all                                                                                 | -                                                                                        |
| No compatibility code for parties stored by an older build                                                                                                                            | Nothing is deployed and a party lives six hours                                                                                  | The first deploy                                                                         |

## What to try on the TVs

On the PC all of this works. These are the things only a real TV can answer, in the order that saves the most time. `/party/check?debug=1` and `/tv?debug=1` are for testing only.

| #   | Do                                                                                                                                                              | What should happen                                                                                                                                                                                                                    |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | On each TV open `/party/check?debug=1` and press OK                                                                                                             | "Sound from the web", "Sound from memory" and "Direct connection" all say "works". If one doesn't, songs from phones won't play on that TV, and the page says which part failed                                                       |
| 2   | Open `/tv?debug=1`, scan the code, add an example song, press OK                                                                                                | The browser's bars go. The intro calls your name. The Zen stage fills the screen, three dots count you in, and the words light up in time with the voice                                                                              |
| 3   | Leave the remote alone, then press ↑                                                                                                                            | The buttons go after 4 seconds. ↑ brings the queue beside the stage, ↑ again the full screen. In full screen, Back shows the queue instead of leaving the page                                                                        |
| 4   | Queue a YouTube link, one of our songs, another link                                                                                                            | Each starts with sound, one after the other                                                                                                                                                                                           |
| 5   | On the phone: MercuryPitch, "Your own song file", an `.mpsong` from Drive                                                                                       | "Sending to the TV" with a percentage, then it plays with its words and lane. Reload the TV page in the middle: it fetches the song again                                                                                             |
| 6   | Let one of our songs play to the end without touching anything                                                                                                  | No screensaver. If one appears, try again with `/tv?awake=2`                                                                                                                                                                          |
| 7   | Skip two songs, then look at Played on the phone                                                                                                                | The newest first. "Sing again" puts one back in the queue                                                                                                                                                                             |
| 8   | On an `https://` address (the app's dev server passes the party on): while your own song is on, tap "Sing into this phone" and sing with the phone in your hand | "Mic on" with a moving bar. A line follows your voice on the lane, and a percentage appears by your name. After the song an orb fills up to your score. If a good singer scores low, the player log says how far behind the voice was |
| 9   | As host, open a row in the queue and move the song up                                                                                                           | The TV's list follows at once                                                                                                                                                                                                         |
| 10  | Samsung: press the arrow keys                                                                                                                                   | Either they work as on the LG, or they move the pointer and the buttons do it all. The player log on the host's phone shows which                                                                                                     |
| 11  | In the lobby press ↓                                                                                                                                            | The host's code, and back by itself                                                                                                                                                                                                   |
| 12  | End the party from the phone                                                                                                                                    | "Good night" with the set list on both                                                                                                                                                                                                |

## Before a public launch

These block a launch. Each is small.

1. **Terms and a privacy policy.** Drafted: `/party/terms` and `/party/privacy`, linked from the name screen and the TV's lobby. They need maff's approval, the promise to delete within seven days of a request included.
2. **The spike's logging behind a flag.** Done: only with `?debug=1`.
3. **A short address for the TV.** Open: maff decides. On the app's own domain (`mercurypitch.com/tv`), guests' songs from the app show up by themselves. On any other, they pick a song file.
   - If it is the app's domain, the offline worker's new rule must reach people's phones first, so it goes out in an app release before the party does.
4. **Rate limits.** Done. Codes are 8 characters from 32 symbols, so guessing one isn't practical.
5. **A source link.** Done, on the phone page.
6. **Deployment.** Open. The party worker deploys on its own (Cloudflare Workers and Durable Objects). First a dev deploy, both TVs tested against it, then production. HTTPS also brings Paste in one tap, the wake lock and the microphone. Set the worker's `APP_API` to the app's server of the same environment, or guests' songs in Drive stay out. Free-tier limits and costs at 10k and 1M users are in the 17 Dec report: [Karaoke party mode on TVs](karaoke-party-tv-research.md).
7. **CI.** Done: the PR gate runs the party's types, tests and page build.

## YouTube rules that shape the product

From the report. These hold for the browser version and any store app.

| Rule                                           | Status                                                                                                                                                      |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Nothing drawn over the player                  | Done: the pills have their own row. Only our own stage has them in the picture                                                                              |
| No part of the player hidden, corners included | Done on 19 Dec                                                                                                                                              |
| No play while nobody can see it                | Done on 19 Dec: a hidden TV page pauses the party                                                                                                           |
| HTTPS Referer on every embed                   | Done for browsers. Store apps must set it in their WebView                                                                                                  |
| No paying for YouTube                          | Supporters may buy MercuryPitch's own tools: themes, host tools, rotation rules, microphone pitch feedback. Never bigger queues, priority play or "ad-free" |
| Personal use only                              | No bar, venue or "KJ mode" marketing                                                                                                                        |
| No "YouTube" in the app's name                 | "Works with YouTube" wording is fine                                                                                                                        |
| Search                                         | 100 calls a day for the whole product until YouTube audits the app. Links stay the launch path                                                              |

YouTube made TV queueing a Premium feature on 16 Dec 2026, so the pitch should lead with what YouTube doesn't do: the fair rotation, the phones and the QR codes.

## TV apps

- **Android TV:** a thin app around the hosted TV page in a WebView that sends the Referer, with a TV launcher entry and remote focus. With Google Play's billing rules, the simplest path is selling perks on the web only.
- **LG webOS:** a hosted web app that loads the TV page, because pages served from `file://` can't embed YouTube. The Magic Remote pointer must not trigger anything just by hovering over the player. The TV page only acts on a click, so it passes.
- **Samsung:** no store app for now (maff, 19 Dec): Android TV and webOS come first. The browser version works.
- **Samsung browser tips** for the how-to guide: the browser setting that auto-hides its toolbar gives the page the whole screen. maff found that the remote's arrow keys move the browser's pointer instead of working the page. The pills cover that. The TV log now records keys, pointer moves and clicks, so one test session will show whether the arrows ever reach the page.

## After launch, in order

1. **Sing it with MercuryPitch.** When YouTube won't play a song here, offer the guest the MercuryPitch way: separate the song on their phone and send it to the TV. The next-steps document ranks this first and has the details.
2. **Search,** after the YouTube audit. Adding "karaoke" to a query should be a visible chip, and results should ask for embeddable videos only.
3. **Scoring over YouTube.** Our own songs have it. For a YouTube video, ask YouTube first whether a pitch lane beside the player, timed to it, counts as building on the player.
4. **Older TV engines.** The TV page already avoids CSS that Chromium 53 lacks. Test an older TV when one turns up.

## How-to guide (draft copy)

**Karaoke night on your TV, songs from everyone's phone**

1. On the TV, open the web browser and go to **mercurypitch.com/tv** (address to be decided). On a Samsung TV, turn on the browser setting that hides its toolbar, so the stage fills the screen.
2. Scan the code with your phone and type your name. The first phone in runs the party.
3. Friends scan the same code, or type the party code under it.
4. Everyone adds songs. Paste a YouTube link: the song's name plus "karaoke" finds versions with the words on screen. Or open MercuryPitch: our example songs, and your own.
5. Press OK on the remote to start the first song. OK pauses, → twice skips, ↑ switches between the queue and the whole screen. The host's phone does the same, and moves songs up and down the queue.

When the queue runs out, the TV offers the last song again. Press OK, or add another.

## Demo video (30 to 40 seconds)

**Music:** maff's own song, uploaded to maff's channel as a separate karaoke version (backing track plus lyrics). Before the song is registered with a distributor's Content ID, put the channel on its allowlist, or Content ID will claim the demo. Every title visible in the queue should be maff's own songs or public-domain songs too, since the queue rail is in shot.

| Time       | Picture                                                   | On-screen text                             |
| ---------- | --------------------------------------------------------- | ------------------------------------------ |
| 0 to 3 s   | The TV's lobby with its code                              | Your TV is the stage                       |
| 3 to 8 s   | A phone scans it, a name appears on the TV                | First in runs the party                    |
| 8 to 15 s  | Two friends scan and add songs. The queue fills on the TV | Everyone adds songs                        |
| 15 to 25 s | maff's own song on the Zen stage. People sing             | Fair turns, so nobody sings three in a row |
| 25 to 31 s | The host moves a song up. Skip on the TV                  | Run it from your phone                     |
| 31 to 38 s | End card with the address                                 | Free and open source                       |

Film the real app on the LG C2 with screen recordings of the phones. A recording of the real app showing maff's own video should count as promoting the app, which needs no approval from YouTube. Paid ads that show YouTube's player go through YouTube's brand request form first.

## Making karaoke videos for YouTube

- **Someone else's song:** a sync licence from every publisher or author, lyrics included. No society sells it. HDS ZAMP's mandate leaves sync with the author, and ZAMP brokers it one song at a time: zamp@hds.hr, 01 6387 000. Content ID tolerating a cover is not a licence.
- **maff's own songs:** fine once four things are checked: the distributor's Content ID allowlist, any publishing or label deal, written consent from co-writers, and how ZAMP treats a member's monetized channel. Upload first, allowlist the channel, then register the songs with the distributor.
- **Public domain:** two calendars. US: published in 1930 or earlier. EU: every author died in 1955 or earlier. Both move on 1 Jan 2027. Safe: Happy Birthday, Jingle Bells, Daisy Bell, Auld Lang Syne. Traps: 'O sole mio' (EU protection to 2042), Take Me Out to the Ball Game (EU to the end of 2029).

## Open questions and who answers them

| Question                                                                                                    | Who                       |
| ----------------------------------------------------------------------------------------------------------- | ------------------------- |
| Brokering sync for local covers. Whether a member's monetized channel needs ZAMP's licence                  | HDS ZAMP                  |
| Content ID allowlisting for maff's channel                                                                  | The distributor           |
| Paid ads showing the player. Perks based on guest caps. Whether a pitch lane timed to the player is allowed | YouTube                   |
| Whether perks bought on the web may work in store apps                                                      | Google Play and LG review |
| Whether the channel counts as commercial under EU art. 17(2). Release wording for filming guests            | A Croatian lawyer         |

## Decisions for maff

1. The TV address. The app's own domain makes "songs on this phone" work, which speaks for it.
2. When the party worker gets a dev deploy.
3. Approval of the terms and privacy drafts.
4. Which of maff's songs to use in the demo.
