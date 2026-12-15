# MercuryPitch Privacy Notice for the 1.0 apps (draft)

Made on 15 Dec 2026 from the notice published at about.mercurypitch.com/privacy/ ("Last updated: December 3,
2026"), with what the iOS and Android apps need added. Everything else is the published text, word for word.
The reasons and code references for each change are in `drafts/privacy.md`, section 3 (N1 to N11), on the
branch `feat/lead-notes`.

**Before it is published, four things must be true:**

1. Section 4, "You can turn these counts off in the app: in Settings, under Privacy, switch off Share
   anonymous counts." True from the first build with the usage-counts switch (its pull request is being
   finalized now).
2. Section 3, "We delete the uploaded song and the stems from that storage within a day", and the "1 day" row
   in section 11. True only once the lifecycle rule is set on both R2 buckets in production.
3. Section 7, "When you delete your account, we ask RevenueCat to delete that record." True only once both
   RevenueCat secrets are set in production.
4. Section 12, "You can delete your whole account in Settings". Already true for a signed-in account; true for
   a guest from the first build with the guest-delete change (in review now). No new words needed.

Also replace `[publish date]` in two places: under the title, and in section 14.

**What changed, by section:**

- 3: the song's file name goes to RunPod, the app downloads stems too, and uploads are deleted within a day.
- 4: the apps' usage counts and the switch that turns them off; the apps in the storage table, plus the
  switch's own key.
- 5: the apps make the anonymous account when they first offer an account or Cloud; names from Apple and
  Google; how long a signed-in device stays listed.
- 6: exercise and Ear Lab results kept with the account; what a report and a block keep.
- 7: RevenueCat's record of purchases, and deleting it.
- 9: a song's file name can be in the server logs.
- 10: when lyrics are looked up, and what LRCLIB gets.
- 11: two new rows (songs sent for separation, database backups) and two updated ones (signed-in devices,
  account data).
- 14: the change note.

---

## Privacy Notice

Last updated: [publish date]

This notice covers the MercuryPitch app at mercurypitch.com, the iOS and Android apps, and this site, about.mercurypitch.com. It says what we collect and why, which services handle it, how long we keep it and what you can ask us to do. We don’t sell your personal data.

### 1. Who we are

MercuryPitch is run by Irchiinnuss, a sole trader (obrt) registered in Croatia. We decide how your data is used, which makes us the controller under the EU’s General Data Protection Regulation (GDPR).

For anything about your data, use the [contact form](/contact/?topic=privacy) and pick the Privacy topic, or write to us by email or post at the details below.

OperatorIrchiinnuss, Obrt za usluge i proizvodnju, vl. Tibor Milić

AddressUlica Matije Gupca 18

10290 Zaprešić

Croatia

Trade register no. (MBO)99328968

RegisterObrtni registar (e-Obrt), Ministarstvo gospodarstva RH

VATHR95768120848

Email [contact form](/contact/)

### 2. What stays on your device

Pitch detection, scoring and voice analysis run in your browser or in the app. When you practice, your microphone audio isn’t sent to us, and your recorded takes stay on your device. The songs and stems in your library stay there too, unless you use one of the features in the next section.

### 3. When audio leaves your device

Only when you use one of these:

**Jam.** Jam sends your live voice or instrument, and your camera if you turn it on, to the other people in the room. To connect directly, the devices in a room exchange their network (IP) addresses. If they can’t connect directly, the connection passes through a relay run by Cloudflare. We don’t record Jam.

**Cloud separation.** When you separate a song on our servers, with credits or with the songs in the iOS and Android apps, the song you choose is uploaded to RunPod with its file name, and RunPod makes the stems you asked for. Large songs pass through our storage at Cloudflare (R2) on the way, and RunPod saves the stems there for your browser or the app to download. We delete the uploaded song and the stems from that storage within a day. We don’t use your audio to train models, and we don’t sell it or share it with anyone for their own use. Separation on your device uploads nothing.

**Sync and backup.** Sync sends songs straight from one of your devices to another, never through a relay. Google Drive backup saves them in your own Drive, straight from your browser. For that, we keep an encrypted Google token that only reaches the files the app created in your Drive.

Legal basis: our contract with you, the [Terms](/terms/) (GDPR Art. 6(1)(b)).

### 4. Cookies and browser storage

#### Google Analytics and Google Ads

On mercurypitch.com and about.mercurypitch.com we use Google Analytics and Google Ads to see how the sites are used and whether our ads work. Our Analytics account is linked to Google Ads, so the data also helps Google measure and personalize our ads. Where you are decides whether we ask you first, as the next paragraphs explain.

In the EEA, the UK and Switzerland, Google sets cookies only after you press Accept. Before you choose, Google’s tags still send Google basic signals without cookies, such as the page address, browser details and your IP address. Google uses them to estimate visits and conversions. Everywhere else, Google’s cookies are on unless you decline.

Google’s cookies have names starting with _ga (Analytics) and _gcl (Ads). Google sets them for mercurypitch.com and its subdomains, so both sites share them. Google sets how long they last; the longest, _ga, lasts up to two years. Google keeps Analytics event data for 2 months and user data for 14 months.

For Analytics, Google is our processor: it handles the data for us under its data processing terms. For Google Ads, Google decides how it uses the data, as a separate controller under its own terms. Google explains what it does with this data in [How Google uses information from sites or apps that use its services](https://policies.google.com/technologies/partner-sites).

To change your choice, use Cookie settings at the bottom of any page on this site, or open Settings › About in the app. Each site remembers its own choice. Declining on this site also deletes Google’s cookies, including those the app shares. The app may set them again unless you decline there too. If you decline after accepting, Google stops using cookies on that site from then on.

Legal basis: in the EEA, the UK and Switzerland, your consent (Art. 6(1)(a)), which you can withdraw at any time in Cookie settings. Elsewhere, and for the signals sent before you choose, our legitimate interest in counting visits and measuring our ads (Art. 6(1)(f)). You can object at any time with Decline in Cookie settings.

#### Our own visit counter

To see how far visitors get in the Voice Mirror, Glass, Karaoke Night and the app, your browser keeps a random ID on mercurypitch.com. If you arrived from an ad or a tagged link, it also keeps the ad click ID, the campaign tags and the page you came from. Each step sends these to our server. They aren’t linked to your account. The Voice Mirror also sends the numbers it measured (your lowest and highest notes, range, accuracy and steadiness), never the audio. If you answer Merc’s questions (section 6), the steps also say which options you picked, never what you typed. We delete the ad click ID after 90 days and the rest after 13 months.

The counter sends the random ID, the ad details and the Voice Mirror’s numbers only to our server. The name of each step also goes to Google Analytics, under the rules above, so for Merc’s questions Google sees which options you picked too.

The iOS and Android apps count steps the same way. They keep the random ID on your phone and send our server the name of each step, such as opening the app, the first run, the rooms you open, a finished exercise, the offer for Mercury Pitch Cloud and how a purchase ended, and song imports. A step’s name can say which button you chose, or which of four bands your first sung line fell in. It carries no score and no audio. The apps send no ad details, and nothing from them goes to Google Analytics or Google Ads. You can turn these counts off in the app: in Settings, under Privacy, switch off Share anonymous counts.

Legal basis: our legitimate interest in knowing which pages and campaigns bring people who practice (Art. 6(1)(f)). You can object at any time by writing to us. Clearing the site’s data in your browser also starts you over with a new ID.

#### The lesson pages

The lessons at mercurypitch.com/learn send our server two kinds of record. Each time you open a lesson, it sends the lesson’s number and whether this is your first, second or a later visit. The first time you answer a quiz question in a visit, it sends the question, the lesson it was asked in, whether your first try was right, how many options it had and which visit it came in. Both also say whether you accepted cookies or were never asked. The sung and tapped exercises and the ear games send nothing.

These records carry no ID of yours: every lesson reader sends the same one. Our database keeps the day each record arrived and the numbers above, with no IP address, no time of day and no device ID. The requests still pass through Cloudflare, whose server logs keep your IP address and the time for 7 days (section 9), and our database’s point-in-time recovery can show the minute a record was added for up to 30 days. The records go only to our server, and we delete them after 13 months.

If you declined cookies in the app, the lesson pages send nothing. In the EEA, the UK and Switzerland they send only after you press Accept in the app; the page checks where you are by your device’s time zone, and our server checks again by the country your connection comes from. Everywhere else they send unless you decline. When a visit is sent, your browser also counts it, up to three per lesson, in fyp-views.

Legal basis: in the EEA, the UK and Switzerland, your consent (Art. 6(1)(a)), which you can withdraw at any time by declining in the app’s Settings › About. Elsewhere, our legitimate interest in knowing whether the lessons teach (Art. 6(1)(f)). You can object at any time the same way.

#### Cloudflare Web Analytics

Cloudflare, which hosts both sites, adds its Web Analytics script to our pages. It counts page views and measures how fast pages load, from timings your browser keeps for every page. It sets no cookies and stores nothing in your browser. Cloudflare shows us totals: which pages were opened, which sites sent visitors, and visitors’ countries, device types, browsers and operating systems. It leaves out anything after a question mark in a page address, and Cloudflare says it does not use your IP address or browser details to single you out. Cookie settings don’t turn it on or off, because it uses no cookies.

Legal basis: our legitimate interest in knowing which pages people read and keeping them fast (Art. 6(1)(f)). You can object at any time by writing to us.

#### What your browser keeps

Besides Google’s cookies, your browser keeps these for us:

| Name | What it holds | Where |
| --- | --- | --- |
| mp.consent.v1 | Your cookie choice and when you made it | Both sites |
| mirror.clientId.v1, mp.analytics.clientId.v1 | The visit counter’s random ID, kept under two names | mercurypitch.com and the apps |
| mp.usageCounts.v1 | Whether you turned the usage counts off | the apps |
| mirror.acquisition.v1 | The ad click ID, campaign tags and the page you came from | mercurypitch.com |
| mp:userId, mp:deviceSecret, mp:authToken | Your account ID, a secret that ties this device to its anonymous account, and your sign-in token | mercurypitch.com and the apps |
| mp.pendingPurchase.v1 | The amount of a purchase in progress, so Analytics can count it when you come back from Stripe. Gone when you close the tab | mercurypitch.com |
| mp.internal.v1 | Marks our own browsers, so our visits stay out of Analytics. We only set it on our own devices | Both sites |
| pitchperfect_plan_v1, mp.plan.text.v1, mp.plan.opened.v1 | Your answers to Merc’s questions, the words you typed for Something else or Another app, and which of your plan’s stops you’ve opened | mercurypitch.com |
| Names starting fyp- | The lesson pages’ own: the lessons you’ve done, how far you got in each, your quiz answers, choices such as the voice, and your visits to each lesson, up to three | mercurypitch.com |
| Your library | Your songs, stems, takes and settings | mercurypitch.com and the apps |

### 5. Your account and sign-in

You can use most of MercuryPitch without an account. When you first save something, we create an anonymous account tied to a random ID on your device. The iOS and Android apps also create it when they first offer you an account or Mercury Pitch Cloud. If you sign up, we keep your email address and your sign-in methods: a password (stored hashed, so nobody can read it), Google, Apple, passkeys or two-step codes. For Google and Apple we keep the account ID they send us, and for Apple also a token it issues. If Google or Apple sends your name, we use it as your singer name until you choose another. Other singers see it only if you agree to be named on boards, or share something. For Google we also keep the address of your profile picture. For a passkey we keep its public key, a label for the device you made it on, taken from your browser, and when you added it and last used it. We also keep the dates you signed up, last signed in and were last active.

We keep a list of the devices you’re signed in on, with the browser, IP address and dates, so you can see them and sign them out. A device leaves the list when you sign it out, or 31 days after it last renewed its sign-in. A device you keep using renews for up to six months.

Legal basis: our contract with you (Art. 6(1)(b)). We keep your account until you delete it.

### 6. Voiceprints, history and community

While your device holds an account, signed in or anonymous, your voiceprints, practice history, exercise results, Ear Lab results and levels, settings, survey answers and library list (song titles, lengths and sizes, never the audio) are stored with it, so they follow you to another device. A voiceprint is a summary of your voice, such as your range, voice type and the singer it matches most closely. It isn’t a recording.

In the app, our mascot Merc can ask you four questions to make you a plan: what you want to practice, what you’re working toward, what gets in the way and what you’ve tried before. You can skip any of them. Your picks are kept with your settings, so your plan follows you to another device. Two options let you type a few words, Something else and Another app. What you type stays on your device unless you’ve signed up. Once you have, your picks and those words are saved once with your account as a survey response. We use your answers to make your plan, and we read everyone’s answers together to see what people who practice with us need.

Profiles, leaderboards, leagues, follows, shared melodies and shared sessions are public only when you use them. If content is reported or an account is suspended, we keep a record of it. A report holds what was reported, the reason, your note if you add one, and your account ID. We get an email about it. If you block a singer, we keep that, so each of you stays hidden from the other.

Voice analysis gives you feedback on your singing. It doesn’t make decisions about you that have legal or similarly significant effects.

Legal basis: our contract with you. For reading everyone’s survey answers together, our legitimate interest in building what people who practice need (Art. 6(1)(f)); you can object at any time by writing to us. For moderation, our legitimate interest in keeping the community safe, and our duties under the EU Digital Services Act. We keep all of this until you delete your account.

### 7. Payments and credits

Stripe processes card payments for credits and donations, and we never see your full card number. We keep your purchases, donations, credit balance, supporter status, launch-offer rewards and the promo codes you used. To stop one email address claiming the same promo twice, we keep a one-way code made from the address, even after you delete your account, until 30 days after that promo ends. At checkout we keep a record that you asked for your credits straight away. If you cancel a purchase, we keep your cancellation: the name and email you give, the purchase, the refund, and when we received it. The free song each month in the iOS and Android apps keeps a one-way code made from your email address until that month ends, so one address gets one free song a month. In the iOS and Android apps, purchases go through Apple or Google, and RevenueCat tells us about subscriptions. RevenueCat keeps a record of your purchases under your account’s random ID. We send it no name and no email address. When you delete your account, we ask RevenueCat to delete that record. If it does not confirm, we get an email with that ID so we can finish by hand.

Legal basis: our contract with you; our duties under accounting and tax law, for the payment records Stripe keeps (Art. 6(1)(c)); and our legitimate interest in stopping repeat promo claims.

### 8. Emails

Resend sends our emails: sign-in codes, confirmations, receipts and, if you ask for it, the newsletter. It keeps a record of each message and whether it was delivered. Messages you send through the contact form reach our mailbox at Proton Mail.

The newsletter is off unless you ask for it, with the form on this site or the product-updates checkbox in the app under Settings › Account. Every newsletter has a one-click unsubscribe link that works without signing in. We keep a record of when you opted in and out, because it shows the choice was yours.

Legal basis: our contract with you for account mail and receipts; your consent for the newsletter; our legitimate interest in answering your messages; and our legal duty to keep complaints for at least a year (Croatian Consumer Protection Act, Art. 10).

### 9. Security and logs

To stop abuse, our servers note IP addresses for short periods. We delete rate-limit records after two days. Cloudflare keeps our server logs for 7 days; they record requests, and can include your IP address, in Jam your display name, and the file name of a song you send for separation. A Cloudflare check (Turnstile) runs on sign-up, sign-in, password reset and this site’s contact and newsletter forms to keep bots out.

Legal basis: our legitimate interest in keeping MercuryPitch secure and working (Art. 6(1)(f)).

### 10. Services we use

| Service | What for | Where |
| --- | --- | --- |
| Cloudflare | Hosting both sites and the app’s servers, our database and file storage, server logs, Web Analytics (section 4), the Turnstile check, and Jam’s connections and relay | Worldwide network; a US company |
| Google | Analytics and Ads (section 4), Google sign-in, Drive backup in your own Drive, and the font in our emails | A US company |
| Stripe | Card payments for credits and donations | Stripe’s Irish company, part of a US group |
| Apple and Google Play | Purchases in the iOS and Android apps, and Sign in with Apple | US companies |
| RevenueCat | Tells us about subscriptions in the iOS and Android apps | A US company |
| Resend | Sends our emails and keeps the newsletter list | Sends from Ireland (EU); a US company |
| Proton Mail | Our mailbox | Switzerland, which the EU recognizes as protecting data adequately |
| RunPod | Cloud separation | Data centers in the US, Canada, the EEA, Japan, India and Australia; a US company |

Some features load files from other services, which see your IP address: piano samples from jsDelivr, a note-detection model from GitHub, speech models from Hugging Face (voice control and lyric timing), and lyrics from LRCLIB when a song has no lyrics, or when you search. We send LRCLIB the song title and artist, or what you type in the search. For a song of your own, the app reads the title and artist from the file name. Badge images from PeerPush and Product Hunt in the app load from those sites.

Apple, Cloudflare, Google, RevenueCat, Resend and RunPod are US companies, and Stripe belongs to a US group, so your data may be processed in the US. Cloudflare, Google, Resend and Stripe’s US company are certified under the EU-US Data Privacy Framework, which the EU recognizes as protecting data adequately. RevenueCat’s data processing terms, which are part of our contract with it, include the EU’s standard contractual clauses ( [revenuecat.com/dpa](https://www.revenuecat.com/dpa)). Apple handles App Store purchases and Sign in with Apple itself, and its privacy policy says its transfers of data from the EEA, the UK and Switzerland use standard contractual clauses.

Legal basis: as in the section each service belongs to. For the files your browser loads, our legitimate interest in delivering the feature you opened (Art. 6(1)(f)).

### 11. How long we keep things

| What | How long |
| --- | --- |
| The ad click ID from an ad visit | 90 days |
| Visit counter records: the random ID, steps, the Voice Mirror’s numbers, campaign tags and the page you came from | 13 months |
| Lesson page records: each visit and each first answer, without an ID of yours | 13 months |
| IP addresses in rate limits | 2 days |
| Signed-in devices: browser, IP address and dates | Until you sign the device out, or 31 days after it last renewed its sign-in |
| Server logs at Cloudflare | 7 days |
| Google Analytics data | 2 months for event data, 14 months for user data |
| Share links you create | 60 days |
| Songs you send for separation, and their stems, in our storage | 1 day |
| Your account, voiceprints, history, exercise and Ear Lab results, library list, settings and survey answers | Until you delete your account |
| Purchases, donations, credits and cancellations | Until you delete your account. Stripe keeps its own record of each payment and refund, which we use for our accounts |
| Database backups | 30 days, and one copy replaced at each release |
| One-way codes that stop repeat promo claims | 30 days after the promo ends |
| One-way codes for the month’s free song | Until the end of that month |
| Your newsletter subscription | Until you unsubscribe |
| Messages you send us | As long as we need them to answer you; complaints for at least a year |
| Jam audio and video | Not stored |
| Your cookie choice and the lesson pages’ fyp- keys, in your browser | Until you clear the site’s data |

### 12. Your rights

You can ask for a copy of your data, ask us to correct it, delete it or limit how we use it, and object to uses based on our legitimate interests. You can also ask for the data you gave us in a format you can take elsewhere. Where we rely on your consent, you can withdraw it at any time; that doesn’t change what we did before.

You can delete your whole account in Settings or at [mercurypitch.com/delete-account](https://mercurypitch.com/delete-account). For anything else, use the [contact form](/contact/?topic=privacy) or the details in section 1. We answer within a month.

If you think we got something wrong, you can complain to AZOP, the Croatian data protection agency ( [azop.hr](https://azop.hr/)), or to the data protection authority where you live or work.

You don’t have to give us any personal data to practice. You need an email address only for an account you sign in to, and card details, given to Stripe, only to buy credits or donate.

### 13. Children

You must be at least 13, or older if your country sets a higher age for digital consent, to use MercuryPitch. If you’re under 18, use it only with a parent’s or guardian’s permission. If you think a child has given us personal data without that permission, contact us and we’ll delete it.

### 14. Changes

When we change this notice, we update the date at the top and note the change here.

**[publish date].** Added what the iOS and Android apps send and keep: usage counts and the switch that turns them off, names from Apple and Google, exercise and Ear Lab results, and RevenueCat’s record of purchases. Said when lyrics are looked up, and how long uploads and the list of signed-in devices are kept (sections 3 to 7 and 9 to 11).

**December 3, 2026.** Added what the lesson pages send and keep: each visit and each quiz question’s first answer, without an ID of yours (sections 4 and 11).

**October 25, 2026.** Added Merc’s four questions: what we keep, where and why (sections 4, 6 and 11). Corrected what we said about the visit counter and Google: the name of each step also goes to Google Analytics (section 4).

**October 17, 2026.** Added Cloudflare Web Analytics (section 4).

**October 12, 2026.** Rewritten. It now names every service we use, the legal basis for each use, how long we keep things and your rights, and it corrects what we said about audio leaving your device.
