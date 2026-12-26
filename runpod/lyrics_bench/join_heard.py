"""Known lyrics timed from what Whisper heard: equal words take its times, the rest lie in between. No model runs here.

python join_heard.py DATA STEMS HEARD_RUN OUT [songs]
"""
import json, sys, time
from common import ends_by_voice, fill, lines, save, songs, voice
from score import pair

if __name__ == '__main__':
    data, stems, heard, out, only = *sys.argv[1:5], (sys.argv[5] if len(sys.argv) > 5 else None)
    for m in songs(data, only):
        h = json.load(open(f'{heard}/{m["id"]}.json')); ws = [w for l in lines(data, m['id']) for w in l]
        t = time.time(); words = [dict(w=w, s=None) for w in ws]
        for i, j in pair(ws, [w['w'] for w in h['words']]): words[i]['s'] = h['words'][j]['s']
        save(out, m['id'], ends_by_voice(fill(words), voice(stems, m['id'])), True, h['secs'] + time.time() - t, h['dur'])
