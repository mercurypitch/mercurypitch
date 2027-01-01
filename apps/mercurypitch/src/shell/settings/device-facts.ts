// ============================================================
// Device facts — what the phone says about itself (S6 8a, 8b)
// ============================================================
//
// For This phone and About: the model and system from @capacitor/device,
// the version and build from the app's identity (App.getInfo, read once a
// launch in infrastructure/app-identity.ts), and three readings the app
// already takes — the graphics tier, the rate of the audio context the rooms
// play through, and the audio session. Anything that cannot be read is null,
// and the screens say "Not available" rather than invent a value. Nothing
// here is personal: the phone's own name (which a person may have set to
// theirs) is never read.
//
// The version is the one the version floor sends with every request to the
// API, from the same read, so About and the update screen can never name two
// numbers.
//
// The plugins are called, never handed around: a Capacitor plugin object is
// a thenable proxy, and returning or awaiting one hangs the caller.

import type { DeviceInfo } from '@capacitor/device'
import { Device } from '@capacitor/device'
import type { Accessor } from 'solid-js'
import { createSignal } from 'solid-js'
import type { DeviceTier } from '@/lib/device-tier'
import { deviceTier } from '@/lib/device-tier'
import { ambient } from '../../alley/RoomsAlley'
import { readAppIdentity } from '../../infrastructure/app-identity'
import type { ThisPhoneWords } from './this-phone.messages'
import { THIS_PHONE } from './this-phone.messages'

export interface DeviceFacts {
  /** "iPhone17,3", or "Google Pixel 8". */
  model: string | null
  /** "iOS 26.0". */
  system: string | null
  /** "0.6.0 (380)", and "0.6.0 (380) store version" in a test build of the
   *  store contents. */
  version: string | null
}

const [facts, setFacts] = createSignal<DeviceFacts | null>(null)

/** The last facts read this session, for the Settings rows. Reactive. */
export const deviceFacts: Accessor<DeviceFacts | null> = facts

const SYSTEMS: Record<string, string> = {
  ios: 'iOS',
  android: 'Android',
  mac: 'macOS',
  windows: 'Windows',
}

/** "iOS 26.0", as the phone names itself. */
export function systemLine(os: string, version: string): string {
  const name = SYSTEMS[os] ?? os
  return version === '' ? name : `${name} ${version}`
}

function capitalised(word: string): string {
  return word === '' ? word : word.charAt(0).toUpperCase() + word.slice(1)
}

/**
 * The model as the phone reports it. An iPhone reports its hardware id
 * ("iPhone17,3"), exact for a bug report; an Android phone reports a model
 * name, which reads better with its maker in front, once.
 */
export function modelLine(
  info: Pick<DeviceInfo, 'model' | 'operatingSystem' | 'manufacturer'>,
): string {
  if (info.operatingSystem !== 'android' || info.manufacturer === '') {
    return info.model
  }
  const maker = capitalised(info.manufacturer)
  return info.model.toLowerCase().startsWith(maker.toLowerCase())
    ? info.model
    : `${maker} ${info.model}`
}

/** "0.6.0 (380)", as 8b writes it. */
export function versionLine(version: string, build: string): string {
  return build === '' ? version : `${version} (${build})`
}

export function tierLabel(
  tier: DeviceTier,
  words: ThisPhoneWords = THIS_PHONE,
): string {
  switch (tier) {
    case 'high':
      return words.graphicsHigh
    case 'balanced':
      return words.graphicsBalanced
    case 'low':
      return words.graphicsLow
  }
}

/** The audio session in words: "Play and record". */
export function audioSessionLine(
  type: string | undefined,
  words: ThisPhoneWords = THIS_PHONE,
): string {
  switch (type) {
    case undefined:
      return words.notAvailable
    case 'auto':
      return words.sessionAuto
    case 'playback':
      return words.sessionPlayback
    case 'play-and-record':
      return words.sessionPlayAndRecord
    case 'ambient':
      return words.sessionAmbient
    case 'transient':
      return words.sessionTransient
    case 'transient-solo':
      return words.sessionTransientSolo
    default:
      return type
  }
}

/** The graphics tier the app runs at. */
export function graphicsTier(): DeviceTier {
  return deviceTier()
}

/** The rate of the audio context the rooms play through, once there is one. */
export function audioRate(): number | null {
  return ambient().context()?.sampleRate ?? null
}

/** The WebView's audio session type, where it has one (iOS). */
export function audioSession(): string | undefined {
  return (navigator as Navigator & { audioSession?: { type?: string } })
    .audioSession?.type
}

/**
 * The block Copy details writes: the app's name, then a row a line. Its rows
 * come in English (THIS_PHONE_ENGLISH), since it is for whoever answers.
 */
export function detailsText(
  rows: readonly { label: string; value: string }[],
): string {
  return [
    'Mercury Pitch',
    ...rows.map((row) => `${row.label}: ${row.value}`),
  ].join('\n')
}

async function readDevice(): Promise<Pick<DeviceFacts, 'model' | 'system'>> {
  try {
    const info = await Device.getInfo()
    return {
      model: modelLine(info),
      system: systemLine(info.operatingSystem, info.osVersion),
    }
  } catch {
    return { model: null, system: null }
  }
}

/**
 * A test build that carries the store's contents and not every room. In
 * English, for the people who test, and a constant of the module so that it
 * folds: the store binary carries no such words.
 */
const STORE_TEST_BUILD: boolean =
  typeof __STORE_TEST_BUILD__ !== 'undefined' && __STORE_TEST_BUILD__

/** The version with its build, or null where the binary has no record. */
async function readVersion(): Promise<string | null> {
  const identity = await readAppIdentity()
  if (identity === null) return null
  const line = versionLine(identity.version, identity.build)
  return STORE_TEST_BUILD ? `${line} store version` : line
}

/** Read the phone and the app. Never throws. */
export async function loadDeviceFacts(): Promise<DeviceFacts> {
  const [device, version] = await Promise.all([readDevice(), readVersion()])
  const next = { ...device, version }
  setFacts(next)
  return next
}
