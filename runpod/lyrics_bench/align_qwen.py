"""Known lyrics to the voice with Qwen3-ForcedAligner-0.6B (Apache-2.0).

python align_qwen.py DATA STEMS OUT whole|lrc [songs]     lrc: pieces of whole lines, 40 s at most
"""
import sys, time
import torch
from qwen_asr import Qwen3ForcedAligner
from common import SR, cap, ends_by_voice, fill, lines, lrc, save, todo, voice
from score import norm

LANG = dict(en='English', fr='French', es='Spanish', de='German')


def attach(ws, items, t0):
    """The aligner cuts words its own way: join its pieces back to ours by their letters."""
    out, k = [], 0
    for w in ws:
        need, got, s, e = norm(w), '', None, None
        while need and k < len(items) and len(got) < len(need):
            p = norm(items[k].text)
            if s is None: s = t0 + items[k].start_time
            e = t0 + items[k].end_time; got += p; k += 1
        out.append(dict(w=w, s=s, e=e))
    if k != len(items): print('  pieces left over:', len(items) - k)
    return out


def pieces(L, at, dur, longest=40):
    """Whole lines together, `longest` seconds at most: (from, to, words)."""
    out, i = [], 0
    while i < len(L):
        j = i + 1
        while j < len(L) and at[j + 1] - at[i] <= longest: j += 1
        out.append((max(0, at[i] - .5), min(at[j] + .5, dur), [w for l in L[i:j] for w in l])); i = j
    return out


def load():
    dev = 'cuda:0' if torch.cuda.is_available() else 'cpu'
    return Qwen3ForcedAligner.from_pretrained('Qwen/Qwen3-ForcedAligner-0.6B', dtype=torch.bfloat16 if dev != 'cpu' else torch.float32, device_map=dev)


def run(model, x, L, at, lang):
    """Word times; `at` is the line starts plus the song's end, or None when only the words are known."""
    dur, words = len(x) / SR, []
    for a, b, ws in ([(0.0, dur, [w for l in L for w in l])] if at is None else pieces(L, at, dur)):
        r = model.align(audio=(x[int(a * SR):int(b * SR)], SR), text=' '.join(ws), language=LANG[lang])
        words += attach(ws, list(r[0]), a)
    own = [w['e'] for w in words]; words = fill(words)
    for w, e in zip(words, own): w['e'] = e if e is not None else w['s'] + .2
    return words


if __name__ == '__main__':
    data, stems, out, given, only = *sys.argv[1:5], (sys.argv[5] if len(sys.argv) > 5 else None)
    cap(); model = load()
    for m in todo(data, stems, out, only):
        x = voice(stems, m['id']); L = lines(data, m['id']); t = time.time()
        words = run(model, x, L, None if given == 'whole' else lrc(data, m['id']) + [len(x) / SR], m['lang']); secs = time.time() - t
        save(out, m['id'], words, True, secs, len(x) / SR)
        save(out + '-voice-ends', m['id'], ends_by_voice([dict(w) for w in words], x), True, secs, len(x) / SR)
