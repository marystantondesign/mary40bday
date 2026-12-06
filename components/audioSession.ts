/**
 * iPhone Safari (16.4+) lets a page say what it is doing with sound.
 * After using the microphone, iPhones can keep sound in "call mode" (quiet earpiece, or silent).
 * Switching to "playback" sends it to the speaker again.
 */
type SessionType = "auto" | "playback" | "play-and-record";

export function setAudioSession(type: SessionType) {
  try {
    const s = (navigator as unknown as { audioSession?: { type: SessionType } }).audioSession;
    if (s) s.type = type;
  } catch {
    // Older phones: nothing to do.
  }
}
