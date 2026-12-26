"""Test worker for RunPod: separates a song with the live handler's own code, then times its words in several ways, each with its own clock.

Runs inside the live separation image, next to its handler.py. Models load once, at the start, and stay.
Input  {"audio_base64", "language", "lines": [["word", ...], ...], "at": [line start, ..., song end], "do": [method, ...], "voice": true to get the voice back}
Output {"words": {method: [[word, start, end], ...]}, "secs": {...}, "gpu", "vram_gb", "boot", "voice_base64"}
"""
import base64, io, os, shutil, subprocess, sys, tempfile, time

BOOT = {'script': time.time()}
sys.path[:0] = ['/app', '/bench']
import numpy as np
import soundfile as sf
import torch
import handler as live
import align_ctc, align_qwen
from common import SR
from faster_whisper import WhisperModel

M = {}


def model(name, make):
    if name not in M:
        t = time.time(); M[name] = make(); BOOT[name] = round(time.time() - t, 1); print('loaded', name, BOOT[name], flush=True)
    return M[name]


def heard(name, x, lang):
    w = model(name, lambda: WhisperModel(name, device='cuda', compute_type='float16'))
    seg, _ = w.transcribe(x, language=lang, word_timestamps=True, condition_on_previous_text=False, vad_filter=False)
    return [dict(w=q.word.strip(), s=q.start, e=q.end) for s in seg for q in s.words]


def handler(job):
    i, secs, out, probs = job['input'], {}, {}, {}
    d = tempfile.mkdtemp()
    try:
        t = time.time(); open(f'{d}/in.mp3', 'wb').write(base64.b64decode(i['audio_base64']))
        if 'separated' in i: shutil.move(f'{d}/in.mp3', f'{d}/v.flac')
        else:
            sep = live._get_separator(live.resolve_model('roformer')[1], d, 'FLAC', live._quality_from_input({}))
            names = [os.path.join(d, os.path.basename(f)) for f in sep.separate(f'{d}/in.mp3')]
            secs['separate'] = time.time() - t
            v = next(f for f in names if live._classify_stem(f) == 'vocal')
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', v, '-ac', '1', '-ar', str(SR), '-c:a', 'flac', f'{d}/v.flac'], check=True)
        x, _ = sf.read(f'{d}/v.flac', dtype='float32'); L, at, lang = i['lines'], i['at'], i['language']
        for m in i['do']:
            if m.startswith('qwen'): model('qwen', align_qwen.load)
            if m.startswith('ctc'): model('ctc-' + lang, lambda: align_ctc.load(lang))
            if m.startswith('omni'): model(m.split('-')[0], lambda: align_ctc.load(m.split('-')[0]))
            t = time.time()
            if m.endswith('-probs'):
                have, lp, top = align_ctc.letter_probs(M[m.split('-')[0]], x, i['chars']); secs[m] = time.time() - t; b = io.BytesIO(); np.savez_compressed(b, lp=lp)
                probs[m.split('-')[0]] = dict(chars=have, top=top, npz=base64.b64encode(b.getvalue()).decode()); continue
            if m.startswith('omni'): w = align_ctc.run(M[m.split('-')[0]], x, L, at if m.endswith('lrc') else None)
            elif m == 'qwen-lrc': w = align_qwen.run(M['qwen'], x, L, at, lang)
            elif m == 'qwen-lyrics': w = align_qwen.run(M['qwen'], x, L, None, lang)
            elif m == 'ctc-lrc': w = align_ctc.run(M['ctc-' + lang], x, L, at)
            elif m == 'ctc-lyrics': w = align_ctc.run(M['ctc-' + lang], x, L, None)
            else: w = heard(m, x, lang)
            secs[m] = time.time() - t; out[m] = [[q['w'], round(float(q['s']), 3), round(float(q['e']), 3)] for q in w]
        r = dict(words=out, probs=probs, secs={k: round(v, 2) for k, v in secs.items()}, boot=BOOT, gpu=torch.cuda.get_device_name(0), vram_gb=round(torch.cuda.max_memory_reserved() / 2**30, 1))
        if i.get('voice'): r['voice_base64'] = base64.b64encode(open(f'{d}/v.flac', 'rb').read()).decode()
        return r
    finally: shutil.rmtree(d, ignore_errors=True)


if __name__ == '__main__':
    import runpod
    from huggingface_hub import snapshot_download
    for n in os.environ.get('LOAD', 'qwen').split(','):  # fetched on their own, so that `boot` tells loading from downloading
        t = time.time(); snapshot_download({'qwen': 'Qwen/Qwen3-ForcedAligner-0.6B', 'large-v3': 'Systran/faster-whisper-large-v3', **align_ctc.OMNI}[n]); BOOT['download ' + n] = round(time.time() - t, 1)
    if not os.environ.get('NO_SEPARATOR'): model('separator', live.init_worker)
    for n in os.environ.get('LOAD', 'qwen').split(','):
        model(n, align_qwen.load if n == 'qwen' else (lambda: align_ctc.load(n)) if n in align_ctc.OMNI else lambda: WhisperModel(n, device='cuda', compute_type='float16'))
    BOOT['ready'] = round(time.time() - BOOT['script'], 1)
    runpod.serverless.start({'handler': handler})
