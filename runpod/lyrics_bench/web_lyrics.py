"""How the letter aligner behaves when the lyrics don't match the recording, and whether its own scores say which lines are wrong.

python web_lyrics.py align DATA PROBS OUT [songs]      every damage, both models, voice and mix; PROBS comes from runpod_trial.py probs
python web_lyrics.py report OUT                        the tables

Rules, fixed before the first result:
- A word nobody sings (an extra repeat) has no true time and counts in no error; everything else is measured against the
  word it stands for. `far` = words more than two lines away from the damage: do they stay in place?
- A line is BAD when nobody sings it here, or when half of its words or more are over 0.3 s off. Else it is good.
- A line's score is the mean probability the model gives its letters where it placed them. The limit under which a line is
  marked is chosen on six songs (DEV) and judged on the other sixteen.
- A line the lyrics lack is FOUND when the model hears letters in a stretch no line covers, where the missing line is sung.
"""
import json, os, sys
from pathlib import Path

import numpy as np

from align_ctc import HOP, letters, viterbi
from common import lines, songs
from damage import KINDS, damage
from score import gold

DEV = {'jl02', 'jl16', 'jl28', 'jl41', 'jl50', 'jl72'}
OFF = 0.3


def probs(folder, song, model):
    j = json.load(open(f'{folder}/{song}.json'))['probs'][model]; lp = np.load(f'{folder}/{song}.{model}.npz')['lp'].astype(np.float32)
    return lp[:, :-1], lp[:, -1], {c: i for i, c in enumerate(j['chars'])}, j['top']


def place(P, L):
    """Start (seconds) and letter probabilities of every word, and the stretches between lines where letters were heard."""
    lp, other, vocab, top = P; blank = lp.shape[1] - 1; ids, own, brk, k = [], [], [0], 0
    for l in L:
        if ids: brk.append(len(ids))
        for w in l:
            z = letters(w['w'], vocab); ids += z; own += [k] * len(z); k += 1
    start, best = [None] * k, [[] for _ in range(k)]
    if not ids or len(lp) < len(ids) + 2: return start, best, []
    path = viterbi(lp, np.array(ids), sorted({*brk, len(ids)}), blank, other=other); seen = {}
    for t in np.flatnonzero(path >= 0):
        i = path[t]; seen[i] = max(seen.get(i, -99.), lp[t, ids[i]])
        if start[own[i]] is None: start[own[i]] = t * HOP
    for i, v in seen.items(): best[own[i]].append(float(np.exp(v)))
    edge = [0] + [int(np.flatnonzero(path == b)[0]) for b in brk[1:]] + [len(path)]; free = []
    for a, b in zip([0] + [int(np.flatnonzero(path == b - 1)[-1]) + 1 for b in brk[1:]] + [int(np.flatnonzero(path >= 0)[-1]) + 1], [int(np.flatnonzero(path >= 0)[0])] + edge[1:]):
        n = sum(1 for t in range(a, b) if top[t] not in '_ ' and (t == a or top[t] != top[t - 1]))
        if n: free.append([a * HOP, b * HOP, n])
    return start, best, free


def one(P, L, g):
    s, best, free = place(P, L); out, k = [], 0
    for l in L:
        ws = []
        for w in l:
            ws.append(dict(ref=w['ref'], wrong=w['wrong'], err=None if w['ref'] is None or s[k] is None else round(s[k] - g[w['ref']]['s'], 3), p=round(float(np.mean(best[k])), 4) if best[k] else None)); k += 1
        out.append(ws)
    return dict(lines=out, free=free)


def main_align(data, folder, out, only=None):
    for m in songs(data, only):
        k = m['id']; L, g = lines(data, k), gold(data, k)
        for audio in ('voice', 'mix'):
            if not Path(f'{folder}/{audio}/{k}.json').exists(): continue
            for model in ('omni300m', 'omni1b'):
                f = Path(f'{out}/{model}-{audio}/{k}.json')
                if f.exists(): continue
                P, r = probs(f'{folder}/{audio}', k, model), {}
                for kind in KINDS:
                    d = damage(L, kind, k)
                    if d is None: continue
                    r[kind] = one(P, d, g)
                    have = {w['ref'] for l in d for w in l}; lost = [i for i in range(len(g)) if i not in have]; r[kind]['lost'] = [[g[i]['s'], g[i]['e']] for i in lost]
                f.parent.mkdir(parents=True, exist_ok=True); f.write_text(json.dumps(r)); print(model, audio, k, flush=True)


def bad(l):
    e = [abs(w['err']) if w['err'] is not None else 9 for w in l if w['ref'] is not None]
    return not e or sum(x > OFF for x in e) * 2 >= len(e)


def line_score(l):
    p = [w['p'] for w in l if w['p'] is not None]; return float(np.mean(p)) if p else 0.0


def hurt(kind, Ls):
    """The lines within two of the damage: next to an extra, swapped or missing line."""
    out, last = set(), -1
    for i, l in enumerate(Ls):
        refs = [w['ref'] for w in l if w['ref'] is not None]
        if not refs or refs[0] != last + 1 or any(w['wrong'] for w in l): out |= set(range(i - 2, i + 3))
        if refs: last = refs[-1]
    return out


def main_report(out):
    f = lambda v: '-' if v is None or v != v else f'{v:.0f}'
    for run in sorted(Path(out).glob('omni*')):
        S = {p.stem: json.load(open(p)) for p in sorted(run.glob('jl*.json'))}; print(f'\n{run.name}: {len(S)} songs\n' + 'lyrics'.ljust(16), *(c.rjust(9) for c in ('songs', 'med ms', 'in100', 'in300', 'over1s', 'far300', 'undamaged', 'badlines')))
        for kind in KINDS:
            R = []
            for s in S.values():
                if kind not in s: continue
                Ls = s[kind]['lines']; e = np.array([abs(w['err']) if w['err'] is not None else 9 for l in Ls for w in l if w['ref'] is not None]); near = hurt(kind, Ls)
                away = [w for i, l in enumerate(Ls) if i not in near for w in l if w['ref'] is not None]; right = {w['ref']: w['err'] for l in s['true']['lines'] for w in l}
                far, same = (np.array([abs(v) if v is not None else 9 for v in vs]) for vs in ([w['err'] for w in away], [right[w['ref']] for w in away]))
                R.append([1000 * np.median(e), 100 * (e <= .1).mean(), 100 * (e <= .3).mean(), 100 * (e > 1).mean(), *(100 * (v <= .3).mean() if len(v) else np.nan for v in (far, same)), 100 * np.mean([bad(l) for l in Ls])])
            print(kind.ljust(16), str(len(R)).rjust(9), *(f(v).rjust(9) for v in np.nanmean(np.array(R), 0)))
        check(S)


def check(S, kinds=None):
    """The limit for a marked line, from the DEV songs, and what it does on the others."""
    kinds = kinds or [k for k in KINDS if k != 'one-block']
    rows = lambda dev, ks: [(line_score(l), bad(l)) for k, s in S.items() if (k in DEV) == dev for kd in ks if kd in s for l in s[kd]['lines']]
    d = rows(True, kinds)
    if not d: return
    def at(r, lim): b = [x for x, y in r if y]; g = [x for x, y in r if not y]; return (100 * np.mean([x < lim for x in b]) if b else np.nan, 100 * np.mean([x < lim for x in g]) if g else np.nan, len(b), len(g))
    lim = max(np.arange(.05, .95, .01), key=lambda t: at(d, t)[0] - at(d, t)[1])
    strict = max((t for t in np.arange(.05, .95, .01) if at(d, t)[1] <= 5), default=.05)
    for name, t in (('balanced', lim), ('few false', strict)):
        print(f'  mark lines under {t:.2f} ({name}, chosen on {sum(k in DEV for k in S)} songs):', *(f'{kd}: caught {at(rows(False, [kd]), t)[0]:.0f}% of {at(rows(False, [kd]), t)[2]}, accused {at(rows(False, [kd]), t)[1]:.0f}% of {at(rows(False, [kd]), t)[3]};' for kd in kinds), 'ALL: caught {:.0f}% of {}, accused {:.0f}% of {}'.format(*(lambda a: (a[0], a[2], a[1], a[3]))(at(rows(False, kinds), t))))
    for n in (6, 10, 15, 20):  # letters heard where no line is
        hit = tot = extra = 0
        for k, s in S.items():
            if k in DEV: continue
            extra += sum(1 for a, b, c in s['true']['free'] if c >= n)
            x = s.get('repeat-missing')
            if x and x['lost']: tot += 1; a0, b0 = x['lost'][0][0], x['lost'][-1][1]; hit += any(c >= n and min(b, b0) - max(a, a0) > .5 * (b0 - a0) for a, b, c in x['free'])
        print(f'  {n}+ letters heard outside the lines: finds {hit} of {tot} missing blocks, {extra / max(1, sum(k not in DEV for k in S)):.1f} false finds a song with right lyrics')


if __name__ == '__main__': dict(align=main_align, report=main_report)[sys.argv[1]](*sys.argv[2:])
