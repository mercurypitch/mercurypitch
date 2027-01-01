"""Creates a test endpoint of its own on RunPod, times the songs on it, removes it. Reads the other endpoints' ids only to prove they are still there.

python runpod_trial.py up IMAGE POOL [MODELS] | run DATA OUT_DIR STEMS [songs] | guard LIMIT_USD MINUTES | state | down
The key comes in RUNPOD_API_KEY (pass-cli run). The endpoint's id and the balance before are kept in ~/.cache/mp-word-lyrics/endpoint.json.
"""
import base64, io, json, os, sys, tarfile, time, urllib.error, urllib.request
from pathlib import Path

KEY = os.environ.get('RUNPOD_API_KEY', '').strip()
API, JOBS = 'https://api.runpod.io/v2', 'https://api.runpod.ai/v2'
NAME, MEMO = 'mp-word-lyrics-web', Path.home() / '.cache/mp-word-lyrics/endpoint.json'
FILES = ['common.py', 'score.py', 'align_ctc.py', 'align_qwen.py', 'worker.py']
DO = ['qwen-lrc', 'qwen-lyrics', 'ctc-lrc', 'ctc-lyrics', 'large-v3', 'large-v3-turbo']


class Refused(Exception): pass


def call(method, url, body=None):
    r = urllib.request.Request(url, method=method, data=None if body is None else json.dumps(body).encode(),
                               headers={'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json', 'User-Agent': 'curl/8'})
    for n in range(4):
        try:
            with urllib.request.urlopen(r, timeout=120) as f: b = f.read(); return json.loads(b) if b else {}
        except urllib.error.HTTPError as e:
            # A POST that failed on their side may have gone through all the same: sent again, it would make a second endpoint or job.
            if e.code != 429 and (e.code < 500 or method == 'POST') or n == 3: raise Refused(f'{method} {url}: {e.code} {e.read()[:500].decode("utf8", "replace").replace(KEY, "***")}')
        except (urllib.error.URLError, TimeoutError, ConnectionError) as e:
            if n == 3 or method == 'POST': raise Refused(f'{method} {url}: {e!r}')
        time.sleep(3 * (n + 1))


def balance(): return call('GET', API + '/billing/balance')['balanceAmount']


def endpoints(): return {e['id']: e['name'] for e in next(v for v in call('GET', API + '/serverless').values() if isinstance(v, list))}


def mine():
    e = json.loads(MEMO.read_text()); assert endpoints().get(e['id'], '').startswith(NAME) and e['id'] not in e['others'], 'not my endpoint'
    return e


def bundle():
    b = io.BytesIO()
    with tarfile.open(fileobj=b, mode='w:gz') as t:
        for f in FILES: t.add(Path(__file__).with_name(f), arcname=f)
    return base64.b64encode(b.getvalue()).decode()


def second(load='omni1b,omni300m'):
    """New worker code and models on my endpoint, without the separator."""
    call('PATCH', f'{API}/serverless/{mine()["id"]}', dict(env=dict(BENCH=bundle(), LOAD=load, NO_SEPARATOR='1', UVR_EAGER_LOAD='0', HF_HUB_DISABLE_TELEMETRY='1'))); print('new worker code set')


def up(image, pool, load='qwen,large-v3'):
    assert not MEMO.exists(), 'one is up already'
    MEMO.parent.mkdir(parents=True, exist_ok=True); MEMO.with_suffix('.try').write_text('')  # before anything is made: can its id be written down?
    start = ('mkdir -p /bench && echo "$BENCH" | base64 -d | tar xz -C /bench && '
             "python -m pip freeze | grep -iE '^(torch|numpy|numba|llvmlite|librosa|scipy|protobuf|soundfile|runpod|onnx)' > /keep.txt; "
             'python -m pip install -q --no-cache-dir -c /keep.txt transformers==4.57.6 accelerate==1.12.0 nagisa==0.2.11 ctranslate2==4.7.1 av==16.1.0 2>&1 | tail -3; '
             'python -m pip install -q --no-cache-dir --no-deps qwen-asr==0.0.6 faster-whisper==1.2.1 2>&1 | tail -3; exec python -u /bench/worker.py')
    before, others = balance(), list(endpoints())
    e = call('POST', API + '/serverless', dict(name=NAME, type='QUEUE', image=image, disk=35, cmd=['bash', '-c', start],
             env=dict(BENCH=bundle(), LOAD=load, HF_HUB_DISABLE_TELEMETRY='1'), gpu=dict(pools=[pool], count=1),
             scaling=dict(type='QUEUE_DELAY', queueDelay=1), workers=dict(min=0, max=1, idleTimeout=20, initTimeout=900), flashboot='OFF', timeout=240))
    MEMO.write_text(json.dumps(dict(id=e['id'], name=e['name'], made=time.time(), before=before, others=others)))
    print('up', e['id'], 'balance before', before, 'workers', e.get('workers'), 'timeout', e.get('timeout'))


def stop_workers(ep): call('PATCH', f'{API}/serverless/{ep}', dict(workers=dict(min=0, max=0))); print('workers set to 0', flush=True)


def guard(limit, minutes):
    """Stops the workers when the run has cost `limit` dollars, or by the clock if the bill lags behind."""
    e, end, last = mine(), time.time() + 60 * float(minutes), 0
    while MEMO.exists():
        try: spent = e['before'] - balance()
        except Refused as x: print('balance not readable', x, flush=True); spent = last
        if spent > last + .05: print(time.strftime('%T'), f'spent {spent:.3f}', flush=True); last = spent
        if spent >= float(limit) or time.time() > end: print('LIMIT', f'{spent:.3f}', flush=True); stop_workers(e['id']); return
        time.sleep(20)


def one(e, m, data, out, stems):
    from common import lines, save
    from score import gold
    from common import lrc
    k, ep = m['id'], e['id']; mp3 = Path(f'{data}/{k}.mp3').read_bytes(); L = lines(data, k)
    dur = max(m['dur'], gold(data, k)[-1]['e']); t = time.time()
    job = call('POST', f'{JOBS}/{ep}/run', dict(input=dict(language=m['lang'], lines=L, at=lrc(data, k) + [dur], do=DO, voice=True, audio_base64=base64.b64encode(mp3).decode()),
               policy=dict(executionTimeout=240000, ttl=2400000)))
    while True:
        s = call('GET', f'{JOBS}/{ep}/status/{job["id"]}')
        if s['status'] in ('COMPLETED', 'FAILED', 'CANCELLED', 'TIMED_OUT'): break
        if time.time() - t > 1500: call('POST', f'{JOBS}/{ep}/cancel/{job["id"]}'); print(k, 'gave up after 25 minutes in', s['status']); return False
        time.sleep(2)
    if s['status'] != 'COMPLETED' or 'words' not in (s.get('output') or {}): print(k, s['status'], str(s.get('error') or s.get('output'))[-900:]); return False
    o = s['output']; Path(stems).mkdir(parents=True, exist_ok=True)
    if o.get('voice_base64'): Path(f'{stems}/{k}.flac').write_bytes(base64.b64decode(o.pop('voice_base64')))
    for name, ws in o.pop('words').items():
        save(f'{out}/rp-{name}', k, [dict(w=w, s=a, e=b) for w, a, b in ws], not name.startswith('large'), o['secs'][name], m['dur'])
    o.update(delay=s.get('delayTime'), run=s.get('executionTime'), wall=round(time.time() - t, 1), worker=s.get('workerId'), dur=m['dur'])
    Path(f'{out}/jobs').mkdir(exist_ok=True); Path(f'{out}/jobs/{k}.json').write_text(json.dumps(o)); print(k, o['gpu'], o['vram_gb'], 'GB', o['secs'], 'delay', o['delay'], 'run', o['run'], flush=True)
    return True


def run(data, out, stems, only=None):
    import subprocess
    from common import songs
    e = mine(); bad = 0
    for m in songs(data, only):
        if os.path.exists(f'{out}/jobs/{m["id"]}.json'): continue
        m['dur'] = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{data}/{m["id"]}.mp3']))
        bad = 0 if one(e, m, data, out, stems) else bad + 1
        if bad == 2: print('two failures in a row: stopped'); stop_workers(e['id']); return


def again(data, out, flacs, tag, do='ctc-lyrics', heard='', only=None):
    """Letter aligners alone, on ready 16 kHz files: rp-METHOD-TAG. `heard`: a run whose words are aligned instead of the true lyrics."""
    import subprocess
    from common import lines, save, songs
    e = mine()
    for m in songs(data, only):
        k, f = m['id'], Path(f'{flacs}/{m["id"]}.flac')
        if os.path.exists(f'{out}/rp-{do.split(",")[-1]}-{tag}/{k}.json') or not f.exists() or heard and not os.path.exists(f'{heard}/{k}.json'): continue
        L, dur = lines(data, k), float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(f)]))
        if heard:
            L, last = [], -9
            for w in json.load(open(f'{heard}/{k}.json'))['words']:
                if w['s'] - last > .6 or not L: L.append([])
                L[-1].append(w['w']); last = w['e']
        job = call('POST', f'{JOBS}/{e["id"]}/run', dict(input=dict(language=m['lang'], lines=L, at=[0], do=do.split(','), separated=True, audio_base64=base64.b64encode(f.read_bytes()).decode()), policy=dict(executionTimeout=120000, ttl=1800000)))
        t = time.time()
        while (s := call('GET', f'{JOBS}/{e["id"]}/status/{job["id"]}'))['status'] not in ('COMPLETED', 'FAILED', 'CANCELLED', 'TIMED_OUT') and time.time() - t < 600: time.sleep(1)
        if s['status'] != 'COMPLETED' or 'words' not in (s.get('output') or {}): print(k, s['status'], str(s.get('error') or s.get('output'))[-500:]); return
        o = s['output']; print(k, o['secs'], o['vram_gb'], 'GB', o['boot'] if m['id'] == 'jl00' else '', flush=True)
        for n, ws in o['words'].items(): save(f'{out}/rp-{n}-{tag}', k, [dict(w=w, s=a, e=b) for w, a, b in ws], not heard, o['secs'][n], dur)


def probs(data, out, flacs, tag, only=None):
    """The letter probabilities of both Omnilingual models for ready 16 kHz files, kept in OUT/TAG, so that every alignment after that runs here for free."""
    from common import songs
    e, chars = mine(), sorted({c for f in Path(data).glob('*.txt') for w in f.read_text() for c in (w, w.lower(), w.upper()) if len(c) == 1 and not c.isspace()} | set('čćđšžČĆĐŠŽабвгдђежзијклљмнњопрстћуфхцчџш')); Path(f'{out}/{tag}').mkdir(parents=True, exist_ok=True)
    for m in songs(data, only) if only != 'hr' else [dict(id='hr')]:
        k, f = m['id'], Path(f'{flacs}/{m["id"]}.flac'); done = Path(f'{out}/{tag}/{k}.json')
        if done.exists() or not f.exists(): continue
        i = dict(language='', lines=[], at=[], chars=chars, do=['omni300m-probs', 'omni1b-probs'], audio_base64=base64.b64encode(f.read_bytes()).decode(), **(dict(voice=True) if tag.startswith('separate') else dict(separated=True)))
        job = call('POST', f'{JOBS}/{e["id"]}/run', dict(input=i, policy=dict(executionTimeout=120000, ttl=1800000))); t = time.time()
        while (s := call('GET', f'{JOBS}/{e["id"]}/status/{job["id"]}'))['status'] not in ('COMPLETED', 'FAILED', 'CANCELLED', 'TIMED_OUT') and time.time() - t < 600: time.sleep(1)
        if s['status'] != 'COMPLETED' or not (s.get('output') or {}).get('probs'): print(k, s['status'], str(s.get('error') or s.get('output'))[-700:]); call('POST', f'{JOBS}/{e["id"]}/cancel/{job["id"]}') if s['status'].startswith('IN_') else None; return
        o = s['output']
        for n, p in o['probs'].items(): Path(f'{out}/{tag}/{k}.{n}.npz').write_bytes(base64.b64decode(p.pop('npz')))
        if o.get('voice_base64'): Path(f'{out}/{tag}/{k}.flac').write_bytes(base64.b64decode(o.pop('voice_base64')))
        done.write_text(json.dumps(dict(o, delay=s.get('delayTime'), run=s.get('executionTime')), ensure_ascii=False)); print(tag, k, o['secs'], o['vram_gb'], 'GB run', s.get('executionTime'), 'delay', s.get('delayTime'), flush=True)


def state():
    e = mine(); print(json.dumps(call('GET', f'{JOBS}/{e["id"]}/health')), f'spent {e["before"] - balance():.4f}')


def logs():
    e = mine(); w = call('GET', f'{API}/serverless/{e["id"]}/workers'); print(json.dumps(w)[:1500])


def down():
    e = mine(); stop_workers(e['id']); time.sleep(5); call('DELETE', f'{API}/serverless/{e["id"]}'); time.sleep(3); now = endpoints()
    print('mine gone:', e['id'] not in now, '| the others still there:', sorted(now) == sorted(e['others']), '| balance before', e['before'], 'after', balance())
    t = [x for v in call('GET', API + '/templates').values() if isinstance(v, list) for x in v if NAME in str(x.get('name'))]; print('templates with my name:', [(x['id'], x['name']) for x in t])
    MEMO.rename(MEMO.with_name(f'endpoint-removed-{e["id"]}.json'))


if __name__ == '__main__': globals()[sys.argv[1]](*sys.argv[2:])
