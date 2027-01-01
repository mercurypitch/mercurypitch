# RunPod Serverless — Vocal Separation Worker

Server-side stem separation on RunPod serverless (scale-to-zero). This is the
paid "skip the wait" path: a mid-tier GPU separates a ~5-minute song in ~2–3
minutes, billed per second, with **zero idle cost** when no jobs are queued.
The on-device (browser) separator stays free and unlimited.

**One image, two tiers.** The same container runs on both serverless
endpoints the app dispatches to: a **GPU** endpoint (fast, the default) and an
optional **CPU** endpoint (cheaper, slower — runs the same handler on a CPU
instance, falling back to `CPUExecutionProvider`). The tier is chosen by the
caller; this image doesn't need to know which one it's running on.

This directory is deployed independently of the web app — it is a container
image, not part of the Vite/Cloudflare build.

## Contents

| File                    | Purpose                                                                                                                                                                    |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `handler.py`            | RunPod serverless handler — downloads input, separates, returns stems                                                                                                      |
| `Dockerfile`            | CUDA image; pre-bakes the default model to cut cold-starts                                                                                                                 |
| `requirements.txt`      | Python deps (torch/onnxruntime come from CUDA wheels in the Dockerfile)                                                                                                    |
| `test_input.json`       | Sample job for the local test loop                                                                                                                                         |
| `test_input_split.json` | Sample second-pass job (split an instrumental into its parts)                                                                                                              |
| `test_stem_contract.py` | Stem-contract tests — classification, registry, residual reconciliation, and handler/api parity. No GPU or weights needed: `python -m pytest runpod/test_stem_contract.py` |

## Job contract

The handler receives RunPod's `input` object:

```jsonc
{
  "input": {
    "audio_url": "https://.../song.mp3", // handler fetches it
    "audio_base64": "<base64>", // small files inlined in the job (≤7 MB)
    "audio_s3_key": "input/<uuid>.mp3", // big files: handler downloads from S3_BUCKET
    "filename": "song.mp3",
    "model": "roformer", // optional registry name (see below)
    "output_format": "FLAC", // WAV | MP3 | FLAC (FLAC keeps payloads small)
    "stems": ["vocal", "instrumental"],

    // ── Second pass (splitting a stem into its parts) ──
    "source_stem": "original", // or "instrumental"
    "drop_stems": ["vocal"], // default ["vocal"] when source_stem != "original"
    "reconcile_residual": true, // default: on for a second pass
    "residual_stem": "other",
  },
}
```

### Models

`model` is a registry name resolved (and allowlisted) by the handler —
never a raw weights filename. All weights are baked into the image. Every
registry entry declares the stems it produces (`MODEL_REGISTRY[...].stems`),
returned as `model_stems` — so nothing downstream hard-codes a two-stem world.

| Name                 | Weights                                         | Stems                     | What it is                                                                                                                                                                                                                                                                              |
| -------------------- | ----------------------------------------------- | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `roformer` (default) | BS-RoFormer viperx 1297                         | vocal, instrumental       | Highest single-model quality (vocals SDR ~12.9 vs ~10 for MDX); ~2-4x slower than MDX                                                                                                                                                                                                   |
| `mdx`                | UVR-MDX-NET Inst HQ_3                           | vocal, instrumental       | The previous default; fastest tier                                                                                                                                                                                                                                                      |
| `karaoke`            | Mel-Band RoFormer karaoke                       | vocal, instrumental       | Removes only the LEAD vocal — backing vocals stay in the instrumental (its stem is labeled `(Karaoke)` and mapped to `instrumental`)                                                                                                                                                    |
| `ensemble`           | BS-RoFormer + Mel-Band RoFormer Kim, `avg_wave` | vocal, instrumental       | Max quality; ~2x the time of `roformer`, and ensemble members reload per job                                                                                                                                                                                                            |
| `demucs`             | htdemucs                                        | vocal, drums, bass, other | Fast multi-stem tier; one model pass                                                                                                                                                                                                                                                    |
| `demucs-ft`          | htdemucs_ft                                     | vocal, drums, bass, other | Best 4-stem quality — **four** fine-tuned models bagged, so ~4x `demucs`                                                                                                                                                                                                                |
| `demucs-6s`          | htdemucs_6s                                     | + guitar, piano           | The only source of a guitar stem. Piano rides along on the same compute but **bleeds heavily**, so the app drops it by default (`defaultDropStems` in `src/lib/uvr-api.ts`) and the residual pass folds its audio into `other`. The server stays neutral and will return it on request. |

`UVR_DEMUCS_SHIFTS` (default 2) is the main cost dial for the Demucs
tiers: it runs N passes at different offsets and averages them, so
runtime scales almost linearly with it. Set it to 1 to halve the bill.

### Splitting an instrumental into its parts

Breaking an already-separated instrumental into drums/bass/guitar/piano
is the same endpoint with `source_stem: "instrumental"` and a Demucs
model. That flips on two behaviours:

- **`drop_stems`** defaults to `["vocal"]`. Separating an instrumental
  still emits a near-silent vocal stem; keeping it hands the app a dead
  track.
- **`reconcile_residual`** defaults to on, rewriting `residual_stem`
  (default `other`) as `input − Σ(the other kept stems)`. Without it the
  kept stems don't sum back to the instrumental, so muting every part in
  the mixer wouldn't silence it and any energy the model failed to place
  would simply vanish.

Reconciliation is only sound when the input really is the sum of the kept
stems — i.e. already vocal-free. It stays **off** by default for
`source_stem: "original"`, where dropping the vocal and reconciling would
fold the _vocal_ into the residual. The response echoes `source_stem`,
`dropped_stems` and `reconciled_stem` so the app can tell what happened.

The legacy value `UVR-MDX-NET-Inst_HQ_3` is still accepted (maps to
`mdx`). Unknown names fail fast with the valid list — a job can't make
the worker download arbitrary weights on billable time. When adding a
model: extend `MODEL_REGISTRY` in `handler.py`, add the file to the
Dockerfile bake list, rebuild with a new tag, and mirror the entry in
`uvr-api/api.py` + `RUNPOD_ALLOWED_MODELS` in `src/lib/runpod.ts` +
the credit multiplier in `workers/db-worker/src/billing-core.ts`.

Credits: the app debits `tier base × model multiplier` per job
(billing-core `UVR_MODEL_CREDIT_MULTIPLIERS`). Since the 2026-07-06
measurements showed RoFormer is cheaper AND faster than MDX on the GPU,
pricing collapsed to the base for every user-facing 2-stem model (`mdx`,
`roformer`, `karaoke` all 1x = **1 credit per song**); the unexposed
two-model `ensemble` carries a 2x multiplier.

The Demucs tiers are priced off compute: `demucs` and `demucs-6s` at 2x,
`demucs-ft` at 4x (it bags four checkpoints). **These are provisional** —
run a real song through `python handler.py` and correct them from the
measured `cost` block before launch.

Precedence: `audio_s3_key` > `audio_url` > `audio_base64`. The web app's
Cloudflare worker inlines base64 up to 7 MB (the RunPod `/run` payload
limit) and, for larger uploads, streams the file to R2 under `input/` and
passes `audio_s3_key` — the handler then downloads it with its own S3
credentials (the source audio never gets a public URL). A 1-day R2
lifecycle rule on the `input/` prefix expires those staged inputs.

Output:

```jsonc
{
  "stems": [
    {
      "stem": "vocal",
      "filename": "...",
      "url": "https://...", // when S3/R2 is configured
      "size": 1234,
      "duration": 201.3,
    },
    { "stem": "instrumental", "filename": "...", "data_base64": "..." }, // otherwise
  ],
  "model": "roformer",
  "model_files": ["model_bs_roformer_ep_317_sdr_12.9755.ckpt"],
  "output_format": "FLAC",
  "device": "cuda",
  "storage": "s3",
  "timings": {
    "download": 1.2,
    "load_model": 0.0,
    "separate": 132.7,
    "upload": 2.1,
    "total": 136.0,
  },
  "cost": { "gpu_usd_per_hr": 0.69, "billed_secs": 136.0, "usd": 0.0261 },
}
```

The `timings` + `cost` block is intentional: it makes **cost-per-song
measurable for real** from the first job — locally or on a deployed
endpoint — without any external accounting.

## Output storage

Set S3-compatible storage (Cloudflare R2 works) so stems come back as URLs
instead of inline base64. Base64 is only practical for small local-test
files; production must use storage to stay under RunPod payload limits.

| Env var                                     | Meaning                                                                                                                                                                                                |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `S3_BUCKET`                                 | Bucket name                                                                                                                                                                                            |
| `S3_ENDPOINT_URL`                           | e.g. `https://<account>.r2.cloudflarestorage.com`                                                                                                                                                      |
| `S3_ACCESS_KEY_ID` / `S3_SECRET_ACCESS_KEY` | Credentials (also accepts `AWS_*`)                                                                                                                                                                     |
| `S3_REGION`                                 | `auto` for R2                                                                                                                                                                                          |
| `S3_PUBLIC_BASE_URL`                        | Public/CDN base for returned URLs; if empty, presigned GETs are used                                                                                                                                   |
| `S3_URL_TTL_SECS`                           | Presigned URL lifetime (default 24h)                                                                                                                                                                   |
| `S3_KEY_PREFIX`                             | Key prefix inside the bucket (default `runpod`). Set per endpoint to separate environments sharing one bucket — e.g. `runpod-dev` on the dev/test endpoint — and to scope prefix-based lifecycle rules |

Other tunables: `UVR_DEFAULT_MODEL`, `UVR_MODEL_DIR` (default `/models`),
`UVR_MAX_INPUT_BYTES` (default 100 MB), `UVR_MIN_INPUT_SECONDS` (default
12 — RoFormer models need ~11 s of audio; shorter inputs would die with an
opaque tensor error mid-separation), `RUNPOD_GPU_USD_PER_HR` (default
`0.69`, used only for the reported cost figure).

## Separation quality

| Env (endpoint default)  | Job override (`input`) | Default | Meaning                                                                                                                                                                                                                                               |
| ----------------------- | ---------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `UVR_INVERT_USING_SPEC` | `invert_using_spec`    | **on**  | Derive the vocal stem by spectrogram-domain inversion instead of time-domain subtraction. Time-domain leaves phase-misalignment bleed (instrumental audibly leaking into the vocal, varying by song); spec inversion matches the in-browser separator |
| `UVR_MDX_OVERLAP`       | `mdx_overlap`          | 0.25    | MDX chunk overlap (0.1–0.95); higher = smoother seams, slower                                                                                                                                                                                         |
| `UVR_MDX_DENOISE`       | `mdx_denoise`          | off     | MDX two-pass denoise; cleaner output at ~2x inference time                                                                                                                                                                                            |
| `UVR_MDX_SEGMENT_SIZE`  | `mdx_segment_size`     | 256     | MDX segment size (64–4096)                                                                                                                                                                                                                            |
| `UVR_MDXC_OVERLAP`      | `mdxc_overlap`         | 8       | RoFormer/MDXC chunk overlap (integer 2–50 — different semantics from the MDX fraction); higher = smoother seams, slower. RoFormer checkpoints keep their own trained segment size                                                                     |

The warm separator is cached per (model, quality) tuple: jobs using the
endpoint defaults never rebuild; an override rebuilds once (a few seconds).
Each job's resolved settings are logged in the `Job <id> start:` line and
echoed back as `quality` in the output.

## Word times

A job may bring the song's lyrics along: `lyrics_lines`, a list of lines, each
a list of words. When the endpoint has `UVR_WORD_TIMES=1`, the worker finds out
after the separation when each word is sung, on the voice it has just made, and
the answer gets one more entry, in the order of the lines and words sent:

```jsonc
"word_times": {
  "lines": [
    // start and end of each word in seconds; score 0 to 1: how well the
    // singing fits the line; sure: false under 0.30, often a wrong line
    { "s": [12.34, 12.61], "e": [12.58, 13.1], "score": 0.83, "sure": true }
  ]
}
// or, when it could not be done: "word_times": { "error": "<code>" }
```

- **It never costs the song.** It runs last, when the stems are uploaded, has a
  time limit of its own and catches everything that can go wrong. A step that
  hangs on the card is left behind five seconds after the limit; RunPod then
  replaces the worker once the song is delivered (`refresh_worker`). Jobs without `lyrics_lines`, second passes (no voice
  in them) and endpoints without the switch answer exactly as before.
- **The model is loaded as the worker starts**, when the switch is on, and stays
  on the card beside the separation model.
- **Only letters are looked for in the singing.** Brackets, quotes, hyphens and
  digits are left out; a word without letters gets a time between its neighbours.
- **The lyrics go nowhere else.** They are not in the answer, in a log line or
  in storage. RunPod keeps them as part of the job's input for as long as it
  keeps the job.
- **Codes:** `lyrics-refused` (another shape, or over 1,000 lines, 5,000 words
  or 80 letters in a word), `no-voice`, `no-letters`, `lyrics-too-long`,
  `song-too-long`, `took-too-long`, `failed`.

| Env var                      | Default                        | Meaning                                                                                                                 |
| ---------------------------- | ------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| `UVR_WORD_TIMES`             | `0`                            | `1`: on, on the graphics card only. `cpu`: on the processor too (about a quarter of the song's length on eight threads) |
| `UVR_WORD_TIMES_MODEL`       | `/models/omniasr-ctc-1b-v2.pt` | The baked model                                                                                                         |
| `UVR_WORD_TIMES_MAX_SECONDS` | `60`                           | The step's time limit                                                                                                   |

The model is Omnilingual CTC 1B by Meta (Apache 2.0, `hf-audio/omniasr-ctc-1b-v2`),
fetched at one fixed revision and checked against its published sum. The network
is built with torchaudio, which the image has anyway, so there is no new package.
It is baked into the image in half precision (1.95 GB, 1.81 GB to pull) rather
than read from a network volume: it is then on the worker's own disk, as the
separation model is, and the endpoint isn't tied to the volume's data centre.
With the switch off nothing of it is loaded.

Tests: `python -m pytest runpod/test_word_times.py` (no card, no weights).

## Cost & cold-start tuning

RunPod bills **per second from when a worker starts until it stops** — there is
no charge while zero workers run. A billed worker spends time in three phases
(per the RunPod docs); each has a lever:

| Phase              | What it is                                           | Lever                                                                                                                                                                         |
| ------------------ | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Start time**     | Container init + loading the model into GPU memory   | Model is **baked into the image** (no re-download) and **eager-loaded at startup** (`UVR_EAGER_LOAD=1`) so **FlashBoot** can snapshot the warmed worker and restore it in ~2s |
| **Execution time** | Separating the song                                  | Lean one-shot handler + warm model reuse across jobs; set an **execution timeout** on the endpoint (~300s) to cap runaway jobs                                                |
| **Idle timeout**   | Seconds the worker stays up after a job (default 5s) | Tune in endpoint settings — higher reuses the warm worker for a burst of songs, lower cuts idle billing                                                                       |

The handler caches the loaded model across warm invocations, so a second song
on a still-warm worker skips Start time entirely. The full endpoint-settings
recommendations (min/active/max workers, FlashBoot, timeouts, GPU tier) live in
[`docs/claude/RUNPOD.md`](../docs/claude/RUNPOD.md).

## Build & deploy

```bash
# 1. Build and push the image (pinned version tag — never point the
#    endpoint at `latest`; bumping the tag is the controlled release)
docker build -t <registry>/mercurypitch-uvr-runpod:v0.2.1 runpod/
docker push  <registry>/mercurypitch-uvr-runpod:v0.2.1

# 1b. Or, for new code on a released image: same packages, only new layers
docker build -f runpod/Dockerfile.update \
  --build-arg BASE=<registry>/mercurypitch-uvr-runpod:<live tag> \
  -t <registry>/mercurypitch-uvr-runpod:<new tag> runpod/

# 2. RunPod console → Serverless → New Endpoint (type: Queue)
#    - Container image: the pushed tag
#    - GPU: RTX 4090-class (mid-tier) for the ~2-3 min/song target
#    - Active workers: 0  (scale-to-zero — no idle cost)
#    - Max workers: small to start (e.g. 3)
#    - Container disk: 20 GB (the CUDA + torch image is ~10 GB unpacked)
#    - Env: the S3_* vars above

# 3. Note the Endpoint ID; create an API key (RunPod → Settings → API Keys).
#    Wire both into the Cloudflare worker (see docs/claude/RUNPOD.md):
#      wrangler secret put RUNPOD_API_KEY   --env prod
#      wrangler secret put RUNPOD_ENDPOINT_ID --env prod
```

## Measure cost-per-song locally

```bash
cd runpod
pip install -r requirements.txt   # plus torch/onnxruntime for your platform
# point test_input.json at a real audio URL, then:
python handler.py                  # runs once against test_input.json, prints timings + cost
```

Read `cost.usd` from the printed output — that is your measured cost for
that track. Run a handful of representative songs to get a real average
before turning the paid path on.

## How the app talks to this

The Cloudflare worker (`src/worker.ts`) bridges the app's existing
`/api/uvr/*` contract to RunPod's job API via `src/lib/runpod.ts`, so the
front-end needs no new contract. It is **gated behind `RUNPOD_API_KEY` + at
least one tier endpoint (`RUNPOD_ENDPOINT_ID_GPU` / `RUNPOD_ENDPOINT_ID_CPU`)
and an explicit opt-in** (`X-UVR-Provider: runpod` for GPU, `runpod-cpu` for
CPU), and is off by default — the existing container path is unchanged until
you switch it on. See `docs/claude/RUNPOD.md`.
