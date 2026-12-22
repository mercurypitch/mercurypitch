"""wrong.py <walk dir>...: every text the sweep calls wrong, each once, without the ones only covered by a layer above."""
import json, glob, sys
for d in sys.argv[1:]:
    for f in sorted(glob.glob(d + '/sweep-*.json')):
        data = json.load(open(f)); seen = set(); n = 0
        print('##', f.split('/')[-2], f.split('/')[-1], len(data), 'pictures')
        for state, v in data.items():
            for t in v['texts']:
                w = [x for x in t['wrong'] if not x.startswith('over ')]
                if not w: continue
                key = (t['text'][:60], w[0].split(' by ')[0][:60])
                if key in seen: continue
                seen.add(key); n += 1
                print('  ', state, '|', t['text'][:64], '|', '; '.join(w)[:140])
        print('  ', n, 'different')
