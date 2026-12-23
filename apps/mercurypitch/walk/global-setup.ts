// Runs once, before any browser starts: the microphone's file has to exist
// when Chromium launches with --use-file-for-fake-audio-capture. The voice is
// the store shots' synthesised phrase (shots/voice.ts); nobody sang it.
import { VOICE_WAV } from '../playwright.walk.config'
import { writeVoiceWav } from '../shots/voice'

export default function writeVoice(): void {
  writeVoiceWav(VOICE_WAV)
}
