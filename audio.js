window.BrovaAudio = (function () {
  let ctx = null;
  let enabled = true;
  let stepToggle = false;

  function ensureCtx() {
    if (!enabled) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freqStart, freqEnd, duration, volume, type = "sine", delay = 0) {
    const audio = ensureCtx();
    if (!audio) return;
    const now = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(freqEnd, now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  return {
    isEnabled: () => enabled,
    setEnabled(val) {
      enabled = Boolean(val);
    },
    toggle() {
      enabled = !enabled;
      if (enabled) playTone(520, 660, 0.14, 0.04, "triangle");
      return enabled;
    },
    footstep() {
      stepToggle = !stepToggle;
      playTone(stepToggle ? 115 : 98, 48, 0.055, 0.018, "triangle", 0);
    },
    doorSlide() {
      playTone(220, 330, 0.24, 0.022, "sine", 0);
      playTone(440, 520, 0.28, 0.016, "triangle", 0.08);
    },
    roomEnter() {
      playTone(392, 440, 0.22, 0.032, "sine", 0);
      playTone(587.33, 587.33, 0.34, 0.024, "triangle", 0.06);
    },
    hangerPick() {
      playTone(760, 520, 0.08, 0.03, "triangle", 0);
    },
    hangerHover() {
      playTone(980, 1120, 0.045, 0.012, "sine", 0);
    },
    mirrorPop() {
      playTone(460, 690, 0.14, 0.03, "sine", 0);
    },
    shutter() {
      playTone(1200, 260, 0.06, 0.05, "square", 0);
      playTone(440, 660, 0.12, 0.025, "sine", 0.05);
    },
    success() {
      playTone(523.25, 523.25, 0.14, 0.035, "sine", 0);
      playTone(659.25, 659.25, 0.18, 0.035, "sine", 0.07);
      playTone(783.99, 783.99, 0.28, 0.03, "triangle", 0.14);
    }
  };
})();
