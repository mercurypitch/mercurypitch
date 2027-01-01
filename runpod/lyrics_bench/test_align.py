import numpy as np
from align_ctc import align, viterbi
from common import ends_by_voice, fill

VOCAB = {'a': 1, 'b': 2, 'c': 3}


def sheet(frames):
    """Log-probabilities that favour the given letter per frame (0 = blank)."""
    p = np.full((len(frames), 4), .02); p[np.arange(len(frames)), frames] = .94
    return np.log(p)


def test_letters_land_on_their_frames():
    lp = sheet([0, 1, 0, 1, 0, 0, 2, 2, 0, 3])
    assert [round(w['s'] / .02) for w in align(lp, ['aa', 'b', 'c'], {0}, VOCAB, 0)] == [1, 6, 9]


def test_a_doubled_letter_needs_a_gap():
    """One held "a" is one a. Where "aa" has to go over it, a gap comes between the two, as the model would have written it."""
    assert viterbi(sheet([1, 1, 1, 0, 1, 0]), np.array([1, 1]), [0, 2], 0).tolist() == [0, 0, 0, -1, 1, -1]
    path = viterbi(sheet([1, 1, 1, 1]), np.array([1, 1]), [0, 2], 0).tolist()
    assert sorted(set(path)) == [-1, 0, 1] and path.index(0) < path.index(-1) < path.index(1)


def test_singing_outside_the_lines_is_skipped():
    """An "a" and a long "c" are sung before the line "ab". Where nothing may be skipped, the line has to start on that first "a"."""
    lp = np.log(np.array([[.02, .9, .04, .04]] + [[.0001, .0001, .0001, .9997]] * 6 + [[.02, .9, .04, .04], [.02, .04, .9, .04]]))
    assert viterbi(lp, np.array([1, 2]), [0, 2], 0).tolist() == [-1] * 7 + [0, 1]
    assert viterbi(lp, np.array([1, 2]), [], 0)[0] == 0


def test_a_word_without_letters_gets_a_time_between():
    lp = sheet([1, 0, 0, 0, 2])
    w = fill(align(lp, ['a', '77', 'b'], {0}, VOCAB, 0))
    assert w[0]['s'] < w[1]['s'] < w[2]['s']


def test_word_ends_at_silence_or_next_word():
    x = np.r_[np.ones(8000), np.zeros(8000), np.ones(16000)].astype('float32') * .5
    w = ends_by_voice([dict(w='a', s=0.0), dict(w='b', s=1.0), dict(w='c', s=1.5)], x)
    assert abs(w[0]['e'] - .5) < .06 and w[1]['e'] == 1.5 and abs(w[2]['e'] - 2) < .2
