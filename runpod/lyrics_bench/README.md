# Word times for lyrics: the trial of 26 December 2026

Which way gives every word of a song its time, how exact is it, and what does it cost on the GPU we already use?

## Result

22 songs of [JamendoLyrics](https://huggingface.co/datasets/jamendolyrics/jamendolyrics) whose licence has no non-commercial
clause (9 English, 6 French, 5 Spanish, 2 German), 7,421 words with true start and end times. Figures are means over songs.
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
| Lyrics joined onto Whisper turbo       | voice, plain lyrics         | 147 ms       | 38%           | 72%           | 0 / 0             | 2.9     |
| The app today (`src/lib/word-sync.ts`) | voice, lyrics timed by line | 342 ms       | 21%           | 51%           | 0 / 0             | browser |
| Whisper large-v3                       | voice only                  | 247 ms       | 7%            | 51%           | 20% / 15%         | 7.2     |
| Whisper large-v3-turbo                 | voice only                  | 122 ms       | 35%           | 66%           | 19% / 15%         | 2.9     |

- With known lyrics, a CTC letter model and one Viterbi pass over the whole song beat everything else, and they don't need line times.
- Without lyrics, nothing here is good enough: every fifth word is missed.
- The Omnilingual seconds are mostly our own Viterbi step, which carries all 10,288 letters of the model along. It only needs the song's own.
- Held words (over 1 s) start within 100 ms in 89% of cases, and their end is 162 ms off (median). In fast runs, 94% are within 100 ms.
- 2% of the words are more than a second off. They sit together in a few songs, so a product needs a check that marks such lines.

Not tested: lyrics that don't match the recording, Croatian, phone recordings. The line times were the true ones moved by up to 0.3 s.

## Licences

Omnilingual CTC, wav2vec2 960h, XLSR-53 and Qwen3-ForcedAligner are Apache-2.0, Whisper large-v3 is Apache-2.0, turbo and faster-whisper
are MIT. The MMS aligner is CC BY-NC and was left out. The trial read Omnilingual from a conversion that names no licence. A product should
take Meta's own files or `hf-audio/omniasr-ctc-1b-v2`.

## Files

| File              | What it does                                                                            |
| ----------------- | --------------------------------------------------------------------------------------- |
| `score.py`        | The measure, fixed before the first result. A missed word counts as outside every limit |
| `align_ctc.py`    | wav2vec2 and Omnilingual CTC with the Viterbi pass                                      |
| `align_qwen.py`   | Qwen3-ForcedAligner                                                                     |
| `app_today.py`    | The app's own word sync, run with node                                                  |
| `join_heard.py`   | Known lyrics joined onto what Whisper heard                                             |
| `ask_model.py`    | A language model repairs Whisper's words from text alone                                |
| `gemini_audio.py` | Gemini hears the voice itself                                                           |
| `separate.py`     | The voice alone on a local card, with the live handler's settings                       |
| `worker.py`       | RunPod worker. It runs inside the live separation image and calls its `handler.py`      |
| `runpod_trial.py` | Creates a test endpoint, runs the songs, watches the balance, removes the endpoint      |

Songs are called by their row in the benchmark's list (`jl00` to `jl72`). No lyrics or titles belong in this folder.

Tests: `python -m pytest runpod/lyrics_bench` (needs numpy, soundfile, torch and transformers).
