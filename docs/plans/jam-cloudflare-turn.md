# Jam: Cloudflare TURN, and seeing the connection

**Status:** built. `workers/jam-worker/src/turn.ts` gets the access from
Cloudflare, `src/lib/jam/ice-servers.ts` asks for it. What follows is the plan
it was built from.

## 1. What this does and does not change

The room stays **peer-to-peer**. Worth being precise, because "add a TURN
server" sounds like moving audio onto infrastructure and it is not:

| Piece                       | Role                                                              | Does audio pass through it?  |
| --------------------------- | ----------------------------------------------------------------- | ---------------------------- |
| `jam-worker` Durable Object | Signaling: SDP offers/answers, ICE candidates, who is in the room | **No**                       |
| STUN                        | Tells a peer its own public address                               | **No**                       |
| **TURN**                    | Relays media _only when a direct path cannot be built_            | Yes, as a dumb relay         |
| SFU (not planned)           | Receives every stream, forwards to everyone                       | Yes, and it is no longer P2P |

TURN is the fallback inside WebRTC's normal ICE negotiation. Peers still talk
to each other; the packets take one extra hop. Nothing is decoded, mixed or
stored.

**TURN is not a scale feature.** This is the part worth internalising: it is
needed for a _two-person_ room where either side sits behind symmetric NAT —
most corporate networks, a lot of mobile carriers, some consumer routers.
Industry figures put the share of peer pairs that cannot connect directly at
roughly 10–20%. Small rooms do not avoid it. "It works for everyone except
one person" is this, almost every time.

What we have today is `openrelay.metered.ca`, a **free public relay**: no SLA,
no capacity guarantee, rate limits shared with everyone on the internet using
it. When it is saturated the connection simply fails, and from inside the app
that is indistinguishable from any other failure.

The SFU stays out of scope, deliberately. It is the piece that would end P2P,
and it only pays off with large rooms.

## 2. Cost, and the caps

Cloudflare Realtime TURN is **$0.05/GB egress, with 1,000 GB free**. Only
_relayed_ traffic counts; a direct P2P pair costs nothing.

Sizing: Opus voice is ~40 kbps, so ~18 MB per hour per direction. A relayed
two-person room burns roughly 36 MB/hour. The free tier is therefore on the
order of **25,000+ relayed room-hours** — and only the minority of sessions
that need a relay at all.

That is comfortable, but Cloudflare has no limit of its own to set, and its
budget alerts only send a mail. So the limits are ours.

**Every access to the relay comes from one desk**
(`workers/jam-worker/src/relay-desk.ts`), Jam's and the party's. While anybody
has one, the desk reads every two minutes how much the relay has sent
(`relay-meter.ts`, Cloudflare's own count). When it is enough, it ends all of
them early, the busiest first, and lends none until there is room again.

| What                                   | How much                 | Why that much                                               |
| -------------------------------------- | ------------------------ | ----------------------------------------------------------- |
| Sent in 31 days, by all relays of ours | 800 GB                   | 200 GB below the free amount, as the count runs behind      |
| Sent in a day (UTC)                    | 100 GB                   | One bad day must not use up the month                       |
| Sent by one access in a day            | 40 GB                    | Eleven cameras send one person 35 GB in four hours          |
| Accesses at the same time              | 300, and 60 for one home | Leaves some for everybody else                              |
| Of them for all parties                | 150                      | Leaves at least as many for Jam                             |
| Accesses for one room in a day         | 60                       | Twelve people who come back four times                      |
| Requests from one address              | 30 a minute              | Twelve people behind one router who join at once            |
| How long a Jam's access is good        | 4 hours                  | The page asks once and never renews it, so it has to last   |
| After everybody has left the room      | an hour                  | Pages that come back from a break go on with what they have |
| Lends by a count that is at most       | 15 minutes old           | Cloudflare may be late with it, or fail for a moment        |
| Without a new one, all that is lent    | ends after 30 minutes    | Nobody goes on unseen                                       |

- **"One home"** is an IPv4 address or an IPv6 /64. The desk keeps no address,
  only a mark made from it with the relay's key, and that goes with the access.
- **No count, no relay.** How long somebody has an access says nothing about
  what they send with it, so the desk lends only by Cloudflare's count. Without
  the token in section 3 it lends none. An amount that is used up stays so until
  a new count says otherwise, and for the rest of the day (UTC) in any case:
  within a day the sums only grow.
- **Resting is no error.** Rooms and parties go on over the direct way. The
  answer says so (`isRelayOut`), and whoever asks then and doesn't get through
  reads that the relay isn't available right now.
- **The kill switch** is `TURN_ENABLED=0`, set as a secret, because a deploy
  removes a variable it doesn't know. The desk then ends what is lent at its
  next look.
- **A budget alert** on the account still makes sense, for all the rest of it.

`relay-desk.test.ts` plays 40 days against the desk, minute by minute: all 300
accesses in use, 1 and 5 Gbit/s in all, and a count that runs three minutes
behind. No 31 days go over the free amount. The same with 30 Gbit/s would cost
$40.

Measured on 24 and 25 Dec with the real key, over dev's relay:

- The count runs two minutes behind, also for a connection that goes on.
- It calls an access by the name it was lent under. **Relay count** (section 3)
  shows a mark of the busiest names, to compare with one that was just in use.
- Cloudflare answers a question it had before with the answer from then, still
  after 18 minutes. So every question ends at its own second.
- A connection ends about an hour after its room is left, when the desk takes its
  access back. Those beside it go on. What comes after that isn't counted, so it
  costs us nothing.

## 3. What you need to do in Cloudflare

1. Dash → **Realtime** → **TURN** → _Create TURN key_. Name it
   `mercurypitch-jam`.
2. Copy the **Turn Key ID** and the **API token**. The token is shown once.
3. Set them as secrets on the jam worker (not in `wrangler.jsonc`, not in the
   repo — they are long-term secrets that mint unlimited credentials):

```bash
cd workers/jam-worker && npx wrangler secret put TURN_KEY_ID --env dev
```

```bash
cd workers/jam-worker && npx wrangler secret put TURN_KEY_API_TOKEN --env dev
```

4. Repeat with `--env prod` when it is time. Dev first — the whole point of
   the dev worker is that this gets exercised before it is anyone's problem.
5. **The count.** Dash → **My Profile** → **API Tokens** → _Create Custom
   Token_ with the one permission **Account · Account Analytics · Read**, for
   this account only. Put it into the repository's GitHub secrets as
   `RELAY_USAGE_TOKEN`; the next deploy hands it to the Worker, on dev and in
   production. Until then there is no relay. Whether the key and the question
   work, the workflow **Relay count** says (`scripts/check-relay-count.mjs`): it
   runs once a day, when the question changes, and by hand. The log says at every
   look:
   `[relay] 2 lent, 0.31 GB today, 4.12 GB in 31 days, 0.2 GB by one of them`.
6. Dash → **Notifications** → billing alert on the account.
7. After deploy, Dash → **Realtime** → the key shows usage. Check it after the
   first real multi-device session.

## 4. What I build

**Worker** (`workers/jam-worker/src/index.ts`)

- `POST /api/jam/ice?room=<id>`
  - Room unknown to the DO → STUN-only, 200. (Not an error: a direct-only
    room still works, and a hard failure here would break joining.)
  - Too many requests, `TURN_ENABLED === '0'` or nothing left to lend →
    STUN-only with `isRelayOut`, 200.
  - Otherwise the desk POSTs to
    `https://rtc.live.cloudflare.com/v1/turn/keys/$TURN_KEY_ID/credentials/generate-ice-servers`
    with `{"ttl": <seconds>, "customIdentifier": "jam"}` and the bearer token,
    and the answer has its `iceServers` array verbatim.
  - Never log or echo the key.
- Add the route to `assets.run_worker_first` if the asset layer fronts it —
  the Cloudflare asset layer silently swallows unlisted worker routes, which
  has bitten this repo before.

**Another Worker of ours** (`workers/jam-worker/src/relay-access.ts`)

- `RelayAccess.lend(user, ttlSeconds)` is an RPC entrypoint, reached only
  through a service binding that names it, like `JamHostVerifier`. The key
  stays with the Jam Worker, so a second product needs no key of its own.
- `null` means there is no relay to lend: switched off, no key, nothing left
  (section 2), or no access from Cloudflare within 5 seconds. The caller goes
  on without.
- `user` becomes Cloudflare's `customIdentifier`, which tells that product's
  traffic apart in the usage figures. Jam's own is `jam`. A product with a share
  of its own (section 2) is found by it too.
- Who gets access is up to the caller. How much there is, for all of us
  together, is the desk's.

**Client** (`src/lib/jam/service.ts`)

- Fetch `/api/jam/ice` once per session, before the first
  `RTCPeerConnection`.
- **Fall back to the current hardcoded STUN list on any failure** — timeout,
  non-200, malformed body. A direct-only room beats no room, and this endpoint
  must never be able to stop people jamming.
- Keep the response for the session; `setConfiguration()` can refresh if a
  session ever outlives the TTL.

**Tests**

- Worker: kill switch returns STUN-only; unknown room returns STUN-only;
  a successful mint passes `iceServers` through untouched; the key never
  appears in a response.
- Client: a failed/garbage fetch falls back to STUN rather than throwing.

## 5. Seeing the connection

This pairs with TURN rather than standing alone, because "relayed vs direct"
only becomes a meaningful distinction once a relay exists.

`measureLatency` already reads `currentRoundTripTime` from `getStats()`. The
same report carries the **candidate pair type**, which says whether a pair is
`host` (same network), `srflx` (direct through NAT) or `relay` (going through
TURN). Surfacing it turns the most common support question into a self-answer:

- Per peer in the sidebar: RTT, and a quiet "relayed" marker when it applies.
- One line in the room when _your own_ connection is relayed — "your network
  is routing through a relay, so there may be extra delay".

Cheap, entirely client-side, and it is the diagnostic that would have made the
local-certificate problem obvious in seconds instead of a log-reading session.

## 6. Order

1. Create the key and set the dev secrets (you).
2. Worker endpoint + kill switch + tests.
3. Client fetch with STUN fallback.
4. Verify on dev with two devices, one deliberately on cellular — that is the
   case which exercises the relay path at all.
5. Connection quality in the UI.
6. Prod secrets, billing alert, and watch the usage on the key for a week.

Steps 2, 3 and 5 are perhaps a day's work together. Step 1 is the blocker and
step 4 is the one that actually proves it.
