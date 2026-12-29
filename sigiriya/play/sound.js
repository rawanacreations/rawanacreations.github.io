'use strict';
// Every sound is made here in the browser: wind, leaves, water, rain, birds, night insects and footsteps.
const SND = { on: false };
{
  let C, out, hiss, beds, next = 0, far = 0;
  const now = () => C.currentTime, R = (a, b) => a + Math.random() * (b - a);
  function make() {
    const K = window.AudioContext || window.webkitAudioContext; if (!K) return false; C = new K(); out = C.createGain(); out.gain.value = 0; const lim = C.createDynamicsCompressor(); out.connect(lim); lim.connect(C.destination);
    hiss = C.createBuffer(1, C.sampleRate * 4, C.sampleRate); const d = hiss.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b = b * .97 + w * .03; d[i] = w * .5 + b * 2.4; } for (let i = 0; i < 4000; i++) { const f = i / 4000; d[i] = d[i] * f + d[d.length - 4000 + i] * (1 - f); }
    const bed = (type, freq, q, rate = 1) => { const s = C.createBufferSource(), f = C.createBiquadFilter(), g = C.createGain(); s.buffer = hiss; s.loop = true; s.loopEnd = 4 - 4000 / C.sampleRate; s.playbackRate.value = rate; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(out); s.start(0, R(0, 3)); return { f, g }; };
    beds = { wind: bed('lowpass', 320, .4, .7), leaves: bed('bandpass', 2600, .5, .8), brook: bed('bandpass', 900, .7), jet: bed('highpass', 1500, .3), rain: bed('highpass', 900, .2), bug: null };
    // crickets: two high tones switched on and off quickly
    const g = C.createGain(); g.gain.value = 0; g.connect(out); for (const [f, r] of [[4150, 17], [4620, 13]]) { const o = C.createOscillator(), a = C.createGain(), l = C.createOscillator(), m = C.createGain(); o.frequency.value = f; a.gain.value = .5; l.type = 'square'; l.frequency.value = r; m.gain.value = .5; l.connect(m); m.connect(a.gain); o.connect(a); a.connect(g); o.start(); l.start(); } beds.bug = { g }; return true;
  }
  const note = (f0, f1, t, len, vol, pan, type = 'sine') => { const o = C.createOscillator(), g = C.createGain(), p = C.createStereoPanner ? C.createStereoPanner() : C.createGain(); if (p.pan) p.pan.value = pan; o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.02, len * .3)); g.gain.exponentialRampToValueAtTime(.0004, t + len); o.connect(g); g.connect(p); p.connect(out); o.start(t); o.stop(t + len + .05); };
  // short calls in the manner of common birds here, not recordings
  const BIRDS = [
    (t, v, p) => { const f = R(3000, 3900); for (let i = 0; i < 5; i++) note(f * R(.96, 1.04), f * 1.25, t + i * .11, .08, v, p); },
    (t, v, p) => { for (let i = 0; i < 7; i++) note(880, 760, t + i * .42, .16, v * 1.1, p); }, // barbet, knocking
    (t, v, p) => { note(2300, 2900, t, .18, v, p); note(2900, 2050, t + .2, .26, v, p); note(2500, 3300, t + .52, .14, v, p); },
    (t, v, p) => { for (let i = 0; i < 3; i++) note(1150 + i * 90, 1500 + i * 130, t + i * .55, .42, v, p); }, // koel, rising
    (t, v, p) => { for (let i = 0; i < 4; i++) { note(2650, 2200, t + i * .16, .1, v * .5, p, 'triangle'); } }
  ], PEA = (t, v, p) => { for (let i = 0; i < 2; i++) { note(720, 1180, t + i * .75, .22, v, p, 'sawtooth'); note(1180, 640, t + .2 + i * .75, .4, v, p, 'sawtooth'); } }, OWL = (t, v, p) => { note(390, 360, t, .3, v * 1.4, p); note(400, 340, t + .5, .55, v * 1.4, p); };
  SND.set = v => { if (v && !C && !make()) return; SND.on = !!v; if (!C) return; if (v) C.resume?.(); out.gain.cancelScheduledValues(now()); out.gain.setTargetAtTime(v ? 1.9 : 0, now(), .25); if (!v) setTimeout(() => { if (!SND.on) C.suspend?.(); }, 1200); };
  document.addEventListener('visibilitychange', () => { if (C && SND.on) document.hidden ? C.suspend?.() : C.resume?.(); }); // quiet while the page is out of sight
  SND.update = s => {
    if (!SND.on || !C || C.state !== 'running') return; const t = now(), set = (b, v) => b.g.gain.setTargetAtTime(v, t, .35), high = clamp((s.y - 30) / 110, 0, 1), gust = .6 + .4 * Math.sin(t * .23) * Math.sin(t * .071 + 1);
    set(beds.wind, (.05 + .3 * high) * gust * (s.rain ? 1.5 : 1)); beds.wind.f.frequency.setTargetAtTime(240 + 420 * high * gust, t, .8); set(beds.leaves, .022 * gust * (1 - high * .8)); set(beds.brook, .11 * Math.exp(-s.water / 6)); set(beds.jet, .1 * Math.exp(-s.jet / 9)); set(beds.rain, s.rain ? .16 : 0); set(beds.bug, s.night ? .016 : 0);
    if (t > next && !s.rain) { next = t + (s.night ? R(5, 12) : R(.7, 4.2)); const v = .035 * R(.25, 1) * (1 - high * .6), p = R(-.9, .9); if (s.night) OWL(t, v, p); else if (t > far && Math.random() < .06) { far = t + 40; PEA(t, .012, p); } else BIRDS[Math.random() * BIRDS.length | 0](t, v, p); }
  };
  SND.step = (kind, v) => { if (!SND.on || !C || C.state !== 'running') return; const t = now(), s = C.createBufferSource(), f = C.createBiquadFilter(), g = C.createGain(), hard = kind === 0 || kind === 1 || kind === 6 || kind === 7, steel = kind === 4; s.buffer = hiss; s.playbackRate.value = R(.85, 1.15); f.type = 'bandpass'; f.frequency.value = steel ? 1700 : hard ? 1050 : 520; f.Q.value = steel ? 1.6 : .7; const len = hard || steel ? .075 : .13; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.3 * v, t + .006); g.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(f); f.connect(g); g.connect(out); s.start(t, R(0, 3.5), .2); if (steel) note(R(300, 340), 270, t, .16, .035 * v, 0, 'triangle'); };
  SND.ctx = () => C; SND.tap = () => out;
  SND.found = () => { if (!SND.on || !C || C.state !== 'running') return; const t = now(); note(660, 662, t, .22, .07, 0); note(880, 883, t + .13, .4, .07, 0); };
}
