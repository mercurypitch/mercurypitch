// Guitar3DStage is the host-neutral surface shared by the legacy tab and standalone rooms.
// ============================================================

import type { Accessor } from 'solid-js'
import type { GuitarPerformanceStageSource } from '@/features/guitar/runtime/guitar-performance-contract'
import { GuitarTab3DView } from '@/features/guitar-tab-3d/GuitarTab3DView'
import type { TabSceneFeedback } from '@/features/guitar-tab-3d/renderer/build-tab-scene'
import type { CameraState } from '@/features/guitar-tab-3d/renderer/camera'
import type { TabPresentation, TabScene, TabSceneLoopSpan, } from '@/features/guitar-tab-3d/renderer/TabRenderer'
import type { Tab3DControls } from '@/features/guitar-tab-3d/ui/Tab3DHud'

export interface Guitar3DStageProps {
  source: GuitarPerformanceStageSource
  visibleBeatWindow: Accessor<number>
  /** The beats the song's bars start on. Absent, every fourth beat is one. */
  barStarts?: Accessor<readonly number[]>
  showNoteLabels: Accessor<boolean>
  showFretboard: Accessor<boolean>
  isActive: Accessor<boolean>
  controls?: Tab3DControls
  display?: Accessor<TabScene['display']>
  presentation?: Accessor<TabPresentation>
  /** Host-owned rehearsal range, kept outside the shared performance source. */
  loopSpan?: Accessor<TabSceneLoopSpan | null>
  showGizmo?: Accessor<boolean>
  ariaLabel?: Accessor<string>
  fallbackText?: Accessor<string>
  borderRadius?: Accessor<string>
  /** Host-owned starting/reset framing; absent preserves the legacy camera. */
  cameraPreset?: Accessor<CameraState>
  cameraAutoFollow?: Accessor<boolean>
  reducedMotion?: Accessor<boolean>
  reducedEffects?: Accessor<boolean>
  /** What was heard, where the stage shows no controls of its own. */
  feedback?: Accessor<TabSceneFeedback>
  /** With it, struck notes stay on the line until they end (TabScene). */
  strokeOf?: TabScene['strokeOf']
  /** The instrument the notes sit on. Absent leaves the neck inferred. */
  tuning?: Accessor<{
    stringCount: number
    openMidi: readonly number[]
    capo?: number
  }>
}

export function Guitar3DStage(props: Guitar3DStageProps) {
  return (
    <GuitarTab3DView
      fallingNotes={props.source.notes}
      playheadBeat={() => props.source.timeline.playheadBeat() ?? 0}
      recordingHistory={() => props.source.recordingHistory?.() ?? false}
      visibleBeatWindow={props.visibleBeatWindow}
      barStarts={props.barStarts}
      showNoteLabels={props.showNoteLabels}
      showFretboard={props.showFretboard}
      isActive={props.isActive}
      controls={props.controls}
      display={props.display}
      presentation={props.presentation}
      loopSpan={props.loopSpan}
      strokeOf={props.strokeOf}
      showGizmo={props.showGizmo}
      ariaLabel={props.ariaLabel}
      fallbackText={props.fallbackText}
      borderRadius={props.borderRadius}
      cameraPreset={props.cameraPreset}
      cameraAutoFollow={props.cameraAutoFollow}
      reducedMotion={props.reducedMotion}
      reducedEffects={props.reducedEffects}
      feedback={props.feedback}
      tuning={props.tuning}
    />
  )
}
