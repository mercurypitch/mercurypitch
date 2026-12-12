// ============================================================
// The stage a drill view renders: Merc's drill room where
// EAR_LAB_WITH_MERC is on (the web, and every phone build the table makes),
// the older bench's (EarStage.tsx) where it is off. The constant folds, so
// each build carries one.
//
// Apart from EarStage.tsx on purpose: the room's chunk borrows the
// bench's pads and keys from there, so the lazy import that loads the
// chunk must not live in the module the chunk imports.
// ============================================================

import type { Component } from 'solid-js'
import { lazy } from 'solid-js'
import { EAR_LAB_WITH_MERC } from '@/lib/native-build'
import type { EarStageProps } from './EarStage'
import { BenchStage } from './EarStage'

/** Merc's room, loaded only behind the switch: a build without it folds
 *  the import away with the branch. */
const MercStage: Component<EarStageProps> = EAR_LAB_WITH_MERC
  ? lazy(async () =>
      import('./merc/entry').then((module) => ({
        default: module.MercDrillRoom,
      })),
    )
  : () => null

/** The stage: Merc's room on a build with the Ear Lab with Merc, the
 *  older bench's stage everywhere else. */
export const EarStage: Component<EarStageProps> = EAR_LAB_WITH_MERC
  ? MercStage
  : BenchStage
