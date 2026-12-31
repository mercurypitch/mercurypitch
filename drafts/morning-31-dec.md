<!-- The one real message for the owner's morning (07:00 to 08:00 UTC, 31 December), with ONE phone notification. Bring the facts in <> up to date first. -->
Good morning. German, French and Italian are ready for you to read, and Croatian has nine short questions for you. None of it holds the work up.

**To read, in this order** (Android does not go back to an older build, and the German one is older)
1. **German**: [the APK](https://github.com/mercurypitch/mercurypitch/actions/runs/52148559662/artifacts/17991748116), [its checklist](https://claude.ai/artifact/CQ6pcTRQmsLvkjKhU3C8h8). It merges when you say it is fine.
2. **French and Italian**, on main since this night, in [one APK](https://github.com/mercurypitch/mercurypitch/actions/runs/52878697541/artifacts/18293244713): [the French checklist](https://claude.ai/artifact/NK3bq66juZnbsHtY6cHgVS), [the Italian one](https://claude.ai/artifact/2S4xddLDNnvfAWUhBsWcYc). The first three lines on each say what happens to a subscription when somebody deletes the account. Those I need you to read before any store version.
3. **Croatian**: [nine questions about words](https://claude.ai/artifact/TjxH7Q7UtRyrL8fTGsLX8R), two or three minutes. I use the recommended word until you choose.

**Where Croatian stands**: <parts 1 and 2 on main, 3 and 4 being checked, 5 being written>.

**Three decisions, each with my recommendation**
- **Somebody who cancels their subscription still reads "Subscribed, renews on January 3"** until the paid month ends. The store tells our server about the cancellation, but the server does not keep it. I recommend that it does, and that the app then says "Subscribed until January 3", before the first store version. I read this in the code and have not tried it with a real cancellation. It needs a change to the worker, which goes out with your next website tag.
- Goals that take many days ("Fifty Days", "Hundred Days", "Ten Thousand Notes") are counted over a singer's newest 200 runs only, so somebody who sings a lot may never reach them. I recommend that the server counts all runs. It needs a release of the worker, which is yours to do.
- A singer who skips the voice measuring in the welcome cannot do it later on the phone. I recommend a button on the voice constellation page that opens it again.

When German is on main, shall I build one APK with all <four or five> languages for you?
