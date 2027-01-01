# ============================================================
# Word times: when each word of known lyrics is sung
# ============================================================
# Runs after the separation, on the voice it produced. A letter model (Meta's
# Omnilingual CTC 1B, Apache-2.0) says for every 20 ms which letter it hears,
# and one pass over the whole song lays the letters of the lyrics on them.
# The lyrics need no times of their own.
#
# Rules this file keeps:
#   * It is OFF unless UVR_WORD_TIMES is set on the endpoint.
#   * `for_job` never raises. A song whose words can't be timed is still a
#     separated song, so the answer then says why and nothing else changes.
#   * The answer holds times and scores, never a word of the lyrics, and no
#     log line holds one either.
#   * Time and memory have a limit, checked inside the long loops. What hangs
#     where no check is, on the card for one, is left behind (`for_job`).
#
# The measure behind the numbers in here is runpod/lyrics_bench (22 songs,
# 7,421 words): 37 ms median error, 97 % of the words within 300 ms.
#
# Tests: python -m pytest runpod/test_word_times.py
from __future__ import annotations

import logging
import os
import re
import subprocess
import threading
import time
import unicodedata
from typing import Any, Optional

from word_model import MODEL_FILE, build_network

logger = logging.getLogger("runpod-uvr")

# ── Configuration (env) ─────────────────────────────────────────
# "1" times words on a graphics card, "cpu" on a processor too (slow, for a
# local try). Anything else is off.
SWITCH = os.getenv("UVR_WORD_TIMES", "0").strip().lower()
# The step gives up after this long, whatever it is doing.
MAX_SECONDS = float(os.getenv("UVR_WORD_TIMES_MAX_SECONDS", "60"))
# How much later the job goes on without a step that didn't.
GRACE_SECONDS = 5.0

SAMPLE_RATE = 16_000
FRAME = 320  # samples the model turns into one answer
HOP = FRAME / SAMPLE_RATE
WINDOW_SECONDS, CONTEXT_SECONDS = 20, 2

# What a job may bring.
MAX_LINES, MAX_WORDS, MAX_WORD_LENGTH = 1_000, 5_000, 80
# Frames x letters of the path's table, one byte each.
MAX_TABLE_BYTES = 600 * 1024 * 1024

# Cost of a frame that carries singing no line has, allowed between lines.
SKIPPED_SINGING = 2.0
# A line whose letters were heard with less than this on average is marked:
# over the bench's damaged lyrics it catches 70 % of the lines that are wrong
# and accuses 6 % of the good ones.
SURE_FROM = 0.30
# A word lasts until the next one or until the voice is this quiet (dB under
# the song's loud parts) for this long.
QUIET_DB, QUIET_SECONDS = -17.0, 0.12

# The model writes Croatian, Serbian and Bosnian in Latin and in Cyrillic
# letters, mixed within one word. Both spellings of a letter count together,
# or the scores of a well-sung line halve.
TWINS = dict(zip("абвгдђежзијклмнопрстћуфхцчш", "abvgdđežzijklmnoprstćufhcčš"))


class Refused(Exception):
    """The step can't be done for this song; the text is a fixed code."""


# A step that was left behind. While it hangs, no other one starts.
_hanging: Optional[threading.Thread] = None


def hangs() -> bool:
    return _hanging is not None and _hanging.is_alive()


def enabled(device: str) -> bool:
    return SWITCH == "cpu" or (SWITCH in ("1", "true", "on") and device == "cuda")


# ── Lyrics ──────────────────────────────────────────────────────


def read_lines(raw: Any) -> list[list[str]]:
    """The job's `lyrics_lines`, checked: a list of lines, each a list of words."""
    if not isinstance(raw, list) or not 0 < len(raw) <= MAX_LINES:
        raise Refused("lyrics-refused")
    words = 0
    for line in raw:
        if not isinstance(line, list):
            raise Refused("lyrics-refused")
        words += len(line)
        if words > MAX_WORDS or not all(
            isinstance(w, str) and 0 < len(w) <= MAX_WORD_LENGTH for w in line
        ):
            raise Refused("lyrics-refused")
    if words == 0:
        raise Refused("lyrics-refused")
    return raw


def _plain(word: str) -> str:
    """Small letters without accents or punctuation."""
    word = unicodedata.normalize(
        "NFKD", word.lower().replace("ß", "ss").replace("œ", "oe")
    )
    return re.sub(
        r"[^\w]", "", "".join(c for c in word if not unicodedata.combining(c))
    )


def _sung(word: str) -> str:
    """The word without what nobody sings. The model knows brackets, quotes and
    digits too: a word spelled with its "(" would start where the sign fits
    best, seconds before it is sung. An apostrophe stays inside a word."""
    word = re.sub("[\u2019\u02bc]", "'", unicodedata.normalize("NFC", word))
    kept = "".join(c for c in word if c == "'" or unicodedata.category(c)[0] in "LM")
    return kept.strip("'")


def _forms(word: str) -> tuple[str, str, str, str]:
    """The spellings to try, the closest first."""
    sung, plain = _sung(word), _sung(_plain(word))
    return sung.lower(), sung.upper(), plain, plain.upper()


def spell(word: str, letters: dict[str, int]) -> list[int]:
    """The model's numbers for a word's letters, or none for "77" and the like."""
    enough = max(1, len(_plain(word)) - 1)
    for form in _forms(word):
        ids = [letters[c] for c in form if c in letters]
        if len(ids) >= enough:
            return ids
    return []


# ── The letter model ────────────────────────────────────────────

_model: Any = None
_letters: dict[str, int] = {}
_BLANK = 0


def load(device: str) -> None:
    """Loads the model once per worker. Kept in half precision on a card."""
    global _model, _letters
    if _model is not None:
        return
    import torch

    t0 = time.time()
    data = torch.load(MODEL_FILE, map_location="cpu", mmap=True, weights_only=True)
    net = build_network()
    net.load_state_dict(data["state"], assign=True)
    net.requires_grad_(False).eval()
    _model = net.to(device) if device == "cuda" else net.float()
    _letters = dict(data["letters"])
    logger.info("Loaded the word-times model in %.1fs (%s)", time.time() - t0, device)


def init_worker(device: str) -> None:
    """Loads the model as the worker starts, when the step is on, so that the
    first song doesn't wait for it. A failure here waits for the first song."""
    if not enabled(device):
        return
    try:
        load(device)
    except Exception as exc:
        logger.error("Word-times model not loaded: %s", type(exc).__name__)


def hear(voice: Any, wanted: list[str], deadline: float) -> tuple[Any, Any]:
    """Log-probability per 20 ms of every letter in `wanted` and, last, of the
    blank; and beside it that of any letter at all. In windows, each with some
    sound before and after it."""
    import numpy as np
    import torch

    device, kind = _model.aux.weight.device, _model.aux.weight.dtype
    columns = [_letters[c] for c in wanted] + [_BLANK]
    other_script = {a: b for a, b in TWINS.items()} | {b: a for a, b in TWINS.items()}
    twins = [
        (i, _letters[other_script[c]])
        for i, c in enumerate(wanted)
        if other_script.get(c) in _letters
    ]
    window, context = WINDOW_SECONDS * SAMPLE_RATE, CONTEXT_SECONDS * SAMPLE_RATE
    kept, any_letter = [], []
    for start in range(0, len(voice), window):
        if time.time() > deadline:
            raise Refused("took-too-long")
        low = max(0, start - context)
        piece = voice[low : start + window + context]
        if len(piece) < 800:
            break
        piece = (piece - piece.mean()) / (piece.std() + 1e-7)
        with torch.inference_mode():
            heard = _model(torch.from_numpy(piece)[None].to(device, kind))[0][0]
            heard = heard.float().log_softmax(-1)
            first = (start - low) // FRAME
            count = min(window, len(voice) - start) // FRAME
            heard = heard[first : first + count]
            part = heard[:, columns]
            for i, twin in twins:
                part[:, i] = torch.logaddexp(part[:, i], heard[:, twin])
            heard[:, _BLANK] = float("-inf")
            kept.append(part.cpu().numpy())
            any_letter.append(heard.logsumexp(-1).cpu().numpy())
    if not kept:
        raise Refused("no-voice")
    return np.concatenate(kept), np.concatenate(any_letter)


# ── The path ────────────────────────────────────────────────────


def best_path(
    heard: Any, any_letter: Any, ids: list[int], line_starts: list[int], deadline: float
) -> Any:
    """For every frame, the place in `ids` that is sung there, or -1. The
    letters come in order, each at least once; before a line's first letter
    and after the last one, singing that no line has may be skipped.

    `heard` has one column per letter and the blank in the last one; `ids` are
    column numbers.
    """
    import numpy as np

    frames, count = len(heard), len(ids)
    if frames < count + 2:
        raise Refused("lyrics-too-long")
    if frames * (count + 1) > MAX_TABLE_BYTES:
        raise Refused("song-too-long")
    ids = np.asarray(ids)
    gap = heard[:, -1]
    open_gap = np.maximum(gap, any_letter - SKIPPED_SINGING)
    opens = np.zeros(count + 1, bool)
    opens[line_starts] = opens[0] = opens[count] = True
    # Two equal letters in a row need a blank between them.
    doubled = np.r_[False, ids[1:] == ids[:-1]]

    never = -1e9
    # between[i]: waiting before letter i. on[i]: letter i sounds.
    between, on = np.full(count + 1, never), np.full(count, never)
    between[0], on[0] = open_gap[0], heard[0, ids[0]]
    # One byte per place: bit 0 says how `between` was reached, bits 1-2 `on`.
    how = np.zeros((frames, count + 1), np.uint8)
    before, step = np.full(count + 1, never), np.full(count, never)
    for t in range(1, frames):
        if t % 2_000 == 0 and time.time() > deadline:
            raise Refused("took-too-long")
        before[1:] = on
        left = before > between
        step[1:] = on[:-1]
        step[doubled] = never
        stay, enter = on, between[:-1]
        best = np.maximum(np.maximum(stay, enter), step)
        # Ties go to staying, then to entering from the gap.
        choice = np.where(stay >= best, 0, np.where(enter >= best, 1, 2))
        row = how[t]
        row[:] = left
        row[:count] |= (choice << 1).astype(np.uint8)
        between = np.maximum(between, before) + np.where(opens, open_gap[t], gap[t])
        on = best + heard[t, ids]

    path = np.full(frames, -1)
    sounding = on[-1] > between[-1]
    i = count - 1 if sounding else count
    for t in range(frames - 1, -1, -1):
        bits = how[t, i]
        if sounding:
            path[t] = i
            move = bits >> 1
            if move == 1:
                sounding = False
            elif move == 2:
                i -= 1
        elif bits & 1:
            sounding = True
            i -= 1
    return path


# ── Times ───────────────────────────────────────────────────────


def _fill(starts: list[Optional[float]]) -> list[float]:
    """Words without letters ("77") get a time between their neighbours."""
    known = [i for i, s in enumerate(starts) if s is not None]
    out = list(starts)
    for i, s in enumerate(starts):
        if s is not None:
            continue
        a = max((k for k in known if k < i), default=None)
        b = min((k for k in known if k > i), default=None)
        if a is None:
            out[i] = max(0.0, starts[b] - 0.2 * (b - i))
        elif b is None:
            out[i] = starts[a] + 0.2 * (i - a)
        else:
            out[i] = starts[a] + (starts[b] - starts[a]) * (i - a) / (b - a)
    return out  # type: ignore[return-value]


def _ends(starts: list[float], voice: Any) -> list[float]:
    """A word lasts until the next one starts or the voice falls silent."""
    import numpy as np

    hop = SAMPLE_RATE // 100
    n = len(voice) // hop
    loud = np.sqrt((voice[: n * hop].reshape(n, hop) ** 2).mean(1) + 1e-12)
    loud = np.convolve(loud, np.ones(5) / 5, "same")
    quiet = 20 * np.log10(loud / np.percentile(loud, 95)) < QUIET_DB
    need = int(QUIET_SECONDS * 100)
    # silent[i]: quiet from i on for `need` hundredths.
    run = np.convolve(quiet, np.ones(need), "full")[need - 1 :] if n else quiet
    silent = run >= need - 1e-6
    out = []
    for i, s in enumerate(starts):
        following = starts[i + 1] if i + 1 < len(starts) else len(voice) / SAMPLE_RATE
        a, b = int((s + 0.08) * 100), min(int(following * 100), n - need)
        stops = np.flatnonzero(silent[a:b]) if b > a else []
        end = (a + int(stops[0])) / 100 if len(stops) else following
        out.append(max(s + 0.05, end))
    return out


def time_words(voice: Any, lines: list[list[str]], deadline: float) -> list[dict]:
    """Starts and ends of every word and one score per line, in seconds."""
    import numpy as np

    wanted = sorted({c for line in lines for w in line for c in "".join(_forms(w))})
    wanted = [c for c in wanted if c in _letters]
    at = {c: i for i, c in enumerate(wanted)}
    ids: list[int] = []
    owner: list[int] = []
    line_starts: list[int] = []
    word = 0
    for line in lines:
        line_starts.append(len(ids))
        for w in line:
            letters = spell(w, at)
            ids += letters
            owner += [word] * len(letters)
            word += 1
    if not ids:
        raise Refused("no-letters")

    heard, any_letter = hear(voice, wanted, deadline)
    path = best_path(heard, any_letter, ids, line_starts, deadline)

    starts: list[Optional[float]] = [None] * word
    clear = np.zeros(len(ids))
    for t in np.flatnonzero(path >= 0):
        i = path[t]
        clear[i] = max(clear[i], float(np.exp(heard[t, ids[i]])))
        if starts[owner[i]] is None:
            starts[owner[i]] = float(t) * HOP
    filled = _fill(starts)
    ends = _ends(filled, voice)
    of_word: dict[int, list[float]] = {}
    for i, w in enumerate(owner):
        of_word.setdefault(w, []).append(clear[i])

    out, k = [], 0
    for line in lines:
        span = range(k, k + len(line))
        k += len(line)
        scores = [float(np.mean(of_word[w])) for w in span if w in of_word]
        score = float(np.mean(scores)) if scores else 0.0
        out.append(
            {
                "s": [round(filled[w], 2) for w in span],
                "e": [round(ends[w], 2) for w in span],
                "score": round(score, 2),
                "sure": score >= SURE_FROM,
            }
        )
    return out


def read_voice(path: str, deadline: float) -> Any:
    """The voice stem as 16 kHz mono."""
    import numpy as np

    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-nostdin", "-i", path, "-ac", "1"]
        + ["-ar", str(SAMPLE_RATE), "-f", "f32le", "-"],
        capture_output=True,
        check=True,
        timeout=max(1.0, deadline - time.time()),
    ).stdout
    return np.frombuffer(raw, np.float32).copy()


def for_job(voice_path: Optional[str], raw_lines: Any, device: str) -> dict[str, Any]:
    """The answer's `word_times`: {"lines": [...]} or {"error": code}.

    Never raises and never waits for ever: by the time this runs the song is
    separated and paid for. So the step has a thread of its own.
    """
    global _hanging
    if hangs():
        return {"error": "took-too-long"}
    answer: dict[str, Any] = {}

    def step() -> None:
        answer.update(_answer(voice_path, raw_lines, device))

    try:
        thread = threading.Thread(target=step, name="word-times", daemon=True)
        thread.start()
        thread.join(MAX_SECONDS + GRACE_SECONDS)
    except Exception as exc:
        logger.error("Words not timed: %s", type(exc).__name__)
        return {"error": "failed"}
    if thread.is_alive():
        _hanging = thread
        logger.error("Words not timed: the step hangs and is left behind")
        return {"error": "took-too-long"}
    return answer or {"error": "failed"}


def _answer(
    voice_path: Optional[str], raw_lines: Any, device: str
) -> dict[str, Any]:
    t0 = time.time()
    try:
        if voice_path is None:
            raise Refused("no-voice")
        lines = read_lines(raw_lines)
        deadline = t0 + MAX_SECONDS
        load(device)
        out = time_words(read_voice(voice_path, deadline), lines, deadline)
        logger.info(
            "Timed %d words in %d lines (%d not sure) in %.1fs",
            sum(len(line["s"]) for line in out),
            len(out),
            sum(not line["sure"] for line in out),
            time.time() - t0,
        )
        return {"lines": out}
    except Refused as exc:
        logger.warning("Words not timed: %s", exc)
        return {"error": str(exc)}
    except BaseException as exc:
        # The type alone: a message could quote the lyrics, and a thread prints
        # the one of anything that gets past here.
        logger.error("Words not timed: %s", type(exc).__name__)
        _free_memory()
        return {"error": "failed"}


def _free_memory() -> None:
    """After running out of memory on the card, leaves it to the next song."""
    try:
        import torch

        if torch.cuda.is_available():
            torch.cuda.empty_cache()
    except Exception:
        pass
