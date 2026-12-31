# EARS Specification — Voiceprints (capture, device/cloud sync, sharing)

> **EARS** = Easy Approach to Requirements Syntax
> Version: 1.1 | Date: 2026-08-05 | Scope: voiceprint records — where they
> come from, what the device keeps, what an account keeps, and what happens
> when identities change on one device.

**Source:** `src/db/services/voiceprint-service.ts`,
`src/features/mirror/voiceprint-share.ts`,
`src/components/account/VoiceSection.tsx`,
`src/features/onboarding/FirstLight.tsx`, `src/features/mirror/MirrorApp.tsx`,
`src/features/mirror/MirrorResults.tsx`,
`src/features/mirror/account-ask.ts`, `src/features/mirror/MirrorAccountAsk.tsx`,
`src/db/services/account-known.ts`,
`src/features/voice-constellation/VoiceConstellationSurface.tsx`,
`src/lib/mirror/legend-catalog.ts`,
`src/lib/mirror/voice-constellation.ts`,
`workers/db-worker/migrations/0010_voiceprints.sql`,
`workers/db-worker/src/auth.ts` (`USER_OWNED_TABLES`)
**Tests:** unit — `src/tests/` (service-level pending); the Mirror's account
ask (REQ-VPR-023) — `src/features/mirror/account-ask.test.ts`,
`MirrorAccountAsk.test.tsx`, `MirrorAccountHost.test.tsx`,
`MirrorApp.account-ask.test.tsx`, `main.test.tsx`,
`src/e2e/mirror-account-ask.spec.ts` and
`src/e2e-cloud/mirror-account-ask.spec.ts`; end-to-end — the scenarios in §6
are the intended Playwright suite (not yet written).

---

## 1. Capture

### REQ-VPR-001 — Every measured voice becomes a record

**When** a Voice Mirror run completes, or the onboarding voiceprint beat
completes, the app shall save a voiceprint record
`{ id, summary, twin, source, takenAt }` with `source` `'mirror'` or
`'onboarding'` respectively.

### REQ-VPR-002 — Derived numbers only

**Ubiquitous:** A voiceprint record shall contain derived summary numbers and
the twin's name only — no audio and no pitch frames. (Open decision D1 below
proposes an optional small downsampled trace for card art.)

## 2. Device storage

### REQ-VPR-003 — Local first, never lost

**Ubiquitous:** Saving shall write the device copy first (localStorage,
newest-first); a failed or unavailable cloud write shall not lose the take or
surface an error at the moment of capture.

### REQ-VPR-004 — Device cap

**Ubiquitous:** The device shall keep at most 12 records (`LOCAL_CAP`),
evicting the oldest; the uncapped history lives on the account.

## 3. Account sync

### REQ-VPR-005 — Signed-in saves reach the account

**While** signed in with a configured API, a save shall also create a cloud
row keyed to the signed-in user.

### REQ-VPR-006 — Sign-in rescues the account's own takes

**When** a user signs in, device records **tagged to that account** which the
account does not have shall be uploaded exactly once (single-flight guard;
identity = `takenAt`, so retried or overlapping syncs cannot duplicate a
take). Unclaimed records are never auto-uploaded — see REQ-VPR-011.

### REQ-VPR-007 — Listing

**Ubiquitous:** The voiceprint list shall show, newest first: signed out —
every device record, whoever made it; signed in — the account history merged
with the device records **made by this account**, de-duplicated by `takenAt`
(a just-made take shows before its upload lands). Records made anonymously
or under another account stay off the signed-in list.

Signed out means no real account: a lazily provisioned anonymous identity
sees every device record too. Progress reads the same records
(`loadProgressVoiceprints`), and without a real account it never compares
them as one singer's growth, since several people may have made them. With
a voiceprint and no practice yet, Progress shows the reading and offers a
first exercise. Amended 2026-10-08: Progress had counted only anonymous
takes, so a signed-out device full of account-made takes showed an empty
Progress page while Settings listed every one.

### REQ-VPR-008 — Cross-boundary identity

**Ubiquitous:** `takenAt` is the identity of a take across the device/cloud
boundary (row ids differ per side and shall not be used for de-duplication).

## 4. Erasure and identity changes on one device

### REQ-VPR-009 — Account erasure is complete server-side

**When** an account is deleted, every cloud voiceprint row of that user shall
be erased (voiceprints is in `USER_OWNED_TABLES`).

### REQ-VPR-010 — Device copies are device data

**Ubiquitous:** Account deletion shall not delete the device's local records —
they were made on this device and belong to whoever is holding it. (This is
why a freshly deleted account followed by another sign-in still shows the
device's latest print.)

### REQ-VPR-011 — Takes tag who made them (decision D2, 2026-08-01)

**Ubiquitous:** Every record shall carry `madeBy`: the signed-in user's id at
capture, or `'anonymous'` when nobody was signed in. Records from before
tagging (no `madeBy`) count as anonymous. The tag is device-side only and is
never sent to the cloud.

A **real** account decides the tag, not merely a held token. A lazily
provisioned anonymous identity holds a valid token too, and tagging with it
was only safe on the in-place-upgrade path: sign in to an account created
somewhere else and the take matched neither `'anonymous'` (never offered)
nor the account id (never shown) — stranded on the device, invisible
forever. Amended 2026-08-02 after exactly that happened on dev.

### REQ-VPR-014 — Unclaimed takes are offered, never taken

**While** signed in **and** the device holds anonymous/legacy records, the
voiceprint section shall show a notice ("keep these on this account?") with
explicit accept and "Not now" actions. **When** accepted, those records are
retagged to the account and uploaded (retag-first, so a failed upload is
recovered by the next ordinary sync; already-known `takenAt` are skipped).
**When** an account is CREATED on this device, unclaimed records are adopted
automatically — creating the account at the onboarding keep beat is the
consent the notice would ask for. Existing-account sign-ins stay
prompt-gated. Records tagged to a **different** account are never offered
and never adopted — their owner sees them by signing in; everyone sees them
signed out.

Creation, not provider, is what decides (amended 2026-08-25). The rule
originally said "a password account is REGISTERED", with Google grouped
alongside existing-account sign-ins as prompt-gated. That was not a policy
about Google; it was the shape of the code. `registerWithPassword`
resolving is proof an account was made, so AuthModal could adopt inline —
whereas Google leaves the page, and one button both registers and signs in,
so nothing on the client knew which had happened.

The consequence was silent and one-sided. Of the accounts created on
production between 2026-08-07 and 2026-08-24, an onboarding voiceprint
reached the account for 9 of 11 password sign-ups and 3 of 21 Google ones
(counting a voiceprint of any source: 10 of 11 and 4 of 21). The visitor
was promised "keep this take" at the keep beat and, most of the time,
chose the button that dropped it.

**When** the sign-in that resolves is a Google redirect, the worker's
`isNew` — already returned by `resolveGoogleUser` and already carried back
as `gauth_new=1` for the signup funnel — is what stands in for
`registerWithPassword` resolving. `isNew` is false for a returning Google
user and for the verified-email auto-link to an existing password account,
so both of those remain prompt-gated exactly as before; it is true only for
a brand-new account and for the in-place upgrade of this device's anonymous
row, which are the two ways Google creates one. It counts only on a return
this browser started (`REQ-GRB-003`, amended 2026-10-09): a link carrying
somebody else's session and `gauth_new=1` adopts nothing.

**When** the sign-in that resolves is a native sheet (Sign in with Apple,
or Google through the platform) or a mailed code typed back, the `isNew` on
the session answer stands in the same way (amended 2026-10-08). Each of
these both registers and signs in. The worker sets `isNew` where it creates
the account: `resolveFederatedUser` for the two sheets, on the same terms as
the Google redirect above, and `finishSignUpCode` for a sign-up code, which
always creates one. The account dialog (`AuthModal`), the returning sign-in
strip (`ReturningSignIn`) and the phone's sign-in sheet
(`apps/mercurypitch/src/shell/settings/SignInSheet.tsx`, which has adopted
this way since 2026-09-27) adopt on it. Only the phone's sheet asks for
sign-up codes today; the dialog's code pane asks for sign-in codes, so its
`isNew` stays false until it asks for the other kind. A second factor still
owed adopts nothing, because an account that has one already existed. The
Google redirect is adopted once, where it lands, never also by the surface
that started it: the main app's page and the Voice Mirror run
`adoptAfterGoogleSignup`, and Guitar Night and Drum Night run
`adoptAfterRoomGoogleSignup` (below).

**Not** covered: Karaoke Night's standalone account UI. It is a separate
Vite entry that never imports the IndexedDB layer, and adoption would pull
that layer into an ad landing page's bundle. A Google sign-up there still
leaves takes for the Settings notice. Nor is the developer console's native
sign-in screen (`NativeSignInPanel`), which reports what a sheet answered and
does nothing else with it.

**When** a Google sign-in started from the account dialog on Guitar Night or
Drum Night lands back on that page, the room adopts on `gauth_new=1` exactly
as the main app does (amended 2026-10-08). Both rooms are documents of their
own, so the worker sends the redirect back to the room's page and the main
app's auth effect never runs. Until this amendment the takes stayed behind for
the Settings notice, and Drum Night never stored the session the return
carried, so the room stayed signed out after a Google sign-in. Each entry now
takes the step itself (`src/lib/room-google-return.ts`). Guitar Night already
stored the session before rendering and adopts right after it. Drum Night
stores it before rendering too, loading the auth layer only when the address
carries a Google fragment, so an ordinary visit's first paint is unchanged. In
both rooms the voiceprint layer loads only for a sign-up, and a returning
sign-in adopts nothing.

**When** a Google sign-in started from the Voice Mirror's account ask
(REQ-VPR-023) lands back on the Mirror, the Mirror's entry adopts on
`gauth_new=1` the same way (amended 2026-10-11). Its doors are four
documents that load one entry (`src/features/mirror/main.tsx`): `mirror.html`
(also served at `/free-sing`), `vocal-range-test.html`, `voice-type-test.html`
and `which-singer-has-my-vocal-range.html`. The worker sends the return to the
door that started it. The entry stores the session before the Mirror renders, so the
results' `#take-N` is back in the address when the page reads it and the
visitor lands on the results they left. The Mirror's first paint carries the
auth and voiceprint layers already, so its entry makes the main app's own
calls (`consumeGoogleRedirect`, `adoptAfterGoogleSignup`) rather than the
rooms' lazy helper: a third importer would split that helper into a chunk of
its own, which added 673 bytes to Drum Night's first paint and took it over
its boundary.

Records tagged with this **device's own id** are treated as unclaimed: an
anonymous identity's id IS the device id (the worker keys
`/api/auth/anonymous` on it), so they were made here before the device
belonged to anyone. Safe to offer — a device id is per-browser, never
another person's account — and it recovers the takes stranded by the
pre-2026-08-02 tagging. Excluded when the account id equals the device id,
because an in-place upgrade means those takes are already the account's.

### REQ-VPR-015 — "Not now" is quiet, per account

**When** the notice is declined, it shall stay hidden **for that account**
until an unclaimed record newer than the declined set appears; a different
account signing in on the same device is asked independently.

### REQ-VPR-022 — The first mail may name the adopted twin (2026-10-08)

**When** an account is created through a sign-up that adopts this device's
unclaimed takes (REQ-VPR-014: password registration, the Google redirect from
the main app, Guitar Night, Drum Night or the Voice Mirror, the native Apple
and Google sheets, and the mailed sign-up code), the sign-up request shall
carry a hint describing the newest such take that has a twin and a measured
range: the twin's catalogue name, the low and high MIDI notes, and the
accuracy and steadiness scores where present (`buildVoiceprintHint`). Only
registering always creates an account. The others both register and sign in,
so their requests carry the hint every time, and the worker reads it only
when the request creates the account. The worker uses it only to choose and
fill the new account's welcome or confirm mail. It checks the hint against the
legend catalogue and fixed bounds (`workers/db-worker/src/signup-hint.ts`) and
stores it nowhere; a hint that fails the checks means a mail without a twin,
never a failed sign-up.

Sign-ups that do not adopt send no hint, so the mail never claims a voiceprint
the account does not get: Karaoke Night and the developer console's native
sign-in screen. The shared account dialog sends it with a Google redirect only
from a host marked `adoptsGoogleSignup`, which is every host that mounts the
dialog today: the main app, Guitar Night, Drum Night and the Voice Mirror. A
confirm link sent again later reads the account's own newest twin instead of
a hint. The numbers are the derived values adoption uploads seconds later
(REQ-VPR-002): no audio, no pitch frames.

### REQ-VPR-023 — The Voice Mirror asks visitors without an account (2026-10-11)

The owner's rule, 11 Oct 2026: offer an account only to somebody who has
none, and offer it again with each new voiceprint until they do.

**While** this browser has never met a real account, the Voice Mirror's
guided results shall end with an ask to keep the voiceprints in a free
account ("Keep your voiceprints", "Create my free account"), under the share
row, after the first voiceprint and after every later one. **While** a real
account is signed in, the ask shall not show. **While** signed out, it shall
not show either when this browser has met a real account: a note of how the
last sign-in happened (`src/lib/last-sign-in.ts`, kept through a sign-out),
the signed-out flag behind `needsSignIn`, or a stored token whose provider is
a real account, valid or expired. `accountKnownHere`
(`src/db/services/account-known.ts`) is that test. None of the three says
who, so a shared browser that met somebody's account shows the next person
no ask; they can still make one in the app.

**When** the ask is tapped, the funnel shall record `cta_account_click` (not
an Ads conversion). The ask's views are not counted separately: there is no
view event for it, and `results_view` also fires where the ask is hidden, so
it is not a count of them. The shared account dialog shall open on
its sign-up pane. Creating the account adopts this browser's unclaimed takes,
the one on screen included (REQ-VPR-014). Closing the dialog changes nothing:
the voiceprint stays saved in this browser either way, and is never hidden
or held back to make the case.

**While** the server features a launch promo (`/api/billing/promo/featured`),
the ask shall name it in onboarding's words ("Up to 5 free song
separations", "1 free song separation" for one credit, from
`src/lib/launch-gift-copy.ts`), with its end day when it has one, and say that
the gift arrives when the email is confirmed.

**Ubiquitous:** the Mirror's first paint shall carry the ask's words and
none of the dialog. The promo store loads once the ask is on screen; the
dialog, its stores and the toasts load when the ask is tapped or a Google
return lands. Free Sing saves no voiceprint (REQ-VPR-001) and carries no ask.

## 5. Sharing and the settings card

### REQ-VPR-012 — The flip is the export

**Ubiquitous:** The settings voiceprint card shall show the twin portrait on
its front and the stats card (portrait + range/accuracy/steadiness — the same
canvas the share path exports) on its back; the Share control shall export
whichever side is visible.

### REQ-VPR-013 — Share fallback

**Ubiquitous:** Sharing shall use the Web Share API where available, fall
back to a PNG download otherwise, and report "unavailable" only when the
record has no twin portrait to build a card from.

## 6. Personal voice constellation

### REQ-VPR-016 — One catalogue drives matching and presentation

**Ubiquitous:** Voice Mirror matching and the personal constellation shall use
the same ordered catalogue of 31 legends and six broad, overlapping voice
bands. The bands are discovery guides; the app shall not present them as
measured per-artist ranges or precise celebrity coordinates.

### REQ-VPR-017 — Saved twins are historical truth

**When** the personal constellation is built, persisted `record.twin` values
shall determine its revealed matches; the app shall not recompute an old twin
from that record's range. The newest record is current, unique older twins are
past matches, null twins are ignored, and names removed from the current
catalogue remain visible as legacy history.

### REQ-VPR-018 — Mystery means not yet matched, not access control

**While** a catalogue legend does not occur in the visible voiceprint history,
the in-app constellation shall show the legend's name and broad band with a
mystery illustration, shall not render or resolve that legend's portrait URL,
and shall describe the state without achievement, completion, or paywall
language. Portrait assets remain public product artwork; mystery presentation
is not a security boundary.

### REQ-VPR-019 — History failures never reveal portraits

**While** voiceprint history is loading, unavailable, or empty, the
constellation shall keep every portrait hidden and show an explicit loading,
error, or first-voiceprint state respectively. A retry shall re-read the
history without replacing it or generating a new match.

### REQ-VPR-020 — One route-backed surface, contextual return

**When** a singer opens the constellation from returning onboarding, Settings,
or their own Profile, the app shall open the same `#/voice-constellation`
surface and preserve the underlying context. Browser Back and the surface's
close control shall return to that context; a directly loaded route shall
close to an in-app tab rather than assuming an external history entry.

### REQ-VPR-021 — Full public reveal is separate

**Ubiquitous:** The personal constellation shall link to the public Voice
Legends gallery for the complete portrait reveal, while keeping saved-match
state and measured range data inside the app.

## 7. End-to-end scenarios (Playwright backlog)

1. Anonymous capture → record visible in settings, survives reload.
2. Anonymous capture → register → record adopts into the new account
   automatically (REQ-VPR-014) and shows on a second signed-in browser
   context; anonymous capture → sign in to an EXISTING account → notice
   shows, accept adopts.
3. Signed-in capture → visible on another device signed into the same account.
4. Delete account → cloud gone (list empty on a fresh context), device copy
   still shown locally when signed out (REQ-VPR-009/010).
5. Two accounts, one device: A's signed-in takes never appear in B's list and
   are never offered to B; anonymous takes are offered to whichever account
   is signed in, once each until declined (REQ-VPR-011/014/015).
6. Thirteen captures anonymous → oldest evicted locally (REQ-VPR-004).
7. Flip card → Share exports the stats variant; front exports the face
   variant (REQ-VPR-012).
8. Open the constellation from returning onboarding, Settings, and Profile →
   the same surface opens; close and browser Back restore each trigger context
   (REQ-VPR-020).
9. Two saved prints with different twins → newest is current, older is past,
   and repeated names appear once; changing the matcher later does not rewrite
   either saved result (REQ-VPR-017).
10. Empty, loading, and failed history → no portrait image requests occur;
    retry reads history again (REQ-VPR-018/019).
11. Direct `#/voice-constellation` load → close lands on an app tab; keyboard
    focus stays trapped while open and returns after close (REQ-VPR-020).
12. Sign in, capture twice, sign out → Settings and Progress show both takes;
    with no practice, Progress leads with the reading and "Start an exercise"
    opens Exercises (REQ-VPR-007).
