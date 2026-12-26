// ============================================================
// Highway report: the readings as text, to copy off a phone
// ============================================================
//
// One phone's number means little without the screen it was read on: low power
// mode asks for 30 frames where the same phone asks for 60, and a phone held
// sideways draws another picture than one held upright. So the text carries
// both, and the rule the app keeps this phone to.

import type { DeviceTier } from '@/lib/device-tier'
import type { HighwayRunResult, TodaysRule } from './highway-run'
import { MADE_UP_BPM } from './made-up-tab'

export interface HighwayReportFacts {
  at: Date
  notes: number
  bars: number
  /** The canvas, in CSS pixels. */
  width: number
  height: number
  devicePixelRatio: number
  /** The rate of the screen, from its empty frames, before the runs. */
  screen: number
  /** The same after them: a phone may slow its screen when nobody touches it. */
  screenAfter: number
  tier: DeviceTier
  today: TodaysRule
  userAgent: string
  results: readonly HighwayRunResult[]
}

const two = (value: number): string => String(value).padStart(2, '0')

/** Local time, in one order on every phone. */
const stamp = (at: Date): string =>
  `${at.getFullYear()}-${two(at.getMonth() + 1)}-${two(at.getDate())} ` +
  `${two(at.getHours())}:${two(at.getMinutes())}`

const thousands = (value: number): string =>
  String(value).replace(/\B(?=(?:\d{3})+$)/gu, ',')

function resultLines({
  settings,
  reading,
  scale,
  drainMs,
}: HighwayRunResult): string[] {
  return [
    `${settings.label} at ${scale}x: ${reading.fps.toFixed(1)} frames a second`,
    `  slowest second ${reading.slowestSecond}, late ${reading.late} of ${reading.frames}, ` +
      `drawing ${reading.drawTypical.toFixed(1)} ms (slowest 5%: ${reading.drawSlow.toFixed(1)} ms), ` +
      `${drainMs.toFixed(0)} ms left at the end`,
  ]
}

export function highwayReport(facts: HighwayReportFacts): string {
  const held = facts.width > facts.height ? 'sideways' : 'upright'
  const rate = Number.isFinite(facts.today.fps)
    ? `at most ${facts.today.fps} frames a second`
    : 'every frame the screen asks for'
  const screen =
    facts.screenAfter === facts.screen
      ? `${facts.screen} frames a second`
      : `${facts.screen} frames a second at the start, ${facts.screenAfter} at the end`
  return [
    `MercuryPitch 3D highway, ${stamp(facts.at)}`,
    `${thousands(facts.notes)} made-up notes, ${facts.bars} bars at ${MADE_UP_BPM} beats a minute`,
    `Screen: ${screen}, ${facts.width} x ${facts.height} at ${facts.devicePixelRatio}x, ${held}`,
    `The app's limit here: ${rate} at ${facts.today.scale}x (${facts.tier})`,
    '',
    ...facts.results.flatMap(resultLines),
    '',
    facts.userAgent,
  ].join('\n')
}
