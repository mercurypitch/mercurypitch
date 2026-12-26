"""What the app does today with lyrics timed by line: its own word-sync.ts and vocal-onsets.ts, run with node.

python app_today.py DATA STEMS OUT [songs]      also writes OUT-even: words spread evenly over the line, no sound used
"""
import json, os, subprocess, sys, tempfile, time
from common import SR, ends_by_voice, lines, lrc, save, songs, voice

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
JS = '''
import { readFileSync } from 'node:fs'
import { autoTimeLineWords } from '%s/src/lib/word-sync.ts'
import { detectVocalOnsets } from '%s/src/lib/vocal-onsets.ts'
const j = JSON.parse(readFileSync(process.argv[2], 'utf8')), b = readFileSync(process.argv[3])
const pcm = new Float32Array(b.buffer, b.byteOffset, b.length / 4)
const on = detectVocalOnsets({ sampleRate: 44100, getChannelData: () => pcm })
console.log(JSON.stringify(j.lines.map((l, i) => autoTimeLineWords(l, j.at[i], j.at[i + 1], on))))
''' % (ROOT, ROOT)

if __name__ == '__main__':
    data, stems, out, only = *sys.argv[1:4], (sys.argv[4] if len(sys.argv) > 4 else None)
    with tempfile.TemporaryDirectory(dir=os.environ.get('TMPDIR')) as tmp:
        open(f'{tmp}/a.mts', 'w').write(JS)
        for m in songs(data, only):
            k = m['id']; x = voice(stems, k); L = lines(data, k); at = lrc(data, k) + [len(x) / SR]
            json.dump(dict(lines=L, at=at), open(f'{tmp}/in.json', 'w'))
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{stems}/{k}.flac', '-ar', '44100', '-f', 'f32le', f'{tmp}/x.raw'], check=True)
            t = time.time()
            r = json.loads(subprocess.run(['node', '--no-warnings', f'{tmp}/a.mts', f'{tmp}/in.json', f'{tmp}/x.raw'], check=True, capture_output=True, text=True).stdout)
            save(out, k, ends_by_voice([dict(w=w, s=s) for l, ss in zip(L, r) for w, s in zip(l, ss)], x), True, time.time() - t, len(x) / SR)
            even = [dict(w=w, s=at[i] + (at[i + 1] - at[i]) * j / len(l)) for i, l in enumerate(L) for j, w in enumerate(l)]
            save(out + '-even', k, ends_by_voice(even, x), True, 0, len(x) / SR)
