<!-- The one real message for the owner's morning (07:00 to 08:00 UTC, 31 December), with ONE phone notification. Send it only when #1869 is merged; else say "in its last checks". -->
Good morning. Croatian is translated and on main, and four languages now wait for you to read them. Nothing else waits on that, so take your time.

**To read, in this order** (Android won't go back to an older build, and the German one is older)
1. **German**: [the APK](https://github.com/mercurypitch/mercurypitch/actions/runs/52148559662/artifacts/17991748116) and [its checklist](https://claude.ai/artifact/CQ6pcTRQmsLvkjKhU3C8h8). It merges when you say it's fine.
2. **French and Italian**, on main since last night, in [one APK](https://github.com/mercurypitch/mercurypitch/actions/runs/52878697541/artifacts/18293244713): [the French checklist](https://claude.ai/artifact/NK3bq66juZnbsHtY6cHgVS) and [the Italian one](https://claude.ai/artifact/2S4xddLDNnvfAWUhBsWcYc). The first three lines on each say what happens to a subscription when somebody deletes their account. I need you to read those before any store version.
3. **Croatian**: [nine short questions about words](https://claude.ai/artifact/TjxH7Q7UtRyrL8fTGsLX8R). The texts use my recommended word for each until you choose. No build offers Croatian yet: the change that switches it on waits for you, like the German one.

**Four decisions, each with my recommendation**
1. **Somebody who cancels their subscription still reads "Subscribed, renews on January 3"** until the paid month ends. The store tells our server about it, but the server doesn't keep it. I recommend that it does, and that the app then says "Subscribed until January 3", before the first store version. It needs a worker change, which goes out with your next website tag. I tried this in the server's tests, not with a real store account.
2. **Goals that take many days** ("Fifty Days", "Hundred Days", "Ten Thousand Notes") are counted over a singer's newest 200 runs only, so the busiest singers never reach them. I played it through: at five runs a day for 120 days, "Fifty Days" stays at 80% and "Hundred Days" at 40%. I recommend that the server counts all runs. That's a worker change too.
3. **A singer who skips the voice measuring in the welcome** can't do it later on the phone. I recommend a button on the voice constellation page that opens it again.
4. **Do exercises count on the website's leaderboard?** The sheet "What counts where" says they aren't ranked, but the server counts them unless your database says otherwise, which I can't see. I recommend leaving them out, as the sheet says. That's one setting in your database, no release.

If you'd rather read every language in one app, I can build one Android APK of a test branch with all six languages, German and Croatian included. Shall I?
