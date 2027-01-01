from score import fast_words, norm, pair, score

G = [dict(w=w, s=s, e=e) for w, s, e in [('One', 0, .2), ('two', .2, .4), ('three', .4, .6), ('four', .6, .8), ('héld', 2, 4)]]


def shift(d): return [dict(w=x['w'], s=x['s'] + d, e=x['e'] + d) for x in G]


def test_exact_is_perfect():
    r = score(G, shift(0), True)
    assert (r['med'], r['in100'], r['missed'], r['invented'], r['n_held'], r['n_fast']) == (0, 100, 0, 0, 1, 4)


def test_late_is_signed_and_counts_out():
    r = score(G, shift(.2), True)
    assert round(r['bias']) == 200 and r['in100'] == 0 and r['in300'] == 100


def test_the_median_is_the_middle_error_and_100_ms_is_the_limit():
    late = [0, .01, .03, .11, .9]; r = score(G, [dict(x, s=x['s'] + d) for x, d in zip(G, late)], True)
    assert (round(r['med']), r['in100'], r['in300'], r['over1s']) == (30, 60, 80, 0)


def test_missed_and_invented_words_in_a_transcript():
    h = [G[0], dict(w='uh', s=.1, e=.2), G[2], G[3], dict(w='held', s=2, e=4)]
    r = score(G, h, False)
    assert (r['missed'], r['invented'], r['in100']) == (20, 20, 80)


def test_untimed_word_counts_as_missed():
    h = shift(0); h[1] = dict(w='two', s=None, e=None)
    assert score(G, h, True)['missed'] == 20


def test_pair_and_norm():
    assert norm("L'Été,") == 'lete' and pair(['a', 'b', 'c'], ['a', 'c']) == [(0, 0), (2, 1)]
    assert fast_words(G) == {0, 1, 2, 3}
