"""Puts the word-times model into the image, in half precision.

Meta's Omnilingual CTC 1B (Apache-2.0) as published at hf-audio, one fixed
revision, checked by its hash. The published file is 3.9 GB of 32-bit numbers;
on a card the model runs in 16 bits, so the image carries those (1.95 GB) and
a cold worker reads half as much. The layers get the names torchaudio uses,
which is what word_model.py builds the network with.

  python bake_word_model.py                    download, convert, clean up
  python bake_word_model.py FOLDER OUT.pt      convert files that are there
"""

from __future__ import annotations

import hashlib
import json
import os
import re
import shutil
import struct
import sys
import tempfile

import torch

from word_model import MODEL_FILE, build_network

REVISION = "9e5b822cfca5bdbb03d8a0d42ff736189e15f5b2"
SOURCE = f"https://huggingface.co/hf-audio/omniasr-ctc-1b-v2/resolve/{REVISION}"
WEIGHTS_SHA256 = "0e01db42fe37ee6fc60b69652e0c92433ce94b79009a2bf98735f783f3bab897"

# Published name -> torchaudio's, tried in order.
NAMES = [
    (r"^ctc_head\.", "aux."),
    (r"^model\.audio_tower\.subsampling\.conv_layers\.", "feature_extractor.conv_layers."),
    (r"^model\.audio_tower\.subsampling\.", "encoder.feature_projection."),
    (r"^model\.audio_tower\.encode_positions\.", "encoder.transformer.pos_conv_embed."),
    (r"^model\.audio_tower\.", "encoder.transformer."),
]


def rename(name: str) -> str:
    for pattern, new in NAMES:
        if re.match(pattern, name):
            return re.sub(pattern, new, name)
    raise ValueError(f"unknown layer {name}")


def read_weights(path: str) -> dict[str, torch.Tensor]:
    """A safetensors file is a length, a JSON table and the numbers."""
    with open(path, "rb") as fh:
        size = struct.unpack("<Q", fh.read(8))[0]
        table = json.loads(fh.read(size))
    table.pop("__metadata__", None)
    numbers = torch.from_file(
        path, size=os.path.getsize(path), dtype=torch.uint8, shared=False
    )
    state = {}
    for name, entry in table.items():
        if entry["dtype"] != "F32":
            raise ValueError(f"{name} is {entry['dtype']}, expected F32")
        a, b = (8 + size + n for n in entry["data_offsets"])
        # clone: the table's length need not be a multiple of four.
        part = numbers[a:b].clone().view(torch.float32).reshape(entry["shape"])
        state[rename(name)] = part.half()
    return state


def read_letters(path: str) -> dict[str, int]:
    with open(path, encoding="utf-8") as fh:
        tokens = json.load(fh)["model"]["vocab"]
    if tokens[0][0] != "<s>":
        raise ValueError("the blank is no longer the first entry")
    return {t[0]: i for i, t in enumerate(tokens) if len(t[0]) == 1 and t[0] != " "}


def convert(folder: str, out: str) -> None:
    weights = os.path.join(folder, "model.safetensors")
    found = sha256(weights)
    if found != WEIGHTS_SHA256:
        raise ValueError(f"{weights} is not the published file ({found})")
    state = read_weights(weights)
    build_network().load_state_dict(state, assign=True)  # every layer, no extra one
    os.makedirs(os.path.dirname(out) or ".", exist_ok=True)
    torch.save(
        {"state": state, "letters": read_letters(os.path.join(folder, "tokenizer.json"))},
        f"{out}.part",
    )
    os.replace(f"{out}.part", out)
    print(f"[bake_word_model] {out}: {os.path.getsize(out) / 1e9:.2f} GB", flush=True)


def sha256(path: str) -> str:
    digest = hashlib.sha256()
    with open(path, "rb") as fh:
        while chunk := fh.read(1 << 22):
            digest.update(chunk)
    return digest.hexdigest()


def main() -> None:
    if len(sys.argv) == 3:
        convert(sys.argv[1], sys.argv[2])
        return
    from bake_models import download_with_resume

    folder = tempfile.mkdtemp()
    try:
        for name in ("tokenizer.json", "model.safetensors"):
            download_with_resume(f"{SOURCE}/{name}", os.path.join(folder, name))
        convert(folder, MODEL_FILE)
    finally:
        shutil.rmtree(folder, ignore_errors=True)


if __name__ == "__main__":
    main()
