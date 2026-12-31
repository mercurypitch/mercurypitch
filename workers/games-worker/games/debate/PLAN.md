# Bez Filtera (Debate Duel) — Game Design & Implementation Plan

A fast, loud, comedic party debate game for 3 to 16 players on one TV + personal phones.

## Core Loop

1. **Lobby & Host Setup:** TV opens `/games/tv?game=debate` with a big QR (`/G/<code>`). Guests scan, pick a name, and appear on the TV roster with their neon color. The first phone in is Host and configures the session before pressing Start:
   - **Speech timer (`speechSec`):** 20s to 180s (default 45s)
   - **Rebuttal / Replika timer (`rebuttalSec`):** 10s to 90s (default 20s)
   - **Rounds per match (`roundsPerMatch`):** 1, 3 (default), or 5
   - **Total matches (`matchesCount`):** 1 to 10 (default 3; host can also add another match or finish early)
   - **Persona visibility (`personaMode`):** `secret` (only each debater sees their own persona on their phone) or `public` (shown on TV from the start)
   - **Seat rotation (`rotationMode`):** `fresh` (2 fresh random players, prioritizing those who have debated least, then the pair that met longest ago in this room) or `winner_stays` (match winner stays in the hot seat against a fresh challenger)
   - **Round 3 Twist (`twistRound`):** on/off (default on) — drops a surprise `Preokret` constraint on the final round
   - **Secret Persona Guess Bonus (`guessBonus`):** on/off (default on when `personaMode === 'secret'`) — audience guesses both debaters' personas after the match before the portrait reveal
   - **Topics:** Host selects/deselects topic categories from the 30-topic Croatian bank (default: all). Prompts, twists and forced words do not repeat across games while the room has unseen ones, and nobody gets the persona of their last debate; **Nova tema** swaps a prompt before the speeches start.
2. **Match Intro (`match_intro`):** TV pairs 2 debaters (Side A vs Side B), deals each a unique comedic Persona (out of 10 illustrated portraits), reveals the Topic + Round 1 Prompt/Thesis (and assigns who defends vs attacks). In `secret` mode, the TV shows mystery silhouettes while each debater's phone privately reveals their portrait, persona name, speech style tip, and stance.
3. **Pre-Speech Prep & Points Shop (`prep`, 12s or host/speaker "Kreni"):**
   - Each debater gets **1 free talking-point hint** per round on their phone.
   - **Points-out actions** (debaters start with 2 starter points so the shop is alive from Match 1, and earn more from rounds/votes/guesses):
     - **Dodatni hint (1 bod):** Unlock a second tailored comedic argument angle for the current prompt.
     - **Ubaci riječ (2 boda):** Send a surprise mandatory word to the opponent's phone that they must sneak into their speech/rebuttal (visible to the audience on TV for maximum accountability!).
     - **Zamijeni personu (2 boda, once per match):** Re-roll your persona before speaking.
4. **Argument & Replika Turns (`arguing_a` -> `rebuttal_b` -> `arguing_b` -> `rebuttal_a`):**
   - Active speaker speaks live in the room while the TV runs a big dramatic countdown ring + Web Audio ticks + buzzer.
   - Active speaker (or Host) can tap **"Gotovo / Predaj riječ"** early when done speaking.
   - **Live Crowd Reactions:** Audience phones show 3 tap buttons (**Pljesak**, **Vatreno**, **Ma daj**) that send real-time floating SVG bursts up the TV stage edge without deciding the vote.
   - In **Round 3** (when `twistRound` is enabled), a **`Preokret` Twist Card** slams onto the TV before speeches begin (e.g. a wild setting shift or delivery constraint).
5. **Round Vote (`voting`, 20s or instant once all eligible voters vote):**
   - Non-debating guests vote on their phones for who won the round (best argument + funniest + stayed in persona).
   - Special case for 2-player testing: if there are 0 audience voters, Host/TV can award the round directly so 2 people can still demo the full loop.
   - TV shows live vote tallies and awards points: round winner gets **+3 boda** (tie: **+1 bod** each).
6. **Secret Persona Guess & Reveal (`persona_guess` -> `match_result`):**
   - If `personaMode === 'secret'` and `guessBonus` is on: audience gets 20s on their phones to guess Debater A's persona and Debater B's persona (4 choices each: real + 3 decoys).
   - Dramatic TV reveal flips both portraits face-up with fanfare! Every correct guess earns the voter **+1 bod**, and if nobody (or less than half) guessed a debater while they won the match, they earn a **"Majstor maske" (+1 bod)** nod.
   - Match winner (most rounds won) earns **+4 boda** bonus.
7. **Next Match or Final Podium (`scoreboard`):**
   - Host taps **Sljedeći dvoboj** (picks next pair per `rotationMode`) or **Završi igru** for the final TV podium, awards, and "Igraj opet / Druga igra" (returns room to `/games` without losing players).

## Personas (10 Illustrated Voice-Twin Portraits)

1. `tajkun` — Tajkun
2. `svorc` — Švorc
3. `sveznalica` — Sveznalica
4. `kratki-fitilj` — Kratki Fitilj
5. `cudak` — Čudak iz Podruma
6. `teoreticar` — Teoretičar Zavjere
7. `uhljeb` — Uhljeb sa Šaltera
8. `influencer` — Lifestyle Guru
9. `drama-kraljica` — Drama Kraljica
10. `stric` — Stric iz '91

## Content Architecture (Blind Pilot + English-Ready)

- Stored in `workers/games-worker/games/debate/content-hr.ts` using a typed `DebateContentPack` (`locale: 'hr'`) with 30 distinct topics x 2-3 prompts (~75 prompts total), 2-3 comedic hints per prompt, 20 `Preokret` twist cards, and 25 `Ubaci riječ` forced words.
- Transposing to English requires only adding `content-en.ts` matching `DebateContentPack` and an `en` UI strings record.
- Host can also add custom debate prompts in the lobby before starting.

## State Machine & Testing

- Pure reducer in `workers/games-worker/games/debate/debate-core.ts` (zero DOM or DO dependencies).
- Server-side timers driven by `GameRoom` alarms + wall-clock `phaseEndsAt` timestamps so TVs and phones render synchronized countdowns and survive reloads.
- Unit tests in `debate-core.test.ts` cover pairing, rotation, secret-state redaction (debater A never sees debater B's secret persona in WebSocket broadcasts!), points shop validation, voting, tie-breaking, persona guess scoring, and match completion.
