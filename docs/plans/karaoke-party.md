# Karaoke party: master plan

19 Dec 2026. Branch `feat/karaoke-party-mwe` at `3bd815da1`. This builds on two earlier documents:

- [Karaoke party next steps](karaoke-party-next-steps.md) (19 Dec, morning): Karaoke Night tie-in, native TV apps, the impact and effort ranking.
- [Karaoke party licensing and publishing](karaoke-party-licensing.md) (19 Dec, evening): the research report behind every licence and YouTube point below, with sources.

## Where it stands

The party works end to end in two TV browsers that maff tested on 19 Dec: an LG C2 (webOS) and a Samsung Tizen TV.

- The TV shows two QR codes: one makes you the host, the other lets guests in.
- Guests paste YouTube links. The queue runs in fair rounds, so a newcomer sings before anyone's third song.
- The TV has pills under the video: Pause/Play, Skip (press twice), Full screen. The remote's keys and a TV pointer both work them.
- The host's phone pauses, skips, removes songs, moves a song to play next, and ends the party.
- A video whose owner blocks embedding (YouTube error 150) is skipped, and the TV says why.

Added on 19 Dec, evening:

- **The last song is never a dead end.** Skipping the only song used to drop the TV back to its join screen with nothing to press. Every song that leaves the stage now goes to a Played list (newest first, 20 songs).
  - The TV's empty stage shows a "Sing again" pill with the song's title. OK or a click puts it back on stage.
  - Phones show the Played list. The host can bring back any song, a guest their own.
- **The host reorders the queue** with up and down buttons on each row. The host's order holds when new songs arrive. "Play next" still jumps a song to the front.
- **Two YouTube rules met:** the TV pauses the party when its page is hidden, and the player's corners are no longer rounded off.

## Before a public launch

These block a launch. Each is small.

1. **Terms and a privacy policy.** YouTube requires both, with a link to YouTube's Terms of Service and Google's Privacy Policy. They must say what the app stores (a party code, guest names, the queue) and when it goes (1 minute after the party ends, or after 6 idle hours, as the worker already does). Hosts and guests should see them before adding a song.
2. **The spike's logging goes behind a flag.** The TV currently reports its player state every 2 seconds, plus every key, pointer move and click, to the host's log panel. That stays for testing as `?debug=1`, and goes away otherwise.
3. **A short address for the TV.** Typing on a TV remote is slow, so the TV page needs something like `mercurypitch.com/tv`. maff decides the domain.
4. **Rate limits.** Party creation per IP address, link lookups per guest and socket messages per second. Codes are 8 characters from 32 symbols, so guessing a party code isn't practical.
5. **A source link.** The code is AGPL, which asks a network service to offer its source. A "Source code" link on the phone page covers it.
6. **Deployment.** The party worker deploys on its own (Cloudflare Workers and Durable Objects). First a dev deploy, both TVs tested against it, then production. Free-tier limits and costs at 10k and 1M users are in the 17 Dec report: [Karaoke party mode on TVs](karaoke-party-tv-research.md).
7. **CI.** No workflow runs the party tests (`pnpm test:party`) yet. Add them.

## YouTube rules that shape the product

From the report. These hold for the browser version and any store app.

| Rule                                           | Status                                                                                                                                                      |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Nothing drawn over the player                  | Done: the pills have their own row                                                                                                                          |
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
3. **Microphones and scoring.** Safe on MercuryPitch's own tracks. Over a YouTube video, ask YouTube first whether a pitch lane beside the player, timed to it, counts as building on the player.
4. **Older TV engines.** The TV page already avoids CSS that Chromium 53 lacks. Test an older TV when one turns up.

## How-to guide (draft copy)

**Karaoke night on your TV, songs from everyone's phone**

1. On the TV, open the web browser and go to **mercurypitch.com/tv** (address to be decided). On a Samsung TV, turn on the browser setting that hides its toolbar, so the stage fills the screen.
2. Scan the host code with your phone. You run the party from there.
3. Friends scan the other code, or type the party code shown on the TV.
4. Everyone pastes YouTube links. Tip: search YouTube for the song name plus "karaoke" to find versions with lyrics on screen.
5. Press OK on the remote to start the first song. The buttons under the video pause, skip and fill the screen. The host's phone does the same, and moves songs up and down the queue.

When the queue runs out, the TV offers the last song again. Press OK, or add another.

## Demo video (30 to 40 seconds)

**Music:** maff's own song, uploaded to maff's channel as a separate karaoke version (backing track plus lyrics). Before the song is registered with a distributor's Content ID, put the channel on its allowlist, or Content ID will claim the demo. Every title visible in the queue should be maff's own songs or public-domain songs too, since the queue rail is in shot.

| Time       | Picture                                                     | On-screen text                             |
| ---------- | ----------------------------------------------------------- | ------------------------------------------ |
| 0 to 3 s   | The TV's join screen, two QR codes                          | Your TV is the stage                       |
| 3 to 8 s   | A phone scans the host code                                 | You're the host                            |
| 8 to 15 s  | Two friends scan and paste links. The queue fills on the TV | Everyone adds songs                        |
| 15 to 25 s | maff's karaoke video plays. People sing                     | Fair turns, so nobody sings three in a row |
| 25 to 31 s | The host moves a song up. Skip on the TV                    | Run it from your phone                     |
| 31 to 38 s | End card with the address                                   | Free and open source                       |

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

1. The TV address and domain.
2. Whether I draft the terms and privacy pages next.
3. When the party worker gets a dev deploy.
4. Which of maff's songs to upload as the demo's karaoke version.
