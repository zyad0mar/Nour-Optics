// Small, dependency-free sound effect built with the Web Audio API.
// No audio file is loaded, so there is nothing to fetch and nothing that can
// fail to decode. The AudioContext is created lazily, on the user's first
// interaction, which satisfies browser autoplay restrictions.

let audioContext = null;

function getAudioContext() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioContext) audioContext = new AudioContextClass();
  if (audioContext.state === "suspended") {
    audioContext.resume().catch(() => {});
  }
  return audioContext;
}

/**
 * Plays a short, subtle two-note chime to confirm a product was added to the cart.
 * Safe to call freely: it never throws, and does nothing in environments
 * without Web Audio support (e.g. some older or restricted browsers).
 */
export function playAddToCartSound() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [
      { freq: 880, start: 0, duration: 0.1, peak: 0.16 },
      { freq: 1318.5, start: 0.08, duration: 0.16, peak: 0.12 }
    ];

    notes.forEach(({ freq, start, duration, peak }) => {
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = freq;
      gain.gain.setValueAtTime(0, now + start);
      gain.gain.linearRampToValueAtTime(peak, now + start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + start + duration);
      oscillator.connect(gain).connect(ctx.destination);
      oscillator.start(now + start);
      oscillator.stop(now + start + duration + 0.02);
    });
  } catch (error) {
    // Never let a sound-effect failure interrupt the shopping experience.
    console.error("Could not play add-to-cart sound:", error);
  }
}
