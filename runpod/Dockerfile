# ============================================================
# MercuryPitch — RunPod Serverless Vocal Separation (CUDA/GPU)
# ============================================================
# Build & push (pinned version tag), then point a RunPod serverless
# endpoint at the image:
#   docker build -t <registry>/mercurypitch-uvr-runpod:v0.2.1 runpod/
#   docker push  <registry>/mercurypitch-uvr-runpod:v0.2.1
# See runpod/README.md for the full deploy + cost-measurement runbook.
# ============================================================
FROM nvidia/cuda:12.4.1-cudnn-runtime-ubuntu22.04

ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PIP_NO_CACHE_DIR=1 \
    DEBIAN_FRONTEND=noninteractive \
    UVR_MODEL_DIR=/models \
    UVR_DEFAULT_MODEL=roformer \
    UVR_EAGER_LOAD=1

WORKDIR /app

# Use the distro python3 (3.10 on ubuntu22.04) consistently: python3-pip
# targets the distro interpreter, so pairing it with a separate python3.11
# splits pip's site-packages from the `python` that runs — imports vanish.
# Explicitly install/upgrade ca-certificates so the OS trust store drops
# revoked roots (Oct 2026 eMudhra/emSign CA compromise).
RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates python3 python3-pip python3-dev ffmpeg \
    && update-ca-certificates --fresh \
    && ln -sf /usr/bin/python3 /usr/bin/python \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .

# Torch + torchvision + torchaudio + onnxruntime from CUDA wheels, then the
# rest of the deps. Installing torchvision from the same cu124 index keeps
# pip from pulling newer PyPI torchvision/torch (cu13) wheels and backtracking
# when audio-separator's onnx2torch dependency asks for torchvision>=0.9.0.
# A smaller image pulls faster onto a fresh worker, which shortens (billable)
# cold starts — so install lean and strip caches afterwards. `python -m pip`
# guarantees packages land in the same interpreter that runs the handler.
RUN python -m pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu124 \
    && python -m pip install onnxruntime-gpu \
    && python -m pip install -r requirements.txt \
    && (find /usr/local/lib -name "__pycache__" -type d -prune -exec rm -rf {} + 2>/dev/null || true) \
    && rm -rf /root/.cache

# Pre-bake every registry model so a cold worker never re-downloads weights
# on a job. RunPod bills per second from worker start, so re-downloading
# weights on every cold start is pure wasted spend — baking removes it.
# Keep this list in sync with MODEL_REGISTRY in handler.py. Loading each
# model at build (CPU, no GPU — onnxruntime warning is normal) both fetches
# the weights and validates the file names against the installed
# audio-separator release. Adds ~2.5 GB to the image; disk is 20 GB.
# (htdemucs_ft is four bagged checkpoints, so it alone pulls ~4x a single
# Demucs model — that is also why its credit multiplier is the highest.)
# Baked BEFORE the handler COPY on purpose: a handler-only change must not
# invalidate this layer (each re-bake re-downloads ~2.5 GB of weights).
# bake_models.py adds atomic .part writes and HTTP Range resume so a single
# upstream TCP reset on a Demucs/RoFormer checkpoint does not fail the build.
COPY bake_models.py .
RUN python bake_models.py

# The word-times model (word_times.py), fetched at one fixed revision, checked
# and kept in half precision: 1.95 GB. In its own layer with the two files it
# needs, so that a change to the handler doesn't fetch it again. It stays
# unused until the endpoint sets UVR_WORD_TIMES=1.
COPY word_model.py bake_word_model.py ./
RUN python bake_word_model.py

COPY handler.py word_times.py ./
COPY test_input.json .

# Route Python ssl, requests, and boto3/botocore through the refreshed OS CA
# bundle so even the winding-down emSign Root CA - G1 in certifi is excluded.
ENV SSL_CERT_FILE=/etc/ssl/certs/ca-certificates.crt \
    REQUESTS_CA_BUNDLE=/etc/ssl/certs/ca-certificates.crt \
    AWS_CA_BUNDLE=/etc/ssl/certs/ca-certificates.crt

# The handler pre-loads this model at startup (UVR_EAGER_LOAD=1) so FlashBoot
# can snapshot the warmed worker and restore it in ~2s on later cold starts.
CMD ["python", "-u", "handler.py"]
