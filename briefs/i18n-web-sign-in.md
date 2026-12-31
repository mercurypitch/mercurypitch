# Brief: signing in on the website, in five languages

You translate the website's sign-in into Spanish, German, French, Italian and Croatian: the window (sign in, create an account, a code by mail, a passkey, a second factor, a
forgotten password), the box in the header, the question to somebody who comes back, the mail's landing, Google's and the browser's own refusals. Their English stands in messages; no other
language does. Nothing you do shows yet, and the phone app has its own screens for this, in five languages.

`$S` = `/tmp/claude-0/s/005646870485/scratchpad`. The rules, the order of reading, the checks and the hand-back are those of `$S/briefs/i18n-web-glass.md`, with these files in place of
that page.

## The files (`src/`)

`components/account/auth-modal.messages.ts` 55, `phone-sign-in` 13, `header-account` 13, `returning-sign-in` 9, `email-confirmation` 8, `lib/webauthn.messages.ts` 5,
`lib/google-return.messages.ts` 2, `lib/google-sign-in.messages.ts` 1: 106 messages. `components/sign-up-legal.messages.ts` belongs to the writer of the small pages' shared words.

## Read besides

- `$S/web-4/HANDBACK.md` sections 2, 5 and 9, `$S/web-2/HANDBACK.md` where it speaks of Google's notices.
- **The phone app's own sign-in in your five languages**: `apps/mercurypitch/src/shell/settings/{sign-in,account,delete-account}.messages.<lang>.ts` (and their `.cloud.` neighbors).
  The same thing gets the same words: sign in, create an account, passkey, code, password, resend, "we sent it to". Where the website says something the app does not, write it as the app would.

## What makes this one different

1. **Somebody is trying to get in.** Every line says what to do next, and none blames the reader. An error names what happened in plain words, as the English does; a refusal of the
   server is never made friendlier than it is, nor harsher.
2. A title and a button that read "Sign in" in English are two messages, because the languages tell them apart. `google` is Google's own wording for its button in your language.
3. `displayName`, `newHere`, `haveOne`, `remembered`, `ratherPassword` hold a link or a lighter word inside the sentence: put it where the language has it.
4. 'Email me a code' has 25 characters in the strip on the desk; es, fr and it need a shorter text there than the first that comes to mind. `signIn` and `account` in the header have 20.
5. `claim` counts recordings that will be taken along: a `plural`, "up to" only with more than one.
6. **Legal lines**: whatever speaks of the Terms, the Privacy Notice, age or consent is said exactly and handed back in a list of its own, English beside each language.

## The glossaries

A new section 4.10 "Signing in" in each: the rows the app's screens settled already are only pointed to; new are the words the website alone has.

## Look at it

The window in every state on a desk (1280 px), a tablet and a phone (390, 360, 320 px), the strip, the header's box: `$S/web-4/tools` has the pictures' walk. Never sign in anywhere, never against
production: the walks answer every request themselves.
