// ============================================================
// Web MIDI: whether this web view can ask for a MIDI keyboard
// ============================================================
//
// A MIDI keyboard reaches the page through Web MIDI
// (`navigator.requestMIDIAccess`). The iPhone's and the iPad's web views have
// none, so in the app a MIDI keyboard's switch there connects nothing;
// Android's has it. A native build draws such a switch only where this says
// the web view can ask: the Piano tab's phone options (PianoMobileStage), its
// wide control bar (PianoControlBar), the Guitar control bar
// (GuitarControlBar) and the 3D tab's HUD (Tab3DHud). The web draws them in
// every browser, as it always has.

/** Whether this web view can ask for a MIDI keyboard at all (Web MIDI). */
export function webMidiAvailable(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    typeof navigator.requestMIDIAccess === 'function'
  )
}
