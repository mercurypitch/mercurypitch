# Kviz na Eks (Party Pub Quiz) — Game Design & Implementation Plan

A comedy-first Croatian party pub quiz for 2 to 20 players (solo or teams) on one TV + personal phones. Built second on top of the shared `workers/games-worker/` platform.

## 6 Flavor Characters (Mood x Taste)

Players pick their flavor + enter their name on join (duplicates allowed so large parties never block). Each flavor has a Voice-Twin style portrait and neon player accent:

1. `ljuti-feferon` — **Ljuti Feferon** (Angry / Spicy)
2. `kiseli-krastavac` — **Kiseli Krastavac** (Depressed Overthinker / Sour)
3. `slatki-muljator` — **Slatki Muljator** (Sly Cheater / Smooth Sweet-Talker)
4. `gorki-genijalac` — **Gorki Genijalac** (Smartass / Bitter Espresso)
5. `slani-kaos` — **Slani Kaos** (Chaotic Party Animal / Salty Wildcard)
6. `hladni-spricer` — **Hladni Špricer** (Unbothered Chill / Cold Spritz)

## Host Setup Options

- **Answer timer:** 15s to 600s (10 min max; default 30s), starts after the question is revealed/read (optional "Read first, then start timer" host gate).
- **Topic selection:** Checkbox picker over Croatian party topics; packs and topics take turns, and every question is one the room has not seen yet, also across games. Once a selection is played out, its oldest questions come back first. The lobby shows the host what is left and offers a reset.
- **Deck selector:** Built-in Croatian starter deck now; custom host-authored deck JSON / pre-show entry builder supported by the same `QuizDeck` schema.
- **Play mode:** Solo (each phone is one player) or Teams (players join a named team or share one phone).
- **Steal toggle (`stealEnabled`):** Enables the `Krađa` wager mechanic.

During the show the host can skip a question until its answer is out (**Preskoči pitanje**): same place in the show, and points and charges spent on it come back.

## Party-Style Question Formats

1. `choice` — Multiple choice (4 options, party/comedy twists rather than dry trivia).
2. `estimate` — Closest number/price/year guess; nearest answer wins full points, close runner-up earns half.
3. `type` — Free-text answer with Croatian diacritic-insensitive fuzzy matching (`c/č/ć`, `d/đ`, `s/š`, `z/ž`) plus a Host **"Priznaj odgovor"** override button on the reveal screen.
4. `image` — Visual clue on TV or 4-image pick on phones.
5. `two_lies` — Two fake claims and one absurd real Croatian fact/headline.

## Points-In, Points-Out Economy

- **Points In:** Correct answer earns base **+100 bodova**, optional speed bonus (up to +40), and streak bonus (+25 from 3 in a row).
- **Points Out (on phone before locking in an answer):**
  - **Hint 1 (-25 bodova):** Reveals a private clue (or eliminates 2 wrong options on `choice`).
  - **Hint 2 (-50 bodova):** Stronger giveaway clue (or letter mask on `type`).
  - **Preskoči / Štit (-40 bodova):** Preserves streak and skips risk on a tough question.
  - **Krađa (Wager Steal, -30 bodova fee, cooldown every 3 rounds):** Target another player before locking in. If you answer right and your target misses, you steal **100 bodova** from them; if they nail it, you lose the 30-point fee.

## Implementation Order (Phase 2, after Debate pilot TV test)

1. Pure quiz reducer (`quiz-core.ts`) + Croatian fuzzy answer matcher + unit tests.
2. Blind Croatian party deck (`content-hr.ts`, ~60 questions across 8 topics covering all 5 formats).
3. TV stage renderer (big question typography, countdown bar, image support, answer distribution chart, steal callouts, leaderboard).
4. Phone controller (flavor picker, question inputs, private hint drawer, steal target picker, host controls + custom entry form).
