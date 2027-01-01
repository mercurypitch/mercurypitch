import numpy as np
from damage import damage
from web_lyrics import check, hurt, place

SONG = [l.split() for l in ('one two three', 'four five six', 'oh seven eight', 'one two three', 'four five six', 'nine ten eleven twelve')]
VOCAB = {'a': 0, 'b': 1, 'c': 2}


def heard(frames, sung=.91):
    """What a model hears, one letter per 20 ms ("_" none, "x" one the lyrics don't have), the way `probs` hands it to `place`."""
    p = np.full((len(frames), 5), (1 - sung) / 4); p[np.arange(len(frames)), ['abc_x'.index(c) for c in frames]] = sung
    return np.log(p[:, :4]), np.log(p[:, [0, 1, 2, 4]].sum(1)), VOCAB, frames


def test_words_start_where_they_are_heard_with_their_letters_own_probability():
    start, best, free = place(heard('__a_b___c__'), [[dict(w='ab')], [dict(w='c')]])
    assert np.round(start, 2).tolist() == [.04, .16] and np.round(best[0], 2).tolist() == [.91, .91] and free == []


def test_letters_heard_between_the_lines_are_reported_with_their_place():
    _, _, free = place(heard('_a__x_xx_x__b_'), [[dict(w='a')], [dict(w='b')]])
    assert len(free) == 1 and free[0][2] == 3 and free[0][0] <= .08 and free[0][1] >= .2


def test_the_lines_near_the_damage():
    at = lambda kind: sorted(i for i in hurt(kind, damage(SONG, kind, 'a')) if i >= 0)
    assert at('true') == [] and at('repeat-missing') == [1, 2, 3, 4, 5] and at('repeat-extra')[0] == 3
    swapped = damage(SONG, 'swapped', 'a'); first = next(i for i, l in enumerate(swapped) if l[0]['ref'] != sum(map(len, SONG[:i])))
    assert {first, first + 1} <= hurt('swapped', swapped)


def test_the_check_marks_lines_with_a_low_score(capsys):
    line = lambda p, err: [dict(ref=0, wrong=False, err=err, p=p)]
    song = {'true': dict(lines=[line(.9, 0)] * 8 + [line(.105, 2)] * 2, free=[], lost=[])}
    check({'jl02': song, 'jl03': song}, ['true'])
    said = capsys.readouterr().out
    assert 'mark lines under 0.11' in said and 'ALL: caught 100% of 2, accused 0% of 8' in said
