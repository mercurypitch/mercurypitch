"""Known lyrics to the voice with a letter model (wav2vec2 CTC, Apache-2.0) and one Viterbi pass over the song.

python align_ctc.py DATA STEMS OUT whole|lrc [songs]
"""
import os, sys, time
import numpy as np
from common import SR, cap, ends_by_voice, fill, lines, lrc, save, songs, todo, voice
from score import norm

MODELS = dict(en='facebook/wav2vec2-large-960h-lv60-self', fr='facebook/wav2vec2-large-xlsr-53-french',
              es='facebook/wav2vec2-large-xlsr-53-spanish', de='facebook/wav2vec2-large-xlsr-53-german')
HOP = 320 / SR


def logits(model, x, dev, win=20, pad=2):
    """Log-probabilities per 20 ms; 20 s pieces with 2 s of context on both sides."""
    import torch
    out, n = [], len(x)
    for a in range(0, n, win * SR):
        lo, hi = max(0, a - pad * SR), min(n, a + (win + pad) * SR)
        y = x[lo:hi]; y = (y - y.mean()) / (y.std() + 1e-7)
        if len(y) < 800: break
        with torch.inference_mode():
            z = model(torch.from_numpy(y)[None].to(dev, model.dtype)).logits[0].float().log_softmax(-1).cpu().numpy()
        k = (a - lo) // 320
        out.append(z[k:k + min(win * SR, n - a) // 320])
    return np.concatenate(out)


def letter_probs(loaded, x, chars, win=20, pad=2):
    """What `viterbi` needs and no more, so that it fits into an answer: log-probabilities of `chars`, the blank, all other letters together, and the best letter per 20 ms."""
    import torch
    model, vocab, blank = loaded; have = [c for c in chars if c in vocab]; cols = [vocab[c] for c in have] + [blank]; back = {v: k for k, v in vocab.items()}
    out, tops, n = [], [], len(x)
    for a in range(0, n, win * SR):
        lo, hi = max(0, a - pad * SR), min(n, a + (win + pad) * SR)
        y = x[lo:hi]; y = (y - y.mean()) / (y.std() + 1e-7)
        if len(y) < 800: break
        with torch.inference_mode():
            z = model(torch.from_numpy(y)[None].to(model.device, model.dtype)).logits[0].float().log_softmax(-1)
            k = (a - lo) // 320; z = z[k:k + min(win * SR, n - a) // 320]; keep = z[:, cols]; tops += z.argmax(-1).tolist()
            z[:, blank] = -1e9; out.append(torch.cat([keep, z.logsumexp(-1, keepdim=True)], 1).cpu().numpy())
    return have, np.concatenate(out).astype(np.float16), ''.join('_' if t == blank else back.get(t, ' ') for t in tops)


def viterbi(lp, ids, brk, blank, wild=2.0, other=None):
    """The cheapest path of letters `ids`. brk[i]: a line ends before letter i; there, singing that is in no line may be skipped."""
    T, L = len(lp), len(ids)
    other = (np.logaddexp.reduce(np.delete(lp, blank, 1), 1) if other is None else other) - wild
    em_tok = lp[:, ids]; em_blk = np.repeat(lp[:, blank:blank + 1], L + 1, 1)
    em_blk[:, brk] = np.maximum(em_blk[:, brk], other[:, None])
    same = np.array([False] + [ids[i] == ids[i - 1] for i in range(1, L)])
    B, K = np.full(L + 1, -1e9), np.full(L, -1e9)
    bpB, bpK = np.zeros((T, L + 1), np.int8), np.zeros((T, L), np.int8)
    B[0] = em_blk[0, 0]; K[0] = em_tok[0, 0]
    for t in range(1, T):
        fromK = np.r_[-1e9, K]
        nB = np.maximum(B, fromK); bpB[t] = fromK > B
        prevK = np.where(same, -1e9, np.r_[-1e9, K[:-1]])
        c = np.stack([K, B[:-1], prevK]); j = c.argmax(0)
        nK = c[j, np.arange(L)]; bpK[t] = j
        B, K = nB + em_blk[t], nK + em_tok[t]
    path, tok, i = np.full(T, -1), K[-1] > B[-1], L - 1 if K[-1] > B[-1] else L
    for t in range(T - 1, -1, -1):
        if tok:
            path[t] = i; j = bpK[t, i]
            if j == 1: tok = False
            elif j == 2: i -= 1
        elif bpB[t, i]: tok = True; i -= 1
    return path


def letters(word, vocab):
    for w in (word.lower(), word.upper(), norm(word), norm(word).upper()):
        ids = [vocab[c] for c in w if c in vocab]
        if len(ids) >= max(1, len(norm(word)) - 1): return ids
    return []


def align(lp, ws, starts, vocab, blank, t0=0.0):
    ids, own, brk = [], [], [0]
    for i, w in enumerate(ws):
        z = letters(w, vocab)
        if i in starts and ids: brk.append(len(ids))
        ids += z; own += [i] * len(z)
    out = [dict(w=w, s=None) for w in ws]
    if not ids or len(lp) < len(ids) + 2: return out
    brk.append(len(ids))
    path = viterbi(lp, np.array(ids), sorted(set(brk)), blank)
    for t, p in enumerate(path):
        if p >= 0 and out[own[p]]['s'] is None: out[own[p]]['s'] = t0 + t * HOP
    return out


OMNI = {'omni1b': 'aadel4/omniASR-CTC-1B-v2', 'omni300m': 'aadel4/omniASR-CTC-300M-v2'}  # Meta's Omnilingual CTC (Apache-2.0), one model for all languages


def load(lang):
    import torch
    from transformers import AutoModelForCTC, AutoTokenizer
    dev = 'cuda' if torch.cuda.is_available() else 'cpu'
    name = OMNI.get(lang) or MODELS[lang]
    tok = AutoTokenizer.from_pretrained(name); model = AutoModelForCTC.from_pretrained(name).to(dev).eval()
    blank = model.config.pad_token_id  # the CTC blank; in the Omnilingual files the tokenizer's own <pad> is another entry
    return (model.half() if dev == 'cuda' else model), {k: v for k, v in tok.get_vocab().items() if len(k) == 1 and k != '|'}, blank


def run(loaded, x, L, at, lp=None):
    """Word times; `at` is the line starts plus the song's end, or None when only the words are known."""
    model, vocab, blank = loaded
    if lp is None: lp = logits(model, x, model.device)
    words = []
    if at is None:
        k, st = 0, set()
        for l in L: st.add(k); k += len(l)
        words = align(lp, [w for l in L for w in l], st, vocab, blank)
    else:
        for i, l in enumerate(L):
            a, b = max(0, int((at[i] - .5) / HOP)), int((at[i + 1] + .5) / HOP)
            words += align(lp[a:b], l, {0}, vocab, blank, a * HOP)
        for i in range(1, len(words)):
            if words[i]['s'] is not None and words[i - 1]['s'] is not None: words[i]['s'] = max(words[i]['s'], words[i - 1]['s'])
    return ends_by_voice(fill(words), x)


if __name__ == '__main__':
    data, stems, out, given, only = *sys.argv[1:5], (sys.argv[5] if len(sys.argv) > 5 else None)
    cap()
    left = [m for m in songs(data, only) if os.path.exists(f'{stems}/{m["id"]}.flac') and not os.path.exists(f'{out}/{m["id"]}.json')]
    for lang in dict.fromkeys(m['lang'] for m in left):
        loaded = load(lang)
        for m in todo(data, stems, out, ','.join(x['id'] for x in left if x['lang'] == lang)):
            x = voice(stems, m['id']); t = time.time()
            words = run(loaded, x, lines(data, m['id']), None if given == 'whole' else lrc(data, m['id']) + [len(x) / SR])
            save(out, m['id'], words, True, time.time() - t, len(x) / SR)
