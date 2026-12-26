"""The voice alone, with the model and settings of runpod/handler.py's default (BS-RoFormer), saved as 16 kHz mono."""
import glob, os, subprocess, sys, tempfile, time
from audio_separator.separator import Separator
from common import cap, songs

data, models, out, only = sys.argv[1], sys.argv[2], sys.argv[3], (sys.argv[4] if len(sys.argv) > 4 else None)
os.makedirs(out, exist_ok=True)
cap()
todo = [m['id'] for m in songs(data, only) if not os.path.exists(f'{out}/{m["id"]}.flac')]
if not todo: sys.exit()
end, slow = float(os.environ.get('DEADLINE', 'inf')), 70.0
with tempfile.TemporaryDirectory(dir=os.environ.get('TMPDIR')) as tmp:
    s = Separator(output_dir=tmp, model_file_dir=models, output_format='FLAC', output_single_stem='Vocals', log_level=30,
                  mdxc_params=dict(segment_size=256, override_model_segment_size=False, batch_size=1, overlap=8, pitch_shift=0))
    s.load_model('model_bs_roformer_ep_317_sdr_12.9755.ckpt')
    for k in todo:
        if time.time() + 1.3 * slow > end: print('no time left in this turn'); break
        t = time.time(); s.separate(f'{data}/{k}.mp3'); f = glob.glob(f'{tmp}/{k}*')[0]
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-ac', '1', '-ar', '16000', '-c:a', 'flac', f'{out}/{k}.part.flac'], check=True)
        os.rename(f'{out}/{k}.part.flac', f'{out}/{k}.flac'); os.remove(f)
        slow = max(slow, time.time() - t); print(k, f'{time.time() - t:.1f}s', flush=True)
