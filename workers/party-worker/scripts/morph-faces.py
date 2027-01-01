#!/usr/bin/env python3
# Prepares how the scoreboard's portraits turn into one another on the party's
# TV (the scoreboard behind the scores). Every few seconds one portrait of a
# round becomes the next, like a morph. The TV only bends two pictures along a
# net made here: 30 points across and 37 down, and for each point where it lies
# in the first picture, where in the second, and when its colours change.
#
# In what order, for each pair of neighbours in a round of board.json:
# 1. Place the net. A net in the middle between the two faces is bent, coarse
#    to fine in four stages, until what lies under each point is the same in
#    both pictures (hair on hair, skin on skin, clothes on clothes) and the
#    face points (eyes, brows, lips, nose, the oval) meet. Its cells may
#    stretch and bend a little, but never fold.
# 2. The times. Hair changes first, from the crown down, then the face, then
#    the clothes. A few pairs have their own exceptions (NARROW, EARLY, FRONT).
# nets.bin holds, round by round in the order of board.json, three blocks per
# pair: from, to, when. Each is 37 x 30 x 2 Int16 in steps of 1/4096: x and y
# as parts of the picture's width and height, and begin and takes as parts of
# the change.
#
# The settings that matter:
# - STAGE_ITERATIONS and STAGE_BLURS: how long each stage runs and how blurred
#   the parts are in it. Early stages line up whole shapes, later ones edges.
# - POINT_WEIGHT and FACE_WEIGHTS: how hard the face points pull together.
#   More keeps faces on faces, but the hair and shoulders then follow less.
# - BEND and STRETCH: how stiff the net is. Less lets it reach further, and
#   it shows as wobbling lines when the pictures move.
# - SMALLEST_CELL and LARGEST_CELL: how much a cell may shrink or grow (its
#   area, against the middle net). Below the smallest it begins to fold.
# These numbers made the nets on the TV; change one and look at the result.
#
# How the pictures were made: from public/legends/<name>.webp in the framing
# of melt-faces.mjs (580 x 720). Microphones, hands, the trumpet and the app's
# silver strands were covered with LaMa (Apache 2.0), some borders by hand.
# Hair and clothes of dark portraits were lifted so that they stand out from
# the night; skin is never lightened. The lower edge melts away.
#
# Inputs in scripts/scoreboard-faces:
# - board.json: the rounds (and where each face is, for the TV).
# - points.json: per portrait the 478 face points of MediaPipe's face
#   landmarker on the framed picture, x and y in whole pixels, one after
#   the other.
# - <name>-parts.webp: 145 x 180, lossless: hair in red, skin in green,
#   clothes in blue. From MediaPipe's selfie multiclass segmenter on the framed
#   picture: the face oval counts as skin, anything worn above the chin as
#   hair, skin from just below the chin down as clothes, a hat as hair, and
#   what was painted out of the picture as nothing. Each pixel adds up to 1
#   at most.
#
# To add a portrait: make its picture as above, its points and parts in the
# same way, add it to a round in board.json and run this for all pairs. The
# same when the order in a round changes: nets.bin follows the rounds.
#
# The nets.bin that is here was placed on 1 January 2027, from the same points
# and parts before they were rounded to fit in here, and every change was looked
# at. The placing amplifies even the last bit of a float. So the same inputs give
# the same nets every time, but from the rounded ones a net comes out a little
# different: by less than 2 pixels on average, and by up to 21 in single places.
# No number says whether a change is a good one. After a run, look at every one
# on the TV.
#
# Run it with Python 3 and numpy, opencv-python-headless, pillow and torch:
#   python3 morph-faces.py                  all pairs, writes nets.bin
#   python3 morph-faces.py elvis:sinatra    only these, the others stay
#   python3 morph-faces.py --check          says how far nets.bin is from what
#                                           the files beside it give, and fails
#                                           when it belongs to others
# A pair takes a few seconds on one core; all 19 take about 15 s on 4.

import argparse
import json
import sys
import time
from multiprocessing import Pool
from pathlib import Path

import cv2
import numpy as np
import torch
import torch.nn.functional as F
from PIL import Image

FOLDER = Path(__file__).resolve().parent / 'scoreboard-faces'
WIDTH, HEIGHT = 580, 720
# The parts are this many times smaller than the pictures.
SMALL = 4
SMALL_W, SMALL_H = WIDTH // SMALL, HEIGHT // SMALL
ACROSS, DOWN = 30, 37
STEP = 4096
# Two nets for the same two portraits are this close, in pixels on average.
SAME_NET = 3

# Four stages, coarse to fine: each adds a finer net of offsets to the last.
LEVELS = [(4, 5), (8, 10), (15, 19), (ACROSS, DOWN)]
RATES = (4e-3, 2.5e-3, 1.5e-3, 8e-4)
STAGE_BLURS = (9, 4.5, 2, 0.8)
STAGE_ITERATIONS = (110, 110, 120, 140)

PARTS_WEIGHT = 60
# Hair counts most, clothes least.
CHANNEL_WEIGHTS = (1.3, 1.0, 0.7)
POINT_WEIGHT = 9000
BEND = 0.0012
STRETCH = 0.04
SMALLEST_CELL = 0.15
LARGEST_CELL = 7
FOLD_WEIGHT = 400
GROW_WEIGHT = 0.5
# Both pictures move by the same amount, in opposite directions.
SYMMETRY_WEIGHT = 30
# The net keeps to the picture's edges.
EDGE_WEIGHT = 600

# MediaPipe face landmark numbers.
OVAL = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365,
        379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93,
        234, 127, 162, 21, 54, 103, 67, 109]
LEFT_EYE = [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159,
            160, 161, 246]
RIGHT_EYE = [263, 249, 390, 373, 374, 380, 381, 382, 362, 398, 384, 385, 386,
             387, 388, 466]
LEFT_BROW = [70, 63, 105, 66, 107, 55, 65, 52, 53, 46]
RIGHT_BROW = [300, 293, 334, 296, 336, 285, 295, 282, 283, 276]
OUTER_LIPS = [61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 409, 270,
              269, 267, 0, 37, 39, 40, 185]
INNER_LIPS = [78, 95, 88, 178, 87, 14, 317, 402, 318, 324, 308, 415, 310,
              311, 312, 13, 82, 81, 80, 191]
NOSE = [168, 6, 197, 195, 5, 4, 1, 19, 94, 2, 98, 97, 326, 327, 48, 115, 220,
        45, 275, 440, 344, 278, 64, 294]
IRISES = [468, 473]
# Every other point of the face pulls a little.
FACE_WEIGHTS = [(OVAL, 0.6), (LEFT_EYE, 1.6), (RIGHT_EYE, 1.6),
                (LEFT_BROW, 1.0), (RIGHT_BROW, 1.0), (OUTER_LIPS, 1.5),
                (INNER_LIPS, 1.3), (NOSE, 0.9), (IRISES, 1.5)]
OTHER_POINTS = 0.15

# When colours change, as (begin, takes) in parts of the change. Hair begins
# at the first number at the crown and later by the second further down.
HAIR_TIMES = (0.03, 0.46, 0.20)
FACE_TIMES = (0.28, 0.34)
CLOTHES_TIMES = (0.56, 0.36)
# A hat against curls, orange against blond or black: a narrower wave, so
# less of the two is there at once.
NARROW = {('sinatra', 'prince'), ('freddie', 'sinatra'), ('elvis', 'sinatra'),
          ('sinatra', 'freddie'), ('sinatra', 'elvis'),
          ('lady-gaga', 'david-bowie'), ('david-bowie', 'elvis')}
NARROW_HAIR_TIMES = (0.03, 0.54, 0.11)
# Clothes that bring the light the hair takes away come with the hair.
EARLY = {('miriam-makeba', 'nina-simone'): 0.24}
# So unlike each other that only one front from the crown to the clothes
# keeps them apart.
FRONT = {('david-bowie', 'elvis'), ('lady-gaga', 'david-bowie')}


def smoothstep(low, high, x):
    t = np.clip((x - low) / (high - low), 0, 1)
    return t * t * (3 - 2 * t)


def read_rounds():
    board = json.loads((FOLDER / 'board.json').read_text())
    return board['rounds']


def all_pairs(rounds):
    """Each portrait of a round with the next, the last with the first."""
    pairs = []
    for names in rounds.values():
        for i, name in enumerate(names):
            pairs.append((name, names[(i + 1) % len(names)]))
    return pairs


def read_points(name):
    flat = json.loads((FOLDER / 'points.json').read_text())[name]
    return np.array(flat, dtype=np.float64).reshape(-1, 2)


def read_parts(name):
    """Hair, skin and clothes, 3 x 180 x 145, from 0 to 1."""
    image = Image.open(FOLDER / f'{name}-parts.webp').convert('RGB')
    return np.asarray(image).astype(np.float32).transpose(2, 0, 1) / 255


def face_weights():
    weights = np.full(478, OTHER_POINTS)
    for points, weight in FACE_WEIGHTS:
        weights[points] = weight
    return weights


def blur(t, sigma):
    """Gaussian blur of a 1 x C x H x W tensor, edges repeated."""
    radius = int(3 * sigma + 1)
    kernel = torch.exp(-torch.arange(-radius, radius + 1).float() ** 2
                       / (2 * sigma * sigma))
    kernel /= kernel.sum()
    channels = t.shape[1]
    across = kernel.view(1, 1, 1, -1).expand(channels, 1, 1, -1)
    down = kernel.view(1, 1, -1, 1).expand(channels, 1, -1, 1)
    t = F.conv2d(F.pad(t, (radius, radius, 0, 0), mode='replicate'),
                 across, groups=channels)
    return F.conv2d(F.pad(t, (0, 0, radius, radius), mode='replicate'),
                    down, groups=channels)


class Net:
    """Offsets of the middle net towards either picture: 2 x 2 x 37 x 30,
    the first for the first picture, then x and y."""

    def __init__(self):
        self.levels = [torch.zeros(2, 2, rows, cols, requires_grad=True)
                       for cols, rows in LEVELS]
        groups = [{'params': [level], 'lr': rate}
                  for level, rate in zip(self.levels, RATES)]
        self.optimizer = torch.optim.Adam(groups)

    def offsets(self):
        total = 0
        for level in self.levels:
            total = total + F.interpolate(level, size=(DOWN, ACROSS),
                                          mode='bicubic', align_corners=True)
        return total


class Pair:
    """What stays the same for a pair while its net is placed."""

    def __init__(self, first, second):
        self.parts = [torch.tensor(read_parts(name))[None]
                      for name in (first, second)]
        scale = np.array([WIDTH, HEIGHT])
        a, b = [read_points(n) / scale for n in (first, second)]
        self.points_a = torch.tensor(a, dtype=torch.float32)
        self.points_b = torch.tensor(b, dtype=torch.float32)
        self.weights = torch.tensor(face_weights(), dtype=torch.float32)
        self.middle = (self.points_a + self.points_b) / 2
        self.aspect = torch.tensor([WIDTH / HEIGHT, 1.0])
        # The melted lower edge counts for little.
        rows = np.linspace(0, 1, SMALL_H)
        seen = 1 - smoothstep(0.74, 0.95, rows)
        seen = torch.tensor(seen, dtype=torch.float32)[None, None, :, None]
        self.seen = seen * 0.94 + 0.06
        gy, gx = torch.meshgrid(torch.linspace(0, 1, SMALL_H),
                                torch.linspace(0, 1, SMALL_W), indexing='ij')
        self.base = torch.stack([gx, gy])[None]


def parts_loss(pair, d, blurred):
    """How unlike the two pictures are under the bent net."""
    dense = F.interpolate(d, size=(SMALL_H, SMALL_W), mode='bilinear',
                          align_corners=True)
    where_a = pair.base + dense[:1]
    where_b = pair.base + dense[1:]
    seen_a = F.grid_sample(blurred[0], (where_a * 2 - 1).permute(0, 2, 3, 1),
                           align_corners=True, padding_mode='border')
    seen_b = F.grid_sample(blurred[1], (where_b * 2 - 1).permute(0, 2, 3, 1),
                           align_corners=True, padding_mode='border')
    channels = torch.tensor(CHANNEL_WEIGHTS)[None, :, None, None]
    difference = ((seen_a - seen_b) ** 2) * channels * pair.seen
    return difference.mean() * PARTS_WEIGHT


def points_loss(pair, d):
    """How far the face points of the two pictures land from each other."""
    grid = (pair.middle * 2 - 1)[None, None].expand(2, 1, -1, -1)
    moved = F.grid_sample(d, grid, align_corners=True)
    moved = moved[:, :, 0].permute(0, 2, 1)
    miss_a = (pair.middle + moved[0] - pair.points_a) * pair.aspect
    miss_b = (pair.middle + moved[1] - pair.points_b) * pair.aspect
    squared = miss_a ** 2 + miss_b ** 2
    weighted = pair.weights[:, None] * squared
    return weighted.sum() / pair.weights.sum() * POINT_WEIGHT


def stiffness_loss(pair, d):
    """Bending and stretching of the net, in picture proportions."""
    s = d * pair.aspect.view(1, 2, 1, 1)
    dx = (s[..., 1:] - s[..., :-1]) * ACROSS * pair.aspect[0] ** -1 * 1.0
    dy = (s[..., 1:, :] - s[..., :-1, :]) * DOWN
    bx = (s[..., 2:] - 2 * s[..., 1:-1] + s[..., :-2]) * ACROSS * ACROSS
    by = (s[..., 2:, :] - 2 * s[..., 1:-1, :] + s[..., :-2, :]) * DOWN * DOWN
    bxy = (s[..., 1:, 1:] - s[..., 1:, :-1] - s[..., :-1, 1:]
           + s[..., :-1, :-1]) * ACROSS * DOWN
    bend = (bx ** 2).mean() + (by ** 2).mean() + 2 * (bxy ** 2).mean()
    stretch = (dx ** 2).mean() + (dy ** 2).mean()
    return bend, stretch


def fold_loss(d):
    """Cells that shrink towards folding, or grow too much."""
    jx = (d[..., 1:] - d[..., :-1]) * (ACROSS - 1)
    jy = (d[..., 1:, :] - d[..., :-1, :]) * (DOWN - 1)
    area = ((1 + jx[:, 0, :-1]) * (1 + jy[:, 1, :, :-1])
            - jx[:, 1, :-1] * jy[:, 0, :, :-1])
    shrink = (F.relu(SMALLEST_CELL - area) ** 2).mean() * FOLD_WEIGHT
    grow = (F.relu(area - LARGEST_CELL) ** 2).mean() * GROW_WEIGHT
    return shrink + grow


def edge_loss(d):
    """The outer points of the net stay at the picture's edges."""
    x = torch.linspace(0, 1, ACROSS)[None, None, :] + d[:, 0]
    y = torch.linspace(0, 1, DOWN)[None, :, None] + d[:, 1]
    bottom = (F.relu(0.97 - y[:, -1]) ** 2).mean()
    top = (F.relu(y[:, 0] - 0.05) ** 2).mean()
    left = (F.relu(x[:, :, 0] - 0.02) ** 2).mean()
    right = (F.relu(0.98 - x[:, :, -1]) ** 2).mean()
    return (bottom + top + left + right) * EDGE_WEIGHT


def place_net(first, second):
    """Where each point of the net lies in either picture, 37 x 30 x 2 each."""
    pair = Pair(first, second)
    net = Net()
    for sigma, iterations in zip(STAGE_BLURS, STAGE_ITERATIONS):
        blurred = [blur(p, sigma) for p in pair.parts]
        for _ in range(iterations):
            d = net.offsets()
            # Keep this order: the gradients add up in it, and the
            # placing amplifies even the last bit of a float.
            parts = parts_loss(pair, d, blurred)
            points = points_loss(pair, d)
            bend, stretch = stiffness_loss(pair, d)
            fold = fold_loss(d)
            symmetry = ((d[0] + d[1]) ** 2).mean() * SYMMETRY_WEIGHT
            edge = edge_loss(d)
            loss = (parts + points + bend * BEND + stretch * STRETCH + fold
                    + symmetry + edge)
            net.optimizer.zero_grad()
            loss.backward()
            net.optimizer.step()
    with torch.no_grad():
        d = net.offsets()
        base = torch.stack(torch.meshgrid(torch.linspace(0, 1, ACROSS),
                                          torch.linspace(0, 1, DOWN),
                                          indexing='xy'))
        at_a = (base + d[0]).numpy().transpose(1, 2, 0)
        at_b = (base + d[1]).numpy().transpose(1, 2, 0)
    return at_a.astype(np.float32), at_b.astype(np.float32)


def sample(layer, at):
    """A part's value at net points given as parts of the picture."""
    # A small pixel covers 4 x 4 pixels of the picture; its middle is at 1.5.
    x = ((at[..., 0] * (WIDTH - 1) - 1.5) / SMALL).astype(np.float32)
    y = ((at[..., 1] * (HEIGHT - 1) - 1.5) / SMALL).astype(np.float32)
    return cv2.remap(layer, x, y, cv2.INTER_LINEAR,
                     borderMode=cv2.BORDER_REPLICATE)


def parts_at(name, at):
    """Hair, skin and clothes of a portrait, softened, under its net."""
    layers = [cv2.GaussianBlur(p, (0, 0), 4 / SMALL) for p in read_parts(name)]
    return [sample(layer, at) for layer in layers]


def soften(grid, sigma):
    return cv2.GaussianBlur(grid.astype(np.float32), (0, 0), sigma)


def change_times(first, second, at_a, at_b):
    """For every net point: when its colours begin to change, and how long
    they take, 37 x 30 x 2."""
    hair_times, clothes_times = HAIR_TIMES, CLOTHES_TIMES
    if (first, second) in NARROW:
        hair_times = NARROW_HAIR_TIMES
    if (first, second) in EARLY:
        clothes_times = (EARLY[first, second], CLOTHES_TIMES[1])
    a = parts_at(first, at_a)
    b = parts_at(second, at_b)
    hair = np.maximum(a[0], b[0])
    clothes = np.maximum(a[2], b[2]) * (1 - hair * 0.5)
    if (first, second) in EARLY:
        hair = np.maximum(a[0] * (1 - b[2]), b[0])
        clothes = np.maximum(a[2], b[2])
    skin = np.minimum(a[1], b[1])
    height = 0.5 * (at_a + at_b)[..., 1]
    # What is in no part (the sky) changes from the top down.
    weights = [hair * 1.2, skin * 1.5, clothes, np.full_like(hair, 0.04)]
    weights = np.stack([soften(w, 0.8) for w in weights])
    down = np.clip((height - 0.22) / 0.55, 0, 1)
    sky = 0.08 + 0.5 * np.clip((height - 0.15) / 0.7, 0, 1)
    begins = np.stack([hair_times[0] + hair_times[1] * down,
                       np.full_like(down, FACE_TIMES[0]),
                       np.full_like(down, clothes_times[0]), sky])
    takes = np.stack([np.full_like(down, hair_times[2]),
                      np.full_like(down, FACE_TIMES[1]),
                      np.full_like(down, clothes_times[1]),
                      np.full_like(down, 0.4)])
    begin = (weights * begins).sum(0) / weights.sum(0)
    take = (weights * takes).sum(0) / weights.sum(0)
    if (first, second) in FRONT:
        begin = 0.03 + 0.66 * np.clip((height - 0.16) / 0.72, 0, 1)
        take = np.full_like(begin, 0.20)
    times = np.dstack([soften(begin, 0.7), soften(take, 0.7)])
    return times.astype(np.float32)


def make_pair(pair):
    """The three blocks of a pair, in steps, and how long it took."""
    torch.set_num_threads(1)
    start = time.time()
    first, second = pair
    at_a, at_b = place_net(first, second)
    when = change_times(first, second, at_a, at_b)
    blocks = [np.round(x * STEP) for x in (at_a, at_b, when)]
    return np.stack(blocks).astype(np.int16), time.time() - start


def read_nets(count):
    path = FOLDER / 'nets.bin'
    if not path.exists():
        return None
    nets = np.fromfile(path, dtype=np.int16)
    if nets.size != count * 3 * DOWN * ACROSS * 2:
        return None
    return nets.reshape(count, 3, DOWN, ACROSS, 2)


def distances(new, old):
    """Largest and mean distance in pixels between the points of two nets,
    over both pictures, and the largest difference in times."""
    scale = np.array([WIDTH, HEIGHT]) / STEP
    moved = (new[:2].astype(np.float64) - old[:2]) * scale
    far = np.hypot(moved[..., 0], moved[..., 1])
    times = np.abs(new[2].astype(np.float64) - old[2]).max() / STEP
    return far.max(), far.mean(), times


def chosen_pairs(args, pairs):
    if not args.pairs:
        return pairs
    chosen = []
    for text in args.pairs:
        pair = tuple(text.split(':'))
        if pair not in pairs:
            sys.exit(f'{text} is no pair of neighbours in board.json')
        chosen.append(pair)
    return chosen


def check_names(pairs):
    points = json.loads((FOLDER / 'points.json').read_text())
    for name in sorted({n for pair in pairs for n in pair}):
        for need in (f'{name}.webp', f'{name}-parts.webp'):
            if not (FOLDER / need).exists():
                sys.exit(f'{need} is missing in {FOLDER}')
        if name not in points:
            sys.exit(f'{name} has no points in points.json')


def main():
    parser = argparse.ArgumentParser(description='Makes the nets in nets.bin.')
    parser.add_argument('pairs', nargs='*', help='first:second, as in a round')
    parser.add_argument('--check', action='store_true',
                        help='compare with nets.bin instead of writing it')
    parser.add_argument('--jobs', type=int, default=4,
                        help='pairs at once, one core each')
    args = parser.parse_args()
    pairs = all_pairs(read_rounds())
    chosen = chosen_pairs(args, pairs)
    check_names(chosen)
    nets = read_nets(len(pairs))
    if nets is None and (args.check or len(chosen) < len(pairs)):
        sys.exit('nets.bin is missing or has other rounds: make all pairs')
    start = time.time()
    with Pool(min(args.jobs, len(chosen))) as pool:
        made = pool.map(make_pair, chosen, chunksize=1)
    worst = 0
    for pair, (blocks, seconds) in zip(chosen, made):
        index = pairs.index(pair)
        if args.check:
            largest, mean, times = distances(blocks, nets[index])
            worst = max(worst, mean)
            print(f'{pair[0]:>22} > {pair[1]:<22} largest {largest:5.2f} px,'
                  f' mean {mean:5.2f} px, times {times:.4f}, {seconds:.0f} s')
        else:
            if nets is None:
                nets = np.zeros((len(pairs), 3, DOWN, ACROSS, 2), np.int16)
            nets[index] = blocks
    print(f'{len(chosen)} pairs in {time.time() - start:.0f} s')
    if args.check:
        return 1 if worst > SAME_NET else 0
    nets.tofile(FOLDER / 'nets.bin')
    return 0


if __name__ == '__main__':
    sys.exit(main())
