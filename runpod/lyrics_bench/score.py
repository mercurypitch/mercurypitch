"""Scores word times against the true ones of a benchmark (JamendoLyrics).

Rules, fixed before the first result:
- Every share is over ALL true words of a song: a word that was missed counts as outside every limit.
- Known lyrics give the same words in the same order, so they pair by position. A transcript pairs by the
  cheapest word edit path; only equal words (case, accents and punctuation ignored) count as found.
- held = the true word lasts over 1 s; fast = one of 4 or more words in a row that start under 0.25 s apart.
- A method's figure is the mean over songs, so a long rap doesn't outweigh a ballad.
"""
import csv, json, re, statistics as st, sys, unicodedata
from pathlib import Path

HELD, FAST_GAP, FAST_RUN = 1.0, 0.25, 4


def norm(w):
    w = unicodedata.normalize('NFKD', w.lower().replace('ß', 'ss').replace('œ', 'oe'))
    return re.sub(r'[^\w]', '', ''.join(c for c in w if not unicodedata.combining(c)))


def gold(data, song):
    rows = list(csv.DictReader(open(f'{data}/{song}.words.csv')))
    text = [t for t in open(f'{data}/{song}.words.txt').read().split('\n') if t.strip()]
    return [dict(w=t, s=float(r['word_start']), e=float(r['word_end'])) for t, r in zip(text, rows, strict=True)]


def pair(ref, hyp):
    """Pairs (ref index, hyp index) of equal words on the cheapest edit path."""
    a, b = [norm(x) for x in ref], [norm(x) for x in hyp]
    n, m = len(a), len(b)
    d = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(n + 1): d[i][0] = i
    for j in range(m + 1): d[0][j] = j
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            d[i][j] = min(d[i-1][j] + 1, d[i][j-1] + 1, d[i-1][j-1] + (0 if a[i-1] == b[j-1] else 1.5))
    out, i, j = [], n, m
    while i and j:
        if a[i-1] == b[j-1] and d[i][j] == d[i-1][j-1]: out.append((i-1, j-1)); i -= 1; j -= 1
        elif d[i][j] == d[i-1][j-1] + 1.5: i -= 1; j -= 1
        elif d[i][j] == d[i-1][j] + 1: i -= 1
        else: j -= 1
    return out[::-1]


def fast_words(g):
    out, run = set(), [0]
    for i in range(1, len(g) + 1):
        if i < len(g) and g[i]['s'] - g[i-1]['s'] < FAST_GAP: run.append(i); continue
        if len(run) >= FAST_RUN: out.update(run)
        run = [i]
    return out


def score(g, hyp, known):
    if known:
        assert len(g) == len(hyp), (len(g), len(hyp))
        pairs = [(i, i) for i, h in enumerate(hyp) if h['s'] is not None]
    else:
        pairs = pair([x['w'] for x in g], [x['w'] for x in hyp])
    err = {i: hyp[j]['s'] - g[i]['s'] for i, j in pairs}
    end = {i: hyp[j]['e'] - g[i]['e'] for i, j in pairs if hyp[j].get('e') is not None}
    share = lambda idx, lim, src=err: 100 * sum(1 for i in idx if i in src and abs(src[i]) <= lim) / len(idx) if idx else None
    every = range(len(g))
    held = [i for i in every if g[i]['e'] - g[i]['s'] > HELD]
    fast = sorted(fast_words(g))
    med = lambda v: 1000 * st.median(v) if v else None
    return dict(words=len(g), med=med([abs(v) for v in err.values()]), bias=med(list(err.values())),
                in100=share(every, .1), in300=share(every, .3), missed=100 * (len(g) - len(pairs)) / len(g),
                invented=100 * (len(hyp) - len(pairs)) / len(g), end_med=med([abs(v) for v in end.values()]),
                over1s=100 * sum(abs(v) > 1 for v in err.values()) / len(g),
                n_held=len(held), held100=share(held, .1), held_end=med([abs(end[i]) for i in held if i in end]),
                held_end_bias=med([end[i] for i in held if i in end]),
                n_fast=len(fast), fast100=share(fast, .1), fast300=share(fast, .3))


def mean(rows, k):
    v = [r[k] for r in rows if r[k] is not None]
    return sum(v) / len(v) if v else None


def main(data, *runs):
    songs = {m['id']: m for m in json.load(open(f'{data}/songs.json'))}
    cols = ['med', 'bias', 'in100', 'in300', 'missed', 'invented', 'over1s', 'end_med', 'held100', 'held_end', 'held_end_bias', 'fast100', 'fast300']
    print('method'.ljust(34), 'n'.rjust(3), *(c.rjust(9 if len(c) < 9 else len(c)) for c in cols), 'x real time')
    for run in runs:
        rows, secs, dur = [], 0, 0
        for f in sorted(Path(run).glob('jl*.json')):
            h = json.load(open(f))
            rows.append(dict(id=f.stem, lang=songs[f.stem]['lang'], **score(gold(data, f.stem), h['words'], h['known'])))
            secs += h['secs']; dur += h['dur']
        if not rows: continue
        json.dump(rows, open(Path(run) / 'scores.json', 'w'), indent=1)
        fmt = lambda r: [('-' if mean(r, c) is None else f'{mean(r, c):.0f}').rjust(max(9, len(c))) for c in cols]
        print(Path(run).name.ljust(34), str(len(rows)).rjust(3), *fmt(rows), f'{dur / secs:.0f}' if secs else '-')
        if '-l' in sys.argv:
            for l in ('en', 'fr', 'es', 'de'):
                r = [x for x in rows if x['lang'] == l]
                if r: print(('  ' + l).ljust(34), str(len(r)).rjust(3), *fmt(r))


if __name__ == '__main__':
    main(*[a for a in sys.argv[1:] if a != '-l'])
