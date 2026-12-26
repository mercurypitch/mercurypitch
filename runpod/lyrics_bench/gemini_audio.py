"""Gemini hears the voice itself, through the Antigravity CLI (no API key; the API's price is worked out from the lengths).

python gemini_audio.py DATA STEMS OUT CASE MODEL PIECE_SECONDS [songs]
CASE  voice | lyrics (the words, no times) | lrc (each line with its rough start, as a file from the web has it)
Lyrics cannot be cut into pieces without knowing where they fall, so `lyrics` always gets the whole song.
"""
import json, re, subprocess, sys, tempfile, time
from concurrent.futures import ThreadPoolExecutor
from common import SR, fill, lines, lrc, save, songs, voice
import soundfile as sf

LANG = dict(en='English', fr='French', es='Spanish', de='German')
HEAR = '''Open the audio file voice.mp3 in this folder and listen to it yourself, without running any shell command or speech-recognition program.
It is the voice track of a {lang} song, {dur:.1f} seconds long. '''
CASE = dict(voice='''Answer only with the sung words, one per line: word<TAB>start<TAB>end, in seconds from the start of the file with two decimals.
start is when the singer begins the word, end is when the word stops sounding (a held note counts).''',
            known='''These are its exact words, numbered{rough}. For every numbered word find when the singer begins it and when it stops sounding
(a held note counts). Answer only with lines of: number<TAB>start<TAB>end, in seconds from the start of the file with two decimals, one for every number.

{text}''')


def ask(model, x, prompt):
    with tempfile.TemporaryDirectory() as d:
        sf.write(f'{d}/v.wav', x, SR)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{d}/v.wav', '-b:a', '64k', f'{d}/voice.mp3'], check=True)
        r = subprocess.run(['agy', '--model', model, '--mode', 'plan', '--add-dir', d, '--print-timeout', '280s', '--print=' + prompt],
                           capture_output=True, text=True, timeout=290, cwd=d)
    return re.findall(r'^\s*([^\t\n]+)\t\s*([\d.]+)\t\s*([\d.]+)\s*$', r.stdout, re.M), len(r.stdout), r.stderr[-200:]


def one(args):
    m, data, stems, out, case, model, piece = args
    k = m['id']; x = voice(stems, k); dur = len(x) / SR; L = lines(data, k); t = time.time(); parts = []
    if case == 'voice': parts = [(a, min(a + piece, dur), None) for a in range(0, int(dur), piece)]
    elif case == 'lyrics': parts = [(0, dur, (0, len(L)))]
    else:
        at, i = lrc(data, k) + [dur], 0
        while i < len(L):
            j = i + 1
            while j < len(L) and at[j + 1] - at[i] <= piece: j += 1
            parts.append((max(0, at[i] - 1), min(at[j] + 1, dur), (i, j))); i = j
    first = [0]
    for l in L: first.append(first[-1] + len(l))
    flat = [w for l in L for w in l]; words = [] if case == 'voice' else [dict(w=w, s=None) for w in flat]; chars = 0
    for a, b, ln in parts:
        y = x[int(a * SR):int(b * SR)]; p = HEAR.format(lang=LANG[m['lang']], dur=b - a)
        if ln is None: p += CASE['voice']
        else:
            text = ''.join((f'(line starts near {at[i] - a:.1f})\n' if case == 'lrc' else '\n') + ''.join(f'{first[i] + n + 1}\t{w}\n' for n, w in enumerate(L[i])) for i in range(*ln))
            p += CASE['known'].format(text=text, rough=', with a rough start for each line' if case == 'lrc' else '')
        rows, n, err = ask(model, y, p); chars += n
        if not rows: print(k, 'no usable answer', err)
        for w, s, e in rows:
            s, e = a + float(s), a + float(e)
            if ln is None: words.append(dict(w=w, s=s, e=e))
            elif w.isdigit() and first[ln[0]] < int(w) <= first[ln[1]]: words[int(w) - 1].update(s=s, e=e)
    if case != 'voice':
        print(k, 'untimed', sum(w['s'] is None for w in words), 'of', len(words)); words = fill(words)
        for w in words: w['e'] = w.get('e') or w['s'] + .2
    save(out, k, words, case != 'voice', time.time() - t, dur)
    json.dump(dict(parts=len(parts), answer_chars=chars, lyric_chars=0 if case == 'voice' else sum(map(len, flat))), open(f'{out}/{k}.usage', 'w'))


if __name__ == '__main__':
    data, stems, out, case, model, piece, only = *sys.argv[1:7], (sys.argv[7] if len(sys.argv) > 7 else None)
    with ThreadPoolExecutor(3) as ex: list(ex.map(one, [(m, data, stems, out, case, model, int(piece)) for m in songs(data, only)]))
