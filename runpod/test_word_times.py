"""Word times: the path, the answer, and that the step never costs a song.

No GPU, no weights. The letters the model would hear are made up here, and so
are all lyrics.

Run:  python -m pytest runpod/test_word_times.py
Needs numpy; the tests of `hear` also need torch and are skipped without it.
"""

from __future__ import annotations

import base64
import importlib.util
import itertools
import json
import logging
import os
import sys
import time
import types

import pytest

np = pytest.importorskip("numpy")

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

import word_times as wt  # noqa: E402

LETTERS = {c: i for i, c in enumerate("_abcdefghijklmnopqrstuvwxyzčž")}
NEVER = float("inf")


def sheet(frames: str, letters: str, clear: float = 0.94):
    """What the model hears: one letter per 20 ms, "_" for none. Columns are
    `letters`, then the blank; beside it the log-probability of any letter."""
    wide = {c: i for i, c in enumerate(letters)}
    rest = (1 - clear) / len(letters)
    p = np.full((len(frames), len(letters) + 1), rest)
    for t, c in enumerate(frames):
        p[t, wide.get(c, len(letters))] = clear
    return np.log(p), np.log(p[:, :-1].sum(1))


def heard_as(monkeypatch, frames: str, clear: float = 0.94):
    """time_words with a model that hears `frames`."""
    monkeypatch.setattr(wt, "_letters", LETTERS)

    def hear(_voice, wanted, _deadline):
        # A letter outside the lyrics is heard as some other letter.
        extra = sorted(set(frames) - set(wanted) - {"_"})
        table, any_letter = sheet(frames, "".join(wanted + extra), clear)
        keep = list(range(len(wanted))) + [table.shape[1] - 1]
        return table[:, keep], any_letter

    monkeypatch.setattr(wt, "hear", hear)
    return np.ones(len(frames) * wt.FRAME, np.float32)


def starts(lines):
    return [round(s / wt.HOP) for line in lines for s in line["s"]]


# ── The path ─────────────────────────────────────────────────────


def test_letters_land_on_their_frames_also_doubled_ones():
    table, any_letter = sheet("_a_a__bb_c", "abc")
    path = wt.best_path(table, any_letter, [0, 0, 1, 2], [0], NEVER)
    assert [path.tolist().index(i) for i in range(4)] == [1, 3, 6, 9]


def test_singing_between_lines_is_skipped_but_not_inside_one():
    table, any_letter = sheet("cc_c_a_b_ccc", "abc")
    path = wt.best_path(table, any_letter, [0, 1], [0], NEVER)
    assert [path.tolist().index(i) for i in range(2)] == [5, 7]


def _worth(path, table, any_letter, ids, opens):
    """The path's value by the rules, or None when it breaks one."""
    total, last = 0.0, -1
    for t, place in enumerate(path):
        letter, i = place
        if letter:
            # The next letter, or the same one still sounding.
            if i != last + 1 and not (i == last and path[t - 1] == (True, i)):
                return None
            step = t > 0 and path[t - 1] == (True, i - 1)
            if step and ids[i] == ids[i - 1]:
                return None
            total += table[t, ids[i]]
            last = i
        else:
            if i != last + 1:
                return None
            gap = table[t, -1]
            total += max(gap, any_letter[t] - wt.SKIPPED_SINGING) if i in opens else gap
    return total if last == len(ids) - 1 else None


def test_the_path_is_the_best_of_all_paths():
    """Against every possible path of small made-up songs."""
    rng = np.random.default_rng(7)
    for ids, line_starts in (([0, 1], [0]), ([0, 0], [0, 1]), ([1, 0, 1], [0, 2])):
        places = [(True, i) for i in range(len(ids))]
        places += [(False, i) for i in range(len(ids) + 1)]
        for _ in range(4):
            p = rng.dirichlet(np.ones(4) * 0.5, 5)  # two letters, another one, blank
            table = np.log(p[:, [0, 1, 3]] + 1e-9)
            any_letter = np.log(p[:, :3].sum(1) + 1e-9)
            opens = {0, len(ids), *line_starts}
            values = (
                _worth(path, table, any_letter, ids, opens)
                for path in itertools.product(places, repeat=5)
            )
            best = max(v for v in values if v is not None)
            found = wt.best_path(table, any_letter, ids, line_starts, NEVER)
            sung, seen = [], -1
            for i in found:
                sung.append((True, int(i)) if i >= 0 else (False, seen + 1))
                seen = max(seen, int(i))
            got = _worth(sung, table, any_letter, ids, opens)
            assert got == pytest.approx(best, abs=1e-5)


def test_a_song_too_long_for_the_table_is_refused(monkeypatch):
    table, any_letter = sheet("a" * 50, "ab")
    monkeypatch.setattr(wt, "MAX_TABLE_BYTES", 100)
    with pytest.raises(wt.Refused, match="song-too-long"):
        wt.best_path(table, any_letter, [0, 1], [0], NEVER)


def test_the_path_stops_at_the_deadline():
    table, any_letter = sheet("a" * 2_100, "ab")
    with pytest.raises(wt.Refused, match="took-too-long"):
        wt.best_path(table, any_letter, [0, 1], [0], time.time() - 1)


# ── Words and lines ──────────────────────────────────────────────


def test_every_word_gets_its_start_and_a_line_its_score(monkeypatch):
    voice = heard_as(monkeypatch, "__de__bo__" + "_ka__mi___")
    out = wt.time_words(voice, [["De", "bo,"], ["ka", "mi"]], NEVER)
    assert starts(out) == [2, 6, 11, 15]
    assert [line["sure"] for line in out] == [True, True]
    assert all(a <= b for line in out for a, b in zip(line["s"], line["e"]))


def test_a_line_nobody_sings_is_marked_and_the_others_are_not(monkeypatch):
    voice = heard_as(monkeypatch, "__de_bo______" + "_" * 20 + "_ka_mi__")
    lines = [["de", "bo"], ["fus", "gul", "pry"], ["ka", "mi"]]
    out = wt.time_words(voice, lines, NEVER)
    assert [line["sure"] for line in out] == [True, False, True]
    assert starts(out)[:2] == [2, 5] and starts(out)[-2:] == [34, 37]


def test_a_word_without_letters_gets_a_time_between(monkeypatch):
    voice = heard_as(monkeypatch, "_de________bo_")
    (line,) = wt.time_words(voice, [["de", "77", "bo"]], NEVER)
    assert line["s"][0] < line["s"][1] < line["s"][2]


def test_a_word_ends_when_the_voice_falls_silent():
    sr = wt.SAMPLE_RATE
    voice = np.r_[np.ones(sr // 2), np.zeros(sr // 2), np.ones(sr)].astype("float32")
    ends = wt._ends([0.0, 1.0, 1.5], voice)
    assert abs(ends[0] - 0.5) < 0.06 and ends[1] == 1.5 and abs(ends[2] - 2) < 0.2


def test_lyrics_without_a_known_letter_are_refused(monkeypatch):
    voice = heard_as(monkeypatch, "__de__")
    with pytest.raises(wt.Refused, match="no-letters"):
        wt.time_words(voice, [["77", "!!"]], NEVER)


# ── What the model hears ─────────────────────────────────────────


def test_both_spellings_of_a_croatian_letter_count_together(monkeypatch):
    torch = pytest.importorskip("torch")
    letters = {"a": 1, "č": 2, "а": 3, "ч": 4}  # 3 and 4 are Cyrillic

    class Net:
        aux = types.SimpleNamespace(weight=torch.zeros(1))

        def __call__(self, x):
            share = torch.tensor([0.1, 0.05, 0.3, 0.05, 0.5]).log()
            return share.repeat(1, x.shape[1] // wt.FRAME, 1), None

    monkeypatch.setattr(wt, "_model", Net())
    monkeypatch.setattr(wt, "_letters", letters)
    voice = np.random.default_rng(1).normal(size=wt.SAMPLE_RATE).astype("float32")
    heard, any_letter = wt.hear(voice, ["a", "č"], NEVER)
    assert np.exp(heard[0]) == pytest.approx([0.1, 0.8, 0.1], abs=1e-4)
    assert np.exp(any_letter[0]) == pytest.approx(0.9, abs=1e-4)
    from_cyrillic, _ = wt.hear(voice, ["ч"], NEVER)
    assert np.exp(from_cyrillic[0, 0]) == pytest.approx(0.8, abs=1e-4)


def test_windows_join_without_a_gap(monkeypatch):
    torch = pytest.importorskip("torch")

    class Net:
        """Hears how far into the song a frame is, from the sound itself."""

        aux = types.SimpleNamespace(weight=torch.zeros(1))

        def __call__(self, x):
            frames = x[:, :: wt.FRAME]
            return torch.stack([torch.zeros_like(frames), frames * 50], -1), None

    monkeypatch.setattr(wt, "_model", Net())
    monkeypatch.setattr(wt, "_letters", {"a": 1})
    seconds = 50
    voice = np.linspace(-1, 1, seconds * wt.SAMPLE_RATE, dtype="float32")
    heard, _ = wt.hear(voice, ["a"], NEVER)
    assert len(heard) == seconds * 50


# ── A job ────────────────────────────────────────────────────────

GOOD = [["de", "bo"]]


@pytest.mark.parametrize(
    "raw",
    [
        None,
        "de bo",
        [],
        [[]],
        ["de bo"],
        [["de", 3]],
        [["de", ""]],
        [["x" * (wt.MAX_WORD_LENGTH + 1)]],
        [["de"]] * (wt.MAX_LINES + 1),
        [["de"] * (wt.MAX_WORDS + 1)],
    ],
)
def test_lyrics_of_another_shape_or_size_are_refused(raw):
    assert wt.for_job("voice.flac", raw, "cpu") == {"error": "lyrics-refused"}


def test_any_failure_is_an_answer_and_the_log_keeps_the_lyrics_out(monkeypatch, caplog):
    def broken(_device):
        raise RuntimeError("no place for the word fusgul")

    monkeypatch.setattr(wt, "load", broken)
    with caplog.at_level(logging.DEBUG):
        assert wt.for_job("voice.flac", [["fusgul"]], "cuda") == {"error": "failed"}
    assert "RuntimeError" in caplog.text and "fusgul" not in caplog.text


def test_the_answer_and_the_log_hold_no_word_of_the_lyrics(monkeypatch, caplog):
    voice = heard_as(monkeypatch, "__fusgul__kamitra__")
    monkeypatch.setattr(wt, "load", lambda _device: None)
    monkeypatch.setattr(wt, "read_voice", lambda *_: voice)
    with caplog.at_level(logging.DEBUG):
        answer = wt.for_job("voice.flac", [["fusgul", "kamitra"]], "cpu")
    assert len(answer["lines"][0]["s"]) == 2
    said = (json.dumps(answer) + caplog.text).lower()
    assert "fusgul" not in said and "kamitra" not in said


@pytest.mark.parametrize(
    "switch,device,on",
    [("0", "cuda", False), ("", "cuda", False), ("1", "cuda", True),
     ("1", "cpu", False), ("cpu", "cpu", True)],
)
def test_the_switch(monkeypatch, switch, device, on):
    monkeypatch.setattr(wt, "SWITCH", switch)
    assert wt.enabled(device) is on


# ── Inside the separation ────────────────────────────────────────


class FakeSeparator:
    def __init__(self, job_dir):
        self.job_dir = job_dir

    def separate(self, _path):
        for stem in ("Vocals", "Instrumental"):
            with open(os.path.join(self.job_dir, f"x_({stem})_m.flac"), "wb") as fh:
                fh.write(stem.encode())
        return []


@pytest.fixture
def run(monkeypatch, tmp_path):
    """Runs the handler with a separator that only writes two files."""
    sys.modules.setdefault("runpod", types.ModuleType("runpod"))
    sys.modules["runpod"].serverless = types.SimpleNamespace(start=lambda *a, **k: None)
    spec = importlib.util.spec_from_file_location(
        "_mp_handler_words", os.path.join(HERE, "handler.py")
    )
    handler = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(handler)
    monkeypatch.setattr(handler, "WORK_DIR", str(tmp_path))
    monkeypatch.setattr(handler, "_detect_device", lambda: "cuda")
    monkeypatch.setattr(handler, "_audio_duration", lambda _p: 30.0)
    monkeypatch.setattr(
        handler, "_get_separator", lambda _s, job_dir, _f, _q: FakeSeparator(job_dir)
    )
    monkeypatch.setattr(wt, "SWITCH", "1")
    audio = base64.b64encode(b"sound").decode()

    def go(**more):
        job = {"audio_base64": audio, "filename": "x.mp3", **more}
        return handler.handler({"id": "job", "input": job})

    return go


def stems(answer):
    return sorted(s["stem"] for s in answer["stems"])


def test_the_step_gets_the_voice_and_its_answer_goes_along(run, monkeypatch):
    seen = {}

    def for_job(path, lines, device):
        with open(path, "rb") as fh:
            seen.update(voice=fh.read(), lines=lines, device=device)
        return {"lines": [{"s": [1.0], "e": [1.2], "score": 0.9, "sure": True}]}

    monkeypatch.setattr(wt, "for_job", for_job)
    answer = run(lyrics_lines=GOOD)
    assert seen == {"voice": b"Vocals", "lines": GOOD, "device": "cuda"}
    assert answer["word_times"]["lines"][0]["s"] == [1.0]
    assert stems(answer) == ["instrumental", "vocal"]
    assert "word_times" in answer["timings"]


def test_a_step_that_breaks_leaves_the_song_as_it_was(run, monkeypatch):
    without = run()

    def broken(_device):
        raise MemoryError("the card is full")

    monkeypatch.setattr(wt, "load", broken)
    answer = run(lyrics_lines=GOOD)
    assert answer.pop("word_times") == {"error": "failed"}
    assert answer["stems"] == without["stems"]


@pytest.mark.parametrize(
    "switch,more",
    [
        ("0", {"lyrics_lines": GOOD}),
        ("1", {}),
        ("1", {"lyrics_lines": GOOD, "source_stem": "instrumental"}),
    ],
)
def test_nothing_runs_when_it_is_off_or_there_is_nothing_to_time(
    run, monkeypatch, switch, more
):
    def for_job(*_a):
        raise AssertionError("must not run")

    monkeypatch.setattr(wt, "SWITCH", switch)
    monkeypatch.setattr(wt, "for_job", for_job)
    answer = run(**more)
    assert "word_times" not in answer and "word_times" not in answer["timings"]
    assert "instrumental" in stems(answer)


if __name__ == "__main__":
    raise SystemExit(pytest.main([__file__, "-q"]))
