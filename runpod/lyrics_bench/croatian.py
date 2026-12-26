"""One sung record from 1917, catalogued as Croatian (Library of Congress National Jukebox 21946, public domain; the words are by a Serbian poet who died in 1853): aligned, with a click track to judge by ear.

python croatian.py PROBS_DIR TEXT AUDIO OUT_WAV
The Omnilingual models write this language in Latin and in Cyrillic letters, mixed. Both spellings of a letter are added up here.
"""
import json, sys
import numpy as np, soundfile as sf
from web_lyrics import line_score, place

CYRILLIC = dict(zip('абвгдђежзијклмнопрстћуфхцчш', 'abvgdđežzijklmnoprstćufhcčš')) | {'љ': 'lj', 'њ': 'nj', 'џ': 'dž'}


def latin(w): return ''.join(CYRILLIC.get(c, c) for c in w.lower())


def both_scripts(folder, model):
    j = json.load(open(f'{folder}/hr.json'))['probs'][model]; lp = np.load(f'{folder}/hr.{model}.npz')['lp'].astype(np.float32); at = {c: i for i, c in enumerate(j['chars'])}; out = lp.copy()
    for c, l in CYRILLIC.items():
        if len(l) == 1 and c in at and l in at: out[:, at[l]] = np.logaddexp(lp[:, at[l]], lp[:, at[c]])
    return out[:, :-1], out[:, -1], at, j['top']


def times(P, L):
    s, best, free = place(P, L); out, k = [], 0
    for l in L: out.append((line_score([dict(p=float(np.mean(b)) if b else None) for b in best[k:k + len(l)]]), s[k:k + len(l)])); k += len(l)
    return out, free


if __name__ == '__main__':
    folder, text, audio, wav = sys.argv[1:]
    L = [[dict(w=latin(w), ref=0, wrong=False) for w in l.split()] for l in open(text).read().split('\n') if l.strip()]; P = {m: both_scripts(folder, m) for m in ('omni300m', 'omni1b')}
    first = {m: times(p, L)[0] for m, p in P.items()}; keep = [i for i in range(len(L)) if max(first[m][i][0] for m in P) >= .25]
    print('lines', len(L), 'kept', len(keep), 'left out', [i + 1 for i in range(len(L)) if i not in keep])
    R = {m: times(p, [L[i] for i in keep]) for m, p in P.items()}
    a, b = ([t for _, s in R[m][0] for t in s] for m in ('omni300m', 'omni1b')); d = np.array([abs(x - y) for x, y in zip(a, b) if x is not None and y is not None])
    print('words', len(a), '| the two models differ by', round(1000 * float(np.median(d))), 'ms (median), within 100 ms', round(100 * (d <= .1).mean()), '%, within 300 ms', round(100 * (d <= .3).mean()), '%, over 1 s', round(100 * (d > 1).mean()), '%')
    for m in R: print(m, 'line scores', [round(100 * s) for s, _ in R[m][0]], 'line starts', [round(float(s[0]), 1) for _, s in R[m][0]], 'letters heard outside', [(round(x), round(y), n) for x, y, n in R[m][1] if n >= 10])
    x, sr = sf.read(audio, dtype='float32'); x = x if x.ndim == 1 else x.mean(1); x = .5 * x / np.abs(x).max(); y = x.copy()
    for _, s in R['omni1b'][0]:
        for i, t in enumerate(s):
            if t is None: continue
            n = np.arange(int(.03 * sr)); c = .7 * np.sin(2 * np.pi * (2400 if i == 0 else 1400) * n / sr) * np.exp(-n / (.006 * sr)); k = int(t * sr); y[k:k + len(c)] += c[:max(0, len(y) - k)]
    sf.write(wav, np.clip(np.stack([y, y], 1), -1, 1), sr)
