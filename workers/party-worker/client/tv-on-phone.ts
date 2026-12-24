// ============================================================
// Party TV page on a phone — says where it belongs, before it starts a party
// ============================================================
//
// A phone is no stage: the type is sized for a sofa, and a phone's browser
// stops the page once another tab is in front.

import { byId, setText } from './common'

/** The smallest a TV's browser says it is: 960 x 540. */
const NO_PHONE_PX = 500

let isStage = false

/** Before this page starts a party. On a phone, once somebody wants it there. */
export function stageIsHere(): Promise<void> {
  const { width, height } = window.screen
  if (isStage || Math.min(width, height) >= NO_PHONE_PX)
    return Promise.resolve()
  setText('phone-card-address', `${window.location.host}/tv`)
  byId('phone-card').hidden = false
  return new Promise((resolve) => {
    byId('phone-card-go').addEventListener('click', () => {
      isStage = true
      byId('phone-card').hidden = true
      resolve()
    })
  })
}
