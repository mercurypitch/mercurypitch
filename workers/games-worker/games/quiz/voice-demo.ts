// ============================================================
// Kviz na Eks Croatian voiceover demo manifest (ElevenLabs Mihael v3)
// ============================================================
//
// Maps the 12 bundled Croatian demo questions to their pre-generated MP3
// durations (in ms) so the server can extend reveal auto-advance past the
// host's explanation and the TV plays synced question + reveal voiceovers.

export interface QuizVoiceTiming {
  readonly qMs: number
  readonly rMs: number
}

export const QUIZ_VOICE_CLIPS: Readonly<Record<string, QuizVoiceTiming>> = {
  'q-aps-1': { qMs: 8000, rMs: 7440 },
  'q-hra-1': { qMs: 11520, rMs: 9120 },
  'q-jad-2': { qMs: 10480, rMs: 9200 },
  'q-aps-2': { qMs: 18640, rMs: 6560 },
  'q-est-1': { qMs: 6800, rMs: 11440 },
  'q-izu-1': { qMs: 9200, rMs: 8800 },
  'q-vis-3': { qMs: 14000, rMs: 7440 },
  'q-hra-5': { qMs: 12480, rMs: 6000 },
  'q-est-7': { qMs: 5440, rMs: 7680 },
  'q-aps-5': { qMs: 19520, rMs: 7920 },
  'q-jad-3': { qMs: 6160, rMs: 7360 },
  'q-izu-2': { qMs: 14000, rMs: 8640 },
}

export const QUIZ_VOICE_DEMO_IDS: readonly string[] =
  Object.keys(QUIZ_VOICE_CLIPS)

export function hasQuizVoice(questionId: string): boolean {
  return Object.prototype.hasOwnProperty.call(QUIZ_VOICE_CLIPS, questionId)
}

export function quizVoiceDurationMs(
  questionId: string,
  part: 'q' | 'r',
): number {
  const entry = QUIZ_VOICE_CLIPS[questionId]
  if (entry === undefined) return 0
  return part === 'q' ? entry.qMs : entry.rMs
}

export function quizVoiceUrl(questionId: string, part: 'q' | 'r'): string {
  return `/games/audio/quiz/${encodeURIComponent(questionId)}-${part}.mp3`
}
