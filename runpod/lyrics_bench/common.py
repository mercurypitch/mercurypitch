"""Shared parts of the lyric-timing trial: songs, line windows, the voice's level, results on disk."""
import json, os, random, sys, time
from pathlib import Path

import numpy as np
import soundfile as sf

SR = 16000


def cap(free_gb=3.5):
    """Leaves part of the graphics card's memory to the rest of the PC: this process may take what is free now, less `free_gb`."""
    import torch
    if torch.cuda.is_available():
        free, total = torch.cuda.mem_get_info()
        torch.cuda.set_per_process_memory_fraction(max(.1, min(1, (free - free_gb * 2**30) / total)))


def songs(data, only=None):
    m = json.load(open(f'{data}/songs.json'))
    return [next(x for x in m if x['id'] == k) for k in only.split(',')] if only else m


def todo(data, stems, out, only=None):
    """The songs still to do, as long as the turn (DEADLINE, epoch seconds) has room for one more like the slowest so far."""
    end, slow = float(os.environ.get('DEADLINE', 'inf')), 25.0
    for m in songs(data, only):
        if os.path.exists(f'{out}/{m["id"]}.json') or not os.path.exists(f'{stems}/{m["id"]}.flac'): continue
        if time.time() + 1.3 * slow > end: print('no time left in this turn'); return
        t = time.time(); yield m; slow = max(slow, time.time() - t)


def lines(data, song):
    """The lyrics as lines of words, the way an LRC file has them."""
    out = [l.split() for l in open(f'{data}/{song}.txt').read().split('\n') if l.strip()]
    flat = [t for t in open(f'{data}/{song}.words.txt').read().split('\n') if t.strip()]
    assert sum(map(len, out)) == len(flat), (song, sum(map(len, out)), len(flat))
    return out


def lrc(data, song, spread=0.3):
    """Line starts as an LRC file from the web has them: the true ones, each off by up to `spread` seconds."""
    from score import gold
    g, r, k, out = gold(data, song), random.Random(song), 0, []
    for l in lines(data, song):
        out.append(max(0.0, g[k]['s'] + r.uniform(-spread, spread))); k += len(l)
    return [max(out[:i + 1]) for i in range(len(out))]


def voice(stems, song):
    x, sr = sf.read(f'{stems}/{song}.flac', dtype='float32')
    assert sr == SR and x.ndim == 1
    return x


def level(x, hop=160):
    """RMS per 10 ms, in dB under the song's loud parts."""
    n = len(x) // hop
    r = np.sqrt((x[:n * hop].reshape(n, hop) ** 2).mean(1) + 1e-12)
    r = np.convolve(r, np.ones(5) / 5, 'same')
    return 20 * np.log10(r / np.percentile(r, 95))


def ends_by_voice(words, x, floor=-17.0, hold=0.12):  # -17 dB: tuned on five songs, checked on eleven others
    """A word lasts until the next one starts or the voice falls silent, whichever is first."""
    db = level(x); quiet = db < floor; n = int(hold * 100)
    for i, w in enumerate(words):
        if w['s'] is None: w['e'] = None; continue
        nxt = next((v['s'] for v in words[i + 1:i + 6] if v['s'] is not None), len(x) / SR)
        a, b = int((w['s'] + .08) * 100), int(nxt * 100)
        stop = next((t for t in range(a, min(b, len(db) - n)) if quiet[t:t + n].all()), None)
        w['e'] = max(w['s'] + .05, nxt if stop is None else stop / 100)
    return words


def fill(words):
    """Words a method left without a time get one between their neighbours."""
    known = [i for i, w in enumerate(words) if w['s'] is not None]
    if not known: return words
    for i, w in enumerate(words):
        if w['s'] is not None: continue
        a = max((k for k in known if k < i), default=None); b = min((k for k in known if k > i), default=None)
        if a is None: w['s'] = max(0, words[b]['s'] - .2 * (b - i))
        elif b is None: w['s'] = words[a]['s'] + .2 * (i - a)
        else: w['s'] = words[a]['s'] + (words[b]['s'] - words[a]['s']) * (i - a) / (b - a)
    return words


def save(out, song, words, known, secs, dur):
    Path(out).mkdir(parents=True, exist_ok=True)
    r = lambda v: None if v is None else round(float(v), 3)
    json.dump(dict(known=known, secs=round(secs, 2), dur=round(dur, 1), words=[dict(w=w['w'], s=r(w['s']), e=r(w.get('e'))) for w in words]),
              open(f'{out}/{song}.json', 'w'), ensure_ascii=False)
    print(song, len(words), 'words', f'{secs:.1f}s', flush=True)
