#!/usr/bin/env node
// ============================================================
// Load check: the practice lists through a LOCAL db-worker
// ============================================================
//
// Many singers push and pull the four practice lists (the run log, the Ear
// Lab's readings, its Index runs and its ratings) at full caps, the way the
// settings sync does: read the key's row, merge with the real resolver
// (src/lib/practice-lists.ts), create or update. Some singers push from two
// devices at once, which can leave one device's entries off the account for
// a push (the same-second gap); the check then lets each device push once
// more and counts any entry still missing.
//
// Local only. It refuses any API that is not localhost or 127.0.0.1: start
// the worker yourself (cd workers/db-worker && npx wrangler dev --port P)
// after applying the migrations locally. Not part of CI.
//
//   node scripts/load-practice-lists.mjs --api http://127.0.0.1:8797 \
//     [--singers 200] [--two-device-every 4] [--concurrency 20] \
//     [--out results.json]
//
// Anonymous sign-up is rate-limited per address, so each singer signs up
// from its own made-up address in CF-Connecting-IP (a local worker reads
// the header as the client sent it).

import { randomUUID } from 'node:crypto'
import { writeFileSync } from 'node:fs'
import { argv, exit } from 'node:process'
import { EAR_CALIBRATIONS_KEPT, EAR_CALIBRATIONS_KEY, EAR_RATINGS_KEY, EAR_READINGS_KEPT, EAR_READINGS_KEY, EAR_CALIBRATIONS_LIST, EAR_READINGS_LIST, EXERCISE_HISTORY_KEPT, EXERCISE_HISTORY_KEY, EXERCISE_HISTORY_LIST, mergeEarCalibrationsOnPull, mergeEarRatingsOnPull, mergeEarReadingsOnPull, mergeExerciseHistoryOnPull, practiceEntryKey, } from '../src/lib/practice-lists.ts'

function arg(name, fallback) {
  const at = argv.indexOf(`--${name}`)
  return at === -1 ? fallback : argv[at + 1]
}

const API = arg('api', '')
const SINGERS = Number(arg('singers', '200'))
const TWO_DEVICE_EVERY = Number(arg('two-device-every', '4'))
const CONCURRENCY = Number(arg('concurrency', '20'))
const OUT = arg('out', '')

const local = /^http:\/\/(127\.0\.0\.1|localhost):\d+$/
if (!local.test(API)) {
  console.error('--api must be a local worker, e.g. http://127.0.0.1:8797')
  exit(2)
}

// ── The four lists, as each device holds them ─────────────────────

const T0 = Date.UTC(2026, 0, 5, 9, 0)
const MINUTE = 60_000
const RUN_TYPES = ['pitch-hold', 'scale-runner', 'siren', 'arpeggio-jumper']
const THRESHOLD = [
  'hairline',
  'beat-hunt',
  'the-grid',
  'drift',
  'colour',
  'span',
]
const IDENTIFICATION = [
  'home',
  'gravity',
  'the-pull',
  'echo',
  'contour',
  'leap',
  'stack',
  'cadence',
  'bassline',
  'pulse',
  'chart',
  'subdivide',
]

// Unrounded, as a staircase, an accuracy or an Elo update leaves a number:
// the long end of what a real list's text measures.
const float = (base, n) => base + ((n * 7919) % 1000) / 997.3

const run = (minute) => ({
  type: RUN_TYPES[minute % RUN_TYPES.length],
  score: 50 + (minute % 50),
  metrics: {
    avgAccuracy: float(61, minute),
    holdTime: float(3, minute + 1),
    zonePercent: float(64, minute + 2),
    notesHit: 11,
    notesTotal: 12,
    pitchDriftCents: float(12, minute + 3),
    centsAtEntry: float(8, minute + 4),
    secondsToFind: float(1, minute + 5),
  },
  completedAt: T0 + minute * MINUTE,
  scoringVersion: 2,
})

const reading = (minute) => ({
  drillId: THRESHOLD[minute % THRESHOLD.length],
  value: float(12, minute),
  spread: float(2, minute + 1),
  tracks: 1,
  source: 'practice',
  provisional: false,
  at: T0 + minute * MINUTE,
})

// One reading a run, as completeCalibrationRun is always called; the index
// and its parts are rounded (mercury-index.ts).
const indexRun = (minute) => ({
  at: T0 + minute * MINUTE,
  index: 400 + (minute % 300),
  parts: {
    resolution: 610,
    function: 455,
    shape: 520,
    colour: 470,
    time: 480,
    wild: 500,
  },
  readings: [
    {
      drillId: THRESHOLD[minute % THRESHOLD.length],
      value: float(9, minute),
      spread: float(1, minute + 1),
    },
  ],
})

/** Ratings on every identification drill and its sung track. */
function ratings(seed) {
  const out = {}
  for (const [i, drill] of IDENTIFICATION.entries()) {
    out[drill] = {
      rating: float(1150, seed + i),
      attempts: 10 + ((seed * 7 + i) % 90),
    }
    out[`${drill}-sing`] = {
      rating: float(1100, seed + i + 1),
      attempts: 5 + ((seed * 3 + i) % 60),
    }
  }
  return out
}

/** A device's full lists, newest first. `offset` keeps two devices' times apart. */
function deviceLists(offset, seed) {
  const times = (n) =>
    Array.from({ length: n }, (_, i) => 2 * (n - 1 - i) + offset)
  return {
    [EXERCISE_HISTORY_KEY]: JSON.stringify(
      times(EXERCISE_HISTORY_KEPT).map(run),
    ),
    [EAR_READINGS_KEY]: JSON.stringify(times(EAR_READINGS_KEPT).map(reading)),
    [EAR_CALIBRATIONS_KEY]: JSON.stringify(
      times(EAR_CALIBRATIONS_KEPT).map(indexRun),
    ),
    [EAR_RATINGS_KEY]: JSON.stringify(ratings(seed)),
  }
}

const LISTS = [
  {
    key: EXERCISE_HISTORY_KEY,
    merge: mergeExerciseHistoryOnPull,
    empty: '[]',
    spec: EXERCISE_HISTORY_LIST,
  },
  {
    key: EAR_READINGS_KEY,
    merge: mergeEarReadingsOnPull,
    empty: '[]',
    spec: EAR_READINGS_LIST,
  },
  {
    key: EAR_CALIBRATIONS_KEY,
    merge: mergeEarCalibrationsOnPull,
    empty: '[]',
    spec: EAR_CALIBRATIONS_LIST,
  },
  {
    key: EAR_RATINGS_KEY,
    merge: mergeEarRatingsOnPull,
    empty: '{}',
    spec: null,
  },
]

// ── Requests, timed ───────────────────────────────────────────────

const timings = new Map()
const statuses = new Map()
let largestBody = 0
let largestRow = 0

function note(kind, ms, status) {
  if (!timings.has(kind)) timings.set(kind, [])
  timings.get(kind).push(ms)
  const label = `${kind} ${status}`
  statuses.set(label, (statuses.get(label) ?? 0) + 1)
}

async function call(kind, path, { method = 'GET', body, token, ip } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  if (token) headers.Authorization = `Bearer ${token}`
  if (ip) headers['CF-Connecting-IP'] = ip
  const payload = body === undefined ? undefined : JSON.stringify(body)
  if (payload !== undefined)
    largestBody = Math.max(largestBody, Buffer.byteLength(payload))
  const started = performance.now()
  let response
  try {
    response = await fetch(`${API}${path}`, { method, headers, body: payload })
  } catch (err) {
    note(kind, performance.now() - started, 'network-error')
    throw err
  }
  const text = await response.text()
  note(kind, performance.now() - started, response.status)
  if (!response.ok)
    throw new Error(`${kind} ${response.status}: ${text.slice(0, 200)}`)
  return text === '' ? null : JSON.parse(text)
}

// ── One device's sync, as settings-service does it ────────────────

/** Push one key: read its row, merge, write the merged value. */
async function push(device, list) {
  const rows = await call(
    'get-key',
    `/api/userSettings?where[key]=${list.key}`,
    {
      token: device.token,
    },
  )
  const row = rows[0]
  if (row) largestRow = Math.max(largestRow, row.value.length)
  const merged = list.merge(device.lists[list.key], row?.value ?? list.empty)
  device.lists[list.key] = merged
  if (row === undefined) {
    await call('create', '/api/userSettings', {
      method: 'POST',
      token: device.token,
      body: { userId: '', key: list.key, value: merged, id: randomUUID() },
    })
  } else if (row.value !== merged) {
    await call('update', `/api/userSettings/${encodeURIComponent(row.id)}`, {
      method: 'PATCH',
      token: device.token,
      body: { value: merged },
    })
  }
}

/** Pull: every row, merged into this device's copy. */
async function pull(device) {
  const rows = await call('get-all', '/api/userSettings', {
    token: device.token,
  })
  for (const row of rows) {
    largestRow = Math.max(largestRow, row.value.length)
    const list = LISTS.find((l) => l.key === row.key)
    if (list)
      device.lists[list.key] = list.merge(device.lists[list.key], row.value)
  }
}

const pushAll = (device) => Promise.all(LISTS.map((list) => push(device, list)))

/** The device practises once more: one new entry on each list. */
function practise(device, minute) {
  const add = (key, entry) => {
    const now = JSON.parse(device.lists[key])
    device.lists[key] = JSON.stringify([entry, ...now])
  }
  add(EXERCISE_HISTORY_KEY, run(minute))
  add(EAR_READINGS_KEY, reading(minute))
  add(EAR_CALIBRATIONS_KEY, indexRun(minute))
  const r = JSON.parse(device.lists[EAR_RATINGS_KEY])
  r.home = {
    rating: (r.home?.rating ?? 1200) + 4,
    attempts: (r.home?.attempts ?? 0) + 1,
  }
  device.lists[EAR_RATINGS_KEY] = JSON.stringify(r)
}

/** Entries the account should hold that its rows lack, per list. */
async function missing(singer) {
  const rows = await call('get-all', '/api/userSettings', {
    token: singer.token,
  })
  const out = {}
  for (const list of LISTS) {
    const want = singer.devices
      .map((d) => d.lists[list.key])
      .reduce((acc, value) => list.merge(value, acc), list.empty)
    const have = rows.find((r) => r.key === list.key)?.value ?? list.empty
    if (list.spec === null) {
      const w = JSON.parse(want)
      const h = JSON.parse(have)
      out[list.key] = Object.keys(w).filter(
        (drill) => (h[drill]?.attempts ?? -1) < w[drill].attempts,
      ).length
    } else {
      const held = new Set(
        JSON.parse(have).map((e) => practiceEntryKey(list.spec, e)),
      )
      out[list.key] = JSON.parse(want).filter(
        (e) => !held.has(practiceEntryKey(list.spec, e)),
      ).length
    }
  }
  return out
}

// ── One singer ────────────────────────────────────────────────────

const results = []

async function singer(n) {
  const ip = `10.${(n >> 16) & 255}.${(n >> 8) & 255}.${n & 255}`
  const auth = await call('auth', '/api/auth/anonymous', {
    method: 'POST',
    ip,
    body: { deviceId: randomUUID() },
  })
  const devices = [{ token: auth.token, lists: deviceLists(0, n) }]
  const twoDevices = TWO_DEVICE_EVERY > 0 && n % TWO_DEVICE_EVERY === 0
  if (twoDevices)
    devices.push({ token: auth.token, lists: deviceLists(1, n + 1) })
  const one = { n, twoDevices, devices, token: auth.token }

  // First launch with sync: every device pushes its lists at once.
  await Promise.all(devices.map(pushAll))
  const afterRace = await missing(one)
  // A launch later: each pulls, practises once, and pushes, one at a time.
  for (const [i, device] of devices.entries()) {
    await pull(device)
    practise(device, 1000 + n * 4 + i)
    await pushAll(device)
  }
  const afterNextPush = await missing(one)
  results.push({ n, twoDevices, afterRace, afterNextPush })
}

async function pool(total, width, work) {
  let next = 0
  const errors = []
  const lane = async () => {
    while (next < total) {
      const n = next++
      try {
        await work(n)
      } catch (err) {
        errors.push({ n, error: String(err) })
      }
    }
  }
  await Promise.all(Array.from({ length: width }, lane))
  return errors
}

// ── Run and report ────────────────────────────────────────────────

const started = performance.now()
const errors = await pool(SINGERS, CONCURRENCY, (n) => singer(n + 1))
const seconds = (performance.now() - started) / 1000

const pct = (sorted, p) =>
  sorted.length === 0
    ? null
    : sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))]
const latency = {}
for (const [kind, all] of timings) {
  const sorted = [...all].sort((a, b) => a - b)
  latency[kind] = {
    count: sorted.length,
    p50: Number(pct(sorted, 0.5).toFixed(1)),
    p95: Number(pct(sorted, 0.95).toFixed(1)),
    max: Number(sorted.at(-1).toFixed(1)),
  }
}
const sum = (pick) =>
  results.reduce(
    (n, r) => n + Object.values(pick(r)).reduce((a, b) => a + b, 0),
    0,
  )
const fullSizes = Object.fromEntries(
  Object.entries(deviceLists(0, 1)).map(([key, value]) => [key, value.length]),
)
const report = {
  api: API,
  singers: SINGERS,
  twoDeviceSingers: results.filter((r) => r.twoDevices).length,
  concurrency: CONCURRENCY,
  seconds: Number(seconds.toFixed(1)),
  latencyMs: latency,
  statuses: Object.fromEntries([...statuses].sort()),
  errors,
  largestRequestBodyBytes: largestBody,
  largestRowValueChars: largestRow,
  fullListChars: fullSizes,
  missingAfterRace: {
    entries: sum((r) => r.afterRace),
    singers: results.filter((r) =>
      Object.values(r.afterRace).some((v) => v > 0),
    ).length,
  },
  missingAfterNextPush: {
    entries: sum((r) => r.afterNextPush),
    singers: results.filter((r) =>
      Object.values(r.afterNextPush).some((v) => v > 0),
    ).length,
  },
}
console.log(JSON.stringify(report, null, 2))
if (OUT !== '')
  writeFileSync(
    OUT,
    `${JSON.stringify({ ...report, perSinger: results }, null, 2)}\n`,
  )
exit(errors.length === 0 && report.missingAfterNextPush.entries === 0 ? 0 : 1)
