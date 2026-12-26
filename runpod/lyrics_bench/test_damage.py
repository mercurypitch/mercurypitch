from damage import KINDS, damage
from web_lyrics import bad

SONG = [l.split() for l in ('one two three', 'four five six', 'oh seven eight', 'one two three', 'four five six', 'nine ten eleven twelve')]


def refs(L): return [w['ref'] for l in L for w in l]


def test_same_seed_same_damage():
    for k in KINDS: assert damage(SONG, k, 'a') == damage(SONG, k, 'a')


def test_missing_repeat_takes_the_second_block_out():
    assert refs(damage(SONG, 'repeat-missing', 'a')) == [0, 1, 2, 3, 4, 5, 6, 7, 8, 15, 16, 17, 18]


def test_extra_repeat_has_no_true_time():
    L = damage(SONG, 'repeat-extra', 'a'); assert refs(L).count(None) == 6 and [r for r in refs(L) if r is not None] == list(range(19)); assert bad([dict(w) | dict(err=None) for w in L[5]])


def test_swap_wrong_words_adlibs_and_block_keep_their_places():
    s = refs(damage(SONG, 'swapped', 'a')); assert s != list(range(19)) and sorted(s) == list(range(19))
    w = damage(SONG, 'wrong-words', 'a'); assert refs(w) == list(range(19)) and sum(x['wrong'] for l in w for x in l) == 3
    assert refs(damage(SONG, 'adlibs-out', 'a')) == [i for i in range(19) if i != 6]
    assert len(damage(SONG, 'one-block', 'a')) == 1


def test_a_line_is_bad_when_half_its_words_are_off():
    assert bad([dict(ref=0, err=.5), dict(ref=1, err=.1)]) and not bad([dict(ref=0, err=.5), dict(ref=1, err=.1), dict(ref=2, err=0)])
