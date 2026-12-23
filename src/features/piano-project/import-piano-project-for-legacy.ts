// ============================================================
// Legacy Piano project import bridge — canonical persistence, temporary DTO
// ============================================================
//
// This module is reached only through PianoPage's explicit import gesture.
// The Worker result remains the persisted authority; the SavedMidiSong shape
// exists only long enough to feed the proven Falling Notes controller.

import { deletePianoProject, listPianoProjects, savePianoProject, updatePianoProjectSelection, } from '@/db/services/piano-library-service'
import type { PianoProject } from '@/features/piano-project/piano-project'
import { PIANO_PROJECT_IMPORT } from '@/features/piano-project/piano-project-import.messages'
import { importPianoProject } from '@/features/piano-project/piano-project-import-client'
import { projectToMidiSong } from '@/features/piano-project/project-to-midi-song'
import type { SavedMidiSong } from '@/stores/saved-midi-songs-store'
import { updateMidiSongSelection } from '@/stores/saved-midi-songs-store'

export interface LegacyPianoProjectImportDependencies {
  importProject: typeof importPianoProject
  saveProject: typeof savePianoProject
}

export interface LegacyPianoProjectImportOptions {
  signal?: AbortSignal
}

export interface LegacyPianoSelectionPersistenceDependencies {
  updateProjectSelection: typeof updatePianoProjectSelection
  updateLegacySelection: typeof updateMidiSongSelection
}

const DEFAULT_DEPENDENCIES: LegacyPianoProjectImportDependencies = {
  importProject: importPianoProject,
  saveProject: savePianoProject,
}

const DEFAULT_SELECTION_DEPENDENCIES: LegacyPianoSelectionPersistenceDependencies =
  {
    updateProjectSelection: updatePianoProjectSelection,
    updateLegacySelection: updateMidiSongSelection,
  }

/** Read as the error is built: the reason says what went wrong then. */
function persistenceFailureMessage(
  code:
    | 'invalid-project'
    | 'not-found'
    | 'quota-exceeded'
    | 'storage-unavailable',
): string {
  if (code === 'invalid-project') {
    return PIANO_PROJECT_IMPORT.invalid
  }
  if (code === 'quota-exceeded') {
    return PIANO_PROJECT_IMPORT.noRoom
  }
  return PIANO_PROJECT_IMPORT.notSaved
}

function throwIfImportAborted(signal: AbortSignal | undefined): void {
  if (signal?.aborted === true) {
    throw new DOMException('Piano project import was cancelled.', 'AbortError')
  }
}

/** Build the in-memory DTO consumed by the unchanged song-picker/controller. */
export function pianoProjectToLegacySavedMidiSong(
  project: PianoProject,
): SavedMidiSong | null {
  const projected = projectToMidiSong(project)
  if (projected.scoreTrackId === null || projected.tracks.length === 0) {
    return null
  }

  const importedAt = Date.parse(project.createdAt)
  if (!Number.isFinite(importedAt)) {
    throw new Error('The imported Piano project has an invalid creation time.')
  }

  return {
    id: project.id,
    name: project.name,
    bpm: projected.bpm,
    tracks: projected.tracks,
    persistenceAuthority: 'piano-project',
    scoreTrackId: projected.scoreTrackId,
    backingTrackIds: projected.backingTrackIds,
    importedAt,
  }
}

/** Import, validate and durably save before exposing a legacy load view. */
export async function importPianoProjectForLegacy(
  file: File,
  options: LegacyPianoProjectImportOptions = {},
  dependencies: LegacyPianoProjectImportDependencies = DEFAULT_DEPENDENCIES,
): Promise<SavedMidiSong | null> {
  const project = await dependencies.importProject(
    file,
    options.signal === undefined ? {} : { signal: options.signal },
  )
  const compatibilitySong = pianoProjectToLegacySavedMidiSong(project)
  if (compatibilitySong === null) return null
  throwIfImportAborted(options.signal)

  const saved = await dependencies.saveProject(project)
  if (!saved.ok) throw new Error(persistenceFailureMessage(saved.code))
  throwIfImportAborted(options.signal)

  return compatibilitySong
}

/**
 * The songs imported from a MIDI file, newest first, for the room's list. A
 * project Piano Night copied out of the shared songs is in that list already,
 * from there, and one it ships with is not the player's.
 */
export async function listPianoProjectsForLegacy(
  listProjects: typeof listPianoProjects = listPianoProjects,
): Promise<SavedMidiSong[]> {
  const listed = await listProjects()
  if (!listed.ok) {
    throw new Error('The Piano projects on this device could not be read.')
  }
  return listed.value
    .filter((project) => project.source.kind === 'midi')
    .map(pianoProjectToLegacySavedMidiSong)
    .filter((song) => song !== null)
    .sort((a, b) => b.importedAt - a.importedAt)
}

/** Delete an imported song for good. True once it is gone. */
export async function deletePianoProjectForLegacy(
  id: string,
  deleteProject: typeof deletePianoProject = deletePianoProject,
): Promise<boolean> {
  const deleted = await deleteProject(id)
  return deleted.ok || deleted.code === 'not-found'
}

/** Persist track choices to the authority declared by the compatibility DTO. */
export async function persistPianoCompatibilitySelection(
  song: SavedMidiSong,
  dependencies: LegacyPianoSelectionPersistenceDependencies = DEFAULT_SELECTION_DEPENDENCIES,
): Promise<void> {
  if (song.scoreTrackId === null) {
    throw new Error('A Piano compatibility song needs a pitched score track.')
  }
  if (song.persistenceAuthority !== 'piano-project') {
    dependencies.updateLegacySelection(
      song.id,
      song.scoreTrackId,
      song.backingTrackIds,
    )
    return
  }

  const updated = await dependencies.updateProjectSelection(
    song.id,
    song.scoreTrackId,
    song.backingTrackIds,
  )
  if (!updated.ok) throw new Error(persistenceFailureMessage(updated.code))
}
