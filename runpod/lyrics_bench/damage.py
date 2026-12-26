"""Lyrics the way people find them on the web: the true ones, damaged by script, with a seed per song.

Every damaged word remembers the true word it stands for (`ref`), or None when nobody sings it here. A wrong word keeps
its place (`ref`) and is marked, because its time can still be right.
"""
import random
from score import norm

KINDS = ['true', 'repeat-missing', 'repeat-extra', 'swapped', 'wrong-words', 'adlibs-out', 'one-block', 'all']
ADLIBS = set('oh ooh oooh ohh uh ah aah ahh yeah yea hey ho la na nana lala mmm mm hmm huh woah whoa wow eh ey ay oooo uhh'.split())


def blocks(L):
    """(first place, second place, lines) of blocks of 2 to 6 lines that come twice, or of 1 line when there is no longer one."""
    N = [' '.join(norm(w['w']) for w in l) for l in L]; out = []
    for i in range(len(N)):
        for j in range(i + 1, len(N)):
            k = 0
            while j + k < len(N) and i + k < j and k < 6 and N[i + k] == N[j + k]: k += 1
            if k: out.append((i, j, k))
    return [b for b in out if b[2] > 1] or out


def repeat_missing(L, r):
    b = blocks(L)
    if not b: return None
    _, j, k = r.choice(b); return L[:j] + L[j + k:]


def repeat_extra(L, r):
    """A block that comes twice is written down once more, right after its second place."""
    b = blocks(L)
    if not b: return None
    _, j, k = r.choice(b)
    return L[:j + k] + [[dict(w=w['w'], ref=None, wrong=False) for w in l] for l in L[j:j + k]] + L[j + k:]


def swapped(L, r):
    """One pair of neighbouring lines changes places; the two aren't the same line."""
    ok = [i for i in range(len(L) - 1) if [norm(w['w']) for w in L[i]] != [norm(w['w']) for w in L[i + 1]]]
    i = r.choice(ok); return L[:i] + [L[i + 1], L[i]] + L[i + 2:]


def wrong_words(L, r, share=.05):
    """5 % of the words, 3 at least, become another word of the same song."""
    at = [(i, j) for i, l in enumerate(L) for j in range(len(l))]; every = [w['w'] for l in L for w in l]
    out = [[dict(w) for w in l] for l in L]
    for i, j in r.sample(at, max(3, round(share * len(at)))):
        other = [w for w in every if norm(w) != norm(out[i][j]['w'])]; out[i][j].update(w=r.choice(other), wrong=True)
    return out


def adlibs_out(L, r):
    out = [[w for w in l if norm(w['w']) not in ADLIBS] for l in L]
    return [l for l in out if l] if sum(map(len, out)) < sum(map(len, L)) else None


def one_block(L, r): return [[w for l in L for w in l]]


def damage(lines, kind, seed):
    """Lines of dict(w, ref, wrong), or None when the song has nothing of that kind."""
    k, L = 0, []
    for l in lines: L.append([dict(w=w, ref=k + i, wrong=False) for i, w in enumerate(l)]); k += len(l)
    if kind == 'true': return L
    r = random.Random(f'{seed}:{kind}')
    if kind == 'all':
        for f in (repeat_missing, repeat_extra, swapped, wrong_words, adlibs_out): L = f(L, r) or L
        return L
    return dict(zip(KINDS[1:-1], (repeat_missing, repeat_extra, swapped, wrong_words, adlibs_out, one_block)))[kind](L, r)
