"""The network of the word-times model, and where its weights lie.

On its own, because the image bakes the weights with it: a change to
word_times.py must not fetch and convert them again.
"""

from __future__ import annotations

import os
from typing import Any

MODEL_FILE = os.getenv(
    "UVR_WORD_TIMES_MODEL",
    os.path.join(os.getenv("UVR_MODEL_DIR", "/models"), "omniasr-ctc-1b-v2.pt"),
)


def build_network() -> Any:
    """Omnilingual CTC 1B is a wav2vec 2.0 encoder with one linear layer, which
    torchaudio (already in the image) has. Made without weights: `load_state_dict`
    with assign=True puts the file's own in place."""
    import torch
    from torchaudio.models import wav2vec2_model

    with torch.device("meta"):
        net = wav2vec2_model(
            extractor_mode="layer_norm",
            extractor_conv_layer_config=[(512, 10, 5)] + [(512, 3, 2)] * 4
            + [(512, 2, 2)] * 2,
            extractor_conv_bias=True,
            encoder_embed_dim=1280,
            encoder_projection_dropout=0.0,
            encoder_pos_conv_kernel=128,
            encoder_pos_conv_groups=16,
            encoder_num_layers=48,
            encoder_num_heads=16,
            encoder_attention_dropout=0.0,
            encoder_ff_interm_features=5120,
            encoder_ff_interm_dropout=0.0,
            encoder_dropout=0.0,
            encoder_layer_norm_first=True,
            encoder_layer_drop=0.0,
            aux_num_out=10_288,
        )
        torch.nn.utils.parametrize.remove_parametrizations(
            net.encoder.transformer.pos_conv_embed.conv, "weight"
        )
    return net
