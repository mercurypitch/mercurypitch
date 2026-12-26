import numpy as np
from align_ctc import align, viterbi
from common import ends_by_voice, fill

VOCAB = {'a': 1, 'b': 2, 'c': 3}


def sheet(frames):
    """Log-probabilities that favour the given letter per frame (0 = blank)."""
    p = np.full((len(frames), 4), .02); p[np.arange(len(frames)), frames] = .94
    return np.log(p)


def test_letters_land_on_their_frames_also_doubled_ones():
    lp = sheet([0, 1, 0, 1, 0, 0, 2, 2, 0, 3])
    assert [round(w['s'] / .02) for w in align(lp, ['aa', 'b', 'c'], {0}, VOCAB, 0)] == [1, 6, 9]


def test_singing_outside_the_lines_is_skipped():
    lp = sheet([3, 3, 0, 3, 0, 1, 0, 2, 0, 3, 3, 3])
    assert [round(w['s'] / .02) for w in align(lp, ['a', 'b'], {0}, VOCAB, 0)] == [5, 7]


def test_a_word_without_letters_gets_a_time_between():
    lp = sheet([1, 0, 0, 0, 2])
    w = fill(align(lp, ['a', '77', 'b'], {0}, VOCAB, 0))
    assert w[0]['s'] < w[1]['s'] < w[2]['s']


def test_word_ends_at_silence_or_next_word():
    x = np.r_[np.ones(8000), np.zeros(8000), np.ones(16000)].astype('float32') * .5
    w = ends_by_voice([dict(w='a', s=0.0), dict(w='b', s=1.0), dict(w='c', s=1.5)], x)
    assert abs(w[0]['e'] - .5) < .06 and w[1]['e'] == 1.5 and abs(w[2]['e'] - 2) < .2
