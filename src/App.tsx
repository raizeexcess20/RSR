/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState, useCallback } from 'react';

// High-reliability MP3 mirrors (local ./audio/bg-music.mp3 is not bundled):
const REMOTE_AUDIO_SRC = 'https://videotourl.com/audio/1794227419367-d268eb0f-7b84-469e-ac23-91689fc1afc7.mp3';
const LEGACY_AUDIO_SRC = 'https://mp3tourl.com/audio/1794093400733-af13578f-6773-43fe-8165-a372cf5d54a8.mp3';
const AUDIO_SOURCES = [REMOTE_AUDIO_SRC, LEGACY_AUDIO_SRC];

const DISCORD_INVITE_API = 'https://discord.com/api/v9/invites/JvsWrsCDyK?with_counts=true';

interface DiscordCommunityData {
  name: string;
  avatarUrl: string;
  onlineCount: number;
  totalMembers: number;
}

// --- CELESTIAL WEB AUDIO PROCEDURAL SYNTHESIS ---
let globalAudioCtx: AudioContext | null = null;

const getSharedAudioContext = () => {
  if (!globalAudioCtx && typeof window !== 'undefined') {
    const AudioCtxClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtxClass) {
      globalAudioCtx = new AudioCtxClass();
    }
  }
  if (globalAudioCtx && globalAudioCtx.state === 'suspended') {
    globalAudioCtx.resume().catch(() => {});
  }
  return globalAudioCtx;
};

// Procedural resonant chime on click with rich celestial variations
const PENTATONIC_SCALE = [
  440, 528, 587.33, 659.25, 783.99, 880, 987.77, 1046.5,
  1174.66, 1318.51, 1396.91, 1567.98, 1760, 1975.53, 2093, 2349.32
];

const playClickChime = (volFactor: number) => {
  if (volFactor <= 0.001) return;
  try {
    const ctx = getSharedAudioContext();
    if (!ctx) return;
    const t = ctx.currentTime;

    // Low, comfortable default master volume for taps (very slightly quieter)
    const targetGain = Math.max(0.0004, Math.min(0.042, volFactor * 0.038));

    // Pick from broad frequency spectrum
    const baseFreq = PENTATONIC_SCALE[Math.floor(Math.random() * PENTATONIC_SCALE.length)];
    const variationType = Math.floor(Math.random() * 4);

    if (variationType === 0) {
      // 1. Crystal bell: dual oscillator (fundamental + crystalline harmonic overtone)
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      const gain2 = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(baseFreq, t);
      osc2.frequency.setValueAtTime(baseFreq * 2.756, t);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(baseFreq * 1.2, t);
      filter.Q.setValueAtTime(3.5, t);

      gain1.gain.setValueAtTime(targetGain * 0.75, t);
      gain1.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      gain2.gain.setValueAtTime(targetGain * 0.25, t);
      gain2.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);

      osc1.connect(gain1);
      osc2.connect(gain2);
      gain1.connect(filter);
      gain2.connect(filter);
      filter.connect(ctx.destination);

      osc1.start(t);
      osc2.start(t);
      osc1.stop(t + 0.2);
      osc2.stop(t + 0.14);
    } else if (variationType === 1) {
      // 2. Glassy downward micro-slide
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(baseFreq * 1.05, t);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.96, t + 0.14);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(baseFreq * 2.2, t);

      gain.gain.setValueAtTime(targetGain, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(t);
      osc.stop(t + 0.17);
    } else if (variationType === 2) {
      // 3. Ethereal upward celestial chime
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, t);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.07, t + 0.16);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(baseFreq * 1.05, t);
      filter.Q.setValueAtTime(4.5, t);

      gain.gain.setValueAtTime(targetGain, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(t);
      osc.stop(t + 0.23);
    } else {
      // 4. Staccato double micro-ping
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      const gain2 = ctx.createGain();

      osc1.type = 'sine';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(baseFreq * 1.5, t);
      osc2.frequency.setValueAtTime(baseFreq, t + 0.025);

      gain1.gain.setValueAtTime(targetGain * 0.4, t);
      gain1.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);

      gain2.gain.setValueAtTime(0.0001, t);
      gain2.gain.setValueAtTime(targetGain * 0.85, t + 0.025);
      gain2.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);

      osc1.connect(gain1);
      osc2.connect(gain2);
      gain1.connect(ctx.destination);
      gain2.connect(ctx.destination);

      osc1.start(t);
      osc1.stop(t + 0.06);
      osc2.start(t + 0.025);
      osc2.stop(t + 0.19);
    }
  } catch {}
};

// Crisp, infrequent sharp swipe slice on fast comet swipes (gentle on ears)
let lastWhooshTime = 0;
const playSwipeWhoosh = (speed: number, volFactor: number) => {
  if (volFactor <= 0.001) return;
  const now = performance.now();
  if (now - lastWhooshTime < 480) return;
  lastWhooshTime = now;

  try {
    const ctx = getSharedAudioContext();
    if (!ctx) return;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const bandpass = ctx.createBiquadFilter();
    const lowpass = ctx.createBiquadFilter();

    // Clean, sharp aerodynamic snap: crisp fast sweep without harsh high sawtooth buzz
    const startFreq = 1050 + Math.min(550, speed * 14);
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(startFreq, t);
    osc.frequency.exponentialRampToValueAtTime(240, t + 0.065);

    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(startFreq * 0.8, t);
    bandpass.frequency.exponentialRampToValueAtTime(320, t + 0.065);
    bandpass.Q.setValueAtTime(1.6, t);

    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(2100, t);

    const targetGain = Math.max(0.0002, Math.min(0.02, volFactor * 0.016));
    gain.gain.setValueAtTime(targetGain, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.072);

    osc.connect(bandpass);
    bandpass.connect(lowpass);
    lowpass.connect(gain);
    gain.connect(ctx.destination);

    osc.start(t);
    osc.stop(t + 0.08);
  } catch {}
};

// Faint but violent relativistic tidal shredding rumble when black hole tears comets apart
let lastRumbleTime = 0;
const playBlackHoleRumble = (volFactor: number) => {
  if (volFactor <= 0.001) return;
  const now = performance.now();
  if (now - lastRumbleTime < 180) return;
  lastRumbleTime = now;

  try {
    const ctx = getSharedAudioContext();
    if (!ctx) return;
    const t = ctx.currentTime;

    // Faint master volume (subtle, non-intrusive)
    const targetGain = Math.max(0.0005, Math.min(0.035, volFactor * 0.028));

    // Carrier: Deep singularity plunge
    const carrier = ctx.createOscillator();
    const carrierGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    // Modulator: High-frequency violent jitter / shredding frequency modulation
    const mod = ctx.createOscillator();
    const modGain = ctx.createGain();

    const startFreq = 62 + Math.random() * 18;
    carrier.type = 'sawtooth';
    carrier.frequency.setValueAtTime(startFreq, t);
    carrier.frequency.exponentialRampToValueAtTime(28, t + 0.32);

    // Rapid violent FM flutter (simulating violent relativistic tidal tearing)
    mod.type = 'sawtooth';
    mod.frequency.setValueAtTime(84 + Math.random() * 24, t);
    mod.frequency.exponentialRampToValueAtTime(36, t + 0.32);
    modGain.gain.setValueAtTime(45, t);
    modGain.gain.exponentialRampToValueAtTime(8, t + 0.32);

    mod.connect(carrier.frequency);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(140, t);
    filter.frequency.exponentialRampToValueAtTime(60, t + 0.32);
    filter.Q.setValueAtTime(2.8, t);

    carrierGain.gain.setValueAtTime(targetGain, t);
    carrierGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);

    carrier.connect(filter);
    filter.connect(carrierGain);
    carrierGain.connect(ctx.destination);

    mod.start(t);
    carrier.start(t);
    mod.stop(t + 0.35);
    carrier.stop(t + 0.35);
  } catch {}
};

// Gentle celestial ping when hold-spawning a comet (calibrated to low default volume)
const playCometSpawnPing = (volFactor: number) => {
  if (volFactor <= 0.001) return;
  try {
    const ctx = getSharedAudioContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1420 + Math.random() * 120, t);
    osc.frequency.exponentialRampToValueAtTime(1080, t + 0.14);

    const targetGain = Math.max(0.0004, Math.min(0.035, volFactor * 0.03));
    gain.gain.setValueAtTime(targetGain, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(t);
    osc.stop(t + 0.16);
  } catch {}
};

// Procedural pop-out bubble sound for disc toggle (calibrated to low default volume)
const playPopOutSound = (volFactor: number) => {
  if (volFactor <= 0.001) return;
  try {
    const ctx = getSharedAudioContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(280, t);
    osc.frequency.exponentialRampToValueAtTime(720, t + 0.06);

    const targetGain = Math.max(0.0005, Math.min(0.065, volFactor * 0.055));
    gain.gain.setValueAtTime(targetGain, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(t);
    osc.stop(t + 0.08);
  } catch {}
};

let lastLineBounceAudioTime = 0;
let lastOutlineBounceAudioTime = 0;

// Procedural springy bounce sound for the Blue Bounce Line (minor springy plink) & Music Bar outline (way quieter)
const playSpringBounceSound = (volFactor: number, entitySize: number, isNebulaOutline = false) => {
  if (volFactor <= 0.001) return;
  const nowMs = performance.now();
  if (isNebulaOutline) {
    if (nowMs - lastOutlineBounceAudioTime < 260) return;
    lastOutlineBounceAudioTime = nowMs;
  } else {
    if (nowMs - lastLineBounceAudioTime < 42) return;
    lastLineBounceAudioTime = nowMs;
  }

  try {
    const ctx = getSharedAudioContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (isNebulaOutline) {
      // Ultra-quiet gentle hush on Music Bar / Track Navigator outline
      const baseFreq = 340 + Math.random() * 80;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, t);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.12, t + 0.03);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.95, t + 0.075);

      const qGain = Math.max(0.00005, Math.min(0.0012, volFactor * 0.0008));
      gain.gain.setValueAtTime(qGain, t);
      gain.gain.exponentialRampToValueAtTime(0.00001, t + 0.08);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.085);
    } else {
      // Minor springy bounce scaled subtly by entity size on the Blue Bounce Line
      const clampedSize = Math.max(1, Math.min(20, entitySize || 2));
      const baseFreq = Math.max(170, 500 - clampedSize * 15);
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(baseFreq, t);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.38, t + 0.055);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.88, t + 0.145);

      const targetGain = Math.max(
        0.0004,
        Math.min(0.036, volFactor * (0.014 + Math.min(0.02, clampedSize * 0.0014)))
      );
      gain.gain.setValueAtTime(targetGain, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.155);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.16);
    }
  } catch {}
};

// Procedural synthesizer for Earth, Sun, Black Hole creation, absorption, and hyper-comets
// Procedural synthesizer for Earth, Sun, Black Hole, Supernova, Red Planet, Gas Giant, Spaceship, and interactive manipulation
const playCelestialTierSound = (
  type: 'earth' | 'sun' | 'blackhole' | 'absorb' | 'hyper' | 'supernova' | 'redplanet' | 'gasgiant' | 'spaceship' | 'holdlock' | 'fling' | 'dock',
  volFactor: number
) => {
  if (volFactor <= 0.001) return;
  try {
    const ctx = getSharedAudioContext();
    if (!ctx) return;
    const t = ctx.currentTime;

    if (type === 'earth') {
      // Earth creation: Ethereal terrestrial bio-harmonic chord (528Hz life resonance, 660Hz 5th, 792Hz 9th, 1056Hz octave)
      const earthGain = Math.max(0.0005, Math.min(0.055, volFactor * 0.045));
      [528, 660, 792, 1056].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();

        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.08, t + 0.42);

        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(freq, t);
        filter.Q.setValueAtTime(3.0, t);

        gain.gain.setValueAtTime((earthGain * 0.6) / (idx * 0.6 + 1), t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.44);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        osc.start(t);
        osc.stop(t + 0.46);
      });
    } else if (type === 'sun') {
      // Sun creation: Majestic warm solar flare chord with coronal resonance
      const sunGain = Math.max(0.0005, Math.min(0.065, volFactor * 0.052));
      const solarFreqs = [110, 220, 330, 440, 554, 660];
      solarFreqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();

        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.95, t + 0.55);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(400, t);
        filter.frequency.exponentialRampToValueAtTime(1400, t + 0.18);
        filter.frequency.exponentialRampToValueAtTime(350, t + 0.55);

        gain.gain.setValueAtTime((sunGain * 0.55) / (idx * 0.5 + 1), t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.56);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        osc.start(t);
        osc.stop(t + 0.58);
      });
    } else if (type === 'blackhole') {
      // Black Hole creation / absorption: Dramatic relativistic singularity collapse
      const bhGain = Math.max(0.0005, Math.min(0.065, volFactor * 0.052));

      const collapseOsc = ctx.createOscillator();
      const collapseGain = ctx.createGain();
      const collapseFilter = ctx.createBiquadFilter();

      collapseOsc.type = 'sawtooth';
      collapseOsc.frequency.setValueAtTime(420, t);
      collapseOsc.frequency.exponentialRampToValueAtTime(34, t + 0.65);

      collapseFilter.type = 'lowpass';
      collapseFilter.frequency.setValueAtTime(650, t);
      collapseFilter.frequency.exponentialRampToValueAtTime(80, t + 0.65);
      collapseFilter.Q.setValueAtTime(2.5, t);

      collapseGain.gain.setValueAtTime(bhGain * 0.85, t);
      collapseGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.68);

      collapseOsc.connect(collapseFilter);
      collapseFilter.connect(collapseGain);
      collapseGain.connect(ctx.destination);

      collapseOsc.start(t);
      collapseOsc.stop(t + 0.7);

      const chirpOsc = ctx.createOscillator();
      const chirpGain = ctx.createGain();
      chirpOsc.type = 'sine';
      chirpOsc.frequency.setValueAtTime(1800, t);
      chirpOsc.frequency.exponentialRampToValueAtTime(220, t + 0.09);

      chirpGain.gain.setValueAtTime(bhGain * 0.35, t);
      chirpGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);

      chirpOsc.connect(chirpGain);
      chirpGain.connect(ctx.destination);

      chirpOsc.start(t);
      chirpOsc.stop(t + 0.11);
    } else if (type === 'supernova') {
      // Big Supernova: Massive deep stellar blast + incandescent solar expansion shimmer
      const snGain = Math.max(0.0005, Math.min(0.08, volFactor * 0.065));
      const boomOsc = ctx.createOscillator();
      const boomGain = ctx.createGain();
      const boomFilter = ctx.createBiquadFilter();

      boomOsc.type = 'sawtooth';
      boomOsc.frequency.setValueAtTime(90, t);
      boomOsc.frequency.exponentialRampToValueAtTime(24, t + 0.82);

      boomFilter.type = 'lowpass';
      boomFilter.frequency.setValueAtTime(320, t);
      boomFilter.frequency.exponentialRampToValueAtTime(45, t + 0.82);

      boomGain.gain.setValueAtTime(snGain * 0.9, t);
      boomGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);

      boomOsc.connect(boomFilter);
      boomFilter.connect(boomGain);
      boomGain.connect(ctx.destination);

      boomOsc.start(t);
      boomOsc.stop(t + 0.88);

      [440, 660, 880, 1320].forEach((freq, idx) => {
        const fOsc = ctx.createOscillator();
        const fGain = ctx.createGain();
        fOsc.type = 'sine';
        fOsc.frequency.setValueAtTime(freq, t);
        fOsc.frequency.exponentialRampToValueAtTime(freq * 0.88, t + 0.65);
        fGain.gain.setValueAtTime((snGain * 0.4) / (idx + 1), t);
        fGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
        fOsc.connect(fGain);
        fGain.connect(ctx.destination);
        fOsc.start(t);
        fOsc.stop(t + 0.72);
      });
    } else if (type === 'redplanet') {
      // Red Planet: Warm rocky tectonic resonance
      const rpGain = Math.max(0.0005, Math.min(0.055, volFactor * 0.045));
      [165, 220, 330, 495].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.96, t + 0.42);
        gain.gain.setValueAtTime((rpGain * 0.6) / (idx + 1), t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.48);
      });
    } else if (type === 'gasgiant') {
      // Gas Giant with rings: Majestic Saturnian ring harmonic chord
      const ggGain = Math.max(0.0005, Math.min(0.065, volFactor * 0.052));
      [147, 294, 441, 588, 882].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.05, t + 0.58);
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(freq, t);
        filter.Q.setValueAtTime(3.8, t);
        gain.gain.setValueAtTime((ggGain * 0.5) / (idx + 1), t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.62);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.65);
      });
    } else if (type === 'spaceship') {
      // Spaceship launch: crisp ascending hyperdrive acceleration chirp
      const ssGain = Math.max(0.0005, Math.min(0.045, volFactor * 0.038));
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(420, t);
      osc.frequency.exponentialRampToValueAtTime(2600, t + 0.22);
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(380, t);
      gain.gain.setValueAtTime(ssGain, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.25);
    } else if (type === 'holdlock') {
      // Gravitational hold lock tone
      const hlGain = Math.max(0.0005, Math.min(0.045, volFactor * 0.035));
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, t);
      osc.frequency.exponentialRampToValueAtTime(680, t + 0.12);
      gain.gain.setValueAtTime(hlGain, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.15);
    } else if (type === 'fling') {
      // Fling release spatial whip
      const flGain = Math.max(0.0005, Math.min(0.05, volFactor * 0.04));
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(1400, t);
      osc.frequency.exponentialRampToValueAtTime(360, t + 0.12);
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(880, t);
      filter.Q.setValueAtTime(3.2, t);
      gain.gain.setValueAtTime(flGain, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.14);
    } else if (type === 'dock') {
      // Gentle safe Earth docking chime: warm two-tone ascending crystalline harmonic
      const dockGain = Math.max(0.0005, Math.min(0.045, volFactor * 0.036));
      [660, 990].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t + idx * 0.065);
        gain.gain.setValueAtTime(dockGain * (idx === 0 ? 0.75 : 0.9), t + idx * 0.065);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + idx * 0.065 + 0.32);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t + idx * 0.065);
        osc.stop(t + idx * 0.065 + 0.34);
      });
    } else if (type === 'absorb') {
      // Crisp subtle orbital absorption snap
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(920, t);
      osc.frequency.exponentialRampToValueAtTime(280, t + 0.07);
      gain.gain.setValueAtTime(Math.max(0.0005, Math.min(0.045, volFactor * 0.038)), t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.09);
    } else if (type === 'hyper') {
      // Supersonic high-velocity cosmic streak
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1800, t);
      osc.frequency.exponentialRampToValueAtTime(3200, t + 0.15);
      gain.gain.setValueAtTime(Math.max(0.0005, Math.min(0.04, volFactor * 0.032)), t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.17);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.19);
    }
  } catch {}
};

// Music Audio Beat Analyzer: Tempo tracker synced to playback time
// Note: Avoid createMediaElementSource() on cross-origin MP3 streams without CORS headers,
// because Web Audio mutes cross-origin media elements to complete silence.
const getMusicBeatEnergy = (
  audio: HTMLAudioElement | null,
  isAudioPlaying: boolean,
  musicVol: number
): number => {
  if (!audio || !isAudioPlaying || audio.paused || musicVol <= 0.001) {
    return 0;
  }

  // 2. Resilient Procedural Tempo Beat Detector based on track playback time
  // For electronic/ambient EDM tracks (~128 BPM = ~0.46875s per beat, 4/4 signature)
  const ct = audio.currentTime;
  if (ct > 0) {
    const beatPeriod = 0.46875;
    const phase = (ct % beatPeriod) / beatPeriod;
    if (phase < 0.22) {
      const kickEnvelope = Math.pow(1 - phase / 0.22, 2.5);
      const beatIndex = Math.floor(ct / beatPeriod) % 4;
      const downbeatMultiplier = beatIndex === 0 ? 1.0 : 0.85;
      return kickEnvelope * downbeatMultiplier;
    }
  }

  return 0;
};

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  // Dual Volume Controls:
  // Dot A (Interactive SFX): Pure black dot with black border (controls all interactive synthesized SFX)
  // Dot B (Music Volume): Completely white dot (controls background music)
  // Default music volume lowered significantly ("it's still too darn loud" -> 5%)
  // Default SFX volume set to 15%
  const [musicVolume, setMusicVolume] = useState(0.05);
  const [sfxVolume, setSfxVolume] = useState(0.15);
  const musicVolumeRef = useRef(0.05);
  const sfxVolumeRef = useRef(0.15);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Top-left Guide modal & Gyroscope status state
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const isGuideOpenRef = useRef(false);
  useEffect(() => {
    isGuideOpenRef.current = isGuideOpen;
  }, [isGuideOpen]);
  const [hasOpenedGuide, setHasOpenedGuide] = useState(false);
  const [gyroActive, setGyroActive] = useState(false);
  const [hasGyroHardware, setHasGyroHardware] = useState(false);

  // Disc menu dropdown (Track Navigator) & separated bottom SoundCloud audio source state
  const [isDiscMenuOpen, setIsDiscMenuOpen] = useState(false);
  const [isSoundCloudOpen, setIsSoundCloudOpen] = useState(false);
  const isSoundCloudOpenRef = useRef(false);
  useEffect(() => {
    isSoundCloudOpenRef.current = isSoundCloudOpen;
  }, [isSoundCloudOpen]);
  const [musicBarBottom, setMusicBarBottom] = useState(24);
  const [showBottomCue, setShowBottomCue] = useState(false);
  const bounceLineRef = useRef<HTMLDivElement | null>(null);
  const soundCloudSectionRef = useRef<HTMLDivElement | null>(null);
  const musicBarColRef = useRef<HTMLDivElement | null>(null);
  const musicBarPillRef = useRef<HTMLDivElement | null>(null);
  const trackNavRef = useRef<HTMLDivElement | null>(null);
  const hudBoundsDirtyRef = useRef(true);
  const cachedHudBoundsRef = useRef<{
    bounceLine: { top: number; left: number; right: number; width: number; height: number } | null;
    soundCloudTop: number | null;
    outlineRects: { left: number; right: number; top: number; bottom: number }[];
    musicBarColTop: number | null;
  }>({
    bounceLine: null,
    soundCloudTop: null,
    outlineRects: [],
    musicBarColTop: null,
  });
  const [trackCurrentTime, setTrackCurrentTime] = useState(0);
  const [trackDuration, setTrackDuration] = useState(0);
  const [isSeeking, setIsSeeking] = useState(false);
  const isSeekingRef = useRef(false);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  // Majestic Slim Time Control Knob State (0.0 = extreme slow, 0.5 = normal 1.0x, 1.0 = hyper fast 10.0x)
  const [timePos, setTimePos] = useState(0.5);
  const [timeScale, setTimeScale] = useState(1.0);
  const timeScaleRef = useRef(1.0);
  const timeTrackRef = useRef<HTMLDivElement | null>(null);
  const isDraggingTimeRef = useRef(false);

  // Live community statistics with resilient defaults
  const [discordData, setDiscordData] = useState<DiscordCommunityData>({
    name: 'Agartha',
    avatarUrl: 'https://cdn.discordapp.com/icons/1454504133716349031/5862fe097ae61ac2c28600b7d0bbeecf.png?size=256',
    onlineCount: 54,
    totalMembers: 253,
  });

  const userExplicitlyPausedRef = useRef(false);
  const hasEverPlayedRef = useRef(false);

  // Fetch real-time Discord stats
  useEffect(() => {
    fetch(DISCORD_INVITE_API)
      .then((res) => {
        if (!res.ok) throw new Error('Network error');
        return res.json();
      })
      .then((data) => {
        if (data && data.guild) {
          const guildId = data.guild.id || '1454504133716349031';
          const iconHash = data.guild.icon || '5862fe097ae61ac2c28600b7d0bbeecf';
          const avatar = iconHash
            ? `https://cdn.discordapp.com/icons/${guildId}/${iconHash}.png?size=256`
            : 'https://cdn.discordapp.com/icons/1454504133716349031/5862fe097ae61ac2c28600b7d0bbeecf.png?size=256';

          setDiscordData({
            name: data.guild.name || 'Agartha',
            avatarUrl: avatar,
            onlineCount: data.approximate_presence_count || 54,
            totalMembers: data.approximate_member_count || 253,
          });
        }
      })
      .catch(() => {});
  }, []);

  // Ensure user lands at the default entrance height (everything stays at its original level, with empty space 1 swipe above)
  useEffect(() => {
    if (typeof window !== 'undefined' && !window.location.hash && window.scrollY === 0) {
      const topBuffer = window.innerHeight * 0.38;
      window.scrollTo({ top: topBuffer, behavior: 'auto' });
    }
  }, []);

  const currentSourceIndexRef = useRef(0);
  const failedSourcesCountRef = useRef(0);
  const isStartingAudioRef = useRef(false);

  const tryFallbackAudio = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    failedSourcesCountRef.current += 1;
    if (failedSourcesCountRef.current >= AUDIO_SOURCES.length) {
      setIsPlaying(false);
      setStatusMessage('Audio stream failed — tap Play to retry');
      return;
    }

    currentSourceIndexRef.current = (currentSourceIndexRef.current + 1) % AUDIO_SOURCES.length;
    const nextSrc = AUDIO_SOURCES[currentSourceIndexRef.current];
    audio.src = nextSrc;
    audio.load();

    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          failedSourcesCountRef.current = 0;
          setIsPlaying(true);
          hasEverPlayedRef.current = true;
          setStatusMessage(null);
        })
        .catch((err: unknown) => {
          const domErr = err as DOMException;
          if (domErr && domErr.name === 'NotAllowedError' && !hasEverPlayedRef.current) {
            setStatusMessage('Click anywhere to enable audio');
          }
        });
    }
  }, []);

  const startAudio = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!audio.paused && !audio.ended) {
      setIsPlaying(true);
      setStatusMessage(null);
      return;
    }
    if (isStartingAudioRef.current) return;
    isStartingAudioRef.current = true;

    // Ensure Web Audio context is primed
    getSharedAudioContext();
    audio.volume = musicVolumeRef.current;
    audio.muted = musicVolumeRef.current === 0;

    // If audio element is errored or uninitialized, reload with current source
    if (audio.error || !audio.src || audio.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) {
      failedSourcesCountRef.current = 0;
      audio.src = AUDIO_SOURCES[currentSourceIndexRef.current];
      audio.load();
    }

    try {
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        await playPromise;
        failedSourcesCountRef.current = 0;
        setIsPlaying(true);
        userExplicitlyPausedRef.current = false;
        hasEverPlayedRef.current = true;
        setStatusMessage(null);
      }
    } catch (err: unknown) {
      const domErr = err as DOMException;
      if (domErr && domErr.name === 'NotAllowedError') {
        if (!hasEverPlayedRef.current) {
          setStatusMessage('Click anywhere to enable audio');
        }
      } else if (domErr && domErr.name === 'AbortError') {
        // Ignored: interrupted by fresh play/load request
      } else {
        tryFallbackAudio();
      }
    } finally {
      isStartingAudioRef.current = false;
    }
  }, [tryFallbackAudio]);

  const pauseAudio = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    setIsPlaying(false);
    userExplicitlyPausedRef.current = true;
  }, []);

  const toggleAudio = (e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
    }
    const audio = audioRef.current;
    if (!audio) return;

    // Check physical audio element status directly to prevent inverted state desync
    if (!audio.paused && !audio.ended) {
      pauseAudio();
    } else {
      userExplicitlyPausedRef.current = false;
      startAudio();
    }
  };

  const toggleSoundCloudSource = (e: React.MouseEvent) => {
    e.stopPropagation();
    playPopOutSound(sfxVolumeRef.current);
    setIsSoundCloudOpen((prev) => {
      const next = !prev;
      isSoundCloudOpenRef.current = next;
      if (next && !userExplicitlyPausedRef.current) {
        const audio = audioRef.current;
        if (audio && (audio.paused || audio.ended)) {
          startAudio();
        }
      }
      return next;
    });
  };

  // Independent volume controls: Snap to 0 when dragged completely to left (<= 0.02)
  const updateMusicVolume = useCallback((val: number) => {
    const clamped = val <= 0.02 ? 0 : Math.max(0, Math.min(1, val));
    setMusicVolume(clamped);
    musicVolumeRef.current = clamped;
    if (audioRef.current) {
      audioRef.current.volume = clamped;
      audioRef.current.muted = clamped === 0;
    }
  }, []);

  const updateSfxVolume = useCallback((val: number) => {
    const clamped = val <= 0.02 ? 0 : Math.max(0, Math.min(1, val));
    setSfxVolume(clamped);
    sfxVolumeRef.current = clamped;
  }, []);

  useEffect(() => {
    musicVolumeRef.current = musicVolume;
    if (audioRef.current) {
      audioRef.current.volume = musicVolume;
      audioRef.current.muted = musicVolume === 0;
    }
  }, [musicVolume]);

  useEffect(() => {
    sfxVolumeRef.current = sfxVolume;
  }, [sfxVolume]);

  // Track progress & seek helpers
  const formatTime = (secs: number) => {
    if (!secs || isNaN(secs) || secs < 0) return '0:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const skipTime = (deltaSecs: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    const dur = audio.duration || trackDuration || 999999;
    const newTime = Math.max(0, Math.min(dur, audio.currentTime + deltaSecs));
    audio.currentTime = newTime;
    setTrackCurrentTime(newTime);
    playPopOutSound(sfxVolumeRef.current * 0.7);
  };

  const handleSeekFromClientX = (clientX: number) => {
    if (!progressBarRef.current) return;
    const rect = progressBarRef.current.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const audio = audioRef.current;
    if (!audio) return;
    const dur = audio.duration || trackDuration || 0;
    if (dur > 0) {
      const newTime = ratio * dur;
      audio.currentTime = newTime;
      setTrackCurrentTime(newTime);
    }
  };

  const handleProgressPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.stopPropagation();
    isSeekingRef.current = true;
    setIsSeeking(true);
    handleSeekFromClientX(e.clientX);
    try {
      if (progressBarRef.current) {
        progressBarRef.current.setPointerCapture(e.pointerId);
      }
    } catch {}
  };

  const handleProgressPointerMove = (e: React.PointerEvent) => {
    if (!isSeekingRef.current) return;
    e.stopPropagation();
    handleSeekFromClientX(e.clientX);
  };

  const handleProgressPointerUp = (e: React.PointerEvent) => {
    if (!isSeekingRef.current) return;
    e.stopPropagation();
    handleSeekFromClientX(e.clientX);
    isSeekingRef.current = false;
    setIsSeeking(false);
    try {
      if (progressBarRef.current && progressBarRef.current.hasPointerCapture(e.pointerId)) {
        progressBarRef.current.releasePointerCapture(e.pointerId);
      }
    } catch {}
  };

  // Map scale (0.01x to 10.0x) to normalized position (0.0 to 1.0)
  const scaleToPos = (scale: number): number => {
    const s = Math.max(0.01, Math.min(10.0, scale));
    if (s <= 1.0) {
      return ((s - 0.01) / 0.99) * 0.5;
    }
    return 0.5 + ((s - 1.0) / 9.0) * 0.5;
  };

  const timeStepHoldTimeoutRef = useRef<number | null>(null);
  const timeStepHoldIntervalRef = useRef<number | null>(null);

  // Step micro-control: -0.01 or +0.01
  const stepTimeScale = useCallback((delta: number) => {
    const current = timeScaleRef.current;
    const newScale = Math.max(0.01, Math.min(10.0, Math.round((current + delta) * 100) / 100));
    const newPos = scaleToPos(newScale);
    setTimeScale(newScale);
    timeScaleRef.current = newScale;
    setTimePos(newPos);
  }, []);

  const stopTimeStepHold = useCallback(() => {
    if (timeStepHoldTimeoutRef.current !== null) {
      window.clearTimeout(timeStepHoldTimeoutRef.current);
      timeStepHoldTimeoutRef.current = null;
    }
    if (timeStepHoldIntervalRef.current !== null) {
      window.clearInterval(timeStepHoldIntervalRef.current);
      timeStepHoldIntervalRef.current = null;
    }
  }, []);

  const startTimeStepHold = useCallback(
    (delta: number) => {
      stopTimeStepHold();
      stepTimeScale(delta);
      timeStepHoldTimeoutRef.current = window.setTimeout(() => {
        timeStepHoldIntervalRef.current = window.setInterval(() => {
          stepTimeScale(delta);
        }, 42);
      }, 220);
    },
    [stepTimeScale, stopTimeStepHold]
  );

  useEffect(() => {
    window.addEventListener('blur', stopTimeStepHold);
    return () => {
      window.removeEventListener('blur', stopTimeStepHold);
      stopTimeStepHold();
    };
  }, [stopTimeStepHold]);

  // Time Control: Drag handlers (Center line = 1.00x normal speed, 0.01x to 10.0x)
  const updateTimeFromClientX = useCallback((clientX: number) => {
    if (!timeTrackRef.current) return;
    const rect = timeTrackRef.current.getBoundingClientRect();
    const usableWidth = Math.max(1, rect.width - 16);
    const rawRatio = (clientX - (rect.left + 8)) / usableWidth;
    let clamped = Math.max(0, Math.min(1, rawRatio));

    // Magnetic snap to center (1.00x default speed)
    if (Math.abs(clamped - 0.5) < 0.02) {
      clamped = 0.5;
    }

    let scale = 1.0;
    if (clamped <= 0.5) {
      // 0.0 -> 0.01x (deep slow-motion), 0.5 -> 1.0x (normal)
      scale = 0.01 + (clamped / 0.5) * 0.99;
    } else {
      // 0.5 -> 1.0x (normal), 1.0 -> 10.0x (hyper speed)
      scale = 1.0 + ((clamped - 0.5) / 0.5) * 9.0;
    }
    scale = Math.round(scale * 100) / 100;

    setTimePos(clamped);
    setTimeScale(scale);
    timeScaleRef.current = scale;
  }, []);

  const handleTimePointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.stopPropagation();
    isDraggingTimeRef.current = true;
    updateTimeFromClientX(e.clientX);
    try {
      if (timeTrackRef.current) {
        timeTrackRef.current.setPointerCapture(e.pointerId);
      }
    } catch {}
  };

  const handleTimePointerMove = (e: React.PointerEvent) => {
    if (!isDraggingTimeRef.current) return;
    e.stopPropagation();
    updateTimeFromClientX(e.clientX);
  };

  const handleTimePointerUp = (e: React.PointerEvent) => {
    if (!isDraggingTimeRef.current) return;
    e.stopPropagation();
    updateTimeFromClientX(e.clientX);
    isDraggingTimeRef.current = false;
    try {
      if (timeTrackRef.current && timeTrackRef.current.hasPointerCapture(e.pointerId)) {
        timeTrackRef.current.releasePointerCapture(e.pointerId);
      }
    } catch {}
  };

  const toggleDiscMenu = (e: React.MouseEvent) => {
    e.stopPropagation();
    playPopOutSound(sfxVolumeRef.current);
    setIsDiscMenuOpen((prev) => !prev);
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = musicVolumeRef.current;
    startAudio();

    // Universal gesture handler to unlock and initiate audio on first tap/click anywhere
    const handleUserGesture = (e: Event) => {
      getSharedAudioContext();
      const targetEl = e.target as HTMLElement | null;
      if (targetEl && targetEl.closest && targetEl.closest('#play-pause-btn')) {
        return;
      }
      if (userExplicitlyPausedRef.current) return;

      const currentAudio = audioRef.current;
      if (currentAudio && (currentAudio.paused || currentAudio.ended)) {
        startAudio();
      }
    };

    const interactionEvents: (keyof WindowEventMap)[] = ['click', 'touchend', 'keydown'];
    interactionEvents.forEach((evt) => {
      window.addEventListener(evt, handleUserGesture, { passive: true });
    });

    return () => {
      interactionEvents.forEach((evt) => {
        window.removeEventListener(evt, handleUserGesture);
      });
    };
  }, [startAudio]);

  // Keep fixed Music Bar + Track Navigator sitting cleanly right above Nebula & show bottom cue right above Music Bar when at page bottom
  useEffect(() => {
    const updateMusicBarPosition = () => {
      const lineEl = bounceLineRef.current;
      if (!lineEl) {
        setMusicBarBottom(24);
        setShowBottomCue(false);
        return;
      }
      const lineRect = lineEl.getBoundingClientRect();
      const isCompact = window.innerWidth < 640;
      const isScaledMobile = document.documentElement.classList.contains('mobile-hud-lg');
      const nebulaCrestTop = lineRect.top - 52;
      const desired = Math.max(24, Math.ceil(window.innerHeight - nebulaCrestTop + (isCompact ? 8 : 6)));
      const maxSafe = Math.max(24, window.innerHeight - (isScaledMobile ? 380 : 175));
      setMusicBarBottom(Math.min(desired, maxSafe));
      setShowBottomCue(lineRect.top <= window.innerHeight + 30);
      hudBoundsDirtyRef.current = true;
    };

    updateMusicBarPosition();
    window.addEventListener('scroll', updateMusicBarPosition, { passive: true });
    window.addEventListener('resize', updateMusicBarPosition, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateMusicBarPosition);
      window.removeEventListener('resize', updateMusicBarPosition);
    };
  }, [isSoundCloudOpen, isDiscMenuOpen]);

  useEffect(() => {
    hudBoundsDirtyRef.current = true;
  }, [isSoundCloudOpen, isDiscMenuOpen, musicBarBottom, showBottomCue]);

  // Cyan Vortex Canvas Animation with Physics Comet Trajectory Alterations,
  // Hold-to-Create Comets, Procedural Click Variations, and Black Hole Tidal Disruption
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let animFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    let centerX = width / 2;
    let centerY = height / 2;
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, width, height);

    const resizeCanvas = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      centerX = width / 2;
      centerY = height / 2;
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, width, height);
      hudBoundsDirtyRef.current = true;
    };

    window.addEventListener('resize', resizeCanvas);

    // Offscreen sprite caches for lossless GPU blitting instead of per-particle shadowBlur & gradient allocations
    const SPRITE_DPR = 2;
    const glowSpriteCache = new Map<string, { canvas: HTMLCanvasElement; half: number; qR: number }>();
    const planetSpriteCache = new Map<string, { canvas: HTMLCanvasElement; half: number; dim: number }>();

    const getGlowSprite = (fillColor: string, glowColor: string, radius: number, blur: number) => {
      const qR = Math.min(8, Math.max(0.5, Math.round(radius * 2) / 2));
      const key = `${fillColor}|${glowColor}|${qR}|${blur}`;
      const existing = glowSpriteCache.get(key);
      if (existing) return existing;

      const half = Math.ceil(qR + blur + 2);
      const dim = half * 2;
      const off = document.createElement('canvas');
      off.width = dim * SPRITE_DPR;
      off.height = dim * SPRITE_DPR;
      const oCtx = off.getContext('2d');
      if (oCtx) {
        oCtx.scale(SPRITE_DPR, SPRITE_DPR);
        oCtx.beginPath();
        oCtx.arc(half, half, qR, 0, Math.PI * 2);
        oCtx.fillStyle = fillColor;
        oCtx.shadowBlur = blur;
        oCtx.shadowColor = glowColor;
        oCtx.fill();
      }
      const entry = { canvas: off, half, qR };
      glowSpriteCache.set(key, entry);
      return entry;
    };

    const drawGlowDot = (
      x: number,
      y: number,
      r: number,
      fillColor: string,
      glowColor: string,
      blur: number
    ) => {
      if (r <= 0.05) return;
      const sprite = getGlowSprite(fillColor, glowColor, r, blur);
      const halfDraw = sprite.half * (r / sprite.qR);
      ctx.drawImage(sprite.canvas, x - halfDraw, y - halfDraw, halfDraw * 2, halfDraw * 2);
    };

    const getRedPlanetSprite = (size: number) => {
      const qSize = Math.round(size * 10) / 10;
      const key = `red_planet|${qSize}`;
      const existing = planetSpriteCache.get(key);
      if (existing) return existing;

      const half = Math.ceil(qSize + 16);
      const dim = half * 2;
      const off = document.createElement('canvas');
      off.width = dim * SPRITE_DPR;
      off.height = dim * SPRITE_DPR;
      const oCtx = off.getContext('2d');
      if (oCtx) {
        oCtx.scale(SPRITE_DPR, SPRITE_DPR);
        oCtx.beginPath();
        oCtx.arc(half, half, qSize + 1.8, 0, Math.PI * 2);
        oCtx.fillStyle = 'rgba(239, 68, 68, 0.35)';
        oCtx.shadowBlur = 12;
        oCtx.shadowColor = '#dc2626';
        oCtx.fill();
        oCtx.shadowBlur = 0;

        const redGrad = oCtx.createRadialGradient(
          half - qSize * 0.3,
          half - qSize * 0.3,
          qSize * 0.1,
          half,
          half,
          qSize
        );
        redGrad.addColorStop(0, '#f87171');
        redGrad.addColorStop(0.6, '#dc2626');
        redGrad.addColorStop(1, '#991b1b');
        oCtx.beginPath();
        oCtx.arc(half, half, qSize, 0, Math.PI * 2);
        oCtx.fillStyle = redGrad;
        oCtx.fill();

        oCtx.fillStyle = 'rgba(127, 29, 29, 0.7)';
        oCtx.beginPath();
        oCtx.arc(half - qSize * 0.25, half + qSize * 0.2, qSize * 0.35, 0, Math.PI * 2);
        oCtx.fill();
        oCtx.beginPath();
        oCtx.arc(half + qSize * 0.3, half - qSize * 0.1, qSize * 0.25, 0, Math.PI * 2);
        oCtx.fill();

        oCtx.fillStyle = '#ffffff';
        oCtx.beginPath();
        oCtx.arc(half, half - qSize * 0.75, qSize * 0.32, 0, Math.PI * 2);
        oCtx.fill();
      }
      const entry = { canvas: off, half, dim };
      planetSpriteCache.set(key, entry);
      return entry;
    };

    const getGasGiantSprite = (size: number) => {
      const qSize = Math.round(size * 10) / 10;
      const key = `gas_giant|${qSize}`;
      const existing = planetSpriteCache.get(key);
      if (existing) return existing;

      const half = Math.ceil(qSize + 4);
      const dim = half * 2;
      const off = document.createElement('canvas');
      off.width = dim * SPRITE_DPR;
      off.height = dim * SPRITE_DPR;
      const oCtx = off.getContext('2d');
      if (oCtx) {
        oCtx.scale(SPRITE_DPR, SPRITE_DPR);
        oCtx.save();
        oCtx.beginPath();
        oCtx.arc(half, half, qSize, 0, Math.PI * 2);
        oCtx.clip();

        const jupiterGrad = oCtx.createLinearGradient(half, half - qSize, half, half + qSize);
        jupiterGrad.addColorStop(0, '#78350f');
        jupiterGrad.addColorStop(0.18, '#d97706');
        jupiterGrad.addColorStop(0.32, '#fef3c7');
        jupiterGrad.addColorStop(0.44, '#b45309');
        jupiterGrad.addColorStop(0.52, '#fef08a');
        jupiterGrad.addColorStop(0.62, '#9a3412');
        jupiterGrad.addColorStop(0.78, '#d97706');
        jupiterGrad.addColorStop(1, '#451a03');
        oCtx.fillStyle = jupiterGrad;
        oCtx.fillRect(half - qSize, half - qSize, qSize * 2, qSize * 2);

        oCtx.fillStyle = 'rgba(255, 255, 255, 0.28)';
        oCtx.fillRect(half - qSize, half - qSize * 0.16, qSize * 2, qSize * 0.14);
        oCtx.fillStyle = 'rgba(124, 45, 18, 0.35)';
        oCtx.fillRect(half - qSize, half + qSize * 0.12, qSize * 2, qSize * 0.16);

        const hexX = half + qSize * 0.19;
        const hexY = half + qSize * 0.16;
        const hexOuterR = qSize * 0.27;
        const hexInnerR = qSize * 0.12;

        oCtx.lineJoin = 'miter';
        oCtx.beginPath();
        for (let h = 0; h < 6; h++) {
          const ang = (Math.PI / 3) * h;
          const hx = hexX + Math.cos(ang) * hexOuterR;
          const hy = hexY + Math.sin(ang) * hexOuterR * 0.86;
          if (h === 0) oCtx.moveTo(hx, hy);
          else oCtx.lineTo(hx, hy);
        }
        oCtx.closePath();
        oCtx.fillStyle = '#b91c1c';
        oCtx.fill();
        oCtx.strokeStyle = 'rgba(127, 29, 29, 0.95)';
        oCtx.lineWidth = 0.9;
        oCtx.stroke();

        oCtx.beginPath();
        for (let h = 0; h < 6; h++) {
          const ang = (Math.PI / 3) * h;
          const hx = hexX + Math.cos(ang) * hexInnerR;
          const hy = hexY + Math.sin(ang) * hexInnerR * 0.86;
          if (h === 0) oCtx.moveTo(hx, hy);
          else oCtx.lineTo(hx, hy);
        }
        oCtx.closePath();
        oCtx.fillStyle = '#dc2626';
        oCtx.fill();
        oCtx.restore();

        oCtx.beginPath();
        oCtx.arc(half, half, qSize, 0, Math.PI * 2);
        oCtx.strokeStyle = 'rgba(217, 119, 6, 0.6)';
        oCtx.lineWidth = 1.0;
        oCtx.stroke();
      }
      const entry = { canvas: off, half, dim };
      planetSpriteCache.set(key, entry);
      return entry;
    };

    const getSuperGasGiantSprite = (size: number) => {
      const qSize = Math.round(size * 10) / 10;
      const key = `super_gas_giant|${qSize}`;
      const existing = planetSpriteCache.get(key);
      if (existing) return existing;

      const half = Math.ceil(qSize + 8);
      const dim = half * 2;
      const off = document.createElement('canvas');
      off.width = dim * SPRITE_DPR;
      off.height = dim * SPRITE_DPR;
      const oCtx = off.getContext('2d');
      if (oCtx) {
        oCtx.scale(SPRITE_DPR, SPRITE_DPR);

        // Subtle cool cosmic rim aura
        oCtx.beginPath();
        oCtx.arc(half, half, qSize + 1.8, 0, Math.PI * 2);
        oCtx.fillStyle = 'rgba(56, 189, 248, 0.22)';
        oCtx.fill();

        oCtx.save();
        oCtx.beginPath();
        oCtx.arc(half, half, qSize, 0, Math.PI * 2);
        oCtx.clip();

        // Cooler deep sapphire / slate / silver-cyan / muted gold-ochre stratified bands
        const coolGrad = oCtx.createLinearGradient(half, half - qSize, half, half + qSize);
        coolGrad.addColorStop(0, '#0f172a');
        coolGrad.addColorStop(0.16, '#1e3a5f');
        coolGrad.addColorStop(0.3, '#cbd5e1');
        coolGrad.addColorStop(0.42, '#0e7490');
        coolGrad.addColorStop(0.52, '#bae6fd');
        coolGrad.addColorStop(0.64, '#334155');
        coolGrad.addColorStop(0.8, '#1d4ed8');
        coolGrad.addColorStop(1, '#090d16');
        oCtx.fillStyle = coolGrad;
        oCtx.fillRect(half - qSize, half - qSize, qSize * 2, qSize * 2);

        // High-altitude crisp ice-cloud belts
        oCtx.fillStyle = 'rgba(224, 242, 254, 0.34)';
        oCtx.fillRect(half - qSize, half - qSize * 0.2, qSize * 2, qSize * 0.13);
        oCtx.fillStyle = 'rgba(15, 23, 42, 0.42)';
        oCtx.fillRect(half - qSize, half + qSize * 0.1, qSize * 2, qSize * 0.16);
        oCtx.fillStyle = 'rgba(56, 189, 248, 0.24)';
        oCtx.fillRect(half - qSize, half - qSize * 0.48, qSize * 2, qSize * 0.08);

        // Cool sapphire-cyan hexagonal megastorm eye
        const hexX = half + qSize * 0.2;
        const hexY = half + qSize * 0.15;
        const hexOuterR = qSize * 0.28;
        const hexInnerR = qSize * 0.13;

        oCtx.lineJoin = 'miter';
        oCtx.beginPath();
        for (let h = 0; h < 6; h++) {
          const ang = (Math.PI / 3) * h;
          const hx = hexX + Math.cos(ang) * hexOuterR;
          const hy = hexY + Math.sin(ang) * hexOuterR * 0.86;
          if (h === 0) oCtx.moveTo(hx, hy);
          else oCtx.lineTo(hx, hy);
        }
        oCtx.closePath();
        oCtx.fillStyle = '#0284c7';
        oCtx.fill();
        oCtx.strokeStyle = 'rgba(125, 211, 252, 0.9)';
        oCtx.lineWidth = 0.95;
        oCtx.stroke();

        oCtx.beginPath();
        for (let h = 0; h < 6; h++) {
          const ang = (Math.PI / 3) * h;
          const hx = hexX + Math.cos(ang) * hexInnerR;
          const hy = hexY + Math.sin(ang) * hexInnerR * 0.86;
          if (h === 0) oCtx.moveTo(hx, hy);
          else oCtx.lineTo(hx, hy);
        }
        oCtx.closePath();
        oCtx.fillStyle = '#38bdf8';
        oCtx.fill();
        oCtx.restore();

        oCtx.beginPath();
        oCtx.arc(half, half, qSize, 0, Math.PI * 2);
        oCtx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
        oCtx.lineWidth = 1.1;
        oCtx.stroke();
      }
      const entry = { canvas: off, half, dim };
      planetSpriteCache.set(key, entry);
      return entry;
    };

    const getSunCoreSprite = (size: number) => {
      const qSize = Math.round(size * 10) / 10;
      const key = `sun_core|${qSize}`;
      const existing = planetSpriteCache.get(key);
      if (existing) return existing;

      const half = Math.ceil(qSize + 20);
      const dim = half * 2;
      const off = document.createElement('canvas');
      off.width = dim * SPRITE_DPR;
      off.height = dim * SPRITE_DPR;
      const oCtx = off.getContext('2d');
      if (oCtx) {
        oCtx.scale(SPRITE_DPR, SPRITE_DPR);
        oCtx.beginPath();
        oCtx.arc(half, half, qSize, 0, Math.PI * 2);
        oCtx.fillStyle = '#fffbeb';
        oCtx.shadowBlur = 16;
        oCtx.shadowColor = '#fbbf24';
        oCtx.fill();
      }
      const entry = { canvas: off, half, dim };
      planetSpriteCache.set(key, entry);
      return entry;
    };

    const getIcePlanetSprite = (size: number) => {
      const qSize = Math.round(size * 10) / 10;
      const key = `ice_planet|${qSize}`;
      const existing = planetSpriteCache.get(key);
      if (existing) return existing;

      const half = Math.ceil(qSize + 14);
      const dim = half * 2;
      const off = document.createElement('canvas');
      off.width = dim * SPRITE_DPR;
      off.height = dim * SPRITE_DPR;
      const oCtx = off.getContext('2d');
      if (oCtx) {
        oCtx.scale(SPRITE_DPR, SPRITE_DPR);
        oCtx.beginPath();
        oCtx.arc(half, half, qSize + 1.6, 0, Math.PI * 2);
        oCtx.fillStyle = 'rgba(186, 230, 253, 0.36)';
        oCtx.shadowBlur = 10;
        oCtx.shadowColor = '#7dd3fc';
        oCtx.fill();
        oCtx.shadowBlur = 0;

        const iceGrad = oCtx.createRadialGradient(
          half - qSize * 0.32,
          half - qSize * 0.32,
          qSize * 0.1,
          half,
          half,
          qSize
        );
        iceGrad.addColorStop(0, '#ffffff');
        iceGrad.addColorStop(0.45, '#bae6fd');
        iceGrad.addColorStop(0.85, '#38bdf8');
        iceGrad.addColorStop(1, '#0284c7');
        oCtx.beginPath();
        oCtx.arc(half, half, qSize, 0, Math.PI * 2);
        oCtx.fillStyle = iceGrad;
        oCtx.fill();

        // Glacial fracture lines & frost patches
        oCtx.save();
        oCtx.beginPath();
        oCtx.arc(half, half, qSize, 0, Math.PI * 2);
        oCtx.clip();
        oCtx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
        oCtx.lineWidth = 0.85;
        oCtx.beginPath();
        oCtx.moveTo(half - qSize * 0.55, half - qSize * 0.25);
        oCtx.lineTo(half - qSize * 0.05, half + qSize * 0.08);
        oCtx.lineTo(half + qSize * 0.45, half - qSize * 0.18);
        oCtx.stroke();
        oCtx.beginPath();
        oCtx.moveTo(half - qSize * 0.05, half + qSize * 0.08);
        oCtx.lineTo(half + qSize * 0.2, half + qSize * 0.62);
        oCtx.stroke();

        oCtx.fillStyle = 'rgba(255, 255, 255, 0.48)';
        oCtx.beginPath();
        oCtx.arc(half + qSize * 0.25, half - qSize * 0.3, qSize * 0.28, 0, Math.PI * 2);
        oCtx.fill();
        oCtx.restore();
      }
      const entry = { canvas: off, half, dim };
      planetSpriteCache.set(key, entry);
      return entry;
    };

    // Dynamic Parallax, Scroll Reveal & Momentum State (all synchronized 1:1 in canvas space)
    const getScrollRevealProgress = () => {
      const topBuffer = window.innerHeight * 0.38;
      const vortexFullThreshold = window.innerHeight * 1.0;
      const relScroll = Math.max(0, window.scrollY - topBuffer);
      return Math.min(1, Math.max(0, relScroll / (vortexFullThreshold || 1)));
    };
    let targetVortexProgress = getScrollRevealProgress();
    let smoothVortexProgress = targetVortexProgress;
    let smoothBottomVortexLift = 0;
    let lastDynamicCenterX = centerX;
    let lastDynamicCenterY = centerY + (1 - smoothVortexProgress) * (height * 0.35);
    let currentTidalR = 38;

    let targetOffsetX = 0;
    let targetOffsetY = 0;
    let currentOffsetX = 0;
    let currentOffsetY = 0;
    let vortexImpulseSpeed = 0;

    // Phone Gyroscope Perspective 3D Tilt State
    let targetGyroTiltX = 0;
    let targetGyroTiltY = 0;
    let gyroTiltX = 0;
    let gyroTiltY = 0;

    const handleDeviceOrientation = (e: DeviceOrientationEvent) => {
      // Check if real orientation coordinates exist
      if (e.gamma !== null || e.beta !== null) {
        setHasGyroHardware(true);
        setGyroActive(true);
      }
      // gamma is left/right roll [-90, 90]
      // beta is front/back pitch [-180, 180], resting handheld phone is typically ~40-50 deg
      const rawGamma = e.gamma ?? 0;
      const rawBeta = e.beta ?? 45;

      // Generous responsive tilt: up to +-45px horizontal shift, +-35px vertical perspective shift
      targetGyroTiltX = Math.max(-45, Math.min(45, rawGamma * 1.1));
      targetGyroTiltY = Math.max(-35, Math.min(35, (rawBeta - 45) * 0.9));
    };

    window.addEventListener('deviceorientation', handleDeviceOrientation, { passive: true });

    // Pointer Interaction State
    let isPointerDown = false;
    let holdStartTime = 0;
    let lastCometSpawnTime = 0;
    let pointerX = 0;
    let pointerY = 0;
    let prevPointerX = 0;
    let prevPointerY = 0;
    let hasPrevPointer = false;
    let prevMoveTime = performance.now();
    let strokeDistance = 0;
    let currentStrokeId = 1;
    let lastSwipeMoveTime = 0;
    let lastTrailPushTime = 0;
    let lastProcessedMoveTime = 0;
    let lastProcessedMoveX = -9999;
    let lastProcessedMoveY = -9999;

    // Data Structures
    interface Comet {
      angle: number;
      radius: number;
      originalRadius: number;
      speed: number;
      size: number;
      alpha: number;
      originalSize: number;
      perturbX: number;
      perturbY: number;
      isBreakingApart: boolean;
      destructionProgress: number;
      color: string;
      isPermanent?: boolean;
      isHyperFast?: boolean;
      radialVelocity?: number;
      hyperX?: number;
      hyperY?: number;
      hyperVx?: number;
      hyperVy?: number;
      hyperHistory?: { x: number; y: number }[];
      specialType?: 'earth' | 'sun' | 'blackhole' | 'red_planet' | 'gas_giant' | 'hawking_star' | 'ice_planet';
      mass?: number;
      pulseAnim?: number;
      absorptionCount?: number;
      nebulaHoverTimer?: number;
      isHeld?: boolean;
      isFlinging?: boolean;
      flingVx?: number;
      flingVy?: number;
      flingPosX?: number;
      flingPosY?: number;
      ringTilt?: number;
      ringRadius?: number;
      ringAngle?: number;
      hasRings?: boolean;
      // Hawking Star & Sun Ingestion & Accretion Disks
      absorbedSunsCount?: number;
      firstSunAbsorbedTime?: number;
      hawkingProgress?: number; // 0 to 1 over 2 minutes (120,000ms)
      hasYellowDisk?: boolean;
      absorbedSunsForDisk?: number; // 1 = minor accretion disk, 2 = full-on
      hasViolentHawkingAura?: boolean; // Only mini black holes born from a collapsed Hawking Star
      lastLineBounceTime?: number;
      bodyId?: number;
      terraformingStage?: 'blue_shift' | 'awaiting_ship' | 'greening';
      terraformBlueProgress?: number; // 0 to 1 over 30 seconds (scaled by terraformStageScale)
      terraformGreenProgress?: number; // 0 to 1 over 60 seconds (scaled by terraformStageScale)
      terraformStageScale?: number;
      terraformFinalEarthSize?: number;
      terraformBlueBoost?: number;
      isCoolingToEarth?: boolean;
      coolToEarthProgress?: number; // 0 to 1 when cooled by an Ice Planet back into a normal Earth
      shieldTimerMs?: number;
      propellerTimerMs?: number;
      propellerAngle?: number;
      isLivingEarth?: boolean;
      hasSlimRing?: boolean;
      slimRingRemainingMs?: number; // 2 minutes (120,000ms)
      moons?: {
        angle: number;
        speed: number;
        distRatio: number;
        size: number;
        hasRing?: boolean;
        isHotRed?: boolean;
        hasWater?: boolean;
        coolTimer?: number;
        moonId?: number;
        ringDust?: RingDustSpec[];
        ringGrazeAngle?: number;
        ringGrazeTimerMs?: number;
      }[];
      isRedWhiteMoon?: boolean;
      isWaterMoon?: boolean;
      isSuperGasGiant?: boolean;
      hasNoRings?: boolean;
      hasLameRings?: boolean;
      hasMoonRing?: boolean;
      isHotRedMoon?: boolean;
      frostLevel?: number;
      frostDust?: { angle: number; distRatio: number; size: number; speed: number }[];
      whiteCraters?: { angle: number; distRatio: number; size: number }[];
      isDwarfStar?: boolean;
      dwarfProgress?: number;
      isSuperMiniBlackHole?: boolean;
      isTidalTearing?: boolean;
      tidalTearProgress?: number; // 0 to 1 over 30s around black hole
      passThroughUntil?: number;
      ringGrazeAngle?: number;
      ringGrazeTimerMs?: number;
      ringScrapeCooldownUntil?: number;
      cometGrazeCooldownUntil?: number;
      ringDust?: RingDustSpec[];
    }

    interface RingDustSpec {
      angle: number;
      radiusRatio: number;
      size: number;
      color: string;
      remainingMs: number;
      speed: number;
    }

    interface NebulaDustParticle {
      normX: number;
      baseRelY: number;
      isCorner?: boolean;
      cornerRelY?: number;
      x: number;
      y: number;
      ox: number;
      oy: number;
      vx: number;
      vy: number;
      lastOutlineBounceTime: number;
      color: string;
      size: number;
      alpha: number;
      driftSpeed: number;
      driftOffset: number;
      eatenProgress: number; // 0 = normal, 1 = swallowed by blackhole
    }

    interface LineRipple {
      x: number;
      y: number;
      radius: number;
      maxRadius: number;
      alpha: number;
      speed: number;
      lineWidth: number;
    }

    interface Spaceship {
      x: number;
      y: number;
      vx: number;
      vy: number;
      angle: number;
      exhaust: { x: number; y: number; alpha: number; size: number }[];
      alpha: number;
      isHeld?: boolean;
      isTerraformShip?: boolean;
      targetPlanetId?: number;
      isReturning?: boolean;
      ageMs?: number;
      microNukeCooldownMs?: number;
    }

    interface PendingReturnShip {
      targetPlanetId: number;
      remainingMs: number;
      exitAngle: number;
    }

    interface SpaceNuke {
      x: number;
      y: number;
      vx: number;
      vy: number;
      angle: number;
      targetComet: Comet;
      trail: { x: number; y: number; alpha: number; size: number }[];
      ageMs: number;
      isMassive?: boolean;
      isSmallNuke?: boolean;
      nukeMode?: 'destroy' | 'deflect_red' | 'moon_debris' | 'ice_dust';
      targetMoonId?: number;
      sourceBody?: Comet;
      sourceShip?: Spaceship;
    }

    interface IceDustParticle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      alpha: number;
      color: string;
      targetBody: Comet;
      ageMs: number;
    }

    interface LaserBeam {
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      alpha: number;
      width: number;
      color: string;
    }

    interface BreakupDebris {
      x: number;
      y: number;
      vx: number;
      vy: number;
      alpha: number;
      size: number;
      color: string;
    }

    interface Ripple {
      x: number;
      y: number;
      radius: number;
      maxRadius: number;
      alpha: number;
      speed: number;
      lineWidth: number;
      color: string;
    }

    interface Spark {
      x: number;
      y: number;
      vx: number;
      vy: number;
      alpha: number;
      size: number;
      color: string;
    }

    interface TrailPoint {
      x: number;
      y: number;
      createdAt: number;
      size: number;
      maxAlpha: number;
      strokeId: number;
    }

    interface BirthAura {
      x: number;
      y: number;
      radius: number;
      alpha: number;
    }

    const comets: Comet[] = [];
    const spaceships: Spaceship[] = [];
    const spaceNukes: SpaceNuke[] = [];
    const iceDustParticles: IceDustParticle[] = [];
    const laserBeams: LaserBeam[] = [];
    const pendingReturnShips: PendingReturnShip[] = [];
    let nextCelestialId = 1;
    const breakupDebris: BreakupDebris[] = [];
    const ripples: Ripple[] = [];
    const lineRipples: LineRipple[] = [];
    const sparks: Spark[] = [];
    const trail: TrailPoint[] = [];
    const birthAuras: BirthAura[] = [];

    const spawnRingDustFromComet = (
      dustList: RingDustSpec[],
      hitAngle: number,
      cometColor: string,
      accentColor?: string
    ) => {
      const count = 4;
      for (let d = 0; d < count; d++) {
        dustList.push({
          angle: hitAngle + (Math.random() - 0.5) * 0.34,
          radiusRatio: 0.84 + Math.random() * 0.24,
          size: 0.9 + Math.random() * 0.65,
          color: d === 0 ? '#ffffff' : d % 2 === 1 ? cometColor : accentColor || '#e2e8f0',
          remainingMs: 120000,
          speed: 0.016 + Math.random() * 0.018,
        });
      }
      if (dustList.length > 64) {
        dustList.splice(0, dustList.length - 64);
      }
    };

    const recycleOrRemoveComet = (idx: number, arr: Comet[], baseCount: number, maxDim: number) => {
      const tgt = arr[idx];
      if (!tgt) return;
      if (tgt.isPermanent || tgt.isHyperFast || tgt.specialType || arr.length > baseCount) {
        arr.splice(idx, 1);
      } else {
        tgt.radius = maxDim;
        tgt.originalRadius = maxDim;
        tgt.angle = Math.random() * Math.PI * 2;
        tgt.size = tgt.originalSize;
        tgt.alpha = Math.random() * 0.5 + 0.25;
        tgt.speed = 0.002 + Math.random() * 0.003;
        tgt.perturbX = 0;
        tgt.perturbY = 0;
        tgt.isFlinging = false;
        tgt.flingVx = 0;
        tgt.flingVy = 0;
        tgt.isBreakingApart = false;
        tgt.destructionProgress = 0;
      }
    };

    // Concave Nebula Dust Particles (~420 tiny colorful particles along bottom concave curve & fully filling bottom corners)
    const NEBULA_DUST_COLORS = ['#00f2fe', '#38bdf8', '#c084fc', '#e879f9', '#ec4899', '#f472b6', '#ffffff', '#a855f7'];
    const nebulaDustParticles: NebulaDustParticle[] = [];
    for (let i = 0; i < 420; i++) {
      let normX = Math.random();
      let baseRelY = (Math.random() - 0.15) * 52;
      let isCorner = false;
      let cornerRelY = 0;

      // Ensure bottom 2 corners are richly populated and fully filled down to the very edges
      if (i < 110) {
        // Bottom-left corner fill
        normX = Math.random() * 0.32;
        isCorner = true;
        cornerRelY = Math.random(); // 0 to 1 down from curve to absolute bottom
      } else if (i < 220) {
        // Bottom-right corner fill
        normX = 0.68 + Math.random() * 0.32;
        isCorner = true;
        cornerRelY = Math.random(); // 0 to 1 down from curve to absolute bottom
      }

      nebulaDustParticles.push({
        normX,
        baseRelY,
        isCorner,
        cornerRelY,
        x: 0,
        y: 0,
        ox: 0,
        oy: 0,
        vx: 0,
        vy: 0,
        lastOutlineBounceTime: 0,
        color: NEBULA_DUST_COLORS[Math.floor(Math.random() * NEBULA_DUST_COLORS.length)],
        size: Math.random() * 2.2 + 0.7,
        alpha: Math.random() * 0.7 + 0.28,
        driftSpeed: Math.random() * 0.0012 + 0.0006,
        driftOffset: Math.random() * Math.PI * 2,
        eatenProgress: 0,
      });
    }

    // Hold-to-stop & fling manipulation state
    let holdCandidate: Comet | null = null;
    let holdCandidateShip: Spaceship | null = null;
    let holdCandidateStartTime = 0;
    let holdPointerStartPos = { x: 0, y: 0 };
    let heldBody: Comet | null = null;
    let heldSpaceship: Spaceship | null = null;
    let recentSwipeVx = 0;
    let recentSwipeVy = 0;

    // Color palette variations for clicks & sparks
    const CYAN_PALETTE = ['#00f2fe', '#38bdf8', '#67e8f9', '#a5f3fc', '#e0ffff'];

    // Initialize base population of comets (slightly increased normal comet count)
    const initialCometCount = 98;
    for (let i = 0; i < initialCometCount; i++) {
      const initSize = Math.random() * 2 + 0.6;
      comets.push({
        angle: Math.random() * Math.PI * 2,
        radius: Math.random() * Math.max(width, height) * 0.5 + 20,
        originalRadius: Math.random() * Math.max(width, height) * 0.5 + 20,
        speed: 0.002 + Math.random() * 0.003,
        size: initSize,
        originalSize: initSize,
        alpha: Math.random() * 0.5 + 0.25,
        perturbX: 0,
        perturbY: 0,
        isBreakingApart: false,
        destructionProgress: 0,
        color: CYAN_PALETTE[Math.floor(Math.random() * CYAN_PALETTE.length)],
      });
    }

    let vortexRotation = 0;
    let blackHoleRotation = 0;

    const refreshHudBoundsIfNeeded = () => {
      if (!hudBoundsDirtyRef.current) return;
      hudBoundsDirtyRef.current = false;

      const lineRect = bounceLineRef.current ? bounceLineRef.current.getBoundingClientRect() : null;
      const scRect = soundCloudSectionRef.current ? soundCloudSectionRef.current.getBoundingClientRect() : null;
      const colRect = musicBarColRef.current ? musicBarColRef.current.getBoundingClientRect() : null;

      const outlineRects: { left: number; right: number; top: number; bottom: number }[] = [];
      if (musicBarPillRef.current) {
        const r = musicBarPillRef.current.getBoundingClientRect();
        outlineRects.push({ left: r.left, right: r.right, top: r.top, bottom: r.bottom });
      }
      if (trackNavRef.current) {
        const r = trackNavRef.current.getBoundingClientRect();
        outlineRects.push({ left: r.left, right: r.right, top: r.top, bottom: r.bottom });
      }

      cachedHudBoundsRef.current = {
        bounceLine: lineRect
          ? {
              top: lineRect.top,
              left: lineRect.left,
              right: lineRect.right,
              width: lineRect.width,
              height: lineRect.height,
            }
          : null,
        soundCloudTop: scRect ? scRect.top : null,
        outlineRects,
        musicBarColTop: colRect ? colRect.top : null,
      };
    };

    // Anchor Nebula strictly above the futuristic blue Bounce Line & SoundCloud section
    const getPageBottomViewportY = () => {
      refreshHudBoundsIfNeeded();
      const bounds = cachedHudBoundsRef.current;
      if (bounds.bounceLine) {
        return bounds.bounceLine.top - 2;
      }
      if (bounds.soundCloudTop !== null) {
        return bounds.soundCloudTop - 2;
      }
      const scrollH = Math.max(
        document.documentElement.scrollHeight || 0,
        document.body.scrollHeight || 0,
        height
      );
      return scrollH - window.scrollY;
    };

    const triggerLineBounce = (hitX: number, lineY: number, entitySize: number) => {
      const clampedSize = Math.max(0.8, Math.min(22, entitySize || 2));
      lineRipples.push({
        x: hitX,
        y: lineY,
        radius: 2,
        maxRadius: Math.max(16, Math.min(130, 12 + clampedSize * 5.4)),
        alpha: Math.min(0.98, 0.55 + clampedSize * 0.028),
        speed: Math.max(1.8, Math.min(5.2, 1.6 + clampedSize * 0.18)),
        lineWidth: Math.max(1.2, Math.min(3.6, 1.0 + clampedSize * 0.16)),
      });
      if (lineRipples.length > 48) {
        lineRipples.shift();
      }
      playSpringBounceSound(sfxVolumeRef.current, clampedSize, false);
    };

    const triggerOutlineBounce = (ptSize: number) => {
      playSpringBounceSound(sfxVolumeRef.current, ptSize, true);
    };

    let prevNebulaBottomY = getPageBottomViewportY();
    let smoothNebulaAnchorY = prevNebulaBottomY;
    let smoothNebulaScrollVel = 0;
    let smoothNebulaArchOffset = 0;

    // Concave bottom baseline helper: curves upward at both left and right edges, dipping in the center
    const getConcaveBaseY = (xPos: number, anchorY = getPageBottomViewportY()) => {
      const norm = (xPos - width * 0.5) / (width * 0.5 || 1);
      const archAmp = width < 640 ? 64 : 78;
      return anchorY - 48 - (norm * norm) * (archAmp + smoothNebulaArchOffset);
    };

    const getCometPos = (c: Comet, dynX = lastDynamicCenterX, dynY = lastDynamicCenterY) => {
      if ((c.isHeld || c.isFlinging) && c.flingPosX !== undefined && c.flingPosY !== undefined) {
        return { x: c.flingPosX, y: c.flingPosY };
      }
      if (c.isHyperFast && c.hyperX !== undefined && c.hyperY !== undefined) {
        return { x: c.hyperX, y: c.hyperY };
      }
      return {
        x: dynX + c.perturbX + Math.cos(c.angle + vortexRotation) * c.radius * 1.2,
        y: dynY + c.perturbY + Math.sin(c.angle + vortexRotation) * (c.radius * 0.7),
      };
    };

    const getGasGiantMoonPos = (
      gasBody: Comet,
      gasX: number,
      gasY: number,
      moon: { angle: number; speed: number; distRatio: number; size: number }
    ) => {
      const ringR = gasBody.ringRadius || 27;
      const ringTilt = gasBody.ringTilt || 0.42;
      const localX = Math.cos(moon.angle) * ringR * moon.distRatio;
      const localY = Math.sin(moon.angle) * ringR * ringTilt * moon.distRatio;
      const cosR = Math.cos(-0.35);
      const sinR = Math.sin(-0.35);
      return {
        x: gasX + localX * cosR - localY * sinR,
        y: gasY + localX * sinR + localY * cosR,
      };
    };

    const isInsideVortexCore = (px: number, py: number) => {
      const distFromVortex = Math.hypot(
        (px - lastDynamicCenterX) / 1.2,
        (py - lastDynamicCenterY) / 0.7
      );
      return distFromVortex < Math.max(46, currentTidalR + 8);
    };

    const isInsideNebulaZone = (px: number, py: number) => {
      return py >= getConcaveBaseY(px) - 25;
    };

    const isInsideExcludedZone = (px: number, py: number) => {
      return isInsideVortexCore(px, py) || isInsideNebulaZone(px, py);
    };

    const isUiInteractionActive = () =>
      isGuideOpenRef.current ||
      isDraggingTimeRef.current ||
      activeDotRef.current !== null ||
      isSeekingRef.current;

    const isUiTarget = (target: EventTarget | null) => {
      const el = target as HTMLElement | null;
      return Boolean(
        el &&
          el.closest(
            'button, a, input, [role="button"], [role="slider"], .glass-panel, [data-ui-control="true"]'
          )
      );
    };

    // Multi-Touch Two-Finger Pinch & Trackpad Scaling for Event Horizon
    let currentHorizonScale = 1.0;
    let targetHorizonScale = 1.0;
    let isPinching = false;
    let isMultiTouchActive = false;
    let multiTouchCooldownUntil = 0;
    const activePointerIds = new Set<number>();
    let initialPinchDistance = 0;
    let initialPinchScale = 1.0;

    // Helper to spawn comets on demand (e.g. from holding contact point)
    const spawnCometAtPoint = (px: number, py: number) => {
      const dynamicCenterX = lastDynamicCenterX;
      const dynamicCenterY = lastDynamicCenterY;

      const rx = (px - dynamicCenterX) / 1.2;
      const ry = (py - dynamicCenterY) / 0.7;
      const r = Math.max(15, Math.hypot(rx, ry));
      const ang = Math.atan2(ry, rx) - vortexRotation;

      const newSize = Math.random() * 2.2 + 0.8;
      comets.push({
        angle: ang,
        radius: r,
        originalRadius: r,
        speed: 0.0025 + Math.random() * 0.003,
        size: newSize,
        originalSize: newSize,
        alpha: Math.random() * 0.5 + 0.4,
        perturbX: 0,
        perturbY: 0,
        isBreakingApart: false,
        destructionProgress: 0,
        color: CYAN_PALETTE[Math.floor(Math.random() * CYAN_PALETTE.length)],
        isPermanent: true,
      });

      // Subtle birth aura ring at point of creation
      birthAuras.push({
        x: px,
        y: py,
        radius: 3,
        alpha: 0.85,
      });

      // Synthesized celestial sound effect for comet birth
      playCometSpawnPing(sfxVolumeRef.current);
    };

    // Secret Tap Combo & Hyper-Comet State
    let tapClusterCount = 0;
    let lastTapPoint = { x: 0, y: 0, time: 0 };
    let lastHyperCometSpawn = performance.now();
    let nextHyperCometInterval = 7000 + Math.random() * 6000;
    let centralAuraScaleBonus = 0;
    let centralAuraShakeBonus = 0;

    // Spawns secret celestial bodies (Earth, Sun, Mini Black Hole) from repeated tap combinations
    const spawnSpecialCelestialBody = (type: 'earth' | 'sun' | 'blackhole', px: number, py: number) => {
      const dynamicCenterX = lastDynamicCenterX;
      const dynamicCenterY = lastDynamicCenterY;

      const rx = (px - dynamicCenterX) / 1.2;
      const ry = (py - dynamicCenterY) / 0.7;
      const r = Math.max(30, Math.hypot(rx, ry));
      const ang = Math.atan2(ry, rx) - vortexRotation;

      if (type === 'earth') {
        // Earth: ~1/6th of central vortex/black hole radius (~27px), blue with green, heavier/slower
        comets.push({
          angle: ang,
          radius: r,
          originalRadius: r,
          speed: 0.0011,
          size: 4.8,
          originalSize: 4.8,
          alpha: 1.0,
          perturbX: 0,
          perturbY: 0,
          isBreakingApart: false,
          destructionProgress: 0,
          color: '#0ea5e9',
          isPermanent: true,
          specialType: 'earth',
          mass: 3.2,
          pulseAnim: 1.0,
        });
        playCelestialTierSound('earth', sfxVolumeRef.current);
        ripples.push({
          x: px,
          y: py,
          radius: 4,
          maxRadius: 75,
          alpha: 1.0,
          speed: 3.4,
          lineWidth: 2.2,
          color: '#38bdf8',
        });
        for (let i = 0; i < 8; i++) {
          const a = (Math.PI * 2 * i) / 8;
          sparks.push({
            x: px,
            y: py,
            vx: Math.cos(a) * 2.2,
            vy: Math.sin(a) * 2.2,
            alpha: 1.0,
            size: 1.8,
            color: i % 2 === 0 ? '#22c55e' : '#38bdf8',
          });
        }
      } else if (type === 'sun') {
        // Sun: ~1/4th of central vortex/black hole radius (~27px), white-yellow with orange, even heavier, slight gravity
        comets.push({
          angle: ang,
          radius: r,
          originalRadius: r,
          speed: 0.00065,
          size: 7.2,
          originalSize: 7.2,
          alpha: 1.0,
          perturbX: 0,
          perturbY: 0,
          isBreakingApart: false,
          destructionProgress: 0,
          color: '#fef08a',
          isPermanent: true,
          specialType: 'sun',
          mass: 6.8,
          pulseAnim: 1.0,
        });
        playCelestialTierSound('sun', sfxVolumeRef.current);
        ripples.push({
          x: px,
          y: py,
          radius: 5,
          maxRadius: 110,
          alpha: 1.0,
          speed: 3.8,
          lineWidth: 2.8,
          color: '#fbbf24',
        });
        for (let i = 0; i < 12; i++) {
          const a = (Math.PI * 2 * i) / 12;
          sparks.push({
            x: px,
            y: py,
            vx: Math.cos(a) * 2.6,
            vy: Math.sin(a) * 2.6,
            alpha: 1.0,
            size: 2.2,
            color: i % 2 === 0 ? '#fef08a' : '#ea580c',
          });
        }
      } else if (type === 'blackhole') {
        // Mini Black Hole: compact singularity (~10.2px), violent distortion aura, strong gravitational pull
        comets.push({
          angle: ang,
          radius: r,
          originalRadius: r,
          speed: 0.00035,
          size: 10.2,
          originalSize: 10.2,
          alpha: 1.0,
          perturbX: 0,
          perturbY: 0,
          isBreakingApart: false,
          destructionProgress: 0,
          color: '#000000',
          isPermanent: true,
          specialType: 'blackhole',
          mass: 14.0,
          pulseAnim: 1.0,
          absorptionCount: 1,
        });
        playCelestialTierSound('blackhole', sfxVolumeRef.current);
        ripples.push({
          x: px,
          y: py,
          radius: 6,
          maxRadius: 155,
          alpha: 1.0,
          speed: 4.5,
          lineWidth: 3.2,
          color: '#00f2fe',
        });
        for (let i = 0; i < 16; i++) {
          const a = (Math.PI * 2 * i) / 16;
          sparks.push({
            x: px,
            y: py,
            vx: Math.cos(a) * 3.0,
            vy: Math.sin(a) * 3.0,
            alpha: 1.0,
            size: 2.4,
            color: i % 2 === 0 ? '#00f2fe' : '#ffffff',
          });
        }
      }
    };

    // Shared swipe & move physics processor (mouse/pen via pointermove, touch via 1-finger touchmove)
    const processSwipeMove = (clientX: number, clientY: number) => {
      if (
        isUiInteractionActive() ||
        isPinching ||
        isMultiTouchActive ||
        activePointerIds.size >= 2 ||
        performance.now() < multiTouchCooldownUntil
      ) {
        hasPrevPointer = false;
        return;
      }

      const now = performance.now();
      if (
        now - lastProcessedMoveTime < 3 &&
        Math.hypot(clientX - lastProcessedMoveX, clientY - lastProcessedMoveY) < 1.5
      ) {
        return;
      }
      lastProcessedMoveTime = now;
      lastProcessedMoveX = clientX;
      lastProcessedMoveY = clientY;

      pointerX = clientX;
      pointerY = clientY;

      const halfW = width / 2;
      const halfH = height / 2;
      const normalizedX = (clientX - halfW) / (halfW || 1);
      const normalizedY = (clientY - halfH) / (halfH || 1);
      targetOffsetX = Math.max(-25, Math.min(25, normalizedX * 25));
      targetOffsetY = Math.max(-18, Math.min(18, normalizedY * 18));

      // Seed previous position cleanly on first move / re-entry so we never fire a phantom (0,0) swipe
      if (!hasPrevPointer) {
        prevPointerX = clientX;
        prevPointerY = clientY;
        prevMoveTime = now;
        hasPrevPointer = true;
        return;
      }

      const dt = Math.max(1, now - prevMoveTime);
      const dtForVel = Math.max(4, dt);
      const dx = clientX - prevPointerX;
      const dy = clientY - prevPointerY;
      const dist = Math.hypot(dx, dy);

      if (dt > 140) {
        strokeDistance = 0;
        currentStrokeId++;
        recentSwipeVx = 0;
        recentSwipeVy = 0;
      }
      strokeDistance = Math.min(500, strokeDistance + dist);

      const swipeSpeed = Math.min(45, (dist / dtForVel) * 16); // Normalized pixels per frame (~60fps)
      if (dist >= 1.2) {
        const instVx = Math.max(-28, Math.min(28, (dx / dtForVel) * 16));
        const instVy = Math.max(-28, Math.min(28, (dy / dtForVel) * 16));
        recentSwipeVx = recentSwipeVx * 0.3 + instVx * 0.7;
        recentSwipeVy = recentSwipeVy * 0.3 + instVy * 0.7;
      }

      // If a celestial body is held, it follows the pointer directly and remains in stasis until released
      if (heldBody && heldBody.isHeld) {
        heldBody.isFlinging = false;
        heldBody.flingVx = 0;
        heldBody.flingVy = 0;
        heldBody.flingPosX = pointerX;
        heldBody.flingPosY = pointerY;
        if (heldBody.isHyperFast) {
          heldBody.hyperX = pointerX;
          heldBody.hyperY = pointerY;
          heldBody.hyperVx = 0;
          heldBody.hyperVy = 0;
        }
        const rx = (pointerX - lastDynamicCenterX) / 1.2;
        const ry = (pointerY - lastDynamicCenterY) / 0.7;
        heldBody.radius = Math.max(12, Math.hypot(rx, ry));
        heldBody.angle = Math.atan2(ry, rx) - vortexRotation;
        heldBody.speed = 0;
        heldBody.perturbX = 0;
        heldBody.perturbY = 0;

        prevPointerX = clientX;
        prevPointerY = clientY;
        prevMoveTime = now;
        lastSwipeMoveTime = now;
        return;
      }

      if (heldSpaceship && heldSpaceship.isHeld) {
        heldSpaceship.x = pointerX;
        heldSpaceship.y = pointerY;
        heldSpaceship.vx = 0;
        heldSpaceship.vy = 0;
        if (dist > 1) {
          heldSpaceship.angle = Math.atan2(dy, dx);
        }
        prevPointerX = clientX;
        prevPointerY = clientY;
        prevMoveTime = now;
        lastSwipeMoveTime = now;
        return;
      }

      if (dist > 2) {
        lastSwipeMoveTime = now;

        // Swipes apply to EVERYTHING EXCEPT the Central Vortex in the middle and the Nebula at the bottom
        if (!isInsideExcludedZone(clientX, clientY)) {
          // Smooth continuous swipe trail (higher density & longer buffer for fluid arcs)
          if (now - lastTrailPushTime >= 4 || dist > 3.5) {
            lastTrailPushTime = now;
            trail.push({
              x: clientX,
              y: clientY,
              createdAt: now,
              size: Math.min(3.0, 1.15 + swipeSpeed * 0.065),
              maxAlpha: Math.min(0.48, 0.24 + swipeSpeed * 0.015),
              strokeId: currentStrokeId,
            });
            if (trail.length > 96) {
              trail.shift();
            }
          }

          // Proportional influence area: small swipes affect small localized areas; extreme swipes affect large areas & flip orbits
          const swipeDirX = dx / (dist || 1);
          const swipeDirY = dy / (dist || 1);
          const influenceRadius = Math.max(
            28,
            Math.min(330, 20 + strokeDistance * 0.36 + swipeSpeed * 6.0)
          );
          const isBigExtremeSwipe = strokeDistance > 95 || swipeSpeed > 8.5;
          const swipeStrength = Math.min(
            1.6,
            0.22 + (strokeDistance / 280) * 0.55 + (swipeSpeed / 18) * 0.75
          );

          if (swipeSpeed > 11.5) {
            playSwipeWhoosh(swipeSpeed, sfxVolumeRef.current);
          }

          // 1. Deflect ALL unheld comets, hyper-comets, planets, suns, hawking stars, black holes (both orbiting and flinging)
          for (let i = 0; i < comets.length; i++) {
            const p = comets[i];
            if (p.isHeld) continue;

            const pos = getCometPos(p, lastDynamicCenterX, lastDynamicCenterY);
            const cx = pos.x;
            const cy = pos.y;

            if (isInsideExcludedZone(cx, cy)) continue;

            const cDist = Math.hypot(clientX - cx, clientY - cy);
            if (cDist < influenceRadius) {
              const rawForce = 1 - cDist / influenceRadius;
              const massFactor = p.mass ? 1 / (1 + p.mass * 0.14) : 1.0;
              const force = Math.pow(rawForce, 1.35) * massFactor;

              if (p.isFlinging) {
                p.flingVx = (p.flingVx || 0) + swipeDirX * force * (2.5 + swipeStrength * 4.5);
                p.flingVy = (p.flingVy || 0) + swipeDirY * force * (2.5 + swipeStrength * 4.5);
                continue;
              }

              // Hyper-fast comets use clean 2D Cartesian velocity deflection (zero wonky polar artifacts)
              if (p.isHyperFast) {
                const kick = force * (1.8 + swipeStrength * 4.8);
                p.hyperVx = (p.hyperVx || 0) + swipeDirX * kick;
                p.hyperVy = (p.hyperVy || 0) + swipeDirY * kick;
                continue;
              }

              // Exact elliptical tangent vector matching x = r*1.2*cos(a), y = r*0.7*sin(a)
              const rx = cx - lastDynamicCenterX;
              const ry = cy - lastDynamicCenterY;
              const rawTx = (-ry / 0.7) * 1.2;
              const rawTy = (rx / 1.2) * 0.7;
              const tLen = Math.hypot(rawTx, rawTy) || 1;
              const tx = rawTx / tLen;
              const ty = rawTy / tLen;
              const tangentialDot = swipeDirX * tx + swipeDirY * ty;

              const rDist = Math.hypot(rx, ry) || 1;
              const radialDot = (swipeDirX * rx + swipeDirY * ry) / rDist;

              if (isBigExtremeSwipe) {
                // Bigger, more extreme swipes completely change the direction of the orbits
                if (Math.abs(tangentialDot) > 0.05) {
                  const targetDir = Math.sign(tangentialDot);
                  const baseMag = Math.max(Math.abs(p.speed), 0.0025);
                  const speedBoost =
                    (0.003 + Math.min(0.018, swipeSpeed * 0.00065)) * massFactor * rawForce;
                  p.speed = targetDir * Math.min(0.028, baseMag * 0.8 + speedBoost);
                } else {
                  p.speed = -(p.speed || 0.004 * massFactor);
                }

                const flingForce = force * Math.min(34, 8 + swipeSpeed * 0.75 * swipeStrength);
                p.perturbX += swipeDirX * flingForce;
                p.perturbY += swipeDirY * flingForce;
                p.radius = Math.max(
                  12,
                  p.radius + radialDot * force * Math.min(42, 10 + swipeSpeed * 0.7 * swipeStrength)
                );
              } else {
                // Small swipes affect only their tight localized area proportionally
                p.perturbX += swipeDirX * force * (4 + swipeStrength * 9);
                p.perturbY += swipeDirY * force * (4 + swipeStrength * 9);
                p.radius = Math.max(12, p.radius + radialDot * force * (3 + swipeStrength * 6));
                p.speed += tangentialDot * force * (0.0005 + swipeStrength * 0.0012);
              }
            }
          }

          // 2. Deflect ALL unheld spaceships
          for (let s = 0; s < spaceships.length; s++) {
            const ship = spaceships[s];
            if (ship.isHeld || isInsideExcludedZone(ship.x, ship.y)) continue;
            const sDist = Math.hypot(clientX - ship.x, clientY - ship.y);
            if (sDist < influenceRadius) {
              const force = Math.pow(1 - sDist / influenceRadius, 1.3);
              ship.vx += swipeDirX * force * (1.4 + swipeStrength * 2.5);
              ship.vy += swipeDirY * force * (1.4 + swipeStrength * 2.5);
              if (Math.hypot(ship.vx, ship.vy) > 0.1) {
                ship.angle = Math.atan2(ship.vy, ship.vx);
              }
            }
          }

          // 3. Deflect breakup debris shards outside excluded zones
          for (let d = 0; d < breakupDebris.length; d++) {
            const deb = breakupDebris[d];
            if (isInsideExcludedZone(deb.x, deb.y)) continue;
            const dDist = Math.hypot(clientX - deb.x, clientY - deb.y);
            if (dDist < influenceRadius) {
              const force = Math.pow(1 - dDist / influenceRadius, 1.3);
              deb.vx += swipeDirX * force * (1.2 + swipeStrength * 2.4);
              deb.vy += swipeDirY * force * (1.2 + swipeStrength * 2.4);
            }
          }

          // 4. Deflect free-floating sparks outside excluded zones
          for (let k = 0; k < sparks.length; k++) {
            const sp = sparks[k];
            if (isInsideExcludedZone(sp.x, sp.y)) continue;
            const spDist = Math.hypot(clientX - sp.x, clientY - sp.y);
            if (spDist < influenceRadius) {
              const force = Math.pow(1 - spDist / influenceRadius, 1.3);
              sp.vx += swipeDirX * force * (1.2 + swipeStrength * 2.4);
              sp.vy += swipeDirY * force * (1.2 + swipeStrength * 2.4);
            }
          }
        }
      }

      prevPointerX = clientX;
      prevPointerY = clientY;
      prevMoveTime = now;
    };

    // POINTER EVENT HANDLERS
    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) {
        return;
      }

      if (
        isUiInteractionActive() ||
        isUiTarget(e.target) ||
        e.ctrlKey ||
        e.metaKey
      ) {
        return;
      }

      // Only track active touch pointers for multi-touch pinch exclusion so mouse/UI ids can never leak
      if (e.pointerType === 'touch') {
        activePointerIds.add(e.pointerId);
      }

      if (
        activePointerIds.size >= 2 ||
        isMultiTouchActive ||
        performance.now() < multiTouchCooldownUntil
      ) {
        if (activePointerIds.size >= 2) {
          isMultiTouchActive = true;
          isPointerDown = false;
          holdCandidate = null;
          holdCandidateShip = null;
          hasPrevPointer = false;
        }
        return;
      }

      const now = performance.now();
      isPointerDown = true;
      holdStartTime = now;
      lastCometSpawnTime = now;
      pointerX = e.clientX;
      pointerY = e.clientY;
      prevPointerX = e.clientX;
      prevPointerY = e.clientY;
      hasPrevPointer = true;
      prevMoveTime = now;
      strokeDistance = 0;
      currentStrokeId++;
      recentSwipeVx = 0;
      recentSwipeVy = 0;

      // Excluded zones: middle Central Vortex & bottom Nebula
      if (isInsideExcludedZone(e.clientX, e.clientY)) {
        holdCandidate = null;
        holdCandidateShip = null;
        return;
      }

      // 1. Check if clicking directly on an existing celestial body or spaceship
      let nearestBody: Comet | null = null;
      let nearestShip: Spaceship | null = null;
      let nearestDist = 9999;

      for (let i = 0; i < comets.length; i++) {
        const c = comets[i];
        const pos = getCometPos(c, lastDynamicCenterX, lastDynamicCenterY);
        const cx = pos.x;
        const cy = pos.y;
        if (isInsideExcludedZone(cx, cy)) continue;
        const d = Math.hypot(e.clientX - cx, e.clientY - cy);

        // Allow grabbing an orbiting Reddish-White Moon directly if clicked right on it
        if (c.specialType === 'gas_giant' && c.moons && c.moons.length > 0) {
          let grabbedMoon = false;
          for (let mIdx = c.moons.length - 1; mIdx >= 0; mIdx--) {
            const moon = c.moons[mIdx];
            const mPos = getGasGiantMoonPos(c, cx, cy, moon);
            if (isInsideExcludedZone(mPos.x, mPos.y)) continue;
            const dMoon = Math.hypot(e.clientX - mPos.x, e.clientY - mPos.y);
            if (dMoon <= 12 && dMoon < d * 0.55) {
              c.moons.splice(mIdx, 1);
              const mRx = (mPos.x - lastDynamicCenterX) / 1.2;
              const mRy = (mPos.y - lastDynamicCenterY) / 0.7;
              const detachedMoon: Comet = {
                angle: Math.atan2(mRy, mRx) - vortexRotation,
                radius: Math.max(12, Math.hypot(mRx, mRy)),
                originalRadius: Math.max(12, Math.hypot(mRx, mRy)),
                speed: c.speed || 0.0016,
                size: moon.size,
                alpha: 1.0,
                originalSize: moon.size,
                perturbX: 0,
                perturbY: 0,
                isBreakingApart: false,
                destructionProgress: 0,
                color: '#fff1f2',
                isPermanent: true,
                specialType: 'earth',
                isRedWhiteMoon: true,
                isWaterMoon: moon.hasWater,
                hasMoonRing: moon.hasRing,
                isHotRedMoon: moon.isHotRed,
                ringDust: moon.ringDust,
                mass: 1.4,
              };
              comets.push(detachedMoon);
              nearestDist = dMoon;
              nearestBody = detachedMoon;
              nearestShip = null;
              grabbedMoon = true;
              break;
            }
          }
          if (grabbedMoon) break;
        }

        const threshold = Math.max(38, (c.size || 3) * 3.6);
        if (d < threshold && d < nearestDist) {
          nearestDist = d;
          nearestBody = c;
          nearestShip = null;
        }
      }

      for (let s = 0; s < spaceships.length; s++) {
        const ship = spaceships[s];
        if (isInsideExcludedZone(ship.x, ship.y)) continue;
        const d = Math.hypot(e.clientX - ship.x, e.clientY - ship.y);
        if (d < 40 && d < nearestDist) {
          nearestDist = d;
          nearestShip = ship;
          nearestBody = null;
        }
      }

      if (nearestBody) {
        holdCandidate = nearestBody;
        holdCandidateShip = null;
        holdCandidateStartTime = now;
        holdPointerStartPos = { x: e.clientX, y: e.clientY };
      } else if (nearestShip) {
        holdCandidateShip = nearestShip;
        holdCandidate = null;
        holdCandidateStartTime = now;
        holdPointerStartPos = { x: e.clientX, y: e.clientY };
      } else {
        holdCandidate = null;
        holdCandidateShip = null;
        heldBody = null;
        heldSpaceship = null;
        // 1 Tap = 1 Comet: Immediately spawn 1 comet at the contact point when clicking open space
        spawnCometAtPoint(e.clientX, e.clientY);
      }

      // Track consecutive taps clustered at around the same point
      const distFromLastTap = Math.hypot(e.clientX - lastTapPoint.x, e.clientY - lastTapPoint.y);
      if (now - lastTapPoint.time < 4500 && distFromLastTap < 70) {
        tapClusterCount++;
      } else {
        tapClusterCount = 1;
      }
      lastTapPoint = { x: e.clientX, y: e.clientY, time: now };

      // Secret Celestial Tiers:
      // 8 taps = Earth (1/6th size)
      // 16 more taps (tap 24) = Sun (1/4th size)
      // 25 more taps (tap 49) = Mini Black Hole (1/2 size)
      if (tapClusterCount === 8) {
        spawnSpecialCelestialBody('earth', e.clientX, e.clientY);
      } else if (tapClusterCount === 24) {
        spawnSpecialCelestialBody('sun', e.clientX, e.clientY);
      } else if (tapClusterCount === 49) {
        spawnSpecialCelestialBody('blackhole', e.clientX, e.clientY);
        tapClusterCount = 0; // Reset sequence to allow new cycles
      }

      // Synthesized celestial sound effect for click
      playClickChime(sfxVolumeRef.current);

      // Procedural Click Variations - Compact, tighter ripple
      const clickColor = CYAN_PALETTE[Math.floor(Math.random() * CYAN_PALETTE.length)];
      const maxR = 38 + Math.random() * 26; // 38px to 64px
      const spd = 2.0 + Math.random() * 1.4;
      const lWidth = 1.0 + Math.random() * 0.6;

      // 1. Click Ripple with refined smaller radius
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        radius: 3,
        maxRadius: maxR,
        alpha: 0.9,
        speed: spd,
        lineWidth: lWidth,
        color: clickColor,
      });

      // 2. Click Micro-Sparks
      const sparkCount = 4 + Math.floor(Math.random() * 5);
      for (let i = 0; i < sparkCount; i++) {
        const ang = (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.5;
        const sparkSpeed = Math.random() * 1.8 + 0.8;
        sparks.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(ang) * sparkSpeed,
          vy: Math.sin(ang) * sparkSpeed,
          alpha: 0.9,
          size: Math.random() * 1.4 + 0.6,
          color: CYAN_PALETTE[Math.floor(Math.random() * CYAN_PALETTE.length)],
        });
      }

      // 3. Gentle rotation momentum impulse
      vortexImpulseSpeed += 0.002 + Math.random() * 0.0015;
    };

    const handlePointerMove = (e: PointerEvent) => {
      // Touch dragging is driven exclusively by handleTouchMove so 1 move never double-fires & doubles speed
      if (e.pointerType === 'touch') return;

      if (
        isUiInteractionActive() ||
        (!heldBody && !heldSpaceship && isUiTarget(e.target)) ||
        e.ctrlKey ||
        e.metaKey ||
        isPinching ||
        isMultiTouchActive ||
        activePointerIds.size >= 2 ||
        performance.now() < multiTouchCooldownUntil
      ) {
        hasPrevPointer = false;
        return;
      }

      // On desktop, swiping and dragging only happen while the primary mouse button is actively held down
      const isPrimaryButtonHeld = (e.buttons & 1) !== 0;
      if (!isPointerDown || !isPrimaryButtonHeld) {
        if (!isPrimaryButtonHeld && isPointerDown) {
          isPointerDown = false;
          releaseHeldItems();
        }
        hasPrevPointer = false;
        strokeDistance = 0;
        recentSwipeVx = 0;
        recentSwipeVy = 0;
        targetOffsetX = 0;
        targetOffsetY = 0;
        return;
      }

      processSwipeMove(e.clientX, e.clientY);
    };

    const releaseHeldItems = () => {
      const now = performance.now();
      const timeSinceLastMove = now - prevMoveTime;

      // If user stopped moving for > 75ms before lifting pointer, velocity drops to zero
      if (timeSinceLastMove > 75) {
        recentSwipeVx = 0;
        recentSwipeVy = 0;
      }

      // If a celestial body was held, it ONLY flings depending on the release velocity right before unpressed!
      if (heldBody && heldBody.isHeld) {
        const flingSpeed = Math.hypot(recentSwipeVx, recentSwipeVy);
        if (heldBody.isHyperFast) {
          heldBody.hyperX = pointerX;
          heldBody.hyperY = pointerY;
          heldBody.isFlinging = false;
          if (flingSpeed > 1.2) {
            heldBody.hyperVx = recentSwipeVx * 1.4;
            heldBody.hyperVy = recentSwipeVy * 1.4;
            playCelestialTierSound('fling', sfxVolumeRef.current);
          } else {
            const toCx = lastDynamicCenterX - pointerX;
            const toCy = lastDynamicCenterY - pointerY;
            const d = Math.hypot(toCx, toCy) || 1;
            heldBody.hyperVx = (-toCy / d) * 5.0 + (toCx / d) * 1.2;
            heldBody.hyperVy = (toCx / d) * 5.0 + (toCy / d) * 1.2;
          }
        } else if (flingSpeed > 1.2) {
          heldBody.isFlinging = true;
          heldBody.flingVx = recentSwipeVx * 1.4;
          heldBody.flingVy = recentSwipeVy * 1.4;
          heldBody.flingPosX = pointerX;
          heldBody.flingPosY = pointerY;
          playCelestialTierSound('fling', sfxVolumeRef.current);
        } else {
          // Settles into current position in orbit without flinging
          heldBody.isFlinging = false;
          heldBody.flingVx = 0;
          heldBody.flingVy = 0;
          heldBody.speed = heldBody.specialType ? 0.0008 : 0.0025;
        }
        heldBody.isHeld = false;
        heldBody = null;
      }

      if (heldSpaceship && heldSpaceship.isHeld) {
        const flingSpeed = Math.hypot(recentSwipeVx, recentSwipeVy);
        if (flingSpeed > 1.2) {
          heldSpaceship.vx = recentSwipeVx * 0.9;
          heldSpaceship.vy = recentSwipeVy * 0.9;
          heldSpaceship.angle = Math.atan2(heldSpaceship.vy, heldSpaceship.vx);
          playCelestialTierSound('fling', sfxVolumeRef.current);
        } else {
          heldSpaceship.vx = Math.cos(heldSpaceship.angle) * 2.4;
          heldSpaceship.vy = Math.sin(heldSpaceship.angle) * 2.4;
        }
        heldSpaceship.isHeld = false;
        heldSpaceship = null;
      }

      holdCandidate = null;
      holdCandidateShip = null;
    };

    const handlePointerUp = (e: PointerEvent) => {
      activePointerIds.delete(e.pointerId);
      if (e.pointerType !== 'touch' || activePointerIds.size === 0) {
        isPointerDown = false;
        hasPrevPointer = false;
        targetOffsetX = 0;
        targetOffsetY = 0;
      }
      releaseHeldItems();
    };

    const handlePointerCancel = (e: PointerEvent) => {
      activePointerIds.delete(e.pointerId);
      if (e.pointerType === 'touch') {
        // Native touch-action gestures (scroll / pinch) fire pointercancel while fingers remain active;
        // defer cleanup to handleTouchEnd/touchcancel when touches actually lift.
        return;
      }
      isPointerDown = false;
      hasPrevPointer = false;
      targetOffsetX = 0;
      targetOffsetY = 0;
      if ((heldBody && heldBody.isHeld) || (heldSpaceship && heldSpaceship.isHeld)) {
        releaseHeldItems();
      } else {
        holdCandidate = null;
        holdCandidateShip = null;
      }
    };

    const handlePointerLeave = () => {
      activePointerIds.clear();
      isPointerDown = false;
      hasPrevPointer = false;
      targetOffsetX = 0;
      targetOffsetY = 0;
      if (heldBody) {
        heldBody.isHeld = false;
        heldBody = null;
      }
      if (heldSpaceship) {
        heldSpaceship.isHeld = false;
        heldSpaceship = null;
      }
      holdCandidate = null;
      holdCandidateShip = null;
    };

    const resetAllInputState = () => {
      activePointerIds.clear();
      isMultiTouchActive = false;
      isPinching = false;
      isPointerDown = false;
      hasPrevPointer = false;
      recentSwipeVx = 0;
      recentSwipeVy = 0;
      isDraggingTimeRef.current = false;
      activeDotRef.current = null;
      if (isSeekingRef.current) {
        isSeekingRef.current = false;
        setIsSeeking(false);
      }
      if (heldBody) {
        heldBody.isHeld = false;
        heldBody = null;
      }
      if (heldSpaceship) {
        heldSpaceship.isHeld = false;
        heldSpaceship = null;
      }
      holdCandidate = null;
      holdCandidateShip = null;
    };

    const handleVisibilityReset = () => {
      if (document.hidden) {
        resetAllInputState();
      }
    };

    const isSliderActivelyDragging = () =>
      isDraggingTimeRef.current || activeDotRef.current !== null || isSeekingRef.current;

    const handleTouchStart = (e: TouchEvent) => {
      if (isSliderActivelyDragging()) return;

      if (e.touches.length >= 2) {
        // Allow 2-finger pinch-zoom everywhere (unless slider dragging or guide modal is open)
        if (isGuideOpenRef.current) return;
        isMultiTouchActive = true;
        isPinching = true;
        isPointerDown = false;
        hasPrevPointer = false;
        holdCandidate = null;
        holdCandidateShip = null;
        if (heldBody) {
          heldBody.isHeld = false;
          heldBody = null;
        }
        if (heldSpaceship) {
          heldSpaceship.isHeld = false;
          heldSpaceship = null;
        }
        const t1 = e.touches[0];
        const t2 = e.touches[1];
        initialPinchDistance = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
        initialPinchScale = targetHorizonScale;
        return;
      }

      if (isUiInteractionActive() || isUiTarget(e.target)) return;

      if (e.touches.length === 1) {
        if (!isPinching && performance.now() >= multiTouchCooldownUntil) {
          isMultiTouchActive = false;
          if (activePointerIds.size > 1) {
            activePointerIds.clear();
          }
          const t = e.touches[0];
          pointerX = t.clientX;
          pointerY = t.clientY;
          prevPointerX = t.clientX;
          prevPointerY = t.clientY;
          hasPrevPointer = true;
          prevMoveTime = performance.now();
          strokeDistance = 0;
          currentStrokeId++;
        }
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (isSliderActivelyDragging() || isGuideOpenRef.current) {
        hasPrevPointer = false;
        return;
      }
      if (e.touches.length >= 2) {
        isMultiTouchActive = true;
        hasPrevPointer = false;
        multiTouchCooldownUntil = performance.now() + 180;
        // Prioritize native 2-finger pinch-zoom into comets/planets & zooming out (no e.preventDefault()),
        // while naturally enlarging/shrinking the central black hole alongside the pinch.
        if (!isPinching) {
          isPinching = true;
          const t1 = e.touches[0];
          const t2 = e.touches[1];
          initialPinchDistance = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
          initialPinchScale = targetHorizonScale;
        } else {
          const t1 = e.touches[0];
          const t2 = e.touches[1];
          const currentDist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
          if (initialPinchDistance > 0) {
            const pinchRatio = currentDist / initialPinchDistance;
            targetHorizonScale = Math.max(0.4, Math.min(2.8, initialPinchScale * pinchRatio));
          }
        }
      } else if (e.touches.length === 1) {
        if (!heldBody && !heldSpaceship && isUiTarget(e.target)) {
          hasPrevPointer = false;
          return;
        }
        const t = e.touches[0];
        if (isMultiTouchActive || isPinching || performance.now() < multiTouchCooldownUntil) {
          prevPointerX = t.clientX;
          prevPointerY = t.clientY;
          hasPrevPointer = true;
          prevMoveTime = performance.now();
          return;
        }
        // Prevent browser scroll ONLY while actively dragging a stasis-locked body/spaceship;
        // otherwise let page scroll & zoom fluidly while simultaneously feeding swipe physics & trail!
        if ((heldBody && heldBody.isHeld) || (heldSpaceship && heldSpaceship.isHeld)) {
          if (e.cancelable) {
            e.preventDefault();
          }
        }
        processSwipeMove(t.clientX, t.clientY);
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (e.touches.length < 2) {
        isPinching = false;
        if (isMultiTouchActive) {
          multiTouchCooldownUntil = performance.now() + 140;
        }
      }
      if (e.touches.length === 0) {
        activePointerIds.clear();
        isMultiTouchActive = false;
        isPointerDown = false;
        hasPrevPointer = false;
        releaseHeldItems();
      }
    };

    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        multiTouchCooldownUntil = performance.now() + 180;
        const delta = -e.deltaY * 0.005;
        targetHorizonScale = Math.max(0.4, Math.min(2.8, targetHorizonScale + delta));
      }
    };

    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { capture: true, passive: true });
    window.addEventListener('pointercancel', handlePointerCancel, { capture: true, passive: true });
    window.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    window.addEventListener('blur', resetAllInputState);
    window.addEventListener('contextmenu', resetAllInputState);
    document.addEventListener('visibilitychange', handleVisibilityReset);

    // Touch events (non-passive touchmove only blocks scroll when stasis-holding a body or pinching)
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', handleTouchEnd, { capture: true, passive: true });
    window.addEventListener('touchcancel', handleTouchEnd, { capture: true, passive: true });
    window.addEventListener('wheel', handleWheel, { passive: false });

    // RENDER LOOP
    const drawVortex = () => {
      const now = performance.now();
      const ts = timeScaleRef.current;

      // Hoist exponential decay terms once per frame instead of computing Math.pow inside inner particle loops
      const decay95 = Math.pow(0.95, ts);
      const decay985 = Math.pow(0.985, ts);
      const decay96 = Math.pow(0.96, ts);
      const decay92 = Math.pow(0.92, ts);
      const decay90 = Math.pow(0.90, ts);
      const decay88 = Math.pow(0.88, ts);
      const decay93 = Math.pow(0.93, ts);
      const decay91 = Math.pow(0.91, ts);
      const decay999 = Math.pow(0.999, ts);
      const decay997 = Math.pow(0.997, ts);

      // Cached screen rects for the Blue Bounce Line and bottom HUD outlines (refreshed only on scroll/resize/toggles)
      refreshHudBoundsIfNeeded();
      const hudBounds = cachedHudBoundsRef.current;
      const rawLineRect = hudBounds.bounceLine;
      const activeBounceLine =
        rawLineRect && rawLineRect.width > 10 && rawLineRect.top <= height + 24 && rawLineRect.top >= -24
          ? {
              y: rawLineRect.top + rawLineRect.height * 0.5,
              left: rawLineRect.left,
              right: rawLineRect.right,
            }
          : null;
      const isAtBottomHud = Boolean(rawLineRect && rawLineRect.top <= height + 36);
      const activeOutlineRects = isAtBottomHud ? hudBounds.outlineRects : [];

      // Smooth lerp for pinch event horizon scale
      currentHorizonScale += (targetHorizonScale - currentHorizonScale) * 0.08;
      if (!isPinching) {
        // Elastic spring back to stable equilibrium
        targetHorizonScale += (1.0 - targetHorizonScale) * 0.015;
      }

      // Smooth fluid scroll reveal synced directly in canvas space (no CSS transition lag)
      smoothVortexProgress += (targetVortexProgress - smoothVortexProgress) * 0.28;
      if (Math.abs(targetVortexProgress - smoothVortexProgress) < 0.001) {
        smoothVortexProgress = targetVortexProgress;
      }
      const vortexRevealOffsetY = (1 - smoothVortexProgress) * (height * 0.35);
      const vortexRevealAlpha = 0.15 + smoothVortexProgress * 0.85;

      // Smooth low-pass dampening lerp for cursor parallax and phone gyroscope perspective tilt
      currentOffsetX += (targetOffsetX - currentOffsetX) * 0.04;
      currentOffsetY += (targetOffsetY - currentOffsetY) * 0.04;
      gyroTiltX += (targetGyroTiltX - gyroTiltX) * 0.06;
      gyroTiltY += (targetGyroTiltY - gyroTiltY) * 0.06;

      // Ultra-slow, subtle 7-minute (420,000ms) figure-8 analemma drift for the Vortex & circular event horizon ring
      const analemmaTheta = ((now % 420000) / 420000) * Math.PI * 2;
      const analemmaOffsetX = 4.2 * Math.sin(2 * analemmaTheta) * (1 - 0.18 * Math.sin(analemmaTheta));
      const analemmaOffsetY = 8.0 * Math.sin(analemmaTheta);

      let neededBottomLift = 0;
      if (isAtBottomHud && hudBounds.musicBarColTop !== null) {
        const predictedCenterY = centerY + vortexRevealOffsetY + currentOffsetY + gyroTiltY + analemmaOffsetY;
        const maxSafeCenterY = hudBounds.musicBarColTop - 125;
        if (predictedCenterY > maxSafeCenterY) {
          neededBottomLift = Math.min(height * 0.26, predictedCenterY - maxSafeCenterY);
        }
      }
      smoothBottomVortexLift += (neededBottomLift - smoothBottomVortexLift) * 0.14;
      if (Math.abs(neededBottomLift - smoothBottomVortexLift) < 0.15) {
        smoothBottomVortexLift = neededBottomLift;
      }

      const dynamicCenterX = centerX + currentOffsetX + gyroTiltX + analemmaOffsetX;
      const dynamicCenterY = centerY + vortexRevealOffsetY - smoothBottomVortexLift + currentOffsetY + gyroTiltY + analemmaOffsetY;
      lastDynamicCenterX = dynamicCenterX;
      lastDynamicCenterY = dynamicCenterY;

      // Dynamic rotation with momentum impulse decay, scaled by time scale
      vortexRotation += (0.0015 + vortexImpulseSpeed + gyroTiltX * 0.00004) * ts;
      vortexImpulseSpeed *= decay95;

      // Black hole independent rotation: very slow, counter-direction, scaled by time scale
      blackHoleRotation -= 0.00045 * ts;

      const maxDimension = Math.max(width, height) * 0.5;

      const BASE_EVENT_HORIZON_R = 9;
      const BASE_TIDAL_DISRUPTION_R = 38;

      const EVENT_HORIZON_R = (BASE_EVENT_HORIZON_R + centralAuraScaleBonus * 0.35) * currentHorizonScale;
      const TIDAL_DISRUPTION_R = (BASE_TIDAL_DISRUPTION_R + centralAuraScaleBonus) * currentHorizonScale;
      currentTidalR = TIDAL_DISRUPTION_R;

      // Clear stale hold pointers if a candidate or body was removed before lock completion
      if (holdCandidate && comets.indexOf(holdCandidate) === -1) holdCandidate = null;
      if (holdCandidateShip && spaceships.indexOf(holdCandidateShip) === -1) holdCandidateShip = null;
      if (heldBody && comets.indexOf(heldBody) === -1) {
        heldBody.isHeld = false;
        heldBody = null;
      }
      if (heldSpaceship && spaceships.indexOf(heldSpaceship) === -1) {
        heldSpaceship.isHeld = false;
        heldSpaceship = null;
      }

      // 0.2-Second Hold Detection: If user holds finger/pointer on any celestial body or spaceship for 0.2s, halt motion
      if (isPointerDown && (holdCandidate || holdCandidateShip) && !heldBody && !heldSpaceship) {
        if (now - holdCandidateStartTime >= 200) {
          const moveDist = Math.hypot(pointerX - holdPointerStartPos.x, pointerY - holdPointerStartPos.y);
          if (moveDist < 45) {
            if (holdCandidate) {
              heldBody = holdCandidate;
              heldBody.isHeld = true;
              heldBody.speed = 0;
              heldBody.radialVelocity = 0;
              heldBody.isFlinging = false;
              heldBody.flingVx = 0;
              heldBody.flingVy = 0;
              heldBody.flingPosX = pointerX;
              heldBody.flingPosY = pointerY;
              heldBody.isBreakingApart = false;
              heldBody.destructionProgress = 0;
              if (heldBody.isHyperFast) {
                heldBody.hyperVx = 0;
                heldBody.hyperVy = 0;
              }
            } else if (holdCandidateShip) {
              heldSpaceship = holdCandidateShip;
              heldSpaceship.isHeld = true;
              heldSpaceship.vx = 0;
              heldSpaceship.vy = 0;
              heldSpaceship.x = pointerX;
              heldSpaceship.y = pointerY;
            }
            playCelestialTierSound('holdlock', sfxVolumeRef.current);
            ripples.push({
              x: pointerX,
              y: pointerY,
              radius: 6,
              maxRadius: 65,
              alpha: 0.95,
              speed: 2.8,
              lineWidth: 2.5,
              color: '#00f2fe',
            });
          } else {
            holdCandidate = null;
            holdCandidateShip = null;
          }
        }
      }

      // Ballistic fling physics update scaled by time scale (curved by Central Vortex gravity + Blue Bounce Line reflection)
      for (let i = 0; i < comets.length; i++) {
        const c = comets[i];
        if (c.isFlinging && c.flingPosX !== undefined && c.flingPosY !== undefined) {
          const toCx = dynamicCenterX - c.flingPosX;
          const toCy = dynamicCenterY - c.flingPosY;
          const centerDistSq = toCx * toCx + toCy * toCy;
          const centerDist = Math.sqrt(centerDistSq) || 1;
          const centralPull = (520 * currentHorizonScale) / (centerDistSq + 3200);
          c.flingVx = (c.flingVx || 0) + (toCx / centerDist) * centralPull * ts;
          c.flingVy = (c.flingVy || 0) + (toCy / centerDist) * centralPull * ts;

          c.flingPosX += (c.flingVx || 0) * ts;
          c.flingPosY += (c.flingVy || 0) * ts;
          c.flingVx = (c.flingVx || 0) * decay985;
          c.flingVy = (c.flingVy || 0) * decay985;

          if (activeBounceLine) {
            const bodyR = Math.max(2, c.size || 2);
            if (
              c.flingPosX >= activeBounceLine.left &&
              c.flingPosX <= activeBounceLine.right &&
              c.flingPosY + bodyR >= activeBounceLine.y &&
              c.flingPosY - bodyR <= activeBounceLine.y + 24 &&
              (c.flingVy || 0) > 0
            ) {
              c.flingPosY = activeBounceLine.y - bodyR;
              c.flingVy = -Math.max(1.2, Math.abs(c.flingVy || 0) * 0.92);
              c.flingVx = (c.flingVx || 0) * 0.96;
              c.lastLineBounceTime = now;
              triggerLineBounce(c.flingPosX, activeBounceLine.y, c.size || 2);
            }
          }

          const rx = (c.flingPosX - dynamicCenterX) / 1.2;
          const ry = (c.flingPosY - dynamicCenterY) / 0.7;
          c.radius = Math.max(10, Math.hypot(rx, ry));
          c.angle = Math.atan2(ry, rx) - vortexRotation;

          if (Math.hypot(c.flingVx || 0, c.flingVy || 0) < 0.25) {
            const rawTx = -(ry / 0.7) * 1.2;
            const rawTy = (rx / 1.2) * 0.7;
            const tangDot = (c.flingVx || 0) * rawTx + (c.flingVy || 0) * rawTy;
            const dirSign = Math.abs(tangDot) > 0.0001 ? Math.sign(tangDot) : Math.sign(c.speed || 1) || 1;
            const baseSpeed = c.specialType
              ? c.specialType === 'gas_giant'
                ? 0.00185
                : c.specialType === 'red_planet'
                  ? 0.0022
                  : c.specialType === 'ice_planet'
                    ? 0.0024
                    : 0.001
              : c.isHyperFast
                ? 0.015
                : 0.003;
            c.isFlinging = false;
            c.speed = dirSign * baseSpeed;
            c.perturbX = 0;
            c.perturbY = 0;
          }
        }
      }

      // Uncommon spawn of hyper-fast comets (clean 2D hyperbolic slingshot flyby past central vortex; allow up to 2 active)
      if (now - lastHyperCometSpawn > nextHyperCometInterval) {
        let hyperCometCount = 0;
        for (let hc = 0; hc < comets.length; hc++) {
          if (comets[hc].isHyperFast) {
            hyperCometCount++;
          }
        }
        if (hyperCometCount < 2) {
          lastHyperCometSpawn = now;
          nextHyperCometInterval = 8500 + Math.random() * 9500;

          const enterAng = Math.random() * Math.PI * 2;
          const spawnDist = Math.max(width, height) * 0.72 + 40;
          const hx = dynamicCenterX + Math.cos(enterAng) * spawnDist;
          const hy = dynamicCenterY + Math.sin(enterAng) * spawnDist;

          // Aim toward a clean offset periapsis (68-150px past central vortex) so it curves gracefully without hitting core
          const dirToCenterX = (dynamicCenterX - hx) / spawnDist;
          const dirToCenterY = (dynamicCenterY - hy) / spawnDist;
          const perpX = -dirToCenterY;
          const perpY = dirToCenterX;
          const sideSign = Math.random() > 0.5 ? 1 : -1;
          const missOffset = sideSign * (72 + Math.random() * 78);
          const aimX = dynamicCenterX + perpX * missOffset - hx;
          const aimY = dynamicCenterY + perpY * missOffset - hy;
          const aimDist = Math.hypot(aimX, aimY) || 1;
          const hyperSpeed = 7.2 + Math.random() * 3.0;

          comets.push({
            angle: enterAng - vortexRotation,
            radius: spawnDist,
            originalRadius: spawnDist,
            speed: 0,
            size: 2.5,
            originalSize: 2.5,
            alpha: 0.95,
            perturbX: 0,
            perturbY: 0,
            isBreakingApart: false,
            destructionProgress: 0,
            color: '#e0ffff',
            isPermanent: true,
            isHyperFast: true,
            hyperX: hx,
            hyperY: hy,
            hyperVx: (aimX / aimDist) * hyperSpeed,
            hyperVy: (aimY / aimDist) * hyperSpeed,
            hyperHistory: [{ x: hx, y: hy }],
          });
          playCelestialTierSound('hyper', sfxVolumeRef.current);
        }
      }

      // Gravitational Pull from Gas Giant (~44px), Sun (~48px), Hawking Star (~62px), and Mini Black Hole (~90px)
      for (let j = 0; j < comets.length; j++) {
        const source = comets[j];
        if (!source || !source.specialType || source.isHeld) continue;

        const srcPos = getCometPos(source, dynamicCenterX, dynamicCenterY);
        const sx = srcPos.x;
        const sy = srcPos.y;

        if (source.specialType === 'gas_giant') {
          const pullRadius = 44;
          for (let k = 0; k < comets.length; k++) {
            if (k === j) continue;
            const target = comets[k];
            if (target.isHeld) continue;
            if (target.specialType && target.specialType !== 'earth' && target.specialType !== 'red_planet' && target.specialType !== 'ice_planet') continue;
            const tgtPos = getCometPos(target, dynamicCenterX, dynamicCenterY);
            const tx = tgtPos.x;
            const ty = tgtPos.y;
            const d = Math.hypot(sx - tx, sy - ty);
            if (d < pullRadius && d > 2) {
              const pull = ((pullRadius - d) / pullRadius) * (target.specialType ? 0.28 : 0.48) * ts;
              if (target.isHyperFast) {
                target.hyperVx = (target.hyperVx || 0) + ((sx - tx) / d) * pull * 0.2;
                target.hyperVy = (target.hyperVy || 0) + ((sy - ty) / d) * pull * 0.2;
              } else if (target.isFlinging) {
                target.flingVx = (target.flingVx || 0) + ((sx - tx) / d) * pull * 0.32;
                target.flingVy = (target.flingVy || 0) + ((sy - ty) / d) * pull * 0.32;
              } else {
                target.perturbX += ((sx - tx) / d) * pull;
                target.perturbY += ((sy - ty) / d) * pull;
              }
            }
          }
        } else if (source.specialType === 'sun' || source.specialType === 'hawking_star') {
          const isHawk = source.specialType === 'hawking_star';
          const pullRadius = isHawk ? 62 : 48;
          for (let k = 0; k < comets.length; k++) {
            if (k === j) continue;
            const target = comets[k];
            if (target.specialType === 'blackhole' || target.specialType === 'hawking_star' || target.isHeld) continue;
            if (!isHawk && target.specialType === 'sun') continue;
            const tgtPos = getCometPos(target, dynamicCenterX, dynamicCenterY);
            const tx = tgtPos.x;
            const ty = tgtPos.y;
            const d = Math.hypot(sx - tx, sy - ty);
            if (d < pullRadius && d > 2) {
              const pull = ((pullRadius - d) / pullRadius) * (isHawk ? 0.95 : 0.7) * ts;
              if (target.isHyperFast) {
                target.hyperVx = (target.hyperVx || 0) + ((sx - tx) / d) * pull * 0.25;
                target.hyperVy = (target.hyperVy || 0) + ((sy - ty) / d) * pull * 0.25;
              } else if (target.isFlinging) {
                target.flingVx = (target.flingVx || 0) + ((sx - tx) / d) * pull * 0.42;
                target.flingVy = (target.flingVy || 0) + ((sy - ty) / d) * pull * 0.42;
              } else {
                target.perturbX += ((sx - tx) / d) * pull;
                target.perturbY += ((sy - ty) / d) * pull;
              }
            }
          }
        } else if (source.specialType === 'blackhole') {
          for (let k = 0; k < comets.length; k++) {
            if (k === j) continue;
            const target = comets[k];
            if (target.isHeld) continue;
            const tgtPos = getCometPos(target, dynamicCenterX, dynamicCenterY);
            const tx = tgtPos.x;
            const ty = tgtPos.y;
            const d = Math.hypot(sx - tx, sy - ty);
            if (d < 90 && d > 2) {
              const pull = ((90 - d) / 90) * (target.specialType ? 0.9 : 1.7) * ts;
              if (target.isHyperFast) {
                target.hyperVx = (target.hyperVx || 0) + ((sx - tx) / d) * pull * 0.35;
                target.hyperVy = (target.hyperVy || 0) + ((sy - ty) / d) * pull * 0.35;
              } else if (target.isFlinging) {
                target.flingVx = (target.flingVx || 0) + ((sx - tx) / d) * pull * 0.55;
                target.flingVy = (target.flingVy || 0) + ((sy - ty) / d) * pull * 0.55;
              } else {
                target.perturbX += ((sx - tx) / d) * pull;
                target.perturbY += ((sy - ty) / d) * pull;
              }
            }
          }
        }
      }

      // Large Living Earth Pre-Collision Defense:
      // - Vs. Regular Earth: fires a massive nuclear missile to destroy it before impact
      // - Vs. Another Large Living Earth: both activate protective shields & alter gravitational trajectories
      // - Vs. Red Planet: shoots a few deflector nukes to alter Red Planet's trajectory & keep self safe
      // - Vs. Gas Giant: lasers straight through the middle so Living Earth passes right through
      // - Vs. Super Gas Giant: passes straight through, acquires lame rings, & nukes any colliding moon into ring-enlarging debris
      for (let leIdx = comets.length - 1; leIdx >= 0; leIdx--) {
        const living = comets[leIdx];
        if (!living || living.specialType !== 'earth' || !living.isLivingEarth || living.isHeld) continue;
        const lPos = getCometPos(living, dynamicCenterX, dynamicCenterY);

        for (let reIdx = comets.length - 1; reIdx >= 0; reIdx--) {
          if (reIdx === leIdx) continue;
          const other = comets[reIdx];
          if (!other || other.isHeld) continue;

          if (other.specialType === 'earth') {
            if (other.isLivingEarth) {
              if (reIdx < leIdx) continue;
              const oPos = getCometPos(other, dynamicCenterX, dynamicCenterY);
              const dx = lPos.x - oPos.x;
              const dy = lPos.y - oPos.y;
              const dLiving = Math.hypot(dx, dy);
              if (dLiving <= 78) {
                const wasShielded = (living.shieldTimerMs || 0) > 200 || (other.shieldTimerMs || 0) > 200;
                living.shieldTimerMs = 1200;
                other.shieldTimerMs = 1200;

                const safeD = dLiving || 1;
                const nx = dx / safeD;
                const ny = dy / safeD;
                const txSide = -ny;
                const tySide = nx;
                const strength = ((78 - dLiving) / 78) * 1.45 + 0.35;

                if (living.isFlinging) {
                  living.flingVx = (living.flingVx || 0) + (nx * 1.3 + txSide * 1.1) * strength * ts;
                  living.flingVy = (living.flingVy || 0) + (ny * 1.3 + tySide * 1.1) * strength * ts;
                } else {
                  const lRx = lPos.x - dynamicCenterX;
                  const lRy = lPos.y - dynamicCenterY;
                  const radSign = (lRx * nx + lRy * ny) >= 0 ? 1 : -1;
                  living.radius = Math.max(TIDAL_DISRUPTION_R + 14, living.radius + radSign * 0.9 * strength * ts);
                  living.perturbX += (nx * 1.6 + txSide * 1.4) * strength * ts;
                  living.perturbY += (ny * 1.6 + tySide * 1.4) * strength * ts;
                  living.angle += 0.004 * strength * ts;
                }

                if (other.isFlinging) {
                  other.flingVx = (other.flingVx || 0) - (nx * 1.3 + txSide * 1.1) * strength * ts;
                  other.flingVy = (other.flingVy || 0) - (ny * 1.3 + tySide * 1.1) * strength * ts;
                } else {
                  const oRx = oPos.x - dynamicCenterX;
                  const oRy = oPos.y - dynamicCenterY;
                  const oRadSign = (oRx * (-nx) + oRy * (-ny)) >= 0 ? 1 : -1;
                  other.radius = Math.max(TIDAL_DISRUPTION_R + 14, other.radius + oRadSign * 0.9 * strength * ts);
                  other.perturbX -= (nx * 1.6 + txSide * 1.4) * strength * ts;
                  other.perturbY -= (ny * 1.6 + tySide * 1.4) * strength * ts;
                  other.angle -= 0.004 * strength * ts;
                }

                if (!wasShielded) {
                  playCelestialTierSound('holdlock', sfxVolumeRef.current);
                  ripples.push(
                    { x: lPos.x, y: lPos.y, radius: living.size + 2, maxRadius: 56, alpha: 0.85, speed: 3.2, lineWidth: 1.8, color: '#67e8f9' },
                    { x: oPos.x, y: oPos.y, radius: other.size + 2, maxRadius: 56, alpha: 0.85, speed: 3.2, lineWidth: 1.8, color: '#67e8f9' }
                  );
                }
              }
              continue;
            }

            if (spaceNukes.some((n) => n.targetComet === other && n.nukeMode !== 'deflect_red' && n.nukeMode !== 'moon_debris')) continue;
            const oPos = getCometPos(other, dynamicCenterX, dynamicCenterY);
            const dEarth = Math.hypot(oPos.x - lPos.x, oPos.y - lPos.y);
            if (dEarth <= 78) {
              const launchAng = Math.atan2(oPos.y - lPos.y, oPos.x - lPos.x);
              const launchSpd = 15.0;
              const spawnX = lPos.x + Math.cos(launchAng) * (living.size + 4);
              const spawnY = lPos.y + Math.sin(launchAng) * (living.size + 4);
              spaceNukes.push({
                x: spawnX,
                y: spawnY,
                vx: Math.cos(launchAng) * launchSpd,
                vy: Math.sin(launchAng) * launchSpd,
                angle: launchAng,
                targetComet: other,
                trail: [],
                ageMs: 0,
                isMassive: true,
                nukeMode: 'destroy',
                sourceBody: living,
              });
              playCelestialTierSound('fling', sfxVolumeRef.current);
              ripples.push({
                x: spawnX,
                y: spawnY,
                radius: 3,
                maxRadius: 42,
                alpha: 0.95,
                speed: 3.8,
                lineWidth: 2.2,
                color: '#ef4444',
              });
              for (let sp = 0; sp < 10; sp++) {
                const ang = launchAng + Math.PI + (Math.random() - 0.5) * 1.0;
                sparks.push({
                  x: spawnX,
                  y: spawnY,
                  vx: Math.cos(ang) * (Math.random() * 2.4 + 0.8),
                  vy: Math.sin(ang) * (Math.random() * 2.4 + 0.8),
                  alpha: 0.95,
                  size: 1.7,
                  color: sp % 2 === 0 ? '#fbbf24' : '#ef4444',
                });
              }
            }
          } else if (other.specialType === 'red_planet') {
            if (other.passThroughUntil && now < other.passThroughUntil) continue;
            if (spaceNukes.some((n) => n.targetComet === other && n.nukeMode === 'deflect_red')) continue;
            const oPos = getCometPos(other, dynamicCenterX, dynamicCenterY);
            const dRed = Math.hypot(oPos.x - lPos.x, oPos.y - lPos.y);
            if (dRed <= 86) {
              living.shieldTimerMs = Math.max(living.shieldTimerMs || 0, 950);
              const baseAng = Math.atan2(oPos.y - lPos.y, oPos.x - lPos.x);
              const spreadOffsets = [-0.18, 0, 0.18];
              for (let kN = 0; kN < spreadOffsets.length; kN++) {
                const nAng = baseAng + spreadOffsets[kN];
                const launchSpd = 14.5 + kN * 0.5;
                const spawnX = lPos.x + Math.cos(nAng) * (living.size + 4);
                const spawnY = lPos.y + Math.sin(nAng) * (living.size + 4);
                spaceNukes.push({
                  x: spawnX,
                  y: spawnY,
                  vx: Math.cos(nAng) * launchSpd,
                  vy: Math.sin(nAng) * launchSpd,
                  angle: nAng,
                  targetComet: other,
                  trail: [],
                  ageMs: 0,
                  isMassive: false,
                  nukeMode: 'deflect_red',
                  sourceBody: living,
                });
              }
              playCelestialTierSound('fling', sfxVolumeRef.current);
              ripples.push({
                x: lPos.x,
                y: lPos.y,
                radius: living.size + 2,
                maxRadius: 54,
                alpha: 0.9,
                speed: 3.6,
                lineWidth: 2.0,
                color: '#38bdf8',
              });
            }
          } else if (other.specialType === 'gas_giant') {
            const gPos = getCometPos(other, dynamicCenterX, dynamicCenterY);
            // 1. Check any orbiting moons of this Gas Giant / Super Gas Giant approaching Living Earth
            if (other.moons && other.moons.length > 0) {
              for (let mIdx = 0; mIdx < other.moons.length; mIdx++) {
                const mn = other.moons[mIdx];
                if (!mn.moonId) mn.moonId = nextCelestialId++;
                if (spaceNukes.some((n) => n.nukeMode === 'moon_debris' && n.targetComet === other && n.targetMoonId === mn.moonId)) {
                  continue;
                }
                const mPos = getGasGiantMoonPos(other, gPos.x, gPos.y, mn);
                const dMoon = Math.hypot(mPos.x - lPos.x, mPos.y - lPos.y);
                if (dMoon <= 76) {
                  const nAng = Math.atan2(mPos.y - lPos.y, mPos.x - lPos.x);
                  const spawnX = lPos.x + Math.cos(nAng) * (living.size + 4);
                  const spawnY = lPos.y + Math.sin(nAng) * (living.size + 4);
                  spaceNukes.push({
                    x: spawnX,
                    y: spawnY,
                    vx: Math.cos(nAng) * 16.0,
                    vy: Math.sin(nAng) * 16.0,
                    angle: nAng,
                    targetComet: other,
                    targetMoonId: mn.moonId,
                    trail: [],
                    ageMs: 0,
                    isMassive: true,
                    nukeMode: 'moon_debris',
                    sourceBody: living,
                  });
                  playCelestialTierSound('fling', sfxVolumeRef.current);
                }
              }
            }

            const dGas = Math.hypot(gPos.x - lPos.x, gPos.y - lPos.y);
            if (other.isSuperGasGiant) {
              // Super Gas Giant: Living Earth passes right through it & gets lame rings
              if (dGas <= living.size + other.size + 6) {
                if (!living.passThroughUntil || now > living.passThroughUntil) {
                  living.passThroughUntil = now + 1100;
                  living.shieldTimerMs = 1000;
                  living.hasLameRings = true;
                  living.ringTilt = 0.28;
                  living.ringAngle = living.ringAngle || 0;
                  living.pulseAnim = 1.0;
                  other.pulseAnim = 1.0;
                  playCelestialTierSound('gasgiant', sfxVolumeRef.current);
                  ripples.push({
                    x: lPos.x,
                    y: lPos.y,
                    radius: living.size + 2,
                    maxRadius: 86,
                    alpha: 0.9,
                    speed: 3.8,
                    lineWidth: 2.2,
                    color: '#94a3b8',
                  });
                  for (let sp = 0; sp < 14; sp++) {
                    const ang = (Math.PI * 2 * sp) / 14;
                    sparks.push({
                      x: lPos.x,
                      y: lPos.y,
                      vx: Math.cos(ang) * (Math.random() * 2.4 + 0.9),
                      vy: Math.sin(ang) * (Math.random() * 2.4 + 0.9),
                      alpha: 0.9,
                      size: 1.5,
                      color: sp % 2 === 0 ? '#cbd5e1' : '#38bdf8',
                    });
                  }
                }
              }
            } else if (dGas <= living.size + other.size + 32) {
              // Regular Gas Giant: Living Earth lasers straight through its middle & passes right through!
              living.shieldTimerMs = 1100;
              living.pulseAnim = 1.0;
              const cutAng = Math.atan2(gPos.y - lPos.y, gPos.x - lPos.x);
              const beamLen = dGas + other.size * 2.4 + 28;
              laserBeams.push({
                x1: lPos.x + Math.cos(cutAng) * living.size,
                y1: lPos.y + Math.sin(cutAng) * living.size,
                x2: lPos.x + Math.cos(cutAng) * beamLen,
                y2: lPos.y + Math.sin(cutAng) * beamLen,
                alpha: 1.0,
                width: 4.5,
                color: '#00f2fe',
              });

              // Eject any attached moons outward as free Earth-moons
              if (other.moons && other.moons.length > 0) {
                for (let m = 0; m < other.moons.length; m++) {
                  const mn = other.moons[m];
                  const mPos = getGasGiantMoonPos(other, gPos.x, gPos.y, mn);
                  const ejAng = Math.atan2(mPos.y - gPos.y, mPos.x - gPos.x) + (Math.random() - 0.5) * 0.4;
                  const ejSpd = 3.0 + Math.random() * 1.4;
                  const mRx = (mPos.x - dynamicCenterX) / 1.2;
                  const mRy = (mPos.y - dynamicCenterY) / 0.7;
                  comets.push({
                    angle: Math.atan2(mRy, mRx) - vortexRotation,
                    radius: Math.max(12, Math.hypot(mRx, mRy)),
                    originalRadius: Math.max(12, Math.hypot(mRx, mRy)),
                    speed: other.speed || 0.0016,
                    size: mn.size,
                    alpha: 1.0,
                    originalSize: mn.size,
                    perturbX: 0,
                    perturbY: 0,
                    isBreakingApart: false,
                    destructionProgress: 0,
                    color: '#fff1f2',
                    isPermanent: true,
                    specialType: 'earth',
                    isRedWhiteMoon: true,
                    hasMoonRing: mn.hasRing,
                    isHotRedMoon: mn.isHotRed,
                    isWaterMoon: mn.hasWater,
                    ringDust: mn.ringDust,
                    mass: 1.4,
                    isFlinging: true,
                    flingPosX: mPos.x,
                    flingPosY: mPos.y,
                    flingVx: Math.cos(ejAng) * ejSpd,
                    flingVy: Math.sin(ejAng) * ejSpd,
                  });
                }
                other.moons = undefined;
              }

              // Cleave Gas Giant in half with dual perpendicular gas debris bursts
              playCelestialTierSound('supernova', sfxVolumeRef.current);
              ripples.push(
                { x: gPos.x, y: gPos.y, radius: 6, maxRadius: 155, alpha: 1.0, speed: 5.5, lineWidth: 3.4, color: '#00f2fe' },
                { x: gPos.x, y: gPos.y, radius: 8, maxRadius: 120, alpha: 0.92, speed: 4.4, lineWidth: 2.6, color: '#ec4899' }
              );
              const perpAng = cutAng + Math.PI * 0.5;
              for (let sp = 0; sp < 34; sp++) {
                const side = sp % 2 === 0 ? 1 : -1;
                const ang = perpAng + (side < 0 ? Math.PI : 0) + (Math.random() - 0.5) * 0.75;
                const spd = 1.8 + Math.random() * 4.4;
                sparks.push({
                  x: gPos.x,
                  y: gPos.y,
                  vx: Math.cos(ang) * spd,
                  vy: Math.sin(ang) * spd,
                  alpha: 0.98,
                  size: Math.random() * 2.2 + 1.2,
                  color: sp % 3 === 0 ? '#00f2fe' : sp % 3 === 1 ? '#ec4899' : '#fbbf24',
                });
              }
              for (let db = 0; db < 16; db++) {
                const side = db % 2 === 0 ? 1 : -1;
                const ang = perpAng + (side < 0 ? Math.PI : 0) + (Math.random() - 0.5) * 0.45;
                const spd = 2.0 + Math.random() * 3.6;
                breakupDebris.push({
                  x: gPos.x + Math.cos(ang) * 4,
                  y: gPos.y + Math.sin(ang) * 4,
                  vx: Math.cos(ang) * spd,
                  vy: Math.sin(ang) * spd,
                  alpha: 0.96,
                  size: Math.random() * 2.6 + 1.8,
                  color: db % 2 === 0 ? '#d97706' : '#ec4899',
                });
              }

              comets.splice(reIdx, 1);
              if (reIdx < leIdx) leIdx--;
            }
          } else if (other.specialType === 'ice_planet') {
            if (spaceNukes.some((n) => n.targetComet === other && n.nukeMode === 'ice_dust')) continue;
            const oPos = getCometPos(other, dynamicCenterX, dynamicCenterY);
            const dIce = Math.hypot(oPos.x - lPos.x, oPos.y - lPos.y);
            if (dIce <= 88) {
              const launchAng = Math.atan2(oPos.y - lPos.y, oPos.x - lPos.x);
              const launchSpd = 15.5;
              const spawnX = lPos.x + Math.cos(launchAng) * (living.size + 4);
              const spawnY = lPos.y + Math.sin(launchAng) * (living.size + 4);
              spaceNukes.push({
                x: spawnX,
                y: spawnY,
                vx: Math.cos(launchAng) * launchSpd,
                vy: Math.sin(launchAng) * launchSpd,
                angle: launchAng,
                targetComet: other,
                trail: [],
                ageMs: 0,
                isMassive: false,
                nukeMode: 'ice_dust',
                sourceBody: living,
              });
              playCelestialTierSound('fling', sfxVolumeRef.current);
              ripples.push({
                x: spawnX,
                y: spawnY,
                radius: 3,
                maxRadius: 36,
                alpha: 0.92,
                speed: 3.8,
                lineWidth: 1.9,
                color: '#bae6fd',
              });
              for (let sp = 0; sp < 8; sp++) {
                const ang = launchAng + Math.PI + (Math.random() - 0.5) * 0.9;
                sparks.push({
                  x: spawnX,
                  y: spawnY,
                  vx: Math.cos(ang) * (Math.random() * 2.0 + 0.7),
                  vy: Math.sin(ang) * (Math.random() * 2.0 + 0.7),
                  alpha: 0.92,
                  size: 1.5,
                  color: sp % 2 === 0 ? '#bae6fd' : '#fbbf24',
                });
              }
            }
          } else if (!other.specialType && other.isHyperFast) {
            // Living Earth activates its protective shield, launches a fast nuclear interceptor against Hyper-Fast Comets,
            // and lowers the shield once the interceptor destroys it
            const oPos = getCometPos(other, dynamicCenterX, dynamicCenterY);
            const dHyper = Math.hypot(oPos.x - lPos.x, oPos.y - lPos.y);
            if (dHyper <= 215) {
              const wasShielded = (living.shieldTimerMs || 0) > 150;
              living.shieldTimerMs = Math.max(living.shieldTimerMs || 0, 2200);
              if (!wasShielded) {
                playCelestialTierSound('holdlock', sfxVolumeRef.current);
                ripples.push({
                  x: lPos.x,
                  y: lPos.y,
                  radius: living.size + 3,
                  maxRadius: 62,
                  alpha: 0.92,
                  speed: 3.6,
                  lineWidth: 2.0,
                  color: '#67e8f9',
                });
              }
              if (!spaceNukes.some((n) => n.targetComet === other && n.sourceBody === living)) {
                const launchAng = Math.atan2(oPos.y - lPos.y, oPos.x - lPos.x);
                const launchSpd = 29.0;
                const spawnX = lPos.x + Math.cos(launchAng) * (living.size + 5);
                const spawnY = lPos.y + Math.sin(launchAng) * (living.size + 5);
                spaceNukes.push({
                  x: spawnX,
                  y: spawnY,
                  vx: Math.cos(launchAng) * launchSpd,
                  vy: Math.sin(launchAng) * launchSpd,
                  angle: launchAng,
                  targetComet: other,
                  trail: [],
                  ageMs: 0,
                  isMassive: false,
                  nukeMode: 'destroy',
                  sourceBody: living,
                });
                playCelestialTierSound('fling', sfxVolumeRef.current);
                ripples.push({
                  x: spawnX,
                  y: spawnY,
                  radius: 3,
                  maxRadius: 38,
                  alpha: 0.94,
                  speed: 4.2,
                  lineWidth: 2.0,
                  color: '#fbbf24',
                });
                for (let sp = 0; sp < 10; sp++) {
                  const ang = launchAng + Math.PI + (Math.random() - 0.5) * 0.9;
                  sparks.push({
                    x: spawnX,
                    y: spawnY,
                    vx: Math.cos(ang) * (Math.random() * 2.4 + 0.8),
                    vy: Math.sin(ang) * (Math.random() * 2.4 + 0.8),
                    alpha: 0.94,
                    size: 1.5,
                    color: sp % 2 === 0 ? '#fbbf24' : '#00f2fe',
                  });
                }
              }
            }
          } else if (
            other.specialType === 'sun' ||
            other.specialType === 'hawking_star' ||
            other.specialType === 'blackhole'
          ) {
            // Living Earth develops planetary propellers (and opens its shield against Ringed Suns) before collision
            const oPos = getCometPos(other, dynamicCenterX, dynamicCenterY);
            const dx = lPos.x - oPos.x;
            const dy = lPos.y - oPos.y;
            const dHazard = Math.hypot(dx, dy);
            const isRingedSun = other.specialType === 'sun' && Boolean(other.hasRings);
            const otherHazardR = isRingedSun ? Math.max(other.ringRadius || 26, other.size * 2.0) : other.size;
            const avoidDist = living.size + otherHazardR + (other.specialType === 'blackhole' ? 54 : isRingedSun ? 36 : 44);
            if (dHazard <= avoidDist) {
              const safeD = dHazard || 1;
              const nx = dx / safeD;
              const ny = dy / safeD;
              const sideX = -ny;
              const sideY = nx;
              // Choose perpendicular flank aligned with outward/orbital clear path
              const toCenterCross = (lPos.x - dynamicCenterX) * sideX + (lPos.y - dynamicCenterY) * sideY;
              const tangSign = toCenterCross >= 0 ? 1 : -1;
              const rawEscX = nx * 0.72 + sideX * tangSign * 0.69;
              const rawEscY = ny * 0.72 + sideY * tangSign * 0.69;
              const escLen = Math.hypot(rawEscX, rawEscY) || 1;
              const ex = rawEscX / escLen;
              const ey = rawEscY / escLen;

              const wasPropelling = (living.propellerTimerMs || 0) > 150;
              const wasShielded = (living.shieldTimerMs || 0) > 150;
              living.propellerTimerMs = 1500;
              living.propellerAngle = Math.atan2(ey, ex);
              if (isRingedSun) {
                living.shieldTimerMs = Math.max(living.shieldTimerMs || 0, 1200);
              }

              const urgency = ((avoidDist - dHazard) / avoidDist) * 1.65 + 0.55;
              if (living.isFlinging) {
                living.flingVx = (living.flingVx || 0) + ex * urgency * 2.2 * ts;
                living.flingVy = (living.flingVy || 0) + ey * urgency * 2.2 * ts;
              } else {
                const lRx = lPos.x - dynamicCenterX;
                const lRy = lPos.y - dynamicCenterY;
                const radSign = lRx * ex + lRy * ey >= 0 ? 1 : -1;
                living.radius = Math.max(TIDAL_DISRUPTION_R + 14, living.radius + radSign * 1.45 * urgency * ts);
                living.perturbX += ex * urgency * 2.8 * ts;
                living.perturbY += ey * urgency * 2.8 * ts;
                living.angle += tangSign * 0.0075 * urgency * ts;
              }

              if (!wasPropelling || (isRingedSun && !wasShielded)) {
                playCelestialTierSound(isRingedSun ? 'holdlock' : 'spaceship', sfxVolumeRef.current);
                ripples.push({
                  x: lPos.x,
                  y: lPos.y,
                  radius: living.size + 3,
                  maxRadius: 58,
                  alpha: 0.9,
                  speed: 3.4,
                  lineWidth: 1.8,
                  color: isRingedSun ? '#67e8f9' : '#38bdf8',
                });
              }
              if (Math.random() < 0.75) {
                sparks.push({
                  x: lPos.x - ex * (living.size + 4),
                  y: lPos.y - ey * (living.size + 4),
                  vx: -ex * (1.8 + Math.random() * 2.0) + (Math.random() - 0.5) * 0.9,
                  vy: -ey * (1.8 + Math.random() * 2.0) + (Math.random() - 0.5) * 0.9,
                  alpha: 0.92,
                  size: 1.5,
                  color: Math.random() > 0.45 ? '#38bdf8' : '#e0f2fe',
                });
              }
            }
          }
        }
      }

      // Mutual Collision & Absorption between celestial bodies
      for (let j = comets.length - 1; j >= 0; j--) {
        const predator = comets[j];
        if (!predator || (!predator.specialType && !predator.isHyperFast)) continue;

        const predPos = getCometPos(predator, dynamicCenterX, dynamicCenterY);
        const px = predPos.x;
        const py = predPos.y;

        for (let k = comets.length - 1; k >= 0; k--) {
          if (k === j) continue;
          const prey = comets[k];
          if (!prey) continue;

          const preyPos = getCometPos(prey, dynamicCenterX, dynamicCenterY);
          const tx = preyPos.x;
          const ty = preyPos.y;

          const d = Math.hypot(px - tx, py - ty);

          // Ringed Sun plasma rings:
          // - Shreds grazing comets (turning standard comets into 2m glowing ring dust)
          // - Thaws out & dissipates Ice Planets into steam
          // - Living Earth raises its cyan energy shield & deflects safely off the plasma ring
          // - Regular Earth grazing the ring retains its size, turns into a Red Planet, & launches an escaping Spaceship
          // - Detached Moon grazing turns hot red (boiling off any water)
          if (
            predator.specialType === 'sun' &&
            predator.hasRings &&
            !predator.isHeld &&
            !prey.isHeld &&
            (!prey.specialType || prey.specialType === 'earth' || prey.specialType === 'ice_planet')
          ) {
            const ringR = Math.max(predator.ringRadius || 26, predator.size * 2.0);
            if (d <= ringR + prey.size + 4 && d > predator.size + prey.size + 4.5) {
              const cosR = Math.cos(0.35);
              const sinR = Math.sin(0.35);
              const relX = tx - px;
              const relY = ty - py;
              const lx = relX * cosR - relY * sinR;
              const ly = relX * sinR + relY * cosR;
              const rTilt = predator.ringTilt || 0.42;
              const ellipR = Math.hypot(lx, ly / rTilt);
              if (ellipR >= ringR * 0.78 && ellipR <= ringR * 1.14) {
                if (prey.specialType === 'ice_planet') {
                  // Thaw out & dissipate Ice Planet into steam
                  predator.pulseAnim = 1.0;
                  playCelestialTierSound('absorb', sfxVolumeRef.current);
                  ripples.push(
                    { x: tx, y: ty, radius: prey.size, maxRadius: 72, alpha: 0.92, speed: 3.8, lineWidth: 2.2, color: '#bae6fd' },
                    { x: tx, y: ty, radius: prey.size * 0.7, maxRadius: 50, alpha: 0.85, speed: 3.2, lineWidth: 1.6, color: '#fbbf24' }
                  );
                  for (let sp = 0; sp < 18; sp++) {
                    const ang = (Math.PI * 2 * sp) / 18 + (Math.random() - 0.5) * 0.3;
                    sparks.push({
                      x: tx,
                      y: ty,
                      vx: Math.cos(ang) * (Math.random() * 2.6 + 0.9),
                      vy: Math.sin(ang) * (Math.random() * 2.6 + 0.9),
                      alpha: 0.92,
                      size: 1.6,
                      color: sp % 3 === 0 ? '#ffffff' : sp % 3 === 1 ? '#bae6fd' : '#fef08a',
                    });
                  }
                  comets.splice(k, 1);
                  if (k < j) j--;
                  continue;
                }

                if (prey.specialType === 'earth') {
                  if (prey.isLivingEarth) {
                    const wasShielded = (prey.shieldTimerMs || 0) > 150;
                    prey.shieldTimerMs = Math.max(prey.shieldTimerMs || 0, 1200);
                    const safeD = d || 1;
                    const nx = (tx - px) / safeD;
                    const ny = (ty - py) / safeD;
                    if (prey.isFlinging) {
                      prey.flingVx = (prey.flingVx || 0) + nx * 1.4;
                      prey.flingVy = (prey.flingVy || 0) + ny * 1.4;
                    } else {
                      prey.perturbX += nx * 10;
                      prey.perturbY += ny * 10;
                      prey.radius = Math.max(TIDAL_DISRUPTION_R + 14, prey.radius + 5);
                    }
                    if (!wasShielded) {
                      playCelestialTierSound('holdlock', sfxVolumeRef.current);
                      ripples.push({
                        x: tx,
                        y: ty,
                        radius: prey.size + 4,
                        maxRadius: 58,
                        alpha: 0.92,
                        speed: 3.6,
                        lineWidth: 2.0,
                        color: '#67e8f9',
                      });
                    }
                    continue;
                  }
                  if (prey.isRedWhiteMoon) {
                    if (!prey.isHotRedMoon || prey.isWaterMoon) {
                      const wasWater = Boolean(prey.isWaterMoon);
                      prey.isHotRedMoon = true;
                      prey.isWaterMoon = false;
                      prey.pulseAnim = 1.0;
                      playCelestialTierSound(wasWater ? 'absorb' : 'sun', sfxVolumeRef.current);
                      ripples.push({
                        x: tx,
                        y: ty,
                        radius: prey.size + 1,
                        maxRadius: wasWater ? 52 : 42,
                        alpha: 0.9,
                        speed: 3.4,
                        lineWidth: 1.8,
                        color: wasWater ? '#bae6fd' : '#ef4444',
                      });
                      if (wasWater) {
                        for (let st = 0; st < 14; st++) {
                          const ang = -Math.PI * 0.5 + (Math.random() - 0.5) * 2.2;
                          sparks.push({
                            x: tx + (Math.random() - 0.5) * 4,
                            y: ty + (Math.random() - 0.5) * 4,
                            vx: Math.cos(ang) * (0.9 + Math.random() * 1.9),
                            vy: Math.sin(ang) * (1.2 + Math.random() * 2.1) - 0.5,
                            alpha: 0.94,
                            size: 1.45 + Math.random() * 0.9,
                            color: st % 3 === 0 ? '#ffffff' : st % 3 === 1 ? '#e0f2fe' : '#bae6fd',
                          });
                        }
                      }
                    }
                    continue;
                  }

                  // Regular Earth grazing Ringed Sun's plasma ring: retains exact size, becomes Red Planet, & ship escapes!
                  predator.pulseAnim = 1.0;
                  prey.specialType = 'red_planet';
                  prey.isLivingEarth = false;
                  prey.hasSlimRing = false;
                  prey.slimRingRemainingMs = 0;
                  prey.hasLameRings = false;
                  prey.frostLevel = 0;
                  prey.frostDust = undefined;
                  prey.ringDust = undefined;
                  prey.nebulaHoverTimer = 0;
                  prey.originalSize = prey.size;
                  prey.speed = Math.sign(prey.speed || 1) * 0.0022;
                  prey.color = '#ef4444';
                  prey.pulseAnim = 1.0;

                  playCelestialTierSound('redplanet', sfxVolumeRef.current);
                  ripples.push({
                    x: tx,
                    y: ty,
                    radius: prey.size,
                    maxRadius: 96,
                    alpha: 0.95,
                    speed: 3.8,
                    lineWidth: 2.4,
                    color: '#f97316',
                  });
                  for (let sp = 0; sp < 14; sp++) {
                    const ang = (Math.PI * 2 * sp) / 14;
                    sparks.push({
                      x: tx,
                      y: ty,
                      vx: Math.cos(ang) * (Math.random() * 2.8 + 1.0),
                      vy: Math.sin(ang) * (Math.random() * 2.8 + 1.0),
                      alpha: 0.95,
                      size: 1.7,
                      color: sp % 2 === 0 ? '#ef4444' : '#fbbf24',
                    });
                  }

                  const escAng = Math.atan2(ty - py, tx - px) + (Math.random() - 0.5) * 0.45;
                  const shipSpd = 5.2 + Math.random() * 1.4;
                  const launchOffset = prey.size + 9.0;
                  spaceships.push({
                    x: tx + Math.cos(escAng) * launchOffset,
                    y: ty + Math.sin(escAng) * launchOffset,
                    vx: Math.cos(escAng) * shipSpd,
                    vy: Math.sin(escAng) * shipSpd,
                    angle: escAng,
                    alpha: 1.0,
                    exhaust: [],
                    ageMs: 0,
                  });
                  playCelestialTierSound('spaceship', sfxVolumeRef.current);
                  continue;
                }

                if (prey.isHyperFast) {
                  // Hyper-Fast Comets temporarily scrape the Ringed Sun plasma ring they streak through
                  if (!prey.ringScrapeCooldownUntil || now > prey.ringScrapeCooldownUntil) {
                    prey.ringScrapeCooldownUntil = now + 220;
                    predator.ringGrazeAngle = Math.atan2(ly / rTilt, lx);
                    predator.ringGrazeTimerMs = 1550;
                    predator.pulseAnim = 0.85;
                    playCelestialTierSound('hyper', sfxVolumeRef.current);
                    ripples.push({
                      x: tx,
                      y: ty,
                      radius: 3,
                      maxRadius: 46,
                      alpha: 0.9,
                      speed: 4.0,
                      lineWidth: 1.8,
                      color: '#00f2fe',
                    });
                    for (let s = 0; s < 10; s++) {
                      const ang = (Math.PI * 2 * s) / 10 + (Math.random() - 0.5) * 0.35;
                      sparks.push({
                        x: tx,
                        y: ty,
                        vx: Math.cos(ang) * (Math.random() * 2.6 + 0.9),
                        vy: Math.sin(ang) * (Math.random() * 2.6 + 0.9),
                        alpha: 0.94,
                        size: 1.4,
                        color: s % 2 === 0 ? '#00f2fe' : '#fbbf24',
                      });
                    }
                  }
                  continue;
                }

                predator.pulseAnim = 1.0;
                playCelestialTierSound('absorb', sfxVolumeRef.current);
                ripples.push({
                  x: tx,
                  y: ty,
                  radius: 3,
                  maxRadius: 44,
                  alpha: 0.92,
                  speed: 4.2,
                  lineWidth: 2.0,
                  color: '#fbbf24',
                });
                for (let s = 0; s < 10; s++) {
                  const ang = (Math.PI * 2 * s) / 10 + (Math.random() - 0.5) * 0.3;
                  sparks.push({
                    x: tx,
                    y: ty,
                    vx: Math.cos(ang) * (Math.random() * 2.8 + 1.0),
                    vy: Math.sin(ang) * (Math.random() * 2.8 + 1.0),
                    alpha: 0.95,
                    size: 1.5,
                    color: s % 2 === 0 ? '#fef08a' : '#f97316',
                  });
                }
                if (!predator.ringDust) predator.ringDust = [];
                spawnRingDustFromComet(
                  predator.ringDust,
                  Math.atan2(ly / rTilt, lx),
                  prey.color || '#fef08a',
                  '#fbbf24'
                );
                const prevLen = comets.length;
                recycleOrRemoveComet(k, comets, initialCometCount, maxDimension);
                if (comets.length < prevLen && k < j) j--;
                continue;
              }
            }
          }

          // Gas Giant / Super Gas Giant ring-plane grazing:
          // - Standard comets touching rings turn into 2-minute orbiting ring dust
          // - Hyper-Fast comets temporarily scrape the ring sector they streak through
          // - Detached Moon grazing rings acquires a moon ring
          // - Red Planet, another Gas Giant, or Regular Earth grazing slightly scuffs the exact ring part hit
          if (
            predator.specialType === 'gas_giant' &&
            !predator.hasNoRings &&
            !predator.isHeld &&
            !prey.isHeld &&
            (!prey.specialType ||
              (prey.specialType === 'earth' && !prey.isLivingEarth) ||
              prey.specialType === 'red_planet' ||
              prey.specialType === 'gas_giant')
          ) {
            const gRingR = predator.ringRadius || Math.max(27, predator.size * 1.95);
            if (d <= gRingR + prey.size + 4 && d > predator.size + prey.size + 4.5) {
              const cosR = Math.cos(0.35);
              const sinR = Math.sin(0.35);
              const relX = tx - px;
              const relY = ty - py;
              const lx = relX * cosR - relY * sinR;
              const ly = relX * sinR + relY * cosR;
              const rTilt = predator.ringTilt || 0.42;
              const ellipR = Math.hypot(lx, ly / rTilt);
              if (ellipR >= gRingR * 0.74 && ellipR <= gRingR * 1.18) {
                if (!prey.specialType && !prey.isHyperFast) {
                  if (!predator.ringDust) predator.ringDust = [];
                  spawnRingDustFromComet(
                    predator.ringDust,
                    Math.atan2(ly / rTilt, lx),
                    prey.color || '#00f2fe',
                    '#ec4899'
                  );
                  for (let sp = 0; sp < 5; sp++) {
                    const ang = Math.random() * Math.PI * 2;
                    sparks.push({
                      x: tx,
                      y: ty,
                      vx: Math.cos(ang) * (Math.random() * 1.4 + 0.4),
                      vy: Math.sin(ang) * (Math.random() * 1.4 + 0.4),
                      alpha: 0.85,
                      size: 1.15,
                      color: sp % 2 === 0 ? '#f472b6' : prey.color || '#38bdf8',
                    });
                  }
                  const prevLen = comets.length;
                  recycleOrRemoveComet(k, comets, initialCometCount, maxDimension);
                  if (comets.length < prevLen && k < j) j--;
                  continue;
                } else if (!prey.specialType && prey.isHyperFast) {
                  if (!prey.ringScrapeCooldownUntil || now > prey.ringScrapeCooldownUntil) {
                    prey.ringScrapeCooldownUntil = now + 220;
                    predator.ringGrazeAngle = Math.atan2(ly / rTilt, lx);
                    predator.ringGrazeTimerMs = 1600;
                    playCelestialTierSound('hyper', sfxVolumeRef.current);
                    ripples.push({
                      x: tx,
                      y: ty,
                      radius: 3,
                      maxRadius: 38,
                      alpha: 0.84,
                      speed: 3.4,
                      lineWidth: 1.5,
                      color: '#00f2fe',
                    });
                    for (let sp = 0; sp < 8; sp++) {
                      const ang = (Math.PI * 2 * sp) / 8 + (Math.random() - 0.5) * 0.35;
                      sparks.push({
                        x: tx,
                        y: ty,
                        vx: Math.cos(ang) * (Math.random() * 2.2 + 0.7),
                        vy: Math.sin(ang) * (Math.random() * 2.2 + 0.7),
                        alpha: 0.9,
                        size: 1.3,
                        color: sp % 2 === 0 ? '#00f2fe' : '#f472b6',
                      });
                    }
                  }
                  continue;
                } else if (prey.specialType === 'earth' && prey.isRedWhiteMoon) {
                  if (!prey.hasMoonRing) {
                    prey.hasMoonRing = true;
                    prey.ringTilt = 0.38;
                    prey.ringAngle = 0;
                    prey.pulseAnim = 1.0;
                    playCelestialTierSound('dock', sfxVolumeRef.current);
                    ripples.push({
                      x: tx,
                      y: ty,
                      radius: prey.size + 1,
                      maxRadius: 42,
                      alpha: 0.9,
                      speed: 3.2,
                      lineWidth: 1.6,
                      color: '#ec4899',
                    });
                  }
                  continue;
                } else {
                  // Red Planet, another Gas Giant, or Regular Earth slightly grazes the Gas Giant's rings
                  const hitRingAng = Math.atan2(ly / rTilt, lx);
                  const freshGraze =
                    (!predator.ringGrazeTimerMs || predator.ringGrazeTimerMs < 1100) &&
                    (!prey.ringScrapeCooldownUntil || now > prey.ringScrapeCooldownUntil);
                  predator.ringGrazeAngle = hitRingAng;
                  predator.ringGrazeTimerMs = 1600;
                  if (freshGraze) {
                    prey.ringScrapeCooldownUntil = now + 260;
                    playSpringBounceSound(sfxVolumeRef.current, Math.max(3, prey.size * 0.5), false);
                    ripples.push({
                      x: tx,
                      y: ty,
                      radius: 3,
                      maxRadius: 34,
                      alpha: 0.75,
                      speed: 2.8,
                      lineWidth: 1.4,
                      color: prey.specialType === 'earth' ? '#38bdf8' : '#ec4899',
                    });
                    for (let sp = 0; sp < 8; sp++) {
                      const ang = (Math.PI * 2 * sp) / 8 + (Math.random() - 0.5) * 0.35;
                      sparks.push({
                        x: tx,
                        y: ty,
                        vx: Math.cos(ang) * (Math.random() * 1.8 + 0.6),
                        vy: Math.sin(ang) * (Math.random() * 1.8 + 0.6),
                        alpha: 0.88,
                        size: 1.25,
                        color:
                          prey.specialType === 'red_planet' && sp % 3 === 0
                            ? '#f87171'
                            : sp % 2 === 0
                              ? '#ec4899'
                              : '#38bdf8',
                      });
                    }
                  }
                  continue;
                }
              }
            }
          }

          // Earth Slim Ring / Living Earth Lame Rings / Detached Moon Ring:
          // Standard comets turn into 2-minute orbiting ring dust; Hyper-Fast comets temporarily scrape the touched sector
          if (
            predator.specialType === 'earth' &&
            !predator.isHeld &&
            !prey.specialType &&
            !prey.isHeld &&
            ((predator.isRedWhiteMoon && predator.hasMoonRing) ||
              (!predator.isRedWhiteMoon && predator.hasSlimRing) ||
              (predator.isLivingEarth && predator.hasLameRings))
          ) {
            const pRingR = predator.isRedWhiteMoon
              ? predator.size * 1.95
              : predator.isLivingEarth && predator.hasLameRings
                ? predator.size * 1.62
                : predator.size * 1.82;
            const pTilt = predator.isRedWhiteMoon
              ? 0.42
              : predator.isLivingEarth && predator.hasLameRings
                ? 0.28
                : predator.ringTilt || 0.36;
            const rotUndo = predator.isRedWhiteMoon
              ? 0.35
              : predator.isLivingEarth && predator.hasLameRings
                ? -0.24
                : 0.3;
            if (d <= pRingR + prey.size + 3.5 && d > predator.size + prey.size + 1.2) {
              const cosR = Math.cos(rotUndo);
              const sinR = Math.sin(rotUndo);
              const relX = tx - px;
              const relY = ty - py;
              const lx = relX * cosR - relY * sinR;
              const ly = relX * sinR + relY * cosR;
              const ellipR = Math.hypot(lx, ly / pTilt);
              if (ellipR >= pRingR * 0.72 && ellipR <= pRingR * 1.2) {
                if (prey.isHyperFast) {
                  if (!prey.ringScrapeCooldownUntil || now > prey.ringScrapeCooldownUntil) {
                    prey.ringScrapeCooldownUntil = now + 220;
                    predator.ringGrazeAngle = Math.atan2(ly / pTilt, lx);
                    predator.ringGrazeTimerMs = 1500;
                    playCelestialTierSound('hyper', sfxVolumeRef.current);
                    for (let sp = 0; sp < 7; sp++) {
                      const ang = (Math.PI * 2 * sp) / 7 + (Math.random() - 0.5) * 0.35;
                      sparks.push({
                        x: tx,
                        y: ty,
                        vx: Math.cos(ang) * (Math.random() * 2.0 + 0.6),
                        vy: Math.sin(ang) * (Math.random() * 2.0 + 0.6),
                        alpha: 0.9,
                        size: 1.25,
                        color: sp % 2 === 0 ? '#00f2fe' : predator.hasMoonRing ? '#ec4899' : '#bae6fd',
                      });
                    }
                  }
                  continue;
                }
                if (!predator.ringDust) predator.ringDust = [];
                spawnRingDustFromComet(
                  predator.ringDust,
                  Math.atan2(ly / pTilt, lx),
                  prey.color || '#00f2fe',
                  predator.hasMoonRing ? '#ec4899' : '#bae6fd'
                );
                for (let sp = 0; sp < 4; sp++) {
                  const ang = Math.random() * Math.PI * 2;
                  sparks.push({
                    x: tx,
                    y: ty,
                    vx: Math.cos(ang) * (Math.random() * 1.2 + 0.4),
                    vy: Math.sin(ang) * (Math.random() * 1.2 + 0.4),
                    alpha: 0.85,
                    size: 1.1,
                    color: sp % 2 === 0 ? '#e0f2fe' : prey.color || '#38bdf8',
                  });
                }
                const prevLen = comets.length;
                recycleOrRemoveComet(k, comets, initialCometCount, maxDimension);
                if (comets.length < prevLen && k < j) j--;
                continue;
              }
            }
          }

          const collisionDist = predator.size + prey.size + 4.5;
          if (d > collisionDist) continue;
          if (predator.isHeld || prey.isHeld) continue;

          // 0. HYPER-FAST COMET vs. HYPER-FAST COMET -> Forms a small cold Ice Planet!
          if (predator.isHyperFast && !predator.specialType && prey.isHyperFast && !prey.specialType) {
            const collideX = (px + tx) * 0.5;
            const collideY = (py + ty) * 0.5;
            const iRx = (collideX - dynamicCenterX) / 1.2;
            const iRy = (collideY - dynamicCenterY) / 0.7;

            predator.isHyperFast = false;
            predator.hyperX = undefined;
            predator.hyperY = undefined;
            predator.hyperVx = (((predator.hyperVx || 0) + (prey.hyperVx || 0)) * 0.24);
            predator.hyperVy = (((predator.hyperVy || 0) + (prey.hyperVy || 0)) * 0.24);
            predator.hyperHistory = undefined;
            predator.specialType = 'ice_planet';
            predator.isPermanent = true;
            predator.size = 7.4;
            predator.originalSize = 7.4;
            predator.mass = 1.4;
            predator.color = '#bae6fd';
            predator.pulseAnim = 1.0;
            predator.radius = Math.max(TIDAL_DISRUPTION_R + 14, Math.hypot(iRx, iRy));
            predator.originalRadius = predator.radius;
            predator.angle = Math.atan2(iRy, iRx) - vortexRotation;
            predator.speed = 0.0024;
            predator.isFlinging = true;
            predator.flingPosX = collideX;
            predator.flingPosY = collideY;
            predator.flingVx = predator.hyperVx;
            predator.flingVy = predator.hyperVy;
            predator.hyperVx = undefined;
            predator.hyperVy = undefined;

            playCelestialTierSound('hyper', sfxVolumeRef.current);
            ripples.push(
              { x: collideX, y: collideY, radius: 6, maxRadius: 112, alpha: 0.96, speed: 4.2, lineWidth: 2.6, color: '#bae6fd' },
              { x: collideX, y: collideY, radius: 4, maxRadius: 82, alpha: 0.88, speed: 3.4, lineWidth: 2.0, color: '#38bdf8' }
            );
            for (let s = 0; s < 18; s++) {
              const ang = (Math.PI * 2 * s) / 18;
              sparks.push({
                x: collideX,
                y: collideY,
                vx: Math.cos(ang) * (Math.random() * 2.8 + 1.0),
                vy: Math.sin(ang) * (Math.random() * 2.8 + 1.0),
                alpha: 0.95,
                size: 1.6,
                color: s % 3 === 0 ? '#ffffff' : s % 3 === 1 ? '#bae6fd' : '#38bdf8',
              });
            }

            comets.splice(k, 1);
            if (k < j) j--;
            break;
          }

          // 0b. HYPER-FAST COMET vs. STANDARD COMET -> Vaporizes normal comet in an icy cyan burst!
          if (predator.isHyperFast && !predator.specialType) {
            if (prey.specialType || prey.isHyperFast) continue;
            playCelestialTierSound('hyper', sfxVolumeRef.current);
            ripples.push({
              x: tx,
              y: ty,
              radius: 3,
              maxRadius: 48,
              alpha: 0.92,
              speed: 4.5,
              lineWidth: 1.8,
              color: '#00f2fe',
            });
            for (let s = 0; s < 8; s++) {
              const ang = (Math.PI * 2 * s) / 8 + (Math.random() - 0.5) * 0.3;
              sparks.push({
                x: tx,
                y: ty,
                vx: Math.cos(ang) * (Math.random() * 2.8 + 1.1),
                vy: Math.sin(ang) * (Math.random() * 2.8 + 1.1),
                alpha: 0.95,
                size: Math.random() * 1.3 + 1.0,
                color: s % 2 === 0 ? '#e0ffff' : '#00f2fe',
              });
            }
            if (prey.isPermanent || comets.length > initialCometCount) {
              comets.splice(k, 1);
              if (k < j) j--;
            } else {
              prey.radius = maxDimension;
              prey.originalRadius = maxDimension;
              prey.angle = Math.random() * Math.PI * 2;
              prey.size = prey.originalSize;
              prey.alpha = Math.random() * 0.5 + 0.25;
              prey.speed = 0.002 + Math.random() * 0.003;
              prey.perturbX = 0;
              prey.perturbY = 0;
              prey.isBreakingApart = false;
              prey.destructionProgress = 0;
            }
            continue;
          }

          // 1. COLLISION OF 2 HAWKING STARS -> Forms a normal black hole!
          if (predator.specialType === 'hawking_star' && prey.specialType === 'hawking_star') {
            const superX = (px + tx) / 2;
            const superY = (py + ty) / 2;
            predator.specialType = 'blackhole';
            predator.hasYellowDisk = false;
            predator.absorbedSunsForDisk = 0;
            predator.size = 11.2;
            predator.originalSize = 11.2;
            predator.mass = 3.8;
            predator.pulseAnim = 1.0;
            predator.absorptionCount = (predator.absorptionCount || 1) + 1;

            playCelestialTierSound('blackhole', sfxVolumeRef.current);
            ripples.push({
              x: superX,
              y: superY,
              radius: 12,
              maxRadius: 180,
              alpha: 1.0,
              speed: 5.2,
              lineWidth: 3.5,
              color: '#00f2fe',
            });

            for (let s = 0; s < 20; s++) {
              const ang = (Math.PI * 2 * s) / 20;
              sparks.push({
                x: superX,
                y: superY,
                vx: Math.cos(ang) * (Math.random() * 3.5 + 1.5),
                vy: Math.sin(ang) * (Math.random() * 3.5 + 1.5),
                alpha: 0.95,
                size: 2.2,
                color: s % 2 === 0 ? '#00f2fe' : '#ffffff',
              });
            }

            comets.splice(k, 1);
            if (k < j) j--;
            break;
          }

          // 1b. HAWKING STAR + SUN COLLISION -> Hawking Star absorbs the Sun & accelerates collapse!
          if (
            (predator.specialType === 'hawking_star' && prey.specialType === 'sun') ||
            (predator.specialType === 'sun' && prey.specialType === 'hawking_star')
          ) {
            const hawkIsPredator = predator.specialType === 'hawking_star';
            const hawk = hawkIsPredator ? predator : prey;
            const eatenSun = hawkIsPredator ? prey : predator;
            const collideX = (px + tx) / 2;
            const collideY = (py + ty) / 2;

            hawk.absorbedSunsCount = (hawk.absorbedSunsCount || 3) + ((eatenSun.absorbedSunsCount || 0) + 1);
            hawk.size = Math.min(18.5, Math.max(hawk.size * 1.04, 14 + (hawk.absorbedSunsCount - 3) * 0.6));
            hawk.originalSize = hawk.size;
            hawk.mass = (hawk.mass || 3.2) + 0.55;
            hawk.pulseAnim = 1.0;
            hawk.hawkingProgress = Math.min(1.0, (hawk.hawkingProgress || 0) + 0.18);

            for (let s = 0; s < 18; s++) {
              const ang = (Math.PI * 2 * s) / 18;
              sparks.push({
                x: collideX,
                y: collideY,
                vx: Math.cos(ang) * (Math.random() * 3.8 + 1.4),
                vy: Math.sin(ang) * (Math.random() * 3.8 + 1.4),
                alpha: 1.0,
                size: 2.0,
                color: s % 2 === 0 ? '#fbbf24' : '#00f2fe',
              });
            }

            if (hawk.hawkingProgress >= 1.0) {
              hawk.specialType = 'blackhole';
              hawk.hasYellowDisk = (hawk.absorbedSunsCount || 0) >= 5;
              hawk.absorbedSunsForDisk = Math.max(1, (hawk.absorbedSunsCount || 3) - 2);
              hawk.hasViolentHawkingAura = true;
              hawk.size = 10.5;
              hawk.originalSize = 10.5;
              hawk.mass = 3.6;
              playCelestialTierSound('blackhole', sfxVolumeRef.current);
              ripples.push({
                x: collideX,
                y: collideY,
                radius: 10,
                maxRadius: 190,
                alpha: 1.0,
                speed: 5.4,
                lineWidth: 3.6,
                color: hawk.hasYellowDisk ? '#fbbf24' : '#00f2fe',
              });
            } else {
              playCelestialTierSound('sun', sfxVolumeRef.current);
              ripples.push({
                x: collideX,
                y: collideY,
                radius: 10,
                maxRadius: 150,
                alpha: 0.95,
                speed: 4.5,
                lineWidth: 3.0,
                color: '#fbbf24',
              });
            }

            if (hawkIsPredator) {
              comets.splice(k, 1);
              if (k < j) j--;
            } else {
              comets.splice(j, 1);
            }
            break;
          }

          // 1c. BLACK HOLE + HAWKING STAR COLLISION -> Absorbs the internal singularity & solar shell!
          if (
            (predator.specialType === 'blackhole' && prey.specialType === 'hawking_star') ||
            (predator.specialType === 'hawking_star' && prey.specialType === 'blackhole')
          ) {
            const bhIsPredator = predator.specialType === 'blackhole';
            const bh = bhIsPredator ? predator : prey;
            const hawk = bhIsPredator ? prey : predator;
            const collideX = (px + tx) / 2;
            const collideY = (py + ty) / 2;

            bh.absorptionCount = (bh.absorptionCount || 1) + 2;
            bh.absorbedSunsForDisk = (bh.absorbedSunsForDisk || 0) + 1;
            bh.hasViolentHawkingAura = true;
            bh.size = Math.min(32, bh.size + hawk.size * 0.42);
            bh.originalSize = bh.size;
            bh.mass = (bh.mass || 3.4) + (hawk.mass || 3.2);
            bh.pulseAnim = 1.0;

            playCelestialTierSound('blackhole', sfxVolumeRef.current);
            ripples.push(
              {
                x: collideX,
                y: collideY,
                radius: 12,
                maxRadius: 210,
                alpha: 1.0,
                speed: 5.4,
                lineWidth: 3.6,
                color: '#00f2fe',
              },
              {
                x: collideX,
                y: collideY,
                radius: 9,
                maxRadius: 165,
                alpha: 0.92,
                speed: 4.4,
                lineWidth: 2.8,
                color: '#fbbf24',
              }
            );

            for (let s = 0; s < 24; s++) {
              const ang = (Math.PI * 2 * s) / 24;
              sparks.push({
                x: collideX,
                y: collideY,
                vx: Math.cos(ang) * (Math.random() * 3.8 + 1.5),
                vy: Math.sin(ang) * (Math.random() * 3.8 + 1.5),
                alpha: 1.0,
                size: 2.1,
                color: s % 3 === 0 ? '#00f2fe' : s % 3 === 1 ? '#fbbf24' : '#ffffff',
              });
            }

            if (bhIsPredator) {
              comets.splice(k, 1);
              if (k < j) j--;
            } else {
              comets.splice(j, 1);
            }
            break;
          }

          // 2. BLACKHOLE + BLACKHOLE COLLISION -> Merge into even bigger blackhole!
          if (predator.specialType === 'blackhole' && prey.specialType === 'blackhole') {
            const predatorCount = predator.absorptionCount || 1;
            const preyCount = prey.absorptionCount || 1;
            predator.absorptionCount = predatorCount + preyCount;
            predator.size = Math.min(32, predator.size + prey.size * 0.45);
            predator.originalSize = predator.size;
            predator.mass = (predator.mass || 3.0) + (prey.mass || 3.0);
            predator.pulseAnim = 1.0;
            if (prey.hasYellowDisk) predator.hasYellowDisk = true;
            if (prey.hasViolentHawkingAura) predator.hasViolentHawkingAura = true;
            if (prey.absorbedSunsForDisk) {
              predator.absorbedSunsForDisk = (predator.absorbedSunsForDisk || 0) + (prey.absorbedSunsForDisk || 0);
            }

            playCelestialTierSound('blackhole', sfxVolumeRef.current);
            ripples.push({
              x: (px + tx) / 2,
              y: (py + ty) / 2,
              radius: 12,
              maxRadius: Math.min(220, 140 + predator.absorptionCount * 18),
              alpha: 1.0,
              speed: 4.8,
              lineWidth: 3.2,
              color: '#00f2fe',
            });

            for (let s = 0; s < 18; s++) {
              const ang = (Math.PI * 2 * s) / 18;
              sparks.push({
                x: (px + tx) / 2,
                y: (py + ty) / 2,
                vx: Math.cos(ang) * (Math.random() * 3 + 1.5),
                vy: Math.sin(ang) * (Math.random() * 3 + 1.5),
                alpha: 0.95,
                size: 2.0,
                color: '#00f2fe',
              });
            }

            comets.splice(k, 1);
            if (k < j) j--;
            break;
          }

          // 3. SUN + SUN INGESTION & COLLISIONS:
          // - 3-4 Suns eaten -> Forms a "Hawking Star" (star with black hole inside, slowly eaten over 2 minutes)
          // - 5-6 Suns eaten in under 2 minutes -> Forms a black hole with a yellowish disk!
          // - Otherwise -> Big supernova
          if (predator.specialType === 'sun' && prey.specialType === 'sun') {
            const superX = (px + tx) / 2;
            const superY = (py + ty) / 2;
            const nowTime = performance.now();

            if (!predator.firstSunAbsorbedTime) {
              predator.firstSunAbsorbedTime = nowTime;
            }
            const newlyAbsorbed = (prey.absorbedSunsCount || 0) + 1;
            predator.absorbedSunsCount = (predator.absorbedSunsCount || 0) + newlyAbsorbed;
            const timeSinceFirstSun = nowTime - predator.firstSunAbsorbedTime;

            // Check if 5-6 Suns absorbed in under 2 minutes (120,000 ms)
            if (predator.absorbedSunsCount >= 5 && timeSinceFirstSun <= 120000) {
              predator.specialType = 'blackhole';
              predator.hasYellowDisk = true;
              predator.hasRings = false;
              predator.size = 11.2;
              predator.originalSize = 11.2;
              predator.mass = 3.6;
              predator.pulseAnim = 1.0;
              playCelestialTierSound('blackhole', sfxVolumeRef.current);

              ripples.push({
                x: superX,
                y: superY,
                radius: 12,
                maxRadius: 240,
                alpha: 1.0,
                speed: 6.5,
                lineWidth: 4.5,
                color: '#fbbf24',
              });
              for (let s = 0; s < 36; s++) {
                const ang = (Math.PI * 2 * s) / 36;
                sparks.push({
                  x: superX,
                  y: superY,
                  vx: Math.cos(ang) * (Math.random() * 4.5 + 2.0),
                  vy: Math.sin(ang) * (Math.random() * 4.5 + 2.0),
                  alpha: 1.0,
                  size: 2.2,
                  color: s % 2 === 0 ? '#fef08a' : '#f59e0b',
                });
              }

              comets.splice(k, 1);
              if (k < j) j--;
              break;
            }
            // Check if 3-4 Suns eaten -> Forms Hawking Star (sheds any stellar rings)!
            else if (predator.absorbedSunsCount >= 3) {
              predator.specialType = 'hawking_star';
              predator.hawkingProgress = 0;
              predator.hasRings = false;
              predator.size = 14;
              predator.originalSize = 14;
              predator.mass = 3.2;
              predator.pulseAnim = 1.0;
              playCelestialTierSound('blackhole', sfxVolumeRef.current);

              ripples.push({
                x: superX,
                y: superY,
                radius: 12,
                maxRadius: 220,
                alpha: 1.0,
                speed: 5.5,
                lineWidth: 4.0,
                color: '#f59e0b',
              });
              for (let s = 0; s < 30; s++) {
                const ang = (Math.PI * 2 * s) / 30;
                sparks.push({
                  x: superX,
                  y: superY,
                  vx: Math.cos(ang) * (Math.random() * 4.0 + 1.5),
                  vy: Math.sin(ang) * (Math.random() * 4.0 + 1.5),
                  alpha: 1.0,
                  size: 2.0,
                  color: s % 2 === 0 ? '#00f2fe' : '#fbbf24',
                });
              }

              comets.splice(k, 1);
              if (k < j) j--;
              break;
            } else {
              // Standard Sun + Sun Supernova (inherits rings if either Sun carried them!)
              playCelestialTierSound('supernova', sfxVolumeRef.current);

              ripples.push({
                x: superX,
                y: superY,
                radius: 15,
                maxRadius: 280,
                alpha: 1.0,
                speed: 7.0,
                lineWidth: 4.5,
                color: '#ffffff',
              });
              ripples.push({
                x: superX,
                y: superY,
                radius: 10,
                maxRadius: 220,
                alpha: 0.9,
                speed: 5.5,
                lineWidth: 3.5,
                color: '#f59e0b',
              });

              for (let s = 0; s < 36; s++) {
                const ang = (Math.PI * 2 * s) / 36;
                sparks.push({
                  x: superX,
                  y: superY,
                  vx: Math.cos(ang) * (Math.random() * 5.5 + 2.0),
                  vy: Math.sin(ang) * (Math.random() * 5.5 + 2.0),
                  alpha: 1.0,
                  size: Math.random() * 2.8 + 1.2,
                  color: s % 3 === 0 ? '#ffffff' : (s % 3 === 1 ? '#fbbf24' : '#f97316'),
                });
              }

              centralAuraScaleBonus += 2.8;
              centralAuraShakeBonus += 2.0;

              if (prey.hasRings) {
                predator.hasRings = true;
                predator.ringTilt = predator.ringTilt || prey.ringTilt || 0.42;
              }
              predator.size = Math.min(20, predator.size * 1.3);
              predator.originalSize = predator.size;
              if (predator.hasRings) {
                predator.ringRadius = Math.max(predator.ringRadius || 26, predator.size * 2.0);
              }
              predator.mass = (predator.mass || 2.2) * 1.6;
              predator.pulseAnim = 1.0;

              comets.splice(k, 1);
              if (k < j) j--;
              break;
            }
          }

          // 3b. GAS GIANT + GAS GIANT COLLISION:
          // - If BOTH have moons -> merges into a bigger, cooler-looking Super Gas Giant with NO rings and 2 moons (can soak in Nebula for rings)
          // - Otherwise -> fuses into a blazing Sun (flinging any moons outward)
          if (predator.specialType === 'gas_giant' && prey.specialType === 'gas_giant') {
            const fuseX = (px + tx) / 2;
            const fuseY = (py + ty) / 2;
            const predHasMoons = Boolean(predator.moons && predator.moons.length > 0);
            const preyHasMoons = Boolean(prey.moons && prey.moons.length > 0);

            if (predHasMoons && preyHasMoons) {
              const combinedMoons = [...(predator.moons || []), ...(prey.moons || [])];
              const m0 = combinedMoons[0];
              const m1 = combinedMoons[1] || combinedMoons[0];
              const nextSize = Math.min(24, Math.max(predator.size, prey.size) + 4.2);

              predator.specialType = 'gas_giant';
              predator.isSuperGasGiant = true;
              predator.hasNoRings = true;
              predator.nebulaHoverTimer = 0;
              predator.size = nextSize;
              predator.originalSize = nextSize;
              predator.mass = (predator.mass || 3.6) + (prey.mass || 3.6);
              predator.ringRadius = Math.max(32, nextSize * 1.95);
              predator.ringTilt = 0.42;
              predator.speed = Math.sign(predator.speed || 1) * 0.00145;
              predator.color = '#38bdf8';
              predator.pulseAnim = 1.0;
              predator.moons = [
                {
                  angle: m0.angle,
                  speed: 0.02,
                  distRatio: 1.24,
                  size: Math.max(3.0, m0.size),
                  hasRing: m0.hasRing,
                  isHotRed: m0.isHotRed,
                  hasWater: m0.hasWater,
                  ringDust: m0.ringDust,
                  moonId: m0.moonId || nextCelestialId++,
                },
                {
                  angle: m0.angle + Math.PI,
                  speed: -0.025,
                  distRatio: 1.46,
                  size: Math.max(2.9, m1.size),
                  hasRing: m1.hasRing,
                  isHotRed: m1.isHotRed,
                  hasWater: m1.hasWater,
                  ringDust: m1.ringDust,
                  moonId: m1.moonId || nextCelestialId++,
                },
              ];

              playCelestialTierSound('gasgiant', sfxVolumeRef.current);
              ripples.push(
                {
                  x: fuseX,
                  y: fuseY,
                  radius: 14,
                  maxRadius: 215,
                  alpha: 1.0,
                  speed: 5.4,
                  lineWidth: 3.6,
                  color: '#38bdf8',
                },
                {
                  x: fuseX,
                  y: fuseY,
                  radius: 10,
                  maxRadius: 170,
                  alpha: 0.92,
                  speed: 4.4,
                  lineWidth: 2.8,
                  color: '#818cf8',
                }
              );
              for (let s = 0; s < 26; s++) {
                const ang = (Math.PI * 2 * s) / 26;
                sparks.push({
                  x: fuseX,
                  y: fuseY,
                  vx: Math.cos(ang) * (Math.random() * 3.8 + 1.4),
                  vy: Math.sin(ang) * (Math.random() * 3.8 + 1.4),
                  alpha: 0.96,
                  size: Math.random() * 2.0 + 1.1,
                  color: s % 3 === 0 ? '#38bdf8' : s % 3 === 1 ? '#e0f2fe' : '#818cf8',
                });
              }

              comets.splice(k, 1);
              if (k < j) j--;
              break;
            }

            const ejectMoons = (host: Comet, hostX: number, hostY: number) => {
              if (!host.moons || host.moons.length === 0) return;
              for (let m = 0; m < host.moons.length; m++) {
                const mn = host.moons[m];
                const mPos = getGasGiantMoonPos(host, hostX, hostY, mn);
                const ejectAng = Math.atan2(mPos.y - fuseY, mPos.x - fuseX) + (Math.random() - 0.5) * 0.4;
                const ejectSpd = 3.2 + Math.random() * 1.4;
                const mRx = (mPos.x - dynamicCenterX) / 1.2;
                const mRy = (mPos.y - dynamicCenterY) / 0.7;
                comets.push({
                  angle: Math.atan2(mRy, mRx) - vortexRotation,
                  radius: Math.max(12, Math.hypot(mRx, mRy)),
                  originalRadius: Math.max(12, Math.hypot(mRx, mRy)),
                  speed: host.speed || 0.0016,
                  size: mn.size,
                  alpha: 1.0,
                  originalSize: mn.size,
                  perturbX: 0,
                  perturbY: 0,
                  isBreakingApart: false,
                  destructionProgress: 0,
                  color: '#fff1f2',
                  isPermanent: true,
                  specialType: 'earth',
                  isRedWhiteMoon: true,
                  isWaterMoon: mn.hasWater,
                  hasMoonRing: mn.hasRing,
                  isHotRedMoon: mn.isHotRed,
                  ringDust: mn.ringDust,
                  mass: 1.4,
                  isFlinging: true,
                  flingPosX: mPos.x,
                  flingPosY: mPos.y,
                  flingVx: Math.cos(ejectAng) * ejectSpd,
                  flingVy: Math.sin(ejectAng) * ejectSpd,
                });
              }
              host.moons = undefined;
            };
            ejectMoons(predator, px, py);
            ejectMoons(prey, tx, ty);

            predator.specialType = 'sun';
            predator.isSuperGasGiant = false;
            predator.hasNoRings = false;
            predator.hasRings = false;
            predator.size = 13;
            predator.originalSize = 13;
            predator.mass = 2.8;
            predator.color = '#fbbf24';
            predator.pulseAnim = 1.0;

            playCelestialTierSound('sun', sfxVolumeRef.current);

            ripples.push({
              x: fuseX,
              y: fuseY,
              radius: 14,
              maxRadius: 210,
              alpha: 1.0,
              speed: 5.8,
              lineWidth: 3.8,
              color: '#ec4899',
            });
            ripples.push({
              x: fuseX,
              y: fuseY,
              radius: 10,
              maxRadius: 175,
              alpha: 0.95,
              speed: 4.8,
              lineWidth: 3.0,
              color: '#fbbf24',
            });

            for (let s = 0; s < 28; s++) {
              const ang = (Math.PI * 2 * s) / 28;
              sparks.push({
                x: fuseX,
                y: fuseY,
                vx: Math.cos(ang) * (Math.random() * 4.2 + 1.8),
                vy: Math.sin(ang) * (Math.random() * 4.2 + 1.8),
                alpha: 1.0,
                size: Math.random() * 2.2 + 1.2,
                color: s % 2 === 0 ? '#ec4899' : '#fbbf24',
              });
            }

            comets.splice(k, 1);
            if (k < j) j--;
            break;
          }

          // 3c. GAS GIANT + SUN COLLISION -> Creates a slightly larger Sun with Rings (flings any Gas Giant moons outward)!
          if (
            (predator.specialType === 'gas_giant' && prey.specialType === 'sun') ||
            (predator.specialType === 'sun' && prey.specialType === 'gas_giant')
          ) {
            const sunIsPredator = predator.specialType === 'sun';
            const sunBody = sunIsPredator ? predator : prey;
            const gasBody = sunIsPredator ? prey : predator;
            const gasX = sunIsPredator ? tx : px;
            const gasY = sunIsPredator ? ty : py;
            const collideX = (px + tx) / 2;
            const collideY = (py + ty) / 2;

            if (gasBody.moons && gasBody.moons.length > 0) {
              for (let m = 0; m < gasBody.moons.length; m++) {
                const mn = gasBody.moons[m];
                const mPos = getGasGiantMoonPos(gasBody, gasX, gasY, mn);
                const ejectAng = Math.atan2(mPos.y - collideY, mPos.x - collideX) + (Math.random() - 0.5) * 0.4;
                const ejectSpd = 3.0 + Math.random() * 1.4;
                const mRx = (mPos.x - dynamicCenterX) / 1.2;
                const mRy = (mPos.y - dynamicCenterY) / 0.7;
                comets.push({
                  angle: Math.atan2(mRy, mRx) - vortexRotation,
                  radius: Math.max(12, Math.hypot(mRx, mRy)),
                  originalRadius: Math.max(12, Math.hypot(mRx, mRy)),
                  speed: gasBody.speed || 0.0016,
                  size: mn.size,
                  alpha: 1.0,
                  originalSize: mn.size,
                  perturbX: 0,
                  perturbY: 0,
                  isBreakingApart: false,
                  destructionProgress: 0,
                  color: '#fff1f2',
                  isPermanent: true,
                  specialType: 'earth',
                  isRedWhiteMoon: true,
                  isWaterMoon: mn.hasWater,
                  hasMoonRing: mn.hasRing,
                  isHotRedMoon: mn.isHotRed,
                  ringDust: mn.ringDust,
                  mass: 1.4,
                  isFlinging: true,
                  flingPosX: mPos.x,
                  flingPosY: mPos.y,
                  flingVx: Math.cos(ejectAng) * ejectSpd,
                  flingVy: Math.sin(ejectAng) * ejectSpd,
                });
              }
              gasBody.moons = undefined;
            }

            const nextSize = Math.min(20, Math.max(sunBody.size * 1.15, 13.5));
            sunBody.specialType = 'sun';
            sunBody.hasRings = true;
            sunBody.size = nextSize;
            sunBody.originalSize = nextSize;
            sunBody.mass = Math.max(sunBody.mass || 2.2, 2.6) + 1.0;
            sunBody.ringRadius = Math.max(nextSize * 2.0, 26);
            sunBody.ringTilt = gasBody.ringTilt || 0.42;
            sunBody.ringAngle = gasBody.ringAngle || sunBody.ringAngle || 0;
            sunBody.pulseAnim = 1.0;

            playCelestialTierSound('sun', sfxVolumeRef.current);

            ripples.push({
              x: collideX,
              y: collideY,
              radius: 12,
              maxRadius: 175,
              alpha: 0.98,
              speed: 5.0,
              lineWidth: 3.4,
              color: '#fbbf24',
            });
            ripples.push({
              x: collideX,
              y: collideY,
              radius: 8,
              maxRadius: 145,
              alpha: 0.85,
              speed: 4.2,
              lineWidth: 2.5,
              color: '#ec4899',
            });

            for (let s = 0; s < 22; s++) {
              const ang = (Math.PI * 2 * s) / 22;
              sparks.push({
                x: collideX,
                y: collideY,
                vx: Math.cos(ang) * (Math.random() * 3.8 + 1.4),
                vy: Math.sin(ang) * (Math.random() * 3.8 + 1.4),
                alpha: 0.95,
                size: 2.0,
                color: s % 3 === 0 ? '#ec4899' : s % 3 === 1 ? '#fbbf24' : '#ffffff',
              });
            }

            if (sunIsPredator) {
              comets.splice(k, 1);
              if (k < j) j--;
            } else {
              comets.splice(j, 1);
            }
            break;
          }

          // 4. EARTH + EARTH COLLISION -> RED PLANET + RETRO SPACESHIP (or Living Earth shield / massive nuke failsafe!)
          if (predator.specialType === 'earth' && prey.specialType === 'earth') {
            if (predator.isLivingEarth && prey.isLivingEarth) {
              // Hard safety fallback: separate both Living Earths with shields so they never collapse into a Red Planet
              predator.shieldTimerMs = 1200;
              prey.shieldTimerMs = 1200;
              const safeD = d || 1;
              const nx = (px - tx) / safeD;
              const ny = (py - ty) / safeD;
              if (predator.isFlinging && predator.flingPosX !== undefined && predator.flingPosY !== undefined) {
                predator.flingPosX += nx * 16;
                predator.flingPosY += ny * 16;
                predator.flingVx = (predator.flingVx || 0) + nx * 2.4;
                predator.flingVy = (predator.flingVy || 0) + ny * 2.4;
              } else {
                predator.perturbX += nx * 18;
                predator.perturbY += ny * 18;
                predator.radius += 12;
              }
              if (prey.isFlinging && prey.flingPosX !== undefined && prey.flingPosY !== undefined) {
                prey.flingPosX -= nx * 16;
                prey.flingPosY -= ny * 16;
                prey.flingVx = (prey.flingVx || 0) - nx * 2.4;
                prey.flingVy = (prey.flingVy || 0) - ny * 2.4;
              } else {
                prey.perturbX -= nx * 18;
                prey.perturbY -= ny * 18;
                prey.radius = Math.max(TIDAL_DISRUPTION_R + 12, prey.radius - 12);
              }
              continue;
            }

            if (Boolean(predator.isLivingEarth) !== Boolean(prey.isLivingEarth)) {
              const livingIsPred = Boolean(predator.isLivingEarth);
              const regularEarth = livingIsPred ? prey : predator;
              const isDetachedMoon = Boolean(regularEarth.isRedWhiteMoon);
              const isHotMoon = Boolean(regularEarth.isHotRedMoon);
              const isWaterMoon = Boolean(regularEarth.isWaterMoon);
              const bx = livingIsPred ? tx : px;
              const by = livingIsPred ? ty : py;

              playCelestialTierSound('supernova', sfxVolumeRef.current);
              ripples.push(
                { x: bx, y: by, radius: 5, maxRadius: 135, alpha: 1.0, speed: 7.8, lineWidth: 4.4, color: '#ffffff' },
                { x: bx, y: by, radius: 7, maxRadius: 215, alpha: 0.96, speed: 6.2, lineWidth: 3.8, color: '#fbbf24' },
                { x: bx, y: by, radius: 9, maxRadius: 270, alpha: 0.9, speed: 5.0, lineWidth: 3.0, color: '#ef4444' },
                {
                  x: bx,
                  y: by,
                  radius: 6,
                  maxRadius: 165,
                  alpha: 0.9,
                  speed: 5.5,
                  lineWidth: 2.4,
                  color: isHotMoon ? '#dc2626' : isWaterMoon ? '#38bdf8' : isDetachedMoon ? '#f8fafc' : '#38bdf8',
                }
              );
              const mColors = isHotMoon
                ? ['#ffffff', '#fef08a', '#fbbf24', '#f97316', '#ef4444', '#dc2626']
                : isWaterMoon
                  ? ['#e0f2fe', '#bae6fd', '#7dd3fc', '#38bdf8', '#0ea5e9', '#ffffff']
                  : isDetachedMoon
                    ? ['#ffffff', '#f8fafc', '#f1f5f9', '#fef08a', '#fbbf24', '#ef4444']
                    : ['#ffffff', '#fef08a', '#fbbf24', '#f97316', '#ef4444', '#38bdf8'];
              for (let sp = 0; sp < 44; sp++) {
                const ang = (Math.PI * 2 * sp) / 44 + (Math.random() - 0.5) * 0.25;
                const spd = 2.4 + Math.random() * 6.4;
                sparks.push({
                  x: bx,
                  y: by,
                  vx: Math.cos(ang) * spd,
                  vy: Math.sin(ang) * spd,
                  alpha: 1.0,
                  size: Math.random() * 2.6 + 1.3,
                  color: mColors[sp % mColors.length],
                });
              }
              for (let db = 0; db < 14; db++) {
                const ang = (Math.PI * 2 * db) / 14 + (Math.random() - 0.5) * 0.35;
                const spd = 2.0 + Math.random() * 4.5;
                breakupDebris.push({
                  x: bx,
                  y: by,
                  vx: Math.cos(ang) * spd,
                  vy: Math.sin(ang) * spd,
                  alpha: 0.95,
                  size: Math.random() * 2.2 + 1.2,
                  color: isHotMoon
                    ? db % 3 === 0
                      ? '#dc2626'
                      : db % 3 === 1
                        ? '#ef4444'
                        : '#f97316'
                    : isWaterMoon
                      ? db % 3 === 0
                        ? '#38bdf8'
                        : db % 3 === 1
                          ? '#7dd3fc'
                          : '#bae6fd'
                      : isDetachedMoon
                        ? db % 2 === 0
                          ? '#ffffff'
                          : '#f1f5f9'
                        : db % 2 === 0
                          ? '#38bdf8'
                          : '#22c55e',
                });
              }

              const targetNukeIdx = spaceNukes.findIndex((n) => n.targetComet === regularEarth);
              if (targetNukeIdx !== -1) spaceNukes.splice(targetNukeIdx, 1);

              if (livingIsPred) {
                comets.splice(k, 1);
                if (k < j) j--;
                continue;
              } else {
                comets.splice(j, 1);
                break;
              }
            }

            const collideX = (px + tx) / 2;
            const collideY = (py + ty) / 2;
            const hadHotMoon = Boolean(predator.isHotRedMoon || prey.isHotRedMoon);

            predator.specialType = 'red_planet';
            predator.isLivingEarth = false;
            predator.isRedWhiteMoon = false;
            predator.hasSlimRing = false;
            predator.slimRingRemainingMs = 0;
            predator.hasLameRings = false;
            predator.hasMoonRing = false;
            predator.isHotRedMoon = false;
            predator.frostLevel = 0;
            predator.frostDust = undefined;
            predator.isTidalTearing = false;
            predator.tidalTearProgress = 0;
            predator.nebulaHoverTimer = 0;
            predator.size = 10;
            predator.originalSize = 10;
            predator.mass = 2.4;
            predator.speed = Math.sign(predator.speed || 1) * 0.0022;
            predator.color = '#ef4444';
            predator.pulseAnim = 1.0;

            playCelestialTierSound('redplanet', sfxVolumeRef.current);

            ripples.push({
              x: collideX,
              y: collideY,
              radius: 8,
              maxRadius: 130,
              alpha: 0.95,
              speed: 4.0,
              lineWidth: 2.8,
              color: '#ef4444',
            });

            for (let s = 0; s < 16; s++) {
              const ang = (Math.PI * 2 * s) / 16;
              sparks.push({
                x: collideX,
                y: collideY,
                vx: Math.cos(ang) * (Math.random() * 3.0 + 1.0),
                vy: Math.sin(ang) * (Math.random() * 3.0 + 1.0),
                alpha: 0.95,
                size: 1.8,
                color: hadHotMoon ? (s % 2 === 0 ? '#dc2626' : '#f97316') : '#ef4444',
              });
            }
            if (hadHotMoon) {
              for (let db = 0; db < 10; db++) {
                const ang = (Math.PI * 2 * db) / 10 + (Math.random() - 0.5) * 0.3;
                breakupDebris.push({
                  x: collideX,
                  y: collideY,
                  vx: Math.cos(ang) * (1.8 + Math.random() * 3.4),
                  vy: Math.sin(ang) * (1.8 + Math.random() * 3.4),
                  alpha: 0.96,
                  size: Math.random() * 2.0 + 1.2,
                  color: db % 3 === 0 ? '#dc2626' : db % 3 === 1 ? '#ef4444' : '#f97316',
                });
              }
            }

            // Launch tiny retro spaceship escaping cleanly outside the newly formed Red Planet!
            const escapeAngle = Math.atan2(collideY - height * 0.5, collideX - width * 0.5) + (Math.random() - 0.5) * 0.5;
            const shipSpeed = 5.2 + Math.random() * 1.5;
            const launchOffset = predator.size + 9.0;
            spaceships.push({
              x: px + Math.cos(escapeAngle) * launchOffset,
              y: py + Math.sin(escapeAngle) * launchOffset,
              vx: Math.cos(escapeAngle) * shipSpeed,
              vy: Math.sin(escapeAngle) * shipSpeed,
              angle: escapeAngle,
              alpha: 1.0,
              exhaust: [],
              ageMs: 0,
            });
            playCelestialTierSound('spaceship', sfxVolumeRef.current);

            comets.splice(k, 1);
            if (k < j) j--;
            break;
          }

          // 4b. EARTH + RED PLANET COLLISION -> TERRAFORMING RED PLANET (+ larger/longer & dual colonizer ships if a 2nd Earth hits mid-terraform!)
          // If the Earth is a Large Living Earth, its shields deflect the Red Planet away cleanly so Living Earth stays intact!
          if (
            (predator.specialType === 'earth' && prey.specialType === 'red_planet') ||
            (predator.specialType === 'red_planet' && prey.specialType === 'earth')
          ) {
            const redIsPredator = predator.specialType === 'red_planet';
            const redBody = redIsPredator ? predator : prey;
            const earthBody = redIsPredator ? prey : predator;

            if (earthBody.isLivingEarth) {
              earthBody.shieldTimerMs = 950;
              redBody.passThroughUntil = now + 700;
              const safeD = d || 1;
              const nx = ((redIsPredator ? px - tx : tx - px)) / safeD;
              const ny = ((redIsPredator ? py - ty : ty - py)) / safeD;
              if (redBody.isFlinging && redBody.flingPosX !== undefined && redBody.flingPosY !== undefined) {
                redBody.flingPosX += nx * 16;
                redBody.flingPosY += ny * 16;
                redBody.flingVx = (redBody.flingVx || 0) + nx * 3.0;
                redBody.flingVy = (redBody.flingVy || 0) + ny * 3.0;
              } else {
                redBody.perturbX += nx * 22;
                redBody.perturbY += ny * 22;
                redBody.radius = Math.max(TIDAL_DISRUPTION_R + 14, redBody.radius + 14);
                redBody.speed = -redBody.speed;
              }
              continue;
            }

            const collideX = (px + tx) / 2;
            const collideY = (py + ty) / 2;
            const wasMidTerraform = Boolean(redBody.terraformingStage);

            if (!redBody.bodyId) {
              redBody.bodyId = nextCelestialId++;
            }
            redBody.specialType = 'red_planet';
            redBody.isLivingEarth = false;
            redBody.isRedWhiteMoon = false;
            redBody.hasMoonRing = false;
            redBody.isHotRedMoon = false;
            redBody.isTidalTearing = false;
            redBody.tidalTearProgress = 0;
            redBody.speed = Math.sign(redBody.speed || 1) * 0.002;
            redBody.color = '#ef4444';
            redBody.pulseAnim = 1.0;

            if (wasMidTerraform) {
              // 2nd Earth boosts size, stretches terraforming duration, and BOTH planets launch colonizer ships!
              redBody.size = Math.min(16.8, Math.max(redBody.size, 11.8) + 1.5);
              redBody.originalSize = redBody.size;
              redBody.mass = (redBody.mass || 2.8) + 0.85;
              redBody.terraformStageScale = Math.min(2.6, (redBody.terraformStageScale || 1.0) + 0.5);
              redBody.terraformFinalEarthSize = Math.min(
                17.2,
                Math.max(redBody.terraformFinalEarthSize || 12.2, redBody.size + 0.7)
              );
            } else {
              redBody.size = Math.max(redBody.size, 11.8);
              redBody.originalSize = redBody.size;
              redBody.mass = Math.max(redBody.mass || 2.4, 2.8);
              redBody.terraformingStage = 'blue_shift';
              redBody.terraformBlueProgress = 0;
              redBody.terraformGreenProgress = 0;
              redBody.terraformStageScale = 1.0;
              redBody.terraformFinalEarthSize = Math.max(12.2, redBody.size + 0.4);
            }

            playCelestialTierSound('redplanet', sfxVolumeRef.current);

            ripples.push({
              x: collideX,
              y: collideY,
              radius: 10,
              maxRadius: wasMidTerraform ? 180 : 150,
              alpha: 0.95,
              speed: 4.2,
              lineWidth: 3.0,
              color: '#38bdf8',
            });
            ripples.push({
              x: collideX,
              y: collideY,
              radius: 8,
              maxRadius: wasMidTerraform ? 145 : 120,
              alpha: 0.9,
              speed: 3.6,
              lineWidth: 2.4,
              color: '#ef4444',
            });

            for (let s = 0; s < 18; s++) {
              const ang = (Math.PI * 2 * s) / 18;
              sparks.push({
                x: collideX,
                y: collideY,
                vx: Math.cos(ang) * (Math.random() * 3.0 + 1.1),
                vy: Math.sin(ang) * (Math.random() * 3.0 + 1.1),
                alpha: 0.95,
                size: 1.8,
                color: s % 2 === 0 ? '#38bdf8' : '#ef4444',
              });
            }

            // Launch terraforming colonizer ship(s) cleanly outside the planet(s)
            const redAnchorX = redIsPredator ? px : tx;
            const redAnchorY = redIsPredator ? py : ty;
            const earthAnchorX = redIsPredator ? tx : px;
            const earthAnchorY = redIsPredator ? ty : py;
            const escapeAngle = Math.atan2(collideY - dynamicCenterY, collideX - dynamicCenterX) + (Math.random() - 0.5) * 0.45;
            const shipSpeed = 5.4 + Math.random() * 1.4;
            const launchOffset = redBody.size + 9.0;

            spaceships.push({
              x: redAnchorX + Math.cos(escapeAngle) * launchOffset,
              y: redAnchorY + Math.sin(escapeAngle) * launchOffset,
              vx: Math.cos(escapeAngle) * shipSpeed,
              vy: Math.sin(escapeAngle) * shipSpeed,
              angle: escapeAngle,
              alpha: 1.0,
              exhaust: [],
              isTerraformShip: true,
              targetPlanetId: redBody.bodyId,
              isReturning: false,
              ageMs: 0,
            });

            if (wasMidTerraform) {
              const secondAngle = escapeAngle + (Math.random() > 0.5 ? 0.65 : -0.65);
              spaceships.push({
                x: earthAnchorX + Math.cos(secondAngle) * launchOffset,
                y: earthAnchorY + Math.sin(secondAngle) * launchOffset,
                vx: Math.cos(secondAngle) * shipSpeed,
                vy: Math.sin(secondAngle) * shipSpeed,
                angle: secondAngle,
                alpha: 1.0,
                exhaust: [],
                isTerraformShip: true,
                targetPlanetId: redBody.bodyId,
                isReturning: false,
                ageMs: 0,
              });
            }
            playCelestialTierSound('spaceship', sfxVolumeRef.current);

            if (redIsPredator) {
              comets.splice(k, 1);
              if (k < j) j--;
            } else {
              comets.splice(j, 1);
            }
            break;
          }

          // 5. 2 RED PLANETS COLLISION -> DESTROYED & FORM A BUNCH OF RED COMETS!
          if (predator.specialType === 'red_planet' && prey.specialType === 'red_planet') {
            const collideX = (px + tx) / 2;
            const collideY = (py + ty) / 2;

            playCelestialTierSound('redplanet', sfxVolumeRef.current);

            ripples.push({
              x: collideX,
              y: collideY,
              radius: 10,
              maxRadius: 160,
              alpha: 1.0,
              speed: 4.8,
              lineWidth: 3.2,
              color: '#ef4444',
            });

            // Shatter into 16 red comets orbiting outwards
            for (let c = 0; c < 16; c++) {
              const ang = (Math.PI * 2 * c) / 16 + (Math.random() - 0.5) * 0.2;
              const spd = (Math.random() > 0.5 ? 1 : -1) * (0.0022 + Math.random() * 0.0018);
              const rad = Math.hypot(collideX - dynamicCenterX, collideY - dynamicCenterY);
              comets.push({
                angle: Math.atan2((collideY - dynamicCenterY) / 0.7, (collideX - dynamicCenterX) / 1.2) + (Math.random() - 0.5) * 0.2,
                radius: Math.max(25, rad + (Math.random() - 0.5) * 25),
                originalRadius: rad,
                speed: spd,
                size: Math.random() * 1.8 + 1.2,
                alpha: 0.95,
                originalSize: 1.8,
                perturbX: Math.cos(ang) * (Math.random() * 20 + 8),
                perturbY: Math.sin(ang) * (Math.random() * 20 + 8),
                isBreakingApart: false,
                destructionProgress: 0,
                color: '#ef4444',
              });
            }

            // Remove both planets
            const firstIdx = Math.max(j, k);
            const secondIdx = Math.min(j, k);
            comets.splice(firstIdx, 1);
            comets.splice(secondIdx, 1);
            break;
          }

          // 5b. GAS GIANT + RED PLANET COLLISION -> Gas Giant with Rings AND a Reddish-White Moon!
          if (
            (predator.specialType === 'gas_giant' && prey.specialType === 'red_planet') ||
            (predator.specialType === 'red_planet' && prey.specialType === 'gas_giant')
          ) {
            const gasIsPredator = predator.specialType === 'gas_giant';
            const gasBody = gasIsPredator ? predator : prey;
            const collideX = (px + tx) / 2;
            const collideY = (py + ty) / 2;

            const nextSize = Math.min(24, Math.max(gasBody.size * 1.1, 14.8));
            gasBody.specialType = 'gas_giant';
            gasBody.hasNoRings = false;
            gasBody.size = nextSize;
            gasBody.originalSize = nextSize;
            gasBody.mass = (gasBody.mass || 3.6) + 1.2;
            gasBody.ringRadius = Math.max(gasBody.ringRadius || 27, nextSize * 2.0);
            gasBody.ringTilt = gasBody.ringTilt || 0.42;
            gasBody.pulseAnim = 1.0;

            if (!gasBody.moons) gasBody.moons = [];
            if (gasBody.moons.length < 3) {
              const moonCount = gasBody.moons.length;
              gasBody.moons.push({
                angle: Math.atan2(ty - py, tx - px),
                speed: (moonCount % 2 === 0 ? 1 : -1) * (0.022 + moonCount * 0.006),
                distRatio: 1.24 + moonCount * 0.2,
                size: 2.8 + (moonCount === 0 ? 0.5 : 0),
                moonId: nextCelestialId++,
              });
            }

            playCelestialTierSound('gasgiant', sfxVolumeRef.current);
            ripples.push(
              {
                x: collideX,
                y: collideY,
                radius: 12,
                maxRadius: 175,
                alpha: 0.96,
                speed: 4.8,
                lineWidth: 3.2,
                color: '#ec4899',
              },
              {
                x: collideX,
                y: collideY,
                radius: 9,
                maxRadius: 140,
                alpha: 0.9,
                speed: 4.0,
                lineWidth: 2.4,
                color: '#fecdd3',
              }
            );

            for (let s = 0; s < 20; s++) {
              const ang = (Math.PI * 2 * s) / 20;
              sparks.push({
                x: collideX,
                y: collideY,
                vx: Math.cos(ang) * (Math.random() * 3.4 + 1.2),
                vy: Math.sin(ang) * (Math.random() * 3.4 + 1.2),
                alpha: 0.95,
                size: 1.9,
                color: s % 3 === 0 ? '#fecdd3' : s % 3 === 1 ? '#f87171' : '#ec4899',
              });
            }

            if (gasIsPredator) {
              comets.splice(k, 1);
              if (k < j) j--;
            } else {
              comets.splice(j, 1);
            }
            break;
          }

          // 5c. ICE PLANET + RED PLANET COLLISION:
          // - If Red Planet is mid-terraform -> becomes a bluer terraformed Red Planet!
          // - Otherwise -> begins cooling back into a normal Earth!
          if (
            (predator.specialType === 'ice_planet' && prey.specialType === 'red_planet') ||
            (predator.specialType === 'red_planet' && prey.specialType === 'ice_planet')
          ) {
            const redIsPredator = predator.specialType === 'red_planet';
            const redBody = redIsPredator ? predator : prey;
            const collideX = (px + tx) * 0.5;
            const collideY = (py + ty) * 0.5;

            if (redBody.terraformingStage) {
              redBody.terraformBlueBoost = Math.min(1, (redBody.terraformBlueBoost || 0) + 0.52);
              if (redBody.terraformingStage === 'blue_shift') {
                redBody.terraformBlueProgress = Math.min(1, (redBody.terraformBlueProgress || 0) + 0.25);
                if (redBody.terraformBlueProgress >= 1) {
                  redBody.terraformingStage = 'awaiting_ship';
                }
              }
              redBody.isCoolingToEarth = false;
              redBody.pulseAnim = 1.0;

              playCelestialTierSound('dock', sfxVolumeRef.current);
              ripples.push(
                { x: collideX, y: collideY, radius: 6, maxRadius: 132, alpha: 0.96, speed: 4.0, lineWidth: 2.8, color: '#0284c7' },
                { x: collideX, y: collideY, radius: 8, maxRadius: 102, alpha: 0.9, speed: 3.4, lineWidth: 2.0, color: '#38bdf8' }
              );
              for (let sp = 0; sp < 18; sp++) {
                const ang = (Math.PI * 2 * sp) / 18;
                sparks.push({
                  x: collideX,
                  y: collideY,
                  vx: Math.cos(ang) * (Math.random() * 2.8 + 0.9),
                  vy: Math.sin(ang) * (Math.random() * 2.8 + 0.9),
                  alpha: 0.94,
                  size: 1.6,
                  color: sp % 3 === 0 ? '#0284c7' : sp % 3 === 1 ? '#38bdf8' : '#bae6fd',
                });
              }
            } else {
              redBody.isCoolingToEarth = true;
              redBody.coolToEarthProgress = redBody.coolToEarthProgress || 0;
              redBody.pulseAnim = 1.0;

              playCelestialTierSound('dock', sfxVolumeRef.current);
              ripples.push(
                { x: collideX, y: collideY, radius: 6, maxRadius: 118, alpha: 0.94, speed: 3.8, lineWidth: 2.4, color: '#bae6fd' },
                { x: collideX, y: collideY, radius: 8, maxRadius: 90, alpha: 0.85, speed: 3.2, lineWidth: 1.8, color: '#ffffff' }
              );
              for (let sp = 0; sp < 16; sp++) {
                const ang = (Math.PI * 2 * sp) / 16;
                sparks.push({
                  x: collideX,
                  y: collideY,
                  vx: Math.cos(ang) * (Math.random() * 2.8 + 0.9),
                  vy: Math.sin(ang) * (Math.random() * 2.8 + 0.9),
                  alpha: 0.92,
                  size: 1.6,
                  color: sp % 3 === 0 ? '#ffffff' : sp % 3 === 1 ? '#bae6fd' : '#38bdf8',
                });
              }
            }

            if (redIsPredator) {
              comets.splice(k, 1);
              if (k < j) j--;
            } else {
              comets.splice(j, 1);
            }
            break;
          }

          // 5d. ICE PLANET + ICE PLANET -> Merges into a slightly larger cold Ice Planet
          if (predator.specialType === 'ice_planet' && prey.specialType === 'ice_planet') {
            const collideX = (px + tx) * 0.5;
            const collideY = (py + ty) * 0.5;
            predator.size = Math.min(9.2, Math.max(predator.size, prey.size) + 1.0);
            predator.originalSize = predator.size;
            predator.mass = (predator.mass || 1.4) + 0.4;
            predator.pulseAnim = 1.0;
            playCelestialTierSound('hyper', sfxVolumeRef.current);
            ripples.push({
              x: collideX,
              y: collideY,
              radius: 6,
              maxRadius: 85,
              alpha: 0.9,
              speed: 3.6,
              lineWidth: 2.0,
              color: '#bae6fd',
            });
            comets.splice(k, 1);
            if (k < j) j--;
            break;
          }

          // 5e. ICE PLANET + DETACHED MOON -> Moon with Water!
          if (
            (predator.specialType === 'ice_planet' && prey.specialType === 'earth' && prey.isRedWhiteMoon) ||
            (prey.specialType === 'ice_planet' && predator.specialType === 'earth' && predator.isRedWhiteMoon)
          ) {
            const moonIsPredator = predator.specialType === 'earth';
            const moonBody = moonIsPredator ? predator : prey;
            const collideX = (px + tx) * 0.5;
            const collideY = (py + ty) * 0.5;

            moonBody.isWaterMoon = true;
            moonBody.isHotRedMoon = false;
            moonBody.color = '#e0f2fe';
            moonBody.size = Math.min(6.2, Math.max(moonBody.size, 3.6) + 0.4);
            moonBody.originalSize = moonBody.size;
            moonBody.pulseAnim = 1.0;

            playCelestialTierSound('dock', sfxVolumeRef.current);
            ripples.push(
              { x: collideX, y: collideY, radius: 5, maxRadius: 88, alpha: 0.94, speed: 3.6, lineWidth: 2.2, color: '#0284c7' },
              { x: collideX, y: collideY, radius: 4, maxRadius: 64, alpha: 0.88, speed: 3.0, lineWidth: 1.6, color: '#bae6fd' }
            );
            for (let sp = 0; sp < 14; sp++) {
              const ang = (Math.PI * 2 * sp) / 14;
              sparks.push({
                x: collideX,
                y: collideY,
                vx: Math.cos(ang) * (Math.random() * 2.4 + 0.8),
                vy: Math.sin(ang) * (Math.random() * 2.4 + 0.8),
                alpha: 0.94,
                size: 1.5,
                color: sp % 3 === 0 ? '#0284c7' : sp % 3 === 1 ? '#38bdf8' : '#ffffff',
              });
            }

            if (moonIsPredator) {
              comets.splice(k, 1);
              if (k < j) j--;
            } else {
              comets.splice(j, 1);
            }
            break;
          }

          // 5f. ICE PLANET + LIVING EARTH direct contact fallback -> shatters into ice dust that lands on Living Earth
          if (
            (predator.specialType === 'ice_planet' && prey.specialType === 'earth' && prey.isLivingEarth) ||
            (prey.specialType === 'ice_planet' && predator.specialType === 'earth' && predator.isLivingEarth)
          ) {
            const livingIsPredator = predator.specialType === 'earth';
            const livingBody = livingIsPredator ? predator : prey;
            const iceX = livingIsPredator ? tx : px;
            const iceY = livingIsPredator ? ty : py;
            const iceBody = livingIsPredator ? prey : predator;

            const iceNukeIdx = spaceNukes.findIndex((n) => n.nukeMode === 'ice_dust' && n.targetComet === iceBody);
            if (iceNukeIdx !== -1) spaceNukes.splice(iceNukeIdx, 1);

            playCelestialTierSound('hyper', sfxVolumeRef.current);
            ripples.push({
              x: iceX,
              y: iceY,
              radius: 5,
              maxRadius: 76,
              alpha: 0.92,
              speed: 3.8,
              lineWidth: 2.0,
              color: '#bae6fd',
            });
            for (let id = 0; id < 18; id++) {
              const ang = (Math.PI * 2 * id) / 18 + (Math.random() - 0.5) * 0.3;
              const spd = 1.6 + Math.random() * 2.4;
              iceDustParticles.push({
                x: iceX,
                y: iceY,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd,
                size: 1.2 + Math.random() * 0.9,
                alpha: 0.96,
                color: id % 3 === 0 ? '#ffffff' : id % 3 === 1 ? '#bae6fd' : '#7dd3fc',
                targetBody: livingBody,
                ageMs: 0,
              });
            }

            if (livingIsPredator) {
              comets.splice(k, 1);
              if (k < j) j--;
              continue;
            } else {
              comets.splice(j, 1);
              break;
            }
          }

          // 6. STANDARD PREDATOR / PREY ABSORPTION HIERARCHY:
          // - Blackhole absorbs: comet, hyper, ice_planet, earth (NOT Large Living Earth), red_planet, gas_giant, sun
          // - Hawking Star absorbs: gas_giant, red_planet, earth (NOT Large Living Earth), ice_planet, comet, hyper
          // - Gas Giant absorbs: comet, hyper, ice_planet, regular earth (NOT Large Living Earth)
          // - Sun absorbs: comet, hyper, ice_planet, earth (NOT Large Living Earth), red_planet
          // - Red Planet absorbs: comet, hyper
          // - Earth absorbs: ice_planet, comet, hyper
          // - Ice Planet absorbs: standard comet
          if (
            (predator.specialType === 'blackhole' ||
              predator.specialType === 'hawking_star' ||
              predator.specialType === 'sun') &&
            prey.specialType === 'earth' &&
            prey.isLivingEarth
          ) {
            // Emergency planetary propeller escape safeguard so Living Earth is never swallowed
            const safeD = d || 1;
            const nx = (tx - px) / safeD;
            const ny = (ty - py) / safeD;
            prey.propellerTimerMs = 1500;
            prey.propellerAngle = Math.atan2(ny, nx);
            if (prey.isFlinging && prey.flingPosX !== undefined && prey.flingPosY !== undefined) {
              prey.flingPosX += nx * 18;
              prey.flingPosY += ny * 18;
              prey.flingVx = (prey.flingVx || 0) + nx * 3.4;
              prey.flingVy = (prey.flingVy || 0) + ny * 3.4;
            } else {
              prey.perturbX += nx * 24;
              prey.perturbY += ny * 24;
              prey.radius = Math.max(TIDAL_DISRUPTION_R + 14, prey.radius + 16);
            }
            continue;
          }

          let canAbsorb = false;
          if (predator.specialType === 'blackhole') {
            canAbsorb = true;
            if (prey.specialType === 'sun') {
              predator.absorbedSunsForDisk = (predator.absorbedSunsForDisk || 0) + 1;
              playCelestialTierSound('sun', sfxVolumeRef.current);
            }
          } else if (
            predator.specialType === 'hawking_star' &&
            (prey.specialType === 'gas_giant' ||
              prey.specialType === 'red_planet' ||
              prey.specialType === 'earth' ||
              prey.specialType === 'ice_planet' ||
              !prey.specialType)
          ) {
            canAbsorb = true;
          } else if (
            predator.specialType === 'gas_giant' &&
            ((prey.specialType === 'earth' && !prey.isLivingEarth) || prey.specialType === 'ice_planet' || !prey.specialType)
          ) {
            canAbsorb = true;
          } else if (
            predator.specialType === 'sun' &&
            (prey.specialType === 'red_planet' ||
              (prey.specialType === 'earth' && !prey.isLivingEarth) ||
              prey.specialType === 'ice_planet' ||
              !prey.specialType)
          ) {
            canAbsorb = true;
          } else if (predator.specialType === 'red_planet' && !prey.specialType) {
            canAbsorb = true;
          } else if (
            predator.specialType === 'earth' &&
            (prey.specialType === 'ice_planet' || (!prey.specialType && !(predator.isLivingEarth && prey.isHyperFast)))
          ) {
            canAbsorb = true;
          } else if (predator.specialType === 'ice_planet' && !prey.specialType && !prey.isHyperFast) {
            canAbsorb = true;
          }

          if (canAbsorb) {
            predator.pulseAnim = 1.0;
            predator.size = Math.min(predator.size * 1.02, predator.originalSize * 1.5);
            if (predator.specialType === 'sun' && predator.hasRings) {
              predator.ringRadius = Math.max(predator.ringRadius || 26, predator.size * 2.0);
            }
            if (predator.specialType === 'blackhole') {
              predator.absorptionCount = (predator.absorptionCount || 1) + 1;
            }

            if (prey.isHyperFast) {
              // Bright cyan ice-flare collision burst on Hyper-Fast Comet impact!
              playCelestialTierSound('hyper', sfxVolumeRef.current);
              ripples.push({
                x: tx,
                y: ty,
                radius: Math.max(5, predator.size * 0.7),
                maxRadius: 96,
                alpha: 0.98,
                speed: 4.8,
                lineWidth: 2.4,
                color: '#00f2fe',
              });
              for (let s = 0; s < 12; s++) {
                const ang = (Math.PI * 2 * s) / 12 + (Math.random() - 0.5) * 0.2;
                sparks.push({
                  x: tx,
                  y: ty,
                  vx: Math.cos(ang) * (Math.random() * 3.4 + 1.4),
                  vy: Math.sin(ang) * (Math.random() * 3.4 + 1.4),
                  alpha: 0.98,
                  size: Math.random() * 1.4 + 1.2,
                  color: s % 2 === 0 ? '#e0ffff' : '#00f2fe',
                });
              }
            } else if (predator.specialType === 'sun' && prey.specialType === 'ice_planet') {
              // Sun absorbs Ice Planet with a very small solar flare + light steam
              playCelestialTierSound('sun', sfxVolumeRef.current * 0.72);
              ripples.push(
                {
                  x: px,
                  y: py,
                  radius: Math.max(6, predator.size * 0.95),
                  maxRadius: Math.max(30, predator.size * 2.15),
                  alpha: 0.88,
                  speed: 2.8,
                  lineWidth: 1.8,
                  color: '#fbbf24',
                },
                {
                  x: tx,
                  y: ty,
                  radius: 3,
                  maxRadius: 24,
                  alpha: 0.72,
                  speed: 2.4,
                  lineWidth: 1.2,
                  color: '#fef08a',
                }
              );
              const flareAng = Math.atan2(ty - py, tx - px);
              for (let s = 0; s < 9; s++) {
                const ang = flareAng + (Math.random() - 0.5) * 1.15;
                sparks.push({
                  x: px + Math.cos(flareAng) * predator.size * 0.9,
                  y: py + Math.sin(flareAng) * predator.size * 0.9,
                  vx: Math.cos(ang) * (Math.random() * 1.9 + 0.7),
                  vy: Math.sin(ang) * (Math.random() * 1.9 + 0.7),
                  alpha: 0.9,
                  size: 1.3,
                  color: s % 3 === 0 ? '#fef08a' : s % 3 === 1 ? '#fbbf24' : '#bae6fd',
                });
              }
            } else if (predator.specialType === 'earth' && !predator.isLivingEarth && !predator.isRedWhiteMoon && prey.specialType === 'ice_planet') {
              // Ice Planet x Regular Earth -> Slightly White Earth with white dust orbiting around it
              predator.frostLevel = Math.min(1, (predator.frostLevel || 0) + 0.55);
              if (!predator.frostDust) predator.frostDust = [];
              for (let fd = 0; fd < 10; fd++) {
                predator.frostDust.push({
                  angle: (Math.PI * 2 * fd) / 10 + Math.random() * 0.4,
                  distRatio: 1.24 + Math.random() * 0.45,
                  size: 0.75 + Math.random() * 0.6,
                  speed: (Math.random() > 0.5 ? 1 : -1) * (0.015 + Math.random() * 0.02),
                });
              }
              if (predator.frostDust.length > 20) {
                predator.frostDust.splice(0, predator.frostDust.length - 20);
              }
              playCelestialTierSound('absorb', sfxVolumeRef.current);
              ripples.push({
                x: px,
                y: py,
                radius: predator.size,
                maxRadius: 68,
                alpha: 0.92,
                speed: 3.6,
                lineWidth: 2.0,
                color: '#ffffff',
              });
              for (let s = 0; s < 14; s++) {
                const ang = (Math.PI * 2 * s) / 14;
                sparks.push({
                  x: tx,
                  y: ty,
                  vx: Math.cos(ang) * (Math.random() * 2.4 + 0.8),
                  vy: Math.sin(ang) * (Math.random() * 2.4 + 0.8),
                  alpha: 0.94,
                  size: 1.45,
                  color: s % 3 === 0 ? '#ffffff' : s % 3 === 1 ? '#f8fafc' : '#bae6fd',
                });
              }
            } else if (predator.specialType === 'gas_giant' && prey.specialType === 'ice_planet') {
              // Ice Planet x Gas Giant -> Absorbed + more white particles in rings + very small white crater
              if (!predator.hasNoRings) {
                if (!predator.ringDust) predator.ringDust = [];
                for (let wr = 0; wr < 12; wr++) {
                  predator.ringDust.push({
                    angle: Math.random() * Math.PI * 2,
                    radiusRatio: 0.82 + Math.random() * 0.26,
                    size: 0.95 + Math.random() * 0.65,
                    color: wr % 3 === 0 ? '#ffffff' : wr % 3 === 1 ? '#f8fafc' : '#e0f2fe',
                    remainingMs: 120000,
                    speed: 0.016 + Math.random() * 0.018,
                  });
                }
                if (predator.ringDust.length > 84) {
                  predator.ringDust.splice(0, predator.ringDust.length - 84);
                }
              }
              if (!predator.whiteCraters) predator.whiteCraters = [];
              predator.whiteCraters.push({
                angle: Math.atan2(ty - py, tx - px),
                distRatio: 0.36 + Math.random() * 0.34,
                size: Math.min(2.1, Math.max(1.1, predator.size * 0.11)),
              });
              if (predator.whiteCraters.length > 5) {
                predator.whiteCraters.shift();
              }
              playCelestialTierSound('absorb', sfxVolumeRef.current);
              ripples.push({
                x: tx,
                y: ty,
                radius: 4,
                maxRadius: 72,
                alpha: 0.92,
                speed: 3.8,
                lineWidth: 2.0,
                color: '#ffffff',
              });
              for (let s = 0; s < 14; s++) {
                const ang = (Math.PI * 2 * s) / 14;
                sparks.push({
                  x: tx,
                  y: ty,
                  vx: Math.cos(ang) * (Math.random() * 2.6 + 0.9),
                  vy: Math.sin(ang) * (Math.random() * 2.6 + 0.9),
                  alpha: 0.94,
                  size: 1.5,
                  color: s % 2 === 0 ? '#ffffff' : '#bae6fd',
                });
              }
            } else if (prey.specialType === 'ice_planet') {
              // Absorbed small cold Ice Planet emits frosty cyan/white shards
              playCelestialTierSound('absorb', sfxVolumeRef.current);
              ripples.push({
                x: tx,
                y: ty,
                radius: 4,
                maxRadius: 68,
                alpha: 0.9,
                speed: 3.8,
                lineWidth: 2.0,
                color: '#bae6fd',
              });
              for (let s = 0; s < 12; s++) {
                const ang = (Math.PI * 2 * s) / 12;
                sparks.push({
                  x: tx,
                  y: ty,
                  vx: Math.cos(ang) * (Math.random() * 2.6 + 0.9),
                  vy: Math.sin(ang) * (Math.random() * 2.6 + 0.9),
                  alpha: 0.92,
                  size: 1.5,
                  color: s % 2 === 0 ? '#ffffff' : '#7dd3fc',
                });
              }
            } else if (prey.isHotRedMoon) {
              // Hot Red Moon emits noticeably redder debris & ember sparks on any collision
              playCelestialTierSound('absorb', sfxVolumeRef.current);
              ripples.push({
                x: tx,
                y: ty,
                radius: 4,
                maxRadius: 64,
                alpha: 0.92,
                speed: 3.6,
                lineWidth: 2.0,
                color: '#ef4444',
              });
              for (let s = 0; s < 12; s++) {
                const ang = (Math.PI * 2 * s) / 12;
                sparks.push({
                  x: tx,
                  y: ty,
                  vx: Math.cos(ang) * (Math.random() * 2.6 + 0.9),
                  vy: Math.sin(ang) * (Math.random() * 2.6 + 0.9),
                  alpha: 0.94,
                  size: 1.6,
                  color: s % 3 === 0 ? '#dc2626' : s % 3 === 1 ? '#ef4444' : '#f97316',
                });
              }
              for (let db = 0; db < 9; db++) {
                const ang = (Math.PI * 2 * db) / 9 + (Math.random() - 0.5) * 0.3;
                breakupDebris.push({
                  x: tx,
                  y: ty,
                  vx: Math.cos(ang) * (1.6 + Math.random() * 3.0),
                  vy: Math.sin(ang) * (1.6 + Math.random() * 3.0),
                  alpha: 0.94,
                  size: Math.random() * 1.8 + 1.1,
                  color: db % 3 === 0 ? '#dc2626' : db % 3 === 1 ? '#ef4444' : '#f97316',
                });
              }
            } else if (prey.isWaterMoon) {
              // Water Moon emits noticeably bluer dust upon destruction
              playCelestialTierSound('absorb', sfxVolumeRef.current);
              ripples.push({
                x: tx,
                y: ty,
                radius: 4,
                maxRadius: 64,
                alpha: 0.92,
                speed: 3.6,
                lineWidth: 2.0,
                color: '#38bdf8',
              });
              for (let s = 0; s < 12; s++) {
                const ang = (Math.PI * 2 * s) / 12;
                sparks.push({
                  x: tx,
                  y: ty,
                  vx: Math.cos(ang) * (Math.random() * 2.5 + 0.9),
                  vy: Math.sin(ang) * (Math.random() * 2.5 + 0.9),
                  alpha: 0.94,
                  size: 1.55,
                  color: s % 3 === 0 ? '#38bdf8' : s % 3 === 1 ? '#7dd3fc' : '#bae6fd',
                });
              }
              for (let db = 0; db < 9; db++) {
                const ang = (Math.PI * 2 * db) / 9 + (Math.random() - 0.5) * 0.3;
                breakupDebris.push({
                  x: tx,
                  y: ty,
                  vx: Math.cos(ang) * (1.6 + Math.random() * 2.9),
                  vy: Math.sin(ang) * (1.6 + Math.random() * 2.9),
                  alpha: 0.94,
                  size: Math.random() * 1.7 + 1.1,
                  color: db % 3 === 0 ? '#0ea5e9' : db % 3 === 1 ? '#38bdf8' : '#7dd3fc',
                });
              }
            } else if (predator.specialType === 'sun' && prey.specialType === 'red_planet') {
              // Sun engulfs Red Planet with an amber-red solar flare shockwave
              playCelestialTierSound('sun', sfxVolumeRef.current);
              ripples.push({
                x: tx,
                y: ty,
                radius: Math.max(8, predator.size),
                maxRadius: 140,
                alpha: 0.95,
                speed: 4.4,
                lineWidth: 3.0,
                color: '#f97316',
              });
              ripples.push({
                x: tx,
                y: ty,
                radius: Math.max(6, predator.size * 0.8),
                maxRadius: 108,
                alpha: 0.88,
                speed: 3.6,
                lineWidth: 2.2,
                color: '#ef4444',
              });
              for (let s = 0; s < 16; s++) {
                const ang = (Math.PI * 2 * s) / 16;
                sparks.push({
                  x: tx,
                  y: ty,
                  vx: Math.cos(ang) * (Math.random() * 3.2 + 1.2),
                  vy: Math.sin(ang) * (Math.random() * 3.2 + 1.2),
                  alpha: 0.95,
                  size: 1.9,
                  color: s % 2 === 0 ? '#fbbf24' : '#ef4444',
                });
              }
            } else {
              playCelestialTierSound('absorb', sfxVolumeRef.current);
              sparks.push({
                x: tx,
                y: ty,
                vx: (Math.random() - 0.5) * 2.5,
                vy: (Math.random() - 0.5) * 2.5,
                alpha: 0.9,
                size: 1.6,
                color: prey.color || '#00f2fe',
              });
            }

            if (prey.isPermanent || prey.specialType || prey.isHyperFast || comets.length > initialCometCount) {
              comets.splice(k, 1);
              if (k < j) j--;
            } else {
              prey.radius = maxDimension;
              prey.originalRadius = maxDimension;
              prey.angle = Math.random() * Math.PI * 2;
              prey.size = prey.originalSize;
              prey.alpha = Math.random() * 0.5 + 0.25;
              prey.speed = 0.002 + Math.random() * 0.003;
              prey.perturbX = 0;
              prey.perturbY = 0;
              prey.isBreakingApart = false;
              prey.destructionProgress = 0;
            }
          }
        }
      }

      // 6b. STANDARD COMET <-> STANDARD COMET COLLISIONS:
      // Grazing touches deflect softly; completely direct high-impact collisions destroy both into small dust!
      const recycleOrRemoveStdComet = (idx: number) => {
        const tgt = comets[idx];
        if (!tgt) return;
        if (tgt.isPermanent || comets.length > initialCometCount) {
          comets.splice(idx, 1);
        } else {
          tgt.radius = maxDimension;
          tgt.originalRadius = maxDimension;
          tgt.angle = Math.random() * Math.PI * 2;
          tgt.size = tgt.originalSize;
          tgt.alpha = Math.random() * 0.5 + 0.25;
          tgt.speed = 0.002 + Math.random() * 0.003;
          tgt.perturbX = 0;
          tgt.perturbY = 0;
          tgt.isFlinging = false;
          tgt.flingVx = 0;
          tgt.flingVy = 0;
          tgt.isBreakingApart = false;
          tgt.destructionProgress = 0;
        }
      };

      for (let j = comets.length - 1; j >= 0; j--) {
        const c1 = comets[j];
        if (!c1 || c1.specialType || c1.isHyperFast || c1.isHeld || c1.isBreakingApart) continue;
        const p1 = getCometPos(c1, dynamicCenterX, dynamicCenterY);

        for (let k = j - 1; k >= 0; k--) {
          const c2 = comets[k];
          if (!c2 || c2.specialType || c2.isHyperFast || c2.isHeld || c2.isBreakingApart) continue;
          const p2 = getCometPos(c2, dynamicCenterX, dynamicCenterY);

          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const d = Math.hypot(dx, dy);
          const touchR = c1.size + c2.size + 1.8;
          if (d > touchR) continue;

          const getCometVel = (cm: Comet) => {
            if (cm.isFlinging) return { vx: cm.flingVx || 0, vy: cm.flingVy || 0 };
            const ang = cm.angle + vortexRotation;
            const rate = cm.speed + 0.0015 + vortexImpulseSpeed;
            return {
              vx: -Math.sin(ang) * cm.radius * 1.2 * rate,
              vy: Math.cos(ang) * cm.radius * 0.7 * rate,
            };
          };
          const v1 = getCometVel(c1);
          const v2 = getCometVel(c2);
          const rvx = v1.vx - v2.vx;
          const rvy = v1.vy - v2.vy;
          const relSpd = Math.hypot(rvx, rvy);
          const safeD = d > 0.01 ? d : 1;
          const nx = d > 0.01 ? dx / safeD : 1;
          const ny = d > 0.01 ? dy / safeD : 0;
          const closingVn = -(rvx * nx + rvy * ny);

          // Completely direct high-overlap impact -> both shatter into small dust
          if (d <= (c1.size + c2.size) * 0.58 && (closingVn > 1.25 || relSpd > 1.85)) {
            const mx = (p1.x + p2.x) * 0.5;
            const my = (p1.y + p2.y) * 0.5;
            playCelestialTierSound('absorb', sfxVolumeRef.current);
            ripples.push({
              x: mx,
              y: my,
              radius: 2,
              maxRadius: 24,
              alpha: 0.75,
              speed: 2.8,
              lineWidth: 1.2,
              color: '#cbd5e1',
            });
            for (let sp = 0; sp < 8; sp++) {
              const ang = (Math.PI * 2 * sp) / 8 + (Math.random() - 0.5) * 0.4;
              sparks.push({
                x: mx,
                y: my,
                vx: Math.cos(ang) * (0.7 + Math.random() * 1.8),
                vy: Math.sin(ang) * (0.7 + Math.random() * 1.8),
                alpha: 0.85,
                size: 1.1,
                color: sp % 3 === 0 ? c1.color : sp % 3 === 1 ? c2.color : '#cbd5e1',
              });
            }
            for (let db = 0; db < 6; db++) {
              const ang = (Math.PI * 2 * db) / 6 + (Math.random() - 0.5) * 0.4;
              breakupDebris.push({
                x: mx,
                y: my,
                vx: Math.cos(ang) * (0.6 + Math.random() * 1.5),
                vy: Math.sin(ang) * (0.6 + Math.random() * 1.5),
                alpha: 0.82,
                size: 0.9,
                color: db % 2 === 0 ? '#cbd5e1' : '#94a3b8',
              });
            }

            // Remove/recycle higher index first so lower index stays valid
            recycleOrRemoveStdComet(j);
            recycleOrRemoveStdComet(k);
            if (j >= comets.length) j = comets.length;
            break;
          }

          // Grazing deflection
          if (
            relSpd > 0.16 &&
            (!c1.cometGrazeCooldownUntil || now >= c1.cometGrazeCooldownUntil) &&
            (!c2.cometGrazeCooldownUntil || now >= c2.cometGrazeCooldownUntil)
          ) {
            c1.cometGrazeCooldownUntil = now + 380;
            c2.cometGrazeCooldownUntil = now + 380;
            if (c1.isFlinging) {
              c1.flingVx = (c1.flingVx || 0) + nx * 0.95;
              c1.flingVy = (c1.flingVy || 0) + ny * 0.95;
            } else {
              c1.perturbX += nx * 4.5;
              c1.perturbY += ny * 4.5;
            }
            if (c2.isFlinging) {
              c2.flingVx = (c2.flingVx || 0) - nx * 0.95;
              c2.flingVy = (c2.flingVy || 0) - ny * 0.95;
            } else {
              c2.perturbX -= nx * 4.5;
              c2.perturbY -= ny * 4.5;
            }
            const mx = (p1.x + p2.x) * 0.5;
            const my = (p1.y + p2.y) * 0.5;
            for (let sp = 0; sp < 3; sp++) {
              const ang = Math.random() * Math.PI * 2;
              sparks.push({
                x: mx,
                y: my,
                vx: Math.cos(ang) * (0.6 + Math.random() * 1.1),
                vy: Math.sin(ang) * (0.6 + Math.random() * 1.1),
                alpha: 0.72,
                size: 0.95,
                color: sp % 2 === 0 ? c1.color : c2.color,
              });
            }
          }
        }
      }

      // Orbiting Gas Giant Reddish-White Moons: behave like an Earth on collisions (orbiting or while flung)
      for (let gIdx = comets.length - 1; gIdx >= 0; gIdx--) {
        const gasBody = comets[gIdx];
        if (!gasBody || gasBody.specialType !== 'gas_giant' || !gasBody.moons || gasBody.moons.length === 0 || gasBody.isHeld) {
          continue;
        }
        const gPos = getCometPos(gasBody, dynamicCenterX, dynamicCenterY);
        for (let mIdx = gasBody.moons.length - 1; mIdx >= 0; mIdx--) {
          const moon = gasBody.moons[mIdx];
          const mPos = getGasGiantMoonPos(gasBody, gPos.x, gPos.y, moon);
          let moonConsumed = false;

          // Hot Red Orbiting Moon cools back down to reddish-white when soaked in the bottom Nebula
          if (moon.isHotRed) {
            const mNebulaY = getConcaveBaseY(mPos.x);
            if (mPos.y >= mNebulaY - 18) {
              moon.coolTimer = (moon.coolTimer || 0) + 16.67 * ts;
              if (Math.random() < 0.35) {
                sparks.push({
                  x: mPos.x + (Math.random() - 0.5) * 10,
                  y: mPos.y + (Math.random() - 0.5) * 10,
                  vx: (Math.random() - 0.5) * 1.1,
                  vy: -Math.random() * 1.6,
                  alpha: 0.85,
                  size: 1.2,
                  color: Math.random() > 0.5 ? '#38bdf8' : '#e0f2fe',
                });
              }
              if (moon.coolTimer >= 2200) {
                moon.isHotRed = false;
                moon.coolTimer = 0;
                gasBody.pulseAnim = 1.0;
                playCelestialTierSound('dock', sfxVolumeRef.current);
                ripples.push({
                  x: mPos.x,
                  y: mPos.y,
                  radius: moon.size + 1,
                  maxRadius: 44,
                  alpha: 0.9,
                  speed: 3.0,
                  lineWidth: 1.6,
                  color: '#38bdf8',
                });
              }
            } else if (moon.coolTimer && moon.coolTimer > 0) {
              moon.coolTimer = Math.max(0, moon.coolTimer - 32 * ts);
            }
          }

          // Check Central Black Hole proximity for orbiting Moon:
          // - Too close -> immediate event-horizon absorption
          // - Grazing Black Hole tidal zone -> detaches into Black Hole orbit and tears apart over 30s
          const mDistCenter = Math.hypot(mPos.x - dynamicCenterX, mPos.y - dynamicCenterY);
          const mRelX = (mPos.x - dynamicCenterX) / 1.2;
          const mRelY = (mPos.y - dynamicCenterY) / 0.7;
          const mEllipR = Math.hypot(mRelX, mRelY);
          if (mDistCenter <= EVENT_HORIZON_R + moon.size + 4) {
            centralAuraScaleBonus += 2.2;
            centralAuraShakeBonus += 1.0;
            playCelestialTierSound('earth', sfxVolumeRef.current);
            const isWaterM = Boolean(moon.hasWater && !moon.isHotRed);
            ripples.push({
              x: dynamicCenterX,
              y: dynamicCenterY,
              radius: 8,
              maxRadius: 105,
              alpha: 0.95,
              speed: 3.8,
              lineWidth: 2.2,
              color: moon.isHotRed ? '#ef4444' : isWaterM ? '#7dd3fc' : '#38bdf8',
            });
            for (let sp = 0; sp < 14; sp++) {
              const ang = (Math.PI * 2 * sp) / 14;
              sparks.push({
                x: mPos.x,
                y: mPos.y,
                vx: Math.cos(ang) * (Math.random() * 2.2 + 0.8),
                vy: Math.sin(ang) * (Math.random() * 2.2 + 0.8),
                alpha: 0.92,
                size: 1.5,
                color: moon.isHotRed
                  ? sp % 2 === 0
                    ? '#dc2626'
                    : '#f97316'
                  : isWaterM
                    ? sp % 2 === 0
                      ? '#38bdf8'
                      : '#7dd3fc'
                    : sp % 2 === 0
                      ? '#ffe4e6'
                      : '#00f2fe',
              });
            }
            if (moon.isHotRed || isWaterM) {
              for (let db = 0; db < 8; db++) {
                const ang = (Math.PI * 2 * db) / 8;
                breakupDebris.push({
                  x: mPos.x,
                  y: mPos.y,
                  vx: Math.cos(ang) * (1.5 + Math.random() * 2.8),
                  vy: Math.sin(ang) * (1.5 + Math.random() * 2.8),
                  alpha: 0.94,
                  size: Math.random() * 1.8 + 1.0,
                  color: moon.isHotRed
                    ? db % 3 === 0
                      ? '#dc2626'
                      : db % 3 === 1
                        ? '#ef4444'
                        : '#f97316'
                    : db % 3 === 0
                      ? '#0ea5e9'
                      : db % 3 === 1
                        ? '#38bdf8'
                        : '#7dd3fc',
                });
              }
            }
            gasBody.moons.splice(mIdx, 1);
            continue;
          } else if (mEllipR <= TIDAL_DISRUPTION_R + 18 || mDistCenter <= EVENT_HORIZON_R + 46) {
            playCelestialTierSound('absorb', sfxVolumeRef.current);
            ripples.push({
              x: mPos.x,
              y: mPos.y,
              radius: moon.size + 2,
              maxRadius: 68,
              alpha: 0.9,
              speed: 3.2,
              lineWidth: 1.8,
              color: moon.isHotRed ? '#ef4444' : '#00f2fe',
            });
            comets.push({
              angle: Math.atan2(mRelY, mRelX) - vortexRotation,
              radius: Math.max(EVENT_HORIZON_R + 12, mEllipR),
              originalRadius: Math.max(EVENT_HORIZON_R + 12, mEllipR),
              speed: (gasBody.speed >= 0 ? 1 : -1) * 0.012,
              size: moon.size,
              alpha: 1.0,
              originalSize: moon.size,
              perturbX: 0,
              perturbY: 0,
              isBreakingApart: false,
              destructionProgress: 0,
              color: moon.isHotRed ? '#ef4444' : '#fff1f2',
              isPermanent: true,
              specialType: 'earth',
              isRedWhiteMoon: true,
              isWaterMoon: moon.hasWater,
              hasMoonRing: moon.hasRing,
              isHotRedMoon: moon.isHotRed,
              ringDust: moon.ringDust,
              isTidalTearing: true,
              tidalTearProgress: 0,
              mass: 1.4,
            });
            gasBody.moons.splice(mIdx, 1);
            continue;
          }

          for (let k = comets.length - 1; k >= 0; k--) {
            if (k === gIdx) continue;
            const prey = comets[k];
            if (!prey || prey.isHeld) continue;

            const preyPos = getCometPos(prey, dynamicCenterX, dynamicCenterY);
            const tx = preyPos.x;
            const ty = preyPos.y;
            const dMoon = Math.hypot(mPos.x - tx, mPos.y - ty);

            // Orbiting Moon <-> Another Gas Giant's Orbiting Moon collision (behaves like Earth + Earth -> Red Planet + Spaceship!)
            if (prey.specialType === 'gas_giant' && prey.moons && prey.moons.length > 0) {
              let hitOtherMoon = false;
              for (let omIdx = prey.moons.length - 1; omIdx >= 0; omIdx--) {
                const otherMoon = prey.moons[omIdx];
                const omPos = getGasGiantMoonPos(prey, tx, ty, otherMoon);
                if (Math.hypot(mPos.x - omPos.x, mPos.y - omPos.y) <= moon.size + otherMoon.size + 3.5) {
                  const collideX = (mPos.x + omPos.x) * 0.5;
                  const collideY = (mPos.y + omPos.y) * 0.5;
                  const cRx = (collideX - dynamicCenterX) / 1.2;
                  const cRy = (collideY - dynamicCenterY) / 0.7;
                  const cRad = Math.max(TIDAL_DISRUPTION_R + 14, Math.hypot(cRx, cRy));
                  const hadHotRed = Boolean(moon.isHotRed || otherMoon.isHotRed);

                  comets.push({
                    angle: Math.atan2(cRy, cRx) - vortexRotation,
                    radius: cRad,
                    originalRadius: cRad,
                    speed: (gasBody.speed >= 0 ? 1 : -1) * 0.0022,
                    size: 10,
                    originalSize: 10,
                    alpha: 1.0,
                    perturbX: 0,
                    perturbY: 0,
                    isBreakingApart: false,
                    destructionProgress: 0,
                    color: '#ef4444',
                    isPermanent: true,
                    specialType: 'red_planet',
                    mass: 2.4,
                    pulseAnim: 1.0,
                  });

                  playCelestialTierSound('redplanet', sfxVolumeRef.current);
                  ripples.push({
                    x: collideX,
                    y: collideY,
                    radius: 8,
                    maxRadius: 130,
                    alpha: 0.95,
                    speed: 4.0,
                    lineWidth: 2.8,
                    color: '#ef4444',
                  });
                  for (let sp = 0; sp < 16; sp++) {
                    const ang = (Math.PI * 2 * sp) / 16;
                    sparks.push({
                      x: collideX,
                      y: collideY,
                      vx: Math.cos(ang) * (Math.random() * 3.0 + 1.0),
                      vy: Math.sin(ang) * (Math.random() * 3.0 + 1.0),
                      alpha: 0.95,
                      size: 1.8,
                      color: hadHotRed ? (sp % 2 === 0 ? '#dc2626' : '#f97316') : '#ef4444',
                    });
                  }
                  if (hadHotRed) {
                    for (let db = 0; db < 10; db++) {
                      const ang = (Math.PI * 2 * db) / 10 + (Math.random() - 0.5) * 0.3;
                      breakupDebris.push({
                        x: collideX,
                        y: collideY,
                        vx: Math.cos(ang) * (1.8 + Math.random() * 3.2),
                        vy: Math.sin(ang) * (1.8 + Math.random() * 3.2),
                        alpha: 0.96,
                        size: Math.random() * 2.0 + 1.2,
                        color: db % 3 === 0 ? '#dc2626' : db % 3 === 1 ? '#ef4444' : '#f97316',
                      });
                    }
                  }

                  const escAng = Math.atan2(collideY - dynamicCenterY, collideX - dynamicCenterX) + (Math.random() - 0.5) * 0.5;
                  const shipSpd = 5.2 + Math.random() * 1.5;
                  spaceships.push({
                    x: collideX + Math.cos(escAng) * 19.0,
                    y: collideY + Math.sin(escAng) * 19.0,
                    vx: Math.cos(escAng) * shipSpd,
                    vy: Math.sin(escAng) * shipSpd,
                    angle: escAng,
                    alpha: 1.0,
                    exhaust: [],
                    ageMs: 0,
                  });
                  playCelestialTierSound('spaceship', sfxVolumeRef.current);

                  prey.moons.splice(omIdx, 1);
                  gasBody.moons.splice(mIdx, 1);
                  moonConsumed = true;
                  hitOtherMoon = true;
                  break;
                }
              }
              if (hitOtherMoon) break;
            }

            // Check ring-plane grazing BEFORE core contact radius check
            if (prey.specialType === 'gas_giant' && !prey.hasNoRings && dMoon > prey.size + moon.size + 1) {
              const rR = prey.ringRadius || 27;
              if (!moon.hasRing && dMoon <= rR + moon.size + 6) {
                const cosR = Math.cos(0.35);
                const sinR = Math.sin(0.35);
                const relX = mPos.x - tx;
                const relY = mPos.y - ty;
                const lx = relX * cosR - relY * sinR;
                const ly = relX * sinR + relY * cosR;
                const rTilt = prey.ringTilt || 0.42;
                const ellipR = Math.hypot(lx, ly / rTilt);
                if (ellipR >= rR * 0.72 && ellipR <= rR * 1.18) {
                  moon.hasRing = true;
                  gasBody.pulseAnim = 1.0;
                  playCelestialTierSound('dock', sfxVolumeRef.current);
                  ripples.push({
                    x: mPos.x,
                    y: mPos.y,
                    radius: moon.size + 2,
                    maxRadius: 48,
                    alpha: 0.9,
                    speed: 3.0,
                    lineWidth: 1.6,
                    color: '#ec4899',
                  });
                  for (let sp = 0; sp < 8; sp++) {
                    const ang = (Math.PI * 2 * sp) / 8;
                    sparks.push({
                      x: mPos.x,
                      y: mPos.y,
                      vx: Math.cos(ang) * (Math.random() * 1.8 + 0.6),
                      vy: Math.sin(ang) * (Math.random() * 1.8 + 0.6),
                      alpha: 0.9,
                      size: 1.3,
                      color: sp % 2 === 0 ? '#ec4899' : '#38bdf8',
                    });
                  }
                }
              }
            } else if (prey.specialType === 'sun' && prey.hasRings && dMoon > prey.size + moon.size + 1) {
              const rR = Math.max(prey.ringRadius || 26, prey.size * 2.0);
              if ((!moon.isHotRed || moon.hasWater) && dMoon <= rR + moon.size + 6) {
                const cosR = Math.cos(0.35);
                const sinR = Math.sin(0.35);
                const relX = mPos.x - tx;
                const relY = mPos.y - ty;
                const lx = relX * cosR - relY * sinR;
                const ly = relX * sinR + relY * cosR;
                const rTilt = prey.ringTilt || 0.42;
                const ellipR = Math.hypot(lx, ly / rTilt);
                if (ellipR >= rR * 0.74 && ellipR <= rR * 1.16) {
                  const hadWater = Boolean(moon.hasWater);
                  moon.hasWater = false;
                  moon.isHotRed = true;
                  gasBody.pulseAnim = 1.0;
                  playCelestialTierSound(hadWater ? 'absorb' : 'sun', sfxVolumeRef.current);
                  ripples.push({
                    x: mPos.x,
                    y: mPos.y,
                    radius: moon.size + 2,
                    maxRadius: hadWater ? 58 : 52,
                    alpha: 0.92,
                    speed: 3.2,
                    lineWidth: 1.8,
                    color: hadWater ? '#bae6fd' : '#ef4444',
                  });
                  for (let sp = 0; sp < (hadWater ? 14 : 10); sp++) {
                    const ang = hadWater ? -Math.PI * 0.5 + (Math.random() - 0.5) * 2.2 : (Math.PI * 2 * sp) / 10;
                    sparks.push({
                      x: mPos.x,
                      y: mPos.y,
                      vx: Math.cos(ang) * (hadWater ? 0.9 + Math.random() * 1.8 : Math.random() * 2.1 + 0.7),
                      vy: Math.sin(ang) * (hadWater ? 1.1 + Math.random() * 2.0 : Math.random() * 2.1 + 0.7) - (hadWater ? 0.45 : 0),
                      alpha: 0.95,
                      size: hadWater ? 1.45 + Math.random() * 0.85 : 1.4,
                      color: hadWater
                        ? sp % 3 === 0
                          ? '#ffffff'
                          : sp % 3 === 1
                            ? '#e0f2fe'
                            : '#bae6fd'
                        : sp % 2 === 0
                          ? '#ef4444'
                          : '#fb923c',
                    });
                  }
                }
              }
            }

            // Ringed Orbiting Moon captures touching standard comets into 2-minute ring dust; Hyper-Fast comets temporarily scrape its rings
            if (moon.hasRing && !prey.specialType && dMoon > moon.size + prey.size + 0.6) {
              const mr = moon.size * 1.9;
              if (dMoon <= mr + prey.size + 4) {
                const cosR = Math.cos(0.35);
                const sinR = Math.sin(0.35);
                const relX = tx - mPos.x;
                const relY = ty - mPos.y;
                const lx = relX * cosR - relY * sinR;
                const ly = relX * sinR + relY * cosR;
                const ellipR = Math.hypot(lx, ly / 0.42);
                if (ellipR >= mr * 0.7 && ellipR <= mr * 1.22) {
                  if (prey.isHyperFast) {
                    if (!prey.ringScrapeCooldownUntil || now > prey.ringScrapeCooldownUntil) {
                      prey.ringScrapeCooldownUntil = now + 220;
                      moon.ringGrazeAngle = Math.atan2(ly / 0.42, lx);
                      moon.ringGrazeTimerMs = 1500;
                      playCelestialTierSound('hyper', sfxVolumeRef.current);
                      for (let sp = 0; sp < 6; sp++) {
                        const ang = (Math.PI * 2 * sp) / 6;
                        sparks.push({
                          x: tx,
                          y: ty,
                          vx: Math.cos(ang) * (Math.random() * 1.9 + 0.6),
                          vy: Math.sin(ang) * (Math.random() * 1.9 + 0.6),
                          alpha: 0.9,
                          size: 1.2,
                          color: sp % 2 === 0 ? '#00f2fe' : '#ec4899',
                        });
                      }
                    }
                    continue;
                  }
                  if (!moon.ringDust) moon.ringDust = [];
                  spawnRingDustFromComet(
                    moon.ringDust,
                    Math.atan2(ly / 0.42, lx),
                    prey.color || '#ec4899',
                    '#00f2fe'
                  );
                  const prevLen = comets.length;
                  recycleOrRemoveComet(k, comets, initialCometCount, maxDimension);
                  if (comets.length < prevLen && k < gIdx) gIdx--;
                  continue;
                }
              }
            }

            if (dMoon > moon.size + prey.size + 3.5) continue;

            if (prey.specialType === 'ice_planet') {
              // Ice Planet x Orbiting Moon -> Orbiting Moon with Water!
              moon.hasWater = true;
              moon.isHotRed = false;
              moon.size = Math.min(moon.size + 0.35, 5.2);
              gasBody.pulseAnim = 1.0;
              playCelestialTierSound('dock', sfxVolumeRef.current);
              ripples.push(
                { x: mPos.x, y: mPos.y, radius: moon.size + 1, maxRadius: 72, alpha: 0.94, speed: 3.4, lineWidth: 2.0, color: '#0284c7' },
                { x: mPos.x, y: mPos.y, radius: moon.size, maxRadius: 52, alpha: 0.88, speed: 2.8, lineWidth: 1.5, color: '#bae6fd' }
              );
              for (let sp = 0; sp < 14; sp++) {
                const ang = (Math.PI * 2 * sp) / 14;
                sparks.push({
                  x: mPos.x,
                  y: mPos.y,
                  vx: Math.cos(ang) * (Math.random() * 2.4 + 0.8),
                  vy: Math.sin(ang) * (Math.random() * 2.4 + 0.8),
                  alpha: 0.92,
                  size: 1.45,
                  color: sp % 3 === 0 ? '#0284c7' : sp % 3 === 1 ? '#38bdf8' : '#ffffff',
                });
              }
              comets.splice(k, 1);
              if (k < gIdx) gIdx--;
              continue;
            }

            if (!prey.specialType) {
              // Orbiting Moon absorbs standard / hyper-fast comets just like an Earth
              moon.size = Math.min(moon.size * 1.03, 5.2);
              gasBody.pulseAnim = 1.0;
              if (prey.isHyperFast) {
                playCelestialTierSound('hyper', sfxVolumeRef.current);
                ripples.push({
                  x: tx,
                  y: ty,
                  radius: 4,
                  maxRadius: 72,
                  alpha: 0.95,
                  speed: 4.5,
                  lineWidth: 2.2,
                  color: '#00f2fe',
                });
                for (let s = 0; s < 10; s++) {
                  const ang = (Math.PI * 2 * s) / 10 + (Math.random() - 0.5) * 0.25;
                  sparks.push({
                    x: tx,
                    y: ty,
                    vx: Math.cos(ang) * (Math.random() * 3.0 + 1.2),
                    vy: Math.sin(ang) * (Math.random() * 3.0 + 1.2),
                    alpha: 0.95,
                    size: 1.4,
                    color: s % 2 === 0 ? '#e0ffff' : '#00f2fe',
                  });
                }
              } else {
                playCelestialTierSound('absorb', sfxVolumeRef.current);
                sparks.push({
                  x: tx,
                  y: ty,
                  vx: (Math.random() - 0.5) * 2.2,
                  vy: (Math.random() - 0.5) * 2.2,
                  alpha: 0.9,
                  size: 1.5,
                  color: prey.color || '#00f2fe',
                });
              }

              if (prey.isPermanent || prey.isHyperFast || comets.length > initialCometCount) {
                comets.splice(k, 1);
                if (k < gIdx) gIdx--;
              } else {
                prey.radius = maxDimension;
                prey.originalRadius = maxDimension;
                prey.angle = Math.random() * Math.PI * 2;
                prey.size = prey.originalSize;
                prey.alpha = Math.random() * 0.5 + 0.25;
                prey.speed = 0.002 + Math.random() * 0.003;
                prey.perturbX = 0;
                prey.perturbY = 0;
                prey.isBreakingApart = false;
                prey.destructionProgress = 0;
              }
              continue;
            }

            if (prey.specialType === 'earth') {
              if (prey.isLivingEarth) {
                // Large Living Earth nukes incoming Moon into debris AND slightly enlarges the Gas Giant / Super Gas Giant's rings!
                const isWaterM = Boolean(moon.hasWater && !moon.isHotRed);
                playCelestialTierSound('supernova', sfxVolumeRef.current);
                ripples.push(
                  { x: mPos.x, y: mPos.y, radius: 5, maxRadius: 115, alpha: 1.0, speed: 7.0, lineWidth: 3.8, color: '#ffffff' },
                  { x: mPos.x, y: mPos.y, radius: 7, maxRadius: 180, alpha: 0.95, speed: 5.6, lineWidth: 3.2, color: isWaterM ? '#38bdf8' : '#fbbf24' },
                  { x: mPos.x, y: mPos.y, radius: 8, maxRadius: 220, alpha: 0.88, speed: 4.6, lineWidth: 2.4, color: isWaterM ? '#7dd3fc' : '#ef4444' }
                );
                const mColors = isWaterM
                  ? ['#e0f2fe', '#bae6fd', '#7dd3fc', '#38bdf8', '#fbbf24', '#ffffff']
                  : ['#ffffff', '#fef08a', '#fbbf24', '#f97316', '#ef4444', '#ffe4e6'];
                for (let sp = 0; sp < 34; sp++) {
                  const ang = (Math.PI * 2 * sp) / 34 + (Math.random() - 0.5) * 0.25;
                  const spd = 2.2 + Math.random() * 5.6;
                  sparks.push({
                    x: mPos.x,
                    y: mPos.y,
                    vx: Math.cos(ang) * spd,
                    vy: Math.sin(ang) * spd,
                    alpha: 1.0,
                    size: Math.random() * 2.2 + 1.2,
                    color: mColors[sp % mColors.length],
                  });
                }
                for (let db = 0; db < 14; db++) {
                  const ang = (Math.PI * 2 * db) / 14 + (Math.random() - 0.5) * 0.35;
                  const spd = 1.6 + Math.random() * 3.8;
                  breakupDebris.push({
                    x: mPos.x,
                    y: mPos.y,
                    vx: Math.cos(ang) * spd,
                    vy: Math.sin(ang) * spd,
                    alpha: 0.96,
                    size: Math.random() * 2.0 + 1.2,
                    color: moon.isHotRed
                      ? db % 3 === 0
                        ? '#dc2626'
                        : db % 3 === 1
                          ? '#ef4444'
                          : '#f97316'
                      : isWaterM
                        ? db % 3 === 0
                          ? '#0ea5e9'
                          : db % 3 === 1
                            ? '#38bdf8'
                            : '#7dd3fc'
                        : db % 2 === 0
                          ? '#ffe4e6'
                          : '#f87171',
                  });
                }
                gasBody.hasNoRings = false;
                gasBody.ringRadius = Math.min(gasBody.size * 2.75, Math.max(27, gasBody.ringRadius || 27) + 3.2);
                gasBody.pulseAnim = 1.0;
                gasBody.moons.splice(mIdx, 1);
                moonConsumed = true;
                break;
              }

              // Orbiting Moon + Earth (or Detached Moon) -> Red Planet + escaping Retro Spaceship
              const collideX = (mPos.x + tx) / 2;
              const collideY = (mPos.y + ty) / 2;
              const hadHotMoon = Boolean(moon.isHotRed || prey.isHotRedMoon);
              prey.specialType = 'red_planet';
              prey.isLivingEarth = false;
              prey.isRedWhiteMoon = false;
              prey.hasSlimRing = false;
              prey.slimRingRemainingMs = 0;
              prey.hasMoonRing = false;
              prey.isHotRedMoon = false;
              prey.frostLevel = 0;
              prey.frostDust = undefined;
              prey.nebulaHoverTimer = 0;
              prey.size = 10;
              prey.originalSize = 10;
              prey.mass = 2.4;
              prey.speed = Math.sign(prey.speed || 1) * 0.0022;
              prey.color = '#ef4444';
              prey.pulseAnim = 1.0;

              playCelestialTierSound('redplanet', sfxVolumeRef.current);
              ripples.push({
                x: collideX,
                y: collideY,
                radius: 8,
                maxRadius: 130,
                alpha: 0.95,
                speed: 4.0,
                lineWidth: 2.8,
                color: '#ef4444',
              });
              for (let sp = 0; sp < 16; sp++) {
                const ang = (Math.PI * 2 * sp) / 16;
                sparks.push({
                  x: collideX,
                  y: collideY,
                  vx: Math.cos(ang) * (Math.random() * 3.0 + 1.0),
                  vy: Math.sin(ang) * (Math.random() * 3.0 + 1.0),
                  alpha: 0.95,
                  size: 1.8,
                  color: hadHotMoon ? (sp % 2 === 0 ? '#dc2626' : '#f97316') : '#ef4444',
                });
              }
              if (hadHotMoon) {
                for (let db = 0; db < 10; db++) {
                  const ang = (Math.PI * 2 * db) / 10 + (Math.random() - 0.5) * 0.3;
                  breakupDebris.push({
                    x: collideX,
                    y: collideY,
                    vx: Math.cos(ang) * (1.8 + Math.random() * 3.2),
                    vy: Math.sin(ang) * (1.8 + Math.random() * 3.2),
                    alpha: 0.96,
                    size: Math.random() * 2.0 + 1.2,
                    color: db % 3 === 0 ? '#dc2626' : db % 3 === 1 ? '#ef4444' : '#f97316',
                  });
                }
              }

              const escapeAngle = Math.atan2(collideY - dynamicCenterY, collideX - dynamicCenterX) + (Math.random() - 0.5) * 0.5;
              const shipSpeed = 5.2 + Math.random() * 1.5;
              const launchOffset = prey.size + 9.0;
              spaceships.push({
                x: tx + Math.cos(escapeAngle) * launchOffset,
                y: ty + Math.sin(escapeAngle) * launchOffset,
                vx: Math.cos(escapeAngle) * shipSpeed,
                vy: Math.sin(escapeAngle) * shipSpeed,
                angle: escapeAngle,
                alpha: 1.0,
                exhaust: [],
                ageMs: 0,
              });
              playCelestialTierSound('spaceship', sfxVolumeRef.current);

              gasBody.moons.splice(mIdx, 1);
              moonConsumed = true;
              break;
            }

            if (prey.specialType === 'red_planet') {
              // Orbiting Moon + Red Planet -> Terraforming Red Planet (+ bigger/longer & dual ships if already mid-terraform)
              const collideX = (mPos.x + tx) / 2;
              const collideY = (mPos.y + ty) / 2;
              const wasMidTerraform = Boolean(prey.terraformingStage);

              if (!prey.bodyId) {
                prey.bodyId = nextCelestialId++;
              }
              prey.specialType = 'red_planet';
              prey.isLivingEarth = false;
              prey.isRedWhiteMoon = false;
              prey.speed = Math.sign(prey.speed || 1) * 0.002;
              prey.color = '#ef4444';
              prey.pulseAnim = 1.0;

              if (wasMidTerraform) {
                prey.size = Math.min(16.8, Math.max(prey.size, 11.8) + 1.5);
                prey.originalSize = prey.size;
                prey.mass = (prey.mass || 2.8) + 0.85;
                prey.terraformStageScale = Math.min(2.6, (prey.terraformStageScale || 1.0) + 0.5);
                prey.terraformFinalEarthSize = Math.min(
                  17.2,
                  Math.max(prey.terraformFinalEarthSize || 12.2, prey.size + 0.7)
                );
              } else {
                prey.size = Math.max(prey.size, 11.8);
                prey.originalSize = prey.size;
                prey.mass = Math.max(prey.mass || 2.4, 2.8);
                prey.terraformingStage = 'blue_shift';
                prey.terraformBlueProgress = 0;
                prey.terraformGreenProgress = 0;
                prey.terraformStageScale = 1.0;
                prey.terraformFinalEarthSize = Math.max(12.2, prey.size + 0.4);
              }

              playCelestialTierSound('redplanet', sfxVolumeRef.current);
              ripples.push(
                {
                  x: collideX,
                  y: collideY,
                  radius: 10,
                  maxRadius: wasMidTerraform ? 180 : 150,
                  alpha: 0.95,
                  speed: 4.2,
                  lineWidth: 3.0,
                  color: '#38bdf8',
                },
                {
                  x: collideX,
                  y: collideY,
                  radius: 8,
                  maxRadius: wasMidTerraform ? 145 : 120,
                  alpha: 0.9,
                  speed: 3.6,
                  lineWidth: 2.4,
                  color: '#ef4444',
                }
              );
              for (let sp = 0; sp < 18; sp++) {
                const ang = (Math.PI * 2 * sp) / 18;
                sparks.push({
                  x: collideX,
                  y: collideY,
                  vx: Math.cos(ang) * (Math.random() * 3.0 + 1.1),
                  vy: Math.sin(ang) * (Math.random() * 3.0 + 1.1),
                  alpha: 0.95,
                  size: 1.8,
                  color: sp % 2 === 0 ? '#38bdf8' : '#ef4444',
                });
              }

              const escapeAngle = Math.atan2(collideY - dynamicCenterY, collideX - dynamicCenterX) + (Math.random() - 0.5) * 0.45;
              const shipSpeed = 5.4 + Math.random() * 1.4;
              const launchOffset = prey.size + 9.0;
              spaceships.push({
                x: tx + Math.cos(escapeAngle) * launchOffset,
                y: ty + Math.sin(escapeAngle) * launchOffset,
                vx: Math.cos(escapeAngle) * shipSpeed,
                vy: Math.sin(escapeAngle) * shipSpeed,
                angle: escapeAngle,
                alpha: 1.0,
                exhaust: [],
                isTerraformShip: true,
                targetPlanetId: prey.bodyId,
                isReturning: false,
                ageMs: 0,
              });

              if (wasMidTerraform) {
                const secondAngle = escapeAngle + (Math.random() > 0.5 ? 0.65 : -0.65);
                spaceships.push({
                  x: mPos.x + Math.cos(secondAngle) * (moon.size + 7.5),
                  y: mPos.y + Math.sin(secondAngle) * (moon.size + 7.5),
                  vx: Math.cos(secondAngle) * shipSpeed,
                  vy: Math.sin(secondAngle) * shipSpeed,
                  angle: secondAngle,
                  alpha: 1.0,
                  exhaust: [],
                  isTerraformShip: true,
                  targetPlanetId: prey.bodyId,
                  isReturning: false,
                  ageMs: 0,
                });
              }
              playCelestialTierSound('spaceship', sfxVolumeRef.current);

              gasBody.moons.splice(mIdx, 1);
              moonConsumed = true;
              break;
            }

            if (
              prey.specialType === 'sun' ||
              prey.specialType === 'hawking_star' ||
              prey.specialType === 'blackhole' ||
              prey.specialType === 'gas_giant'
            ) {
              // Higher-tier body swallows the orbiting Moon just as it swallows Earth
              prey.pulseAnim = 1.0;
              prey.size = Math.min(prey.size * 1.01, prey.originalSize * 1.5);
              if (prey.specialType === 'blackhole') {
                prey.absorptionCount = (prey.absorptionCount || 1) + 1;
              }
              const isWaterM = Boolean(moon.hasWater && !moon.isHotRed);
              playCelestialTierSound('absorb', sfxVolumeRef.current);
              ripples.push({
                x: mPos.x,
                y: mPos.y,
                radius: moon.size,
                maxRadius: 56,
                alpha: 0.9,
                speed: 3.4,
                lineWidth: 2.0,
                color: moon.isHotRed
                  ? '#ef4444'
                  : isWaterM
                    ? '#38bdf8'
                    : prey.specialType === 'sun'
                      ? '#fbbf24'
                      : prey.specialType === 'gas_giant'
                        ? '#ec4899'
                        : '#00f2fe',
              });
              for (let sp = 0; sp < 8; sp++) {
                const ang = (Math.PI * 2 * sp) / 8;
                sparks.push({
                  x: mPos.x,
                  y: mPos.y,
                  vx: Math.cos(ang) * (Math.random() * 2.2 + 0.8),
                  vy: Math.sin(ang) * (Math.random() * 2.2 + 0.8),
                  alpha: 0.9,
                  size: 1.4,
                  color: moon.isHotRed
                    ? sp % 2 === 0
                      ? '#dc2626'
                      : '#f97316'
                    : isWaterM
                      ? sp % 2 === 0
                        ? '#38bdf8'
                        : '#7dd3fc'
                      : sp % 2 === 0
                        ? '#ffe4e6'
                        : '#00f2fe',
                });
              }
              if (moon.isHotRed || isWaterM) {
                for (let db = 0; db < 8; db++) {
                  const ang = (Math.PI * 2 * db) / 8 + (Math.random() - 0.5) * 0.3;
                  breakupDebris.push({
                    x: mPos.x,
                    y: mPos.y,
                    vx: Math.cos(ang) * (1.6 + Math.random() * 2.8),
                    vy: Math.sin(ang) * (1.6 + Math.random() * 2.8),
                    alpha: 0.94,
                    size: Math.random() * 1.8 + 1.0,
                    color: moon.isHotRed
                      ? db % 3 === 0
                        ? '#dc2626'
                        : db % 3 === 1
                          ? '#ef4444'
                          : '#f97316'
                      : db % 3 === 0
                        ? '#0ea5e9'
                        : db % 3 === 1
                          ? '#38bdf8'
                          : '#7dd3fc',
                  });
                }
              }
              gasBody.moons.splice(mIdx, 1);
              moonConsumed = true;
              break;
            }
          }
          if (moonConsumed) continue;
        }
      }

      // HOLD TO CREATE COMETS: If holding still in open space outside vortex & nebula, stream comets
      if (
        isPointerDown &&
        !holdCandidate &&
        !holdCandidateShip &&
        !heldBody &&
        !heldSpaceship &&
        !isUiInteractionActive() &&
        !isInsideExcludedZone(pointerX, pointerY) &&
        !(strokeDistance > 45 && now - lastSwipeMoveTime < 80) &&
        now - holdStartTime > 200
      ) {
        if (now - lastCometSpawnTime > 160) {
          lastCometSpawnTime = now;
          if (comets.length < 180) {
            spawnCometAtPoint(pointerX, pointerY);
          }
        }
      }

      ctx.globalAlpha = 1.0;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.fillRect(0, 0, width, height);

      // FIND ACTIVE BLACK HOLES & HAWKING STARS IN NEBULA REGION FOR TEMPORARY DUST SUCTION
      const activeNebulaBlackHoles: { x: number; y: number; r: number }[] = [];
      for (let b = 0; b < comets.length; b++) {
        const cb = comets[b];
        if (cb.specialType === 'blackhole' || cb.specialType === 'hawking_star') {
          let bx = dynamicCenterX + cb.perturbX + Math.cos(cb.angle + vortexRotation) * cb.radius * 1.2;
          let by = dynamicCenterY + cb.perturbY + Math.sin(cb.angle + vortexRotation) * (cb.radius * 0.7);
          if ((cb.isHeld || cb.isFlinging) && cb.flingPosX !== undefined && cb.flingPosY !== undefined) {
            bx = cb.flingPosX;
            by = cb.flingPosY;
          }
          const concaveYAtX = getConcaveBaseY(bx);
          if (by >= concaveYAtX - 55) {
            const suctionR = cb.specialType === 'hawking_star' ? 85 + (cb.hawkingProgress || 0) * 35 : 120;
            activeNebulaBlackHoles.push({ x: bx, y: by, r: suctionR });
          }
        }
      }

      // LUMINOUS STARDUST NEBULA PARTICLES (Fluid elastic scroll motion; strictly anchored above blue line; ONLY Nebula bounces off bottom Music Bar & Track Navigator outlines)
      const pageBottomY = getPageBottomViewportY();
      const rawScrollStep = pageBottomY - prevNebulaBottomY;
      prevNebulaBottomY = pageBottomY;
      if (Math.abs(pageBottomY - smoothNebulaAnchorY) > height * 0.9) {
        smoothNebulaAnchorY = pageBottomY;
      } else {
        smoothNebulaAnchorY += (pageBottomY - smoothNebulaAnchorY) * 0.28;
        if (Math.abs(pageBottomY - smoothNebulaAnchorY) < 0.25) {
          smoothNebulaAnchorY = pageBottomY;
        }
      }
      const clampedStep = Math.max(-65, Math.min(65, rawScrollStep));
      smoothNebulaScrollVel = smoothNebulaScrollVel * 0.78 + clampedStep * 0.22;
      smoothNebulaArchOffset += (Math.max(-18, Math.min(24, smoothNebulaScrollVel * 1.15)) - smoothNebulaArchOffset) * 0.16;

      for (let n = 0; n < nebulaDustParticles.length; n++) {
        const pt = nebulaDustParticles[n];
        const dustX = pt.normX * width;
        const curveBaseY = getConcaveBaseY(dustX, smoothNebulaAnchorY);
        const floatX = Math.cos(now * pt.driftSpeed * 0.8 + pt.driftOffset) * 5;
        const floatY = Math.sin(now * pt.driftSpeed + pt.driftOffset) * 12;

        // Subtle fluid dust buoyancy when scrolling up/down so stardust billows smoothly without snapping
        if (Math.abs(smoothNebulaScrollVel) > 0.08) {
          const inertiaFactor = 0.032 + (pt.size / 3.0) * 0.025 + Math.sin(pt.normX * Math.PI) * 0.022;
          pt.vy -= smoothNebulaScrollVel * inertiaFactor;
        }

        // Smooth spring-damped motion around home position
        pt.vx *= decay92;
        pt.vy *= decay90;
        pt.vx -= pt.ox * 0.022 * ts;
        pt.vy -= pt.oy * 0.024 * ts;
        pt.ox += pt.vx * ts;
        pt.oy = Math.max(-55, Math.min(35, pt.oy + pt.vy * ts));

        let targetX = Math.max(2, Math.min(width - 2, dustX + floatX + pt.ox));
        let targetY: number;

        if (pt.isCorner && pt.cornerRelY !== undefined) {
          // Distribute seamlessly from curve down to the blue line in both corners
          const availableH = Math.max(20, smoothNebulaAnchorY - curveBaseY + 6);
          targetY = Math.min(pageBottomY - 2, curveBaseY + pt.cornerRelY * availableH + floatY * 0.45 + pt.oy);
        } else {
          targetY = Math.min(pageBottomY - 2, curveBaseY + pt.baseRelY + floatY + pt.oy);
        }

        // ONLY THE NEBULA bounces off the outline of the Music Bar and Track Navigator when both are at the bottom (no blue visual impact)
        if (isAtBottomHud && activeOutlineRects.length > 0) {
          const pad = Math.max(1.5, pt.size);
          for (let r = 0; r < activeOutlineRects.length; r++) {
            const rect = activeOutlineRects[r];
            if (
              targetX >= rect.left - pad &&
              targetX <= rect.right + pad &&
              targetY >= rect.top - pad &&
              targetY <= rect.bottom + pad
            ) {
              const dTop = Math.abs(targetY - (rect.top - pad));
              const dBottom = Math.abs(rect.bottom + pad - targetY);
              const dLeft = Math.abs(targetX - (rect.left - pad));
              const dRight = Math.abs(rect.right + pad - targetX);
              const minD = Math.min(dTop, dBottom, dLeft, dRight);

              if (minD === dBottom) {
                const push = rect.bottom + pad + 1 - targetY;
                targetY = rect.bottom + pad + 1;
                pt.oy += push;
                pt.vy = Math.max(1.3, Math.abs(pt.vy) * 0.9);
              } else if (minD === dTop) {
                const push = targetY - (rect.top - pad - 1);
                targetY = rect.top - pad - 1;
                pt.oy -= push;
                pt.vy = -Math.max(1.3, Math.abs(pt.vy) * 0.9);
              } else if (minD === dLeft) {
                const push = targetX - (rect.left - pad - 1);
                targetX = rect.left - pad - 1;
                pt.ox -= push;
                pt.vx = -Math.max(1.3, Math.abs(pt.vx) * 0.9);
              } else {
                const push = rect.right + pad + 1 - targetX;
                targetX = rect.right + pad + 1;
                pt.ox += push;
                pt.vx = Math.max(1.3, Math.abs(pt.vx) * 0.9);
              }

              if (now - pt.lastOutlineBounceTime > 160) {
                pt.lastOutlineBounceTime = now;
                triggerOutlineBounce(pt.size);
              }
              break;
            }
          }
        }

        // Check suction by any black hole dragged into the nebula
        let isBeingEaten = false;
        for (let b = 0; b < activeNebulaBlackHoles.length; b++) {
          const bh = activeNebulaBlackHoles[b];
          const distToBh = Math.hypot(targetX - bh.x, targetY - bh.y);
          if (distToBh < bh.r) {
            isBeingEaten = true;
            pt.eatenProgress = Math.min(1.0, pt.eatenProgress + 0.08 * ts);
            // Gravitationally pull coordinate towards black hole center
            targetX += (bh.x - targetX) * pt.eatenProgress * 0.45;
            targetY += (bh.y - targetY) * pt.eatenProgress * 0.45;
            break;
          }
        }

        if (!isBeingEaten && pt.eatenProgress > 0) {
          // Black hole left nebula: smoothly restore debris
          pt.eatenProgress = Math.max(0, pt.eatenProgress - 0.02 * ts);
        }

        // Skip drawing particles outside viewport (nebula stays strictly at page bottom)
        if (targetY < -12 || targetY > height + 12) continue;

        const renderAlpha = pt.alpha * (1 - pt.eatenProgress * 0.95);
        if (renderAlpha > 0.02) {
          ctx.globalAlpha = renderAlpha;
          drawGlowDot(
            targetX,
            targetY,
            pt.size * (1 - pt.eatenProgress * 0.6),
            pt.color,
            pt.color,
            6
          );
        }
      }

      // Apply scroll-reveal opacity cleanly to vortex & orbital entities while keeping nebula crisp
      ctx.globalAlpha = vortexRevealAlpha;

      // 1. Concentric Vortex Ellipses with phone gyroscope 3D perspective warp
      const perspectiveScaleX = 1.2 + (gyroTiltX * 0.003);
      const perspectiveScaleY = Math.max(0.45, 0.7 + (gyroTiltY * 0.003));

      for (let r = 40; r < maxDimension; r += 80) {
        ctx.beginPath();
        ctx.ellipse(dynamicCenterX, dynamicCenterY, r * perspectiveScaleX, r * perspectiveScaleY, vortexRotation, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(0, 242, 254, ${0.04 + (1 - r / (width * 0.5)) * 0.08})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // 2. CENTRAL VORTEX / BLACK HOLE CORE & BEAT-REACTIVE AURA
      // Music beat extraction (only active if music is playing and audible)
      const musicBeatEnergy = getMusicBeatEnergy(
        audioRef.current,
        isPlaying,
        musicVolumeRef.current
      );

      // Music Beat Aura Shaking: ONLY and very minorly but violently shakes the aura of the vortex/blackhole in the middle
      // Beat kicks create rapid violent micro-jitter and electric tremor strictly confined to the surrounding aura
      const auraBeatShake = musicBeatEnergy * 3.4;
      const auraJitterX = (Math.random() - 0.5) * (1.2 + auraBeatShake * 1.8 + centralAuraShakeBonus * 0.8);
      const auraJitterY = (Math.random() - 0.5) * (1.2 + auraBeatShake * 1.8 + centralAuraShakeBonus * 0.8);
      const auraCenterX = dynamicCenterX + auraJitterX;
      const auraCenterY = dynamicCenterY + auraJitterY;

      // Outer pulsating gravitational distortion glow (aura outermost layer)
      const pulseR =
        TIDAL_DISRUPTION_R +
        centralAuraScaleBonus * 1.6 +
        Math.sin(now * 0.035) * 2.8 +
        musicBeatEnergy * 4.2 +
        (Math.random() - 0.5) * (1.2 + auraBeatShake);

      ctx.beginPath();
      ctx.arc(auraCenterX, auraCenterY, Math.max(10, pulseR), 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0, 242, 254, ${Math.min(0.28, 0.035 + centralAuraScaleBonus * 0.015 + musicBeatEnergy * 0.04)})`;
      ctx.fill();

      // Relativistic ergosphere / accretion aura ring rotating slowly with beat-reactive jitter
      ctx.save();
      ctx.translate(auraCenterX, auraCenterY);
      ctx.rotate(blackHoleRotation);

      // 4 Relativistic photon arcs forming the glowing aura corona
      for (let a = 0; a < 4; a++) {
        const arcStart = (Math.PI / 2) * a;
        ctx.beginPath();
        ctx.arc(0, 0, (EVENT_HORIZON_R + 6) + Math.sin(now * 0.02 + a) * 0.8 + musicBeatEnergy * 1.4, arcStart, arcStart + Math.PI * 0.35);
        ctx.strokeStyle = `rgba(0, 242, 254, ${0.35 + (a % 2 === 0 ? 0.25 : 0.05) + musicBeatEnergy * 0.22})`;
        ctx.lineWidth = 1.5;
        ctx.shadowBlur = 10 + musicBeatEnergy * 6;
        ctx.shadowColor = '#00f2fe';
        ctx.stroke();
      }

      // Gravitational distortion spikes extending outwards from the aura (reduced to 2 subtle, faint streaks)
      for (let s = 0; s < 2; s++) {
        const spikeAng = Math.PI * s + blackHoleRotation;
        const innerR = EVENT_HORIZON_R + 2;
        const outerR = EVENT_HORIZON_R + 5 * currentHorizonScale + Math.random() * 2 + musicBeatEnergy * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(spikeAng) * innerR, Math.sin(spikeAng) * innerR);
        ctx.lineTo(Math.cos(spikeAng) * outerR, Math.sin(spikeAng) * outerR);
        ctx.strokeStyle = `rgba(0, 242, 254, ${0.25 + musicBeatEnergy * 0.15})`;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
      ctx.restore();

      // Black hole central event horizon and singularity stay firmly centered at dynamicCenterX, dynamicCenterY
      const horizonTremor = (Math.random() - 0.5) * 0.6;
      ctx.beginPath();
      ctx.arc(dynamicCenterX, dynamicCenterY, EVENT_HORIZON_R + 2.5 + horizonTremor, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(0, 242, 254, 0.85)';
      ctx.lineWidth = 1.5;
      ctx.shadowBlur = 14;
      ctx.shadowColor = '#00f2fe';
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Pure black singularity core firmly at the center
      ctx.beginPath();
      ctx.arc(dynamicCenterX, dynamicCenterY, EVENT_HORIZON_R, 0, Math.PI * 2);
      ctx.fillStyle = '#000000';
      ctx.fill();

      // Gradual settling of absorbed aura & shake
      centralAuraScaleBonus *= decay999;
      centralAuraShakeBonus *= decay997;

      // 3. COMETS / PARTICLES SIMULATION & RENDERING
      for (let i = comets.length - 1; i >= 0; i--) {
        const p = comets[i];

        // Orbit update with smooth friction on perturbations (scaled by timeScale)
        if (!p.isHeld && !p.isHyperFast) {
          p.angle += p.speed * ts;
          p.perturbX *= decay96;
          p.perturbY *= decay96;
        }

        // Advance rotating rings & captured 2-minute comet ring dust
        if (
          p.specialType === 'gas_giant' ||
          (p.specialType === 'sun' && p.hasRings) ||
          (p.specialType === 'earth' && (p.hasSlimRing || p.hasLameRings || p.hasMoonRing))
        ) {
          p.ringAngle = ((p.ringAngle || 0) + 0.025 * ts) % (Math.PI * 2);
        }
        if (p.ringGrazeTimerMs && p.ringGrazeTimerMs > 0) {
          p.ringGrazeTimerMs = Math.max(0, p.ringGrazeTimerMs - 16.67 * ts);
        }
        if (p.frostDust && p.frostDust.length > 0) {
          for (let fd = 0; fd < p.frostDust.length; fd++) {
            p.frostDust[fd].angle = (p.frostDust[fd].angle + p.frostDust[fd].speed * ts) % (Math.PI * 2);
          }
        }
        if (p.ringDust && p.ringDust.length > 0) {
          for (let rd = p.ringDust.length - 1; rd >= 0; rd--) {
            const dSpec = p.ringDust[rd];
            dSpec.angle = (dSpec.angle + dSpec.speed * ts) % (Math.PI * 2);
            dSpec.remainingMs -= 16.67 * ts;
            if (dSpec.remainingMs <= 0) {
              p.ringDust.splice(rd, 1);
            }
          }
        }
        if (p.specialType === 'gas_giant' && p.moons && p.moons.length > 0) {
          for (let m = 0; m < p.moons.length; m++) {
            const moon = p.moons[m];
            moon.angle = (moon.angle + moon.speed * ts) % (Math.PI * 2);
            if (moon.ringGrazeTimerMs && moon.ringGrazeTimerMs > 0) {
              moon.ringGrazeTimerMs = Math.max(0, moon.ringGrazeTimerMs - 16.67 * ts);
            }
            if (moon.ringDust && moon.ringDust.length > 0) {
              for (let rd = moon.ringDust.length - 1; rd >= 0; rd--) {
                const dSpec = moon.ringDust[rd];
                dSpec.angle = (dSpec.angle + dSpec.speed * ts) % (Math.PI * 2);
                dSpec.remainingMs -= 16.67 * ts;
                if (dSpec.remainingMs <= 0) {
                  moon.ringDust.splice(rd, 1);
                }
              }
            }
          }
        }

        // Advance Hawking star internal absorption (consumes sun over 2 minutes / 120,000ms)
        if (p.specialType === 'hawking_star') {
          p.hawkingProgress = Math.min(1.0, (p.hawkingProgress || 0) + (16.67 * ts) / 120000);
          if (p.hawkingProgress >= 1.0) {
            // Internal black hole finishes consuming the star -> collapses into mini black hole!
            p.specialType = 'blackhole';
            p.hasYellowDisk = false;
            p.absorbedSunsForDisk = 0;
            p.hasViolentHawkingAura = true;
            p.size = 9.2;
            p.originalSize = 9.2;
            p.mass = 3.0;
            p.pulseAnim = 1.0;
            playCelestialTierSound('blackhole', sfxVolumeRef.current);
            ripples.push({
              x: dynamicCenterX + p.perturbX + Math.cos(p.angle + vortexRotation) * p.radius * 1.2,
              y: dynamicCenterY + p.perturbY + Math.sin(p.angle + vortexRotation) * (p.radius * 0.7),
              radius: 8,
              maxRadius: 130,
              alpha: 1.0,
              speed: 4.2,
              lineWidth: 3.0,
              color: '#00f2fe',
            });
          }
        }

        // Hyper-fast comet clean 2D gravitational slingshot physics
        if (p.isHyperFast) {
          if (!p.hyperHistory) p.hyperHistory = [];
          if (!p.isHeld && !p.isFlinging && p.hyperX !== undefined && p.hyperY !== undefined) {
            const toCx = dynamicCenterX - p.hyperX;
            const toCy = dynamicCenterY - p.hyperY;
            const distSq = toCx * toCx + toCy * toCy;
            const dist = Math.sqrt(distSq) || 1;
            // Smooth softened central gravity so trajectory bends cleanly without sudden velocity spikes or kinks
            const grav = (950 * currentHorizonScale) / (distSq + 3200);
            p.hyperVx = (p.hyperVx || 0) + (toCx / dist) * grav * ts;
            p.hyperVy = (p.hyperVy || 0) + (toCy / dist) * grav * ts;

            const curSpd = Math.hypot(p.hyperVx, p.hyperVy);
            if (curSpd > 16) {
              p.hyperVx = (p.hyperVx / curSpd) * 16;
              p.hyperVy = (p.hyperVy / curSpd) * 16;
            }

            p.hyperX += p.hyperVx * ts;
            p.hyperY += p.hyperVy * ts;

            if (activeBounceLine) {
              const bodyR = Math.max(2, p.size || 2);
              if (
                p.hyperX >= activeBounceLine.left &&
                p.hyperX <= activeBounceLine.right &&
                p.hyperY + bodyR >= activeBounceLine.y &&
                p.hyperY - bodyR <= activeBounceLine.y + 24 &&
                (p.hyperVy || 0) > 0
              ) {
                p.hyperY = activeBounceLine.y - bodyR;
                p.hyperVy = -Math.max(1.5, Math.abs(p.hyperVy || 0) * 0.92);
                p.hyperVx = (p.hyperVx || 0) * 0.96;
                p.lastLineBounceTime = now;
                triggerLineBounce(p.hyperX, activeBounceLine.y, p.size || 2.5);
              }
            }

            p.radius = Math.hypot(
              (p.hyperX - dynamicCenterX) / 1.2,
              (p.hyperY - dynamicCenterY) / 0.7
            );
            p.angle =
              Math.atan2((p.hyperY - dynamicCenterY) / 0.7, (p.hyperX - dynamicCenterX) / 1.2) -
              vortexRotation;

            const lastH = p.hyperHistory[p.hyperHistory.length - 1];
            if (!lastH || Math.hypot(p.hyperX - lastH.x, p.hyperY - lastH.y) >= 1.5) {
              p.hyperHistory.push({ x: p.hyperX, y: p.hyperY });
              if (p.hyperHistory.length > 18) {
                p.hyperHistory.shift();
              }
            }

            // Discard cleanly once beyond outer viewport & heading outward
            const exitDist = Math.max(width, height) * 0.92;
            const dotOutward = (p.hyperX - dynamicCenterX) * p.hyperVx + (p.hyperY - dynamicCenterY) * p.hyperVy;
            if (dist > exitDist && dotOutward > 0) {
              comets.splice(i, 1);
              continue;
            }
          } else if (p.isHeld && p.hyperHistory.length > 0) {
            p.hyperHistory.shift();
          }
        }

        // Compute screen coordinates
        let pos = getCometPos(p, dynamicCenterX, dynamicCenterY);
        let x = pos.x;
        let y = pos.y;

        // Orbiting comets, planets, suns, hawking stars & black holes bounce cleanly off Blue Bounce Line
        if (
          activeBounceLine &&
          !p.isHeld &&
          !p.isFlinging &&
          !p.isHyperFast &&
          x >= activeBounceLine.left &&
          x <= activeBounceLine.right
        ) {
          const bodyR = Math.max(2, p.size || 2);
          if (
            y + bodyR >= activeBounceLine.y &&
            y - bodyR <= activeBounceLine.y + 30 &&
            (!p.lastLineBounceTime || now - p.lastLineBounceTime > 160)
          ) {
            const orbAng = p.angle + vortexRotation;
            const totalAngRate = p.speed + 0.0015 + vortexImpulseSpeed;
            const orbVx = -Math.sin(orbAng) * p.radius * 1.2 * totalAngRate;
            const orbVy = Math.cos(orbAng) * p.radius * 0.7 * totalAngRate;
            p.isFlinging = true;
            p.flingPosX = x;
            p.flingPosY = activeBounceLine.y - bodyR;
            p.flingVx = orbVx * 0.92;
            p.flingVy = -Math.max(1.6, Math.abs(orbVy) * 0.92);
            p.lastLineBounceTime = now;
            x = p.flingPosX;
            y = p.flingPosY;
            triggerLineBounce(x, activeBounceLine.y, p.size || 2);
          }
        }

        // Black Hole Gravity: Natural orbital decay
        if (!p.isBreakingApart && !p.isHyperFast && !p.isHeld && !p.isFlinging) {
          p.radius -= (p.specialType ? 0.08 : 0.16) * ts;
        }

        // RED PLANET IN CONCAVE NEBULA: Condenses into Jupiter-like Gas Giant with moving nebula rings (smoothly fades outside)
        if (p.specialType === 'red_planet') {
          const curveBottomY = getConcaveBaseY(x);
          if (y >= curveBottomY - 18) {
            p.nebulaHoverTimer = (p.nebulaHoverTimer || 0) + 16.67 * ts;

            // Condensation ionized sparks
            if (Math.random() < 0.45) {
              sparks.push({
                x: x + (Math.random() - 0.5) * 22,
                y: y + (Math.random() - 0.5) * 22,
                vx: (Math.random() - 0.5) * 1.5,
                vy: -Math.random() * 2.2,
                alpha: 0.9,
                size: 1.5,
                color: Math.random() > 0.5 ? '#f472b6' : '#38bdf8',
              });
            }

            // After 3 seconds (3000ms) in Nebula zone: Form Jupiter Gas Giant!
            // Moves only slightly slower than a red planet (0.00185 vs 0.0022)
            if (p.nebulaHoverTimer >= 3000) {
              p.specialType = 'gas_giant';
              p.size = 14;
              p.originalSize = 14;
              p.mass = 3.6;
              p.speed = Math.sign(p.speed || 1) * 0.00185;
              p.color = '#d97706';
              p.ringRadius = 27;
              p.ringTilt = 0.42;
              p.ringAngle = 0;
              p.nebulaHoverTimer = 0;
              p.terraformingStage = undefined;
              p.terraformBlueProgress = 0;
              p.terraformGreenProgress = 0;
              p.isLivingEarth = false;
              p.pulseAnim = 1.0;

              playCelestialTierSound('gasgiant', sfxVolumeRef.current);

              ripples.push({
                x,
                y,
                radius: 12,
                maxRadius: 170,
                alpha: 1.0,
                speed: 4.5,
                lineWidth: 3.5,
                color: '#ec4899',
              });
              ripples.push({
                x,
                y,
                radius: 10,
                maxRadius: 130,
                alpha: 0.85,
                speed: 3.5,
                lineWidth: 2.5,
                color: '#00f2fe',
              });
            }
          } else if (p.nebulaHoverTimer && p.nebulaHoverTimer > 0) {
            // Smoothly fade out pink condensation charge ring when leaving the Nebula
            p.nebulaHoverTimer = Math.max(0, p.nebulaHoverTimer - 32 * ts);
          }

          // Advance Earth+Red Planet Terraforming Timeline (30s blue shift -> 60s greening, scaled if boosted by 2nd Earth)
          const tfScale = p.terraformStageScale || 1.0;
          if (p.terraformingStage === 'blue_shift') {
            p.terraformBlueProgress = Math.min(1, (p.terraformBlueProgress || 0) + (16.67 * ts) / (30000 * tfScale));
            if (p.terraformBlueProgress >= 1) {
              p.terraformingStage = 'awaiting_ship';
            }
          } else if (p.terraformingStage === 'greening') {
            p.terraformGreenProgress = Math.min(1, (p.terraformGreenProgress || 0) + (16.67 * ts) / (60000 * tfScale));
            const gProg = p.terraformGreenProgress;
            const targetFinalSize = Math.max(12.2, p.terraformFinalEarthSize || p.size, p.size);
            p.size = Math.max(p.size, 11.8 + gProg * (targetFinalSize - 11.8));
            p.originalSize = p.size;

            if (gProg >= 1) {
              p.specialType = 'earth';
              p.isLivingEarth = true;
              p.terraformingStage = undefined;
              p.size = targetFinalSize;
              p.originalSize = targetFinalSize;
              p.mass = Math.max(3.6, p.mass || 3.6);
              p.color = '#0ea5e9';
              p.speed = Math.sign(p.speed || 1) * 0.0011;
              p.pulseAnim = 1.0;

              playCelestialTierSound('earth', sfxVolumeRef.current);
              ripples.push({
                x,
                y,
                radius: 12,
                maxRadius: 135,
                alpha: 0.95,
                speed: 3.8,
                lineWidth: 2.5,
                color: '#22c55e',
              });
              for (let s = 0; s < 14; s++) {
                const ang = (Math.PI * 2 * s) / 14;
                sparks.push({
                  x,
                  y,
                  vx: Math.cos(ang) * (Math.random() * 2.2 + 0.8),
                  vy: Math.sin(ang) * (Math.random() * 2.2 + 0.8),
                  alpha: 0.9,
                  size: 1.6,
                  color: s % 2 === 0 ? '#38bdf8' : '#22c55e',
                });
              }
            }
          }

          // Ice-Planet cooling process: gradually cools hot Red Planet back into a normal Earth!
          if (p.isCoolingToEarth) {
            p.coolToEarthProgress = Math.min(1, (p.coolToEarthProgress || 0) + (16.67 * ts) / 25000);
            if (Math.random() < 0.25) {
              sparks.push({
                x: x + (Math.random() - 0.5) * p.size * 1.6,
                y: y + (Math.random() - 0.5) * p.size * 1.6,
                vx: (Math.random() - 0.5) * 0.9,
                vy: -Math.random() * 1.1,
                alpha: 0.78,
                size: 1.2,
                color: Math.random() > 0.45 ? '#bae6fd' : '#ffffff',
              });
            }
            if (p.coolToEarthProgress >= 1) {
              p.specialType = 'earth';
              p.isLivingEarth = false;
              p.isCoolingToEarth = false;
              p.coolToEarthProgress = 0;
              p.terraformingStage = undefined;
              p.terraformBlueProgress = 0;
              p.terraformGreenProgress = 0;
              p.size = 10;
              p.originalSize = 10;
              p.mass = 2.0;
              p.color = '#38bdf8';
              p.speed = Math.sign(p.speed || 1) * 0.001;
              p.pulseAnim = 1.0;

              playCelestialTierSound('earth', sfxVolumeRef.current);
              ripples.push({
                x,
                y,
                radius: 10,
                maxRadius: 120,
                alpha: 0.95,
                speed: 3.6,
                lineWidth: 2.2,
                color: '#38bdf8',
              });
              for (let s = 0; s < 14; s++) {
                const ang = (Math.PI * 2 * s) / 14;
                sparks.push({
                  x,
                  y,
                  vx: Math.cos(ang) * (Math.random() * 2.2 + 0.8),
                  vy: Math.sin(ang) * (Math.random() * 2.2 + 0.8),
                  alpha: 0.9,
                  size: 1.5,
                  color: s % 2 === 0 ? '#38bdf8' : '#22c55e',
                });
              }
            }
          }
        }

        // RINGLESS GAS GIANT / SUPER GAS GIANT IN CONCAVE NEBULA: Regains moving nebula rings after 3s soak!
        if (p.specialType === 'gas_giant' && p.hasNoRings) {
          const curveBottomY = getConcaveBaseY(x);
          if (y >= curveBottomY - 18) {
            p.nebulaHoverTimer = (p.nebulaHoverTimer || 0) + 16.67 * ts;
            if (Math.random() < 0.4) {
              sparks.push({
                x: x + (Math.random() - 0.5) * 24,
                y: y + (Math.random() - 0.5) * 24,
                vx: (Math.random() - 0.5) * 1.4,
                vy: -Math.random() * 2.0,
                alpha: 0.9,
                size: 1.5,
                color: Math.random() > 0.5 ? '#f472b6' : '#38bdf8',
              });
            }
            if (p.nebulaHoverTimer >= 3000) {
              p.hasNoRings = false;
              p.ringRadius = Math.max(32, p.size * 1.95);
              p.ringTilt = 0.42;
              p.ringAngle = 0;
              p.nebulaHoverTimer = 0;
              p.pulseAnim = 1.0;

              playCelestialTierSound('gasgiant', sfxVolumeRef.current);
              ripples.push(
                { x, y, radius: p.size + 4, maxRadius: 150, alpha: 1.0, speed: 4.4, lineWidth: 3.2, color: '#ec4899' },
                { x, y, radius: p.size + 2, maxRadius: 115, alpha: 0.85, speed: 3.5, lineWidth: 2.2, color: '#00f2fe' }
              );
            }
          } else if (p.nebulaHoverTimer && p.nebulaHoverTimer > 0) {
            p.nebulaHoverTimer = Math.max(0, p.nebulaHoverTimer - 32 * ts);
          }
        }

        // EARTH IN CONCAVE NEBULA FOR 3s -> Acquires slim ring that slowly dissipates over 2 minutes (120,000ms)
        if (p.specialType === 'earth' && !p.isRedWhiteMoon) {
          if (p.shieldTimerMs && p.shieldTimerMs > 0) {
            p.shieldTimerMs = Math.max(0, p.shieldTimerMs - 16.67 * ts);
          }
          if (p.propellerTimerMs && p.propellerTimerMs > 0) {
            p.propellerTimerMs = Math.max(0, p.propellerTimerMs - 16.67 * ts);
          }
          if (p.hasSlimRing && p.slimRingRemainingMs !== undefined) {
            p.slimRingRemainingMs = Math.max(0, p.slimRingRemainingMs - 16.67 * ts);
            if (p.slimRingRemainingMs <= 0) {
              p.hasSlimRing = false;
            }
          }

          const curveBottomY = getConcaveBaseY(x);
          if (y >= curveBottomY - 18) {
            if (!p.hasSlimRing) {
              p.nebulaHoverTimer = (p.nebulaHoverTimer || 0) + 16.67 * ts;
              if (Math.random() < 0.35) {
                sparks.push({
                  x: x + (Math.random() - 0.5) * 18,
                  y: y + (Math.random() - 0.5) * 18,
                  vx: (Math.random() - 0.5) * 1.2,
                  vy: -Math.random() * 1.8,
                  alpha: 0.85,
                  size: 1.3,
                  color: Math.random() > 0.5 ? '#38bdf8' : '#f472b6',
                });
              }

              if (p.nebulaHoverTimer >= 3000) {
                p.hasSlimRing = true;
                p.slimRingRemainingMs = 120000;
                p.ringTilt = 0.36;
                p.ringAngle = 0;
                p.nebulaHoverTimer = 0;
                p.pulseAnim = 1.0;

                playCelestialTierSound('dock', sfxVolumeRef.current);
                ripples.push({
                  x,
                  y,
                  radius: p.size + 2,
                  maxRadius: 96,
                  alpha: 0.92,
                  speed: 3.6,
                  lineWidth: 2.0,
                  color: '#38bdf8',
                });
                ripples.push({
                  x,
                  y,
                  radius: p.size,
                  maxRadius: 78,
                  alpha: 0.82,
                  speed: 3.0,
                  lineWidth: 1.6,
                  color: '#ec4899',
                });
              }
            }
          } else if (p.nebulaHoverTimer && p.nebulaHoverTimer > 0) {
            p.nebulaHoverTimer = Math.max(0, p.nebulaHoverTimer - 32 * ts);
          }
        }

        // DETACHED HOT RED MOON IN NEBULA: Cools back down to normal reddish-white Moon
        if (p.specialType === 'earth' && p.isRedWhiteMoon && p.isHotRedMoon) {
          const curveBottomY = getConcaveBaseY(x);
          if (y >= curveBottomY - 18) {
            p.nebulaHoverTimer = (p.nebulaHoverTimer || 0) + 16.67 * ts;
            if (Math.random() < 0.35) {
              sparks.push({
                x: x + (Math.random() - 0.5) * 12,
                y: y + (Math.random() - 0.5) * 12,
                vx: (Math.random() - 0.5) * 1.1,
                vy: -Math.random() * 1.6,
                alpha: 0.85,
                size: 1.25,
                color: Math.random() > 0.5 ? '#38bdf8' : '#e0f2fe',
              });
            }
            if (p.nebulaHoverTimer >= 2200) {
              p.isHotRedMoon = false;
              p.color = '#fff1f2';
              p.nebulaHoverTimer = 0;
              p.pulseAnim = 1.0;
              playCelestialTierSound('dock', sfxVolumeRef.current);
              ripples.push({
                x,
                y,
                radius: p.size + 1,
                maxRadius: 48,
                alpha: 0.9,
                speed: 3.0,
                lineWidth: 1.8,
                color: '#38bdf8',
              });
            }
          } else if (p.nebulaHoverTimer && p.nebulaHoverTimer > 0) {
            p.nebulaHoverTimer = Math.max(0, p.nebulaHoverTimer - 32 * ts);
          }
        }

        // ICE PLANET IN NEBULA: Thaws into persistent white nebula dust
        if (p.specialType === 'ice_planet' && !p.isHeld) {
          const curveBottomY = getConcaveBaseY(x);
          if (y >= curveBottomY - 18) {
            p.nebulaHoverTimer = (p.nebulaHoverTimer || 0) + 16.67 * ts;
            if (Math.random() < 0.42) {
              sparks.push({
                x: x + (Math.random() - 0.5) * 16,
                y: y + (Math.random() - 0.5) * 16,
                vx: (Math.random() - 0.5) * 1.4,
                vy: -Math.random() * 2.0,
                alpha: 0.9,
                size: 1.4,
                color: Math.random() > 0.35 ? '#ffffff' : '#e0f2fe',
              });
            }
            if (p.nebulaHoverTimer >= 2200) {
              playCelestialTierSound('absorb', sfxVolumeRef.current);
              ripples.push({
                x,
                y,
                radius: p.size + 1,
                maxRadius: 68,
                alpha: 0.92,
                speed: 3.6,
                lineWidth: 2.0,
                color: '#ffffff',
              });
              const baseNormX = Math.max(0.02, Math.min(0.98, x / Math.max(1, width)));
              const relYFromCurve = Math.max(-28, Math.min(34, y - curveBottomY));
              for (let w = 0; w < 32; w++) {
                nebulaDustParticles.push({
                  normX: Math.max(0.01, Math.min(0.99, baseNormX + (Math.random() - 0.5) * 0.085)),
                  baseRelY: relYFromCurve + (Math.random() - 0.5) * 26,
                  isCorner: false,
                  x,
                  y,
                  ox: (Math.random() - 0.5) * 14,
                  oy: (Math.random() - 0.5) * 10,
                  vx: (Math.random() - 0.5) * 2.0,
                  vy: -0.6 - Math.random() * 1.4,
                  lastOutlineBounceTime: 0,
                  color: w % 4 === 0 ? '#f8fafc' : '#ffffff',
                  size: Math.random() * 2.1 + 0.85,
                  alpha: Math.random() * 0.45 + 0.48,
                  driftSpeed: Math.random() * 0.0012 + 0.0006,
                  driftOffset: Math.random() * Math.PI * 2,
                  eatenProgress: 0,
                });
              }
              if (nebulaDustParticles.length > 680) {
                nebulaDustParticles.splice(0, nebulaDustParticles.length - 680);
              }
              comets.splice(i, 1);
              continue;
            }
          } else if (p.nebulaHoverTimer && p.nebulaHoverTimer > 0) {
            p.nebulaHoverTimer = Math.max(0, p.nebulaHoverTimer - 32 * ts);
          }
        }

        // SUN / RINGED SUN IN NEBULA: Slowly dims & shrinks into a less bright Dwarf Star over 10s+ (longer for larger suns)
        if (p.specialType === 'sun' && !p.isDwarfStar && !p.isHeld) {
          const curveBottomY = getConcaveBaseY(x);
          const sunDurationMs = 10000 + Math.max(0, p.size - 10) * 1400;
          if (y >= curveBottomY - 18) {
            p.nebulaHoverTimer = (p.nebulaHoverTimer || 0) + 16.67 * ts;
            p.dwarfProgress = Math.min(1, p.nebulaHoverTimer / sunDurationMs);
            if (Math.random() < 0.35) {
              sparks.push({
                x: x + (Math.random() - 0.5) * (p.size * 1.6),
                y: y + (Math.random() - 0.5) * (p.size * 1.6),
                vx: (Math.random() - 0.5) * 1.2,
                vy: -Math.random() * 1.6,
                alpha: 0.85,
                size: 1.3,
                color: Math.random() > 0.4 ? '#fbbf24' : '#f97316',
              });
            }
            if (p.nebulaHoverTimer >= sunDurationMs) {
              p.isDwarfStar = true;
              p.dwarfProgress = 1;
              p.nebulaHoverTimer = 0;
              p.size = Math.max(6.2, p.size * 0.62);
              p.originalSize = p.size;
              p.mass = Math.max(1.4, (p.mass || 2.2) * 0.65);
              if (p.hasRings) {
                p.ringRadius = Math.max(14, p.size * 1.9);
              }
              p.color = '#d97706';
              p.pulseAnim = 1.0;
              playCelestialTierSound('sun', sfxVolumeRef.current * 0.8);
              ripples.push({
                x,
                y,
                radius: p.size + 2,
                maxRadius: 72,
                alpha: 0.88,
                speed: 3.2,
                lineWidth: 2.0,
                color: '#f59e0b',
              });
            }
          } else if (p.nebulaHoverTimer && p.nebulaHoverTimer > 0) {
            p.nebulaHoverTimer = Math.max(0, p.nebulaHoverTimer - 32 * ts);
            p.dwarfProgress = Math.min(1, p.nebulaHoverTimer / sunDurationMs);
          }
        }

        // HAWKING STAR IN NEBULA: Dissipates solar envelope to form a Super Mini Black Hole (slightly smaller mini black hole)
        if (p.specialType === 'hawking_star' && !p.isHeld) {
          const curveBottomY = getConcaveBaseY(x);
          const hawkNebulaMs = 8000;
          if (y >= curveBottomY - 18) {
            p.nebulaHoverTimer = (p.nebulaHoverTimer || 0) + 16.67 * ts;
            if (Math.random() < 0.42) {
              sparks.push({
                x: x + (Math.random() - 0.5) * 18,
                y: y + (Math.random() - 0.5) * 18,
                vx: (Math.random() - 0.5) * 1.5,
                vy: -Math.random() * 2.0,
                alpha: 0.9,
                size: 1.4,
                color: Math.random() > 0.45 ? '#00f2fe' : '#fbbf24',
              });
            }
            if (p.nebulaHoverTimer >= hawkNebulaMs) {
              p.specialType = 'blackhole';
              p.isSuperMiniBlackHole = true;
              p.hasViolentHawkingAura = false;
              p.hasYellowDisk = false;
              p.absorbedSunsForDisk = 0;
              p.size = 5.4;
              p.originalSize = 5.4;
              p.mass = 2.0;
              p.nebulaHoverTimer = 0;
              p.color = '#00f2fe';
              p.pulseAnim = 1.0;
              playCelestialTierSound('blackhole', sfxVolumeRef.current);
              ripples.push(
                { x, y, radius: 6, maxRadius: 88, alpha: 0.95, speed: 4.0, lineWidth: 2.4, color: '#00f2fe' },
                { x, y, radius: 4, maxRadius: 64, alpha: 0.86, speed: 3.2, lineWidth: 1.8, color: '#fbbf24' }
              );
              for (let sp = 0; sp < 16; sp++) {
                const ang = (Math.PI * 2 * sp) / 16;
                sparks.push({
                  x,
                  y,
                  vx: Math.cos(ang) * (Math.random() * 2.4 + 0.8),
                  vy: Math.sin(ang) * (Math.random() * 2.4 + 0.8),
                  alpha: 0.94,
                  size: 1.5,
                  color: sp % 2 === 0 ? '#fbbf24' : '#00f2fe',
                });
              }
            }
          } else if (p.nebulaHoverTimer && p.nebulaHoverTimer > 0) {
            p.nebulaHoverTimer = Math.max(0, p.nebulaHoverTimer - 32 * ts);
          }
        }

        // DETACHED MOON & BLACK HOLE: If too close, absorbed like normal; if touching outer zone, orbits Black Hole & tears apart over 30 seconds!
        const preCenterDist = Math.hypot(x - dynamicCenterX, y - dynamicCenterY);
        if (!p.isHeld && p.isRedWhiteMoon) {
          if (preCenterDist > EVENT_HORIZON_R + p.size + 4 && (p.isTidalTearing || preCenterDist <= EVENT_HORIZON_R + 48 || p.radius < TIDAL_DISRUPTION_R + 14)) {
            if (!p.isTidalTearing) {
              p.isTidalTearing = true;
              p.tidalTearProgress = 0;
              p.isFlinging = false;
              p.perturbX = 0;
              p.perturbY = 0;
              const mRx = (x - dynamicCenterX) / 1.2;
              const mRy = (y - dynamicCenterY) / 0.7;
              p.angle = Math.atan2(mRy, mRx) - vortexRotation;
              p.radius = Math.max(EVENT_HORIZON_R + 12, Math.hypot(mRx, mRy));
              playCelestialTierSound('absorb', sfxVolumeRef.current);
              ripples.push({
                x,
                y,
                radius: p.size + 2,
                maxRadius: 68,
                alpha: 0.9,
                speed: 3.2,
                lineWidth: 1.8,
                color: p.isHotRedMoon ? '#ef4444' : p.isWaterMoon ? '#38bdf8' : '#00f2fe',
              });
            }
            p.tidalTearProgress = Math.min(1, (p.tidalTearProgress || 0) + (16.67 * ts) / 30000);
            const tProg = p.tidalTearProgress;
            p.speed = Math.sign(p.speed || 1) * (0.012 + tProg * 0.022);
            p.radius = Math.max(EVENT_HORIZON_R + 4, p.radius - 0.028 * ts);
            p.size = Math.max(0.8, p.originalSize * (1 - 0.65 * tProg));
            p.alpha = tProg > 0.75 ? Math.max(0.01, 1 - (tProg - 0.75) / 0.25) : 1.0;

            if (Math.random() < 0.25 + tProg * 0.45) {
              const toCx = dynamicCenterX - x;
              const toCy = dynamicCenterY - y;
              const td = Math.hypot(toCx, toCy) || 1;
              breakupDebris.push({
                x,
                y,
                vx: (toCx / td) * (1.2 + Math.random() * 1.8) + (Math.random() - 0.5) * 1.0,
                vy: (toCy / td) * (1.2 + Math.random() * 1.8) + (Math.random() - 0.5) * 1.0,
                alpha: 0.85,
                size: Math.max(0.6, p.size * 0.42),
                color: p.isHotRedMoon
                  ? '#ef4444'
                  : p.isWaterMoon
                    ? Math.random() > 0.4
                      ? '#38bdf8'
                      : '#7dd3fc'
                    : Math.random() > 0.45
                      ? '#ffe4e6'
                      : '#f87171',
              });
            }
            if (tProg >= 1) {
              p.alpha = 0.01;
            }
          }
        } else if (!p.isHeld && p.radius < TIDAL_DISRUPTION_R) {
          // TIDAL DISRUPTION: Mini Black Holes stay intact & plunge rapidly into core; comets/planets spaghettify
          if (p.specialType === 'blackhole') {
            p.speed = Math.sign(p.speed || 1) * Math.min(0.06, Math.abs(p.speed || 0.001) * (1 + 0.06 * ts));
            p.radius -= 0.75 * ts;
            if (p.isFlinging && p.flingPosX !== undefined && p.flingPosY !== undefined) {
              const toCx = dynamicCenterX - p.flingPosX;
              const toCy = dynamicCenterY - p.flingPosY;
              const cd = Math.hypot(toCx, toCy) || 1;
              p.flingVx = (p.flingVx || 0) + (toCx / cd) * 0.45 * ts;
              p.flingVy = (p.flingVy || 0) + (toCy / cd) * 0.45 * ts;
            }
          } else {
            p.isBreakingApart = true;
            p.destructionProgress += 0.035 * ts;

            playBlackHoleRumble(sfxVolumeRef.current);

            p.speed = Math.sign(p.speed || 1) * Math.min(0.05, Math.abs(p.speed) * (1 + 0.05 * ts));
            p.radius -= 0.45 * ts;

            if (Math.random() < 0.65) {
              const curX = x;
              const curY = y;
              const toSingularityX = dynamicCenterX - curX;
              const toSingularityY = dynamicCenterY - curY;
              const toDist = Math.hypot(toSingularityX, toSingularityY) || 1;

              breakupDebris.push({
                x: curX,
                y: curY,
                vx: (toSingularityX / toDist) * (Math.random() * 2 + 1) + (Math.random() - 0.5) * 1.5,
                vy: (toSingularityY / toDist) * (Math.random() * 2 + 1) + (Math.random() - 0.5) * 1.5,
                alpha: p.alpha * 0.9,
                size: Math.max(0.6, p.size * 0.5),
                color: p.color,
              });
            }

            p.size = Math.max(0.3, p.size * Math.pow(0.95, ts));
            p.alpha = Math.max(0.01, p.alpha * Math.pow(0.93, ts));
          }
        }

        // FULL CONSUMPTION / DIRECT COLLISION WITH CENTRAL VORTEX
        const distToCenter = Math.hypot(x - dynamicCenterX, y - dynamicCenterY);
        const hitHorizon = !p.isHeld && (p.radius <= EVENT_HORIZON_R || distToCenter <= EVENT_HORIZON_R + (p.isRedWhiteMoon ? p.size + 4 : 2) || p.alpha <= 0.02);

        if (hitHorizon) {
          // Special Bodies swallowed by central black hole: Properly scaled and bounded!
          if (p.specialType) {
            if (p.specialType === 'earth') {
              centralAuraScaleBonus += 2.2;
              centralAuraShakeBonus += 1.0;
              playCelestialTierSound('earth', sfxVolumeRef.current);
              ripples.push({
                x: dynamicCenterX,
                y: dynamicCenterY,
                radius: 8,
                maxRadius: 110,
                alpha: 0.95,
                speed: 3.8,
                lineWidth: 2.2,
                color: p.isHotRedMoon ? '#ef4444' : '#38bdf8',
              });
              if (p.isRedWhiteMoon) {
                const isWaterM = Boolean(p.isWaterMoon && !p.isHotRedMoon);
                for (let sp = 0; sp < 14; sp++) {
                  const ang = (Math.PI * 2 * sp) / 14;
                  sparks.push({
                    x,
                    y,
                    vx: Math.cos(ang) * (Math.random() * 2.2 + 0.8),
                    vy: Math.sin(ang) * (Math.random() * 2.2 + 0.8),
                    alpha: 0.92,
                    size: 1.5,
                    color: p.isHotRedMoon
                      ? sp % 2 === 0
                        ? '#dc2626'
                        : '#f97316'
                      : isWaterM
                        ? sp % 2 === 0
                          ? '#38bdf8'
                          : '#7dd3fc'
                        : sp % 2 === 0
                          ? '#ffe4e6'
                          : '#00f2fe',
                  });
                }
                if (p.isHotRedMoon || isWaterM) {
                  for (let db = 0; db < 8; db++) {
                    const ang = (Math.PI * 2 * db) / 8;
                    breakupDebris.push({
                      x,
                      y,
                      vx: Math.cos(ang) * (1.5 + Math.random() * 2.8),
                      vy: Math.sin(ang) * (1.5 + Math.random() * 2.8),
                      alpha: 0.94,
                      size: Math.random() * 1.8 + 1.0,
                      color: p.isHotRedMoon
                        ? db % 3 === 0
                          ? '#dc2626'
                          : db % 3 === 1
                            ? '#ef4444'
                            : '#f97316'
                        : db % 3 === 0
                          ? '#0ea5e9'
                          : db % 3 === 1
                            ? '#38bdf8'
                            : '#7dd3fc',
                    });
                  }
                }
              }
            } else if (p.specialType === 'ice_planet') {
              centralAuraScaleBonus += 1.6;
              centralAuraShakeBonus += 0.8;
              playCelestialTierSound('absorb', sfxVolumeRef.current);
              ripples.push({
                x: dynamicCenterX,
                y: dynamicCenterY,
                radius: 8,
                maxRadius: 96,
                alpha: 0.92,
                speed: 3.6,
                lineWidth: 2.0,
                color: '#bae6fd',
              });
            } else if (p.specialType === 'red_planet') {
              centralAuraScaleBonus += 3.0;
              centralAuraShakeBonus += 1.5;
              playCelestialTierSound('redplanet', sfxVolumeRef.current);
              ripples.push({
                x: dynamicCenterX,
                y: dynamicCenterY,
                radius: 10,
                maxRadius: 130,
                alpha: 0.95,
                speed: 4.2,
                lineWidth: 2.8,
                color: '#ef4444',
              });
            } else if (p.specialType === 'gas_giant') {
              centralAuraScaleBonus += 4.5;
              centralAuraShakeBonus += 2.2;
              playCelestialTierSound('gasgiant', sfxVolumeRef.current);
              ripples.push({
                x: dynamicCenterX,
                y: dynamicCenterY,
                radius: 12,
                maxRadius: 150,
                alpha: 0.95,
                speed: 4.8,
                lineWidth: 3.2,
                color: '#ec4899',
              });
            } else if (p.specialType === 'sun' || p.specialType === 'hawking_star') {
              centralAuraScaleBonus += 4.0;
              centralAuraShakeBonus += 2.0;
              playCelestialTierSound('sun', sfxVolumeRef.current);
              ripples.push({
                x: dynamicCenterX,
                y: dynamicCenterY,
                radius: 12,
                maxRadius: 155,
                alpha: 1.0,
                speed: 4.8,
                lineWidth: 3.0,
                color: '#fbbf24',
              });
            } else if (p.specialType === 'blackhole') {
              // Violent Central Vortex Singularity Outburst from swallowed black hole!
              const count = p.absorptionCount || 1;
              centralAuraScaleBonus += Math.min(22.0, 7.5 + Math.log2(count + 1) * 6.0);
              centralAuraShakeBonus += Math.min(14.0, 5.0 + Math.log2(count + 1) * 3.8);
              vortexImpulseSpeed += 0.016 + Math.min(0.024, count * 0.005);
              playCelestialTierSound('supernova', sfxVolumeRef.current);
              playBlackHoleRumble(sfxVolumeRef.current * 1.3);

              // 1. Primary supersonic cyan shockwave
              ripples.push({
                x: dynamicCenterX,
                y: dynamicCenterY,
                radius: 12,
                maxRadius: Math.min(320, 170 + count * 35),
                alpha: 1.0,
                speed: 7.0 + Math.min(3.5, count * 0.6),
                lineWidth: 5.0 + Math.min(2.5, count * 0.5),
                color: '#00f2fe',
              });

              // 2. Secondary incandescent ionized white/blue ripple
              ripples.push({
                x: dynamicCenterX,
                y: dynamicCenterY,
                radius: 6,
                maxRadius: Math.min(250, 130 + count * 25),
                alpha: 0.9,
                speed: 5.2 + Math.min(2.8, count * 0.4),
                lineWidth: 3.0,
                color: '#e0ffff',
              });

              // 3. Violent shower of relativistic sparks ejected radially
              const burstSparks = 22 + Math.min(18, count * 4);
              for (let s = 0; s < burstSparks; s++) {
                const spd = 3.2 + Math.random() * 5.0;
                const ang = (Math.PI * 2 * s) / burstSparks + (Math.random() - 0.5) * 0.4;
                sparks.push({
                  x: dynamicCenterX + (Math.random() - 0.5) * 14,
                  y: dynamicCenterY + (Math.random() - 0.5) * 14,
                  vx: Math.cos(ang) * spd,
                  vy: Math.sin(ang) * spd,
                  alpha: 1.0,
                  size: Math.random() * 2.8 + 1.2,
                  color: s % 3 === 0 ? '#00f2fe' : s % 3 === 1 ? '#ffffff' : '#38bdf8',
                });
              }
            }
            comets.splice(i, 1);
            continue;
          }

          // Hyper-velocity comet direct absorption by Central Vortex
          if (p.isHyperFast) {
            centralAuraScaleBonus += 1.8;
            centralAuraShakeBonus += 1.2;
            playCelestialTierSound('absorb', sfxVolumeRef.current);
            ripples.push({
              x: dynamicCenterX,
              y: dynamicCenterY,
              radius: 6,
              maxRadius: 85,
              alpha: 0.85,
              speed: 4.0,
              lineWidth: 2.0,
              color: '#e0ffff',
            });
            comets.splice(i, 1);
            continue;
          }

          if (p.isPermanent && comets.length > initialCometCount) {
            comets.splice(i, 1);
            continue;
          } else {
            p.radius = maxDimension;
            p.originalRadius = maxDimension;
            p.angle = Math.random() * Math.PI * 2;
            p.size = p.originalSize;
            p.alpha = Math.random() * 0.5 + 0.25;
            p.speed = 0.002 + Math.random() * 0.003;
            p.perturbX = 0;
            p.perturbY = 0;
            p.isBreakingApart = false;
            p.destructionProgress = 0;
          }
        }

        // A. HYPER-FAST COMET RENDERING (Clean continuous tapered luminescent streak, zero dotted circles)
        if (p.isHyperFast) {
          const hist = p.hyperHistory || [];
          if (hist.length >= 2) {
            ctx.save();
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#00f2fe';
            for (let s = 1; s < hist.length; s++) {
              const tRatio = s / (hist.length - 1);
              ctx.beginPath();
              ctx.moveTo(hist[s - 1].x, hist[s - 1].y);
              ctx.lineTo(hist[s].x, hist[s].y);
              ctx.strokeStyle = `rgba(224, 255, 255, ${(0.06 + tRatio * 0.72) * vortexRevealAlpha})`;
              ctx.lineWidth = Math.max(0.5, p.size * (0.25 + tRatio * 1.55));
              ctx.stroke();
            }
            // Connect final history point smoothly to exact current head position
            const lastPt = hist[hist.length - 1];
            ctx.beginPath();
            ctx.moveTo(lastPt.x, lastPt.y);
            ctx.lineTo(x, y);
            ctx.strokeStyle = `rgba(255, 255, 255, ${0.85 * vortexRevealAlpha})`;
            ctx.lineWidth = p.size * 1.85;
            ctx.stroke();
            ctx.restore();
          }

          drawGlowDot(x, y, p.size * 1.15, '#ffffff', '#00f2fe', 16);
          continue;
        }

        // B. SPECIAL CELESTIAL BODY RENDERING
        if (p.specialType === 'earth') {
          // Detached Reddish-White Moon (+ optional moon rings, water seas & hot-red state)
          if (p.isRedWhiteMoon) {
            const mRingR = p.size * 1.95;
            const mGrazeFade = p.ringGrazeTimerMs ? Math.min(1, p.ringGrazeTimerMs / 900) : 0;
            const mGrazeAng = p.ringGrazeAngle ?? 0;
            if (p.hasMoonRing) {
              ctx.save();
              ctx.translate(x, y);
              ctx.rotate(-0.35);
              ctx.beginPath();
              ctx.ellipse(0, 0, mRingR, mRingR * 0.42, 0, Math.PI, Math.PI * 2);
              ctx.strokeStyle = 'rgba(236, 72, 153, 0.48)';
              ctx.lineWidth = 1.6;
              ctx.stroke();
              ctx.beginPath();
              ctx.ellipse(0, 0, mRingR * 0.86, mRingR * 0.86 * 0.42, 0, Math.PI, Math.PI * 2);
              ctx.strokeStyle = 'rgba(0, 242, 254, 0.42)';
              ctx.lineWidth = 0.9;
              ctx.stroke();
              if (mGrazeFade > 0.02 && Math.sin(mGrazeAng) < 0) {
                ctx.beginPath();
                ctx.ellipse(0, 0, mRingR * 0.93, mRingR * 0.93 * 0.42, 0, mGrazeAng - 0.34, mGrazeAng + 0.34);
                ctx.strokeStyle = `rgba(0, 0, 0, ${0.65 * mGrazeFade})`;
                ctx.lineWidth = 3.2;
                ctx.stroke();
              }
              if (p.ringDust && p.ringDust.length > 0) {
                for (let rd = 0; rd < p.ringDust.length; rd++) {
                  const dSpec = p.ringDust[rd];
                  if (Math.sin(dSpec.angle) < 0) {
                    const fade = Math.min(1, dSpec.remainingMs / 15000);
                    ctx.globalAlpha = fade * vortexRevealAlpha;
                    drawGlowDot(
                      Math.cos(dSpec.angle) * mRingR * dSpec.radiusRatio,
                      Math.sin(dSpec.angle) * mRingR * 0.42 * dSpec.radiusRatio,
                      dSpec.size * 0.8,
                      dSpec.color,
                      dSpec.color,
                      3
                    );
                  }
                }
                ctx.globalAlpha = vortexRevealAlpha;
              }
              ctx.restore();
            }

            ctx.beginPath();
            ctx.arc(x, y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = p.isHotRedMoon ? '#fca5a5' : p.isWaterMoon ? '#e0f2fe' : '#fff1f2';
            ctx.shadowBlur = p.isHotRedMoon ? 11 : p.isWaterMoon ? 10 : 8;
            ctx.shadowColor = p.isHotRedMoon ? '#f97316' : p.isWaterMoon ? '#38bdf8' : '#f87171';
            ctx.fill();
            ctx.beginPath();
            ctx.arc(x - p.size * 0.25, y - p.size * 0.15, p.size * 0.45, 0, Math.PI * 2);
            ctx.fillStyle = p.isHotRedMoon ? 'rgba(220, 38, 38, 0.85)' : 'rgba(239, 68, 68, 0.6)';
            ctx.fill();
            if (p.isWaterMoon) {
              ctx.fillStyle = 'rgba(14, 165, 233, 0.88)';
              ctx.beginPath();
              ctx.arc(x + p.size * 0.22, y + p.size * 0.18, p.size * 0.42, 0, Math.PI * 2);
              ctx.fill();
              ctx.beginPath();
              ctx.arc(x - p.size * 0.08, y - p.size * 0.34, p.size * 0.28, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.shadowBlur = 0;

            if (p.hasMoonRing) {
              ctx.save();
              ctx.translate(x, y);
              ctx.rotate(-0.35);
              ctx.beginPath();
              ctx.ellipse(0, 0, mRingR, mRingR * 0.42, 0, 0, Math.PI);
              ctx.strokeStyle = 'rgba(236, 72, 153, 0.88)';
              ctx.lineWidth = 1.6;
              ctx.stroke();
              ctx.beginPath();
              ctx.ellipse(0, 0, mRingR * 0.86, mRingR * 0.86 * 0.42, 0, 0, Math.PI);
              ctx.strokeStyle = 'rgba(0, 242, 254, 0.82)';
              ctx.lineWidth = 0.9;
              ctx.stroke();
              if (mGrazeFade > 0.02 && Math.sin(mGrazeAng) >= 0) {
                ctx.beginPath();
                ctx.ellipse(0, 0, mRingR * 0.93, mRingR * 0.93 * 0.42, 0, mGrazeAng - 0.34, mGrazeAng + 0.34);
                ctx.strokeStyle = `rgba(0, 0, 0, ${0.7 * mGrazeFade})`;
                ctx.lineWidth = 3.2;
                ctx.stroke();
              }
              if (p.ringDust && p.ringDust.length > 0) {
                for (let rd = 0; rd < p.ringDust.length; rd++) {
                  const dSpec = p.ringDust[rd];
                  if (Math.sin(dSpec.angle) >= 0) {
                    const fade = Math.min(1, dSpec.remainingMs / 15000);
                    ctx.globalAlpha = fade * vortexRevealAlpha;
                    drawGlowDot(
                      Math.cos(dSpec.angle) * mRingR * dSpec.radiusRatio,
                      Math.sin(dSpec.angle) * mRingR * 0.42 * dSpec.radiusRatio,
                      dSpec.size * 0.85,
                      dSpec.color,
                      dSpec.color,
                      4
                    );
                  }
                }
                ctx.globalAlpha = vortexRevealAlpha;
              }
              ctx.restore();
            }

            if (p.isHotRedMoon && p.nebulaHoverTimer && p.nebulaHoverTimer > 0) {
              const coolProg = Math.min(1, p.nebulaHoverTimer / 2200);
              ctx.beginPath();
              ctx.arc(x, y, p.size + 3.2, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * coolProg);
              ctx.strokeStyle = '#38bdf8';
              ctx.lineWidth = 1.4;
              ctx.stroke();
            }
            continue;
          }

          // Earth: Ocean blue sphere + green landmass continents + atmosphere halo (+ optional slim dissipating ring)
          if (!p.isHeld) {
            let tailX = x;
            let tailY = y;
            if (p.isFlinging) {
              tailX = x - (p.flingVx || 0) * 3.2;
              tailY = y - (p.flingVy || 0) * 3.2;
            } else {
              const tailAngle = p.angle + vortexRotation - p.speed * 4;
              tailX = dynamicCenterX + p.perturbX + Math.cos(tailAngle) * (p.radius + 1.2) * 1.2;
              tailY = dynamicCenterY + p.perturbY + Math.sin(tailAngle) * (p.radius + 0.7) * 0.7;
            }
            if (Math.hypot(x - tailX, y - tailY) > 0.5) {
              ctx.beginPath();
              ctx.moveTo(tailX, tailY);
              ctx.lineTo(x, y);
              ctx.strokeStyle = '#38bdf8';
              ctx.globalAlpha = 0.5 * vortexRevealAlpha;
              ctx.lineWidth = 1.6;
              ctx.stroke();
              ctx.globalAlpha = vortexRevealAlpha;
            }
          }

          const slimFade = p.hasSlimRing ? Math.max(0, Math.min(1, (p.slimRingRemainingMs || 0) / 120000)) : 0;
          const slimRingR = p.size * 1.82;
          const slimTilt = p.ringTilt || 0.36;
          const lameRingR = p.size * 1.62;
          const eGrazeFade = p.ringGrazeTimerMs ? Math.min(1, p.ringGrazeTimerMs / 900) : 0;
          const eGrazeAng = p.ringGrazeAngle ?? 0;

          // Back half of lame rings (from passing through a Super Gas Giant)
          if (p.hasLameRings) {
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(0.24);
            ctx.beginPath();
            ctx.ellipse(0, 0, lameRingR, lameRingR * 0.28, 0, Math.PI, Math.PI * 2);
            ctx.strokeStyle = 'rgba(148, 163, 184, 0.34)';
            ctx.lineWidth = 1.6;
            ctx.stroke();
            ctx.beginPath();
            ctx.ellipse(0, 0, lameRingR * 0.84, lameRingR * 0.84 * 0.28, 0, Math.PI, Math.PI * 2);
            ctx.strokeStyle = 'rgba(214, 211, 209, 0.24)';
            ctx.lineWidth = 0.8;
            ctx.stroke();
            if (!p.hasSlimRing && eGrazeFade > 0.02 && Math.sin(eGrazeAng) < 0) {
              ctx.beginPath();
              ctx.ellipse(0, 0, lameRingR * 0.92, lameRingR * 0.92 * 0.28, 0, eGrazeAng - 0.34, eGrazeAng + 0.34);
              ctx.strokeStyle = `rgba(0, 0, 0, ${0.65 * eGrazeFade})`;
              ctx.lineWidth = 3.6;
              ctx.stroke();
            }
            if (!p.hasSlimRing && p.ringDust && p.ringDust.length > 0) {
              for (let rd = 0; rd < p.ringDust.length; rd++) {
                const dSpec = p.ringDust[rd];
                if (Math.sin(dSpec.angle) < 0) {
                  const fade = Math.min(1, dSpec.remainingMs / 15000);
                  ctx.globalAlpha = fade * vortexRevealAlpha;
                  drawGlowDot(
                    Math.cos(dSpec.angle) * lameRingR * dSpec.radiusRatio,
                    Math.sin(dSpec.angle) * lameRingR * 0.28 * dSpec.radiusRatio,
                    dSpec.size * 0.85,
                    dSpec.color,
                    dSpec.color,
                    3
                  );
                }
              }
              ctx.globalAlpha = vortexRevealAlpha;
            }
            ctx.restore();
          }

          // Back half of slim ring (behind Earth)
          if (p.hasSlimRing && slimFade > 0.01) {
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(-0.3);
            ctx.beginPath();
            ctx.ellipse(0, 0, slimRingR, slimRingR * slimTilt, 0, Math.PI, Math.PI * 2);
            ctx.strokeStyle = `rgba(103, 232, 249, ${0.42 * slimFade})`;
            ctx.lineWidth = 1.35 * (0.4 + 0.6 * slimFade);
            ctx.stroke();

            ctx.beginPath();
            ctx.ellipse(0, 0, slimRingR * 0.92, slimRingR * 0.92 * slimTilt, 0, Math.PI, Math.PI * 2);
            ctx.strokeStyle = `rgba(244, 114, 182, ${0.28 * slimFade})`;
            ctx.lineWidth = 0.9 * (0.4 + 0.6 * slimFade);
            ctx.stroke();
            if (eGrazeFade > 0.02 && Math.sin(eGrazeAng) < 0) {
              ctx.beginPath();
              ctx.ellipse(0, 0, slimRingR * 0.96, slimRingR * 0.96 * slimTilt, 0, eGrazeAng - 0.34, eGrazeAng + 0.34);
              ctx.strokeStyle = `rgba(0, 0, 0, ${0.65 * eGrazeFade})`;
              ctx.lineWidth = 3.4;
              ctx.stroke();
            }
            if (p.ringDust && p.ringDust.length > 0) {
              for (let rd = 0; rd < p.ringDust.length; rd++) {
                const dSpec = p.ringDust[rd];
                if (Math.sin(dSpec.angle) < 0) {
                  const fade = Math.min(1, dSpec.remainingMs / 15000);
                  ctx.globalAlpha = fade * vortexRevealAlpha;
                  drawGlowDot(
                    Math.cos(dSpec.angle) * slimRingR * dSpec.radiusRatio,
                    Math.sin(dSpec.angle) * slimRingR * slimTilt * dSpec.radiusRatio,
                    dSpec.size * 0.85,
                    dSpec.color,
                    dSpec.color,
                    3
                  );
                }
              }
              ctx.globalAlpha = vortexRevealAlpha;
            }
            ctx.restore();
          }

          // Atmospheric cyan glow (cooler pale frost glow if touched by Ice Planet)
          const frostT = Math.min(1, p.frostLevel || 0);
          ctx.beginPath();
          ctx.arc(x, y, p.size + 1.4, 0, Math.PI * 2);
          ctx.fillStyle = frostT > 0 ? `rgba(224, 242, 254, ${0.32 + 0.25 * frostT})` : 'rgba(56, 189, 248, 0.35)';
          ctx.shadowBlur = 12;
          ctx.shadowColor = frostT > 0 ? '#bae6fd' : '#0284c7';
          ctx.fill();

          // Ocean Blue body
          ctx.beginPath();
          ctx.arc(x, y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = '#0284c7';
          ctx.fill();

          // Green continents
          ctx.fillStyle = '#22c55e';
          ctx.beginPath();
          ctx.arc(x - p.size * 0.28, y - p.size * 0.15, p.size * 0.42, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(x + p.size * 0.25, y + p.size * 0.2, p.size * 0.36, 0, Math.PI * 2);
          ctx.fill();

          // Slightly White Earth frost glaze + white frost dust orbiting around Earth
          if (frostT > 0) {
            ctx.beginPath();
            ctx.arc(x, y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(248, 250, 252, ${0.26 + 0.24 * frostT})`;
            ctx.fill();
            ctx.beginPath();
            ctx.arc(x, y, p.size - 0.5, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(255, 255, 255, ${0.42 * frostT})`;
            ctx.lineWidth = 1.1;
            ctx.stroke();
          }
          if (p.frostDust && p.frostDust.length > 0) {
            ctx.shadowBlur = 0;
            for (let fd = 0; fd < p.frostDust.length; fd++) {
              const fSpec = p.frostDust[fd];
              const fx = x + Math.cos(fSpec.angle) * p.size * fSpec.distRatio;
              const fy = y + Math.sin(fSpec.angle) * p.size * fSpec.distRatio;
              drawGlowDot(fx, fy, fSpec.size, '#ffffff', '#e0f2fe', 3);
            }
          }

          // Translucent cloud swirls
          ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
          ctx.beginPath();
          ctx.arc(x + p.size * 0.1, y - p.size * 0.28, p.size * 0.24, 0, Math.PI * 2);
          ctx.fill();

          // Front half of lame rings
          if (p.hasLameRings) {
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(0.24);
            ctx.beginPath();
            ctx.ellipse(0, 0, lameRingR, lameRingR * 0.28, 0, 0, Math.PI);
            ctx.strokeStyle = 'rgba(148, 163, 184, 0.56)';
            ctx.lineWidth = 1.6;
            ctx.stroke();
            ctx.beginPath();
            ctx.ellipse(0, 0, lameRingR * 0.84, lameRingR * 0.84 * 0.28, 0, 0, Math.PI);
            ctx.strokeStyle = 'rgba(214, 211, 209, 0.38)';
            ctx.lineWidth = 0.85;
            ctx.stroke();
            if (!p.hasSlimRing && eGrazeFade > 0.02 && Math.sin(eGrazeAng) >= 0) {
              ctx.beginPath();
              ctx.ellipse(0, 0, lameRingR * 0.92, lameRingR * 0.92 * 0.28, 0, eGrazeAng - 0.34, eGrazeAng + 0.34);
              ctx.strokeStyle = `rgba(0, 0, 0, ${0.7 * eGrazeFade})`;
              ctx.lineWidth = 3.6;
              ctx.stroke();
            }
            if (!p.hasSlimRing && p.ringDust && p.ringDust.length > 0) {
              for (let rd = 0; rd < p.ringDust.length; rd++) {
                const dSpec = p.ringDust[rd];
                if (Math.sin(dSpec.angle) >= 0) {
                  const fade = Math.min(1, dSpec.remainingMs / 15000);
                  ctx.globalAlpha = fade * vortexRevealAlpha;
                  drawGlowDot(
                    Math.cos(dSpec.angle) * lameRingR * dSpec.radiusRatio,
                    Math.sin(dSpec.angle) * lameRingR * 0.28 * dSpec.radiusRatio,
                    dSpec.size * 0.9,
                    dSpec.color,
                    dSpec.color,
                    4
                  );
                }
              }
              ctx.globalAlpha = vortexRevealAlpha;
            }
            ctx.restore();
          }

          // Front half of slim ring (in front of Earth, slowly dissipating over 2 minutes)
          if (p.hasSlimRing && slimFade > 0.01) {
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(-0.3);
            ctx.beginPath();
            ctx.ellipse(0, 0, slimRingR, slimRingR * slimTilt, 0, 0, Math.PI);
            ctx.strokeStyle = `rgba(103, 232, 249, ${0.78 * slimFade})`;
            ctx.lineWidth = 1.55 * (0.4 + 0.6 * slimFade);
            ctx.shadowBlur = 5 * slimFade;
            ctx.shadowColor = '#38bdf8';
            ctx.stroke();

            ctx.beginPath();
            ctx.ellipse(0, 0, slimRingR * 0.92, slimRingR * 0.92 * slimTilt, 0, 0, Math.PI);
            ctx.strokeStyle = `rgba(244, 114, 182, ${0.52 * slimFade})`;
            ctx.lineWidth = 0.95 * (0.4 + 0.6 * slimFade);
            ctx.stroke();
            ctx.shadowBlur = 0;
            if (eGrazeFade > 0.02 && Math.sin(eGrazeAng) >= 0) {
              ctx.beginPath();
              ctx.ellipse(0, 0, slimRingR * 0.96, slimRingR * 0.96 * slimTilt, 0, eGrazeAng - 0.34, eGrazeAng + 0.34);
              ctx.strokeStyle = `rgba(0, 0, 0, ${0.72 * eGrazeFade})`;
              ctx.lineWidth = 3.4;
              ctx.stroke();
            }

            const ringRot = p.ringAngle || 0;
            for (let b = 0; b < 3; b++) {
              const beadAng = ringRot + (Math.PI * 2 * b) / 3;
              if (Math.sin(beadAng) >= 0) {
                const bx = Math.cos(beadAng) * slimRingR * 0.96;
                const by = Math.sin(beadAng) * slimRingR * slimTilt * 0.96;
                ctx.globalAlpha = slimFade * vortexRevealAlpha;
                drawGlowDot(bx, by, 1.0, b % 2 === 0 ? '#e0f2fe' : '#f472b6', '#38bdf8', 4);
              }
            }
            if (p.ringDust && p.ringDust.length > 0) {
              for (let rd = 0; rd < p.ringDust.length; rd++) {
                const dSpec = p.ringDust[rd];
                if (Math.sin(dSpec.angle) >= 0) {
                  const fade = Math.min(1, dSpec.remainingMs / 15000);
                  ctx.globalAlpha = fade * vortexRevealAlpha;
                  drawGlowDot(
                    Math.cos(dSpec.angle) * slimRingR * dSpec.radiusRatio,
                    Math.sin(dSpec.angle) * slimRingR * slimTilt * dSpec.radiusRatio,
                    dSpec.size * 0.9,
                    dSpec.color,
                    dSpec.color,
                    4
                  );
                }
              }
            }
            ctx.restore();
            ctx.globalAlpha = vortexRevealAlpha;
          }

          // Very subtle radio-signal aura for Large Living Earths
          if (p.isLivingEarth) {
            ctx.shadowBlur = 0;
            for (let rw = 0; rw < 2; rw++) {
              const phase = (now * 0.00055 + rw * 0.5) % 1;
              const waveR = p.size + 2.2 + phase * 6.5;
              const waveAlpha = (1 - phase) * 0.34;
              ctx.beginPath();
              ctx.arc(x, y, waveR, 0, Math.PI * 2);
              ctx.strokeStyle = `rgba(103, 232, 249, ${waveAlpha})`;
              ctx.lineWidth = 0.85;
              ctx.stroke();
            }

            // Protective forcefield shield when avoiding another Large Living Earth
            if (p.shieldTimerMs && p.shieldTimerMs > 0) {
              const sAlpha = Math.min(1, p.shieldTimerMs / 450);
              const sR = p.size + 6.5 + Math.sin(now * 0.025) * 0.9;
              ctx.beginPath();
              ctx.arc(x, y, sR, 0, Math.PI * 2);
              ctx.fillStyle = `rgba(56, 189, 248, ${0.14 * sAlpha})`;
              ctx.fill();
              ctx.strokeStyle = `rgba(103, 232, 249, ${0.85 * sAlpha})`;
              ctx.lineWidth = 1.6;
              ctx.shadowBlur = 10;
              ctx.shadowColor = '#00f2fe';
              ctx.stroke();
              ctx.shadowBlur = 0;
            }

            // Planetary propellers deployed right before Sun / Hawking Star / Black Hole collision!
            if (p.propellerTimerMs && p.propellerTimerMs > 0) {
              const propAlpha = Math.min(1, p.propellerTimerMs / 350);
              const spin = now * 0.055;
              const bladeW = 5.4;
              ctx.save();
              ctx.translate(x, y);
              ctx.rotate(p.propellerAngle || 0);
              ctx.globalAlpha = propAlpha * vortexRevealAlpha;

              const mountX = -p.size * 0.55;
              const sideOffsets = [-p.size * 1.12, p.size * 1.12];
              for (let sIdx = 0; sIdx < 2; sIdx++) {
                const mountY = sideOffsets[sIdx];
                // Strut boom
                ctx.beginPath();
                ctx.moveTo(mountX + 2.5, sIdx === 0 ? -p.size * 0.72 : p.size * 0.72);
                ctx.lineTo(mountX, mountY);
                ctx.strokeStyle = '#94a3b8';
                ctx.lineWidth = 1.7;
                ctx.stroke();

                // Nacelle pod
                ctx.beginPath();
                ctx.arc(mountX, mountY, 1.9, 0, Math.PI * 2);
                ctx.fillStyle = '#e2e8f0';
                ctx.fill();

                // Spinning dual planetary propeller blades
                const osc = Math.cos(spin + sIdx * 1.1);
                ctx.beginPath();
                ctx.moveTo(mountX - 1.2, mountY - bladeW * osc);
                ctx.lineTo(mountX - 1.2, mountY + bladeW * osc);
                ctx.strokeStyle = '#e0f2fe';
                ctx.lineWidth = 1.8;
                ctx.stroke();

                // Motion blur rotor disc
                ctx.beginPath();
                ctx.ellipse(mountX - 1.4, mountY, 1.4, bladeW * 0.95, 0, 0, Math.PI * 2);
                ctx.strokeStyle = 'rgba(56, 189, 248, 0.7)';
                ctx.lineWidth = 1.0;
                ctx.stroke();

                // Thrust wash lines
                ctx.beginPath();
                ctx.moveTo(mountX - 2.6, mountY);
                ctx.lineTo(mountX - 8.5 - Math.random() * 3.5, mountY);
                ctx.strokeStyle = 'rgba(0, 242, 254, 0.78)';
                ctx.lineWidth = 1.2;
                ctx.stroke();
              }

              ctx.restore();
              ctx.globalAlpha = vortexRevealAlpha;
            }
          }

          if (p.nebulaHoverTimer && p.nebulaHoverTimer > 0 && !p.hasSlimRing) {
            const charge = Math.min(1, p.nebulaHoverTimer / 3000);
            ctx.beginPath();
            ctx.arc(x, y, p.size + 4, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * charge);
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 1.6;
            ctx.shadowBlur = 7;
            ctx.shadowColor = '#ec4899';
            ctx.stroke();
            ctx.shadowBlur = 0;
          }

          // Absorption expansion pulse
          if (p.pulseAnim && p.pulseAnim > 0) {
            ctx.beginPath();
            ctx.arc(x, y, p.size * (1 + (1 - p.pulseAnim) * 0.8), 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(56, 189, 248, ${p.pulseAnim * 0.8})`;
            ctx.lineWidth = 1.5;
            ctx.stroke();
            p.pulseAnim = Math.max(0, p.pulseAnim - 0.04);
          }
          ctx.shadowBlur = 0;
          continue;
        }

        // Red Planet Rendering (cached sphere sprite + terraforming blue/green evolution + pulse/charge rings)
        if (p.specialType === 'red_planet') {
          const redSprite = getRedPlanetSprite(p.size);
          ctx.drawImage(
            redSprite.canvas,
            x - redSprite.half,
            y - redSprite.half,
            redSprite.dim,
            redSprite.dim
          );

          const blueT = Math.min(1, (p.terraformBlueProgress || 0) + (p.terraformBlueBoost || 0) * 0.85);
          const greenT = p.terraformGreenProgress || 0;

          if (blueT > 0 || greenT > 0) {
            // Subtle sky/ocean atmosphere tint as Red Planet cools & shifts bluer over 30s (intensified by Ice Planet boost)
            const skyAlpha = Math.min(0.55, blueT * 0.34 + greenT * 0.35);
            ctx.beginPath();
            ctx.arc(x, y, p.size + 1.3, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(56, 189, 248, ${skyAlpha})`;
            ctx.fill();

            // Gradual blue-tint shift across planet surface
            ctx.beginPath();
            ctx.arc(x, y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(14, 165, 233, ${Math.min(0.95, blueT * 0.36 + greenT * 0.66)})`;
            ctx.fill();

            // Over 60s after colonizer ship returns, oceans & green continents bloom into Large Living Earth
            if (greenT > 0) {
              ctx.fillStyle = `rgba(34, 197, 94, ${Math.min(0.95, greenT)})`;
              ctx.beginPath();
              ctx.arc(x - p.size * 0.28, y - p.size * 0.15, p.size * 0.42 * greenT, 0, Math.PI * 2);
              ctx.fill();
              ctx.beginPath();
              ctx.arc(x + p.size * 0.25, y + p.size * 0.2, p.size * 0.36 * greenT, 0, Math.PI * 2);
              ctx.fill();

              ctx.fillStyle = `rgba(255, 255, 255, ${0.45 * greenT})`;
              ctx.beginPath();
              ctx.arc(x + p.size * 0.1, y - p.size * 0.28, p.size * 0.24 * greenT, 0, Math.PI * 2);
              ctx.fill();
            }
          }

          const coolT = p.coolToEarthProgress || 0;
          if (coolT > 0) {
            ctx.beginPath();
            ctx.arc(x, y, p.size + 1.2, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(186, 230, 253, ${Math.min(0.42, coolT * 0.4)})`;
            ctx.fill();

            ctx.beginPath();
            ctx.arc(x, y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(2, 132, 199, ${Math.min(0.92, coolT * 0.92)})`;
            ctx.fill();

            if (coolT > 0.35) {
              const landFade = (coolT - 0.35) / 0.65;
              ctx.fillStyle = `rgba(34, 197, 94, ${Math.min(0.9, landFade)})`;
              ctx.beginPath();
              ctx.arc(x - p.size * 0.28, y - p.size * 0.15, p.size * 0.4 * landFade, 0, Math.PI * 2);
              ctx.fill();
              ctx.beginPath();
              ctx.arc(x + p.size * 0.24, y + p.size * 0.18, p.size * 0.34 * landFade, 0, Math.PI * 2);
              ctx.fill();
            }
          }

          if (p.pulseAnim && p.pulseAnim > 0) {
            ctx.beginPath();
            ctx.arc(x, y, p.size * (1 + (1 - p.pulseAnim) * 0.9), 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(239, 68, 68, ${p.pulseAnim * 0.85})`;
            ctx.lineWidth = 1.6;
            ctx.stroke();
            p.pulseAnim = Math.max(0, p.pulseAnim - 0.04);
          }

          if (p.nebulaHoverTimer && p.nebulaHoverTimer > 0) {
            const charge = Math.min(1, p.nebulaHoverTimer / 3000);
            ctx.beginPath();
            ctx.arc(x, y, p.size + 4, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * charge);
            ctx.strokeStyle = '#ec4899';
            ctx.lineWidth = 2.0;
            ctx.shadowBlur = 8;
            ctx.shadowColor = '#f472b6';
            ctx.stroke();
            ctx.shadowBlur = 0;
          }
          continue;
        }

        // Ice Planet Rendering (small cold crystalline frost sphere)
        if (p.specialType === 'ice_planet') {
          const iceSprite = getIcePlanetSprite(p.size);
          ctx.drawImage(
            iceSprite.canvas,
            x - iceSprite.half,
            y - iceSprite.half,
            iceSprite.dim,
            iceSprite.dim
          );
          if (p.nebulaHoverTimer && p.nebulaHoverTimer > 0) {
            const charge = Math.min(1, p.nebulaHoverTimer / 2200);
            ctx.beginPath();
            ctx.arc(x, y, p.size + 3.6, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * charge);
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.6;
            ctx.shadowBlur = 7;
            ctx.shadowColor = '#bae6fd';
            ctx.stroke();
            ctx.shadowBlur = 0;
          }
          if (p.pulseAnim && p.pulseAnim > 0) {
            ctx.beginPath();
            ctx.arc(x, y, p.size * (1 + (1 - p.pulseAnim) * 0.9), 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(186, 230, 253, ${p.pulseAnim * 0.85})`;
            ctx.lineWidth = 1.5;
            ctx.stroke();
            p.pulseAnim = Math.max(0, p.pulseAnim - 0.04);
          }
          continue;
        }

        // GAS GIANT & SUPER GAS GIANT OVERHAUL
        if (p.specialType === 'gas_giant') {
          const ringR = p.ringRadius || Math.max(27, p.size * 1.9);
          const ringTilt = p.ringTilt || 0.42;
          const ringRot = p.ringAngle || 0;
          const hasVisibleRings = !p.hasNoRings;

          const moons = p.moons || [];
          if (p.ringGrazeTimerMs && p.ringGrazeTimerMs > 0) {
            p.ringGrazeTimerMs = Math.max(0, p.ringGrazeTimerMs - 16.67 * ts);
          }
          const grazeFade = p.ringGrazeTimerMs ? Math.min(1, p.ringGrazeTimerMs / 900) : 0;
          const grazeAng = p.ringGrazeAngle ?? 0;

          // 0. Back reddish-white moons (when behind Gas Giant)
          if (moons.length > 0) {
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(-0.35);
            for (let m = 0; m < moons.length; m++) {
              const moon = moons[m];
              if (Math.sin(moon.angle) < 0) {
                const mx = Math.cos(moon.angle) * ringR * moon.distRatio;
                const my = Math.sin(moon.angle) * ringR * ringTilt * moon.distRatio;
                const mr = moon.size * 1.9;
                const moonGrazeFade = moon.ringGrazeTimerMs ? Math.min(1, moon.ringGrazeTimerMs / 900) : 0;
                const moonGrazeAng = moon.ringGrazeAngle ?? 0;
                if (moon.hasRing) {
                  ctx.beginPath();
                  ctx.ellipse(mx, my, mr, mr * 0.42, 0, Math.PI, Math.PI * 2);
                  ctx.strokeStyle = 'rgba(236, 72, 153, 0.5)';
                  ctx.lineWidth = 1.4;
                  ctx.stroke();
                  if (moonGrazeFade > 0.02 && Math.sin(moonGrazeAng) < 0) {
                    ctx.beginPath();
                    ctx.ellipse(mx, my, mr * 0.95, mr * 0.95 * 0.42, 0, moonGrazeAng - 0.35, moonGrazeAng + 0.35);
                    ctx.strokeStyle = `rgba(0, 0, 0, ${0.65 * moonGrazeFade})`;
                    ctx.lineWidth = 2.8;
                    ctx.stroke();
                  }
                  if (moon.ringDust && moon.ringDust.length > 0) {
                    for (let rd = 0; rd < moon.ringDust.length; rd++) {
                      const dSpec = moon.ringDust[rd];
                      if (Math.sin(dSpec.angle) < 0) {
                        const fade = Math.min(1, dSpec.remainingMs / 15000);
                        ctx.globalAlpha = fade * vortexRevealAlpha;
                        drawGlowDot(
                          mx + Math.cos(dSpec.angle) * mr * dSpec.radiusRatio,
                          my + Math.sin(dSpec.angle) * mr * 0.42 * dSpec.radiusRatio,
                          dSpec.size * 0.72,
                          dSpec.color,
                          dSpec.color,
                          3
                        );
                      }
                    }
                    ctx.globalAlpha = vortexRevealAlpha;
                  }
                }
                ctx.beginPath();
                ctx.arc(mx, my, moon.size, 0, Math.PI * 2);
                ctx.fillStyle = moon.isHotRed ? '#fca5a5' : moon.hasWater ? '#e0f2fe' : '#ffe4e6';
                ctx.shadowBlur = moon.isHotRed ? 10 : moon.hasWater ? 9 : 6;
                ctx.shadowColor = moon.isHotRed ? '#f97316' : moon.hasWater ? '#38bdf8' : '#f87171';
                ctx.fill();
                ctx.beginPath();
                ctx.arc(mx - moon.size * 0.25, my - moon.size * 0.15, moon.size * 0.45, 0, Math.PI * 2);
                ctx.fillStyle = moon.isHotRed ? 'rgba(220, 38, 38, 0.85)' : 'rgba(239, 68, 68, 0.55)';
                ctx.fill();
                if (moon.hasWater) {
                  ctx.fillStyle = 'rgba(14, 165, 233, 0.88)';
                  ctx.beginPath();
                  ctx.arc(mx + moon.size * 0.22, my + moon.size * 0.18, moon.size * 0.42, 0, Math.PI * 2);
                  ctx.fill();
                }
                if (moon.hasRing) {
                  ctx.shadowBlur = 0;
                  ctx.beginPath();
                  ctx.ellipse(mx, my, mr, mr * 0.42, 0, 0, Math.PI);
                  ctx.strokeStyle = 'rgba(236, 72, 153, 0.85)';
                  ctx.lineWidth = 1.4;
                  ctx.stroke();
                  if (moonGrazeFade > 0.02 && Math.sin(moonGrazeAng) >= 0) {
                    ctx.beginPath();
                    ctx.ellipse(mx, my, mr * 0.95, mr * 0.95 * 0.42, 0, moonGrazeAng - 0.35, moonGrazeAng + 0.35);
                    ctx.strokeStyle = `rgba(0, 0, 0, ${0.7 * moonGrazeFade})`;
                    ctx.lineWidth = 2.8;
                    ctx.stroke();
                  }
                  if (moon.ringDust && moon.ringDust.length > 0) {
                    for (let rd = 0; rd < moon.ringDust.length; rd++) {
                      const dSpec = moon.ringDust[rd];
                      if (Math.sin(dSpec.angle) >= 0) {
                        const fade = Math.min(1, dSpec.remainingMs / 15000);
                        ctx.globalAlpha = fade * vortexRevealAlpha;
                        drawGlowDot(
                          mx + Math.cos(dSpec.angle) * mr * dSpec.radiusRatio,
                          my + Math.sin(dSpec.angle) * mr * 0.42 * dSpec.radiusRatio,
                          dSpec.size * 0.78,
                          dSpec.color,
                          dSpec.color,
                          3
                        );
                      }
                    }
                    ctx.globalAlpha = vortexRevealAlpha;
                  }
                }
              }
            }
            ctx.restore();
            ctx.shadowBlur = 0;
          }

          // 1. Back ring half (behind planet) with nebula colors
          if (hasVisibleRings) {
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(-0.35);

            ctx.beginPath();
            ctx.ellipse(0, 0, ringR, ringR * ringTilt, 0, Math.PI, Math.PI * 2);
            ctx.strokeStyle = 'rgba(236, 72, 153, 0.4)';
            ctx.lineWidth = 4.2;
            ctx.stroke();

            ctx.beginPath();
            ctx.ellipse(0, 0, ringR * 0.88, ringR * 0.88 * ringTilt, 0, Math.PI, Math.PI * 2);
            ctx.strokeStyle = 'rgba(0, 242, 254, 0.35)';
            ctx.lineWidth = 2.0;
            ctx.stroke();

            if (grazeFade > 0.02 && Math.sin(grazeAng) < 0) {
              ctx.beginPath();
              ctx.ellipse(0, 0, ringR * 0.94, ringR * 0.94 * ringTilt, 0, grazeAng - 0.32, grazeAng + 0.32);
              ctx.strokeStyle = `rgba(0, 0, 0, ${0.58 * grazeFade})`;
              ctx.lineWidth = 6.2;
              ctx.stroke();
              for (let gd = -1; gd <= 1; gd += 2) {
                const ga = grazeAng + gd * 0.18;
                drawGlowDot(
                  Math.cos(ga) * ringR * (1.03 + gd * 0.04),
                  Math.sin(ga) * ringR * ringTilt * (1.03 + gd * 0.04),
                  1.1,
                  '#f472b6',
                  '#ec4899',
                  3
                );
              }
            }

            for (let b = 0; b < 6; b++) {
              const beadAng = ringRot + (Math.PI * 2 * b) / 6;
              const cosA = Math.cos(beadAng);
              const sinA = Math.sin(beadAng);
              if (sinA < 0) {
                const bx = cosA * ringR * 0.94;
                const by = sinA * ringR * ringTilt * 0.94;
                drawGlowDot(bx, by, 1.4, b % 2 === 0 ? '#f472b6' : '#38bdf8', '#ec4899', 4);
              }
            }
            if (p.ringDust && p.ringDust.length > 0) {
              for (let rd = 0; rd < p.ringDust.length; rd++) {
                const dSpec = p.ringDust[rd];
                if (Math.sin(dSpec.angle) < 0) {
                  const fade = Math.min(1, dSpec.remainingMs / 15000);
                  ctx.globalAlpha = fade * vortexRevealAlpha;
                  drawGlowDot(
                    Math.cos(dSpec.angle) * ringR * dSpec.radiusRatio,
                    Math.sin(dSpec.angle) * ringR * ringTilt * dSpec.radiusRatio,
                    dSpec.size,
                    dSpec.color,
                    dSpec.color,
                    3
                  );
                }
              }
              ctx.globalAlpha = vortexRevealAlpha;
            }
            ctx.restore();
          }

          // 2. Cached Gas Giant / Super Gas Giant sphere sprite (+ tiny white Ice Planet craters if hit)
          const gasSprite = p.isSuperGasGiant ? getSuperGasGiantSprite(p.size) : getGasGiantSprite(p.size);
          ctx.drawImage(
            gasSprite.canvas,
            x - gasSprite.half,
            y - gasSprite.half,
            gasSprite.dim,
            gasSprite.dim
          );
          if (p.whiteCraters && p.whiteCraters.length > 0) {
            for (let wc = 0; wc < p.whiteCraters.length; wc++) {
              const cr = p.whiteCraters[wc];
              const cx = x + Math.cos(cr.angle) * p.size * cr.distRatio;
              const cy = y + Math.sin(cr.angle) * p.size * cr.distRatio;
              ctx.beginPath();
              ctx.arc(cx, cy, cr.size, 0, Math.PI * 2);
              ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
              ctx.fill();
              ctx.strokeStyle = 'rgba(186, 230, 253, 0.7)';
              ctx.lineWidth = 0.65;
              ctx.stroke();
            }
          }

          // 3. Front ring half (in front of planet for 3D depth) with moving nebula colors
          if (hasVisibleRings) {
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(-0.35);

            ctx.beginPath();
            ctx.ellipse(0, 0, ringR, ringR * ringTilt, 0, 0, Math.PI);
            ctx.strokeStyle = 'rgba(236, 72, 153, 0.85)';
            ctx.lineWidth = 4.2;
            ctx.shadowBlur = 8;
            ctx.shadowColor = '#ec4899';
            ctx.stroke();

            ctx.beginPath();
            ctx.ellipse(0, 0, ringR * 0.88, ringR * 0.88 * ringTilt, 0, 0, Math.PI);
            ctx.strokeStyle = 'rgba(0, 242, 254, 0.8)';
            ctx.lineWidth = 2.0;
            ctx.shadowBlur = 6;
            ctx.shadowColor = '#00f2fe';
            ctx.stroke();
            ctx.shadowBlur = 0;

            if (grazeFade > 0.02 && Math.sin(grazeAng) >= 0) {
              ctx.beginPath();
              ctx.ellipse(0, 0, ringR * 0.94, ringR * 0.94 * ringTilt, 0, grazeAng - 0.32, grazeAng + 0.32);
              ctx.strokeStyle = `rgba(0, 0, 0, ${0.65 * grazeFade})`;
              ctx.lineWidth = 6.2;
              ctx.stroke();
              for (let gd = -1; gd <= 1; gd += 2) {
                const ga = grazeAng + gd * 0.18;
                drawGlowDot(
                  Math.cos(ga) * ringR * (1.04 + gd * 0.04),
                  Math.sin(ga) * ringR * ringTilt * (1.04 + gd * 0.04),
                  1.2,
                  gd < 0 ? '#f472b6' : '#38bdf8',
                  '#ec4899',
                  4
                );
              }
            }

            for (let b = 0; b < 6; b++) {
              const beadAng = ringRot + (Math.PI * 2 * b) / 6;
              const cosA = Math.cos(beadAng);
              const sinA = Math.sin(beadAng);
              if (sinA >= 0) {
                const bx = cosA * ringR * 0.94;
                const by = sinA * ringR * ringTilt * 0.94;
                drawGlowDot(bx, by, 1.6, b % 2 === 0 ? '#f472b6' : '#38bdf8', '#00f2fe', 6);
              }
            }
            if (p.ringDust && p.ringDust.length > 0) {
              for (let rd = 0; rd < p.ringDust.length; rd++) {
                const dSpec = p.ringDust[rd];
                if (Math.sin(dSpec.angle) >= 0) {
                  const fade = Math.min(1, dSpec.remainingMs / 15000);
                  ctx.globalAlpha = fade * vortexRevealAlpha;
                  drawGlowDot(
                    Math.cos(dSpec.angle) * ringR * dSpec.radiusRatio,
                    Math.sin(dSpec.angle) * ringR * ringTilt * dSpec.radiusRatio,
                    dSpec.size * 1.05,
                    dSpec.color,
                    dSpec.color,
                    5
                  );
                }
              }
              ctx.globalAlpha = vortexRevealAlpha;
            }
            ctx.restore();
          }

          // 4. Front reddish-white moons (when orbiting in front of Gas Giant)
          if (moons.length > 0) {
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(-0.35);
            for (let m = 0; m < moons.length; m++) {
              const moon = moons[m];
              if (Math.sin(moon.angle) >= 0) {
                const mx = Math.cos(moon.angle) * ringR * moon.distRatio;
                const my = Math.sin(moon.angle) * ringR * ringTilt * moon.distRatio;
                const mr = moon.size * 1.9;
                if (moon.hasRing) {
                  ctx.beginPath();
                  ctx.ellipse(mx, my, mr, mr * 0.42, 0, Math.PI, Math.PI * 2);
                  ctx.strokeStyle = 'rgba(236, 72, 153, 0.5)';
                  ctx.lineWidth = 1.4;
                  ctx.stroke();
                  if (moon.ringDust && moon.ringDust.length > 0) {
                    for (let rd = 0; rd < moon.ringDust.length; rd++) {
                      const dSpec = moon.ringDust[rd];
                      if (Math.sin(dSpec.angle) < 0) {
                        const fade = Math.min(1, dSpec.remainingMs / 15000);
                        ctx.globalAlpha = fade * vortexRevealAlpha;
                        drawGlowDot(
                          mx + Math.cos(dSpec.angle) * mr * dSpec.radiusRatio,
                          my + Math.sin(dSpec.angle) * mr * 0.42 * dSpec.radiusRatio,
                          dSpec.size * 0.72,
                          dSpec.color,
                          dSpec.color,
                          3
                        );
                      }
                    }
                    ctx.globalAlpha = vortexRevealAlpha;
                  }
                }
                ctx.beginPath();
                ctx.arc(mx, my, moon.size, 0, Math.PI * 2);
                ctx.fillStyle = moon.isHotRed ? '#fca5a5' : moon.hasWater ? '#e0f2fe' : '#fff1f2';
                ctx.shadowBlur = moon.isHotRed ? 11 : moon.hasWater ? 10 : 8;
                ctx.shadowColor = moon.isHotRed ? '#f97316' : moon.hasWater ? '#38bdf8' : '#f87171';
                ctx.fill();
                ctx.beginPath();
                ctx.arc(mx - moon.size * 0.25, my - moon.size * 0.15, moon.size * 0.45, 0, Math.PI * 2);
                ctx.fillStyle = moon.isHotRed ? 'rgba(220, 38, 38, 0.85)' : 'rgba(239, 68, 68, 0.6)';
                ctx.fill();
                if (moon.hasWater) {
                  ctx.fillStyle = 'rgba(14, 165, 233, 0.88)';
                  ctx.beginPath();
                  ctx.arc(mx + moon.size * 0.22, my + moon.size * 0.18, moon.size * 0.42, 0, Math.PI * 2);
                  ctx.fill();
                }
                if (moon.hasRing) {
                  ctx.shadowBlur = 0;
                  ctx.beginPath();
                  ctx.ellipse(mx, my, mr, mr * 0.42, 0, 0, Math.PI);
                  ctx.strokeStyle = 'rgba(236, 72, 153, 0.88)';
                  ctx.lineWidth = 1.4;
                  ctx.stroke();
                  ctx.beginPath();
                  ctx.ellipse(mx, my, mr * 0.85, mr * 0.85 * 0.42, 0, 0, Math.PI);
                  ctx.strokeStyle = 'rgba(0, 242, 254, 0.8)';
                  ctx.lineWidth = 0.85;
                  ctx.stroke();
                  if (moon.ringDust && moon.ringDust.length > 0) {
                    for (let rd = 0; rd < moon.ringDust.length; rd++) {
                      const dSpec = moon.ringDust[rd];
                      if (Math.sin(dSpec.angle) >= 0) {
                        const fade = Math.min(1, dSpec.remainingMs / 15000);
                        ctx.globalAlpha = fade * vortexRevealAlpha;
                        drawGlowDot(
                          mx + Math.cos(dSpec.angle) * mr * dSpec.radiusRatio,
                          my + Math.sin(dSpec.angle) * mr * 0.42 * dSpec.radiusRatio,
                          dSpec.size * 0.78,
                          dSpec.color,
                          dSpec.color,
                          4
                        );
                      }
                    }
                    ctx.globalAlpha = vortexRevealAlpha;
                  }
                }
              }
            }
            ctx.restore();
            ctx.shadowBlur = 0;
          }

          if (p.hasNoRings && p.nebulaHoverTimer && p.nebulaHoverTimer > 0) {
            const charge = Math.min(1, p.nebulaHoverTimer / 3000);
            ctx.beginPath();
            ctx.arc(x, y, p.size + 4.5, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * charge);
            ctx.strokeStyle = '#ec4899';
            ctx.lineWidth = 2.0;
            ctx.shadowBlur = 8;
            ctx.shadowColor = '#f472b6';
            ctx.stroke();
            ctx.shadowBlur = 0;
          }

          if (p.pulseAnim && p.pulseAnim > 0) {
            const pulseBase = hasVisibleRings ? ringR : p.size;
            ctx.beginPath();
            ctx.arc(x, y, pulseBase * (1 + (1 - p.pulseAnim) * 0.5), 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(236, 72, 153, ${p.pulseAnim * 0.85})`;
            ctx.lineWidth = 2.0;
            ctx.stroke();
            p.pulseAnim = Math.max(0, p.pulseAnim - 0.035);
          }
          continue;
        }

        // HAWKING STAR RENDERING (Star slowly eaten from inside by an expanding black hole over 2 minutes!)
        if (p.specialType === 'hawking_star') {
          const prog = p.hawkingProgress || 0; // 0 to 1
          const outerR = p.size * (1 - prog * 0.18);
          const innerBhR = outerR * (0.28 + prog * 0.65); // Slowly expands from 0.28 to 0.93 of star size!

          // 1. Outer solar envelope & corona
          const coronaR = outerR * 1.65;
          const hawkGrad = ctx.createRadialGradient(x, y, innerBhR, x, y, coronaR);
          hawkGrad.addColorStop(0, '#fbbf24');
          hawkGrad.addColorStop(0.5, '#f59e0b');
          hawkGrad.addColorStop(0.85, '#ea580c');
          hawkGrad.addColorStop(1, 'rgba(234, 88, 12, 0)');
          ctx.fillStyle = hawkGrad;
          ctx.beginPath();
          ctx.arc(x, y, coronaR, 0, Math.PI * 2);
          ctx.fill();

          // Solar body shell
          ctx.beginPath();
          ctx.arc(x, y, outerR, 0, Math.PI * 2);
          ctx.fillStyle = '#fef08a';
          ctx.shadowBlur = 14;
          ctx.shadowColor = '#fbbf24';
          ctx.fill();

          // 2. Internal expanding Black Hole Singularity at its core
          const innerTremor = (Math.random() - 0.5) * 0.5;
          ctx.beginPath();
          ctx.arc(x, y, innerBhR + 1.2 + innerTremor, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(0, 242, 254, 0.9)';
          ctx.lineWidth = 1.4;
          ctx.shadowBlur = 8;
          ctx.shadowColor = '#00f2fe';
          ctx.stroke();

          // Black hole core inside the star
          ctx.beginPath();
          ctx.arc(x, y, innerBhR, 0, Math.PI * 2);
          ctx.fillStyle = '#000000';
          ctx.fill();

          // Coronal micro-flares
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(now * 0.001);
          for (let s = 0; s < 4; s++) {
            const ang = (Math.PI / 2) * s;
            ctx.beginPath();
            ctx.moveTo(Math.cos(ang) * outerR, Math.sin(ang) * outerR);
            ctx.lineTo(Math.cos(ang) * (outerR + 4), Math.sin(ang) * (outerR + 4));
            ctx.strokeStyle = 'rgba(251, 191, 36, 0.7)';
            ctx.lineWidth = 1.2;
            ctx.stroke();
          }
          ctx.restore();

          if (p.nebulaHoverTimer && p.nebulaHoverTimer > 0) {
            const hawkCharge = Math.min(1, p.nebulaHoverTimer / 8000);
            ctx.beginPath();
            ctx.arc(x, y, p.size + 4.2, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * hawkCharge);
            ctx.strokeStyle = '#00f2fe';
            ctx.lineWidth = 1.6;
            ctx.stroke();
          }

          if (p.pulseAnim && p.pulseAnim > 0) {
            ctx.beginPath();
            ctx.arc(x, y, outerR * (1 + (1 - p.pulseAnim) * 1.0), 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(0, 242, 254, ${p.pulseAnim * 0.9})`;
            ctx.lineWidth = 1.8;
            ctx.stroke();
            p.pulseAnim = Math.max(0, p.pulseAnim - 0.035);
          }
          ctx.shadowBlur = 0;
          continue;
        }

        if (p.specialType === 'sun') {
          const sunHasRings = Boolean(p.hasRings);
          const ringR = sunHasRings ? Math.max(p.ringRadius || 26, p.size * 2.0) : 0;
          const ringTilt = p.ringTilt || 0.42;
          const ringRot = p.ringAngle || 0;
          const sGrazeFade = p.ringGrazeTimerMs ? Math.min(1, p.ringGrazeTimerMs / 900) : 0;
          const sGrazeAng = p.ringGrazeAngle ?? 0;
          const dwarfDim = p.isDwarfStar ? 0.44 : 1 - 0.45 * (p.dwarfProgress || 0);

          // 1. Back solar plasma ring half (behind Sun if ringed)
          if (sunHasRings) {
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(-0.35);

            ctx.beginPath();
            ctx.ellipse(0, 0, ringR, ringR * ringTilt, 0, Math.PI, Math.PI * 2);
            ctx.strokeStyle = `rgba(245, 158, 11, ${0.46 * dwarfDim})`;
            ctx.lineWidth = 4.2;
            ctx.stroke();

            ctx.beginPath();
            ctx.ellipse(0, 0, ringR * 0.88, ringR * 0.88 * ringTilt, 0, Math.PI, Math.PI * 2);
            ctx.strokeStyle = `rgba(254, 240, 138, ${0.42 * dwarfDim})`;
            ctx.lineWidth = 2.0;
            ctx.stroke();

            if (sGrazeFade > 0.02 && Math.sin(sGrazeAng) < 0) {
              ctx.beginPath();
              ctx.ellipse(0, 0, ringR * 0.94, ringR * 0.94 * ringTilt, 0, sGrazeAng - 0.32, sGrazeAng + 0.32);
              ctx.strokeStyle = `rgba(0, 0, 0, ${0.64 * sGrazeFade})`;
              ctx.lineWidth = 5.8;
              ctx.stroke();
            }

            for (let b = 0; b < 6; b++) {
              const beadAng = ringRot + (Math.PI * 2 * b) / 6;
              const cosA = Math.cos(beadAng);
              const sinA = Math.sin(beadAng);
              if (sinA < 0) {
                const bx = cosA * ringR * 0.94;
                const by = sinA * ringR * ringTilt * 0.94;
                ctx.globalAlpha = dwarfDim * vortexRevealAlpha;
                drawGlowDot(bx, by, 1.4, b % 2 === 0 ? '#fef08a' : '#fb923c', '#f59e0b', 4);
              }
            }
            ctx.globalAlpha = vortexRevealAlpha;
            if (p.ringDust && p.ringDust.length > 0) {
              for (let rd = 0; rd < p.ringDust.length; rd++) {
                const dSpec = p.ringDust[rd];
                if (Math.sin(dSpec.angle) < 0) {
                  const fade = Math.min(1, dSpec.remainingMs / 15000);
                  ctx.globalAlpha = fade * vortexRevealAlpha;
                  drawGlowDot(
                    Math.cos(dSpec.angle) * ringR * dSpec.radiusRatio,
                    Math.sin(dSpec.angle) * ringR * ringTilt * dSpec.radiusRatio,
                    dSpec.size,
                    dSpec.color,
                    dSpec.color,
                    3
                  );
                }
              }
              ctx.globalAlpha = vortexRevealAlpha;
            }
            ctx.restore();
          }

          // Sun: White-hot core + golden yellow/orange corona flares (dimmed when dwarf star)
          const coronaR = p.size * (p.isDwarfStar ? 1.42 : 1.8) + Math.sin(now * 0.02) * (p.isDwarfStar ? 0.5 : 1.2);
          const sunGrad = ctx.createRadialGradient(x, y, p.size * 0.3, x, y, coronaR);
          sunGrad.addColorStop(0, p.isDwarfStar ? 'rgba(254, 240, 138, 0.72)' : '#ffffff');
          sunGrad.addColorStop(0.3, p.isDwarfStar ? 'rgba(245, 158, 11, 0.58)' : '#fef08a');
          sunGrad.addColorStop(0.7, `rgba(245, 158, 11, ${dwarfDim})`);
          sunGrad.addColorStop(1, 'rgba(234, 88, 12, 0)');
          ctx.fillStyle = sunGrad;
          ctx.beginPath();
          ctx.arc(x, y, coronaR, 0, Math.PI * 2);
          ctx.fill();

          // White-hot core (cached sprite, dimmed when Dwarf Star)
          const sunSprite = getSunCoreSprite(p.size);
          ctx.globalAlpha = (p.isDwarfStar ? 0.62 : Math.max(0.62, dwarfDim)) * vortexRevealAlpha;
          ctx.drawImage(
            sunSprite.canvas,
            x - sunSprite.half,
            y - sunSprite.half,
            sunSprite.dim,
            sunSprite.dim
          );
          if (p.isDwarfStar) {
            ctx.beginPath();
            ctx.arc(x, y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(217, 119, 6, 0.42)';
            ctx.fill();
          }
          ctx.globalAlpha = vortexRevealAlpha;

          // Rotating coronal spikes
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(now * 0.001);
          for (let s = 0; s < 4; s++) {
            const ang = (Math.PI / 2) * s;
            ctx.beginPath();
            ctx.moveTo(Math.cos(ang) * (p.size * 0.8), Math.sin(ang) * (p.size * 0.8));
            ctx.lineTo(Math.cos(ang) * (p.size * (p.isDwarfStar ? 1.25 : 1.6)), Math.sin(ang) * (p.size * (p.isDwarfStar ? 1.25 : 1.6)));
            ctx.strokeStyle = `rgba(251, 191, 36, ${0.7 * dwarfDim})`;
            ctx.lineWidth = p.isDwarfStar ? 0.9 : 1.2;
            ctx.stroke();
          }
          ctx.restore();

          // 3. Front solar plasma ring half (in front of Sun for 3D depth)
          if (sunHasRings) {
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(-0.35);

            ctx.beginPath();
            ctx.ellipse(0, 0, ringR, ringR * ringTilt, 0, 0, Math.PI);
            ctx.strokeStyle = `rgba(251, 191, 36, ${0.88 * dwarfDim})`;
            ctx.lineWidth = 4.2;
            ctx.shadowBlur = 8 * dwarfDim;
            ctx.shadowColor = '#f59e0b';
            ctx.stroke();

            ctx.beginPath();
            ctx.ellipse(0, 0, ringR * 0.88, ringR * 0.88 * ringTilt, 0, 0, Math.PI);
            ctx.strokeStyle = `rgba(254, 240, 138, ${0.86 * dwarfDim})`;
            ctx.lineWidth = 2.0;
            ctx.shadowBlur = 6 * dwarfDim;
            ctx.shadowColor = '#fef08a';
            ctx.stroke();
            ctx.shadowBlur = 0;

            if (sGrazeFade > 0.02 && Math.sin(sGrazeAng) >= 0) {
              ctx.beginPath();
              ctx.ellipse(0, 0, ringR * 0.94, ringR * 0.94 * ringTilt, 0, sGrazeAng - 0.32, sGrazeAng + 0.32);
              ctx.strokeStyle = `rgba(0, 0, 0, ${0.7 * sGrazeFade})`;
              ctx.lineWidth = 5.8;
              ctx.stroke();
            }

            for (let b = 0; b < 6; b++) {
              const beadAng = ringRot + (Math.PI * 2 * b) / 6;
              const cosA = Math.cos(beadAng);
              const sinA = Math.sin(beadAng);
              if (sinA >= 0) {
                const bx = cosA * ringR * 0.94;
                const by = sinA * ringR * ringTilt * 0.94;
                ctx.globalAlpha = dwarfDim * vortexRevealAlpha;
                drawGlowDot(bx, by, 1.6, b % 2 === 0 ? '#fef08a' : '#f97316', '#fbbf24', 6 * dwarfDim);
              }
            }
            ctx.globalAlpha = vortexRevealAlpha;
            if (p.ringDust && p.ringDust.length > 0) {
              for (let rd = 0; rd < p.ringDust.length; rd++) {
                const dSpec = p.ringDust[rd];
                if (Math.sin(dSpec.angle) >= 0) {
                  const fade = Math.min(1, dSpec.remainingMs / 15000);
                  ctx.globalAlpha = fade * vortexRevealAlpha;
                  drawGlowDot(
                    Math.cos(dSpec.angle) * ringR * dSpec.radiusRatio,
                    Math.sin(dSpec.angle) * ringR * ringTilt * dSpec.radiusRatio,
                    dSpec.size * 1.05,
                    dSpec.color,
                    dSpec.color,
                    5
                  );
                }
              }
              ctx.globalAlpha = vortexRevealAlpha;
            }
            ctx.restore();
          }

          if (!p.isDwarfStar && p.nebulaHoverTimer && p.nebulaHoverTimer > 0) {
            const coolProg = Math.min(1, p.dwarfProgress || 0);
            ctx.beginPath();
            ctx.arc(x, y, p.size + 4.2, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * coolProg);
            ctx.strokeStyle = '#f59e0b';
            ctx.lineWidth = 1.6;
            ctx.stroke();
          }

          if (p.pulseAnim && p.pulseAnim > 0) {
            const pulseBaseR = sunHasRings ? ringR : p.size;
            ctx.beginPath();
            ctx.arc(x, y, pulseBaseR * (1 + (1 - p.pulseAnim) * (sunHasRings ? 0.55 : 1.2)), 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(251, 191, 36, ${p.pulseAnim * 0.85})`;
            ctx.lineWidth = 2.0;
            ctx.stroke();
            p.pulseAnim = Math.max(0, p.pulseAnim - 0.04);
          }
          ctx.shadowBlur = 0;
          continue;
        }

        if (p.specialType === 'blackhole') {
          if (p.hasViolentHawkingAura) {
            // SPECIAL MINI BLACK HOLE FROM HAWKING STAR: Violent gravitational distortion & crackling plasma aura
            const isSolarFed = Boolean(p.hasYellowDisk || (p.absorbedSunsForDisk || 0) > 0);
            const diskR = p.size * 1.72;
            const auraR = p.size * 2.55;
            const jitterX = (Math.random() - 0.5) * 1.1;
            const jitterY = (Math.random() - 0.5) * 1.1;

            // 1. Violent Gravitational Distortion Halo
            const bhAuraGrad = ctx.createRadialGradient(
              x + jitterX * 0.4,
              y + jitterY * 0.4,
              p.size * 0.85,
              x,
              y,
              auraR
            );
            if (isSolarFed) {
              bhAuraGrad.addColorStop(0, 'rgba(251, 191, 36, 0.36)');
              bhAuraGrad.addColorStop(0.45, 'rgba(239, 68, 68, 0.18)');
              bhAuraGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
            } else {
              bhAuraGrad.addColorStop(0, 'rgba(0, 242, 254, 0.34)');
              bhAuraGrad.addColorStop(0.45, 'rgba(139, 92, 246, 0.22)');
              bhAuraGrad.addColorStop(1, 'rgba(139, 92, 246, 0)');
            }
            ctx.fillStyle = bhAuraGrad;
            ctx.beginPath();
            ctx.arc(x, y, auraR, 0, Math.PI * 2);
            ctx.fill();

            // 2. Turbulent Warped-Spacetime Aura Ring + Volatile Crackle Arcs
            ctx.save();
            ctx.translate(x + jitterX, y + jitterY);
            const segs = 24;
            ctx.beginPath();
            for (let i = 0; i <= segs; i++) {
              const a = (Math.PI * 2 * i) / segs;
              const warp =
                Math.sin(a * 5 + now * 0.026) * (p.size * 0.16) +
                Math.cos(a * 3 - now * 0.034) * (p.size * 0.12) +
                (Math.random() - 0.5) * 1.4;
              const rWarp = diskR * 1.06 + warp;
              const vx = Math.cos(a) * rWarp;
              const vy = Math.sin(a) * rWarp;
              if (i === 0) ctx.moveTo(vx, vy);
              else ctx.lineTo(vx, vy);
            }
            ctx.closePath();
            ctx.strokeStyle = isSolarFed ? 'rgba(249, 115, 22, 0.55)' : 'rgba(168, 85, 247, 0.55)';
            ctx.lineWidth = 1.3;
            ctx.stroke();

            // High-energy counter-rotating plasma slashes
            ctx.save();
            ctx.rotate(now * 0.0085);
            ctx.beginPath();
            ctx.arc(0, 0, diskR * 0.96, 0.2, Math.PI * 0.75);
            ctx.strokeStyle = isSolarFed ? 'rgba(254, 240, 138, 0.85)' : 'rgba(0, 242, 254, 0.85)';
            ctx.lineWidth = 1.6;
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(0, 0, diskR * 1.18, Math.PI + 0.35, Math.PI * 1.85);
            ctx.strokeStyle = isSolarFed ? 'rgba(239, 68, 68, 0.7)' : 'rgba(192, 132, 252, 0.75)';
            ctx.lineWidth = 1.3;
            ctx.stroke();
            ctx.restore();

            // Volatile crackling plasma tendrils snapping out from event horizon
            for (let f = 0; f < 5; f++) {
              const flareAng = now * (f % 2 === 0 ? 0.011 : -0.014) + f * 1.256 + (Math.random() - 0.5) * 0.45;
              const rIn = p.size * 1.02;
              const rMid = p.size * (1.35 + Math.random() * 0.25);
              const rOut = p.size * (1.75 + Math.random() * 0.55);
              const bend = (Math.random() - 0.5) * 0.35;
              ctx.beginPath();
              ctx.moveTo(Math.cos(flareAng) * rIn, Math.sin(flareAng) * rIn);
              ctx.lineTo(Math.cos(flareAng + bend) * rMid, Math.sin(flareAng + bend) * rMid);
              ctx.lineTo(Math.cos(flareAng - bend * 0.6) * rOut, Math.sin(flareAng - bend * 0.6) * rOut);
              ctx.strokeStyle = isSolarFed
                ? (f % 2 === 0 ? 'rgba(254, 240, 138, 0.85)' : 'rgba(249, 115, 22, 0.7)')
                : (f % 2 === 0 ? 'rgba(0, 242, 254, 0.85)' : 'rgba(168, 85, 247, 0.75)');
              ctx.lineWidth = 1.1;
              ctx.stroke();
            }
            ctx.restore();

            // Accretion Disk
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(-now * 0.0028);
            if (p.hasYellowDisk) {
              ctx.beginPath();
              ctx.arc(0, 0, diskR * 1.25, 0, Math.PI * 2);
              ctx.strokeStyle = 'rgba(251, 191, 36, 0.65)';
              ctx.lineWidth = 2.2;
              ctx.shadowBlur = 12;
              ctx.shadowColor = '#fbbf24';
              ctx.stroke();

              ctx.beginPath();
              ctx.arc(0, 0, diskR * 1.1, 0, Math.PI * 0.9);
              ctx.strokeStyle = 'rgba(254, 240, 138, 0.95)';
              ctx.lineWidth = 2.0;
              ctx.stroke();
            } else if (p.absorbedSunsForDisk && p.absorbedSunsForDisk >= 2) {
              ctx.beginPath();
              ctx.arc(0, 0, diskR * 1.35, 0, Math.PI * 2);
              ctx.strokeStyle = 'rgba(249, 115, 22, 0.65)';
              ctx.lineWidth = 2.8;
              ctx.shadowBlur = 14;
              ctx.shadowColor = '#f97316';
              ctx.stroke();

              ctx.beginPath();
              ctx.arc(0, 0, diskR * 1.15, 0, Math.PI * 2);
              ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)';
              ctx.lineWidth = 2.0;
              ctx.stroke();

              ctx.beginPath();
              ctx.arc(0, 0, diskR * 0.98, -0.3, Math.PI * 0.8);
              ctx.strokeStyle = '#ffffff';
              ctx.lineWidth = 1.8;
              ctx.stroke();
            } else if (p.absorbedSunsForDisk === 1) {
              ctx.beginPath();
              ctx.arc(0, 0, diskR * 1.15, 0, Math.PI * 2);
              ctx.strokeStyle = 'rgba(251, 146, 60, 0.55)';
              ctx.lineWidth = 1.5;
              ctx.shadowBlur = 9;
              ctx.shadowColor = '#fb923c';
              ctx.stroke();

              ctx.beginPath();
              ctx.arc(0, 0, diskR, 0, Math.PI * 0.7);
              ctx.strokeStyle = 'rgba(254, 240, 138, 0.85)';
              ctx.lineWidth = 1.6;
              ctx.stroke();
            } else {
              ctx.beginPath();
              ctx.arc(0, 0, diskR, 0, Math.PI * 2);
              ctx.strokeStyle = 'rgba(0, 242, 254, 0.45)';
              ctx.lineWidth = 1.2;
              ctx.shadowBlur = 8;
              ctx.shadowColor = '#00f2fe';
              ctx.stroke();

              ctx.beginPath();
              ctx.arc(0, 0, diskR - 1.5, 0, Math.PI * 0.6);
              ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
              ctx.lineWidth = 1.5;
              ctx.stroke();
            }
            ctx.restore();

            // Violently vibrating event horizon rim
            const tremor = (Math.random() - 0.5) * 1.4;
            ctx.beginPath();
            ctx.arc(x + jitterX * 0.5, y + jitterY * 0.5, p.size + 1.1 + tremor, 0, Math.PI * 2);
            ctx.strokeStyle = isSolarFed ? 'rgba(251, 191, 36, 0.95)' : 'rgba(0, 242, 254, 0.92)';
            ctx.lineWidth = 1.4;
            ctx.shadowBlur = 10;
            ctx.shadowColor = isSolarFed ? '#fbbf24' : '#00f2fe';
            ctx.stroke();

            // Black singularity core
            ctx.beginPath();
            ctx.arc(x, y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = '#000000';
            ctx.fill();

            if (p.pulseAnim && p.pulseAnim > 0) {
              ctx.beginPath();
              ctx.arc(x, y, p.size * (1 + (1 - p.pulseAnim) * 1.5), 0, Math.PI * 2);
              ctx.strokeStyle = p.hasYellowDisk ? `rgba(251, 191, 36, ${p.pulseAnim * 0.9})` : `rgba(0, 242, 254, ${p.pulseAnim * 0.9})`;
              ctx.lineWidth = 2.0;
              ctx.stroke();
              p.pulseAnim = Math.max(0, p.pulseAnim - 0.035);
            }
            ctx.shadowBlur = 0;
            continue;
          }

          // STANDARD BLACK HOLE RENDERING WITH ACCRETION DISK VARIATIONS (reverted to original aura):
          // - hasYellowDisk: Bright incandescent yellowish accretion disk
          // - absorbedSunsForDisk === 1: Minor amber accretion disk
          // - absorbedSunsForDisk >= 2: Full-on incandescent multi-layered golden-orange accretion disk!
          // - Default: Subtle cyan accretion disk
          const diskR = p.size * 1.65;
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(-now * 0.002);

          if (p.hasYellowDisk) {
            // Incandescent yellowish accretion disk
            ctx.beginPath();
            ctx.arc(0, 0, diskR * 1.25, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(251, 191, 36, 0.65)';
            ctx.lineWidth = 2.4;
            ctx.shadowBlur = 14;
            ctx.shadowColor = '#fbbf24';
            ctx.stroke();

            // Bright Doppler relativistic crescent
            ctx.beginPath();
            ctx.arc(0, 0, diskR * 1.1, 0, Math.PI * 0.9);
            ctx.strokeStyle = 'rgba(254, 240, 138, 0.95)';
            ctx.lineWidth = 2.2;
            ctx.stroke();
          } else if (p.absorbedSunsForDisk && p.absorbedSunsForDisk >= 2) {
            // Full-on accretion disk (absorbed 2+ Suns): Multi-layer golden-amber relativistic disk!
            ctx.beginPath();
            ctx.arc(0, 0, diskR * 1.35, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(249, 115, 22, 0.65)';
            ctx.lineWidth = 3.0;
            ctx.shadowBlur = 16;
            ctx.shadowColor = '#f97316';
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(0, 0, diskR * 1.15, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)';
            ctx.lineWidth = 2.2;
            ctx.stroke();

            // Luminous photon ring crescent
            ctx.beginPath();
            ctx.arc(0, 0, diskR * 0.98, -0.3, Math.PI * 0.8);
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2.0;
            ctx.stroke();
          } else if (p.absorbedSunsForDisk === 1) {
            // Minor accretion disk (absorbed 1 Sun): Fine warm amber ring & photon crescent
            ctx.beginPath();
            ctx.arc(0, 0, diskR * 1.15, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(251, 146, 60, 0.55)';
            ctx.lineWidth = 1.6;
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#fb923c';
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(0, 0, diskR, 0, Math.PI * 0.7);
            ctx.strokeStyle = 'rgba(254, 240, 138, 0.85)';
            ctx.lineWidth = 1.8;
            ctx.stroke();
          } else {
            // Default subtle cyan accretion disk
            ctx.beginPath();
            ctx.arc(0, 0, diskR, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(0, 242, 254, 0.35)';
            ctx.lineWidth = 1.2;
            ctx.shadowBlur = 8;
            ctx.shadowColor = '#00f2fe';
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(0, 0, diskR - 1.5, 0, Math.PI * 0.6);
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
            ctx.lineWidth = 1.5;
            ctx.stroke();
          }
          ctx.restore();

          // Vibrating event horizon rim
          const tremor = (Math.random() - 0.5) * 0.6;
          ctx.beginPath();
          ctx.arc(x, y, p.size + 1.2 + tremor, 0, Math.PI * 2);
          ctx.strokeStyle = p.hasYellowDisk || (p.absorbedSunsForDisk || 0) > 0 ? 'rgba(251, 191, 36, 0.9)' : 'rgba(0, 242, 254, 0.85)';
          ctx.lineWidth = 1.4;
          ctx.shadowBlur = 10;
          ctx.shadowColor = p.hasYellowDisk || (p.absorbedSunsForDisk || 0) > 0 ? '#fbbf24' : '#00f2fe';
          ctx.stroke();

          // Black singularity core
          ctx.beginPath();
          ctx.arc(x, y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = '#000000';
          ctx.fill();

          if (p.pulseAnim && p.pulseAnim > 0) {
            ctx.beginPath();
            ctx.arc(x, y, p.size * (1 + (1 - p.pulseAnim) * 1.4), 0, Math.PI * 2);
            ctx.strokeStyle = p.hasYellowDisk ? `rgba(251, 191, 36, ${p.pulseAnim * 0.9})` : `rgba(0, 242, 254, ${p.pulseAnim * 0.9})`;
            ctx.lineWidth = 2.2;
            ctx.stroke();
            p.pulseAnim = Math.max(0, p.pulseAnim - 0.035);
          }
          ctx.shadowBlur = 0;
          continue;
        }

        // C. STANDARD COMET RENDERING
        const tailAngle = p.angle + vortexRotation - p.speed * 4;
        const tailX = dynamicCenterX + p.perturbX + Math.cos(tailAngle) * (p.radius + 1.2) * 1.2;
        const tailY = dynamicCenterY + p.perturbY + Math.sin(tailAngle) * (p.radius + 0.7) * 0.7;

        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(x, y);
        ctx.strokeStyle = p.color;
        ctx.globalAlpha = p.alpha * 0.4 * vortexRevealAlpha;
        ctx.lineWidth = Math.max(0.8, p.size * 0.8);
        ctx.stroke();
        ctx.globalAlpha = vortexRevealAlpha;

        // Comet Head (pre-rendered glow sprite)
        drawGlowDot(x, y, p.size, p.color, p.color, 8);
      }

      // 4. ESCAPING & RETURNING RETRO SPACESHIPS (scaled by time scale)
      for (let pIdx = pendingReturnShips.length - 1; pIdx >= 0; pIdx--) {
        const ret = pendingReturnShips[pIdx];
        ret.remainingMs -= 16.67 * ts;
        if (ret.remainingMs <= 0) {
          pendingReturnShips.splice(pIdx, 1);

          // Spawn returning colonizer ship just inside discard boundary aimed toward its target Red Planet (or divert to surviving Earth / wander safely)
          const entryAngle = ret.exitAngle + (Math.random() - 0.5) * 0.35;
          const entryDist = Math.hypot(width * 0.5, height * 0.5) + 55;
          const sx = Math.max(-95, Math.min(width + 95, dynamicCenterX + Math.cos(entryAngle) * entryDist));
          const sy = Math.max(-95, Math.min(height + 95, dynamicCenterY + Math.sin(entryAngle) * entryDist));

          let foundHomeRedPlanet: Comet | null = null;
          let fallbackEarth: Comet | null = null;
          let fallbackEarthDist = Infinity;

          for (let b = 0; b < comets.length; b++) {
            const c = comets[b];
            if (c.bodyId === ret.targetPlanetId && c.specialType === 'red_planet') {
              foundHomeRedPlanet = c;
              break;
            }
            if (c.specialType === 'earth' && !c.isRedWhiteMoon) {
              const ePos = getCometPos(c, dynamicCenterX, dynamicCenterY);
              const eDist = Math.hypot(ePos.x - sx, ePos.y - sy) - (c.isLivingEarth ? 140 : 0);
              if (eDist < fallbackEarthDist) {
                fallbackEarthDist = eDist;
                fallbackEarth = c;
              }
            }
          }

          let dirAng = entryAngle + Math.PI * 0.62; // Safe outer cross-system wander angle if no planet survives
          let returningFlag = false;
          let terraformFlag = false;
          let targetId: number | undefined = undefined;

          if (foundHomeRedPlanet) {
            const tPos = getCometPos(foundHomeRedPlanet, dynamicCenterX, dynamicCenterY);
            dirAng = Math.atan2(tPos.y - sy, tPos.x - sx);
            returningFlag = true;
            terraformFlag = true;
            targetId = ret.targetPlanetId;
          } else if (fallbackEarth) {
            if (!fallbackEarth.bodyId) fallbackEarth.bodyId = nextCelestialId++;
            const ePos = getCometPos(fallbackEarth, dynamicCenterX, dynamicCenterY);
            dirAng = Math.atan2(ePos.y - sy, ePos.x - sx);
            targetId = fallbackEarth.bodyId;
          }

          const returnSpeed = 4.6;
          spaceships.push({
            x: sx,
            y: sy,
            vx: Math.cos(dirAng) * returnSpeed,
            vy: Math.sin(dirAng) * returnSpeed,
            angle: dirAng,
            alpha: 1.0,
            exhaust: [],
            isTerraformShip: terraformFlag,
            targetPlanetId: targetId,
            isReturning: returningFlag,
            ageMs: 1500,
          });
          playCelestialTierSound('spaceship', sfxVolumeRef.current);
        }
      }

      for (let s = spaceships.length - 1; s >= 0; s--) {
        const ship = spaceships[s];
        ship.ageMs = (ship.ageMs || 0) + 16.67 * ts;
        if (!ship.isHeld) {
          // Curve trajectory gently under Central Vortex gravity
          const toCx = dynamicCenterX - ship.x;
          const toCy = dynamicCenterY - ship.y;
          const centerDistSq = toCx * toCx + toCy * toCy;
          const centerDist = Math.sqrt(centerDistSq) || 1;
          const centralGrav = (680 * currentHorizonScale) / (centerDistSq + 2600);
          ship.vx += (toCx / centerDist) * centralGrav * ts;
          ship.vy += (toCy / centerDist) * centralGrav * ts;

          // Curve trajectory under nearby black holes, Hawking stars, suns, and gas giants
          for (let b = 0; b < comets.length; b++) {
            const body = comets[b];
            if (!body.specialType || body.isHeld) continue;
            if (
              body.specialType !== 'blackhole' &&
              body.specialType !== 'hawking_star' &&
              body.specialType !== 'sun' &&
              body.specialType !== 'gas_giant'
            ) {
              continue;
            }
            const bPos = getCometPos(body, dynamicCenterX, dynamicCenterY);
            const dx = bPos.x - ship.x;
            const dy = bPos.y - ship.y;
            const d = Math.hypot(dx, dy);
            const gravRadius =
              body.specialType === 'blackhole'
                ? 95
                : body.specialType === 'hawking_star'
                  ? 68
                  : body.specialType === 'sun'
                    ? 52
                    : 50;
            if (d > 2 && d < gravRadius) {
              const strength =
                body.specialType === 'blackhole'
                  ? 0.24
                  : body.specialType === 'hawking_star'
                    ? 0.14
                    : body.specialType === 'sun'
                      ? 0.08
                      : 0.055;
              const pull = ((gravRadius - d) / gravRadius) * strength * ts;
              ship.vx += (dx / d) * pull;
              ship.vy += (dy / d) * pull;
            }
          }

          // Returning colonizer ship homes toward its surviving bluer Red Planet (or diverts to an Earth / wanders off if destroyed)
          if (ship.isReturning && ship.targetPlanetId !== undefined) {
            let foundRedTarget = false;
            for (let b = 0; b < comets.length; b++) {
              const body = comets[b];
              if (body.bodyId === ship.targetPlanetId && body.specialType === 'red_planet') {
                const bPos = getCometPos(body, dynamicCenterX, dynamicCenterY);
                const hx = bPos.x - ship.x;
                const hy = bPos.y - ship.y;
                const hd = Math.hypot(hx, hy) || 1;
                const desiredVx = (hx / hd) * 4.8;
                const desiredVy = (hy / hd) * 4.8;
                const steer = Math.min(0.14, 0.065 * ts);
                ship.vx += (desiredVx - ship.vx) * steer;
                ship.vy += (desiredVy - ship.vy) * steer;
                foundRedTarget = true;
                break;
              }
            }
            if (!foundRedTarget) {
              // Original Red Planet was destroyed: divert to another surviving Earth or wander safely away
              let altEarth: Comet | null = null;
              let altBestScore = Infinity;
              for (let b = 0; b < comets.length; b++) {
                const body = comets[b];
                if (body.specialType === 'earth' && !body.isRedWhiteMoon) {
                  const ePos = getCometPos(body, dynamicCenterX, dynamicCenterY);
                  const eScore = Math.hypot(ePos.x - ship.x, ePos.y - ship.y) - (body.isLivingEarth ? 140 : 0);
                  if (eScore < altBestScore) {
                    altBestScore = eScore;
                    altEarth = body;
                  }
                }
              }
              ship.isReturning = false;
              ship.isTerraformShip = false;
              if (altEarth) {
                if (!altEarth.bodyId) altEarth.bodyId = nextCelestialId++;
                ship.targetPlanetId = altEarth.bodyId;
              } else {
                ship.targetPlanetId = undefined;
                const outAng = Math.atan2(ship.y - dynamicCenterY, ship.x - dynamicCenterX) + 0.55;
                ship.vx = Math.cos(outAng) * 4.4;
                ship.vy = Math.sin(outAng) * 4.4;
              }
            }
          } else if (!ship.isTerraformShip && (ship.ageMs || 0) > 1200) {
            // Diverted ship homing to fallback Earth OR wandering ship locked onto a Living Earth Radio Beacon!
            let beaconTarget: Comet | null = null;
            let beaconBestDist = Infinity;

            if (ship.targetPlanetId !== undefined) {
              for (let b = 0; b < comets.length; b++) {
                const body = comets[b];
                if (body.bodyId === ship.targetPlanetId && body.specialType === 'earth' && !body.isRedWhiteMoon) {
                  beaconTarget = body;
                  break;
                }
              }
              if (!beaconTarget) ship.targetPlanetId = undefined;
            }

            if (!beaconTarget) {
              for (let b = 0; b < comets.length; b++) {
                const body = comets[b];
                if (body.specialType === 'earth' && !body.isRedWhiteMoon && body.isLivingEarth && !body.isHeld) {
                  const bPos = getCometPos(body, dynamicCenterX, dynamicCenterY);
                  const dBeacon = Math.hypot(bPos.x - ship.x, bPos.y - ship.y);
                  if (dBeacon <= 230 && dBeacon < beaconBestDist) {
                    beaconBestDist = dBeacon;
                    beaconTarget = body;
                  }
                }
              }
            }

            if (beaconTarget) {
              const bPos = getCometPos(beaconTarget, dynamicCenterX, dynamicCenterY);
              const hx = bPos.x - ship.x;
              const hy = bPos.y - ship.y;
              const hd = Math.hypot(hx, hy) || 1;
              const desiredVx = (hx / hd) * 4.5;
              const desiredVy = (hy / hd) * 4.5;
              const steer = Math.min(0.12, 0.055 * ts);
              ship.vx += (desiredVx - ship.vx) * steer;
              ship.vy += (desiredVy - ship.vy) * steer;
            }
          }

          // Evasive left/right steering around destructive Ringed Sun rings, lethal cores, & incoming comets
          const curSpdForSteer = Math.hypot(ship.vx, ship.vy);
          if (curSpdForSteer > 0.25) {
            const fx = ship.vx / curSpdForSteer;
            const fy = ship.vy / curSpdForSteer;
            const rx = -fy;
            const ry = fx;
            let steerTurnRad = 0;

            // A. Steer clear of destructive Ringed Sun plasma rings & lethal non-dockable bodies
            for (let b = 0; b < comets.length; b++) {
              const body = comets[b];
              if (!body.specialType || body.isHeld) continue;
              if (body.specialType === 'earth' || body.specialType === 'ice_planet') continue;
              if (body.specialType === 'red_planet' && ship.isReturning && body.bodyId === ship.targetPlanetId) continue;

              const bPos = getCometPos(body, dynamicCenterX, dynamicCenterY);
              const toBx = bPos.x - ship.x;
              const toBy = bPos.y - ship.y;
              const forward = toBx * fx + toBy * fy;

              if (body.specialType === 'sun' && body.hasRings) {
                const ringR = Math.max(body.ringRadius || 26, body.size * 2.0);
                const guardR = ringR + 22;
                if (forward > -8 && forward < guardR + 54) {
                  const lat = toBx * rx + toBy * ry;
                  if (Math.abs(lat) < guardR) {
                    const sideSign = lat >= 0 ? -1 : 1;
                    const urgency = (guardR - Math.abs(lat)) / guardR;
                    steerTurnRad += sideSign * urgency * 0.115 * ts;
                  }
                }
              } else if (
                body.specialType === 'blackhole' ||
                body.specialType === 'hawking_star' ||
                body.specialType === 'sun' ||
                body.specialType === 'gas_giant'
              ) {
                const guardR = body.size + 26;
                if (forward > 0 && forward < guardR + 42) {
                  const lat = toBx * rx + toBy * ry;
                  if (Math.abs(lat) < guardR) {
                    const sideSign = lat >= 0 ? -1 : 1;
                    const urgency = (guardR - Math.abs(lat)) / guardR;
                    steerTurnRad += sideSign * urgency * 0.08 * ts;
                  }
                }
              }
            }

            // B. Gently bank left/right to dodge incoming/ahead standard comets when possible
            for (let c = 0; c < comets.length; c++) {
              const sc = comets[c];
              if (sc.specialType || sc.isHyperFast || sc.isHeld || sc.isBreakingApart) continue;
              const cPos = getCometPos(sc, dynamicCenterX, dynamicCenterY);
              const dx = cPos.x - ship.x;
              const dy = cPos.y - ship.y;
              if (dx * dx + dy * dy > 84 * 84) continue;
              const forward = dx * fx + dy * fy;
              const lat = dx * rx + dy * ry;
              if (forward > -4 && forward < 76 && Math.abs(lat) < sc.size + 14) {
                const sideSign = lat >= 0 ? -1 : 1;
                const urgency = ((76 - Math.max(0, forward)) / 76) * 0.075 * ts;
                steerTurnRad += sideSign * urgency;
              }
            }

            if (Math.abs(steerTurnRad) > 0.0005) {
              const maxTurn = 0.092 * ts;
              const clampedTurn = Math.max(-maxTurn, Math.min(maxTurn, steerTurnRad));
              const cosT = Math.cos(clampedTurn);
              const sinT = Math.sin(clampedTurn);
              const nvx = ship.vx * cosT - ship.vy * sinT;
              const nvy = ship.vx * sinT + ship.vy * cosT;
              ship.vx = nvx;
              ship.vy = nvy;
            }
          }

          const shipSpeed = Math.hypot(ship.vx, ship.vy);
          if (shipSpeed > 14) {
            ship.vx = (ship.vx / shipSpeed) * 14;
            ship.vy = (ship.vy / shipSpeed) * 14;
          }
          if (shipSpeed > 0.05) {
            ship.angle = Math.atan2(ship.vy, ship.vx);
          }

          ship.x += ship.vx * ts;
          ship.y += ship.vy * ts;

          // Mid-air deflection when two unheld Spaceships cross paths
          for (let o = s - 1; o >= 0; o--) {
            const other = spaceships[o];
            if (!other || other.isHeld) continue;
            const dx = ship.x - other.x;
            const dy = ship.y - other.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 14) {
              const nx = dist > 0.01 ? dx / dist : Math.cos(ship.angle);
              const ny = dist > 0.01 ? dy / dist : Math.sin(ship.angle);
              const overlap = (14.6 - dist) * 0.5;
              ship.x += nx * overlap;
              ship.y += ny * overlap;
              other.x -= nx * overlap;
              other.y -= ny * overlap;

              const rvx = ship.vx - other.vx;
              const rvy = ship.vy - other.vy;
              const relVn = rvx * nx + rvy * ny;
              if (relVn < 0) {
                const impulse = -relVn * 0.95;
                ship.vx += nx * impulse;
                ship.vy += ny * impulse;
                other.vx -= nx * impulse;
                other.vy -= ny * impulse;
              } else {
                ship.vx += nx * 1.2;
                ship.vy += ny * 1.2;
                other.vx -= nx * 1.2;
                other.vy -= ny * 1.2;
              }
              ship.angle = Math.atan2(ship.vy, ship.vx);
              other.angle = Math.atan2(other.vy, other.vx);

              const mx = (ship.x + other.x) * 0.5;
              const my = (ship.y + other.y) * 0.5;
              playSpringBounceSound(sfxVolumeRef.current, 2.2, false);
              ripples.push({
                x: mx,
                y: my,
                radius: 3,
                maxRadius: 42,
                alpha: 0.85,
                speed: 3.2,
                lineWidth: 1.6,
                color: '#00f2fe',
              });
              for (let sp = 0; sp < 8; sp++) {
                const ang = (Math.PI * 2 * sp) / 8;
                sparks.push({
                  x: mx,
                  y: my,
                  vx: Math.cos(ang) * (Math.random() * 2.2 + 0.8),
                  vy: Math.sin(ang) * (Math.random() * 2.2 + 0.8),
                  alpha: 0.9,
                  size: 1.3,
                  color: sp % 2 === 0 ? '#00f2fe' : '#ffffff',
                });
              }
            }
          }

          if (
            activeBounceLine &&
            ship.x >= activeBounceLine.left &&
            ship.x <= activeBounceLine.right &&
            ship.y + 6 >= activeBounceLine.y &&
            ship.y - 6 <= activeBounceLine.y + 20 &&
            ship.vy > 0
          ) {
            ship.y = activeBounceLine.y - 6;
            ship.vy = -Math.max(1.2, Math.abs(ship.vy) * 0.92);
            ship.vx *= 0.96;
            ship.angle = Math.atan2(ship.vy, ship.vx);
            triggerLineBounce(ship.x, activeBounceLine.y, 6);
          }

          // Check Central Vortex consumption
          const newCenterDist = Math.hypot(ship.x - dynamicCenterX, ship.y - dynamicCenterY);
          if (newCenterDist <= EVENT_HORIZON_R + 4) {
            centralAuraScaleBonus += 1.6;
            centralAuraShakeBonus += 1.0;
            playCelestialTierSound('absorb', sfxVolumeRef.current);
            ripples.push({
              x: dynamicCenterX,
              y: dynamicCenterY,
              radius: 6,
              maxRadius: 85,
              alpha: 0.9,
              speed: 4.2,
              lineWidth: 2.2,
              color: '#00f2fe',
            });
            for (let sp = 0; sp < 10; sp++) {
              const ang = (Math.PI * 2 * sp) / 10;
              sparks.push({
                x: dynamicCenterX,
                y: dynamicCenterY,
                vx: Math.cos(ang) * (Math.random() * 2.5 + 1.0),
                vy: Math.sin(ang) * (Math.random() * 2.5 + 1.0),
                alpha: 0.9,
                size: 1.5,
                color: sp % 2 === 0 ? '#00f2fe' : '#ffffff',
              });
            }
            spaceships.splice(s, 1);
            continue;
          }

          // Check collisions with Earth (safe docking), Red Planet (terraforming arrival OR emergency bounce), Gas Giant (storm swallowed), or Black Hole / Sun / Hawking Star (consumed)
          let shipResolved = false;
          for (let b = 0; b < comets.length; b++) {
            const body = comets[b];
            if (!body.specialType) continue;
            const bPos = getCometPos(body, dynamicCenterX, dynamicCenterY);
            const d = Math.hypot(bPos.x - ship.x, bPos.y - ship.y);

            // Moons of any kind (Hot Red, Water, or normal) are NEVER valid colonization/landing grounds: bounce off cleanly
            if (body.specialType === 'gas_giant' && body.moons && body.moons.length > 0 && !body.isHeld) {
              let bouncedMoon = false;
              for (let mIdx = 0; mIdx < body.moons.length; mIdx++) {
                const moon = body.moons[mIdx];
                const mPos = getGasGiantMoonPos(body, bPos.x, bPos.y, moon);
                const md = Math.hypot(mPos.x - ship.x, mPos.y - ship.y);
                if (md <= moon.size + 6.5) {
                  const safeMd = md || 1;
                  const nx = (ship.x - mPos.x) / safeMd;
                  const ny = (ship.y - mPos.y) / safeMd;
                  ship.x = mPos.x + nx * (moon.size + 7.2);
                  ship.y = mPos.y + ny * (moon.size + 7.2);
                  const vn = ship.vx * nx + ship.vy * ny;
                  if (vn < 0) {
                    ship.vx -= 1.9 * vn * nx;
                    ship.vy -= 1.9 * vn * ny;
                  } else {
                    ship.vx += nx * 1.8;
                    ship.vy += ny * 1.8;
                  }
                  ship.angle = Math.atan2(ship.vy, ship.vx);
                  playSpringBounceSound(sfxVolumeRef.current, Math.max(3, moon.size * 0.7), false);
                  ripples.push({
                    x: mPos.x + nx * moon.size,
                    y: mPos.y + ny * moon.size,
                    radius: 3,
                    maxRadius: 44,
                    alpha: 0.88,
                    speed: 3.2,
                    lineWidth: 1.7,
                    color: moon.isHotRed ? '#ef4444' : moon.hasWater ? '#38bdf8' : '#ffe4e6',
                  });
                  for (let sp = 0; sp < 8; sp++) {
                    const ang = Math.atan2(ny, nx) + (Math.random() - 0.5) * 1.3;
                    sparks.push({
                      x: mPos.x + nx * moon.size,
                      y: mPos.y + ny * moon.size,
                      vx: Math.cos(ang) * (Math.random() * 2.0 + 0.8),
                      vy: Math.sin(ang) * (Math.random() * 2.0 + 0.8),
                      alpha: 0.88,
                      size: 1.3,
                      color: moon.isHotRed
                        ? sp % 2 === 0 ? '#ef4444' : '#f97316'
                        : moon.hasWater
                          ? sp % 2 === 0 ? '#38bdf8' : '#ffffff'
                          : sp % 2 === 0 ? '#ffe4e6' : '#f87171',
                    });
                  }
                  bouncedMoon = true;
                  break;
                }
              }
              if (bouncedMoon) break;
            }

            if (d <= body.size + 6.5) {
              if (body.specialType === 'earth' && body.isRedWhiteMoon) {
                // Detached Moons of any kind (Hot Red, Water, or normal) are NEVER valid colonization/landing grounds: bounce off cleanly
                const safeD = d || 1;
                const nx = (ship.x - bPos.x) / safeD;
                const ny = (ship.y - bPos.y) / safeD;
                ship.x = bPos.x + nx * (body.size + 7.2);
                ship.y = bPos.y + ny * (body.size + 7.2);
                const vn = ship.vx * nx + ship.vy * ny;
                if (vn < 0) {
                  ship.vx -= 1.9 * vn * nx;
                  ship.vy -= 1.9 * vn * ny;
                } else {
                  ship.vx += nx * 1.8;
                  ship.vy += ny * 1.8;
                }
                ship.angle = Math.atan2(ship.vy, ship.vx);
                body.pulseAnim = 1.0;
                playSpringBounceSound(sfxVolumeRef.current, Math.max(3, body.size * 0.7), false);
                ripples.push({
                  x: bPos.x + nx * body.size,
                  y: bPos.y + ny * body.size,
                  radius: 3,
                  maxRadius: 48,
                  alpha: 0.88,
                  speed: 3.2,
                  lineWidth: 1.8,
                  color: body.isHotRedMoon ? '#ef4444' : body.isWaterMoon ? '#38bdf8' : '#ffe4e6',
                });
                for (let sp = 0; sp < 8; sp++) {
                  const ang = Math.atan2(ny, nx) + (Math.random() - 0.5) * 1.3;
                  sparks.push({
                    x: bPos.x + nx * body.size,
                    y: bPos.y + ny * body.size,
                    vx: Math.cos(ang) * (Math.random() * 2.1 + 0.8),
                    vy: Math.sin(ang) * (Math.random() * 2.1 + 0.8),
                    alpha: 0.9,
                    size: 1.4,
                    color: body.isHotRedMoon
                      ? sp % 2 === 0 ? '#ef4444' : '#f97316'
                      : body.isWaterMoon
                        ? sp % 2 === 0 ? '#38bdf8' : '#ffffff'
                        : sp % 2 === 0 ? '#ffe4e6' : '#f87171',
                  });
                }
                break;
              } else if (body.specialType === 'earth') {
                // Safe docking / landing into Earth with gentle chime & sky-blue pulse
                body.pulseAnim = 1.0;
                playCelestialTierSound('dock', sfxVolumeRef.current);
                ripples.push({
                  x: bPos.x,
                  y: bPos.y,
                  radius: body.size,
                  maxRadius: 72,
                  alpha: 0.9,
                  speed: 3.0,
                  lineWidth: 2.0,
                  color: '#38bdf8',
                });
                for (let sp = 0; sp < 10; sp++) {
                  const ang = (Math.PI * 2 * sp) / 10;
                  sparks.push({
                    x: bPos.x,
                    y: bPos.y,
                    vx: Math.cos(ang) * (Math.random() * 1.8 + 0.6),
                    vy: Math.sin(ang) * (Math.random() * 1.8 + 0.6),
                    alpha: 0.85,
                    size: 1.4,
                    color: sp % 2 === 0 ? '#38bdf8' : '#e0f2fe',
                  });
                }
                spaceships.splice(s, 1);
                shipResolved = true;
                break;
              } else if (body.specialType === 'red_planet' || body.specialType === 'ice_planet') {
                if (body.specialType === 'red_planet' && ship.isReturning && ship.targetPlanetId !== undefined && body.bodyId === ship.targetPlanetId) {
                  // Returning colonizer spaceship docks into its bluer Red Planet -> begins (or reinforces) greening evolution!
                  if (body.terraformingStage !== 'greening') {
                    body.terraformingStage = 'greening';
                    body.terraformGreenProgress = body.terraformGreenProgress || 0;
                  }
                  body.pulseAnim = 1.0;
                  playCelestialTierSound('dock', sfxVolumeRef.current);
                  ripples.push({
                    x: bPos.x,
                    y: bPos.y,
                    radius: body.size,
                    maxRadius: 96,
                    alpha: 0.95,
                    speed: 3.4,
                    lineWidth: 2.4,
                    color: '#38bdf8',
                  });
                  for (let sp = 0; sp < 14; sp++) {
                    const ang = (Math.PI * 2 * sp) / 14;
                    sparks.push({
                      x: bPos.x,
                      y: bPos.y,
                      vx: Math.cos(ang) * (Math.random() * 2.0 + 0.7),
                      vy: Math.sin(ang) * (Math.random() * 2.0 + 0.7),
                      alpha: 0.9,
                      size: 1.5,
                      color: sp % 2 === 0 ? '#38bdf8' : '#22c55e',
                    });
                  }
                  spaceships.splice(s, 1);
                  shipResolved = true;
                  break;
                }

                // Emergency bounce off Red Planet / Ice Planet surface
                const isIce = body.specialType === 'ice_planet';
                const safeD = d || 1;
                const nx = (ship.x - bPos.x) / safeD;
                const ny = (ship.y - bPos.y) / safeD;
                const minSep = body.size + 7.2;
                ship.x = bPos.x + nx * minSep;
                ship.y = bPos.y + ny * minSep;

                const vn = ship.vx * nx + ship.vy * ny;
                if (vn < 0) {
                  ship.vx -= 1.92 * vn * nx;
                  ship.vy -= 1.92 * vn * ny;
                } else {
                  ship.vx += nx * 1.8;
                  ship.vy += ny * 1.8;
                }
                const bounceSpd = Math.hypot(ship.vx, ship.vy);
                if (bounceSpd < 2.8) {
                  const boost = 2.8 / (bounceSpd || 1);
                  ship.vx *= boost;
                  ship.vy *= boost;
                }
                ship.angle = Math.atan2(ship.vy, ship.vx);

                body.pulseAnim = 1.0;
                playSpringBounceSound(sfxVolumeRef.current, Math.max(4, body.size * 0.65), false);
                ripples.push({
                  x: bPos.x + nx * body.size,
                  y: bPos.y + ny * body.size,
                  radius: 4,
                  maxRadius: 64,
                  alpha: 0.9,
                  speed: 3.4,
                  lineWidth: 2.0,
                  color: isIce ? '#bae6fd' : '#ef4444',
                });
                for (let sp = 0; sp < 10; sp++) {
                  const ang = Math.atan2(ny, nx) + (Math.random() - 0.5) * 1.4;
                  sparks.push({
                    x: bPos.x + nx * body.size,
                    y: bPos.y + ny * body.size,
                    vx: Math.cos(ang) * (Math.random() * 2.5 + 1.0),
                    vy: Math.sin(ang) * (Math.random() * 2.5 + 1.0),
                    alpha: 0.92,
                    size: 1.5,
                    color: isIce ? (sp % 2 === 0 ? '#ffffff' : '#bae6fd') : sp % 2 === 0 ? '#ef4444' : '#fb923c',
                  });
                }
                break;
              } else {
                // Swallowed by Gas Giant storm, Black Hole, Sun, or Hawking Star
                body.pulseAnim = 1.0;
                if (body.specialType === 'blackhole') {
                  body.absorptionCount = (body.absorptionCount || 1) + 1;
                }
                playCelestialTierSound('absorb', sfxVolumeRef.current);
                const hazardColor =
                  body.specialType === 'sun'
                    ? '#fbbf24'
                    : body.specialType === 'gas_giant'
                      ? '#ec4899'
                      : '#00f2fe';
                const maxRip = body.specialType === 'gas_giant' ? 84 : 78;
                ripples.push({
                  x: bPos.x,
                  y: bPos.y,
                  radius: body.size,
                  maxRadius: maxRip,
                  alpha: 0.95,
                  speed: 3.8,
                  lineWidth: 2.2,
                  color: hazardColor,
                });
                const sparkTotal = body.specialType === 'gas_giant' ? 12 : 10;
                for (let sp = 0; sp < sparkTotal; sp++) {
                  const ang = (Math.PI * 2 * sp) / sparkTotal;
                  sparks.push({
                    x: bPos.x,
                    y: bPos.y,
                    vx: Math.cos(ang) * (Math.random() * 2.6 + 0.9),
                    vy: Math.sin(ang) * (Math.random() * 2.6 + 0.9),
                    alpha: 0.9,
                    size: 1.5,
                    color:
                      body.specialType === 'gas_giant'
                        ? sp % 2 === 0
                          ? '#ec4899'
                          : '#00f2fe'
                        : sp % 2 === 0
                          ? hazardColor
                          : '#ffffff',
                  });
                }
                spaceships.splice(s, 1);
                shipResolved = true;
                break;
              }
            } else if (body.specialType === 'sun' && body.hasRings && !body.isHeld) {
              // Ringed Sun's plasma ring plane shreds grazing spaceships
              const ringR = Math.max(body.ringRadius || 26, body.size * 2.0);
              if (d <= ringR + 6) {
                const cosR = Math.cos(0.35);
                const sinR = Math.sin(0.35);
                const relX = ship.x - bPos.x;
                const relY = ship.y - bPos.y;
                const lx = relX * cosR - relY * sinR;
                const ly = relX * sinR + relY * cosR;
                const rTilt = body.ringTilt || 0.42;
                const ellipR = Math.hypot(lx, ly / rTilt);
                if (ellipR >= ringR * 0.78 && ellipR <= ringR * 1.14) {
                  body.pulseAnim = 1.0;
                  playCelestialTierSound('absorb', sfxVolumeRef.current);
                  ripples.push({
                    x: ship.x,
                    y: ship.y,
                    radius: 4,
                    maxRadius: 68,
                    alpha: 0.95,
                    speed: 4.0,
                    lineWidth: 2.2,
                    color: '#fbbf24',
                  });
                  for (let sp = 0; sp < 14; sp++) {
                    const ang = (Math.PI * 2 * sp) / 14;
                    sparks.push({
                      x: ship.x,
                      y: ship.y,
                      vx: Math.cos(ang) * (Math.random() * 3.0 + 1.0),
                      vy: Math.sin(ang) * (Math.random() * 3.0 + 1.0),
                      alpha: 0.95,
                      size: 1.6,
                      color: sp % 2 === 0 ? '#fef08a' : '#f97316',
                    });
                  }
                  spaceships.splice(s, 1);
                  shipResolved = true;
                  break;
                }
              }
            }
          }
          if (shipResolved) continue;

          // Physical impact with unavoidable standard comet OR Hyper-Fast Comet destroys the ship
          if ((ship.ageMs || 0) > 80) {
            let shipDestroyed = false;
            for (let c = comets.length - 1; c >= 0; c--) {
              const sc = comets[c];
              if (!sc || sc.specialType || sc.isHeld || sc.isBreakingApart) continue;
              if (!sc.isHyperFast && (ship.ageMs || 0) <= 350) continue;
              const cPos = getCometPos(sc, dynamicCenterX, dynamicCenterY);
              if (Math.hypot(cPos.x - ship.x, cPos.y - ship.y) <= sc.size + 5.6) {
                playCelestialTierSound('supernova', sfxVolumeRef.current);
                ripples.push(
                  { x: ship.x, y: ship.y, radius: 4, maxRadius: 78, alpha: 0.96, speed: 4.6, lineWidth: 2.6, color: sc.isHyperFast ? '#00f2fe' : '#f97316' },
                  { x: ship.x, y: ship.y, radius: 3, maxRadius: 50, alpha: 0.92, speed: 3.8, lineWidth: 1.8, color: '#ffffff' }
                );
                for (let sp = 0; sp < 18; sp++) {
                  const ang = (Math.PI * 2 * sp) / 18 + (Math.random() - 0.5) * 0.3;
                  sparks.push({
                    x: ship.x,
                    y: ship.y,
                    vx: Math.cos(ang) * (1.2 + Math.random() * 3.4),
                    vy: Math.sin(ang) * (1.2 + Math.random() * 3.4),
                    alpha: 0.96,
                    size: Math.random() * 1.6 + 1.1,
                    color: sp % 4 === 0 ? '#ffffff' : sp % 4 === 1 ? '#fbbf24' : sp % 4 === 2 ? '#f97316' : '#00f2fe',
                  });
                }
                for (let db = 0; db < 10; db++) {
                  const ang = (Math.PI * 2 * db) / 10 + (Math.random() - 0.5) * 0.4;
                  breakupDebris.push({
                    x: ship.x,
                    y: ship.y,
                    vx: Math.cos(ang) * (1.4 + Math.random() * 3.0),
                    vy: Math.sin(ang) * (1.4 + Math.random() * 3.0),
                    alpha: 0.95,
                    size: Math.random() * 1.8 + 1.0,
                    color: db % 3 === 0 ? '#ffffff' : db % 3 === 1 ? '#94a3b8' : '#f97316',
                  });
                }
                if (!sc.isHyperFast) {
                  if (sc.isPermanent || comets.length > initialCometCount) {
                    comets.splice(c, 1);
                  } else {
                    sc.radius = maxDimension;
                    sc.originalRadius = maxDimension;
                    sc.angle = Math.random() * Math.PI * 2;
                    sc.size = sc.originalSize;
                    sc.alpha = Math.random() * 0.5 + 0.25;
                    sc.speed = 0.002 + Math.random() * 0.003;
                    sc.perturbX = 0;
                    sc.perturbY = 0;
                    sc.isBreakingApart = false;
                    sc.destructionProgress = 0;
                  }
                }
                spaceships.splice(s, 1);
                shipDestroyed = true;
                break;
              }
            }
            if (shipDestroyed) continue;
          }

          // Tactical defense:
          // 1) Launch high-speed homing nuclear missile early if an unheld Hyper-Fast Comet closes in so it intercepts before impact
          // 2) Last-resort micro-nuke if an un-avoided standard comet stays tightly in the forward collision corridor
          ship.microNukeCooldownMs = Math.max(0, (ship.microNukeCooldownMs || 0) - 16.67 * ts);
          let firedHyperNuke = false;
          for (let c = 0; c < comets.length; c++) {
            const hc = comets[c];
            if (!hc.isHyperFast || hc.isHeld || hc.hyperX === undefined || hc.hyperY === undefined) continue;
            if (spaceNukes.some((n) => n.targetComet === hc)) continue;
            const dxH = hc.hyperX - ship.x;
            const dyH = hc.hyperY - ship.y;
            const dHyper = Math.hypot(dxH, dyH);
            const relVx = (hc.hyperVx || 0) - ship.vx;
            const relVy = (hc.hyperVy || 0) - ship.vy;
            const closing = dxH * relVx + dyH * relVy < 0;
            if (dHyper <= 195 && (closing || dHyper <= 115)) {
              const tLead = Math.min(4.0, dHyper / 28);
              const leadX = hc.hyperX + (hc.hyperVx || 0) * tLead;
              const leadY = hc.hyperY + (hc.hyperVy || 0) * tLead;
              const launchAng = Math.atan2(leadY - ship.y, leadX - ship.x);
              const launchSpeed = 28.0;
              const spawnX = ship.x + Math.cos(launchAng) * 8;
              const spawnY = ship.y + Math.sin(launchAng) * 8;
              spaceNukes.push({
                x: spawnX,
                y: spawnY,
                vx: Math.cos(launchAng) * launchSpeed,
                vy: Math.sin(launchAng) * launchSpeed,
                angle: launchAng,
                targetComet: hc,
                trail: [],
                ageMs: 0,
                sourceShip: ship,
              });
              playCelestialTierSound('fling', sfxVolumeRef.current);
              ripples.push({
                x: spawnX,
                y: spawnY,
                radius: 2,
                maxRadius: 28,
                alpha: 0.9,
                speed: 3.4,
                lineWidth: 1.6,
                color: '#fbbf24',
              });
              for (let sp = 0; sp < 6; sp++) {
                const ang = launchAng + Math.PI + (Math.random() - 0.5) * 0.9;
                sparks.push({
                  x: spawnX,
                  y: spawnY,
                  vx: Math.cos(ang) * (Math.random() * 1.8 + 0.6),
                  vy: Math.sin(ang) * (Math.random() * 1.8 + 0.6),
                  alpha: 0.85,
                  size: 1.3,
                  color: sp % 2 === 0 ? '#fbbf24' : '#ef4444',
                });
              }
              firedHyperNuke = true;
              break;
            }
          }

          if (!firedHyperNuke && ship.microNukeCooldownMs <= 0) {
            const shipSpd = Math.hypot(ship.vx, ship.vy) || 1;
            const fx = ship.vx / shipSpd;
            const fy = ship.vy / shipSpd;
            let bestStdComet: Comet | null = null;
            let bestStdForward = Infinity;

            for (let c = 0; c < comets.length; c++) {
              const sc = comets[c];
              if (sc.specialType || sc.isHyperFast || sc.isHeld || sc.isBreakingApart) continue;
              if (spaceNukes.some((n) => n.targetComet === sc)) continue;
              const cPos = getCometPos(sc, dynamicCenterX, dynamicCenterY);
              const rx = cPos.x - ship.x;
              const ry = cPos.y - ship.y;
              const forward = rx * fx + ry * fy;
              const perp = Math.abs(rx * fy - ry * fx);
              if (forward > 3 && forward <= 44 && perp <= sc.size + 8.5) {
                if (forward < bestStdForward) {
                  bestStdForward = forward;
                  bestStdComet = sc;
                }
              }
            }

            if (bestStdComet) {
              const cPos = getCometPos(bestStdComet, dynamicCenterX, dynamicCenterY);
              const launchAng = Math.atan2(cPos.y - ship.y, cPos.x - ship.x);
              const launchSpeed = 19.0;
              const spawnX = ship.x + Math.cos(launchAng) * 7;
              const spawnY = ship.y + Math.sin(launchAng) * 7;
              spaceNukes.push({
                x: spawnX,
                y: spawnY,
                vx: Math.cos(launchAng) * launchSpeed,
                vy: Math.sin(launchAng) * launchSpeed,
                angle: launchAng,
                targetComet: bestStdComet,
                trail: [],
                ageMs: 0,
                isSmallNuke: true,
                sourceShip: ship,
              });
              ship.microNukeCooldownMs = 950;
              playCelestialTierSound('fling', sfxVolumeRef.current);
            }
          }
        }

        // Ion exhaust trail
        ship.exhaust.push({
          x: ship.x - Math.cos(ship.angle) * 5,
          y: ship.y - Math.sin(ship.angle) * 5,
          alpha: 0.85,
          size: 1.8,
        });

        for (let e = ship.exhaust.length - 1; e >= 0; e--) {
          const ex = ship.exhaust[e];
          ctx.globalAlpha = ex.alpha * vortexRevealAlpha;
          drawGlowDot(ex.x, ex.y, ex.size, '#00f2fe', '#00f2fe', 6);

          ex.alpha *= decay88;
          ex.size *= decay95;
          if (ex.alpha < 0.03) {
            ship.exhaust.splice(e, 1);
          }
        }
        ctx.globalAlpha = vortexRevealAlpha;

        // Draw Spaceship shuttle rotated towards ship.angle
        ctx.save();
        ctx.translate(ship.x, ship.y);
        ctx.rotate(ship.angle);

        // Shuttle hull
        ctx.beginPath();
        ctx.moveTo(7, 0); // nose cone
        ctx.lineTo(-4, -4); // left wing
        ctx.lineTo(-2, 0); // rear engine mount
        ctx.lineTo(-4, 4); // right wing
        ctx.closePath();
        ctx.fillStyle = '#ffffff';
        ctx.shadowBlur = 8;
        ctx.shadowColor = '#38bdf8';
        ctx.fill();

        // Cockpit window
        ctx.beginPath();
        ctx.arc(1, 0, 1.2, 0, Math.PI * 2);
        ctx.fillStyle = '#00f2fe';
        ctx.fill();

        // Ion thruster flare
        ctx.beginPath();
        ctx.moveTo(-2, -1.5);
        ctx.lineTo(-7 - Math.random() * 3, 0);
        ctx.lineTo(-2, 1.5);
        ctx.closePath();
        ctx.fillStyle = '#38bdf8';
        ctx.fill();

        ctx.restore();
        ctx.shadowBlur = 0;

        // Discard when fully out of view beyond the entire page (and schedule 1m return if departing terraform ship)
        if (
          ship.x < -120 ||
          ship.x > width + 120 ||
          ship.y < -120 ||
          ship.y > height + 120
        ) {
          if (ship.isTerraformShip && !ship.isReturning && ship.targetPlanetId !== undefined) {
            pendingReturnShips.push({
              targetPlanetId: ship.targetPlanetId,
              remainingMs: 60000,
              exitAngle: Math.atan2(ship.y - dynamicCenterY, ship.x - dynamicCenterX),
            });
          }
          spaceships.splice(s, 1);
        }
      }

      // 4b. TACTICAL, DEFLECTOR, MICRO & MASSIVE NUCLEAR INTERCEPTOR MISSILES
      for (let nIdx = spaceNukes.length - 1; nIdx >= 0; nIdx--) {
        const nuke = spaceNukes[nIdx];
        nuke.ageMs += 16.67 * ts;

        const target = nuke.targetComet;
        const targetIdx = comets.indexOf(target);
        if (targetIdx === -1 || target.isHeld || nuke.ageMs > 2800) {
          spaceNukes.splice(nIdx, 1);
          continue;
        }
        if (nuke.sourceBody && (comets.indexOf(nuke.sourceBody) === -1 || nuke.sourceBody.isHeld)) {
          spaceNukes.splice(nIdx, 1);
          continue;
        }

        const tPos = getCometPos(target, dynamicCenterX, dynamicCenterY);
        let tx = tPos.x;
        let ty = tPos.y;
        let targetHitR = target.size;
        let targetMoonIdx = -1;

        if (nuke.nukeMode === 'moon_debris') {
          if (!target.moons || target.moons.length === 0) {
            spaceNukes.splice(nIdx, 1);
            continue;
          }
          targetMoonIdx = target.moons.findIndex((m) => m.moonId === nuke.targetMoonId);
          if (targetMoonIdx === -1) {
            spaceNukes.splice(nIdx, 1);
            continue;
          }
          const targetMoon = target.moons[targetMoonIdx];
          const mPos = getGasGiantMoonPos(target, tPos.x, tPos.y, targetMoon);
          tx = mPos.x;
          ty = mPos.y;
          targetHitR = targetMoon.size;
        }

        const toTx = tx - nuke.x;
        const toTy = ty - nuke.y;
        const distToTarget = Math.hypot(toTx, toTy) || 1;
        const nukeSpeed = nuke.isMassive
          ? 15.5
          : nuke.isSmallNuke
            ? 19.2
            : target.isHyperFast
              ? 29.0
              : 18.5;
        let desiredVx = (toTx / distToTarget) * nukeSpeed;
        let desiredVy = (toTy / distToTarget) * nukeSpeed;

        // Obstacle avoidance: gently curve around Central Black Hole & any intervening celestial bodies until reaching target
        const dirX = toTx / distToTarget;
        const dirY = toTy / distToTarget;
        let avoidX = 0;
        let avoidY = 0;

        const cDx = dynamicCenterX - nuke.x;
        const cDy = dynamicCenterY - nuke.y;
        const cProj = cDx * dirX + cDy * dirY;
        const cSafeR = EVENT_HORIZON_R + 28;
        if (cProj > 0 && cProj < distToTarget - 6) {
          const cCross = cDx * dirY - cDy * dirX;
          if (Math.abs(cCross) < cSafeR) {
            const sideSign = cCross >= 0 ? -1 : 1;
            const urgency = (cSafeR - Math.abs(cCross)) / cSafeR;
            avoidX += -dirY * sideSign * urgency * nukeSpeed * 1.1;
            avoidY += dirX * sideSign * urgency * nukeSpeed * 1.1;
          }
        }

        for (let ob = 0; ob < comets.length; ob++) {
          const obs = comets[ob];
          if (!obs || !obs.specialType || obs === target || obs === nuke.sourceBody || obs.isHeld) continue;
          const oPos = getCometPos(obs, dynamicCenterX, dynamicCenterY);
          const oDx = oPos.x - nuke.x;
          const oDy = oPos.y - nuke.y;
          const oProj = oDx * dirX + oDy * dirY;
          const oSafeR = obs.size + 24;
          if (oProj > 0 && oProj < distToTarget - 6) {
            const oCross = oDx * dirY - oDy * dirX;
            if (Math.abs(oCross) < oSafeR) {
              const sideSign = oCross >= 0 ? -1 : 1;
              const urgency = (oSafeR - Math.abs(oCross)) / oSafeR;
              avoidX += -dirY * sideSign * urgency * nukeSpeed * 1.05;
              avoidY += dirX * sideSign * urgency * nukeSpeed * 1.05;
            }
          }
        }

        desiredVx += avoidX;
        desiredVy += avoidY;

        const steer = target.isHyperFast ? Math.min(0.88, 0.62 * ts) : Math.min(0.65, 0.42 * ts);
        nuke.vx += (desiredVx - nuke.vx) * steer;
        nuke.vy += (desiredVy - nuke.vy) * steer;

        const curSpd = Math.hypot(nuke.vx, nuke.vy) || 1;
        nuke.vx = (nuke.vx / curSpd) * nukeSpeed;
        nuke.vy = (nuke.vy / curSpd) * nukeSpeed;
        nuke.angle = Math.atan2(nuke.vy, nuke.vx);

        const prevNx = nuke.x;
        const prevNy = nuke.y;
        nuke.x += nuke.vx * ts;
        nuke.y += nuke.vy * ts;

        const segDx = nuke.x - prevNx;
        const segDy = nuke.y - prevNy;
        const segLenSq = segDx * segDx + segDy * segDy;
        const tSeg = segLenSq > 0.001 ? Math.max(0, Math.min(1, ((tx - prevNx) * segDx + (ty - prevNy) * segDy) / segLenSq)) : 1;
        const postDist = Math.hypot(tx - (prevNx + segDx * tSeg), ty - (prevNy + segDy * tSeg));
        let immediateDanger = false;
        if (nuke.sourceBody) {
          const srcPos = getCometPos(nuke.sourceBody, dynamicCenterX, dynamicCenterY);
          immediateDanger = Math.hypot(tx - srcPos.x, ty - srcPos.y) <= nuke.sourceBody.size + targetHitR + 14;
        } else if (nuke.sourceShip && !nuke.sourceShip.isHeld) {
          immediateDanger = Math.hypot(tx - nuke.sourceShip.x, ty - nuke.sourceShip.y) <= (nuke.isSmallNuke ? targetHitR + 12 : 26);
        } else if (!nuke.isSmallNuke) {
          immediateDanger = spaceships.some(
            (sh) => !sh.isHeld && Math.hypot(tx - sh.x, ty - sh.y) <= 26
          );
        }

        const hitThreshold = nuke.isMassive
          ? targetHitR + 10
          : nuke.isSmallNuke
            ? Math.max(8, targetHitR + 6)
            : nuke.nukeMode === 'deflect_red' || nuke.nukeMode === 'ice_dust'
              ? targetHitR + 9
              : 24;

        if (postDist <= hitThreshold || immediateDanger) {
          const bx = tx;
          const by = ty;

          if (nuke.nukeMode === 'deflect_red') {
            // Deflector nuke impact: alters Red Planet trajectory & shields Living Earth without destroying Red Planet
            playCelestialTierSound('supernova', sfxVolumeRef.current);
            ripples.push(
              { x: bx, y: by, radius: 5, maxRadius: 92, alpha: 0.96, speed: 5.4, lineWidth: 3.0, color: '#fbbf24' },
              { x: bx, y: by, radius: 7, maxRadius: 68, alpha: 0.9, speed: 4.2, lineWidth: 2.2, color: '#ef4444' }
            );
            for (let sp = 0; sp < 16; sp++) {
              const ang = (Math.PI * 2 * sp) / 16 + (Math.random() - 0.5) * 0.25;
              const spd = 1.8 + Math.random() * 4.0;
              sparks.push({
                x: bx,
                y: by,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd,
                alpha: 0.95,
                size: 1.7,
                color: sp % 2 === 0 ? '#fbbf24' : '#ef4444',
              });
            }
            const srcPos = nuke.sourceBody
              ? getCometPos(nuke.sourceBody, dynamicCenterX, dynamicCenterY)
              : { x: nuke.x - nuke.vx, y: nuke.y - nuke.vy };
            const awayX = bx - srcPos.x;
            const awayY = by - srcPos.y;
            const awayD = Math.hypot(awayX, awayY) || 1;
            const nx = awayX / awayD;
            const ny = awayY / awayD;
            const txSide = -ny;
            const tySide = nx;

            target.passThroughUntil = now + 850;
            if (target.isFlinging) {
              target.flingVx = (target.flingVx || 0) + nx * 3.8 + txSide * 2.4;
              target.flingVy = (target.flingVy || 0) + ny * 3.8 + tySide * 2.4;
            } else {
              const tRx = bx - dynamicCenterX;
              const tRy = by - dynamicCenterY;
              const radSign = tRx * nx + tRy * ny >= 0 ? 1 : -1;
              target.radius = Math.max(TIDAL_DISRUPTION_R + 16, target.radius + radSign * 22);
              target.perturbX += nx * 18 + txSide * 14;
              target.perturbY += ny * 18 + tySide * 14;
              target.speed = -target.speed;
              target.angle += (Math.random() > 0.5 ? 1 : -1) * 0.16;
            }
            target.pulseAnim = 1.0;
            spaceNukes.splice(nIdx, 1);
            continue;
          }

          if (nuke.nukeMode === 'moon_debris') {
            // Vaporizes incoming moon into debris AND slightly enlarges Gas Giant / Super Gas Giant's rings
            const targetMoonObj = target.moons && targetMoonIdx !== -1 ? target.moons[targetMoonIdx] : undefined;
            const isHotMoonTarget = Boolean(targetMoonObj?.isHotRed);
            const isWaterMoonTarget = Boolean(targetMoonObj?.hasWater && !isHotMoonTarget);
            playCelestialTierSound('supernova', sfxVolumeRef.current);
            ripples.push(
              { x: bx, y: by, radius: 5, maxRadius: 115, alpha: 1.0, speed: 7.0, lineWidth: 3.8, color: '#ffffff' },
              { x: bx, y: by, radius: 7, maxRadius: 180, alpha: 0.95, speed: 5.6, lineWidth: 3.2, color: isWaterMoonTarget ? '#38bdf8' : '#fbbf24' },
              { x: bx, y: by, radius: 8, maxRadius: 220, alpha: 0.88, speed: 4.6, lineWidth: 2.4, color: isWaterMoonTarget ? '#7dd3fc' : '#ef4444' }
            );
            const mColors = isHotMoonTarget
              ? ['#ffffff', '#fbbf24', '#f97316', '#ef4444', '#dc2626']
              : isWaterMoonTarget
                ? ['#e0f2fe', '#bae6fd', '#7dd3fc', '#38bdf8', '#fbbf24', '#ffffff']
                : ['#ffffff', '#fef08a', '#fbbf24', '#f97316', '#ef4444', '#ffe4e6'];
            for (let sp = 0; sp < 34; sp++) {
              const ang = (Math.PI * 2 * sp) / 34 + (Math.random() - 0.5) * 0.25;
              const spd = 2.2 + Math.random() * 5.6;
              sparks.push({
                x: bx,
                y: by,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd,
                alpha: 1.0,
                size: Math.random() * 2.2 + 1.2,
                color: mColors[sp % mColors.length],
              });
            }
            for (let db = 0; db < 14; db++) {
              const ang = (Math.PI * 2 * db) / 14 + (Math.random() - 0.5) * 0.35;
              const spd = 1.6 + Math.random() * 3.8;
              breakupDebris.push({
                x: bx,
                y: by,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd,
                alpha: 0.96,
                size: Math.random() * 2.0 + 1.2,
                color: isHotMoonTarget
                  ? db % 3 === 0
                    ? '#dc2626'
                    : db % 3 === 1
                      ? '#ef4444'
                      : '#f97316'
                  : isWaterMoonTarget
                    ? db % 3 === 0
                      ? '#0ea5e9'
                      : db % 3 === 1
                        ? '#38bdf8'
                        : '#7dd3fc'
                    : db % 2 === 0
                      ? '#ffe4e6'
                      : '#f87171',
              });
            }
            if (target.moons && targetMoonIdx !== -1) {
              target.moons.splice(targetMoonIdx, 1);
            }
            target.hasNoRings = false;
            target.ringRadius = Math.min(target.size * 2.75, Math.max(27, target.ringRadius || 27) + 3.2);
            target.pulseAnim = 1.0;
            spaceNukes.splice(nIdx, 1);
            continue;
          }

          if (nuke.nukeMode === 'ice_dust') {
            // Bomb shatters Ice Planet into glistening ice dust that drifts back & lands on Living Earth
            playCelestialTierSound('absorb', sfxVolumeRef.current);
            ripples.push(
              { x: bx, y: by, radius: 4, maxRadius: 88, alpha: 0.96, speed: 5.2, lineWidth: 2.8, color: '#bae6fd' },
              { x: bx, y: by, radius: 6, maxRadius: 60, alpha: 0.9, speed: 4.0, lineWidth: 2.0, color: '#ffffff' }
            );
            for (let sp = 0; sp < 16; sp++) {
              const ang = (Math.PI * 2 * sp) / 16 + (Math.random() - 0.5) * 0.3;
              sparks.push({
                x: bx,
                y: by,
                vx: Math.cos(ang) * (1.2 + Math.random() * 2.8),
                vy: Math.sin(ang) * (1.2 + Math.random() * 2.8),
                alpha: 0.94,
                size: 1.5,
                color: sp % 2 === 0 ? '#ffffff' : '#bae6fd',
              });
            }
            if (nuke.sourceBody && comets.indexOf(nuke.sourceBody) !== -1) {
              for (let idu = 0; idu < 18; idu++) {
                const ang = (Math.PI * 2 * idu) / 18 + (Math.random() - 0.5) * 0.35;
                const burstSpd = 1.4 + Math.random() * 2.2;
                iceDustParticles.push({
                  x: bx + Math.cos(ang) * 3,
                  y: by + Math.sin(ang) * 3,
                  vx: Math.cos(ang) * burstSpd,
                  vy: Math.sin(ang) * burstSpd,
                  size: 1.3 + Math.random() * 1.1,
                  alpha: 0.95,
                  color: idu % 3 === 0 ? '#ffffff' : idu % 3 === 1 ? '#e0f2fe' : '#bae6fd',
                  targetBody: nuke.sourceBody,
                  ageMs: 0,
                });
              }
            }
            comets.splice(targetIdx, 1);
            spaceNukes.splice(nIdx, 1);
            continue;
          }

          if (nuke.isSmallNuke) {
            // Compact spaceship micro-nuke detonation destroying intervening standard comet
            playCelestialTierSound('fling', sfxVolumeRef.current);
            ripples.push(
              { x: bx, y: by, radius: 2, maxRadius: 48, alpha: 0.96, speed: 5.0, lineWidth: 2.2, color: '#fbbf24' },
              { x: bx, y: by, radius: 3, maxRadius: 34, alpha: 0.9, speed: 4.0, lineWidth: 1.6, color: '#ffffff' }
            );
            for (let sp = 0; sp < 14; sp++) {
              const ang = (Math.PI * 2 * sp) / 14 + (Math.random() - 0.5) * 0.3;
              const spd = 1.4 + Math.random() * 3.2;
              sparks.push({
                x: bx,
                y: by,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd,
                alpha: 0.95,
                size: 1.4,
                color: sp % 3 === 0 ? '#ffffff' : sp % 3 === 1 ? '#fbbf24' : '#f97316',
              });
            }
            if (target.isPermanent || comets.length > initialCometCount) {
              comets.splice(targetIdx, 1);
            } else {
              target.radius = maxDimension;
              target.originalRadius = maxDimension;
              target.angle = Math.random() * Math.PI * 2;
              target.size = target.originalSize;
              target.alpha = Math.random() * 0.5 + 0.25;
              target.speed = 0.002 + Math.random() * 0.003;
              target.perturbX = 0;
              target.perturbY = 0;
              target.isBreakingApart = false;
              target.destructionProgress = 0;
            }
            spaceNukes.splice(nIdx, 1);
            continue;
          }

          playCelestialTierSound('supernova', sfxVolumeRef.current);

          if (nuke.isMassive) {
            // Massive planetary thermonuclear detonation destroying incoming regular Earth or detached Moon!
            const isDetachedMoon = Boolean(target.isRedWhiteMoon);
            const isHotMoon = Boolean(target.isHotRedMoon);
            const isWaterMoon = Boolean(target.isWaterMoon && !isHotMoon);
            ripples.push(
              { x: bx, y: by, radius: 5, maxRadius: 135, alpha: 1.0, speed: 7.8, lineWidth: 4.4, color: '#ffffff' },
              { x: bx, y: by, radius: 7, maxRadius: 215, alpha: 0.96, speed: 6.2, lineWidth: 3.8, color: '#fbbf24' },
              { x: bx, y: by, radius: 9, maxRadius: 270, alpha: 0.9, speed: 5.0, lineWidth: 3.0, color: '#ef4444' },
              {
                x: bx,
                y: by,
                radius: 6,
                maxRadius: 165,
                alpha: 0.9,
                speed: 5.5,
                lineWidth: 2.4,
                color: isHotMoon ? '#dc2626' : isWaterMoon ? '#38bdf8' : isDetachedMoon ? '#f8fafc' : '#38bdf8',
              }
            );
            const massiveColors = isHotMoon
              ? ['#ffffff', '#fef08a', '#fbbf24', '#f97316', '#ef4444', '#dc2626']
              : isWaterMoon
                ? ['#e0f2fe', '#bae6fd', '#7dd3fc', '#38bdf8', '#fbbf24', '#ffffff']
                : isDetachedMoon
                  ? ['#ffffff', '#f8fafc', '#f1f5f9', '#fef08a', '#fbbf24', '#ef4444']
                  : ['#ffffff', '#fef08a', '#fbbf24', '#f97316', '#ef4444', '#38bdf8'];
            for (let sp = 0; sp < 44; sp++) {
              const ang = (Math.PI * 2 * sp) / 44 + (Math.random() - 0.5) * 0.25;
              const spd = 2.4 + Math.random() * 6.4;
              sparks.push({
                x: bx,
                y: by,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd,
                alpha: 1.0,
                size: Math.random() * 2.6 + 1.3,
                color: massiveColors[sp % massiveColors.length],
              });
            }
            for (let db = 0; db < 14; db++) {
              const ang = (Math.PI * 2 * db) / 14 + (Math.random() - 0.5) * 0.35;
              const spd = 2.0 + Math.random() * 4.5;
              breakupDebris.push({
                x: bx,
                y: by,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd,
                alpha: 0.95,
                size: Math.random() * 2.2 + 1.2,
                color: isHotMoon
                  ? db % 3 === 0
                    ? '#dc2626'
                    : db % 3 === 1
                      ? '#ef4444'
                      : '#f97316'
                  : isWaterMoon
                    ? db % 3 === 0
                      ? '#0ea5e9'
                      : db % 3 === 1
                        ? '#38bdf8'
                        : '#7dd3fc'
                    : isDetachedMoon
                      ? db % 2 === 0
                        ? '#ffffff'
                        : '#f1f5f9'
                      : db % 2 === 0
                        ? '#38bdf8'
                        : '#22c55e',
              });
            }
          } else {
            // Tactical nuke vs. Hyper-Fast Comet (if launched by Living Earth, lower shield afterwards)
            if (nuke.sourceBody?.isLivingEarth && target.isHyperFast) {
              nuke.sourceBody.shieldTimerMs = 0;
            }
            ripples.push(
              {
                x: bx,
                y: by,
                radius: 4,
                maxRadius: 95,
                alpha: 1.0,
                speed: 7.5,
                lineWidth: 4.0,
                color: '#ffffff',
              },
              {
                x: bx,
                y: by,
                radius: 6,
                maxRadius: 155,
                alpha: 0.96,
                speed: 5.8,
                lineWidth: 3.4,
                color: '#fbbf24',
              },
              {
                x: bx,
                y: by,
                radius: 8,
                maxRadius: 200,
                alpha: 0.88,
                speed: 4.6,
                lineWidth: 2.6,
                color: '#f97316',
              },
              {
                x: bx,
                y: by,
                radius: 5,
                maxRadius: 120,
                alpha: 0.9,
                speed: 5.2,
                lineWidth: 2.2,
                color: '#00f2fe',
              }
            );

            const nukeColors = ['#ffffff', '#fef08a', '#fbbf24', '#f97316', '#ef4444', '#e0ffff'];
            for (let sp = 0; sp < 32; sp++) {
              const ang = (Math.PI * 2 * sp) / 32 + (Math.random() - 0.5) * 0.25;
              const spd = 2.2 + Math.random() * 5.8;
              sparks.push({
                x: bx,
                y: by,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd,
                alpha: 1.0,
                size: Math.random() * 2.4 + 1.2,
                color: nukeColors[sp % nukeColors.length],
              });
            }

            for (let db = 0; db < 10; db++) {
              const ang = (Math.PI * 2 * db) / 10 + (Math.random() - 0.5) * 0.35;
              const spd = 1.8 + Math.random() * 4.0;
              breakupDebris.push({
                x: bx,
                y: by,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd,
                alpha: 0.95,
                size: Math.random() * 2.0 + 1.2,
                color: db % 2 === 0 ? '#e0ffff' : '#00f2fe',
              });
            }

            // Gentle blast push on nearby free-floating sparks and debris (leaving ships safe)
            for (let sp = 0; sp < sparks.length; sp++) {
              const sObj = sparks[sp];
              const sdx = sObj.x - bx;
              const sdy = sObj.y - by;
              const sd = Math.hypot(sdx, sdy);
              if (sd > 2 && sd < 115) {
                const push = ((115 - sd) / 115) * 2.2;
                sObj.vx += (sdx / sd) * push;
                sObj.vy += (sdy / sd) * push;
              }
            }
            for (let db = 0; db < breakupDebris.length; db++) {
              const dObj = breakupDebris[db];
              const ddx = dObj.x - bx;
              const ddy = dObj.y - by;
              const dd = Math.hypot(ddx, ddy);
              if (dd > 2 && dd < 115) {
                const push = ((115 - dd) / 115) * 1.8;
                dObj.vx += (ddx / dd) * push;
                dObj.vy += (ddy / dd) * push;
              }
            }
          }

          comets.splice(targetIdx, 1);
          spaceNukes.splice(nIdx, 1);
          continue;
        }

        // Fiery missile exhaust trail
        const trailScale = nuke.isMassive ? 1.6 : nuke.isSmallNuke ? 0.62 : 1.0;
        nuke.trail.push({
          x: nuke.x - Math.cos(nuke.angle) * 4.5 * trailScale,
          y: nuke.y - Math.sin(nuke.angle) * 4.5 * trailScale,
          alpha: 0.94,
          size: 2.1 * trailScale,
        });
        for (let t = nuke.trail.length - 1; t >= 0; t--) {
          const tr = nuke.trail[t];
          ctx.globalAlpha = tr.alpha * vortexRevealAlpha;
          drawGlowDot(
            tr.x,
            tr.y,
            tr.size,
            t % 2 === 0 ? '#fbbf24' : '#f97316',
            '#ef4444',
            7
          );
          tr.alpha *= decay88;
          tr.size *= decay95;
          if (tr.alpha < 0.04) {
            nuke.trail.splice(t, 1);
          }
        }

        // Draw nuclear warhead missile
        const warheadScale = nuke.isMassive ? 1.65 : nuke.isSmallNuke ? 0.62 : 1.0;
        ctx.globalAlpha = vortexRevealAlpha;
        ctx.save();
        ctx.translate(nuke.x, nuke.y);
        ctx.rotate(nuke.angle);
        ctx.scale(warheadScale, warheadScale);

        // Missile fuselage
        ctx.beginPath();
        ctx.moveTo(5.5, 0);
        ctx.lineTo(-3.5, -2.1);
        ctx.lineTo(-2.5, 0);
        ctx.lineTo(-3.5, 2.1);
        ctx.closePath();
        ctx.fillStyle = '#f8fafc';
        ctx.shadowBlur = 8;
        ctx.shadowColor = '#f97316';
        ctx.fill();

        // Crimson nuclear warhead nose cone
        ctx.beginPath();
        ctx.moveTo(5.8, 0);
        ctx.lineTo(1.8, -1.2);
        ctx.lineTo(1.8, 1.2);
        ctx.closePath();
        ctx.fillStyle = '#ef4444';
        ctx.fill();

        // Booster flame
        ctx.beginPath();
        ctx.moveTo(-2.6, -1.2);
        ctx.lineTo(-6.8 - Math.random() * 2.5, 0);
        ctx.lineTo(-2.6, 1.2);
        ctx.closePath();
        ctx.fillStyle = '#fbbf24';
        ctx.fill();

        ctx.restore();
        ctx.shadowBlur = 0;
      }

      // 5. GRAVITATIONAL HOLD & STASIS LOCK INDICATOR
      if (
        (heldBody && heldBody.isHeld && heldBody.flingPosX !== undefined && heldBody.flingPosY !== undefined) ||
        (heldSpaceship && heldSpaceship.isHeld)
      ) {
        const hx = heldBody ? (heldBody.flingPosX as number) : (heldSpaceship as Spaceship).x;
        const hy = heldBody ? (heldBody.flingPosY as number) : (heldSpaceship as Spaceship).y;
        const lockR = heldBody ? Math.max(22, heldBody.size * 2.2) : 24;

        ctx.globalAlpha = 1.0;
        // Stasis field halo
        ctx.beginPath();
        ctx.arc(hx, hy, lockR + Math.sin(now * 0.008) * 2, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(0, 242, 254, 0.75)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);

        // Crosshairs
        ctx.beginPath();
        ctx.moveTo(hx - lockR - 4, hy);
        ctx.lineTo(hx - lockR + 4, hy);
        ctx.moveTo(hx + lockR - 4, hy);
        ctx.lineTo(hx + lockR + 4, hy);
        ctx.moveTo(hx, hy - lockR - 4);
        ctx.lineTo(hx, hy - lockR + 4);
        ctx.moveTo(hx, hy + lockR - 4);
        ctx.lineTo(hx, hy + lockR + 4);
        ctx.strokeStyle = '#00f2fe';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Instructional HUD text
        ctx.font = '8px monospace';
        ctx.fillStyle = 'rgba(0, 242, 254, 0.9)';
        ctx.textAlign = 'center';
        ctx.fillText('STASIS LOCKED • SWIPE TO FLING', hx, hy - lockR - 8);
        ctx.textAlign = 'left';
        ctx.globalAlpha = vortexRevealAlpha;
      } else if (isPointerDown && (holdCandidate || holdCandidateShip) && !heldBody && !heldSpaceship) {
        // Charging 0.2s circle ring around candidate
        const progress = Math.min(1, (now - holdCandidateStartTime) / 200);
        let cx = 0;
        let cy = 0;
        let candSize = 10;
        if (holdCandidate) {
          const candPos = getCometPos(holdCandidate, dynamicCenterX, dynamicCenterY);
          cx = candPos.x;
          cy = candPos.y;
          candSize = holdCandidate.size;
        } else if (holdCandidateShip) {
          cx = holdCandidateShip.x;
          cy = holdCandidateShip.y;
          candSize = 8;
        }

        ctx.globalAlpha = 1.0;
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(16, candSize * 2.0), -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * progress);
        ctx.strokeStyle = `rgba(0, 242, 254, ${0.4 + progress * 0.5})`;
        ctx.lineWidth = 2.0;
        ctx.stroke();
        ctx.globalAlpha = vortexRevealAlpha;
      }

      // 6. BREAKUP DEBRIS SHARDS (Gravitational Shredding Particles, scaled by time scale)
      for (let i = breakupDebris.length - 1; i >= 0; i--) {
        const d = breakupDebris[i];
        d.x += d.vx * ts;
        d.y += d.vy * ts;
        if (
          activeBounceLine &&
          d.x >= activeBounceLine.left &&
          d.x <= activeBounceLine.right &&
          d.y + d.size >= activeBounceLine.y &&
          d.y - d.size <= activeBounceLine.y + 18 &&
          d.vy > 0
        ) {
          d.y = activeBounceLine.y - d.size;
          d.vy = -Math.max(0.8, Math.abs(d.vy) * 0.9);
          d.vx *= 0.96;
          triggerLineBounce(d.x, activeBounceLine.y, d.size);
        }
        d.alpha *= decay92;
        d.size *= decay96;

        ctx.globalAlpha = d.alpha * vortexRevealAlpha;
        drawGlowDot(d.x, d.y, d.size, d.color, d.color, 6);

        if (d.alpha < 0.02 || Math.hypot(d.x - dynamicCenterX, d.y - dynamicCenterY) < EVENT_HORIZON_R) {
          breakupDebris.splice(i, 1);
        }
      }

      // 6A. ICE DUST PARTICLES (From Living Earth bombing Ice Planet -> curves & lands on Living Earth)
      for (let i = iceDustParticles.length - 1; i >= 0; i--) {
        const ip = iceDustParticles[i];
        ip.ageMs += 16.67 * ts;
        const hostIdx = comets.indexOf(ip.targetBody);
        if (hostIdx === -1) {
          ip.x += ip.vx * ts;
          ip.y += ip.vy * ts;
          ip.alpha *= decay90;
          ctx.globalAlpha = ip.alpha * vortexRevealAlpha;
          drawGlowDot(ip.x, ip.y, ip.size, ip.color, '#bae6fd', 5);
          if (ip.alpha < 0.04) {
            iceDustParticles.splice(i, 1);
          }
          continue;
        }

        const hostPos = getCometPos(ip.targetBody, dynamicCenterX, dynamicCenterY);
        const hDx = hostPos.x - ip.x;
        const hDy = hostPos.y - ip.y;
        const hDist = Math.hypot(hDx, hDy) || 1;
        if (ip.ageMs < 150) {
          ip.vx *= decay92;
          ip.vy *= decay92;
        } else {
          const pullSpd = Math.min(8.5, 4.2 + ip.ageMs * 0.004);
          const desVx = (hDx / hDist) * pullSpd;
          const desVy = (hDy / hDist) * pullSpd;
          const steer = Math.min(0.32, 0.14 * ts);
          ip.vx += (desVx - ip.vx) * steer;
          ip.vy += (desVy - ip.vy) * steer;
        }
        ip.x += ip.vx * ts;
        ip.y += ip.vy * ts;

        ctx.globalAlpha = ip.alpha * vortexRevealAlpha;
        drawGlowDot(ip.x, ip.y, ip.size, ip.color, '#7dd3fc', 6);

        if (hDist <= ip.targetBody.size + 2.5 || ip.ageMs > 4500) {
          ip.targetBody.pulseAnim = Math.max(ip.targetBody.pulseAnim || 0, 0.36);
          sparks.push({
            x: hostPos.x + ((ip.x - hostPos.x) / hDist) * ip.targetBody.size,
            y: hostPos.y + ((ip.y - hostPos.y) / hDist) * ip.targetBody.size,
            vx: (Math.random() - 0.5) * 1.1,
            vy: (Math.random() - 0.5) * 1.1,
            alpha: 0.85,
            size: 1.2,
            color: '#e0f2fe',
          });
          iceDustParticles.splice(i, 1);
        }
      }

      // 6B. DOMINANCE LASER BEAMS (Large Living Earth cleaving regular Gas Giants)
      for (let lb = laserBeams.length - 1; lb >= 0; lb--) {
        const beam = laserBeams[lb];
        ctx.save();
        ctx.lineCap = 'round';
        ctx.globalAlpha = beam.alpha * vortexRevealAlpha;
        ctx.beginPath();
        ctx.moveTo(beam.x1, beam.y1);
        ctx.lineTo(beam.x2, beam.y2);
        ctx.strokeStyle = beam.color;
        ctx.lineWidth = beam.width * 2.2;
        ctx.shadowBlur = 16;
        ctx.shadowColor = beam.color;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(beam.x1, beam.y1);
        ctx.lineTo(beam.x2, beam.y2);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = Math.max(1.2, beam.width * 0.7);
        ctx.shadowBlur = 6;
        ctx.shadowColor = '#ffffff';
        ctx.stroke();
        ctx.restore();

        beam.alpha *= decay88;
        if (beam.alpha < 0.03) {
          laserBeams.splice(lb, 1);
        }
      }
      ctx.globalAlpha = vortexRevealAlpha;

      // 5. BIRTH AURAS
      for (let i = birthAuras.length - 1; i >= 0; i--) {
        const a = birthAuras[i];
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(0, 242, 254, ${a.alpha})`;
        ctx.lineWidth = 1.5;
        ctx.shadowBlur = 8;
        ctx.shadowColor = '#00f2fe';
        ctx.stroke();
        ctx.shadowBlur = 0;

        a.radius += 1.8 * ts;
        a.alpha *= decay90;
        if (a.alpha < 0.02) {
          birthAuras.splice(i, 1);
        }
      }

      // 6. FLUID CONTINUOUS SWIPE TRAIL (quadratic Bezier midpoint spline, longer real-time fade independent of timeScale)
      ctx.globalAlpha = 1.0;
      const TRAIL_LIFETIME_MS = 480;
      for (let i = trail.length - 1; i >= 0; i--) {
        if (now - trail[i].createdAt > TRAIL_LIFETIME_MS) {
          trail.splice(i, 1);
        }
      }
      if (trail.length > 1) {
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (let i = 1; i < trail.length; i++) {
          const p1 = trail[i - 1];
          const p2 = trail[i];
          if (p2.strokeId !== p1.strokeId) continue;
          const segDist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
          if (segDist > 110) continue;

          const p0 = i >= 2 ? trail[i - 2] : null;
          const p3 = i + 1 < trail.length ? trail[i + 1] : null;
          const samePrev = Boolean(
            p0 && p0.strokeId === p1.strokeId && Math.hypot(p1.x - p0.x, p1.y - p0.y) <= 110
          );
          const sameNext = Boolean(
            p3 && p3.strokeId === p2.strokeId && Math.hypot(p3.x - p2.x, p3.y - p2.y) <= 110
          );

          const ageRatio = Math.max(0, 1 - (now - p2.createdAt) / TRAIL_LIFETIME_MS);
          const smoothFade = ageRatio * ageRatio * (3 - 2 * ageRatio);
          const alpha = p2.maxAlpha * smoothFade;
          if (alpha <= 0.008) continue;

          const startX = samePrev ? (p0!.x + p1.x) * 0.5 : p1.x;
          const startY = samePrev ? (p0!.y + p1.y) * 0.5 : p1.y;
          const endX = sameNext ? (p1.x + p2.x) * 0.5 : p2.x;
          const endY = sameNext ? (p1.y + p2.y) * 0.5 : p2.y;
          const coreW = Math.max(0.75, p2.size * (0.25 + 0.75 * smoothFade));

          // Soft outer luminous aura
          ctx.beginPath();
          ctx.moveTo(startX, startY);
          if (samePrev) {
            ctx.quadraticCurveTo(p1.x, p1.y, endX, endY);
          } else {
            ctx.lineTo(endX, endY);
          }
          ctx.strokeStyle = `rgba(0, 242, 254, ${alpha * 0.28})`;
          ctx.lineWidth = coreW * 2.4;
          ctx.stroke();

          // Crisp fluid core stroke
          ctx.beginPath();
          ctx.moveTo(startX, startY);
          if (samePrev) {
            ctx.quadraticCurveTo(p1.x, p1.y, endX, endY);
          } else {
            ctx.lineTo(endX, endY);
          }
          ctx.strokeStyle = `rgba(0, 242, 254, ${alpha})`;
          ctx.lineWidth = coreW;
          ctx.stroke();
        }
      }
      ctx.globalAlpha = vortexRevealAlpha;

      // 7. CLICK SHOCKWAVES WITH PROCEDURAL VARIATIONS
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rip = ripples[i];
        ctx.beginPath();
        ctx.arc(rip.x, rip.y, rip.radius, 0, Math.PI * 2);
        ctx.strokeStyle = rip.color;
        ctx.globalAlpha = rip.alpha * vortexRevealAlpha;
        ctx.lineWidth = rip.lineWidth;
        ctx.shadowBlur = 8;
        ctx.shadowColor = rip.color;
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.globalAlpha = vortexRevealAlpha;

        rip.radius += rip.speed * ts;
        rip.alpha *= decay93;
        if (rip.alpha < 0.02 || rip.radius > rip.maxRadius) {
          ripples.splice(i, 1);
        }
      }

      // 7B. BLUE BOUNCE LINE SPRING RIPPLES
      for (let i = lineRipples.length - 1; i >= 0; i--) {
        const lr = lineRipples[i];
        ctx.save();
        ctx.globalAlpha = lr.alpha;
        ctx.strokeStyle = '#00f2fe';
        ctx.shadowBlur = 12;
        ctx.shadowColor = '#00f2fe';

        // Horizontal energy flare spreading along the blue bounce line
        ctx.beginPath();
        ctx.moveTo(lr.x - lr.radius * 1.15, lr.y);
        ctx.lineTo(lr.x + lr.radius * 1.15, lr.y);
        ctx.lineWidth = lr.lineWidth * 1.1;
        ctx.stroke();

        // Upward shockwave arc off the bounce line
        ctx.beginPath();
        ctx.arc(lr.x, lr.y, lr.radius * 0.72, Math.PI, Math.PI * 2);
        ctx.lineWidth = Math.max(0.8, lr.lineWidth * 0.8);
        ctx.stroke();
        ctx.restore();

        lr.radius += lr.speed * ts;
        lr.alpha *= decay91;
        if (lr.alpha < 0.02 || lr.radius > lr.maxRadius) {
          lineRipples.splice(i, 1);
        }
      }

      // 8. CLICK MICRO-SPARKS
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        ctx.globalAlpha = sp.alpha * vortexRevealAlpha;
        drawGlowDot(sp.x, sp.y, sp.size, sp.color, sp.color, 6);

        sp.x += sp.vx * ts;
        sp.y += sp.vy * ts;
        if (
          activeBounceLine &&
          sp.x >= activeBounceLine.left &&
          sp.x <= activeBounceLine.right &&
          sp.y + sp.size >= activeBounceLine.y &&
          sp.y - sp.size <= activeBounceLine.y + 18 &&
          sp.vy > 0
        ) {
          sp.y = activeBounceLine.y - sp.size;
          sp.vy = -Math.max(0.8, Math.abs(sp.vy) * 0.9);
          sp.vx *= 0.96;
          triggerLineBounce(sp.x, activeBounceLine.y, sp.size);
        }
        sp.vx *= decay95;
        sp.vy *= decay95;
        sp.alpha *= decay93;

        if (sp.alpha < 0.02) {
          sparks.splice(i, 1);
        }
      }

      ctx.globalAlpha = 1.0;
      animFrameId = requestAnimationFrame(drawVortex);
    };

    drawVortex();

    // Scroll reveal: Vortex expands to fullest over first 100vh below default entrance and remains full
    const handleScroll = () => {
      targetVortexProgress = getScrollRevealProgress();
      hudBoundsDirtyRef.current = true;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      cancelAnimationFrame(animFrameId);
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp, { capture: true });
      window.removeEventListener('pointercancel', handlePointerCancel, { capture: true });
      window.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('blur', resetAllInputState);
      window.removeEventListener('contextmenu', resetAllInputState);
      document.removeEventListener('visibilitychange', handleVisibilityReset);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd, { capture: true });
      window.removeEventListener('touchcancel', handleTouchEnd, { capture: true });
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('deviceorientation', handleDeviceOrientation);
    };
  }, []);

  // Request iOS 13+ DeviceOrientation permission if required
  const requestGyroscopePermission = async () => {
    try {
      const DeviceOrientationEventAny = window.DeviceOrientationEvent as unknown as {
        requestPermission?: () => Promise<'granted' | 'denied'>;
      };
      if (typeof DeviceOrientationEventAny?.requestPermission === 'function') {
        const response = await DeviceOrientationEventAny.requestPermission();
        if (response === 'granted') {
          setGyroActive(true);
          setHasGyroHardware(true);
        }
      } else {
        // Non-iOS browsers usually support deviceorientation directly
        setGyroActive(true);
        setHasGyroHardware(true);
      }
    } catch {}
  };

  const getSfxVolumeIconClass = () => {
    if (sfxVolume === 0) return 'fa-solid fa-volume-xmark text-[9px] sm:text-[11px] text-zinc-500';
    if (sfxVolume < 0.5) return 'fa-solid fa-volume-low text-[9px] sm:text-[11px] text-white';
    return 'fa-solid fa-volume-high text-[9px] sm:text-[11px] text-white';
  };

  // Dual Volume Track Drag Handler
  const trackRef = useRef<HTMLDivElement | null>(null);
  const activeDotRef = useRef<'music' | 'sfx' | null>(null);

  const startDragging = (which: 'music' | 'sfx', pointerId: number, target: Element) => {
    activeDotRef.current = which;
    try {
      target.setPointerCapture(pointerId);
    } catch {}
  };

  const handleTrackPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.stopPropagation();
    if (!trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const clickRatio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));

    // If direct thumb target wasn't already caught, determine which dot is closer
    const distToMusic = Math.abs(clickRatio - musicVolume);
    const distToSfx = Math.abs(clickRatio - sfxVolume);

    const chosen: 'music' | 'sfx' = distToMusic <= distToSfx ? 'music' : 'sfx';
    activeDotRef.current = chosen;

    if (chosen === 'music') {
      updateMusicVolume(clickRatio);
    } else {
      updateSfxVolume(clickRatio);
      playClickChime(sfxVolumeRef.current);
    }

    try {
      trackRef.current.setPointerCapture(e.pointerId);
    } catch {}
  };

  const handleTrackPointerMove = (e: React.PointerEvent) => {
    if (!activeDotRef.current || !trackRef.current) return;
    e.stopPropagation();
    const rect = trackRef.current.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));

    if (activeDotRef.current === 'music') {
      updateMusicVolume(ratio);
    } else {
      updateSfxVolume(ratio);
    }
  };

  const handleTrackPointerUp = (e: React.PointerEvent) => {
    if (!activeDotRef.current) return;
    e.stopPropagation();
    if (activeDotRef.current === 'sfx') {
      playClickChime(sfxVolumeRef.current);
    }
    activeDotRef.current = null;
    try {
      if (trackRef.current && trackRef.current.hasPointerCapture(e.pointerId)) {
        trackRef.current.releasePointerCapture(e.pointerId);
      }
    } catch {}
  };

  return (
    <div className="relative min-h-[380vh] bg-black select-none selection:bg-cyan-400 selection:text-black">
      {/* Interactive Cyan Vortex Background Canvas (Fixed to viewport) */}
      <canvas id="vortex-canvas" ref={canvasRef} />

      {/* FIXED TOP-LEFT SLEEK GAMING / MECHANICS GUIDE BUTTON */}
      <div data-ui-control="true" className="fixed top-4 left-4 min-[430px]:top-5 min-[430px]:left-5 sm:top-6 sm:left-[46px] z-50 flex items-center gap-2.5 hud-scale-top-left">
        <button
          onClick={() => {
            setIsGuideOpen(true);
            setHasOpenedGuide(true);
            requestGyroscopePermission();
          }}
          className="glass-panel glass-panel-hover group px-3 h-10 sm:px-4 sm:h-12 rounded-xl sm:rounded-2xl flex items-center gap-2 sm:gap-2.5 text-zinc-300 hover:text-white transition-all duration-300 active:scale-95 shadow-lg border border-white/10 hover:border-white/25 cursor-pointer"
          title="Interactive Vortex Mechanics Guide & Mobile Sensor Controls"
          aria-label="Open Interactive Vortex Controls Guide"
        >
          {/* Gaming Icon on left */}
          <i className="fa-solid fa-gamepad text-cyan-400 group-hover:text-cyan-300 text-sm sm:text-lg transition-transform duration-300 group-hover:scale-110" />
          {/* Blue Dot near Controller icon: pulses only on initial load/reload until Mechanics menu is opened once */}
          <span
            className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-cyan-400 shadow-[0_0_6px_#00f2fe] ${
              !hasOpenedGuide ? 'animate-pulse' : ''
            }`}
            title={hasOpenedGuide ? 'Mechanics Guide' : 'Interactive Mechanics Guide'}
          />
        </button>
      </div>

      {/* FIXED TOP-CENTER MAJESTIC SLIM TIME CONTROL */}
      <div
        data-ui-control="true"
        className="fixed top-[62px] min-[430px]:top-8 sm:top-4 left-1/2 -translate-x-1/2 z-50 select-none touch-none pointer-events-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col items-center hud-scale-top-center">
        {/* Sleek Numeric Speed Display Placed Centered Directly Above Time Bar */}
        <div className="relative z-10 text-[10.5px] sm:text-xs font-mono tabular-nums tracking-wider font-semibold text-cyan-300 pointer-events-none drop-shadow-[0_0_8px_rgba(0,242,254,0.7)] leading-none mb-0 translate-y-[4px] sm:translate-y-[5px] text-center">
          {timeScale.toFixed(2)}×
        </div>

        {/* Controller Row: Micro-Control [<] | Track with Dropped Middle Line & Knob | Micro-Control [>] */}
        <div className="flex items-center gap-2 sm:gap-1.5">
          {/* Micro-Control Slower "<" (-0.01x) */}
          <button
            type="button"
            onPointerDown={(e) => {
              if (e.pointerType === 'mouse' && e.button !== 0) return;
              e.stopPropagation();
              startTimeStepHold(-0.01);
            }}
            onPointerUp={stopTimeStepHold}
            onPointerCancel={stopTimeStepHold}
            onPointerLeave={stopTimeStepHold}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                stepTimeScale(-0.01);
              }
            }}
            onClick={(e) => e.stopPropagation()}
            className="w-5 h-5 sm:w-6 sm:h-6 rounded-md bg-black/80 hover:bg-zinc-800 border border-white/15 hover:border-cyan-400/50 text-cyan-400 hover:text-cyan-300 flex items-center justify-center text-[10px] sm:text-xs font-bold font-mono transition-all active:scale-90 cursor-pointer shadow-sm shrink-0"
            title="Slow down time by 0.01× (hold to repeat)"
            aria-label="Decrease time speed by 0.01x"
          >
            &lt;
          </button>

          <div
            ref={timeTrackRef}
            data-ui-control="true"
            role="slider"
            aria-valuemin={0.01}
            aria-valuemax={10}
            aria-valuenow={timeScale}
            onPointerDown={handleTimePointerDown}
            onPointerMove={handleTimePointerMove}
            onPointerUp={handleTimePointerUp}
            onPointerCancel={handleTimePointerUp}
            className="relative w-36 sm:w-[184px] h-8 flex flex-col items-center justify-center cursor-pointer group"
            title={`Temporal Speed: ${timeScale.toFixed(2)}× (Center mark = 1.00×)`}
            aria-label="Cosmic Time Warp Slider"
          >
            {/* Horizontal Track Groove dropped down just an itty-bitty bit */}
            <div className="w-full h-[2.5px] bg-white/20 rounded-full group-hover:bg-white/30 transition-colors shadow-inner relative translate-y-[3px]">
              {/* Active illuminated track segment connecting to center 50% */}
              <div
                style={{
                  left: `${Math.min(50, timePos * 100)}%`,
                  width: `${Math.abs(timePos - 0.5) * 100}%`,
                }}
                className="absolute top-0 h-full bg-cyan-400 shadow-[0_0_8px_#00f2fe]"
              />
            </div>

            {/* Center Reference Line dropped down with the middle track */}
            <div
              className="absolute top-[21px] left-1/2 -translate-x-1/2 w-[1.5px] h-[5px] bg-cyan-400/80 shadow-[0_0_4px_#00f2fe] rounded-full pointer-events-none"
              title="1.00× Normal Time"
            />

            {/* Majestic Sleek Dot Thumb aligned strictly within the bar ends */}
            <div
              style={{ left: `calc(${timePos * 100}% + ${(0.5 - timePos) * 16}px)` }}
              className="absolute top-1/2 translate-y-[-1px] -translate-x-1/2 cursor-grab active:cursor-grabbing hover:scale-125 active:scale-95 transition-transform z-20 pointer-events-none"
            >
              <div className="relative w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-cyan-300 border border-white shadow-[0_0_8px_#00f2fe,0_0_14px_rgba(0,242,254,0.8)] flex items-center justify-center">
                <div className="w-1.5 h-1.5 rounded-full bg-black/90" />
              </div>
            </div>
          </div>

          {/* Micro-Control Faster ">" (+0.01x) */}
          <button
            type="button"
            onPointerDown={(e) => {
              if (e.pointerType === 'mouse' && e.button !== 0) return;
              e.stopPropagation();
              startTimeStepHold(0.01);
            }}
            onPointerUp={stopTimeStepHold}
            onPointerCancel={stopTimeStepHold}
            onPointerLeave={stopTimeStepHold}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                stepTimeScale(0.01);
              }
            }}
            onClick={(e) => e.stopPropagation()}
            className="w-5 h-5 sm:w-6 sm:h-6 rounded-md bg-black/80 hover:bg-zinc-800 border border-white/15 hover:border-cyan-400/50 text-cyan-400 hover:text-cyan-300 flex items-center justify-center text-[10px] sm:text-xs font-bold font-mono transition-all active:scale-90 cursor-pointer shadow-sm shrink-0"
            title="Speed up time by 0.01× (hold to repeat)"
            aria-label="Increase time speed by 0.01x"
          >
            &gt;
          </button>
        </div>
        </div>
      </div>

      {/* INTERACTIVE MECHANICS GUIDE MODAL */}
      {isGuideOpen && (
        <div
          data-ui-control="true"
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md guide-backdrop animate-fade-in"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setIsGuideOpen(false);
            }
          }}
        >
          <div
            data-ui-control="true"
            className="w-full max-w-md sm:max-w-[600px] bg-[#09090b]/95 border border-white/15 rounded-2xl p-6 sm:px-7 sm:py-7 shadow-2xl flex flex-col gap-5 sm:gap-6 text-left text-zinc-200 relative overflow-hidden max-h-[85vh] overflow-y-auto select-text hud-scale-guide-modal"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-white/10 pb-3 sm:pb-4">
              <div className="flex items-center gap-2.5 sm:gap-3">
                <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-black border border-white/15 flex items-center justify-center text-cyan-400">
                  <i className="fa-solid fa-gamepad text-xs sm:text-base" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-lg font-semibold tracking-wide text-white">Vortex Mechanics Guide</h3>
                </div>
              </div>
              <button
                onClick={() => setIsGuideOpen(false)}
                className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl hover:bg-white/10 flex items-center justify-center text-zinc-400 hover:text-white transition-colors cursor-pointer"
                aria-label="Close mechanics guide"
              >
                <i className="fa-solid fa-xmark text-sm sm:text-base" />
              </button>
            </div>

            {/* Content: Desktop & Mobile Interactions */}
            <div className="space-y-4 sm:space-y-5 text-xs sm:text-sm">
              {/* Desktop Section */}
              <div className="space-y-2 sm:space-y-2.5">
                <div className="text-[11px] sm:text-xs font-mono uppercase tracking-wider text-cyan-400 font-semibold flex items-center gap-1.5 sm:gap-2">
                  <i className="fa-solid fa-display text-[10px] sm:text-xs" />
                  <span>Desktop & Spatial Physics</span>
                </div>
                <div className="space-y-1.5 sm:space-y-2 text-zinc-300 text-[11px] sm:text-[13px] leading-relaxed pl-1">
                  <div className="flex items-start gap-2 sm:gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400/80 mt-1.5 sm:mt-2 shrink-0" />
                    <span><strong className="text-white">Temporal Controller:</strong> Slide the sleek dot across the header to bend time from 0.01× to 10×. Use the micro-steppers (&lt; / &gt;) for fine 0.01 increments.</span>
                  </div>
                  <div className="flex items-start gap-2 sm:gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400/80 mt-1.5 sm:mt-2 shrink-0" />
                    <span><strong className="text-white">1 Tap = 1 Comet:</strong> Clicking anywhere immediately births a new comet into orbit at your exact coordinate (holding down in empty space streams comets).</span>
                  </div>
                  <div className="flex items-start gap-2 sm:gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400/80 mt-1.5 sm:mt-2 shrink-0" />
                    <span><strong className="text-white">0.2s Hold to Stasis & Fling:</strong> Hold any celestial body for 0.2 seconds to freeze its orbital motion. It is anchored while pressed and only flings depending on release swipe velocity.</span>
                  </div>
                  <div className="flex items-start gap-2 sm:gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400/80 mt-1.5 sm:mt-2 shrink-0" />
                    <span><strong className="text-white">The Nebula:</strong> An ancient expanse of luminous stellar dust resting along the lower cosmic horizon, disturbed only when celestial wanderers drift through.</span>
                  </div>
                  <div className="flex items-start gap-2 sm:gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400/80 mt-1.5 sm:mt-2 shrink-0" />
                    <span><strong className="text-white">Hyper-Velocity Comets:</strong> Phantom streaks cutting through the dark from beyond the horizon, defying orbital bounds without 4D intervention.</span>
                  </div>
                  <div className="flex items-start gap-2 sm:gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400/80 mt-1.5 sm:mt-2 shrink-0" />
                    <span><strong className="text-white">Hawking Stars & Accretions:</strong> Singularities feasting within stellar hearts, shrouded in accretion halos. Waiting for the void, one sun upon another sun.</span>
                  </div>
                  <div className="flex items-start gap-2 sm:gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400/80 mt-1.5 sm:mt-2 shrink-0" />
                    <span><strong className="text-white">Ctrl + Scroll / Trackpad Pinch:</strong> Dynamically compresses or expands the violent black hole event horizon.</span>
                  </div>
                </div>
              </div>

              {/* Mobile & Gyroscope Section */}
              <div className="space-y-2 sm:space-y-2.5 border-t border-white/10 pt-3 sm:pt-4">
                <div className="text-[11px] sm:text-xs font-mono uppercase tracking-wider text-cyan-400 font-semibold flex items-center justify-between">
                  <span className="flex items-center gap-1.5 sm:gap-2">
                    <i className="fa-solid fa-mobile-screen text-[10px] sm:text-xs" />
                    <span>Mobile & Sensor Gestures</span>
                  </span>
                  {hasGyroHardware && (
                    <span className="text-[9px] sm:text-[10px] text-cyan-300 font-mono bg-cyan-950/70 border border-cyan-800/60 rounded px-1.5 py-0.2">
                      Gyroscope Active
                    </span>
                  )}
                </div>
                <div className="space-y-1.5 sm:space-y-2 text-zinc-300 text-[11px] sm:text-[13px] leading-relaxed pl-1">
                  <div className="flex items-start gap-2 sm:gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400/80 mt-1.5 sm:mt-2 shrink-0" />
                    <span><strong className="text-white">Tap Anywhere:</strong> 1 Tap instantly births 1 comet into orbit; hold down in empty space to stream comets.</span>
                  </div>
                  <div className="flex items-start gap-2 sm:gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400/80 mt-1.5 sm:mt-2 shrink-0" />
                    <span><strong className="text-white">0.2s Touch Stasis:</strong> Press and hold on any comet or celestial anomaly for 0.2s to freeze it in place. It will only fling depending on your release swipe velocity.</span>
                  </div>
                  <div className="flex items-start gap-2 sm:gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400/80 mt-1.5 sm:mt-2 shrink-0" />
                    <span><strong className="text-white">Phone Gyroscope Tilt:</strong> Physically tilting your phone dynamically steers the 3D perspective and vortex parallax in real time.</span>
                  </div>
                  <div className="flex items-start gap-2 sm:gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400/80 mt-1.5 sm:mt-2 shrink-0" />
                    <span><strong className="text-white">Two-Finger Pinch:</strong> Pinch inward or outward to scale the central black hole event horizon and tidal shred radius.</span>
                  </div>
                  <div className="flex items-start gap-2 sm:gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400/80 mt-1.5 sm:mt-2 shrink-0" />
                    <span><strong className="text-white">Swipe & Intercept:</strong> Fling comets across orbits and deflect incoming hyper-speed comets.</span>
                  </div>
                </div>
              </div>

              {/* Vinyl Disc & Track Navigator Section */}
              <div className="space-y-2 sm:space-y-2.5 border-t border-white/10 pt-3 sm:pt-4">
                <div className="text-[11px] sm:text-xs font-mono uppercase tracking-wider text-cyan-400 font-semibold flex items-center gap-1.5 sm:gap-2">
                  <i className="fa-solid fa-compact-disc text-[10px] sm:text-xs" />
                  <span>Vinyl Disc &amp; Track Navigator</span>
                </div>
                <div className="bg-black/60 border border-white/10 rounded-xl p-2.5 sm:p-3.5 flex items-center gap-3 sm:gap-4 text-[11px] sm:text-[13px]">
                  <div className="relative w-8 h-8 sm:w-10 sm:h-10 rounded-full p-[2px] flex-shrink-0">
                    <div className="absolute inset-0 rounded-full border border-dashed border-cyan-400/70 animate-spin-slow pointer-events-none" />
                    <div className="w-full h-full rounded-full bg-zinc-950 border border-white/20 flex items-center justify-center animate-spin-disc">
                      <div className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-zinc-900 border border-zinc-600 flex items-center justify-center">
                        <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-cyan-400 shadow-[0_0_6px_#00f2fe]" />
                      </div>
                    </div>
                  </div>
                  <div className="text-zinc-300 leading-relaxed">
                    Click the spinning <strong className="text-white">Vinyl Disc</strong> on the Music Bar to open or close the <strong className="text-cyan-300">Track Navigator</strong> (seek timeline &amp; ±5s controls).
                  </div>
                </div>
              </div>

              {/* Dual Volume Slider Legend */}
              <div className="space-y-2 sm:space-y-2.5 border-t border-white/10 pt-3 sm:pt-4">
                <div className="text-[11px] sm:text-xs font-mono uppercase tracking-wider text-cyan-400 font-semibold flex items-center gap-1.5 sm:gap-2">
                  <i className="fa-solid fa-sliders text-[10px] sm:text-xs" />
                  <span>Dual Volume Controller</span>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:gap-3 text-[11px] sm:text-[13px] pt-1">
                  <div className="bg-black/60 border border-white/10 rounded-xl p-2.5 sm:p-3.5 flex items-center gap-2.5 sm:gap-3">
                    <span className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-white shadow-sm shrink-0" />
                    <div>
                      <div className="text-white font-medium">White Dot</div>
                      <div className="text-[10px] sm:text-xs text-zinc-400">Background Music</div>
                    </div>
                  </div>
                  <div className="bg-black/60 border border-white/10 rounded-xl p-2.5 sm:p-3.5 flex items-center gap-2.5 sm:gap-3">
                    <span className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-black border border-white/80 ring-1 ring-black shrink-0" />
                    <div>
                      <div className="text-white font-medium">Black Dot</div>
                      <div className="text-[10px] sm:text-xs text-zinc-400">Interactive SFX</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Mobile sensor permission trigger button (essential for iOS Safari) */}
            <div className="pt-2">
              <button
                onClick={requestGyroscopePermission}
                className="w-full py-2.5 sm:py-3 px-3 rounded-xl bg-black hover:bg-zinc-900 border border-white/20 hover:border-white/40 text-xs sm:text-sm font-mono text-cyan-400 hover:text-cyan-300 flex items-center justify-center gap-2 transition-all active:scale-98 cursor-pointer"
              >
                <i className="fa-solid fa-compass" />
                <span>Calibrate</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FIXED TOP-RIGHT SLEEK & MINIMALIST SOCIAL BUTTONS */}
      <div data-ui-control="true" className="fixed top-4 right-4 min-[430px]:top-5 min-[430px]:right-5 sm:top-6 sm:right-6 z-50 flex items-center gap-2.5 sm:gap-2 hud-scale-top-right">
        {/* Discord Icon Button */}
        <a
          href="https://discord.gg/JvsWrsCDyK"
          target="_blank"
          rel="noopener noreferrer"
          className="glass-panel glass-panel-hover group w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl flex items-center justify-center text-zinc-400 hover:text-white transition-all duration-300 active:scale-95 shadow-sm"
          title="Discord"
        >
          <svg className="w-4 h-4 sm:w-5 sm:h-5 fill-current opacity-80 group-hover:opacity-100" viewBox="0 0 127.14 96.36">
            <path d="M107.7,8.07A105.15,105.15,0,0,0,81.47,0a72.06,72.06,0,0,0-3.36,6.83A97.68,97.68,0,0,0,49,6.83,72.37,72.37,0,0,0,45.64,0,105.89,105.89,0,0,0,19.39,8.09C2.79,32.65-1.71,56.6.54,80.21h0A105.73,105.73,0,0,0,32.71,96.36,77.7,77.7,0,0,0,39.6,85.25a68.42,68.42,0,0,1-10.85-5.18c.91-.66,1.8-1.34,2.66-2a75.57,75.57,0,0,0,64.32,0c.87.71,1.76,1.39,2.66,2a68.68,68.68,0,0,1-10.87,5.19,77,77,0,0,0,6.89,11.1A105.25,105.25,0,0,0,126.6,80.22c2.63-27.42-4.52-51.11-18.9-72.15ZM42.45,65.69C36.18,65.69,31,60,31,53s5-12.74,11.43-12.74S54,45.91,53.87,53,48.84,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.25,60,73.25,53s5.06-12.74,11.44-12.74S96.23,45.91,96.1,53,91.08,65.69,84.69,65.69Z" />
          </svg>
        </a>

        {/* Telegram Icon Button */}
        <a
          href="https://t.me/+lRrfWfKoDmljMDU0"
          target="_blank"
          rel="noopener noreferrer"
          className="glass-panel glass-panel-hover group w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl flex items-center justify-center text-zinc-400 hover:text-white transition-all duration-300 active:scale-95 shadow-sm"
          title="Telegram"
        >
          <svg className="w-4 h-4 sm:w-5 sm:h-5 fill-current opacity-80 group-hover:opacity-100" viewBox="0 0 24 24">
            <path d="M12 0C5.37 0 0 5.37 0 12s5.37 12 12 12 12-5.37 12-12S18.63 0 12 0zm5.56 8.16l-2.04 9.61c-.15.68-.56.85-1.13.53l-3.13-2.31-1.51 1.45c-.17.17-.31.31-.64.31l.22-3.18 5.79-5.23c.25-.22-.05-.34-.39-.12l-7.16 4.51-3.08-.96c-.67-.21-.68-.67.14-.99l12.04-4.64c.56-.21 1.05.13.89.82z" />
          </svg>
        </a>
      </div>

      {/* ZONE 0: NEW SMALL EMPTY SPACE 1 SWIPE ABOVE DEFAULT ENTRANCE */}
      <div className="h-[38vh] flex flex-col items-center justify-center select-none pointer-events-none relative z-10">
        <span className="text-[11px] sm:text-xs font-mono tracking-widest text-zinc-500 font-medium select-none hud-scale-zone0">
          Yo, Go Down! 
        </span>
      </div>

      {/* ZONE 1: INITIAL SCROLL BUFFER (VORTEX REACHES ITS FULLEST HERE) */}
      <div className="h-[120vh] pointer-events-none" />

      {/* ZONE 2: COMMUNITY SECTIONS BELOW FULLEST VORTEX */}
      <section className="min-h-screen flex flex-col items-center justify-center px-4 relative z-20">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 md:gap-6 hud-scale-cards">
          
          {/* SECTION 1: DISCORD COMMUNITY CARD (SMALL, SLEEK & COMPACT) */}
          <a
            href="https://discord.gg/JvsWrsCDyK"
            target="_blank"
            rel="noopener noreferrer"
            className="w-[190px] md:w-[200px] bg-[#08080a]/90 hover:bg-[#101015] border border-white/10 hover:border-white/25 rounded-2xl p-3.5 transition-all duration-300 flex flex-col items-center text-center shadow-2xl group cursor-pointer active:scale-95"
            title="Join Agartha on Discord"
          >
            {/* Server Avatar in circular form with a thick black lining */}
            <div className="relative mb-2">
              <div className="w-11 h-11 rounded-full bg-black border-[3px] border-black ring-1 ring-white/15 overflow-hidden shadow-xl transition-transform duration-300 group-hover:scale-105">
                <img
                  src={discordData.avatarUrl}
                  alt={discordData.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover rounded-full"
                />
              </div>
            </div>

            {/* Server name and active member count in a circular rectangle */}
            <div className="flex items-center justify-center gap-2 w-full">
              <span className="text-xs font-semibold text-zinc-100 tracking-wide group-hover:text-white transition-colors">
                {discordData.name}
              </span>

              {/* Circular rectangle badge enclosing active member count with blackhole dot */}
              <div className="rounded-full px-2 py-0.5 bg-black border border-white/15 text-[10px] font-mono text-cyan-400 flex items-center gap-1.5 shadow-inner shrink-0">
                {/* Miniature Black Hole dot: Pure pitch-black core with pulsating cyan energy outline */}
                <span className="relative flex items-center justify-center w-2 h-2 shrink-0" title="Singularity Energy">
                  <span className="absolute inset-0 rounded-full border border-cyan-400 bg-black animate-blackhole-pulse" />
                  <span className="relative w-1 h-1 rounded-full bg-black z-10" />
                </span>
                <span>{discordData.onlineCount} Online</span>
              </div>
            </div>
          </a>

          {/* SECTION 2: TELEGRAM COMMUNITY CARD WITH BLURRED GROUP PFP */}
          <a
            href="https://t.me/+lRrfWfKoDmljMDU0"
            target="_blank"
            rel="noopener noreferrer"
            className="w-[150px] md:w-[160px] bg-[#08080a]/90 hover:bg-[#101015] border border-white/10 hover:border-white/25 rounded-2xl px-3.5 py-3 transition-all duration-300 flex items-center justify-between gap-2 shadow-2xl group cursor-pointer active:scale-95"
            title="Join RSR on Telegram"
          >
            <div className="flex items-center gap-2">
              {/* Group's PFP, heavily blurred */}
              <div className="w-4 h-4 rounded-full overflow-hidden shrink-0 border border-black ring-1 ring-white/15 relative bg-black flex items-center justify-center shadow-md">
                <img
                  src={discordData.avatarUrl}
                  alt="RSR Group PFP"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover rounded-full filter blur-[2px] scale-135 opacity-90 group-hover:opacity-100 transition-opacity"
                />
              </div>
              <span className="text-xs font-semibold text-zinc-100 group-hover:text-white transition-colors tracking-wide">
                RSR
              </span>
            </div>

            {/* Circular rectangle badge with identical miniature black hole dot */}
            <div className="rounded-full px-2 py-0.5 bg-black border border-white/15 text-[9px] font-mono text-zinc-300 flex items-center gap-1.5 shadow-inner shrink-0">
              <span className="relative flex items-center justify-center w-2 h-2 shrink-0" title="Singularity Energy">
                <span className="absolute inset-0 rounded-full border border-cyan-400 bg-black animate-blackhole-pulse" />
                <span className="relative w-1 h-1 rounded-full bg-black z-10" />
              </span>
              <span>1 sub</span>
            </div>
          </a>

        </div>
      </section>

      {/* ZONE 3: POST-CARDS SCROLL EXPANSE (CARDS SCROLL COMPLETELY OUT OF VIEW, LEAVING ONLY THE FULL VORTEX) */}
      <div className="h-[120vh] pointer-events-none" />

      {/* NEBULA EXPANSE BELOW MUSIC BAR */}
      <div className="h-12 sm:h-16 pointer-events-none" />

      {/* ABSOLUTE BOTTOM SOUNDCLOUD SECTION (SEPARATED BELOW NEBULA BY BLUE BOUNCE LINE, OPEN BY DEFAULT) */}
      <div
        ref={soundCloudSectionRef}
        data-ui-control="true"
        className={`relative z-30 w-full pt-0 flex flex-col items-center hud-scale-soundcloud-wrap ${
          isSoundCloudOpen ? 'pb-3.5 gap-2 sm:pb-4' : 'pb-1.5 gap-0 is-collapsed'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Thin Futuristic Blue Bounce Line Separating Nebula From SoundCloud Section */}
        <div ref={bounceLineRef} className="w-full bounce-line-wrap px-4 pointer-events-none">
          <div className="w-full h-[1.5px] bg-gradient-to-r from-transparent via-cyan-400/80 to-transparent shadow-[0_0_12px_rgba(0,242,254,0.6)]" />
        </div>

        <div className={`w-full flex flex-col items-center hud-scale-soundcloud-inner ${isSoundCloudOpen ? 'gap-2' : 'gap-0'}`}>
        {/* Hide button when open; ONLY the custom down arrow symbol flush touching the blue line when hidden */}
        <button
          onClick={toggleSoundCloudSource}
          className={
            isSoundCloudOpen
              ? 'px-2.5 py-0.5 rounded-md bg-black/75 backdrop-blur-md hover:bg-zinc-900/90 border border-white/12 hover:border-cyan-400/50 text-zinc-300 hover:text-cyan-300 transition-all flex items-center gap-1.5 cursor-pointer text-[10px] font-mono group shadow-md'
              : '-mt-[1px] px-2.5 py-0.5 rounded-b-md bg-black/80 hover:bg-zinc-900/90 border border-t-0 border-cyan-400/40 hover:border-cyan-400/75 text-cyan-400 hover:text-cyan-300 transition-all flex items-center justify-center cursor-pointer group shadow-md'
          }
          title={isSoundCloudOpen ? 'Hide SoundCloud section' : 'Reopen SoundCloud section'}
          aria-label={isSoundCloudOpen ? 'Hide SoundCloud section' : 'Reopen SoundCloud section'}
        >
          <span className="text-[11px] leading-none text-cyan-400 group-hover:scale-115 transition-transform">
            ⧪
          </span>
          {isSoundCloudOpen && (
            <span className="text-[9.5px] text-zinc-300 group-hover:text-white">
              Hide
            </span>
          )}
        </button>

        {isSoundCloudOpen && (
          <div className="w-full flex flex-col items-center gap-1.5 animate-drop-in">
            {/* Official SoundCloud Embed: Exact 100% Wide x 80px Tall, dark-themed & unclipped */}
            <div className="relative w-full h-[80px] overflow-hidden bg-gradient-to-b from-cyan-950/15 via-black/45 to-black/80">
              <iframe
                width="100%"
                height="80"
                scrolling="no"
                frameBorder="no"
                allow="autoplay"
                title="RSR Audio Source — SoundCloud"
                src="https://w.soundcloud.com/player/?url=https%3A//api.soundcloud.com/tracks/147393687&color=%23ffffff&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false&show_artwork=false&buying=false&download=false&sharing=false&show_playcount=false&visual=false"
                style={{ filter: 'invert(1) hue-rotate(180deg) contrast(1.45) brightness(1.22)' }}
                className="w-full h-[80px] block opacity-95 mix-blend-screen"
              />

              {/* Left mask: hides ONLY SoundCloud's circular play button while keeping track title starting cleanly */}
              <div className="pointer-events-none absolute top-0 left-0 w-[56px] h-[54px] bg-gradient-to-r from-black via-black via-75% to-transparent" />

              {/* Top-right wordmark mask: hides ONLY the "SOUNDCLOUD" text while keeping the SoundCloud cloud logo visible beside it */}
              <div className="pointer-events-none absolute top-0 right-0 w-[90px] h-[26px] bg-gradient-to-l from-black via-black via-94% to-transparent" />

              {/* Subtle lower-right anti-clip fade below the top-right SoundCloud logo */}
              <div className="pointer-events-none absolute bottom-0 right-0 w-4 h-[46px] bg-gradient-to-l from-black to-transparent" />

              {/* Bottom mask: cleanly hides waveform visualizer & privacy/cookie policy strip */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[34px] bg-gradient-to-t from-black via-black via-72% to-transparent" />

              {/* Subtle cyan futuristic accent hairline along bottom of track info */}
              <div className="pointer-events-none absolute inset-x-6 bottom-[18px] h-[1px] bg-gradient-to-r from-transparent via-cyan-400/25 to-transparent" />
            </div>

            {/* Clean SoundCloud Link right below embed */}
            <a
              href="https://soundcloud.com/haris-adnan/metal-gear-rising-revengeance"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[9.5px] sm:text-[10px] font-mono text-cyan-400/90 hover:text-cyan-300 transition-colors flex items-center justify-center gap-1.5 group cursor-pointer px-3 text-center select-none"
            >
              <i className="fa-brands fa-soundcloud text-cyan-400/80 text-[10.5px] sm:text-[11px] shrink-0 group-hover:scale-110 transition-transform" />
              <span className="underline decoration-cyan-500/35 hover:decoration-cyan-400 break-all">
                https://soundcloud.com/haris-adnan/metal-gear-rising-revengeance
              </span>
            </a>

            {/* Alien Subtext below SoundCloud embed & link */}
            <div className="text-[11px] font-mono tracking-widest text-zinc-300 select-all cursor-text py-1.5 px-3 rounded-xl bg-black/70 border border-white/10 break-all shadow-inner mx-3 text-center">
              !¡ꖎᒷᔑᓭᒷ リ𝙹 ᓵ𝙹!¡ǁ∷╎⊣⍑ℸ!
            </div>
          </div>
        )}
        </div>
      </div>

      {/* FIXED BOTTOM MUSIC PLAYER BAR WITH DUAL VOLUME CONTROLLER (Stays above Nebula & renders Go up a bit text right above itself at page bottom) */}
      <div
        data-ui-control="true"
        style={{ bottom: `${musicBarBottom}px` }}
        className="fixed left-1/2 -translate-x-1/2 z-50 max-w-[calc(100vw-20px)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div ref={musicBarColRef} className="flex flex-col items-center gap-1.5 hud-scale-bottom-center">
        {/* Bottom Cue Text right above Music Bar (and Track Navigator) when scrolled to bottom */}
        <div
          className={`pointer-events-none select-none text-center transition-opacity duration-200 ${
            showBottomCue ? 'opacity-100' : 'opacity-0 h-0 overflow-hidden'
          }`}
        >
          <span className="text-xs font-mono tracking-widest text-zinc-400 font-medium select-none whitespace-nowrap">
            Go up a bit! IT Awaits You...
          </span>
        </div>

        <div
          ref={musicBarPillRef}
          className="glass-panel px-4 py-2.5 sm:px-5 sm:py-3 rounded-2xl flex items-center gap-3.5 sm:gap-4 shadow-2xl border border-white/10 max-w-full"
        >
          {/* Circular Vinyl Disc: Slow-spinning outer outline + violent pulsating center when playing */}
          <button
            id="vinyl-disc-btn"
            onClick={toggleDiscMenu}
            className="relative w-8 h-8 sm:w-10 sm:h-10 rounded-full p-[2px] flex-shrink-0 cursor-pointer group active:scale-95 transition-transform"
            title="Click to toggle track progress & info"
            aria-label="Toggle track progress & audio details"
          >
            {/* Outer outline spinning slowly */}
            <div className="absolute inset-0 rounded-full border border-dashed border-cyan-400/60 group-hover:border-cyan-300 animate-spin-slow pointer-events-none" />

            {/* Inner Vinyl Disc Body */}
            <div
              id="vinyl-disc"
              className={`w-full h-full rounded-full bg-zinc-950 border border-white/20 flex items-center justify-center animate-spin-disc ${
                !isPlaying ? 'paused-disc' : ''
              }`}
            >
              {/* Spindle ring */}
              <div className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-zinc-900 border border-zinc-600 flex items-center justify-center relative">
                {/* Center Core: Pulsates violently depending on whether the music is playing */}
                <div
                  className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full ${
                    isPlaying
                      ? 'bg-cyan-400 animate-violent-pulse'
                      : 'bg-cyan-500/50'
                  }`}
                />
              </div>
            </div>
          </button>

          {/* Controls: Play/Pause */}
          <button
            id="play-pause-btn"
            onClick={toggleAudio}
            className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl glass-panel glass-panel-hover text-zinc-200 hover:text-white flex items-center justify-center transition-all active:scale-90 cursor-pointer shrink-0"
            aria-label="Play or Pause audio"
          >
            <i
              id="play-icon"
              className={isPlaying ? 'fa-solid fa-pause text-[11px] sm:text-sm' : 'fa-solid fa-play text-[11px] sm:text-sm translate-x-[1px]'}
            />
          </button>

          {/* DUAL VOLUME SLIDER CONTROLLER:
              - Left: Pure black circular icon with slim white border for interactive sound effects
              - Track: single track with two independent draggable thumb dots:
                * Dot A (Interactive SFX): Pure black dot with black border (controls interactive sounds; completely mutes SFX when far left)
                * Dot B (Music Volume): Completely white dot (controls background music; completely mutes music when far left)
              - Right: completely white "Music" icon */}
          <div className="flex items-center gap-2.5 sm:gap-3 border-l border-white/10 pl-3 sm:pl-3.5">
            {/* SFX Volume Indicator Badge on Left: Pure Black with slim white border */}
            <div
              className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-black border border-white/80 flex items-center justify-center shrink-0 shadow-sm"
              title={`Interactive SFX Volume: ${Math.round(sfxVolume * 100)}%`}
            >
              <i className={getSfxVolumeIconClass()} />
            </div>

            {/* Single Track with 2 Independent Draggable Dots */}
            <div
              ref={trackRef}
              data-ui-control="true"
              onPointerDown={handleTrackPointerDown}
              onPointerMove={handleTrackPointerMove}
              onPointerUp={handleTrackPointerUp}
              onPointerCancel={handleTrackPointerUp}
              className="relative w-24 sm:w-28 h-5 flex items-center cursor-pointer select-none touch-none"
              title="Dual Volume Slider: Black dot = Interactive SFX, White dot = Music"
            >
              {/* Background Groove Track */}
              <div className="w-full h-[3px] bg-white/20 rounded-full" />

              {/* Dot A: Interactive SFX Thumb (Pure Black Dot with Black Border & subtle contrast ring) */}
              <div
                style={{ left: `${sfxVolume * 100}%` }}
                onPointerDown={(e) => {
                  if (e.pointerType === 'mouse' && e.button !== 0) return;
                  e.stopPropagation();
                  if (trackRef.current) {
                    startDragging('sfx', e.pointerId, trackRef.current);
                  }
                }}
                className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-black border border-black ring-[1px] ring-white/70 shadow-[0_0_4px_rgba(0,0,0,0.9)] cursor-grab active:cursor-grabbing hover:scale-120 transition-transform z-10"
                title={`Interactive SFX Volume: ${Math.round(sfxVolume * 100)}% (Drag completely left to mute)`}
              />

              {/* Dot B: Music Volume Thumb (Completely White Dot) */}
              <div
                style={{ left: `${musicVolume * 100}%` }}
                onPointerDown={(e) => {
                  if (e.pointerType === 'mouse' && e.button !== 0) return;
                  e.stopPropagation();
                  if (trackRef.current) {
                    startDragging('music', e.pointerId, trackRef.current);
                  }
                }}
                className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-white shadow-[0_0_6px_rgba(255,255,255,0.85)] border border-white cursor-grab active:cursor-grabbing hover:scale-120 transition-transform z-10"
                title={`Music Volume: ${Math.round(musicVolume * 100)}% (Drag completely left to mute)`}
              />
            </div>

            {/* White Music Icon on Right */}
            <span title={`Music Volume: ${Math.round(musicVolume * 100)}%`} className="shrink-0 flex items-center">
              <i className="fa-solid fa-music text-white text-[11px] sm:text-sm" />
            </span>
          </div>
        </div>

        {/* DROPDOWN PROGRESS BAR & DETAILS (Underneath Music Bar, opened by clicking Disc) */}
        {isDiscMenuOpen && (
          <div
            ref={trackNavRef}
            className="w-full max-w-[320px] sm:max-w-[350px] max-h-[75vh] overflow-y-auto glass-panel rounded-xl py-2 px-3 border border-white/15 shadow-2xl animate-drop-in flex flex-col gap-1.5"
          >
            {/* Row 1: Time Display */}
            <div className="flex items-center justify-between text-[9px] font-mono text-zinc-400 px-0.5 leading-none">
              <span className="text-zinc-200">{formatTime(trackCurrentTime)}</span>
              <span className="text-[8px] tracking-wider text-zinc-500 font-sans select-text cursor-text">bIpIvchu&apos;jaj</span>
              <span className="text-zinc-200">{formatTime(trackDuration)}</span>
            </div>

            {/* Row 2: "<" (Back 5s) | Straight Slim Progress Bar with Outline | ">" (Forward 5s) */}
            <div className="flex items-center gap-1.5">
              {/* Back 5s ("<") */}
              <button
                onClick={() => skipTime(-5)}
                className="w-4 h-4 rounded-md bg-black/70 hover:bg-zinc-800 border border-white/15 hover:border-white/35 text-zinc-300 hover:text-white flex items-center justify-center text-[9px] font-bold font-mono transition-all active:scale-90 cursor-pointer shrink-0"
                title="Go back 5 seconds"
                aria-label="Go back 5 seconds"
              >
                &lt;
              </button>

              {/* Slim Progress Bar: Straight line with a slim outline */}
              <div
                ref={progressBarRef}
                data-ui-control="true"
                onPointerDown={handleProgressPointerDown}
                onPointerMove={handleProgressPointerMove}
                onPointerUp={handleProgressPointerUp}
                onPointerCancel={handleProgressPointerUp}
                className="relative flex-1 h-3 flex items-center cursor-pointer select-none touch-none group"
                title={`Seek: ${formatTime(trackCurrentTime)} / ${formatTime(trackDuration)}`}
              >
                {/* Straight line with slim outline */}
                <div className="w-full h-[3px] bg-black/80 border border-white/30 group-hover:border-white/60 rounded-full overflow-hidden relative shadow-inner">
                  {/* Filled progress bar */}
                  <div
                    style={{
                      width: `${trackDuration > 0 ? (trackCurrentTime / trackDuration) * 100 : 0}%`,
                    }}
                    className="h-full bg-gradient-to-r from-cyan-400 to-white transition-[width] duration-75"
                  />
                </div>

                {/* Scrubbing Thumb Indicator on the line */}
                <div
                  style={{
                    left: `${trackDuration > 0 ? (trackCurrentTime / trackDuration) * 100 : 0}%`,
                  }}
                  className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-white shadow-[0_0_6px_#ffffff] border border-black/50 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
                />
              </div>

              {/* Forward 5s (">") */}
              <button
                onClick={() => skipTime(5)}
                className="w-4 h-4 rounded-md bg-black/70 hover:bg-zinc-800 border border-white/15 hover:border-white/35 text-zinc-300 hover:text-white flex items-center justify-center text-[9px] font-bold font-mono transition-all active:scale-90 cursor-pointer shrink-0"
                title="Go forward 5 seconds"
                aria-label="Go forward 5 seconds"
              >
                &gt;
              </button>
            </div>
          </div>
        )}

        {/* Status message display for audio errors or interaction cues */}
        <div
          id="audio-status"
          className={`text-[10px] text-zinc-500 text-center font-mono tracking-wider transition-opacity duration-300 ${
            statusMessage ? 'block' : 'hidden'
          }`}
        >
          {statusMessage}
        </div>
        </div>
      </div>

      {/* AUDIO ELEMENT */}
      <audio
        id="bg-audio"
        ref={audioRef}
        src={AUDIO_SOURCES[0]}
        loop
        preload="auto"
        playsInline
        onPlay={() => setIsPlaying(true)}
        onPlaying={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
        onTimeUpdate={() => {
          if (!isSeekingRef.current && audioRef.current) {
            setTrackCurrentTime(audioRef.current.currentTime);
          }
        }}
        onLoadedMetadata={() => {
          if (audioRef.current && audioRef.current.duration) {
            setTrackDuration(audioRef.current.duration);
          }
        }}
        onDurationChange={() => {
          if (audioRef.current && audioRef.current.duration) {
            setTrackDuration(audioRef.current.duration);
          }
        }}
        onError={tryFallbackAudio}
      />
    </div>
  );
}
