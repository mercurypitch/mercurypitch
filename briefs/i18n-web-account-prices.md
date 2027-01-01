# Brief: the account, friends, prices, credits and gifts, in five languages

You translate the third package of the website's app into Spanish, German, French, Italian and Croatian: what stands in Settings about a singer's
account, their friends and their public page, and every line about money that is no legal text. Their English stands in messages; no other language does.
Nothing you do shows yet, and the phone app contains none of these modules (it sells through the stores and has words of its own).

`$S` = `/tmp/claude-0/s/005646870485/scratchpad`. The rules, the order of reading, the checks and the hand-back are those of
`$S/briefs/i18n-web-glass.md` (leave out its step 0), with the files below in place of that page. Names of pages: section 4.11 of the glossaries.

## The files (`src/`), about 300 messages and 1,600 words

- The account: `components/account/{account-section 39, two-factor 29, passkeys, voice-section 32, session-list 12, delete-account-row 8}`.
- People: `components/friends/friends` 23, `features/community/profile-view` 16.
- Money: `components/billing/{pricing-panel 23, promo-code-card 28, credit-cost-guide, donate-panel 14, billing-refusals, plan-credits, supporter-badge 6}`,
  `lib/{launch-offer 9, price-format 3}`.

**Not yours: `purchase-withdrawals` and `withdrawal-refusals`.** They speak of the right to cancel and stay English on every page until the lawyer has
read a translation. Give them no catalog, and say nothing of that right in your own modules that the English does not say.

Count them yourself (`node --no-warnings $S/i18n/web/backlog.mjs <your worktree>` from `/home/user/wt/base`; modules that hand their loaders in by name
may be missing in its list).

## Read besides

- `$S/web-5/HANDBACK.md` sections 4 and 5, `$S/web-6/HANDBACK.md` sections 4 and 6: near twins, tight places, and what must be clear. They are the facts of
  this package.
- **The phone app's words for the same things, in your five languages**: `apps/mercurypitch/src/shell/settings/{account,sign-in,delete-account}*.messages.<lang>.ts`,
  `src/components/account/practice-mails.messages.<lang>.ts`, `src/lib/account-errors.messages.<lang>.ts`, section 4.4 of the glossaries, and section 4.10 for the gift.

## What makes this one different

1. **Somebody decides about money or about losing something here.** A price, a limit, a day and what a credit buys are said exactly. Nothing is made to
   sound better than the English says it, and nothing harsher.
2. **Credits**: German counts them by the songs they pay for (`bis zu`), because `Guthaben` has no plural; Italian, Croatian, Spanish and French count
   `crediti`, `krediti`, `créditos`, `crédits` as section 4.10 has it. "Who has no account has not met credits": those lines count songs in every
   language.
3. `PRICE_FORMAT.priceOn` has to read in Croatian exactly `Cijena na {day}: {price}`, the ministry's wording; a test holds it.
4. **Two-step verification and passkeys**: what Google, Apple and the large sites call the same thing in your language. One name for it in all lines. A
   person who is locked out reads the recovery codes' lines in a hurry: short sentences, what to do first.
5. **Legal lines to hand back in a list of their own**, English beside each language: `ACCOUNT_SECTION.news` and `newsNote` (the consent to product news: its words are
   kept in a table in `docs/plans/newsletter-registered-users.md`, section 11, and every new wording needs a row there in the same change; the sign-up
   window's five rows are the model), all of `DELETE_ACCOUNT_ROW`, every line with a price or a term.
6. The word to type before an account is deleted is not translated.
7. `BILLING_REFUSALS`: some of the English is computer talk. Say what it means to the visitor and what to do next, no more than is true.
8. Numbers with a sign and words under large figures: see the hand-backs; `plural` wherever a language bends.

## The glossaries

The new section 4.13 "The account, friends and prices": two-step verification, recovery codes, a session, a pack, a credit and its expiry, a promo code, a donation
and its tiers, a supporter, a friend's request, public page. Rows that exist are only pointed to.

## Look at it

`VITE_PAGE_LANGUAGES=app`, each language: every state of `$S/web-5/tools` and `$S/web-6/tools` at 1440, 390, 360 and 320 px. Never sign in or buy anywhere: the walks
answer every request themselves.
