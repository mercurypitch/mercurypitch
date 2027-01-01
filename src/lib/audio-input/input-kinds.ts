// Input kinds — a short tag for each kind of input the roster names (mic-roster.ts), for every list that shows inputs: the mic check, First Light's microphone and the Studio's Inputs view.
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { INPUT_KINDS } from './input-kinds.messages'
import type { InputKind } from './mic-roster'

/** The three lists are the website's. The Studio is compiled into the phone
 *  app too, which has no door to it, so its bundle carries none of the tags. */
const tag = (kind: Exclude<InputKind, 'other'>): string =>
  IS_NATIVE_BUILD ? '' : INPUT_KINDS.kind(kind)

/** A short tag for each kind of input. `other` says nothing rather than guess. */
export const INPUT_KIND_LABEL: Readonly<Record<InputKind, string>> = {
  get 'built-in'() {
    return tag('built-in')
  },
  get usb() {
    return tag('usb')
  },
  get bluetooth() {
    return tag('bluetooth')
  },
  get headset() {
    return tag('headset')
  },
  get camera() {
    return tag('camera')
  },
  get display() {
    return tag('display')
  },
  get virtual() {
    return tag('virtual')
  },
  get loopback() {
    return tag('loopback')
  },
  other: '',
}
