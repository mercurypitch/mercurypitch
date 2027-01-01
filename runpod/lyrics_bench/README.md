# Word times for lyrics: the trial of 26 December 2026

Which way gives every word of a song its time, how exact is it, and what does it cost on the GPU we already use?

## Result

22 songs of [JamendoLyrics](https://huggingface.co/datasets/jamendolyrics/jamendolyrics) whose licence has no non-commercial
clause (9 English, 6 French, 5 Spanish, 2 German), 7,421 words with true start and end times. Figures are means over songs.
A missed word counts as outside every limit, and Whisper's median error is over the words it found.
Seconds are for a 4-minute song on an RTX 4090 with the model loaded, without the separation (16 s).

| Way                                    | Gets                        | Median error | Within 100 ms | Within 300 ms | Missed / invented | Seconds |
| -------------------------------------- | --------------------------- | ------------ | ------------- | ------------- | ----------------- | ------- |
| Omnilingual CTC 1B                     | voice, plain lyrics         | 37 ms        | 90%           | 97%           | 0 / 0             | 5.5     |
| Omnilingual CTC 1B                     | full mix, plain lyrics      | 38 ms        | 89%           | 95%           | 0 / 0             | 6.6     |
| Omnilingual CTC 300M                   | voice, plain lyrics         | 38 ms        | 88%           | 96%           | 0 / 0             | 5.3     |
| wav2vec2, one model per language       | voice, plain lyrics         | 48 ms        | 83%           | 96%           | 0 / 0             | 0.9     |
| wav2vec2, one model per language       | voice, lyrics timed by line | 49 ms        | 83%           | 95%           | 0 / 0             | 0.5     |
| wav2vec2, one model per language       | full mix, plain lyrics      | 289 ms       | 72%           | 84%           | 0 / 0             | 1.0     |
| Qwen3-ForcedAligner                    | voice, lyrics timed by line | 76 ms        | 69%           | 86%           | 0 / 0             | 0.4     |
| Qwen3-ForcedAligner                    | voice, plain lyrics         | 3,250 ms     | 40%           | 56%           | 0 / 0             | 0.2     |
| Lyrics joined onto Whisper turbo       | voice, plain lyrics         | 147 ms       | 38%           | 72%           | 0 / 0             | 3.3     |
| The app today (`src/lib/word-sync.ts`) | voice, lyrics timed by line | 342 ms       | 21%           | 51%           | 0 / 0             | browser |
| Whisper large-v3                       | voice only                  | 247 ms       | 7%            | 51%           | 20% / 15%         | 7.2     |
| Whisper large-v3-turbo                 | voice only                  | 122 ms       | 35%           | 66%           | 19% / 15%         | 2.9     |

- With known lyrics, a CTC letter model and one Viterbi pass over the whole song beat everything else in the table, and they don't need line times.
- Without lyrics, nothing here is good enough: every fifth word is missed.
- The Omnilingual seconds are mostly our own Viterbi step carrying all 10,288 letters along. With only the letters a song needs, the 1B model takes 0.4 s
  of the card for a 4-minute song and the 300M model 0.3 s; the step itself then takes about a second in Python on a processor.
- Held words (over 1 s) start within 100 ms in 89% of cases, and their end is 162 ms off (median). In fast runs, 94% are within 100 ms.
- A language model that repairs Whisper's words (`ask_model.py`) and Gemini hearing the voice (`gemini_audio.py`) were tried on one or two songs
  only, too few for the table.
- 2% of the words are more than a second off. They sit together in a few songs, so a product needs a check that marks such lines.

The line times were the true ones moved by up to 0.3 s.

## Lyrics that don't match the recording

The same 22 songs with lyrics damaged by script (`damage.py`, one seed per song). Omnilingual 1B on the separated voice; a word nobody sings
counts in no error. Two songs have no ad-libs, so that row is 20 songs. "Far" are words more than two lines away from the damage, and the last
number beside it is the same words with the right lyrics. With all the damage at once only 539 words in 16 songs are that far away. A line is wrong when nobody sings it there or half its words are over 0.3 s off.

| Lyrics                     | Median error | Within 100 ms | Within 300 ms | Far, within 300 ms (with the right lyrics) | Wrong lines |
| -------------------------- | ------------ | ------------- | ------------- | ------------------------------------------ | ----------- |
| Right                      | 37 ms        | 90%           | 97%           | 97%                                        | 3%          |
| Everything in one block    | 37 ms        | 90%           | 97%           |                                            |             |
| A few wrong words (5%)     | 38 ms        | 89%           | 96%           | 97% (97%)                                  | 3%          |
| Ad-libs left out           | 36 ms        | 92%           | 99%           | 100% (100%)                                | 2%          |
| A repeat missing           | 37 ms        | 89%           | 96%           | 97% (97%)                                  | 4%          |
| Two lines swapped          | 39 ms        | 87%           | 93%           | 97% (97%)                                  | 6%          |
| A repeat too many          | 40 ms        | 85%           | 91%           | 95% (98%)                                  | 16%         |
| All of these but the block | 42 ms        | 83%           | 90%           | 98% (100%)                                 | 17%         |

Can the model's own scores say which lines are wrong? A line's score is the mean probability of its letters where they were placed. The limit was
chosen on six songs and judged on the other sixteen.

| Model and sound | Limit | Wrong lines caught | Good lines accused | Missing blocks found |
| --------------- | ----- | ------------------ | ------------------ | -------------------- |
| 1B, voice       | 0.30  | 70%                | 6%                 | 11 of 16             |
| 1B, voice       | 0.06  | 53%                | 2%                 | 11 of 16             |
| 300M, voice     | 0.20  | 75%                | 8%                 | 8 of 16              |
| 1B, full mix    | 0.11  | 59%                | 4%                 | 5 of 16              |
| 300M, full mix  | 0.22  | 80%                | 19%                | 5 of 16              |

With right lyrics, the first row catches 95% of the wrong lines and accuses 7% of the good ones. With all the damage at once it catches 48%. An extra repeat is
judged strictly: when the extra copy takes the sung place, both copies count as wrong. A missing block is found when 10 or more letters are heard where no line is.

Croatian: no modern recording with free words was found. On a public-domain record from 1917, the scores kept 13 of 31 lines, and on the 66 words of those
the two models agree within 100 ms. That is agreement, not proof. Both models write this language in Latin and Cyrillic letters mixed, so `croatian.py` adds up both spellings of
a letter. Without that the line scores halve.

Three of these figures come from the trial's own log, and their raw files weren't kept: the 0.4 s and 0.3 s of the card, the 66 Croatian words, and
the line scores that halve without both spellings.

Not tested: phone recordings, a modern Croatian song.

## Licences

Omnilingual CTC, wav2vec2 960h, XLSR-53 and Qwen3-ForcedAligner are Apache-2.0, Whisper large-v3 is Apache-2.0, turbo and faster-whisper
are MIT. The MMS aligner is CC BY-NC and was left out. The trial read Omnilingual from a conversion that names no licence. A product should
take Meta's own files or `hf-audio/omniasr-ctc-1b-v2`. The benchmark's word times are MIT; each song has its own licence, named in `songs.json`.

## Files

| File              | What it does                                                                            |
| ----------------- | --------------------------------------------------------------------------------------- |
| `get_songs.py`    | Downloads the 22 songs and their true word times into the folder the others read        |
| `score.py`        | The measure, fixed before the first result. A missed word counts as outside every limit |
| `align_ctc.py`    | wav2vec2 and Omnilingual CTC with the Viterbi pass                                      |
| `align_qwen.py`   | Qwen3-ForcedAligner                                                                     |
| `app_today.py`    | The app's own word sync, run with node                                                  |
| `join_heard.py`   | Known lyrics joined onto what Whisper heard                                             |
| `ask_model.py`    | A language model repairs Whisper's words from text alone                                |
| `gemini_audio.py` | Gemini hears the voice itself                                                           |
| `separate.py`     | The voice alone on a local card, with the live handler's settings                       |
| `damage.py`       | True lyrics damaged the way lyrics from the web are                                     |
| `web_lyrics.py`   | Alignment of damaged lyrics, and the check that marks wrong lines                       |
| `croatian.py`     | One record from 1917, with a click track to judge by ear                                |
| `worker.py`       | RunPod worker. It runs inside the live separation image and calls its `handler.py`      |
| `runpod_trial.py` | Creates a test endpoint, runs the songs, watches the balance, removes the endpoint      |

Songs are called by their row in the benchmark's list (`jl00` to `jl72`). No lyrics or titles belong in this folder.

Tests: `python -m pytest runpod/lyrics_bench` (needs numpy and soundfile).
