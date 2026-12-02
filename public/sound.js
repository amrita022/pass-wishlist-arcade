// Tiny 8-bit sound synth for PASS. No audio files: every sound is built with Web Audio.
// On by default; the choice is remembered in localStorage.
(() => {
  const STORAGE_KEY = 'pass_sound_on';
  let ctx = null;
  let enabled = localStorage.getItem(STORAGE_KEY) !== '0'; // on by default

  function getCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  // Play a list of notes: [frequency Hz, start offset s, duration s]
  function blips(notes, { type = 'square', volume = 0.06 } = {}) {
    const ac = getCtx();
    if (!ac) return;
    const t0 = ac.currentTime + 0.01;
    for (const [freq, start, dur] of notes) {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0 + start);
      gain.gain.setValueAtTime(volume, t0 + start);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + start + dur);
      osc.connect(gain).connect(ac.destination);
      osc.start(t0 + start);
      osc.stop(t0 + start + dur + 0.02);
    }
  }

  const SOUNDS = {
    click: () => blips([[880, 0, 0.05]], { volume: 0.04 }),
    select: () => blips([[660, 0, 0.06], [990, 0.06, 0.08]]),
    add: () => blips([[523, 0, 0.08], [659, 0.08, 0.08], [784, 0.16, 0.08], [1047, 0.24, 0.14]]),
    claim: () =>
      blips([[1319, 0, 0.06], [1568, 0.06, 0.06], [2093, 0.12, 0.16]], { type: 'triangle', volume: 0.09 }),
    delete: () => blips([[440, 0, 0.08], [330, 0.08, 0.08], [220, 0.16, 0.14]]),
    toggle: () => blips([[784, 0, 0.06], [1175, 0.07, 0.1]]),
    birthday: () =>
      blips(
        [
          [523, 0, 0.14], [523, 0.16, 0.08], [587, 0.26, 0.24], [523, 0.52, 0.24], [698, 0.78, 0.24], [659, 1.04, 0.4],
        ],
        { type: 'triangle', volume: 0.1 }
      ),
  };

  const SPEAKER_ON = `<svg viewBox="0 0 12 12" width="22" height="22" shape-rendering="crispEdges" aria-hidden="true">
    <rect x="1" y="4" width="2" height="4" fill="currentColor"/><rect x="3" y="3" width="1" height="6" fill="currentColor"/>
    <rect x="4" y="2" width="1" height="8" fill="currentColor"/><rect x="5" y="1" width="1" height="10" fill="currentColor"/>
    <rect x="7" y="4" width="1" height="4" fill="currentColor"/><rect x="9" y="2" width="1" height="2" fill="currentColor"/>
    <rect x="10" y="4" width="1" height="4" fill="currentColor"/><rect x="9" y="8" width="1" height="2" fill="currentColor"/>
  </svg>`;
  const SPEAKER_OFF = `<svg viewBox="0 0 12 12" width="22" height="22" shape-rendering="crispEdges" aria-hidden="true">
    <rect x="1" y="4" width="2" height="4" fill="currentColor"/><rect x="3" y="3" width="1" height="6" fill="currentColor"/>
    <rect x="4" y="2" width="1" height="8" fill="currentColor"/><rect x="5" y="1" width="1" height="10" fill="currentColor"/>
    <rect x="7" y="4" width="1" height="1" fill="currentColor"/><rect x="8" y="5" width="1" height="1" fill="currentColor"/>
    <rect x="9" y="6" width="1" height="1" fill="currentColor"/><rect x="10" y="7" width="1" height="1" fill="currentColor"/>
    <rect x="10" y="4" width="1" height="1" fill="currentColor"/><rect x="9" y="5" width="1" height="1" fill="currentColor"/>
    <rect x="8" y="6" width="1" height="1" fill="currentColor"/><rect x="7" y="7" width="1" height="1" fill="currentColor"/>
  </svg>`;

  function updateButton(btn) {
    btn.innerHTML = enabled ? SPEAKER_ON : SPEAKER_OFF;
    btn.setAttribute('aria-pressed', String(enabled));
    btn.title = enabled ? 'Sound on (click to mute)' : 'Sound off (click to unmute)';
    btn.setAttribute('aria-label', btn.title);
  }

  window.PassSound = {
    play(name) {
      if (!enabled || !SOUNDS[name]) return;
      try {
        SOUNDS[name]();
      } catch {
        // Audio is a nice-to-have; never break the page over it
      }
    },
    // A single note, for games that play melodies (e.g. Heart Beats pads)
    tone(freq, dur = 0.25) {
      if (!enabled) return;
      try {
        blips([[freq, 0, dur]], { type: 'triangle', volume: 0.1 });
      } catch {
        // ignore
      }
    },
    isOn: () => enabled,
    mountToggle(btn) {
      updateButton(btn);
      btn.addEventListener('click', () => {
        enabled = !enabled;
        localStorage.setItem(STORAGE_KEY, enabled ? '1' : '0');
        updateButton(btn);
        if (enabled) SOUNDS.toggle();
      });
    },
  };
})();
