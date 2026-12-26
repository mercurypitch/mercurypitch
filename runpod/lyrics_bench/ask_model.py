"""A language model that sees only texts and times repairs them. Nothing of the song is printed: prompt and answer go through files.

python ask_model.py DATA STEMS HEARD_RUN OUT CASE CLI MODEL [songs]
CASE  heard         Whisper's words and times; the model repairs misheard words, joins and splits, drops invented ones
      lyrics+heard  the true lyrics too; the model gives each of their words a time
CLI   agy | claude
"""
import json, re, subprocess, sys, tempfile, time
from common import ends_by_voice, fill, lines, save, songs, voice

LANG = dict(en='English', fr='French', es='Spanish', de='German')
RULES = dict(heard='''Below is what a speech model heard in the voice track of a {lang} song: one word per line, start and end in seconds.
Repair it: fix misheard words from the context and from repeated parts of the song, join or split words where needed, remove words the model invented
(typical: thanks for watching, subtitles by, a phrase repeated over silence). Keep the times of words you keep. Do not add anything you cannot support.
Answer only with lines of: word<TAB>start<TAB>end''',
    **{'lyrics+heard': '''Below are the exact lyrics of a {lang} song, one numbered word per line, and then what a speech model heard in its voice track,
one word per line with start and end in seconds. The speech model mishears, skips and invents words. Give every numbered word its start and end time:
match the two lists in order, and place words without a match between their neighbours, by their syllables. Starts never go down.
Answer only with lines of: number<TAB>start<TAB>end, one for every numbered word'''})


def ask(cli, model, text):
    with tempfile.TemporaryDirectory() as d:
        cmd = (['agy', '--model', model, '--print-timeout', '280s', '--disable-slash-commands', '--print=' + text] if cli == 'agy' else
               ['claude', '-p', '--model', model, '--output-format', 'json', '--tools', '', '--strict-mcp-config', '--setting-sources', '', '--no-session-persistence'])
        r = subprocess.run(cmd, input=None if cli == 'agy' else text, capture_output=True, text=True, timeout=290, cwd=d)
    if cli == 'agy': return r.stdout, None
    j = json.loads(r.stdout); return j['result'], dict(usd=j.get('total_cost_usd'), usage={k: v for k, v in j['usage'].items() if k.endswith('tokens')})


if __name__ == '__main__':
    data, stems, heard, out, case, cli, model, only = *sys.argv[1:8], (sys.argv[8] if len(sys.argv) > 8 else None)
    for m in songs(data, only):
        h = json.load(open(f'{heard}/{m["id"]}.json')); ws = [w for l in lines(data, m['id']) for w in l]
        text = RULES[case].format(lang=LANG[m['lang']]) + '\n\n'
        if case != 'heard': text += 'LYRICS\n' + '\n'.join(f'{i + 1}\t{w}' for i, w in enumerate(ws)) + '\n\n'
        text += 'HEARD\n' + '\n'.join(f'{w["w"]}\t{w["s"]:.2f}\t{w["e"]:.2f}' for w in h['words'])
        t = time.time(); a, cost = ask(cli, model, text); secs = time.time() - t
        rows = re.findall(r'^\s*([^\t\n]+)\t\s*([\d.]+)\t\s*([\d.]+)\s*$', a, re.M)
        if case == 'heard': words = [dict(w=x, s=float(s), e=float(e)) for x, s, e in rows]
        else:
            words = [dict(w=w, s=None) for w in ws]
            for n, s, e in rows:
                if n.isdigit() and 0 < int(n) <= len(ws): words[int(n) - 1]['s'] = float(s)
            words = ends_by_voice(fill(words), voice(stems, m['id']))
        print(m['id'], 'answer lines', len(rows), 'chars in/out', len(text), len(a), cost or '')
        if rows: save(out, m['id'], words, case != 'heard', secs, h['dur'])
